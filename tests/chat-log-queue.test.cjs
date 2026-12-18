'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function harness(post = async () => new Response('{"ok":true}')) {
    const source = fs.readFileSync(process.env.CUPID_LOG_TEST_SOURCE
        || path.join(__dirname, '../assets/js/modules/config.js'), 'utf8');
    const storage = new Map();
    const requests = [], reports = [], timers = new Map();
    let now = 1000000, timerId = 0;
    const context = vm.createContext({
        window: { CupidStorage: {
            getItem: key => storage.get(key) || null,
            setItem: (key, value) => storage.set(key, value),
            removeItem: key => storage.delete(key)
        } },
        navigator: { onLine: true }, API_ENDPOINT: 'https://logs.test/',
        Date: class extends Date { static now() { return now; } },
        console: { warn() {} }, AbortController, Blob,
        setTimeout: (fn, delay) => { timers.set(++timerId, { fn, delay }); return timerId; },
        clearTimeout: id => timers.delete(id),
        logCupidError: (error, options) => reports.push({ error, ...options }),
        fetch: async (url, init) => {
            const body = JSON.parse(init.body);
            requests.push({ url, body, init });
            return post(body, url);
        }
    });
    vm.runInContext(source.slice(source.indexOf('const CUPID_CHAT_LOG_QUEUE_KEY'),
        source.indexOf('async function saveCupidChatLog(')), context);
    return { context, requests, reports, storage, timers,
        advance: ms => { now += ms; },
        run: code => vm.runInContext(code, context),
        logs: () => JSON.parse(storage.get('cupid_pending_chat_logs_v1') || '[]'),
        acks: () => JSON.parse(storage.get('cupid_pending_render_acks_v1') || '[]') };
}

test('single, gallery and group log payloads retain selected portrait snapshots and group expressions', async () => {
    const h=harness(),source=fs.readFileSync(path.join(__dirname,'../assets/js/modules/config.js'),'utf8');
    vm.runInContext(source.slice(source.indexOf('async function saveCupidChatLog('),source.indexOf('function limitCupidLogText(')),h.context);
    const saved=[];
    Object.assign(h.context,{getCupidDeviceId:()=> 'fixture',getCupidLanguage:()=> 'en',getCupidAppId:()=> 'cupid',
        getCurrentCupidConversationDay:()=>1,resolveCupidConversationDay:day=>day,normalizeCupidConversationDay:day=>day,
        getCupidResponseLogMetadata:()=>({}),normalizeCupidChatLogAffinity:value=>value??null,
        persistCupidChatLogEntries:async entries=>saved.push(...entries),URL});
    const portrait='assets/images/characters/seyoun_date_shy.webp';
    await h.context.saveCupidChatLog({charId:'Seoyeon',assistantContent:'Hello',sessionId:'day4_date',expression:'shy',avatarAsset:portrait});
    await h.context.saveCupidChatLog({charId:'Seoyeon',assistantContent:'Hello',sessionId:'gallery-freetalk',expression:'shy',avatarAsset:portrait});
    await h.context.saveCupidGroupChatLog({turnId:'fixture',participants:['Seoyeon','Yuna'],assistantMessages:[{speakerId:'Seoyeon',content:'Hello',expression:'shy',avatarAsset:portrait},{speakerId:'Yuna',content:'Hi',expression:'sad',avatarAsset:'assets/images/characters/yuna_sad.webp'}]});
    assert.equal(saved.length,4);
    assert.ok(saved.slice(0,3).every(e=>e.avatarAsset===portrait&&e.expression==='shy'));
    assert.equal(saved[3].avatarAsset,'assets/images/characters/yuna_sad.webp');
    assert.equal(saved[3].expression,'sad');
    // Date outfit paths are not shuffle-bag variants of expression "shy".
    assert.equal(saved[0].expressionVariant, undefined);
    const select=h.context.getCupidChatAvatarAsset;
    assert.equal(select({dataset:{cupidAvatarAsset:portrait,rawSrc:'wrong'}}),portrait);
    assert.equal(select({dataset:{rawSrc:'/api/media?asset=assets%2Fimages%2Fcharacters%2Fyuna_sad.png&guest=private'}}),'assets/images/characters/yuna_sad.webp');
    assert.equal(select({dataset:{rawSrc:'blob:secret'}}),'');
    h.run(`enqueueCupidChatLog(${JSON.stringify(saved[0])})`);
    assert.equal(h.logs()[0].avatarAsset,portrait);
    await h.run('flushCupidChatLogQueue()');
    assert.equal(h.requests.at(-1).body.avatarAsset,portrait);
});

