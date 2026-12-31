const test = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, createHash } = require('node:crypto');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const load = name => import(pathToFileURL(path.join(root, name)).href);
const origin = 'https://cupid.test';

test('legacy protected static URLs are denied before CDN lookup while ordinary backgrounds remain public', async () => {
  const sprites = await load('functions/assets/images/characters/[[path]].js');
  const backgrounds = await load('functions/assets/images/background/[[path]].js');
  assert.equal(sprites.onRequest().status, 404);
  const canonical = await load('functions/assets/characters/[[path]].js');
  assert.equal(canonical.onRequest().status, 404);
  assert.equal(canonical.onRequest().headers.get('cache-control'), 'no-store');
  let staticReads = 0;
  const next = () => { staticReads++; return new Response('public-background'); };
  for (const suffix of ['ending_perfect_seoyeon.webp', 'ending_perfect_seoyeon.png?v=old', '%65nding_perfect_seoyeon.webp']) {
    const response = backgrounds.onRequest({ request: new Request(origin + '/assets/images/background/' + suffix), next });
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
  assert.equal(staticReads, 0);
  assert.equal((await backgrounds.onRequest({request: new Request(origin + '/assets/images/background/classroom.webp'), next})).status, 200);
  assert.equal(staticReads, 1);
});

async function fixture(id = 'characters/dain_entranced') {
  const [sessions, media, unlock, { MEDIA_MANIFEST }] = await Promise.all([
    load('functions/_lib/media-session.js'), load('functions/api/media.js'),
    load('functions/api/gallery/unlocks.js'), load('functions/_lib/media-manifest.js')
  ]);
  const rawKey = randomBytes(32), plain = Buffer.from('test-image-pixels');
  const publicId = 'characters/dain_normal';
  const original = [MEDIA_MANIFEST[id], MEDIA_MANIFEST[publicId]];
  const hash = createHash('sha256').update(plain).digest('hex');
  const etag = createHash('md5').update(plain).digest('hex');
  const key = 'images/' + hash + '.webp';
  for (const name of [id, publicId]) MEDIA_MANIFEST[name] = {
    version: 'a'.repeat(24), files: [{ path: 'assets/images/' + name + '.webp', key, sha256: hash, etag, size: plain.length }]
  };
  const grants = new Set(), cacheEntries = new Map(), writes = [];
  let fetches = 0, checks = 0;
  const oldCaches = global.caches;
  global.caches = { default: {
    match: async key => cacheEntries.get(key.url)?.clone(),
    put: async (key, value) => { cacheEntries.set(key.url, value.clone()); }
  } };
  const env = { CUPID_MEDIA_KEY: rawKey.toString('base64'),
    MEDIA_BUCKET: { get: async requested => {
      assert.equal(requested, key); fetches++;
      return { body: new Response(plain).body, size: plain.length, etag };
    } },
    ASSETS: { fetch: async () => { throw new Error('Public storage must never be read'); } },
    DB: {
      prepare(sql) {
        const isCount = /COUNT\(\*\)/i.test(String(sql || ''));
        return { bind(guest, asset) { return {
          first: async () => {
            if (isCount) {
              let c = 0;
              const prefix = guest + ':';
              for (const k of grants) if (k.startsWith(prefix)) c++;
              return { c };
            }
            checks++;
            return grants.has(guest + ':' + asset) ? { ok: 1 } : null;
          },
          all: async () => ({ results: [] }), guest, asset
        }; } };
      },
      batch: async statements => { for (const row of statements) grants.add(row.guest + ':' + row.asset); }
    }
  };
  const create = () => sessions.createMediaSession(new Request(origin + '/api/media-session', {
    method: 'POST', headers: { Origin: origin }
  }), env);
  const session = await create();
  const cookie = session.headers.get('set-cookie').split(';')[0];
  const { guestId } = await session.json();
  const request = (asset = id, headers = {}, query = '') => new Request(origin + '/api/media?asset=' + asset
    + '&v=' + 'a'.repeat(24) + query, { headers: { Cookie: cookie, ...headers } });
  const serve = req => media.onRequestGet({ request: req || request(), env, waitUntil: p => writes.push(p) });
  const post = (assets, headers = {}, guest = guestId) => unlock.onRequestPost({ env, waitUntil: p => writes.push(p),
    request: new Request(origin + '/api/gallery/unlocks', { method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ guestId: guest, assets }) }) });
  return { sessions, env, id, publicId, plain, cookie, guestId, create, request, serve, post, grants, writes,
    cacheEntries, counters: () => ({ fetches, checks }),
    restore() { [MEDIA_MANIFEST[id], MEDIA_MANIFEST[publicId]] = original; global.caches = oldCaches; } };
}

