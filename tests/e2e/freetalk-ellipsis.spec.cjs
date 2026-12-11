const { test, expect } = require('@playwright/test');
const { installAffinitySeeder } = require('./helpers/affinity-seed.cjs');

for (const surface of ['single', 'group', 'gallery']) for (const lang of ['ko', 'de']) for (const failure of ['empty', 'malformed', 'repeat']) {
    test(`${lang}/${surface}: ${failure}: ellipsis presentation uses one request and no affinity change`, async ({ page }, testInfo) => {
        test.setTimeout(90_000);
        let unavailable = true;
        const requests = [];
        const logs = [];
        const errors = [];
        const placeholder = 'temporary placeholder must never enter conversation';
        await page.route('**/*', async route => {
            const request = route.request();
            const url = new URL(request.url());
            if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') return route.continue();
            if (request.method() !== 'POST') return route.continue();
            let body = {};
            try { body = request.postDataJSON() || {}; } catch (_) { body = {}; }
            const pathname = url.pathname;
            if (body.requestType === 'character') {
                requests.push(body);
                if (requests.length === 1) {
                    if (failure === 'network') return route.abort('failed');
                    return route.fulfill({ status: 200, json: { choices: [{ message: { content: failure === 'repeat' ? JSON.stringify({ segments: [{ type: 'narration', text: 'our '.repeat(150) }], affinity: 3 }) : failure === 'empty' ? '' : '{"segments":[{"type":"dialogue","text":"Received prefix' } }] } });
                }
                unavailable = false;
                const segments = [{ type: 'dialogue', text: unavailable ? placeholder : lang === 'ko' ? '오늘은 잘 지냈어. 너는 어땠어?' : 'Heute war es ganz ruhig. Wie war dein Tag?' }];
                const content = surface === 'group'
                    ? { conversations: body.responseSpeakers.map(({ name }) => ({ name, segments, expression: 'neutral', affinity: 0 })) }
                    : { segments, expression: 'neutral', affinity: 0, forcedSexualViolation: 'none' };
                const payload = {
                    ...body.turnId && { turnId: body.turnId },
                    model: unavailable ? 'local-structured-recovery' : 'google/gemma-4-31b-it',
                    provider: unavailable ? 'worker' : 'openrouter',
                    ...(unavailable ? { recovered: true, recoveryReason: 'UPSTREAM_UNDISPLAYABLE' } : {}),
                    choices: [{ message: { content: JSON.stringify(content) } }]
                };
                return route.fulfill({ status: 200, contentType: 'text/event-stream', body: `data: ${JSON.stringify({ ...payload, final: true })}\n\ndata: [DONE]\n\n` });
            }
            if (pathname === '/chat-logs') logs.push(body);
            if (pathname === '/error-logs') errors.push(body);
            return route.fulfill({ status: 200, json: { ok: true, eventIds: (body.events || []).map(item => item.eventId) } });
        });
        const suffix = lang === 'ko' ? '' : `-${lang}`;
        if (surface === 'gallery') {
            // Gallery free talk opens only after the Nurse ending, 80+ affinity and 30 talks.
            await page.addInitScript(() => {
                if (localStorage.getItem('upstream-failure-gallery-seeded')) return;
                localStorage.setItem('upstream-failure-gallery-seeded', '1');
                localStorage.setItem('cupid_gallery', JSON.stringify({
                    version: 2, affinityRebalanceVersion: 1,
                    characters: { nurse: { met: true, maxAffinity: 90, currentAffinity: 60, galleryFreeTalkAffinityInitialized: true, perfectEndingCleared: true, freeTalkCount: 30 } },
                    cg: {}, endings: {}, bgm: {}
                }));
            });
        }
        await installAffinitySeeder(page);
        if (surface === 'gallery') await require('./helpers/gallery-credit-mock.cjs').installGalleryCreditMock(page);
        await page.goto(`/${surface === 'gallery' ? 'gallery' : 'game'}${suffix}.html`);
        if (surface === 'gallery') {
            await page.waitForFunction(() => window.galleryFreeTalk);
            expect(await page.evaluate(() => window.galleryFreeTalk.open('nurse'))).not.toBe(false);
        } else {
            await page.waitForFunction(() => window.gameScriptsLoaded && window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
            await page.evaluate(async surface => {
                const e = window.gameEngine;
                e.dialogueSystem.typingSpeed = 0;
                window.__cupidFailureModals = [];
                e.uiManager.showModal = async message => { window.__cupidFailureModals.push(String(message || '')); };
                window.cupidTestSeedAffinities({ Teacher: 50 });
                window.cupidTestSeedAffinities({ Nurse: 60 });
                const adv = window.setInterval(() => e.freeTalkSystem.advanceGroupMessageQueue(), 20);
                try { await e.renderScene(surface === 'group' ? 'after3_group_teacher_companion' : 'after_nurse_freetalk'); }
                finally { window.clearInterval(adv); }
            }, surface);
        }
        await page.waitForFunction(surface => surface === 'gallery'
            ? !window.galleryFreeTalk.isTyping
            : !window.gameEngine.dialogueSystem.isCurrentlyTyping(), surface);
        const snapshot = () => page.evaluate(surface => {
            if (surface === 'gallery') {
                const t = window.galleryFreeTalk;
                return { turns: t.progress.getFreeTalkCount('nurse'), affinity: t.progress.getAffinity('nurse'),
                    history: t.chatHistory.filter(item => item.role !== 'system'), input: document.getElementById('chat-input').value };
            }
            const e = window.gameEngine;
            return { turns: e.freeTalkSystem.freeTalkTurns, affinity: e.stateManager.getAffinity('Nurse'),
                history: e.freeTalkSystem.freeTalkHistory.filter(item => item.role !== 'system'), input: e.uiManager.chatInput.value };
        }, surface);
        const before = await snapshot();
        if (failure === 'repeat') {
            const sizes = [[320, 568], [430, 932], [768, 1024], [1024, 768], [844, 390], [1440, 900]];
            const [width, height] = sizes[['single', 'group', 'gallery'].indexOf(surface) * 2 + (lang === 'de' ? 1 : 0)];
            await page.setViewportSize({ width, height });
            await page.emulateMedia({ reducedMotion: 'reduce' });
        }
        const input = lang === 'ko' ? '오늘은 잘 지냈어?' : 'Wie war dein Tag?';
        const send = () => page.evaluate(async ({ surface, input }) => {
            document.getElementById('chat-input').value = input;
            if (surface === 'gallery') return window.galleryFreeTalk._handleSend();
            const e = window.gameEngine;
            const advance = window.setInterval(() => e.freeTalkSystem.advanceGroupMessageQueue(), 20);
            try { await e.freeTalkSystem.sendChatMessage(id => e.sceneRenderer.getScene(id)); }
            finally { window.clearInterval(advance); }
        }, { surface, input });
        await send();
        expect(requests).toHaveLength(1);
        const succeeded = await snapshot();
        expect(succeeded.turns).toBe(before.turns + (failure === 'malformed' ? 1 : 0));
        expect(succeeded.affinity).toBe(before.affinity);
        expect(await page.locator('body').innerText()).toContain(failure === 'malformed' ? 'Received prefix...' : '...');
        expect(await page.locator('body').innerText()).not.toContain('our our our');
        expect(succeeded.input).toBe('');
        // Gallery deliberately rolls empty/repeated output back out of AI memory;
        // its visible ellipsis is still logged below. A real prefix is retained.
        if (surface === 'gallery' && failure !== 'malformed') expect(succeeded.history).toEqual(before.history);
        else expect(succeeded.history.filter(item => item.role === 'assistant').length).toBe(before.history.filter(item => item.role === 'assistant').length + 1);
        await expect.poll(() => logs.filter(entry => entry.role === 'assistant' && entry.logSource === 'realtime').length).toBe(1);
        expect(logs.some(entry => String(entry.content).includes(placeholder))).toBe(false);
        expect(errors).toHaveLength(failure === 'repeat' ? 1 : 0);
        if (failure === 'repeat') {
            await expect(page.locator('#chat-input')).toBeVisible();
            await expect(page.locator('#chat-input')).toBeEnabled();
            const fit = await page.locator('#chat-input').evaluate(el => {
                const r = el.getBoundingClientRect();
                return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: innerWidth, height: innerHeight, scroll: document.documentElement.scrollWidth };
            });
            expect(fit.x).toBeGreaterThanOrEqual(0); expect(fit.y).toBeGreaterThanOrEqual(0);
            expect(fit.right).toBeLessThanOrEqual(fit.width); expect(fit.bottom).toBeLessThanOrEqual(fit.height);
            expect(fit.scroll).toBeLessThanOrEqual(fit.width);
            expect(fit.right - fit.x).toBeGreaterThanOrEqual(140);
            await page.screenshot({ path: testInfo.outputPath('repeat-blocked.png') });
        }
        await testInfo.attach('requests', { body: JSON.stringify(requests), contentType: 'application/json' });
    });
}