test('climax variant selection is written into the chat-log payload as expressionVariant and avatarAsset', async () => {
    const h=harness(),source=fs.readFileSync(path.join(__dirname,'../assets/js/modules/config.js'),'utf8');
    vm.runInContext(source.slice(source.indexOf('async function saveCupidChatLog('),source.indexOf('function limitCupidLogText(')),h.context);
    const saved=[];
    Object.assign(h.context,{getCupidDeviceId:()=> 'fixture',getCupidLanguage:()=> 'en',getCupidAppId:()=> 'cupid',
        getCurrentCupidConversationDay:()=>1,resolveCupidConversationDay:day=>day,normalizeCupidConversationDay:day=>day,
        getCupidResponseLogMetadata:()=>({}),normalizeCupidChatLogAffinity:value=>value??null,
        persistCupidChatLogEntries:async entries=>saved.push(...entries),URL});

    const climaxVariantPath='assets/images/characters/dain_climax_02.png';
    const climaxAvatar=h.context.getCupidChatAvatarAssetFromPath(climaxVariantPath);
    assert.equal(climaxAvatar,'assets/images/characters/dain_climax_02.webp');
    assert.equal(h.context.getCupidExpressionVariantId(climaxVariantPath,'climax'),'02');
    assert.equal(h.context.getCupidExpressionVariantId(climaxAvatar,'climax'),'02');
    assert.equal(h.context.getCupidExpressionVariantId('assets/images/characters/dain_climax.webp','climax'),'01');

    await h.context.saveCupidChatLog({
        charId:'Dain',
        assistantContent:'...',
        sessionId:'gallery-freetalk',
        expression:'climax',
        expressionVariant:'02',
        avatarAsset:climaxAvatar
    });
    assert.equal(saved.length,1);
    assert.equal(saved[0].expression,'climax');
    assert.equal(saved[0].expressionVariant,'02');
    assert.equal(saved[0].avatarAsset,climaxAvatar);

    // Derives variant id from avatarAsset when expressionVariant was omitted by the caller.
    saved.length=0;
    await h.context.saveCupidChatLog({
        charId:'Dain',
        assistantContent:'...',
        sessionId:'day5_talk',
        expression:'climax',
        avatarAsset:climaxAvatar
    });
    assert.equal(saved[0].expressionVariant,'02');

    h.run(`enqueueCupidChatLog(${JSON.stringify(saved[0])})`);
    await h.run('flushCupidChatLogQueue()');
    assert.equal(h.requests.at(-1).body.expressionVariant,'02');
    assert.equal(h.requests.at(-1).body.avatarAsset,climaxAvatar);
    assert.equal(h.requests.at(-1).body.expression,'climax');
});

test('retryable server errors survive six attempts and recover with the original ID', async () => {
    let status = 503;
    const h = harness(async () => new Response('{"ok":true}', { status }));
    h.run("enqueueCupidChatLog({ appId: 'cupid', clientMsgId: 'saved-turn', content: 'reply' })");
    for (let attempt = 1; attempt <= 8; attempt++) {
        await h.run('flushCupidChatLogQueue()');
        assert.equal(h.logs()[0]?.attempts, attempt);
        h.advance(120000);
    }
    assert.equal(h.reports.filter(r => r.errorType === 'chat_log_send_failed').length, 1);
    assert.equal(h.reports.filter(r => r.errorType === 'chat_log_delivery_delayed').length, 1);
    assert.equal(h.reports.filter(r => r.errorType === 'chat_log_queue_dropped').length, 0);
    status = 200;
    await h.run('flushCupidChatLogQueue()');
    assert.equal(h.logs().length, 0);
    assert.ok(h.requests.every(r => r.body.clientMsgId === 'saved-turn'));
    assert.ok(h.requests.every(r => !('nextAttemptAt' in r.body) && !('attempts' in r.body)));
});

test('failed rows and their receipts do not block newer successful rows and receipts', async () => {
    const h = harness(async body => new Response('{"ok":true}', { status: body.clientMsgId === 'bad' ? 500 : 200 }));
    h.run(`enqueueCupidChatLogs(['bad', 'good'].map(clientMsgId => ({ appId: 'cupid', clientMsgId, content: 'reply' })));
        ['bad', 'good'].forEach(clientMsgId => enqueueCupidRenderAck({ appId: 'cupid', clientMsgId }));`);
    await h.run('flushCupidChatLogQueue()');
    await h.run('flushCupidChatRenderAckQueue()');
    assert.deepEqual(h.logs().map(r => r.clientMsgId), ['bad']);
    assert.deepEqual(h.acks().map(r => r.clientMsgId), ['bad']);
    assert.equal(h.requests.filter(r => r.url.endsWith('/render-ack')).length, 1);
    assert.equal(h.requests.at(-1).body.clientMsgId, 'good');
    const before = h.requests.length;
    await h.run('flushCupidChatLogQueue()');
    assert.equal(h.requests.length, before, 'repeated flushes respect the retry deadline');
});