test('every canonical sprite preserves its historical media identity and existing grants', async () => {
  const { toLogicalAssetId } = await load('functions/_lib/media-assets.js');
  const registry = require('../config/character-assets.json');
  for (const asset of registry.assets) for (const file of Object.values(asset.files)) {
    assert.equal(toLogicalAssetId(file.source), toLogicalAssetId(file.publicPaths[0]));
  }
  const f = await fixture();
  try {
    const source = registry.assets.flatMap(a => Object.values(a.files)).find(x => x.publicPaths[0].endsWith('/dain_entranced.webp')).source;
    assert.equal((await f.serve(f.request(source))).status, 403);
    assert.equal((await f.post([f.id])).status, 200);
    const response = await f.serve(f.request(source));
    assert.equal(response.status, 200);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), f.plain);
  } finally { f.restore(); }
});

test('signed session cannot be replaced by guest URLs, forged cookies or cross-site calls', async () => {
  const f = await fixture();
  try {
    assert.match(f.cookie, /^__Host-cupid-media=/);
    assert.equal((await f.serve(f.request(f.id, { Cookie: '' }, '&guest=' + f.guestId))).status, 401);
    assert.equal((await f.serve(f.request(f.id, { Cookie: f.cookie + '0' }))).status, 401);
    assert.equal((await f.serve(f.request(f.id, {}, '&guest=11111111-1111-4111-8111-111111111111'))).status, 401);
    assert.equal((await f.post([f.id], { Origin: 'https://evil.test' })).status, 403);
    assert.equal((await f.post([f.id], { Origin: '' })).status, 403);
    assert.equal((await f.post([f.id], {}, '11111111-1111-4111-8111-111111111111')).status, 401);
    assert.equal((await f.post(['x'.repeat(17000)])).status, 413);
    assert.equal((await f.serve(f.request(f.publicId, { 'Sec-Fetch-Site': 'cross-site' }))).status, 403);
    assert.equal(f.counters().fetches, 0);
    const denied = await f.sessions.createMediaSession(new Request(origin + '/api/media-session', {
      method: 'POST', headers: { Origin: 'https://evil.test' }
    }), f.env);
    assert.equal(denied.status, 403);
    const next = await f.create();
    assert.match(next.headers.get('set-cookie'), /Secure; HttpOnly; SameSite=Strict/);
    assert.notEqual((await next.json()).guestId, f.guestId);
    const now = Date.now;
    try {
      Date.now = () => now() + 366 * 86400000;
      assert.equal((await f.serve()).status, 401, 'expired cookies are rejected');
    } finally { Date.now = now; }
  } finally { f.restore(); }
});

