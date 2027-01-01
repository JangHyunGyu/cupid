'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const path = require('node:path');
const {
    callDeepSeek,
    normalizeOpenRouterModel,
    parseTextModelRoutes,
    OPENROUTER_ENDPOINT,
    OFFICIAL_DEEPSEEK_ENDPOINT,
    OPENROUTER_MODEL,
    OPENROUTER_GEMMA_MAX_TOKENS,
    OPENROUTER_GEMMA_MODEL,
    OPENROUTER_GEMMA_PROVIDER,
    OPENROUTER_DEEPSEEK_MODEL,
    OPENROUTER_NEMOTRON_MODEL,
    OPENROUTER_QWEN_MODEL,
} = require('../deepseek_api');
const { resolveTextModelAdapter } = require('../model_adapters/index.cjs');

function jsonResponse(status, body) {
    return {
        ok: status >= 200 && status < 300,
        status,
        text: async () => JSON.stringify(body),
    };
}

test('Cupid tools prefer Venice fp4 with DeepInfra fp4 Turbo fallback', async () => {
    const calls = [];
    const text = await callDeepSeek('hello', {
        openRouterApiKey: 'or-test',
        fetchImpl: async (url, init) => {
            calls.push({ url, body: JSON.parse(init.body) });
            return jsonResponse(200, { choices: [{ message: { content: 'ok' } }] });
        },
    });

    assert.equal(text, 'ok');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, OPENROUTER_ENDPOINT);
    assert.equal(calls[0].body.model, OPENROUTER_MODEL);
    assert.equal(calls[0].body.model, OPENROUTER_GEMMA_MODEL);
    assert.equal(OPENROUTER_GEMMA_PROVIDER, 'venice/fp4');
    assert.deepEqual(calls[0].body.provider, {
        order: ['venice/fp4', 'deepinfra/turbo'],
        only: ['venice/fp4', 'deepinfra/turbo'],
        quantizations: ['fp4'],
        allow_fallbacks: false,
        require_parameters: true,
    });
    assert.deepEqual(calls[0].body.reasoning, { effort: 'none', enabled: false });
    assert.equal(calls[0].body.include_reasoning, undefined);
    assert.equal('thinking' in calls[0].body, false);
    assert.equal(calls[0].body.max_tokens, OPENROUTER_GEMMA_MAX_TOKENS);
    assert.equal(normalizeOpenRouterModel('deepseek-v4-flash'), OPENROUTER_DEEPSEEK_MODEL);
});

test('Cupid JSON tools use Gemma JSON mode', async () => {
    const calls = [];
    const text = await callDeepSeek('hello', {
        openRouterApiKey: 'or-test',
        json: true,
        fetchImpl: async (url, init) => {
            const body = JSON.parse(init.body);
            calls.push({ url, body });
            return jsonResponse(200, { choices: [{ message: { content: '{"ok":true}' } }] });
        },
    });

    assert.equal(text, '{"ok":true}');
    assert.deepEqual(calls[0].body.response_format, { type: 'json_object' });
    assert.equal('tools' in calls[0].body, false);
    assert.equal('thinking' in calls[0].body, false);
});

test('Cupid default route fails after the allowed providers are exhausted without changing models', async () => {
    const calls = [];
    await assert.rejects(callDeepSeek('hello', {
        openRouterApiKey: 'or-test',
        fetchImpl: async (url, init) => {
            calls.push({ url, body: JSON.parse(init.body) });
            return jsonResponse(503, { error: { message: 'temporary' } });
        },
    }), /Text model routes exhausted/);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].body.model, OPENROUTER_GEMMA_MODEL);
    assert.deepEqual(calls[0].body.provider.order, ['venice/fp4', 'deepinfra/turbo']);
    assert.deepEqual(calls[0].body.provider.only, ['venice/fp4', 'deepinfra/turbo']);
    assert.equal(calls[0].body.provider.allow_fallbacks, false);
});

test('Cupid route configuration can switch to official DeepSeek or any OpenRouter model', async () => {
    assert.deepEqual(parseTextModelRoutes('official:deepseek-v4-flash,openrouter:mistralai/mistral-small'), [
        { provider: 'official', model: 'deepseek-v4-flash' },
        { provider: 'openrouter', model: 'mistralai/mistral-small' },
    ]);

    const calls = [];
    const text = await callDeepSeek('hello', {
        textModelRoutes: 'official:deepseek-v4-flash',
        deepSeekApiKey: 'ds-test',
        fetchImpl: async (url, init) => {
            calls.push({ url, body: JSON.parse(init.body) });
            return jsonResponse(200, { choices: [{ message: { content: 'official-ok' } }] });
        },
    });
    assert.equal(text, 'official-ok');
    assert.equal(calls[0].url, OFFICIAL_DEEPSEEK_ENDPOINT);
    assert.equal(calls[0].body.model, 'deepseek-v4-flash');
    assert.equal('provider' in calls[0].body, false);
});

