// BEGIN GENERATED CUPID ERROR CLASSIFIER
(function (root, factory) {
    var api = factory();
    if (root) root.CupidErrorClassifier = api;
    if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : null), function () {
    'use strict';

    function isExpectedTransientNetworkError(error) {
        var name = String(error && error.name || '');
        var message = String(error && error.message || error || '');
        return name === 'AbortError' || name === 'NetworkError'
            || name === 'TypeError' && /load failed|failed to fetch|network request failed|fetch failed/i.test(message);
    }

    function isS3ProxyUrl(value) {
        return /^https:\/\/(?:[a-z0-9-]+\.)?s3(?:\.[a-z0-9-]+)?\.amazonaws\.com(?:\/|\?|#|$)/i.test(String(value || '').trim());
    }

    function decodeProxyText(value) {
        var text = String(value || '');
        for (var depth = 0; depth < 3; depth += 1) {
            try {
                var next = decodeURIComponent(text);
                if (next === text) break;
                text = next;
            } catch (_err) {
                break;
            }
        }
        return text;
    }

    function classify(type, message, stack, source, profile, errorName) {
        var msg = String(message || '');
        var trace = String(stack || '');
        var src = String(source || '');
        var text = [msg, trace, src].join('\n');
        var effectiveTrace = trace.replace(/[^\n]*assets\/js\/error-reporter\.js[^\n]*/gi, '');
        var effectiveSrc = /assets\/js\/error-reporter\.js/i.test(src) ? '' : src;
        var appStack = /(?:^|\/)assets\/js\/|modules\/|scenario\//i.test(effectiveTrace + '\n' + effectiveSrc);
        var decodedTrace = decodeProxyText(effectiveTrace + '\n' + effectiveSrc);
        var decodedAppStack = appStack || /(?:^|\/)assets\/js\/|modules\/|scenario\//i.test(decodedTrace);
        if (profile === 'worker' && type === 'UnhandledRejection'
            && isExpectedTransientNetworkError({ name: errorName, message: msg })) return 'noise';
        if (!msg || msg === 'Script error.' && !trace || /ResizeObserver loop/.test(msg)) return 'noise';
        if (!appStack && (/(?:^|[\s@(/])user-script:/i.test(trace + '\n' + src)
            || /\bExpired userscript document\b/i.test(msg)
            || (/Client can't handle this message\./i.test(msg) && /getElementHidingCountForiOS/i.test(msg)))) return 'external';
        if (/^Invalid call to runtime\.sendMessage\(\)\. Tab not found\.?$/i.test(msg)
            && !appStack && !trace.replace(/^\s+|\s+$/g, '')) return 'external';
        if (/chrome-extension:|moz-extension:|safari-extension:|safari-web-extension:|webkit-masked-url:\/\/hidden/i.test(text)) return 'external';
        if (/ERROR FROM (?:MAPLE|SCRAMJET) INTERNALS/i.test(msg)
            && (/https:\/\/(?:[a-z0-9-]+\.)?s3(?:\.[a-z0-9-]+)?\.amazonaws\.com(?:\/|\?|#|$)/i.test(text)
                || /\/scram\d*\/scramjet\.js/i.test(text)
                || /\bRawProxy\b|Symbol\(xhr original args\)/i.test(text))) return 'external';
        if (!appStack && /\/scram\d*\/scramjet\.js/i.test(text)) return 'external';
        if (type !== 'ResourceError' && isS3ProxyUrl(src) && !decodedAppStack) {
            var stackUrls = trace.match(/https?:\/\/[^\s)]+/gi) || [];
            var allS3 = true;
            for (var i = 0; i < stackUrls.length; i += 1) {
                if (!isS3ProxyUrl(stackUrls[i])) { allS3 = false; break; }
            }
            if (allS3) return 'external';
        }
        // Injected browser wrappers can use ordinary HTTPS URLs instead of extension URLs.
        if (!appStack && /https?:\/\/[^/\s)]+\.z\d+\.web\.core\.windows\.net\/(?:js\/chrome\.js|assets\/app\.js)(?:[?:\s)]|$)/i.test(trace + '\n' + src)) return 'external';
        if (/^https?:\/\/[^/]+\/via_inject_blocker\.css(?:[?#]|$)/i.test(src) || /\bvia_inject_css_blocker\b/i.test(text)) return 'external';
        if (/googletagmanager|google-analytics|gtag\/js|cdn\.jsdelivr\.net|wcs\.pstatic\.net\/wcslog\.js|ssl\.pstatic\.net\/melona\/libs\/gfp-nac-module\/synchronizer\.js|static\.cloudflareinsights\.com\/beacon\.min\.js/i.test(text)) return 'external';
        if (type === 'UnhandledRejection') {
            var rejection = msg.replace(/^\[app:UnhandledRejection\]\s*/i, '').trim();
            if (/^[A-Za-z_$][\w$]{0,2}$/.test(rejection) && !/(?:^|\/)assets\/js\//i.test(trace)) return 'external';
            if (!appStack && (/^(\s*@\s*){1,4}$/.test(trace)
                || /^\s*(?:[A-Za-z_$][\w$]*@?\s*){1,4}$/.test(trace) && rejection.length <= 12)) return 'external';
        }
        if (!appStack && (/Can't find variable: (gmo|__gCrWeb|ytcfg|__)/.test(msg)
            || /\b__XL_CALLBACK_[A-Za-z0-9_]+\b\s+is not defined/i.test(msg)
            || /Client can't handle this message[\s\S]*getElementHidingCountForiOS/i.test(msg)
            || /window\.ethereum|window\.__firefox__|standardSelectors/.test(msg))) return 'noise';
        if (!appStack && /Maximum call stack size exceeded/i.test(msg)) {
            var stackLines = trace.split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
            if (stackLines.length >= 4 && stackLines.every(function (line) { return /^(?:[A-Za-z_$][\w$]{0,1})?@$/.test(line); })) {
                return 'external';
            }
        }
        if (/^undefined(?::|$)/.test(src) && !appStack) return 'external';
        if (type === 'ResourceError' || /Loading chunk|dynamically imported module|load failed|failed to fetch|network request failed|fetch failed/i.test(msg)) return 'network';
        if (type === 'SecurityPolicyViolation') return 'security';
        return 'app';
    }

    return { classify: classify, isExpectedTransientNetworkError: isExpectedTransientNetworkError };
});
// END GENERATED CUPID ERROR CLASSIFIER

/**
 * ============================================================================
 * Cupid - 갤러리 로더
 * ============================================================================
 * 
 * gallery.html, gallery-en.html에서 사용
 * 갤러리 관련 모든 스크립트를 순서대로 로드
 * 
 * 사용법:
 *   <script src="assets/js/loaders/gallery-loader.js"></script>
 */

(function() {
    if (window.__cupidErrorReporterInstalled) return;
    var ERROR_ENDPOINT = 'https://chatbot-api.archerlab.dev/error-logs';
    var p = window.location.pathname;
    var lang = p.includes('-es') ? 'es' : p.includes('-ja') ? 'ja'
             : p.includes('-fr') ? 'fr' : p.includes('-de') ? 'de'
             : p.includes('-pt') ? 'pt' : p.includes('-zh-tw') ? 'zh-tw' : p.includes('-zh') ? 'zh' : p.includes('-en') ? 'en' : 'ko';
    var APP_ID = lang === 'ko' ? 'cupid' : 'cupid-' + lang;
    var _lastError = '';
    var _errorCount = 0;
    var _session = Math.random().toString(36).substring(2, 8);

    function _classifyError(type, msg, stack, src) {
        return window.CupidErrorClassifier.classify(type, msg, stack, src);
    }

    // error-reporter.js가 없을 때만 쓰는 예비 경로입니다. keepalive·sendBeacon은 진행 중인 본문이 64KB를 넘으면
    // 네트워크가 멀쩡해도 거절되므로 일반 요청으로 보냅니다. text/plain이면 사전 요청 없이 바로 전달됩니다.
    function _postErrorPayload(payload) {
        try {
            var body = JSON.stringify(payload);
            if (typeof fetch === 'function') {
                fetch(ERROR_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                    body: body,
                    credentials: 'omit',
                    cache: 'no-store'
                }).then(function(response) { return response.text(); }).catch(function() {});
                return true;
            }
            if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
                try {
                    var beaconBody = typeof Blob !== 'undefined' ? new Blob([body], { type: 'text/plain;charset=UTF-8' }) : body;
                    return navigator.sendBeacon(ERROR_ENDPOINT, beaconBody);
                } catch (_) {}
            }
        } catch (_) {}
        return false;
    }

    function _sendError(type, msg, stack, src) {
        var errClass = _classifyError(type, msg, stack, src);
        if (!msg || errClass === 'noise' || errClass === 'external') return;
        var key = msg + '|' + src;
        if (key === _lastError) { _errorCount++; if (_errorCount > 5) return; }
        else { _lastError = key; _errorCount = 1; }

        _postErrorPayload({
            appId: APP_ID,
            userId: '',
            message: ('[' + errClass + ':' + type + '] ' + msg).substring(0, 500),
            stack: (
                '[ctx] sess:' + _session + ' | path:' + window.location.pathname + ' | gallery:true | vw:' + window.innerWidth + 'x' + window.innerHeight +
                '\n[src] ' + (src || 'N/A') +
                '\n[ua] ' + navigator.userAgent.substring(0, 150) +
                '\n[time] ' + new Date().toISOString() +
                '\n[trace]\n' + (stack || 'no stack')
            ).substring(0, 2000),
            url: (src || window.location.href).substring(0, 500)
        });
    }

    window.__cupidLogRuntimeError = function(type, msg, stack, src) {
        _sendError(type || 'Error', msg || 'Unknown runtime error', stack || '', src || window.location.href);
    };

    window.addEventListener('error', function(e) {
        var src = (e.filename || '') + ':' + e.lineno + ':' + e.colno;
        var error = e.error;
        _sendError((error && error.name) || 'Error', e.message, (error && error.stack) || '', src);
    });

    window.addEventListener('unhandledrejection', function(e) {
        var reason = e.reason;
        _sendError(
            'UnhandledRejection',
            (reason && reason.message) || String(reason || 'Unhandled rejection'),
            (reason && reason.stack) || '',
            window.location.href
        );
    });
})();

window.__cupidShowGalleryLoadError = function() {
    if (document.querySelector('[data-cupid-gallery-load-error]')) return;
    var rawPageLang = String(document.documentElement.lang || 'ko').toLowerCase().replace(/_/g, '-');
    var pageLang = /^zh-(?:tw|hk|mo|hant)\b/.test(rawPageLang) ? 'zh-tw' : rawPageLang.split('-')[0];
    var copies = {
        ko: {
            title: '갤러리를 불러오지 못했습니다',
            message: '인터넷 연결을 확인한 뒤 페이지를 다시 불러와 주세요.',
            retry: '다시 불러오기'
        },
        en: {
            title: 'Gallery failed to load',
            message: 'Check your connection and reload the page.',
            retry: 'Reload'
        },
        es: {
            title: 'No se pudo cargar la galería',
            message: 'Revisa tu conexión a internet y vuelve a cargar la página.',
            retry: 'Volver a cargar'
        },
        ja: {
            title: 'ギャラリーを読み込めませんでした',
            message: '通信環境を確認して、ページを再読み込みしてください。',
            retry: '再読み込み'
        },
        fr: {
            title: 'Impossible de charger la galerie',
            message: 'Vérifiez votre connexion internet, puis rechargez la page.',
            retry: 'Recharger'
        },
        de: {
            title: 'Die Galerie konnte nicht geladen werden',
            message: 'Überprüfe deine Internetverbindung und lade die Seite neu.',
            retry: 'Neu laden'
        },
        pt: {
            title: 'Não foi possível carregar a galeria',
            message: 'Verifique sua conexão com a internet e recarregue a página.',
            retry: 'Recarregar'
        },
        zh: {
            title: '图鉴加载失败',
            message: '请检查网络连接，然后刷新页面。',
            retry: '重新加载'
        }
    ,
        'zh-tw': {
            title: '圖鑑載入失敗',
            message: '請檢查網路連線，然後重新整理頁面。',
            retry: '重新載入'
        }
    };
    var copy = copies[pageLang] || copies.en;
    var overlay = document.createElement('div');
    overlay.id = 'cupid-gallery-load-error';
    overlay.setAttribute('data-cupid-gallery-load-error', 'true');
    overlay.setAttribute('role', 'alert');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#09070d;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font-family:sans-serif;text-align:center;';

    var panel = document.createElement('div');
    var title = document.createElement('h1');
    title.textContent = copy.title;
    title.style.cssText = 'font-size:1.35rem;margin:0 0 12px;';
    var message = document.createElement('p');
    message.textContent = copy.message;
    message.style.cssText = 'margin:0 0 20px;color:#ddd;line-height:1.6;';
    var retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = copy.retry;
    retry.style.cssText = 'border:1px solid #ff8fab;border-radius:999px;background:#2a1824;color:#fff;padding:10px 20px;font:inherit;cursor:pointer;';
    function reloadGalleryPage() { window.location.reload(); }
    retry.addEventListener('click', reloadGalleryPage);

    panel.appendChild(title);
    panel.appendChild(message);
    panel.appendChild(retry);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
};

(function () {
    if (window.CupidRuntimeSupport && !window.CupidRuntimeSupport.supported) return;
    if (window.CupidGalleryLoaderReady) return;
    const basePath = 'assets/js/';
    const version = '2.9.432';
    const LOAD_RETRIES = 3;
    const recoveryKey = 'cupid-gallery-load-recovery:' + window.location.pathname;

    const scripts = [
        'loaders/config.js',
        'affinity-corrections.js',
        // 0. 모듈 설정 (ASSET_VERSION 등)
        'modules/config.js',
        'media-gate.js',
        'modules/MessageComposerUtils.js',
        // 갤러리 프리토킹·음악실 효과음
        'sound.js',
        // 1. 데이터 및 진행도
        'gallery-data.js',
        'gallery-tips-data.js',
        'gallery-progress.js',
        // 한국어 대화 예시와 공통 프롬프트 규칙
        'prompt-overrides.js',
        'freetalk-core.js',
        'gallery-outings.js',
        'example-dialogues-ko.js',
        'prompts.js',

        // 2. 서브 렌더러 (GalleryUI에서 사용)
        'gallery-ui-character.js',
        'gallery-ui-cg.js',
        'gallery-ui-ending.js',
        'gallery-ui-music.js',
        'gallery-ui-tips.js',

        // 3. UI 코어 (서브 렌더러 의존)
        'gallery-ui-core.js',

        // 4. 갤러리 프리토킹 (UI 코어 의존)
        'gallery-credits.js',
        'gallery-freetalk.js',

        // 5. 메인 컨트롤러 (UI 의존)
        'gallery.js'
    ];

    function scriptUrl(src, attempt) {
        const historyRevision = src === 'modules/config.js' || src === 'gallery-freetalk.js' ? '&history=20260924b'
            : (src === 'gallery-progress.js' || src === 'gallery-ui-cg.js' || src === 'media-gate.js' ? '&guard=20260926-gallery-slot'
            : (src === 'gallery-tips-data.js' || src === 'gallery-data.js' ? '&history=20261009-ko-voice' : ''));
        const expressionRevision = src === 'prompts.js' || src === 'gallery-freetalk.js' ? '&expressions=20261209' : '';
        const portraitRevision = src === 'modules/config.js' || src === 'gallery-freetalk.js' ? '&portrait=20261030' : '';
        const identityRevision = src === 'modules/config.js' || src === 'gallery-credits.js' ? '&identity=20261208'
            : (src === 'gallery-progress.js' || src === 'gallery-freetalk.js' ? '&sync=20261209' : '');
        return basePath + src + '?v=' + version + historyRevision + expressionRevision + portraitRevision + identityRevision + (src === 'gallery-freetalk.js' ? '&inputHistory=20261103' : '') + (src === 'gallery-credits.js' ? '&attendance=20261230-sakura' : (src === 'gallery-freetalk.js' ? '&attendance=20261218' : '')) + (attempt ? '&retry=' + Date.now() : '');
    }

    function loadScriptAttempt(src, attempt) {
        return new Promise(function(resolve, reject) {
            const script = document.createElement('script');
            script.async = false;
            script.setAttribute('data-cupid-gallery-script', 'true');
            script.src = scriptUrl(src, attempt);
            script.onload = function() {
                script.onload = null;
                script.onerror = null;
                resolve();
            };
            script.onerror = function() {
                script.onload = null;
                script.onerror = null;
                if (script.parentNode) script.parentNode.removeChild(script);
                reject(new Error('[gallery-loader] Failed to load script: ' + src));
            };
            document.head.appendChild(script);
        });
    }

    function delay(ms) {
        return new Promise(function(resolve) { setTimeout(resolve, ms); });
    }

    async function loadScript(src) {
        for (let attempt = 0; attempt < LOAD_RETRIES; attempt++) {
            try {
                await loadScriptAttempt(src, attempt);
                return;
            } catch (error) {
                if (attempt === LOAD_RETRIES - 1) throw error;
                await delay(500 * (attempt + 1));
            }
        }
    }

    async function loadGallery() {
        for (const src of scripts) await loadScript(src);
        const required = ['LoaderConfig', 'GalleryData', 'GalleryProgress', 'GalleryUI', 'GalleryFreeTalk', 'Gallery', 'gallery'];
        const missing = required.filter(function(name) { return !window[name]; });
        if (missing.length) throw new Error('[gallery-loader] Required module not registered: ' + missing.join(', '));
        if (!window.CupidGalleryReady) throw new Error('[gallery-loader] Gallery initialization is unavailable');
        await window.CupidGalleryReady;
        try { sessionStorage.removeItem(recoveryKey); } catch (_) {}
        window.galleryScriptsLoaded = true;
        return window.gallery;
    }

    function recoverLoad(error) {
        window.__cupidLastGalleryLoadError = error.message || String(error);
        if (window.__cupidLogRuntimeError) window.__cupidLogRuntimeError('GalleryLoadFailure', error.message, error.stack || '', window.location.href);
        if (navigator.onLine !== false) {
            try {
                if (sessionStorage.getItem(recoveryKey) !== '1') {
                    sessionStorage.setItem(recoveryKey, '1');
                    setTimeout(function() { window.location.reload(); }, 700);
                    return;
                }
            } catch (_) {}
        }
        if (document.body) window.__cupidShowGalleryLoadError();
        else document.addEventListener('DOMContentLoaded', window.__cupidShowGalleryLoadError, { once: true });
    }

    window.CupidGalleryLoaderReady = loadGallery();
    window.CupidGalleryLoaderReady.catch(recoverLoad);
})();