test('render receipt failures also survive six attempts without blocking other receipts', async () => {
    let status = 429;
    const h = harness(async body => new Response('{"ok":true}', { status: body.clientMsgId === 'bad' ? status : 200 }));
    h.run(`['bad', 'good'].forEach(clientMsgId => enqueueCupidRenderAck({ appId: 'cupid', clientMsgId }));`);
    for (let attempt = 1; attempt <= 7; attempt++) {
        await h.run('flushCupidChatRenderAckQueue()');
        assert.equal(h.acks()[0]?.attempts, attempt);
        h.advance(120000);
    }
    assert.deepEqual(h.acks().map(r => r.clientMsgId), ['bad']);
    status = 200;
    await h.run('flushCupidChatRenderAckQueue()');
    assert.equal(h.acks().length, 0);
});

test('offline backlog exceeding the former limits retains every row and receipt', async () => {
    const h = harness();
    h.context.navigator.onLine = false;
    h.run(`for (let i = 0; i < 150; i++) {
        const entry = { appId: 'cupid', clientMsgId: 'turn-' + i, content: 'reply' };
        enqueueCupidChatLog(entry); enqueueCupidRenderAck(entry);
    }`);
    await h.run('flushCupidChatLogQueue()');
    assert.equal(h.requests.length, 0);
    assert.equal(h.logs().length, 150);
    assert.equal(h.acks().length, 150);
    h.context.navigator.onLine = true;
    await h.run('flushCupidChatLogQueue()');
    await h.run('flushCupidChatRenderAckQueue()');
    assert.equal(h.requests.length, 300);
    assert.equal(h.logs().length + h.acks().length, 0);
});

test('network interruptions retain rows and non-retryable payload errors cannot clog the queue', async () => {
    let online = false;
    const h = harness(async body => {
        if (!online) throw new TypeError('Failed to fetch');
        return new Response('{"ok":true}', { status: body.clientMsgId === 'invalid' ? 400 : 200 });
    });
    h.run(`enqueueCupidChatLogs(['invalid', 'valid'].map(clientMsgId => ({ appId: 'cupid', clientMsgId, content: 'reply' })))`);
    for (let i = 0; i < 7; i++) {
        await h.run('flushCupidChatLogQueue()');
        h.advance(120000);
    }
    assert.equal(h.logs().length, 2);
    online = true;
    await h.run('flushCupidChatLogQueue()');
    assert.equal(h.logs().length, 0);
    const dropped = h.reports.filter(r => r.errorType === 'chat_log_queue_dropped');
    assert.equal(dropped.length, 1);
    assert.equal(dropped[0].extra.httpStatus, 400);
    assert.equal(dropped[0].extra.reason, 'non_retryable');
});

test('a stalled response body times out, releases the flush, and lets the next row save', async () => {
    const h = harness(async body => body.clientMsgId === 'stalled'
        ? { ok: true, status: 200, text: () => new Promise(() => {}) }
        : new Response('{"ok":true}'));
    h.run(`enqueueCupidChatLogs(['stalled', 'next'].map(clientMsgId => ({ appId: 'cupid', clientMsgId, content: 'reply' })))`);
    const flushing = h.run('flushCupidChatLogQueue()');
    await Promise.resolve();
    const timeout = [...h.timers.values()].find(timer => timer.delay === 60000);
    assert.ok(timeout);
    timeout.fn();
    await flushing;
    assert.deepEqual(h.logs().map(r => r.clientMsgId), ['stalled']);
    assert.equal(h.logs()[0].attempts, 1);
    assert.equal(h.requests.length, 2);
    assert.equal(h.requests[0].init.signal.aborted, true);
    assert.equal(h.run('cupidChatLogFlushPromise'), null);
});

test('concurrent save calls join the active flush without duplicate requests or lost rows', async () => {
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const h = harness(async body => {
        if (body.clientMsgId === 'first') await gate;
        return new Response('{"ok":true}');
    });
    h.run("enqueueCupidChatLog({ appId: 'cupid', clientMsgId: 'first', content: 'reply' })");
    const first = h.run('flushCupidChatLogQueue()');
    h.run("enqueueCupidChatLog({ appId: 'cupid', clientMsgId: 'second', content: 'reply' })");
    const second = h.run('flushCupidChatLogQueue()');
    release();
    await Promise.all([first, second]);
    assert.deepEqual(h.requests.map(r => r.body.clientMsgId), ['first', 'second']);
    assert.equal(h.logs().length, 0);
});

