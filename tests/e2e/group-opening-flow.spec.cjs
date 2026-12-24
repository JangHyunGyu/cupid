'use strict';

const { test, expect } = require('@playwright/test');
const { installAffinitySeeder } = require('./helpers/affinity-seed.cjs');
const { isMediaFixtureRequest } = require('./helpers/media-fixture.cjs');

async function setupPage(page, { viewport = { width: 1280, height: 800 }, aiRequests = null } = {}) {
    const logs = [];
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/*', async route => {
        const request = route.request();
        const url = new URL(request.url());
        if (request.method() === 'POST' && url.pathname === '/api/ai') {
            let body = {};
            try { body = request.postDataJSON() || {}; } catch (_) { body = {}; }
            if (aiRequests) aiRequests.push(body);
            const conversations = (body.responseSpeakers || []).map(speaker => ({
                name: speaker.name,
                segments: [{ type: 'dialogue', text: `${speaker.name} 답변 확인 완료.` }],
                expression: 'normal',
                affinity: 0
            }));
            return route.fulfill({
                status: 200,
                json: { turnId: body.turnId, choices: [{ message: { content: JSON.stringify({ conversations }) } }] }
            });
        }
        if (request.method() === 'POST' && url.pathname === '/chat-logs') {
            let body = {};
            try { body = request.postDataJSON() || {}; } catch (_) { body = {}; }
            logs.push(body);
            return route.fulfill({ status: 200, json: { ok: true } });
        }
        if (request.method() === 'POST' && (url.pathname === '/error-logs' || url.pathname === '/api/route-events')) {
            return route.fulfill({ status: 200, json: { ok: true } });
        }
        if (url.hostname !== '127.0.0.1') return route.abort();
        if (request.method() !== 'POST' || isMediaFixtureRequest(request)) return route.continue();
        return route.fulfill({ status: 200, json: { ok: true } });
    });
    await page.addInitScript(() => {
        const widgets = [];
        window.turnstile = {
            render(_host, options) { widgets.push(options); return widgets.length - 1; },
            execute(id) { queueMicrotask(() => widgets[id]?.callback('test-proof-' + id)); },
            remove() {}
        };
    });
    await installAffinitySeeder(page);
    await page.goto('/game.html', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.gameScriptsLoaded && window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
    return { logs, pageErrors };
}

for (const [width, height] of [[320, 568], [375, 812], [430, 932], [844, 390], [768, 1024], [1440, 900]]) {
    test(`after3_group_nurse_companion locks input until Dain speaks (${width}x${height})`, async ({ page }) => {
        test.setTimeout(90_000);
        const aiRequests = [];
        const { pageErrors } = await setupPage(page, { viewport: { width, height }, aiRequests });

        await page.evaluate(async () => {
            const e = window.gameEngine;
            e.dialogueSystem.typingSpeed = 0;
            e.stateManager.currentDay = 3;
            e.stateManager.setFlag('nurse_route_unlocked', true);
            window.cupidTestSeedAffinities({ Nurse: 55, Dain: 45, Seoyeon: 20, Yuna: 15, Teacher: 10 });
            window.__cupidOpeningLogs = [];
            window.recordCupidVisibleChat = entry => window.__cupidOpeningLogs.push(entry);
            await window.CupidContentLoader.ensureDay(3);
            window.__renderPromise = e.renderScene('after3_group_nurse_companion');
        });

        await page.waitForFunction(() => window.gameEngine.freeTalkSystem._groupAdvanceResolver);

        const duringSpeakerOne = await page.evaluate(() => {
            const chat = document.getElementById('chat-container');
            return {
                speakerName: document.getElementById('name-tag')?.textContent?.trim(),
                speakerSide: document.getElementById('dialogue-box')?.getAttribute('data-group-speaker-side'),
                message: document.getElementById('message')?.textContent?.trim(),
                nextVisible: getComputedStyle(document.getElementById('next-indicator')).display !== 'none',
                chatComputedDisplay: getComputedStyle(chat).display,
                hasPendingClass: chat.classList.contains('group-opening-pending'),
                inputDisabled: document.getElementById('chat-input').disabled,
                sendDisabled: document.getElementById('chat-send').disabled,
                playingFlag: window.gameEngine.freeTalkSystem._isPlayingGroupOpening
            };
        });
        expect(duringSpeakerOne.speakerName).toContain('보건선생님');
        expect(duringSpeakerOne.speakerSide).toBe('left');
        expect(duringSpeakerOne.message).toContain('점검표 먼저 같이 맞춰 줄래?');
        expect(duringSpeakerOne.nextVisible).toBe(true);
        expect(duringSpeakerOne.chatComputedDisplay).toBe('none');
        expect(duringSpeakerOne.hasPendingClass).toBe(true);
        expect(duringSpeakerOne.inputDisabled).toBe(true);
        expect(duringSpeakerOne.sendDisabled).toBe(true);
        expect(duringSpeakerOne.playingFlag).toBe(true);

        // Programmatic send attempt while Speaker 1 is waiting must be ignored cleanly.
        await page.evaluate(async () => {
            const e = window.gameEngine;
            e.uiManager.chatInput.value = '먼저 보내버릴 말';
            await e.freeTalkSystem.sendChatMessage(id => e.sceneRenderer.getScene(id));
        });
        expect(aiRequests).toHaveLength(0);

        // Player clicks the dialogue box to reveal Dain's opening line.
        await page.locator('#dialogue-box').click();
        await page.evaluate(() => window.__renderPromise);
        await page.waitForFunction(() => !window.gameEngine.dialogueSystem.isCurrentlyTyping() && !window.gameEngine.freeTalkSystem._isPlayingGroupOpening);

        const afterSpeakerTwo = await page.evaluate(() => {
            const chat = document.getElementById('chat-container');
            const sendRect = document.getElementById('chat-send').getBoundingClientRect();
            const skipRect = document.getElementById('chat-skip-btn').getBoundingClientRect();
            return {
                speakerName: document.getElementById('name-tag')?.textContent?.trim(),
                speakerSide: document.getElementById('dialogue-box')?.getAttribute('data-group-speaker-side'),
                message: document.getElementById('message')?.textContent?.trim(),
                chatComputedDisplay: getComputedStyle(chat).display,
                hasPendingClass: chat.classList.contains('group-opening-pending'),
                inputDisabled: document.getElementById('chat-input').disabled,
                sendDisabled: document.getElementById('chat-send').disabled,
                overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                sendHeight: sendRect.height,
                skipHeight: skipRect.height,
                openingLogs: window.__cupidOpeningLogs.filter(item => item.logSource === 'opening').map(item => ({
                    speakerId: item.speakerId,
                    content: item.content
                }))
            };
        });
        expect(afterSpeakerTwo.speakerName).toContain('다인');
        expect(afterSpeakerTwo.speakerSide).toBe('right');
        expect(afterSpeakerTwo.message).toContain('구급 파우치');
        expect(afterSpeakerTwo.chatComputedDisplay).not.toBe('none');
        expect(afterSpeakerTwo.hasPendingClass).toBe(false);
        expect(afterSpeakerTwo.inputDisabled).toBe(false);
        expect(afterSpeakerTwo.sendDisabled).toBe(false);
        expect(afterSpeakerTwo.overflow).toBe(false);
        if (width <= 600) {
            expect(afterSpeakerTwo.sendHeight).toBeGreaterThanOrEqual(41);
            expect(afterSpeakerTwo.skipHeight).toBeGreaterThanOrEqual(41);
        }
        expect(afterSpeakerTwo.openingLogs).toHaveLength(2);
        expect(afterSpeakerTwo.openingLogs.map(item => item.speakerId)).toEqual(['Nurse', 'Dain']);

        await expect(page.locator('#chat-input')).toBeInViewport();
        await expect(page.locator('#chat-send')).toBeInViewport();

        // Now send a player reply and verify BOTH opening lines are present in history sent to AI.
        await page.locator('#chat-input').fill('둘 다 차근차근 도와줄게.');
        await page.locator('#chat-send').click();
        await expect.poll(() => aiRequests.length).toBe(1);
        await page.waitForFunction(() => window.gameEngine.freeTalkSystem._groupAdvanceResolver);
        await page.locator('#dialogue-box').click();
        await page.waitForFunction(() => !window.gameEngine.freeTalkSystem.isProcessingChat);

        const assistantHistory = aiRequests[0].messages.find(msg => msg.role === 'assistant');
        expect(assistantHistory.content).toContain('보건선생님:');
        expect(assistantHistory.content).toContain('다인:');
        expect(pageErrors).toEqual([]);
    });
}

test('morning5_counteroffer_group_talk and day5_haeun_seoyeon_group_talk play distinct two-speaker openings', async ({ page }) => {
    test.setTimeout(90_000);
    const { pageErrors } = await setupPage(page, { viewport: { width: 1280, height: 800 } });

    // 1. Staff + Student counteroffer pair: [Teacher, Dain]
    await page.evaluate(async () => {
        const e = window.gameEngine;
        e.dialogueSystem.typingSpeed = 0;
        e.stateManager.currentDay = 5;
        e.stateManager.flags = {
            day4_counteroffer_target_teacher: true,
            day4_took_dain_counteroffer: true,
            day5_abandoned_teacher: true,
            day5_confessed_counteroffer: true
        };
        await window.CupidContentLoader.ensureDay(5);
        window.__staffCounterofferPromise = e.renderScene('morning5_counteroffer_group_talk');
    });
    await page.waitForFunction(() => window.gameEngine.freeTalkSystem._groupAdvanceResolver);
    expect(await page.locator('#name-tag').textContent()).toContain('담임선생님');
    expect(await page.locator('#message').textContent()).toContain('귀가 확인이 안 올라와서');
    await page.locator('#dialogue-box').click();
    await page.evaluate(() => window.__staffCounterofferPromise);
    expect(await page.locator('#name-tag').textContent()).toContain('다인');
    expect(await page.locator('#message').textContent()).toContain('선생님, 죄송합니다');
    await expect(page.locator('#chat-container')).toBeVisible();

    // 2. Student + Student counteroffer pair: [Seoyeon, Dain]
    await page.evaluate(async () => {
        const e = window.gameEngine;
        e.freeTalkSystem.resetForNewGame();
        e.stateManager.freeTalkCheckpoint = null;
        e.stateManager.chatMemories = {};
        e.stateManager.currentDay = 5;
        e.stateManager.flags = {
            route_seoyeon: true,
            day4_took_dain_counteroffer: true,
            day5_abandoned_seoyeon: true,
            day5_confessed_counteroffer: true
        };
        window.__studentCounterofferPromise = e.renderScene('morning5_counteroffer_group_talk');
    });
    await page.waitForFunction(() => window.gameEngine.freeTalkSystem._groupAdvanceResolver);
    expect(await page.locator('#name-tag').textContent()).toContain('서연');
    expect(await page.locator('#message').textContent()).toContain('진심이었어?');
    await page.locator('#dialogue-box').click();
    await page.evaluate(() => window.__studentCounterofferPromise);
    expect(await page.locator('#name-tag').textContent()).toContain('다인');
    expect(await page.locator('#message').textContent()).toContain('뒤로 빠질 생각 없어');
    await expect(page.locator('#chat-container')).toBeVisible();

    // 3. Haeun misunderstanding pair: [Seoyeon, Haeun]
    await page.evaluate(async () => {
        const e = window.gameEngine;
        e.freeTalkSystem.resetForNewGame();
        e.stateManager.freeTalkCheckpoint = null;
        e.stateManager.chatMemories = {};
        e.stateManager.currentDay = 5;
        e.stateManager.flags = { day5_haeun_rival: 'Seoyeon', day5_haeun_misunderstanding_started: true };
        window.__haeunMisPromise = e.renderScene('day5_haeun_seoyeon_group_talk');
    });
    await page.waitForFunction(() => window.gameEngine.freeTalkSystem._groupAdvanceResolver);
    expect(await page.locator('#name-tag').textContent()).toContain('서연');
    expect(await page.locator('#message').textContent()).toContain('사실대로 설명해 봐');
    await page.locator('#dialogue-box').click();
    await page.evaluate(() => window.__haeunMisPromise);
    expect(await page.locator('#name-tag').textContent()).toContain('하은');
    expect(await page.locator('#message').textContent()).toContain('팔찌 고리가 소매 단추에');
    await expect(page.locator('#chat-container')).toBeVisible();

    expect(pageErrors).toEqual([]);
});