test('warm edge cache saves private R2 reads but never bypasses current unlock checks', async () => {
  const f = await fixture();
  try {
    assert.equal((await f.serve()).status, 403);
    assert.equal((await f.post([f.id])).status, 200);
    await Promise.all(f.writes);
    const first = await f.serve();
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('x-cupid-media-cache'), 'HIT', 'grant warms the first image in parallel');
    assert.match(first.headers.get('server-timing'), /edge;dur=/);
    assert.doesNotMatch(first.headers.get('server-timing'), /decrypt/);
    assert.equal(first.headers.get('x-cupid-media-source'), 'private-r2');
    assert.deepEqual(Buffer.from(await first.arrayBuffer()), f.plain);
    await Promise.all(f.writes);
    const second = await f.serve();
    assert.equal(second.headers.get('x-cupid-media-cache'), 'HIT');
    assert.equal(second.headers.get('cache-control'), 'private, max-age=86400');
    assert.equal(second.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(second.headers.get('vary'), 'Cookie');
    assert.deepEqual(Buffer.from(await second.arrayBuffer()), f.plain);
    assert.equal(f.counters().fetches, 1);
    f.grants.clear();
    assert.equal((await f.serve()).status, 403);
    assert.equal(f.counters().checks, 4);
    const otherSession = await f.create();
    assert.equal((await f.serve(f.request(f.id, { Cookie: otherSession.headers.get('set-cookie').split(';')[0] }))).status, 403);
    const internalUrl = [...f.cacheEntries.keys()][0];
    assert.equal((await f.serve(new Request(internalUrl))).status, 400);
    const oldKey = f.env.CUPID_MEDIA_KEY;
    f.env.CUPID_MEDIA_KEY = randomBytes(32).toString('base64');
    assert.equal((await f.serve()).status, 401, 'key rotation invalidates signed sessions');
    f.env.CUPID_MEDIA_KEY = oldKey;
  } finally { f.restore(); }
});

test('signed grant receipt avoids the immediate D1 read and is scoped, tamper proof and short lived', async () => {
  const f = await fixture();
  try {
    const grant = await f.post([f.id]);
    const receipt = grant.headers.get('set-cookie').split(';')[0];
    assert.match(grant.headers.get('set-cookie'), /Secure; HttpOnly; SameSite=Strict; Max-Age=120/);
    await Promise.all(f.writes);
    const withReceipt = f.cookie + '; ' + receipt;
    assert.equal((await f.serve(f.request(f.id, { Cookie: withReceipt }))).status, 200);
    assert.equal(f.counters().checks, 0, 'first render does not repeat the committed D1 grant lookup');
    assert.equal((await f.serve(f.request('characters/yuna_shy', { Cookie: withReceipt }))).status, 403);
    f.grants.clear();
    assert.equal((await f.serve(f.request(f.id, { Cookie: withReceipt + '0' }))).status, 403);
    const another = await f.create();
    assert.equal((await f.serve(f.request(f.id, { Cookie: another.headers.get('set-cookie').split(';')[0] + '; ' + receipt }))).status, 403);
    const now = Date.now;
    try {
      Date.now = () => now() + 121000;
      assert.equal((await f.serve(f.request(f.id, { Cookie: withReceipt }))).status, 403);
    } finally { Date.now = now; }
  } finally { f.restore(); }
});

test('slow optional cache warming does not delay the committed grant response', async () => {
  const f = await fixture();
  let release;
  try {
    const hold = new Promise(resolve => { release = resolve; });
    let warmingStarted = false;
    f.env.MEDIA_BUCKET.get = async () => { warmingStarted = true; await hold; return null; };
    const originalBatch = f.env.DB.batch;
    f.env.DB.batch = async statements => { await Promise.resolve(); assert.ok(warmingStarted); return originalBatch(statements); };
    const timeout = new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error('Grant waited for storage')), 1000); timer.unref(); });
    assert.equal((await Promise.race([f.post([f.id]), timeout])).status, 200);
    f.env.DB.batch = async () => { throw new Error('D1 write failed'); };
    await assert.rejects(f.post([f.id]), /D1 write failed/, 'a failed grant cannot issue a receipt');
  } finally { release(); await Promise.all(f.writes); f.restore(); }
});

