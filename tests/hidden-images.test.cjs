'use strict';
// harem 백업 뷰어에서 숨긴 이미지가 cupid 서비스(미디어 API·공개 이미지·표정 선택)에서 빠지는지 실제 코드 경로로 확인한다.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const load = name => import(pathToFileURL(path.join(root, name)).href);
const origin = 'https://cupid.test';

// 공유 저장소(chatbot-api 의 /hidden-images) 대역: harem 이 저장한 sha16 목록을 그대로 돌려준다.
function sharedList(shas) {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    return new Response(JSON.stringify({ ok: true, revision: 'r' + shas.length, count: shas.length, sha16: shas, slots: [] }), { status: 200 });
  };
  return { fetchImpl, calls };
}

test('숨김 sha16 → cupid 매니페스트의 논리 id·파일 경로로 변환(png·webp 모두)', async () => {
  const { hiddenAssetsFor } = await load('functions/_lib/hidden-images.js');
  const { MEDIA_MANIFEST } = await load('functions/_lib/media-manifest.js');
  const entry = MEDIA_MANIFEST['characters/dain_active'];
  const webp = entry.files.find(f => f.path.endsWith('.webp'));
  const out = hiddenAssetsFor(MEDIA_MANIFEST, new Set([webp.sha256.slice(0, 16)]));
  assert.deepEqual(out.ids, ['characters/dain_active']);
  assert.deepEqual(out.paths, entry.files.map(f => f.path).sort());
  assert.deepEqual(hiddenAssetsFor(MEDIA_MANIFEST, new Set()), { ids: [], paths: [] });
});

test('/api/media 는 숨긴 파일을 404 로 막고, 해제하면 다시 서비스한다(공개 id 와 보호 id 모두 권한 확인 뒤 즉시)', async () => {
  const hiddenLib = await load('functions/_lib/hidden-images.js');
  const media = await load('functions/api/media.js');
  const { MEDIA_MANIFEST } = await load('functions/_lib/media-manifest.js');
  const id = 'characters/dain_normal'; // PUBLIC_LOGICAL_IDS: 세션 없이 읽는 자산
  const entry = MEDIA_MANIFEST[id];
  const file = entry.files.find(f => f.path.endsWith('.webp'));
  const bucket = { get: async key => { assert.equal(key, file.key); return { body: new Response('pixels').body, size: file.size, etag: file.etag }; } };
  const oldCaches = global.caches, oldFetch = globalThis.fetch;
  global.caches = { default: { match: async () => undefined, put: async () => {} } };
  try {
    const request = () => new Request(`${origin}/api/media?asset=${id}&v=${entry.version}`, { headers: { 'Sec-Fetch-Site': 'same-origin' } });
    const serve = () => media.onRequestGet({ request: request(), env: { MEDIA_BUCKET: bucket }, waitUntil() {} });
    let clock = 10_000_000;
    const useList = (shas) => {
      const shared = sharedList(shas);
      hiddenLib.resetHiddenImagesMemo();
      globalThis.fetch = async (url, init) => shared.fetchImpl(url, init);
      clock += 60000;
      return shared;
    };
    useList([]);
    assert.equal((await serve()).status, 200, '숨기기 전에는 정상 서비스');

    // 같은 sha16 이 harem 저장소에 들어오면 즉시(메모 만료 후) 막힌다.
    const shared = useList([file.sha256.slice(0, 16)]);
    const blocked = await serve();
    assert.equal(blocked.status, 404);
    assert.deepEqual(await blocked.json(), { error: 'hidden_asset' });
    assert.equal(blocked.headers.get('cache-control'), 'no-store');
    assert.ok(shared.calls.every(u => u.endsWith('/hidden-images')), '공유 저장소 한 곳만 조회');

    // 같은 id 의 다른 파일(png)만 숨겨도 id 전체가 막힌다.
    const png = entry.files.find(f => f.path.endsWith('.png'));
    if (png) {
      useList([png.sha256.slice(0, 16)]);
      assert.equal((await serve()).status, 404);
    }

    // 해제하면 복원
    useList([]);
    assert.equal((await serve()).status, 200);

    // 조회가 처음부터 실패하면 숨기지 않는다(fail-open)
    hiddenLib.resetHiddenImagesMemo();
    globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
    assert.equal((await serve()).status, 200);
  } finally { global.caches = oldCaches; globalThis.fetch = oldFetch; hiddenLib.resetHiddenImagesMemo(); }
});

