/* Cupid title / Harem school handoff. Keep both copies identical. */
(function (root) {
    'use strict'; var __oc8;
    const LANGUAGES = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'];
    const RETURN_KEY = 'harem:cupidReturnLanguage';
    const CROSSING_KEY = 'school:pendingCrossings:v1';
    let crossingBusy = false;
    let crossingRetry = null;
    const crossingSeen = new Map();
    const crossingStore = () => root.CupidStorage || root.localStorage;
    function pendingCrossings() {
        try { const rows = JSON.parse(crossingStore().getItem(CROSSING_KEY) || '[]'); return Array.isArray(rows) ? rows : []; }
        catch (_) { return []; }
    }
    async function flushCrossings() { var __oc0;
        if (crossingBusy || typeof root.fetch !== 'function') return;
        crossingBusy = true;
        try {
            const pending = pendingCrossings();
            const first = pending[0];
            if (!first) return;
            const batch = pending.filter(row => row.appId === first.appId && row.userId === first.userId).slice(0, 16);
            const rt1 = root.HaremLogIdentity && typeof root.HaremLogIdentity.resolveProofFor === 'function'
                ? await root.HaremLogIdentity.resolveProofFor()
                : '';
            const response = await root.fetch('https://chatbot-api.archerlab.dev/cupid-route-events', {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'x-app-id': first.appId, ...(rt1 ? { Authorization: 'Bearer ' + rt1 } : {}) }, keepalive: true,
                body: JSON.stringify({ appId:first.appId, userId:first.userId, events:batch.map(row=>row.event) }),
                signal: (((__oc0 = root.AbortSignal) === null || __oc0 === void 0 ? void 0 : __oc0.timeout(10000))),
            });
            if (!response.ok) throw new Error('CROSSING_WRITE_FAILED');
            const ack = await response.json();
            if (!ack.ok || !Array.isArray(ack.eventIds)) throw new Error('CROSSING_ACK_MISSING');
            const accepted = new Set(ack.eventIds);
            crossingStore().setItem(CROSSING_KEY, JSON.stringify(pendingCrossings().filter(row=>!accepted.has(row.event.eventId))));
        } catch (_) { /* Keep the original event ID for an idempotent retry. Navigation never waits. */ }
        finally {
            crossingBusy = false;
            if (pendingCrossings().length && !crossingRetry && root.setTimeout) {
                crossingRetry = root.setTimeout(() => { crossingRetry = null; void flushCrossings(); }, 30000);
            }
        }
    }
    function recordCrossing(direction, family) { var __oc1, __oc2, __oc3;
        try {
            if (!['arrived','departed'].includes(direction) || !['harem','cupid'].includes(family)) return;
            const key = `${family}:${direction}`, now = Date.now();
            if (now - (crossingSeen.get(key) || 0) < 1000) return;
            const store = crossingStore();
            const identityKey = family === 'cupid' ? 'cupid_device_id' : 'harem:backupUserId';
            let userId = store.getItem(identityKey);
            if (!userId) {
                const randToken = () => ((root.crypto && typeof root.crypto.randomUUID === 'function')
                    ? root.crypto.randomUUID().replace(/-/g, '')
                    : (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2))).slice(0, 12);
                userId = family === 'cupid' ? `cupid_${now.toString(36)}_${randToken()}` : `harem_${now}_${randToken().slice(0,8)}`;
                store.setItem(identityKey,userId);
            }
            const rawLang = String((((__oc3 = (__oc2 = (__oc1 = root.document) === null || __oc1 === void 0 ? void 0 : __oc1.documentElement) === null || __oc2 === void 0 ? void 0 : __oc2.lang) === null || __oc3 === void 0 ? void 0 : __oc3) || '')).toLowerCase().replace(/_/g, '-');
            const lang = language(/^zh-(?:tw|hk|mo|hant)\b/.test(rawLang) ? 'zh-tw' : rawLang.split('-')[0]);
            const appId = family === 'harem' ? 'harem' : (lang === 'ko' ? 'cupid' : `cupid-${lang}`);
            const eventId = (root.crypto && typeof root.crypto.randomUUID === 'function')
                ? root.crypto.randomUUID()
                : `evt_${now.toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
            const isTest = root.CUPID_ROUTE_TELEMETRY_TEST === true || /^(localhost|127\.0\.0\.1)$/.test(root.location.hostname) || root.location.hostname.endsWith('.pages.dev');
            const event = { eventId, runId:eventId, eventType:`school_crossing_${direction}`, sceneId:'school_gate', nextSceneId:'', day:1, route:'', version:'school-bridge.1', clientTime:new Date(now).toISOString(), isTest, details:{} };
            store.setItem(CROSSING_KEY,JSON.stringify([...pendingCrossings(),{appId,userId,event}].slice(-100)));
            crossingSeen.set(key,now);
            void flushCrossings();
        } catch (_) { /* Blocked storage must not prevent crossing the gate. */ }
    }
    const COPY = {
        ko: ['학교 둘러보기', '공개방', '교문 · 내 이야기로', 'Cupid에서 저장한 이야기 이어가기', '진행 기록을 저장하지 못했어요. 저장 공간을 확인한 뒤 다시 눌러 주세요.', '이야기를 열지 못했어요. 계속하기를 다시 눌러 주세요.'],
        en: ['Visit the school', 'Public room', 'School gate · My story', 'Continue your saved story in Cupid', 'Your progress could not be saved. Check your storage space and try again.', 'Your story could not be opened. Try Continue again.'],
        ja: ['学校を訪ねる', '公開ルーム', '校門 · 自分の物語へ', 'Cupidで保存した物語の続きを遊ぶ', '進行を保存できませんでした。空き容量を確認して、もう一度お試しください。', '物語を開けませんでした。「続きから」をもう一度押してください。'],
        es: ['Visitar la escuela', 'Sala pública', 'Puerta · Mi historia', 'Continuar tu historia guardada en Cupid', 'No se pudo guardar tu progreso. Comprueba el espacio disponible e inténtalo de nuevo.', 'No se pudo abrir tu historia. Pulsa Continuar otra vez.'],
        fr: ['Visiter l’école', 'Salon public', 'Portail · Mon histoire', 'Reprendre ton histoire sauvegardée dans Cupid', 'Ta progression n’a pas pu être sauvegardée. Vérifie l’espace disponible et réessaie.', 'Ton histoire n’a pas pu être ouverte. Appuie de nouveau sur Continuer.'],
        de: ['Die Schule besuchen', 'Öffentlicher Raum', 'Schultor · Meine Geschichte', 'Deine gespeicherte Geschichte in Cupid fortsetzen', 'Dein Fortschritt konnte nicht gespeichert werden. Prüfe den freien Speicherplatz und versuche es erneut.', 'Deine Geschichte konnte nicht geöffnet werden. Versuche es erneut mit Fortsetzen.'],
        pt: ['Visitar a escola', 'Sala pública', 'Portão · Minha história', 'Continuar sua história salva em Cupid', 'Não foi possível salvar seu progresso. Confira o espaço disponível e tente novamente.', 'Não foi possível abrir sua história. Toque em Continuar novamente.'],
        zh: ['去学校逛逛', '公开房间', '校门 · 我的故事', '继续在Cupid中保存的故事', '未能保存进度。请检查存储空间后重试。', '未能打开故事。请再次点击继续。']
    ,
        'zh-tw': ['去學校逛逛', '公開房間', '校門 · 我的故事', '繼續在Cupid中儲存的故事', '未能儲存進度。請檢查儲存空間後重試。', '未能開啟故事。請再次點選繼續。']
    };
    const language = value => LANGUAGES.includes(value) ? value : 'en';
    const copy = lang => COPY[language(lang)];
    const cupidUrl = lang => {
        lang = language(lang);
        return `https://cupid.archerlab.dev/${lang === 'ko' ? '' : `index-${lang}`}?from=school&lang=${lang}`;
    };
    const schoolUrl = lang => {
        lang = language(lang);
        const schoolLang = LANGUAGES.includes(lang) ? lang : 'en';
        return `https://harem.archerlab.dev/${schoolLang === 'ko' ? '' : `index-${schoolLang}`}?school=cupid&cupidLang=${lang}&lang=${schoolLang}`;
    };
    function consume(keys) {
        const url = new URL(root.location.href);
        keys.forEach(key => url.searchParams.delete(key));
        root.history.replaceState(root.history.state, '', url.pathname + url.search + url.hash);
    }
    function takeSchoolArrival() {
        const url = new URL(root.location.href);
        if (url.searchParams.get('school') !== 'cupid') return false;
        recordCrossing('arrived','harem');
        const lang = language(url.searchParams.get('cupidLang'));
        bridge.returnLanguage = lang;
        try { root.sessionStorage.setItem(RETURN_KEY, lang); } catch (_) { /* In-memory fallback for blocked storage. */ }
        consume(['school', 'cupidLang']);
        return true;
    }
    function returnLanguage(fallback) {
        if (bridge.returnLanguage) return language(bridge.returnLanguage);
        try {
            const saved = root.sessionStorage.getItem(RETURN_KEY);
            if (LANGUAGES.includes(saved)) return saved;
        } catch (_) { /* Use the current school language. */ }
        return language(fallback);
    }
    function savedStory() { var __oc4;
        try {
            const raw = (((__oc4 = root.CupidStorage) === null || __oc4 === void 0 ? void 0 : __oc4.getItem('cupid_save')));
            const save = JSON.parse(raw || 'null');
            return typeof ((save === null || save === void 0 ? void 0 : save.currentSceneId)) === 'string' && save.currentSceneId && save.gameState ? save : null;
        } catch (_) { return null; }
    }
    function hasDurableSave() { var __oc5;
        try {
            const value = (((__oc5 = root.CupidStorage) === null || __oc5 === void 0 ? void 0 : __oc5.getItem('cupid_save')));
            return !value || root.localStorage.getItem('cupid_save') === value;
        } catch (_) { return false; }
    }
    async function initCupid() { var __oc6, __oc7;
        const document = root.document;
        const landing = document.getElementById('landing-container');
        const links = ((landing === null || landing === void 0 ? void 0 : landing.querySelector('.title-actions')));
        if (!links || document.getElementById('school-visit-link')) return;
        const rawLang = String(document.documentElement.lang || '').toLowerCase().replace(/_/g, '-');
        const lang = language(/^zh-(?:tw|hk|mo|hant)\b/.test(rawLang) ? 'zh-tw' : rawLang.split('-')[0]);
        const text = copy(lang);
        const link = document.createElement('a');
        link.id = 'school-visit-link';
        link.className = 'contact-link';
        link.href = schoolUrl(lang);
        link.textContent = `${text[0]} · ${text[1]}`;
        link.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;text-decoration:none;max-width:100%;letter-spacing:0;padding:8px 18px;';
        const row = document.createElement('div');
        row.id = 'school-visit-row';
        row.style.cssText = 'margin:10px auto 0;text-align:center;';
        row.appendChild(link);
        const showError = message => {
            let status = document.getElementById('school-bridge-status');
            if (!status) {
                status = document.createElement('p');
                status.id = 'school-bridge-status';
                status.setAttribute('role', 'alert');
                row.after(status);
            }
            status.textContent = message;
        };
        link.addEventListener('click', event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            if (!hasDurableSave()) {
                event.preventDefault();
                showError(text[4]);
                return;
            }
            recordCrossing('departed','cupid');
        });
        links.after(row);
        const arrival = new URL(root.location.href);
        const continueStory = arrival.searchParams.get('from') === 'school';
        if (!continueStory && arrival.searchParams.get('crossing') !== 'school') return;
        recordCrossing('arrived','cupid');
        consume(['crossing']);
        if (!continueStory) return;
        consume(['from']);
        if (!savedStory() || typeof root.continueGame !== 'function') {
            (((__oc6 = document.getElementById('start-btn')) === null || __oc6 === void 0 ? void 0 : __oc6.focus()));
            return;
        }
        try {
            await root.continueGame();
        } catch (_) {
            landing.style.display = '';
            const game = document.getElementById('game-container');
            if (game) game.style.display = 'none';
            const switcher = document.querySelector('.lang-switch');
            if (switcher) switcher.style.display = '';
            showError(text[5]);
            (((__oc7 = document.getElementById('continue-btn')) === null || __oc7 === void 0 ? void 0 : __oc7.focus()));
        }
    }
    const bridge = { language, copy, cupidUrl, schoolUrl, takeSchoolArrival, getReturnLanguage: returnLanguage, savedStory, hasDurableSave, initCupid, recordCrossing, flushCrossings };
    root.SchoolBridge = bridge;
    if (root.addEventListener) {
        root.addEventListener('online', () => { void flushCrossings(); });
        root.addEventListener('pagehide', () => { void flushCrossings(); });
    }
    void flushCrossings();
    if ((((__oc8 = root.document) === null || __oc8 === void 0 ? void 0 : __oc8.addEventListener))) {
        if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', initCupid, { once: true });
        else void initCupid();
    }
})(typeof window !== 'undefined' ? window : globalThis);
