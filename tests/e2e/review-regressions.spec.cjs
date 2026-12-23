const { test, expect } = require('@playwright/test');

async function gallery(page, lang = 'ko') {
    await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.fallback() : route.abort());
    await page.goto(`/gallery${lang === 'ko' ? '' : '-' + lang}.html`);
    await page.waitForFunction(() => window.gallery?.ui && window.GalleryData);
}

for (const lang of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh']) {
    test(`${lang}: active CGs exclude the retired scene and never expose null labels`, async ({ page }) => {
        await gallery(page, lang);
        const result = await page.evaluate(lang => {
            const renderer = new CGRenderer({ lang, progress: { isUnlocked: () => true } });
            renderer.init(); renderer.render();
            return [...document.querySelectorAll('.cg-card')].map(card => ({ id: card.dataset.cgId, label: card.querySelector('.card-info p').textContent }));
        }, lang);
        expect(result).toHaveLength(35);
        expect(result.map(card => card.id)).toEqual(expect.arrayContaining(['event_haeun_trust', 'event_haeun_reputation']));
        expect(result.some(card => card.id === 'nurse_home_event1' || card.label === 'null' || card.label === 'undefined')).toBe(false);
    });
}

test('a failed CG can be retried without changing its unlock record', async ({ page }) => {
    let fail = true;
    await page.route('**/api/media?*', route => fail && route.request().url().includes('ending_friend')
        ? route.fulfill({ status: 503, body: 'Temporary test outage' }) : route.fallback());
    await gallery(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => {
        window.reviewCG = new CGRenderer({ lang: 'ko', progress: { isUnlocked: () => true } });
        window.reviewCG.openModal('ending_friend');
    });
    await expect(page.locator('#cg-load-error')).toBeVisible();
    const stored = await page.evaluate(() => CupidStorage.getItem('cupid_gallery'));
    fail = false;
    await page.locator('#cg-retry-btn').click();
    await expect(page.locator('#cg-load-error')).toBeHidden();
    await expect(page.locator('#cg-modal-image')).toHaveClass(/cg-image-loaded/);
    expect(await page.locator('#cg-modal-image').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => CupidStorage.getItem('cupid_gallery'))).toBe(stored);
});

test('stale CG callbacks cannot replace the current image state or reopen an error after close', async ({ page }) => {
    await gallery(page);
    const result = await page.evaluate(async () => {
        const callbacks = [];
        CupidMedia.loadImageWithMediaFallback = (img, path, loaded, failed) => callbacks.push({ loaded, failed });
        const renderer = new CGRenderer({ lang: 'ko', progress: { isUnlocked: () => true } });
        renderer.openModal('ending_friend');
        renderer.openModal('ending_harem');
        callbacks[0].failed(); callbacks[0].loaded();
        await new Promise(requestAnimationFrame);
        const stale = { error: !document.querySelector('#cg-load-error').hidden, loaded: document.querySelector('#cg-modal-image').classList.contains('cg-image-loaded') };
        renderer.closeModal(); callbacks[1].failed();
        return { stale, closedError: !document.querySelector('#cg-load-error').hidden };
    });
    expect(result).toEqual({ stale: { error: false, loaded: false }, closedError: false });
});

test('versioned backgrounds use lossless WebP and retain a successfully loaded PNG fallback', async ({ page }) => {
    const requested = [];
    await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.fallback() : route.abort());
    page.on('request', request => { if (request.url().includes('/background/gym.')) requested.push(request.url()); });
    await page.goto('/game.html');
    await page.waitForFunction(() => window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
    await page.evaluate(() => gameEngine.sceneRenderer.setBackground('assets/images/background/gym.png'));
    expect(requested.some(url => /gym\.lossless\.webp\?v=/.test(url))).toBe(true);
    expect(requested.some(url => /gym\.png\?v=/.test(url))).toBe(false);
    await page.route('**/assets/images/background/arcade.lossless.webp*', route => route.fulfill({ status: 404, body: 'Injected failure' }));
    await page.evaluate(() => gameEngine.sceneRenderer.setBackground('assets/images/background/arcade.png'));
    const fallback = await page.locator('#background-layer').evaluate(el => el.style.backgroundImage);
    expect(fallback).toMatch(/arcade\.png\?v=/);
    await page.evaluate(() => gameEngine.sceneRenderer.setBackground('assets/images/background/missing-test-background.png'));
    expect(await page.locator('#background-layer').evaluate(el => el.style.backgroundImage)).toBe(fallback);
});