test('unknown paths and changed R2 objects fail closed; public normals need no session secret', async () => {
  const f = await fixture();
  try {
    for (const asset of ['characters/../dain_bikini', 'characters/fake', '__proto__', 'characters/dain_bikini%2fextra']) {
      assert.equal((await f.serve(f.request(asset))).status, 400);
    }
    assert.equal((await f.post(['characters/fake'])).status, 400);
    delete f.env.CUPID_MEDIA_KEY;
    const publicResponse = await f.serve(f.request(f.publicId, { Cookie: '' }));
    assert.equal(publicResponse.status, 200);
    assert.match(publicResponse.headers.get('cache-control'), /public/);
    assert.equal(f.counters().checks, 0);
    f.cacheEntries.clear();
    f.env.MEDIA_BUCKET.get = async () => ({ body: new Response('unexpected image').body, size: f.plain.length, etag: 'wrong' });
    assert.equal((await f.serve(f.request(f.publicId))).status, 503);
    f.env.MEDIA_BUCKET.get = async () => null;
    assert.equal((await f.serve(f.request(f.publicId))).status, 404);
    f.env.MEDIA_BUCKET.get = async () => { throw new Error('Storage outage'); };
    assert.equal((await f.serve(f.request(f.publicId))).status, 503);
    delete f.env.MEDIA_BUCKET;
    assert.equal((await f.serve(f.request(f.publicId))).status, 503);
  } finally { f.restore(); }
});

test('cold delivery starts streaming before the whole image or cache write is available', async () => {
  const f = await fixture();
  try {
    await f.post([f.id]);
    await Promise.all(f.writes);
    f.cacheEntries.clear();
    let finish;
    const remaining = new Promise(resolve => { finish = resolve; });
    const originalGet = f.env.MEDIA_BUCKET.get;
    f.env.MEDIA_BUCKET.get = async key => {
      const object = await originalGet(key);
      await object.body.cancel();
      object.body = new ReadableStream({
        async start(controller) {
          controller.enqueue(f.plain.subarray(0, 4));
          await remaining;
          controller.enqueue(f.plain.subarray(4));
          controller.close();
        }
      });
      return object;
    };
    let releaseCache;
    global.caches.default.put = () => new Promise(resolve => { releaseCache = resolve; });
    const timeout = new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error('Buffered the entire image')), 1000); timer.unref(); });
    const response = await Promise.race([f.serve(), timeout]);
    const reader = response.body.getReader();
    const chunk = await Promise.race([reader.read(), timeout]);
    assert.deepEqual(Buffer.from(chunk.value), f.plain.subarray(0, 4));
    finish(); releaseCache();
    assert.deepEqual(Buffer.from((await reader.read()).value), f.plain.subarray(4));
    assert.equal((await reader.read()).done, true);
    await Promise.all(f.writes);
  } finally { f.restore(); }
});

test('shared PUBLIC_IMAGE_BUCKET objects can back /api/media while preserving unlock checks', async () => {
  const f = await fixture();
  try {
    const originalBucket = f.env.MEDIA_BUCKET;
    delete f.env.MEDIA_BUCKET;
    f.env.PUBLIC_IMAGE_BUCKET = {
      async get(key) {
        if (!key.startsWith('objects/')) return null;
        return originalBucket.get(key.replace(/^objects\//, 'images/'));
      }
    };
    assert.equal((await f.serve()).status, 403, 'unlock check still enforced for shared bucket');
    assert.equal((await f.post([f.id])).status, 200);
    await Promise.all(f.writes);
    f.cacheEntries.clear();
    const res = await f.serve();
    assert.equal(res.status, 200);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), f.plain);
  } finally { f.restore(); }
});