test('Cupid direct tools keep model-native protocols behind isolated adapters', () => {
    const qwen = resolveTextModelAdapter({ provider: 'openrouter', model: OPENROUTER_QWEN_MODEL });
    const gemma = resolveTextModelAdapter({ provider: 'openrouter', model: OPENROUTER_GEMMA_MODEL });
    const nemotron = resolveTextModelAdapter({ provider: 'openrouter', model: OPENROUTER_NEMOTRON_MODEL });
    const openRouterDeepSeek = resolveTextModelAdapter({ provider: 'openrouter', model: OPENROUTER_DEEPSEEK_MODEL });
    const officialDeepSeek = resolveTextModelAdapter({ provider: 'official', model: 'deepseek-v4-flash' });
    assert.equal(qwen.id, 'openrouter-qwen');
    assert.equal(gemma.id, 'openrouter-generic');
    assert.equal(nemotron.id, 'openrouter-nemotron');
    assert.equal(openRouterDeepSeek.id, 'openrouter-deepseek');
    assert.equal(officialDeepSeek.id, 'official-deepseek');

    const qwenPayload = {};
    qwen.applyPayload(qwenPayload, { wantsJson: true });
    assert.deepEqual(qwenPayload.response_format, { type: 'json_object' });
    assert.deepEqual(qwenPayload.reasoning, { effort: 'none', enabled: false });
    assert.deepEqual(qwenPayload.provider.only, ['alibaba']);
    assert(!('tools' in qwenPayload));

    const gemmaPayload = { model: OPENROUTER_GEMMA_MODEL };
    gemma.applyPayload(gemmaPayload, { wantsJson: true });
    assert.deepEqual(gemmaPayload.provider.order, ['venice/fp4', 'deepinfra/turbo']);
    assert.deepEqual(gemmaPayload.provider.only, ['venice/fp4', 'deepinfra/turbo']);
    assert.deepEqual(gemmaPayload.provider.quantizations, ['fp4']);
    assert.equal(gemmaPayload.provider.allow_fallbacks, false);
    assert.deepEqual(gemmaPayload.response_format, { type: 'json_object' });
    assert.deepEqual(gemmaPayload.reasoning, { effort: 'none', enabled: false });

    const nemotronPayload = {};
    nemotron.applyPayload(nemotronPayload, { wantsJson: true });
    assert('tools' in nemotronPayload);
    assert(!('response_format' in nemotronPayload));
    assert(!('thinking' in nemotronPayload));

    const deepSeekPayload = {};
    openRouterDeepSeek.applyPayload(deepSeekPayload, { wantsJson: true });
    assert('response_format' in deepSeekPayload);
    assert('thinking' in deepSeekPayload);
    assert(!('tools' in deepSeekPayload));

    const transportSource = fs.readFileSync(path.join(__dirname, '..', 'deepseek_api.js'), 'utf8');
    assert.doesNotMatch(transportSource, /response_format|tool_calls|tool_choice/);
    assert.match(transportSource, /adapter\.applyPayload/);
    assert.match(transportSource, /adapter\.extractText/);
});