test('/api/hidden-assets 는 숨김 id·경로를 내려주고, 공개 이미지 경로도 같은 sha 로 막는다', async () => {
  const hiddenLib = await load('functions/_lib/hidden-images.js');
  const endpoint = await load('functions/api/hidden-assets.js');
  const { serveImage } = await load('functions/_lib/public-images.js');
  const { MEDIA_MANIFEST } = await load('functions/_lib/media-manifest.js');
  const entry = MEDIA_MANIFEST['characters/dain_active'];
  const sha16 = entry.files.find(f => f.path.endsWith('.webp')).sha256.slice(0, 16);
  const oldFetch = globalThis.fetch;
  try {
    hiddenLib.resetHiddenImagesMemo();
    globalThis.fetch = sharedList([sha16]).fetchImpl;
    const res = await endpoint.onRequestGet();
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.ok(data.ids.includes('characters/dain_active'));
    assert.ok(data.paths.includes('assets/images/characters/dain_active.webp'));
    assert.ok(data.paths.includes('assets/images/characters/dain_active.png'));

    // 공개 이미지(public-images.json) 경로: 같은 파일이면 404, 다른 파일은 200
    const full = sha16 + '0'.repeat(48), other = 'ffffffffffffffff' + '0'.repeat(48);
    const manifest = {
      routes: { 'assets/images/hidden.webp': 'h.webp', 'assets/images/other.webp': 'o.webp' },
      objects: {
        'h.webp': { key: 'objects/h.webp', sha256: full, bytes: 3, etag: 'e1', contentType: 'image/webp' },
        'o.webp': { key: 'objects/o.webp', sha256: other, bytes: 3, etag: 'e2', contentType: 'image/webp' },
      },
    };
    const bucket = { get: async key => ({ size: 3, etag: key.includes('h.') ? 'e1' : 'e2', body: new Response('abc').body }) };
    const noCache = { match: async () => undefined, put: async () => {} };
    const hidden = { getHiddenImages: hiddenLib.getHiddenImages, hiddenShaOf: hiddenLib.hiddenShaOf };
    const get = name => serveImage({ request: new Request(`${origin}/${name}`), env: { PUBLIC_IMAGE_BUCKET: bucket }, waitUntil() {}, next: () => new Response('next') }, manifest, noCache, hidden);
    assert.equal((await get('assets/images/hidden.webp')).status, 404);
    assert.equal((await get('assets/images/other.webp')).status, 200);
  } finally { globalThis.fetch = oldFetch; hiddenLib.resetHiddenImagesMemo(); }
});

test('클라이언트: 숨긴 표정은 AI 표정 목록과 변형 선택에서 빠지고 다른 표정·변형으로 건너뛴다', () => {
  const source = fs.readFileSync(path.join(root, 'assets/js/prompts.js'), 'utf8');
  const values = new Map();
  const window = { localStorage: { getItem: k => values.get(k), setItem: (k, v) => values.set(k, v) } };
  vm.runInNewContext(source, { window, console });
  const dainExpr = window.CHARACTER_EXPRESSIONS.Dain;
  assert.ok(dainExpr.active && dainExpr.normal, '숨기기 전에는 표정이 모두 있다');
  const flushed = window.CHARACTER_EXPRESSION_VARIANTS.Dain.flushed;
  assert.ok(flushed.length >= 3);

  window.applyCupidHiddenAssets([
    'assets/images/characters/dain_active.png', 'assets/images/characters/dain_active.webp',
    flushed[1], flushed[1].replace(/\.png$/, '.webp'),
  ]);
  assert.equal('active' in window.CHARACTER_EXPRESSIONS.Dain, false, '숨긴 표정은 선택지에서 빠진다');
  assert.equal(window.CHARACTER_EXPRESSIONS.Dain.normal, dainExpr.normal, 'normal 은 유지');
  assert.equal(window.isCupidAssetHidden(flushed[1]), true);

  const picks = new Set();
  for (let i = 0; i < flushed.length * 3; i += 1) {
    picks.add(window.pickCharacterExpressionVariant('Dain', 'flushed', flushed[0], () => ((i % flushed.length) + 0.5) / flushed.length, { scope: 's', turn: `t${i}` }));
  }
  assert.equal(picks.has(flushed[1]), false, '숨긴 변형은 뽑지 않는다');
  assert.ok(picks.size >= 1);
  // 기본 경로가 숨겨진 경우에도 보이는 변형으로 대체
  window.applyCupidHiddenAssets([flushed[0], flushed[0].replace(/\.png$/, '.webp')]);
  const alt = window.pickCharacterExpressionVariant('Dain', 'flushed', flushed[0], () => 0, { scope: 's2', turn: 'x' });
  assert.notEqual(alt, flushed[0]);
  // 해제하면 복원
  window.applyCupidHiddenAssets([]);
  assert.ok('active' in window.CHARACTER_EXPRESSIONS.Dain);
  assert.equal(window.isCupidAssetHidden(flushed[1]), false);
});

test('클라이언트 로더: 네트워크 실패는 조용히 넘기고 그 밖의 오류는 전역 오류 보고로 올린다', async () => {
  const source = fs.readFileSync(path.join(root, 'assets/js/prompts.js'), 'utf8');
  const window = { localStorage: { getItem: () => null, setItem() {} } };
  const timers = [];
  vm.runInNewContext(source, { window, console, setTimeout: (fn) => { timers.push(fn); return 0; } });
  assert.equal(await window.refreshCupidHiddenAssets(async () => { throw new TypeError('Failed to fetch'); }), false);
  assert.equal(timers.length, 0, '네트워크 실패는 보고하지 않는다');
  assert.equal(await window.refreshCupidHiddenAssets(async () => { throw new TypeError("Cannot read properties of undefined (reading 'x')"); }), false);
  assert.equal(timers.length, 1, '코드 오류는 전역 오류로 다시 던진다');
  assert.throws(() => timers[0](), /Cannot read properties/);
  assert.equal(await window.refreshCupidHiddenAssets(async () => new Response(JSON.stringify({ ok: true, paths: ['assets/images/characters/dain_active.webp'] }))), true);
  assert.equal('active' in window.CHARACTER_EXPRESSIONS.Dain, false);
});