test('settings opened on the name-entry scene keep keyboard focus', async ({ page }) => {
    await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.fallback() : route.abort());
    await page.goto('/game.html');
    await page.waitForFunction(() => window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
    const active = () => page.evaluate(() => document.activeElement.id);
    await page.evaluate(() => {
        gameEngine.uiManager.nameInputContainer.style.display = 'block';
        gameEngine.uiManager.playerNameInput.focus();
    });
    expect(await active()).toBe('player-name-input');
    // 빈 곳을 눌러 포커스가 풀리면 이름 칸으로 복귀
    await page.evaluate(() => document.activeElement.blur());
    await expect.poll(active).toBe('player-name-input');

    await page.evaluate(() => openSettingsModal());
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForTimeout(100);
    expect(await active()).not.toBe('player-name-input');
    await page.evaluate(() => gameEngine.uiManager.playerNameInput.focus());
    for (const id of ['affinityToggle', 'bgmVolume', 'sfxVolume']) {
        await page.evaluate(id => document.getElementById(id).focus(), id);
        await page.waitForTimeout(100);
        expect(await active()).toBe(id);
    }
    const before = await page.locator('#bgmVolume').inputValue();
    await page.locator('#bgmVolume').press('ArrowRight');
    expect(Number(await page.locator('#bgmVolume').inputValue())).toBeGreaterThan(Number(before));
});

for (const [lang, message] of Object.entries({
    ko: '이 이미지를 열 수 없습니다.', en: 'This image could not be opened.', es: 'No se pudo abrir esta imagen.',
    ja: 'この画像を開けませんでした。', fr: 'Impossible d’ouvrir cette image.', de: 'Dieses Bild konnte nicht geöffnet werden.',
    pt: 'Não foi possível abrir esta imagem.', zh: '无法打开这张图片。', 'zh-tw': '無法開啟這張圖片。'
})) {
    test(`${lang}: an undecodable image shows a message and keeps the staged image`, async ({ page }) => {
        const dialogs = [];
        page.on('dialog', dialog => { dialogs.push(dialog.message()); return dialog.accept(); });
        const upload = target => page.evaluate(target => {
            const owner = target === 'game' ? gameEngine.uiManager : galleryFreeTalk;
            owner.stagedImage = 'data:image/png;base64,kept';
            const file = new File(['not an image'], 'photo.heic', { type: 'image/heic' });
            if (target === 'game') owner.handleImageUpload(file); else owner._handleImageUpload(file);
        }, target);
        const staged = target => page.evaluate(target => (target === 'game' ? gameEngine.uiManager : galleryFreeTalk).stagedImage, target);

        await gallery(page, lang);
        await page.waitForFunction(() => window.galleryFreeTalk);
        await upload('gallery');
        await expect.poll(() => dialogs).toEqual([message]);
        expect(await staged('gallery')).toBe('data:image/png;base64,kept');

        await page.goto(`/game${lang === 'ko' ? '' : '-' + lang}.html`);
        await page.waitForFunction(() => window.gameEngine?.sceneRenderer && !window.gameEngine._isRendering);
        await upload('game');
        await expect.poll(() => dialogs).toEqual([message, message]);
        expect(await staged('game')).toBe('data:image/png;base64,kept');
    });
}

for (const lang of ['fr', 'pt']) {
    test(`${lang}: gallery tab labels fit their buttons on narrow phones`, async ({ page }) => {
        await gallery(page, lang);
        for (const width of [320, 360, 375, 414, 480]) {
            await page.setViewportSize({ width, height: 740 });
            const result = await page.evaluate(() => ({
                spill: [...document.querySelectorAll('.tab-btn')].filter(tab => {
                    const range = document.createRange(); range.selectNodeContents(tab);
                    return range.getBoundingClientRect().width > tab.getBoundingClientRect().width;
                }).map(tab => tab.textContent.trim()),
                page: document.documentElement.scrollWidth - innerWidth,
                bar: (bar => bar.scrollWidth - bar.clientWidth)(document.querySelector('.tab-btn').parentElement)
            }));
            expect(result, `${width}px`).toEqual({ spill: [], page: 0, bar: 0 });
        }
    });
}