test('Cupid browser FreeTalk requests keep game and gallery provider surfaces separate', () => {
    const mainSource = fs.readFileSync(path.join(__dirname, '..', 'assets/js/modules/FreeTalkSystem.js'), 'utf8');
    const gallerySource = fs.readFileSync(path.join(__dirname, '..', 'assets/js/gallery-freetalk.js'), 'utf8');
    const configSource = fs.readFileSync(path.join(__dirname, '..', 'assets/js/modules/config.js'), 'utf8');
    const serviceWorkerSource = fs.readFileSync(path.join(__dirname, '..', 'service-worker.js'), 'utf8');
    const mainSurfaceHeaders = mainSource.match(/["']x-roleplay-surface["']\s*:\s*["']game["']/g) || [];
    const mainSurfaceBodies = mainSource.match(/roleplaySurface\s*:\s*["']game["']/g) || [];
    const gallerySurfaceHeaders = gallerySource.match(/["']x-roleplay-surface["']\s*:\s*["']gallery["']/g) || [];
    const gallerySurfaceBodies = gallerySource.match(/roleplaySurface\s*:\s*["']gallery["']/g) || [];

    assert.equal(mainSurfaceHeaders.length, 2, 'single and group game FreeTalk must identify the game surface');
    assert.equal(mainSurfaceBodies.length, 2, 'single and group game bodies must preserve the surface contract');
    assert.equal(gallerySurfaceHeaders.length, 1, 'Gallery FreeTalk must identify the gallery surface');
    assert.equal(gallerySurfaceBodies.length, 1, 'Gallery FreeTalk body must preserve the surface contract');
    assert.match(mainSource, /`cupid:ctx:/, 'game cache lineage must remain unchanged');
    assert.match(gallerySource, /`cupid-gft:ctx:/, 'gallery cache lineage must remain unchanged');
    assert.match(configSource, /AI_API_ENDPOINT = "\/api\/ai"/);
    assert.doesNotMatch(mainSource, /openrouter-api\.yama5993\.workers\.dev/);
    assert.doesNotMatch(gallerySource, /openrouter-api\.yama5993\.workers\.dev/);
    assert.match(serviceWorkerSource, /if \(event\.request\.method !== 'GET'\) return;/);
});

test('Cupid Pages proxy forwards the roleplay contract without browser cookies', async () => {
    const aiModule = await import(pathToFileURL(path.join(__dirname, '..', 'functions/api/ai.js')).href);
    const sessionModule = await import(pathToFileURL(path.join(__dirname, '..', 'functions/_lib/media-session.js')).href);
    const env = { CUPID_MEDIA_KEY: randomBytes(32).toString('base64') };
    const sessionRes = await sessionModule.createMediaSession(new Request('https://cupid.archerlab.dev/api/media-session', {
        method: 'POST',
        headers: { Origin: 'https://cupid.archerlab.dev' }
    }), env);
    assert.equal(sessionRes.status, 200);
    const sessionCookie = sessionRes.headers.get('set-cookie').split(';')[0];
    const { guestId } = await sessionRes.json();

    let upstreamCall = null;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
        upstreamCall = { url, init };
        return new Response('streamed response', {
            status: 200,
            headers: { 'Content-Type': 'text/event-stream' }
        });
    };

    try {
        // 교차 출처 차단 확인
        const crossOriginRes = await aiModule.onRequestPost({
            env,
            request: new Request('https://cupid.archerlab.dev/api/ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Cookie: sessionCookie,
                    Origin: 'https://evil.example'
                },
                body: JSON.stringify({ messages: [{ role: 'user', content: '안녕' }] })
            })
        });
        assert.equal(crossOriginRes.status, 403);
        assert.equal(upstreamCall, null);

        // 미인증 요청 차단 확인
        const unauthorizedRes = await aiModule.onRequestPost({
            env,
            request: new Request('https://cupid.archerlab.dev/api/ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Cookie: 'session=private',
                    Origin: 'https://cupid.archerlab.dev'
                },
                body: JSON.stringify({ messages: [{ role: 'user', content: '안녕' }] })
            })
        });
        assert.equal(unauthorizedRes.status, 401);
        assert.equal(upstreamCall, null);

        // messages 배열 누락 본문 차단 확인
        const invalidRes = await aiModule.onRequestPost({
            env,
            request: new Request('https://cupid.archerlab.dev/api/ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Cookie: sessionCookie,
                    Origin: 'https://cupid.archerlab.dev'
                },
                body: JSON.stringify({ stream: true })
            })
        });
        assert.equal(invalidRes.status, 400);
        assert.equal(upstreamCall, null);

        // Invalid signed bodies must be rejected before forwarding.
        for (const fields of [
            { appType: 'forged' }, { roleplaySurface: 'forged' },
            { unexpectedField: 'drop-me' }, { max_tokens: 9999 },
            { chatMode: 'group', max_tokens: 1801 }
        ]) {
            const rejected = await aiModule.onRequestPost({
                env,
                request: new Request('https://cupid.archerlab.dev/api/ai', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Cookie: sessionCookie,
                        Origin: 'https://cupid.archerlab.dev'
                    },
                    body: JSON.stringify({ messages: [{ role: 'user', content: '안녕' }], ...fields })
                })
            });
            assert.equal(rejected.status, 400);
            assert.equal(upstreamCall, null);
        }

        // Valid requests retain the exact proof-bound payload, with trusted headers.
        const request = new Request('https://cupid.archerlab.dev/api/ai', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: `${sessionCookie}; session=private`,
                'x-app-type': 'forged-app',
                'x-roleplay-surface': 'gallery',
                'x-user-id': 'forged-user',
                'x-ai-proof': 'single-use-proof',
                Origin: 'https://cupid.archerlab.dev',
                'x-cache-key': 'cupid:ctx:test'
            },
            body: JSON.stringify({
                messages: [{ role: 'user', content: '안녕' }],
                stream: true,
                appType: 'cupid',
                roleplaySurface: 'game',
                max_tokens: 1200
            })
        });

        const signedBody = await request.clone().text();
        const response = await aiModule.onRequestPost({ request, env });
        assert.equal(upstreamCall.init.body, signedBody);
        assert.equal(response.status, 200);
        assert.equal(upstreamCall.url, 'https://openrouter-api.yama5993.workers.dev/');
        assert.equal(upstreamCall.init.headers.get('x-app-type'), 'cupid');
        assert.equal(upstreamCall.init.headers.get('x-roleplay-surface'), 'game');
        assert.equal(upstreamCall.init.headers.get('x-user-id'), guestId);
        assert.equal(upstreamCall.init.headers.get('x-ai-proof'), 'single-use-proof');
        assert.equal(upstreamCall.init.headers.get('origin'), 'https://cupid.archerlab.dev');
        assert.equal(upstreamCall.init.headers.get('x-cache-key'), 'cupid:ctx:test');
        assert.equal(upstreamCall.init.headers.has('cookie'), false);
        assert.deepEqual(JSON.parse(upstreamCall.init.body), {
            messages: [{ role: 'user', content: '안녕' }],
            stream: true,
            max_tokens: 1200,
            appType: 'cupid',
            roleplaySurface: 'game'
        });
        assert.equal(response.headers.get('Cache-Control'), 'no-store');
        assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
        assert.equal(await response.text(), 'streamed response');

        // 그룹 채팅 max_tokens 상한(1800) 확인
        const groupRes = await aiModule.onRequestPost({
            env,
            request: new Request('https://cupid.archerlab.dev/api/ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Cookie: sessionCookie,
                    Origin: 'https://cupid.archerlab.dev'
                },
                body: JSON.stringify({
                    messages: [{ role: 'user', content: '안녕' }],
                    chatMode: 'group',
                    max_tokens: 1800
                })
            })
        });
        assert.equal(groupRes.status, 200);
        assert.equal(JSON.parse(upstreamCall.init.body).max_tokens, 1800);
        assert.equal(await groupRes.text(), 'streamed response');

        // Exercise the fields added by the shared client *after* the scene builds its request.
        const window = {};
        require('node:vm').runInNewContext(
            fs.readFileSync(path.join(__dirname, '../assets/js/freetalk-core.js'), 'utf8'),
            { window, AbortController, TextDecoder, setTimeout, clearTimeout }
        );
        const reply = JSON.stringify({ segments: [{ type: 'dialogue', text: 'Hello.' }] });
        globalThis.fetch = async (_url, init) => {
            upstreamCall = init;
            return Response.json({ choices: [{ message: { content: reply } }] });
        };
        for (const chatMode of ['single', 'group']) {
            if (chatMode === 'group') {
                window.CupidExpressionState = { Dain: 'smile' };
                window.CupidPortraitState = { Dain: { expression: 'smile', id: '02' } };
            }
            const result = await window.CupidFreeTalkCore.requestChatCompletion(
                'https://cupid.archerlab.dev/api/ai',
                stream => ({
                    method: 'POST',
                    headers: { Cookie: sessionCookie, Origin: 'https://cupid.archerlab.dev', 'x-cache-key': 'cupid:ctx:test' },
                    body: JSON.stringify({ messages: [{ role: 'user', content: 'Hi' }], chatMode, stream, roleplaySurface: 'game' })
                }),
                { fetchImpl: async (url, init) => {
                    const res = await aiModule.onRequestPost({ env, request: new Request(url, init) });
                    assert.equal(res.status, 200);
                    assert.equal(upstreamCall.body, init.body);
                    assert.equal(upstreamCall.headers.get('x-cache-key'), 'cupid:ctx:test');
                    assert.deepEqual(JSON.parse(init.body).previousExpressionVariants, chatMode === 'group' ? { Dain: '02' } : {});
                    return res;
                } }
            );
            assert.equal(result.choices[0].message.content, reply);
        }
    } finally {
        globalThis.fetch = originalFetch;
    }
});