test('background/ending_perfect_* requires server verification and fails closed on missing device, ineligible user, mixed batch, or 503 outage', async () => {
  const { MEDIA_MANIFEST } = await load('functions/_lib/media-manifest.js');
  const f = await fixture();
  const perfectSeo = 'background/ending_perfect_seoyeon';
  const perfectYuna = 'background/ending_perfect_yuna';
  const perfectDain = 'background/ending_perfect_dain';
  const origPerfect = [MEDIA_MANIFEST[perfectSeo], MEDIA_MANIFEST[perfectYuna], MEDIA_MANIFEST[perfectDain]];
  try {
    for (const id of [perfectSeo, perfectYuna, perfectDain]) {
      MEDIA_MANIFEST[id] = { version: 'b'.repeat(24), files: [{ path: 'assets/images/' + id + '.webp', key: 'images/p.webp', sha256: '0'.repeat(64), etag: '0'.repeat(32), size: f.plain.length }] };
    }
    const postWithBody = async (payload, extraHeaders = {}) => {
      const unlockMod = await load('functions/api/gallery/unlocks.js');
      return unlockMod.onRequestPost({
        env: f.env,
        waitUntil: p => f.writes.push(p),
        request: new Request(origin + '/api/gallery/unlocks', {
          method: 'POST',
          headers: { Origin: origin, Cookie: f.cookie, 'Content-Type': 'application/json', ...extraHeaders },
          body: JSON.stringify({ guestId: f.guestId, ...payload })
        })
      });
    };

    // 1. Missing/invalid deviceId -> 403 and 0 rows
    const noDev = await postWithBody({ assets: [perfectSeo] });
    assert.equal(noDev.status, 403);
    assert.equal((await noDev.json()).error, 'perfect_unlock_unverified');
    assert.equal(f.grants.size, 0);

    // 1b. Valid deviceId without Bearer rt1 proof -> 403 and 0 rows
    const noProof = await postWithBody({ deviceId: 'cupid_dev1_abc123', assets: [perfectSeo] });
    assert.equal(noProof.status, 403);
    assert.equal((await noProof.json()).error, 'perfect_unlock_unverified');
    assert.equal(f.grants.size, 0);

    const authHeaders = { Authorization: 'Bearer rt1.test-proof' };

    // 2. Valid deviceId with eligible: [] -> 403 and 0 rows
    f.env.CUPID_UNLOCK_VERIFY_FETCH = async () => Response.json({ ok: true, eligible: [] });
    const inelig = await postWithBody({ deviceId: 'cupid_dev1_abc123', assets: [perfectSeo] }, authHeaders);
    assert.equal(inelig.status, 403);
    assert.equal(f.grants.size, 0);

    // 3. Partial eligible ['Seoyeon'] on [seoyeon, yuna] -> 200 with only seoyeon granted
    f.env.CUPID_UNLOCK_VERIFY_FETCH = async () => Response.json({ ok: true, eligible: ['Seoyeon'] });
    const partial = await postWithBody({ deviceId: 'cupid_dev1_abc123', assets: [perfectSeo, perfectYuna] }, authHeaders);
    assert.equal(partial.status, 200);
    const partialJson = await partial.json();
    assert.deepEqual(partialJson.assets, [perfectSeo]);
    assert.deepEqual(partialJson.rejected, [perfectYuna]);
    assert.equal(f.grants.has(f.guestId + ':' + perfectSeo), true);
    assert.equal(f.grants.has(f.guestId + ':' + perfectYuna), false);

    // 4. Mixed batch [dain_entranced, ending_perfect_dain] when ineligible -> 200 with only dain_entranced persisted
    f.env.CUPID_UNLOCK_VERIFY_FETCH = async () => Response.json({ ok: true, eligible: [] });
    const mixed = await postWithBody({ deviceId: 'cupid_dev1_abc123', assets: [f.id, perfectDain] }, authHeaders);
    assert.equal(mixed.status, 200);
    const mixedJson = await mixed.json();
    assert.deepEqual(mixedJson.assets, [f.id]);
    assert.deepEqual(mixedJson.rejected, [perfectDain]);
    assert.equal(f.grants.has(f.guestId + ':' + f.id), true);
    assert.equal(f.grants.has(f.guestId + ':' + perfectDain), false);

    // 5. Upstream 500 -> fail-closed 503 on perfect-only batch and 0 new rows
    const beforeSize = f.grants.size;
    f.env.CUPID_UNLOCK_VERIFY_FETCH = async () => new Response('down', { status: 500 });
    const down = await postWithBody({ deviceId: 'cupid_dev1_abc123', assets: [perfectDain] }, authHeaders);
    assert.equal(down.status, 503);
    assert.equal((await down.json()).error, 'perfect_unlock_verify_unavailable');
    assert.equal(f.grants.size, beforeSize);
  } finally {
    [MEDIA_MANIFEST[perfectSeo], MEDIA_MANIFEST[perfectYuna], MEDIA_MANIFEST[perfectDain]] = origPerfect;
    await Promise.all(f.writes);
    f.restore();
  }
});

