'use strict';
// End-to-end guard for the Main 1:1 FreeTalk reply path (regression for 7eebb302, where a
// `const reply` reassignment threw on every AI reply). A mocked AI reply must be displayed,
// its affinity applied, the turn committed, and the realtime chat log sent, with no client error.
const { test, expect } = require('@playwright/test');
const { installAffinitySeeder } = require('./helpers/affinity-seed.cjs');

const CASES = {
    ko: { impact: '민수의 손등에 우유가 튄다.', input: '오늘 수업 많이 힘들었지? 매점에서 네가 좋아하는 우유 사 왔어.', reply: '어? 고마워. 마침 목말랐는데, 이거 어떻게 알았어?' },
    en: { impact: 'Milk splashes onto Sam’s hand.', input: 'Long morning, huh? I grabbed you the milk you like from the shop.', reply: 'Oh, thank you. I was thirsty, actually. How did you know?' }
};

for (const sample of [
    { status: 'evaluated', delta: -17, expected: -17, width: 375, height: 812 },
    { status: 'not_applicable', delta: null, expected: 0, width: 667, height: 375 },
    { status: 'failed', delta: null, expected: 0, width: 1280, height: 800 },
    { status: 'evaluated', delta: 3, expected: 3, width: 768, height: 1024 },
    { status: 'evaluated', delta: 0, expected: 0, width: 1024, height: 768 },
    { status: 'evaluated', delta: 2, expected: 2, width: 430, height: 932 }
]) {
    test(`decision ${sample.status}: completed dialogue commits with ${sample.expected} affinity at ${sample.width}px`, async ({ page }) => {
        await page.setViewportSize({ width: sample.width, height: sample.height });
        await page.route('**/*', async route => {
            const request = route.request();
            if (request.method() !== 'POST') return route.continue();
            const body = request.postDataJSON() || {};
            if (body.requestType !== 'character') return route.fulfill({ json: { ok: true } });
            const content = { segments: [{ type: 'dialogue', text: 'I heard you. Please give me a moment.' }],
                expression: 'neutral', affinity: sample.delta, affinityEvaluation: { status: sample.status } };
            return route.fulfill({ json: { ...(body.turnId && { turnId: body.turnId }),
                affinityDecision: { status: sample.status }, choices: [{ message: { content: JSON.stringify(content) } }] } });
        });
        await installAffinitySeeder(page);
        await page.goto('/game-en.html');
        await page.waitForFunction(() => window.gameScriptsLoaded && window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
        const result = await page.evaluate(async () => {
            const e = window.gameEngine;
            e.dialogueSystem.typingSpeed = 0;
            e.uiManager.showModal = async () => {};
            window.cupidTestSeedAffinities({ Seoyeon: 30 });
            await e.renderScene('lunch_seo_freetalk');
            while (e.dialogueSystem.isCurrentlyTyping()) await new Promise(resolve => setTimeout(resolve, 20));
            const turns = e.freeTalkSystem.freeTalkTurns;
            document.getElementById('chat-input').value = 'I heard what you said.';
            await e.freeTalkSystem.sendChatMessage(id => e.sceneRenderer.getScene(id));
            return { affinity: e.stateManager.getAffinity('Seoyeon'), turns: e.freeTalkSystem.freeTalkTurns - turns,
                badge: e.uiManager.nameTagEl.textContent,
                text: e.freeTalkSystem.freeTalkHistory.filter(item => item.role === 'assistant').at(-1)?.content || '' };
        });
        expect(result.affinity).toBe(30 + sample.expected);
        expect(result.badge).toContain(String(result.affinity));
        expect(result.turns).toBe(1);
        expect(result.text).toContain('Please give me a moment.');
    });
}

for (const [lang, sample] of Object.entries(CASES)) {
    test(`${lang}: a 1:1 FreeTalk AI reply is displayed, scored, committed and logged`, async ({ page }) => {
        test.setTimeout(90_000);
        const aiRequests = [];
        const chatLogs = [];
        const errorLogs = [];
        const pageErrors = [];
        const consoleErrors = [];
        page.on('pageerror', error => pageErrors.push(String(error?.message || error)));
        page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
        await page.route('**/*', async route => {
            const request = route.request();
            if (request.method() !== 'POST') return route.continue();
            const body = request.postDataJSON() || {};
            const pathname = new URL(request.url()).pathname;
            if (body.requestType === 'character') {
                aiRequests.push(body);
                const content = { segments: [{ type: 'dialogue', text: sample.reply }, { type: 'scene', text: sample.impact }], expression: 'neutral', affinity: 2, affinityEvaluation: { status: 'evaluated' }, forcedSexualViolation: 'none' };
                const payload = { ...(body.turnId && { turnId: body.turnId }), model: 'google/gemma-4-31b-it', provider: 'openrouter',
                    logIds: { user: `cupid-api:${body.turnId}:user`, assistant: `cupid-api:${body.turnId}:assistant:Seoyeon` },
                    choices: [{ message: { content: JSON.stringify(content) } }] };
                if (lang === 'en') return route.fulfill({ status: 200, json: payload });
                return route.fulfill({ status: 200, contentType: 'text/event-stream',
                    body: `data: ${JSON.stringify({ choices: [{ delta: { content: JSON.stringify(content) } }] })}\n\ndata: ${JSON.stringify({ ...payload, final: true })}\n\ndata: [DONE]\n\n` });
            }
            if (pathname === '/chat-logs') chatLogs.push(body);
            if (pathname === '/error-logs') errorLogs.push(body);
            return route.fulfill({ status: 200, json: { ok: true, eventIds: (body.events || []).map(item => item.eventId) } });
        });
        await installAffinitySeeder(page);
        await page.goto(`/game${lang === 'ko' ? '' : `-${lang}`}.html`);
        await page.waitForFunction(() => window.gameScriptsLoaded && window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
        await page.evaluate(async () => {
            const e = window.gameEngine;
            e.dialogueSystem.typingSpeed = 0;
            e.uiManager.showModal = async message => { window.__cupidReplyPathModal = String(message); };
            window.cupidTestSeedAffinities({ Seoyeon: 10 });
            await e.renderScene('lunch_seo_freetalk');
        });
        await page.waitForFunction(() => !window.gameEngine.dialogueSystem.isCurrentlyTyping());
        const before = await page.evaluate(() => ({
            turns: window.gameEngine.freeTalkSystem.freeTalkTurns,
            affinity: window.gameEngine.stateManager.getAffinity('Seoyeon')
        }));
        await page.evaluate(async input => {
            const e = window.gameEngine;
            document.getElementById('chat-input').value = input;
            await e.freeTalkSystem.sendChatMessage(id => e.sceneRenderer.getScene(id));
        }, sample.input);
        expect(aiRequests).toHaveLength(1);
        expect(aiRequests[0].affinityDecision).toBe(true);
        const after = await page.evaluate(() => {
            const e = window.gameEngine;
            return {
                modal: window.__cupidReplyPathModal || '',
                turns: e.freeTalkSystem.freeTalkTurns,
                affinity: e.stateManager.getAffinity('Seoyeon'),
                input: e.uiManager.chatInput.value,
                lastAssistant: e.freeTalkSystem.freeTalkHistory.filter(item => item.role === 'assistant').at(-1)?.content || '',
                shown: document.getElementById('dialogue-box')?.innerText || document.body.innerText
            };
        });
        expect(after.modal).toBe('');
        expect(after.turns).toBe(before.turns + 1);
        expect(after.input).toBe('');
        expect(after.lastAssistant).toContain(sample.reply);
        expect(after.lastAssistant).toContain(sample.impact);
        expect(after.shown.split(sample.impact)).toHaveLength(2);
        expect(after.shown.split(sample.impact)[0].trimEnd()).toMatch(/[?]$/);
        expect(after.shown.split(sample.impact)[0]).toMatch(/\n\s*$/);
        // The dialogue box paces sentences onto separate lines, so compare without whitespace.
        expect(after.shown.replace(/\s+/g, '')).toContain(sample.reply.replace(/\s+/g, ''));
        expect(after.affinity).toBe(before.affinity + 2);
        await expect.poll(() => chatLogs.filter(entry => entry.role === 'assistant' && entry.logSource === 'realtime').length).toBe(1);
        expect(chatLogs.find(entry => entry.role === 'assistant' && entry.logSource === 'realtime').content).toContain(sample.reply);
        expect(chatLogs.find(entry => entry.role === 'assistant' && entry.logSource === 'realtime').clientMsgId).toBe(`cupid-api:${aiRequests[0].turnId}:assistant:Seoyeon`);
        expect(chatLogs.find(entry => entry.role === 'user' && entry.logSource === 'realtime').clientMsgId).toBe(`cupid-api:${aiRequests[0].turnId}:user`);
        expect(aiRequests[0].chatLogContext.sessionId).toBe('lunch_seo_freetalk');
        expect(errorLogs.filter(entry => /freetalk/.test(JSON.stringify(entry)))).toEqual([]);
        expect(pageErrors).toEqual([]);
        expect(consoleErrors.filter(text => /AI Chat Error|Assignment to constant/i.test(text))).toEqual([]);
    });
}

test('ko: a client code exception in the reply path is reported to error logs, not hidden as transport noise', async ({ page }) => {
    test.setTimeout(90_000);
    await page.route('**/*', async route => {
        const request = route.request();
        if (request.method() !== 'POST') return route.continue();
        const body = request.postDataJSON() || {};
        if (body.requestType === 'character') {
            const content = { segments: [{ type: 'dialogue', text: '응, 고마워.' }], expression: 'neutral', affinity: 1, forcedSexualViolation: 'none' };
            return route.fulfill({ status: 200, contentType: 'text/event-stream',
                body: `data: ${JSON.stringify({ ...(body.turnId && { turnId: body.turnId }), choices: [{ message: { content: JSON.stringify(content) } }], final: true })}\n\ndata: [DONE]\n\n` });
        }
        return route.fulfill({ status: 200, json: { ok: true } });
    });
    await installAffinitySeeder(page);
    await page.goto('/game.html');
    await page.waitForFunction(() => window.gameScriptsLoaded && window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
    const result = await page.evaluate(async () => {
        const e = window.gameEngine;
        e.dialogueSystem.typingSpeed = 0;
        e.uiManager.showModal = async () => {};
        window.cupidTestSeedAffinities({ Seoyeon: 10 });
        await e.renderScene('lunch_seo_freetalk');
        while (e.dialogueSystem.isCurrentlyTyping()) await new Promise(resolve => setTimeout(resolve, 20));
        const affinityBefore = e.stateManager.getAffinity('Seoyeon');
        const reported = [];
        window.logCupidError = (error, options) => reported.push({ message: String(error?.message || error), errorType: options?.errorType || '' });
        e.freeTalkSystem.parseJsonResponse = () => { throw new TypeError('Assignment to constant variable.'); };
        document.getElementById('chat-input').value = '오늘 점심 같이 먹을래?';
        await e.freeTalkSystem.sendChatMessage(id => e.sceneRenderer.getScene(id));
        return { reported, affinityBefore, affinity: e.stateManager.getAffinity('Seoyeon'), input: e.uiManager.chatInput.value };
    });
    expect(result.reported).toEqual([{ message: 'Assignment to constant variable.', errorType: 'freetalk_client_exception' }]);
    expect(result.affinity).toBe(result.affinityBefore);
    expect(result.input).toBe('오늘 점심 같이 먹을래?');
});
