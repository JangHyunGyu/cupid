'use strict';

// 외부 호스트 차단(playwright.config.cjs)으로 받지 못하는 Turnstile의 로컬 대역
// 자체 대역을 둔 spec은 그 대역을 그대로 사용
async function installTurnstileStub(page) {
    await page.addInitScript(() => {
        if (window.turnstile) return;
        const widgets = [];
        window.turnstile = {
            render(_host, options) { widgets.push(options); return widgets.length - 1; },
            execute(id) { queueMicrotask(() => widgets[id]?.callback(`test-proof-${id}`)); },
            remove() {}
        };
    });
}

module.exports = { installTurnstileStub };