test('/api/ai forwards exact raw JSON bytes to preserve Turnstile cdata digest and rejects bad requests', async () => {
  const crypto = require('node:crypto');
  const f = await fixture();
  const ai = await load('functions/api/ai.js');
  const origFetch = global.fetch;
  let captured = null;
  const aiDigest = (type, body) => crypto.createHash('sha256').update(`${type || ''}\n${body}`).digest('hex');
  try {
    global.fetch = async (url, init) => {
      captured = { url, method: init.method, headers: new Headers(init.headers), body: init.body, redirect: init.redirect };
      return new Response('data: {"ok":true}\n\n', {
        status: 200,
        headers: {
          'content-type': 'text/event-stream; charset=utf-8',
          'content-encoding': 'identity',
          'x-accel-buffering': 'no',
          'x-roleplay-input-authority': 'jev-typesafe; current=ok',
        },
      });
    };

    const postAi = (rawBody, extraHeaders = {}, overrideOrigin = origin) => ai.onRequestPost({
      env: f.env,
      request: new Request(origin + '/api/ai', {
        method: 'POST',
        headers: {
          Origin: overrideOrigin,
          Cookie: f.cookie,
          'Content-Type': 'application/json',
          'x-request-type': 'character',
          'x-chat-mode': 'single',
          'x-ai-proof': 'proof-token-123',
          'x-response-speakers': 'Seoyeon',
          ...extraHeaders,
        },
        body: rawBody,
      }),
    });

    // Realistic FreeTalkSystem single payload with non-sorted keys and roleplaySurface: "game"
    const singleBody = JSON.stringify({
      messages: [{ role: 'system', content: 'ctx' }, { role: 'user', content: 'hi' }],
      characterId: 'Seoyeon',
      affinityContext: { Seoyeon: { score: 20, locked: false } },
      chatLogContext: { sessionId: 'lunch_seo_freetalk', conversationDay: 1 },
      roleplaySurface: 'game',
      requestType: 'character',
      chatMode: 'single',
      responseSchema: 'cupid-single-forced-sexual-violation',
      responseSpeakers: [{ id: 'Seoyeon', key: 'Seoyeon', name: '서연', expressions: ['normal'] }],
      outputLanguage: 'ko',
      cacheKey: 'cupid:ctx:ko:Seoyeon:f:s123',
      stream: true,
      responsePresentation: 'ellipsis',
      userId: 'cupid_dev1_abc',
      turnId: 'turn_abc_123',
      max_tokens: 1200,
    });
    const okSingle = await postAi(singleBody);
    assert.equal(okSingle.status, 200);
    assert.equal(captured.body, singleBody);
    assert.equal(aiDigest('character', captured.body), aiDigest('character', singleBody));
    assert.equal(captured.headers.get('x-app-type'), 'cupid');
    assert.equal(captured.headers.get('x-roleplay-surface'), 'game');
    assert.equal(captured.headers.get('x-user-id'), f.guestId);
    assert.equal(captured.headers.get('x-ai-proof'), 'proof-token-123');
    assert.equal(captured.headers.get('x-response-speakers'), 'Seoyeon');
    assert.equal(captured.redirect, 'manual');
    assert.equal(okSingle.headers.get('content-encoding'), 'identity');
    assert.equal(okSingle.headers.get('x-accel-buffering'), 'no');
    assert.equal(okSingle.headers.get('cache-control'), 'no-store');

    // Realistic group payload with max_tokens: 1800 and custom key ordering
    const groupBody = '{"stream":true,"chatMode":"group","max_tokens":1800,"appType":"cupid","roleplaySurface":"game","messages":[{"role":"user","content":"hello"}],"responseSpeakers":[{"id":"Yuna","name":"유나"}],"turnId":"turn_grp_1"}';
    const okGroup = await postAi(groupBody, { 'x-chat-mode': 'group' });
    assert.equal(okGroup.status, 200);
    assert.equal(captured.body, groupBody);
    assert.equal(aiDigest('character', captured.body), aiDigest('character', groupBody));

    // Unauthenticated -> 401
    const unauth = await postAi(singleBody, { Cookie: '' });
    assert.equal(unauth.status, 401);

    // Wrong origin -> 403
    const badOrigin = await postAi(singleBody, {}, 'https://evil.example');
    assert.equal(badOrigin.status, 403);

    // Unknown key -> 400
    const unknownKey = await postAi(JSON.stringify({ messages: [{ role: 'user', content: 'hi' }], evilKey: true }));
    assert.equal(unknownKey.status, 400);

    // Wrong appType / roleplaySurface -> 400
    const badApp = await postAi(JSON.stringify({ messages: [{ role: 'user', content: 'hi' }], appType: 'harem' }));
    assert.equal(badApp.status, 400);
    const badSurface = await postAi(JSON.stringify({ messages: [{ role: 'user', content: 'hi' }], roleplaySurface: 'gallery' }));
    assert.equal(badSurface.status, 400);

    // max_tokens over cap -> 400
    const overSingle = await postAi(JSON.stringify({ messages: [{ role: 'user', content: 'hi' }], chatMode: 'single', max_tokens: 1201 }));
    assert.equal(overSingle.status, 400);
    const overGroup = await postAi(JSON.stringify({ messages: [{ role: 'user', content: 'hi' }], chatMode: 'group', max_tokens: 1801 }));
    assert.equal(overGroup.status, 400);

    // Oversized body -> 413
    const huge = JSON.stringify({ messages: [{ role: 'user', content: 'a'.repeat(270000) }] });
    const tooLarge = await postAi(huge);
    assert.equal(tooLarge.status, 413);
  } finally {
    global.fetch = origFetch;
    await Promise.all(f.writes);
    f.restore();
  }
});