test('a final reply replaces its pending preview and cannot be erased by an earlier acknowledgement', async () => {
    let release; const gate = new Promise(resolve => { release = resolve; });
    const h = harness(async body => { if (body.content === 'preview') await gate; return new Response('{"ok":true}'); });
    h.run("enqueueCupidChatLog({appId:'cupid',clientMsgId:'turn',content:'preview'})");
    const pending = h.run('flushCupidChatLogQueue()');
    h.run("enqueueCupidChatLog({appId:'cupid',clientMsgId:'turn',content:'complete response'})");
    release(); await pending;
    assert.deepEqual(h.requests.map(r=>r.body.content), ['preview','complete response']);
    assert.equal(h.logs().length,0);
});

test('HTTP 200 without D1 acknowledgement retains the message for retry', async () => {
    const h=harness(async()=>new Response('<html>upstream page</html>'));
    h.run("enqueueCupidChatLog({appId:'cupid',clientMsgId:'unconfirmed',content:'visible'})");
    await h.run('flushCupidChatLogQueue()');assert.equal(h.logs().length,1);assert.equal(h.logs()[0].attempts,1);
});

// D1 error_logs #6461 (2026-11-04): cupid-en reported chat_log_delivery_delayed for
// "TimeoutError: fetch timeout after 60000ms" (httpStatus 0, attempts 6) while the entry was still queued.
// A network timeout is transient: keep retrying silently and only report server (HTTP) failures.
test('network timeouts stay queued without delivery_delayed reports (row 6461)', async () => {
    const h = harness(() => new Promise(() => {}));
    h.run("enqueueCupidChatLog({ appId: 'cupid-en', clientMsgId: 'cupid-mw1r2wp2-a-73dl5wbs', content: 'x'.repeat(36) })");
    const timeoutMs = h.run('CUPID_LOG_REQUEST_TIMEOUT_MS');
    for (let attempt = 1; attempt <= 8; attempt++) {
        const flushing = h.run('flushCupidChatLogQueue()');
        await new Promise(resolve => setImmediate(resolve));
        for (const [id, timer] of [...h.timers]) {
            if (timer.delay === timeoutMs) { h.timers.delete(id); timer.fn(); }
        }
        await flushing;
        assert.equal(h.logs()[0]?.attempts, attempt);
        assert.match(h.logs()[0].lastError, /fetch timeout after/);
        h.advance(120000);
    }
    assert.deepEqual(h.reports.map(r => r.errorType), []);
});

test('2026-12-18 D1 stat-delta audit: pagehide keepalive retains upgraded realtime entry and normalizeCupidChatLogAffinity clamps [-100, 100]', async () => {
    const source = fs.readFileSync(path.join(__dirname, '../assets/js/modules/config.js'), 'utf8');
    let releaseKeepalive;
    const gate = new Promise(resolve => { releaseKeepalive = resolve; });
    const h = harness(async body => {
        if (body.logSource === 'client-reply') await gate;
        return new Response('{"ok":true}');
    });
    vm.runInContext(source.slice(source.indexOf('function normalizeCupidChatLogAffinity('), source.indexOf('function getCupidResponseLogMetadata(')), h.context);
    h.context.window.__cupidKeepaliveBudget = { reserve: () => true, release() {} };
    assert.equal(h.context.normalizeCupidChatLogAffinity(145.6), 100);
    assert.equal(h.context.normalizeCupidChatLogAffinity(-120), -100);
    assert.equal(h.context.normalizeCupidChatLogAffinity(3.6), 4);

    h.run("enqueueCupidChatLog({ appId: 'cupid', clientMsgId: 'turn-upgrade', logSource: 'client-reply', content: 'preview', affinityChange: 1 })");
    const started = h.run('sendCupidPendingLogsOnPageHide()');
    assert.equal(started, 1);
    // Before keepalive finishes, final realtime save upgrades the same clientMsgId with affinityCurrent
    h.run("enqueueCupidChatLog({ appId: 'cupid', clientMsgId: 'turn-upgrade', logSource: 'realtime', content: 'final', affinityChange: 1, affinityCurrent: 45 })");
    releaseKeepalive();
    await new Promise(resolve => setImmediate(resolve));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(h.logs().length, 1, 'upgraded realtime entry with affinityCurrent must NOT be deleted by resolved client-reply keepalive');
    assert.equal(h.logs()[0].logSource, 'realtime');
    assert.equal(h.logs()[0].affinityCurrent, 45);
});