test('cupid config.js attaches Authorization Bearer rt1 on search-memory, durable memory, and upload-image', async () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const source = fs.readFileSync(path.join(root, 'assets/js/modules/config.js'), 'utf8');
  const helperStart = source.indexOf('async function resolveCupidRt1Token()');
  const helperEnd = source.indexOf('function makeCupidMigratedClientMsgId');
  assert.ok(helperStart >= 0 && helperEnd > helperStart);
  const calls = [];
  const ctx = {
    API_ENDPOINT: 'https://chatbot-api.archerlab.dev/',
    CUPID_MAIN_MEMORY_EPOCH_KEY: 'cupid:mainMemoryEpoch',
    CUPID_GALLERY_MEMORY_EPOCH: 'gallery01',
    CUPID_DURABLE_MEMORY_TIMEOUT_MS: 2000,
    AbortController, setTimeout, clearTimeout,
    console: { warn() {} },
    localStorage: { getItem: () => 'runtestepoch', setItem() {} },
    getCupidAppId: () => 'cupid',
    getCupidDeviceId: () => 'cupid_dev1_test',
    window: {
      HaremLogIdentity: { resolveProofFor: async () => 'rt1.unit-test-token' },
      CupidFreeTalkCore: {
        getPromptMemoryRetrievalDecision: () => ({ retrieve: true }),
        buildPromptMemoryQuery: () => 'hello',
        filterPromptMemoryHits: hits => hits || [],
      },
    },
    fetch: async (url, init) => {
      calls.push({ url, headers: init.headers });
      return { ok: true, json: async () => ({ ok: true, url: 'https://r2.example/a.png', hits: [], facts: [] }) };
    },
  };
  vm.runInNewContext(source.slice(helperStart, helperEnd), ctx);
  await ctx.prepareCupidPromptMemoryRecall({ charId: 'Seoyeon', value: 'hello', messages: [] });
  await ctx.postCupidDurable('memory-facts/query', 'Seoyeon', {});
  await ctx.uploadImageToR2('data:image/png;base64,AAAA', 'chat', 0);
  assert.equal(calls.length, 3);
  for (const call of calls) {
    assert.equal(call.headers.Authorization, 'Bearer rt1.unit-test-token', `missing rt1 on ${call.url}`);
  }
});

test('ordinary expression grants beyond 500 assets still work', async () => {
  const f = await fixture();
  try {
    for (let i = 0; i < 500; i++) f.grants.add(f.guestId + ':existing-' + i);
    assert.equal((await f.post([f.id])).status, 200);
    assert.equal((await f.serve()).status, 200);
  } finally { f.restore(); }
});

test('special CGs require a grant but no separate adult session, including the verified Nurse ending', async () => {
  for (const id of ['characters/dain_bikini', 'characters/nurse_bikini', 'background/nurse_home_event1', 'background/ending_perfect_nurse']) {
    const f = await fixture(id);
    try {
      assert.equal((await f.serve()).status, 403, id);
      if (id === 'background/ending_perfect_nurse') {
        assert.equal((await f.post([id])).status, 403);
        const proof = { Authorization: 'Bearer rt1.test.proof', 'X-Cupid-Device': 'cupid_dev1_abc123' };
        f.env.CUPID_UNLOCK_VERIFY_FETCH = async () => Response.json({ ok: true, eligible: ['Nurse'] });
        assert.equal((await f.post([id], proof)).status, 200);
      } else {
        assert.equal((await f.post([id])).status, 200);
      }
      const image = await f.serve();
      assert.equal(image.status, 200, id);
      assert.deepEqual(Buffer.from(await image.arrayBuffer()), f.plain);
    } finally { f.restore(); }
  }
});

test('guest gallery shows special CGs and keeps progress requirements', () => {
  const vm = require('node:vm');
  const buttons = {};
  const sandbox = { window: {}, document: { getElementById: () => buttons } };
  for (const script of ['gallery-data', 'gallery-progress', 'gallery-ui-character', 'gallery-ui-cg']) {
    vm.runInNewContext(require('node:fs').readFileSync(path.join(root, 'assets/js/' + script + '.js'), 'utf8'), sandbox);
  }
  const { GalleryProgress, GalleryData, CharacterRenderer, CGRenderer } = sandbox.window;
  const progress = Object.create(GalleryProgress.prototype);
  const ui = { lang: 'ko', progress };
  const characters = new CharacterRenderer(ui);
  for (const id of ['seyoun', 'yuna', 'dain', 'teacher', 'nurse']) {
    const char = GalleryData.getCharacter('ko', id);
    const threshold = ['teacher', 'nurse'].includes(id) ? 80 : 100;
    for (const [score, talks, available] of [[threshold - 1, 30, false], [threshold, 29, false], [threshold, 30, true]]) {
      progress.getAffinity = () => score;
      progress.getFreeTalkCount = () => talks;
      characters._renderExpressionButtons(char);
      assert.equal(buttons.innerHTML.includes('data-expr="bikini"'), available, id);
      assert.equal(buttons.innerHTML.includes('locked special'), !available, id);
    }
  }
  const cg = new CGRenderer(ui);
  cg.gridEl = {};
  for (const unlocked of [false, true]) {
    progress.isUnlocked = () => unlocked;
    cg.render();
    assert.ok(cg.gridEl.innerHTML.includes('data-cg-id="ending_perfect_nurse"'));
    assert.equal(cg.gridEl.innerHTML.includes('data-cupid-asset="assets/images/background/ending_perfect_nurse.png"'), unlocked);
    assert.equal(cg.gridEl.innerHTML.includes('data-cg-id="nurse_home_event1"'), false);
  }
});
