/* ArcherLab environment guard (kept identical across harem / cupid / nevergrad / games).
 * Feature-detection first; the UA is only a hint. Every step is wrapped so the guard can never throw.
 *  1. Web Storage shim: replaces localStorage/sessionStorage with an in-memory Storage only when
 *     the real one is missing, throws on access, or silently drops writes (Samsung/iOS in-app WebViews).
 *  2. Canvas getImageData: returns a blank ImageData instead of throwing InvalidStateError/IndexSizeError.
 *  3. Audio: AudioContext.resume() rejections ("Failed to start the audio device") are swallowed and
 *     retried on the next user gesture; related unhandled rejections are marked handled.
 */
(function (root) {
    'use strict';
    if (!root || root.__archerEnvGuard) return;
    var guard = root.__archerEnvGuard = { version: '1.0.0', memoryStorage: {}, env: {} };

    function attempt(fn, fallback) {
        try { return fn(); } catch (e) { return fallback; }
    }

    /* ---- environment hints (auxiliary only) ---- */
    var ua = attempt(function () { return String(root.navigator.userAgent || ''); }, '');
    var inApp = '';
    var inAppRules = [
        ['kakao', /KAKAOTALK/i], ['naver', /NAVER\(|NaverApp/i], ['instagram', /Instagram/i],
        ['facebook', /FBAN|FBAV|FB_IAB|FB4A|FBIOS/i], ['line', /\bLine\//i], ['band', /\bBAND[\/; ]/i],
        ['twitter', /Twitter/i], ['tiktok', /TikTok|musical_ly|BytedanceWebview|trill_/i], ['daum', /DaumApps/i]
    ];
    for (var r = 0; r < inAppRules.length; r++) {
        if (inAppRules[r][1].test(ua)) { inApp = inAppRules[r][0]; break; }
    }
    var isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && attempt(function () { return root.navigator.maxTouchPoints > 1; }, false));
    var isAndroid = /Android/i.test(ua);
    var isSamsung = /SamsungBrowser/i.test(ua);
    var isWebView = (isAndroid && /;\s*wv\)|\bVersion\/[\d.]+ Chrome\/[\d.]+ Mobile/i.test(ua) && !isSamsung) ||
        (isIOS && !/Safari\//i.test(ua));
    guard.env = { inApp: inApp, ios: isIOS, android: isAndroid, samsung: isSamsung, webview: !!(isWebView || inApp) };
    var strictProbe = !!(inApp || isWebView || isSamsung);

    /* ---- 1. Web Storage shim ---- */
    function createMemoryStorage() {
        var data = Object.create(null);
        var api = {
            getItem: function (key) { key = String(key); return key in data ? data[key] : null; },
            setItem: function (key, value) { data[String(key)] = String(value); },
            removeItem: function (key) { delete data[String(key)]; },
            clear: function () { data = Object.create(null); },
            key: function (index) { var keys = Object.keys(data); return index >= 0 && index < keys.length ? keys[index] : null; }
        };
        var proto = (root.Storage && root.Storage.prototype) ? Object.create(root.Storage.prototype) : {};
        Object.keys(api).forEach(function (name) {
            Object.defineProperty(proto, name, { value: api[name], writable: true, configurable: true, enumerable: false });
        });
        Object.defineProperty(proto, 'length', { get: function () { return Object.keys(data).length; }, configurable: true });
        if (typeof root.Proxy === 'function') {
            return new root.Proxy(proto, {
                get: function (target, prop) {
                    if (typeof prop === 'string' && prop !== 'length' && !(prop in proto) && prop in data) return data[prop];
                    return target[prop];
                },
                set: function (target, prop, value) { if (typeof prop === 'string') data[prop] = String(value); return true; },
                has: function (target, prop) { return (typeof prop === 'string' && prop in data) || prop in target; },
                deleteProperty: function (target, prop) { if (typeof prop === 'string') delete data[prop]; return true; },
                ownKeys: function () { return Object.keys(data); },
                getOwnPropertyDescriptor: function (target, prop) {
                    return typeof prop === 'string' && prop in data
                        ? { value: data[prop], writable: true, enumerable: true, configurable: true } : undefined;
                }
            });
        }
        return proto;
    }

    function storageIsUsable(name) {
        var store;
        try { store = root[name]; } catch (e) { return false; }
        if (!store || typeof store.getItem !== 'function' || typeof store.setItem !== 'function') return false;
        var probeKey = '__archer_env_probe__';
        try {
            store.setItem(probeKey, '1');
            var ok = store.getItem(probeKey) === '1';
            if (typeof store.removeItem === 'function') store.removeItem(probeKey);
            return ok;
        } catch (e) {
            var quota = e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
            if (quota && !strictProbe) {
                // Full storage in a normal browser: leave it to the app's own quota handling, but only if reads work.
                try { store.getItem(probeKey); return true; } catch (readError) { return false; }
            }
            return false;
        }
    }

    function installStorage(name) {
        if (storageIsUsable(name)) return;
        var memory = createMemoryStorage();
        var done = false;
        try {
            Object.defineProperty(root, name, { value: memory, configurable: true, writable: true, enumerable: true });
            done = root[name] === memory;
        } catch (e) { /* try the next strategy */ }
        if (!done) {
            try {
                var proto = root.Window && root.Window.prototype;
                if (proto) {
                    Object.defineProperty(proto, name, { get: function () { return memory; }, configurable: true });
                    done = attempt(function () { return root[name] === memory; }, false);
                }
            } catch (e) { /* give up silently */ }
        }
        if (!done) { try { root[name] = memory; done = root[name] === memory; } catch (e) { /* ignore */ } }
        guard.memoryStorage[name] = done;
    }
    attempt(function () { installStorage('localStorage'); });
    attempt(function () { installStorage('sessionStorage'); });

    /* ---- 2. Canvas getImageData ---- */
    function isCanvasStateError(e) {
        var name = e && e.name;
        return name === 'InvalidStateError' || name === 'IndexSizeError' ||
            (e && /getImageData|source width|source height|The source (width|height)/i.test(String(e.message || '')) && name !== 'SecurityError');
    }
    function patchGetImageData(Ctor) {
        var proto = Ctor && Ctor.prototype;
        var original = proto && proto.getImageData;
        if (typeof original !== 'function' || original.__archerGuarded) return;
        var guarded = function getImageData(sx, sy, sw, sh) {
            try {
                return original.apply(this, arguments);
            } catch (e) {
                if (!isCanvasStateError(e)) throw e;
                var w = Math.max(1, Math.abs(Math.floor(Number(sw)) || 1));
                var h = Math.max(1, Math.abs(Math.floor(Number(sh)) || 1));
                try { return new root.ImageData(w, h); } catch (e1) { /* fall through */ }
                try { return this.createImageData(w, h); } catch (e2) { /* fall through */ }
                throw e;
            }
        };
        guarded.__archerGuarded = true;
        try { Object.defineProperty(proto, 'getImageData', { value: guarded, writable: true, configurable: true }); } catch (e) { /* ignore */ }
    }
    attempt(function () { patchGetImageData(root.CanvasRenderingContext2D); });
    attempt(function () { patchGetImageData(root.OffscreenCanvasRenderingContext2D); });

    /* ---- 3. Audio ---- */
    var pendingAudio = [];
    var gestureBound = false;
    var GESTURES = ['pointerdown', 'touchend', 'mousedown', 'keydown', 'click'];
    function retryAudioOnGesture(ctx) {
        if (pendingAudio.indexOf(ctx) < 0) pendingAudio.push(ctx);
        if (gestureBound || !root.document) return;
        gestureBound = true;
        var handler = function () {
            var list = pendingAudio.slice();
            pendingAudio.length = 0;
            list.forEach(function (c) {
                attempt(function () {
                    if (c && c.state !== 'running' && c.state !== 'closed') {
                        var p = c.resume();
                        if (p && typeof p.catch === 'function') p.catch(function () {});
                    }
                });
            });
            if (!pendingAudio.length) {
                GESTURES.forEach(function (type) { attempt(function () { root.document.removeEventListener(type, handler, true); }); });
                gestureBound = false;
            }
        };
        GESTURES.forEach(function (type) {
            attempt(function () { root.document.addEventListener(type, handler, { capture: true, passive: true }); });
        });
    }
    function patchAudioResume(Ctor) {
        var proto = Ctor && Ctor.prototype;
        var original = proto && proto.resume;
        if (typeof original !== 'function' || original.__archerGuarded) return;
        var guarded = function resume() {
            var ctx = this;
            var result;
            try { result = original.apply(ctx, arguments); } catch (e) { retryAudioOnGesture(ctx); return Promise.resolve(); }
            if (result && typeof result.then === 'function') {
                return result.then(function (value) { return value; }, function () { retryAudioOnGesture(ctx); });
            }
            return result;
        };
        guarded.__archerGuarded = true;
        try { Object.defineProperty(proto, 'resume', { value: guarded, writable: true, configurable: true }); } catch (e) { /* ignore */ }
    }
    attempt(function () { patchAudioResume(root.AudioContext); });
    attempt(function () { if (root.webkitAudioContext !== root.AudioContext) patchAudioResume(root.webkitAudioContext); });

    // Safety net: environment-only rejections never surface as uncaught errors.
    function isEnvAudioIssue(reason) {
        var text = String((reason && (reason.message || reason.name)) || reason || '');
        return /Failed to start the audio device|audio device|AudioContext was not allowed to start|The play\(\) request was interrupted|play\(\) failed because the user didn't interact|NotAllowedError/i.test(text);
    }
    attempt(function () {
        root.addEventListener('unhandledrejection', function (event) {
            attempt(function () { if (event && isEnvAudioIssue(event.reason)) event.preventDefault(); });
        });
    });
})(typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : null));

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


(function () {
    'use strict';

    if (window.__cupidErrorReporterInstalled) return;
    // 제3자 웹 프록시(proxysite.com)가 HTML/JS를 재작성해 실행한 페이지는 보고하지 않는다.
    if (window.location && /(?:^|\.)proxysite\.com$/i.test(String(window.location.hostname || ''))) return;

    var VERSION = '20261105-turnstile-stage';
    var ERROR_ENDPOINT = 'https://chatbot-api.archerlab.dev/error-logs';
    var QUEUE_KEY = 'cupid-error-queue-v2';
    var SESSION_KEY = 'cupid-error-session-v2';
    var MAX_QUEUE_SIZE = 100;
    var RETRY_DELAY_MS = 15000;
    var RETRY_MAX_DELAY_MS = 120000;
    var MAX_ATTEMPTS = 6;
    var REQUEST_TIMEOUT_MS = 15000;
    // 브라우저는 진행 중인 keepalive 요청(sendBeacon 포함) 본문을 합쳐 64KB까지만 받고, 넘으면
    // 네트워크가 멀쩡해도 'Failed to fetch'로 거절합니다. 이 페이지의 모든 기록 전송이 이 예산을 나눠 씁니다.
    // 광고·분석 스크립트도 같은 한도를 쓰므로 절반만 잡습니다.
    var KEEPALIVE_BUDGET_BYTES = 32 * 1024;
    var BEACON_BUDGET_HOLD_MS = 10000;
    var keepaliveInFlightBytes = 0;
    var unsupportedLegacyBrowser = /(?:MSIE\s|Trident\/|Edge\/(?:1[0-8])\.)/i.test(navigator.userAgent || '');
    if (unsupportedLegacyBrowser) {
        try { window.localStorage.removeItem(QUEUE_KEY); } catch (_) { /* ignore */ }
        window.__cupidUnsupportedLegacyBrowser = true;
        window.__cupidErrorReporterVersion = VERSION;
        window.__cupidErrorReporterInstalled = true;
        return;
    }
    var pagePath = window.location.pathname || '/';
    var queue = readQueue();
    var flushing = false;
    var inFlightId = null;
    var retryTimer = null;
    var reportedCaughtErrors = typeof WeakSet === 'function' ? new WeakSet() : null;

    function randomId() {
        try {
            if (window.crypto && typeof window.crypto.randomUUID === 'function') {
                return window.crypto.randomUUID();
            }
        } catch (_) { /* fall through */ }
        return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    }

    function getSessionId() {
        try {
            var saved = window.sessionStorage.getItem(SESSION_KEY);
            if (saved) return saved;
            var created = randomId().slice(0, 64);
            window.sessionStorage.setItem(SESSION_KEY, created);
            return created;
        } catch (_) {
            return randomId().slice(0, 64);
        }
    }

    function getDeviceId() {
        try {
            var saved = window.localStorage.getItem('cupid_device_id');
            if (saved) return saved;
            var created = 'cupid_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
            window.localStorage.setItem('cupid_device_id', created);
            return created;
        } catch (_) {
            return 'cupid_anon';
        }
    }

    function detectLanguage() {
        var htmlLang = '';
        try { var _rawHl = String(document.documentElement.lang || '').toLowerCase().replace(/_/g, '-'); htmlLang = /^zh-(?:tw|hk|mo|hant)\b/.test(_rawHl) ? 'zh-tw' : _rawHl.split('-')[0]; }
        catch (_) { /* ignore */ }
        if (/^(en|ja|es|fr|de|pt|zh|zh-tw)$/.test(htmlLang)) return htmlLang;
        var pathMatch = pagePath.match(/-(zh-tw|en|ja|es|fr|de|pt|zh)(?:\.html)?(?:\/|$)/i);
        return pathMatch ? pathMatch[1].toLowerCase() : 'ko';
    }

    var sessionId = getSessionId();
    var language = detectLanguage();
    var defaultAppId = language === 'ko' ? 'cupid' : 'cupid-' + language;

    function readQueue() {
        try {
            var parsed = JSON.parse(window.localStorage.getItem(QUEUE_KEY) || '[]');
            return Array.isArray(parsed) ? parsed.slice(-MAX_QUEUE_SIZE) : [];
        } catch (_) {
            return [];
        }
    }

    function persistQueue() {
        try { window.localStorage.setItem(QUEUE_KEY, JSON.stringify(queue)); }
        catch (_) { /* memory queue remains available for this page */ }
    }

    function safeString(value) {
        if (typeof value === 'string') return value;
        if (value instanceof Error) return value.message || String(value);
        try {
            if (value && typeof value === 'object') return JSON.stringify(value);
        } catch (_) { /* fall through */ }
        try { return String(value); }
        catch (_) { return '[unserializable value]'; }
    }

    function pageSurface() {
        if (/\/seo\//.test(pagePath)) return 'seo';
        if (/gallery/i.test(pagePath)) return 'gallery';
        if (/game/i.test(pagePath)) return 'game';
        return 'landing';
    }

    function getGameContext() {
        var context = {
            reporterVersion: VERSION,
            path: pagePath,
            surface: pageSurface(),
            language: language,
            online: navigator.onLine,
            visibility: document.visibilityState || '',
            viewport: window.innerWidth + 'x' + window.innerHeight,
            referrer: document.referrer || 'direct',
            occurredAt: new Date().toISOString()
        };
        try {
            var game = window.gameEngine;
            if (game && game.stateManager && game.stateManager.currentDay) {
                context.day = game.stateManager.currentDay;
            }
            if (game && game.sceneRenderer && game.sceneRenderer.currentSceneId) {
                context.scene = game.sceneRenderer.currentSceneId;
            }
            if (game && game.freeTalkSystem) {
                context.freeTalking = !!game.freeTalkSystem.isFreeTalking;
            }
        } catch (_) { /* context is best-effort */ }
        return context;
    }

    function mergeObjects(base, extra) {
        if (!extra || typeof extra !== 'object') return base;
        Object.keys(extra).forEach(function (key) { base[key] = extra[key]; });
        return base;
    }

    function classifyError(message, stack, source, type) {
        return window.CupidErrorClassifier.classify(type, message, stack, source);
    }

    function sourceFromStack(stack) {
        var lines = String(stack || '').split('\n');
        for (var i = 0; i < lines.length; i++) {
            if (/error-reporter\.js/i.test(lines[i])) continue;
            var match = lines[i].match(/https?:\/\/[^\s)]+/);
            if (match) return match[0];
        }
        return window.location.href;
    }

    function enqueue(payload, options) {
        var id = randomId();
        payload.extra = payload.extra || {};
        payload.extra.eventId = id;
        queue.push({ id: id, payload: payload, attempts: 0 });
        if (queue.length > MAX_QUEUE_SIZE) queue.splice(0, queue.length - MAX_QUEUE_SIZE);
        persistQueue();
        if (!(options && options.deferFlush)) flushQueue();
    }

    function report(type, message, stack, source, details) {
        try {
            details = details || {};
            var normalizedMessage = safeString(message || 'Unknown script error');
            var normalizedStack = safeString(stack || '');
            var normalizedSource = safeString(source || window.location.href);
            var errorClass = details.errorClass || classifyError(normalizedMessage, normalizedStack, normalizedSource, type);
            if (errorClass === 'external' || errorClass === 'noise') return;
            var context = mergeObjects(getGameContext(), details.context || {});
            var turnstileFallback = null;
            if (/ai-browser-proof\.js|Browser verification failed|접속 확인에 실패|接続を確認できませんでした/i.test([normalizedMessage, normalizedStack, normalizedSource].join('\n')) && window.__lastTurnstileFailure) {
                turnstileFallback = extractErrorExtra(window.__lastTurnstileFailure);
            }
            enqueue({
                appId: details.appId || defaultAppId,
                userId: details.userId || getDeviceId(),
                message: ('[' + errorClass + ':' + type + '] ' + normalizedMessage).slice(0, 500),
                stack: normalizedStack.slice(0, 4000),
                url: window.location.href.slice(0, 500),
                source: normalizedSource.slice(0, 500),
                errorType: String(type || 'Error').slice(0, 100),
                errorClass: String(errorClass).slice(0, 50),
                sessionId: String(details.sessionId || sessionId).slice(0, 64),
                context: context,
                extra: mergeObjects(turnstileFallback || {}, details.extra || {})
            });
        } catch (_) { /* the reporter must never break the app */ }
    }

    function removeQueuedEvent(id) {
        for (var i = 0; i < queue.length; i++) {
            if (queue[i].id === id) {
                queue.splice(i, 1);
                persistQueue();
                return;
            }
        }
    }

    function byteLength(text) {
        try { return new Blob([String(text || '')]).size; }
        catch (_) { return String(text || '').length * 3; }
    }

    var keepaliveBudget = {
        limit: KEEPALIVE_BUDGET_BYTES,
        inFlight: function () { return keepaliveInFlightBytes; },
        canReserve: function (bytes) {
            bytes = Number(bytes) || 0;
            return bytes > 0 && keepaliveInFlightBytes + bytes <= KEEPALIVE_BUDGET_BYTES;
        },
        reserve: function (bytes, holdMs) {
            bytes = Number(bytes) || 0;
            if (!keepaliveBudget.canReserve(bytes)) return false;
            keepaliveInFlightBytes += bytes;
            // sendBeacon은 끝난 시점을 알 수 없으므로 잠시 뒤에 예산을 돌려받습니다.
            if (holdMs) window.setTimeout(function () { keepaliveBudget.release(bytes); }, holdMs);
            return true;
        },
        release: function (bytes) {
            keepaliveInFlightBytes = Math.max(0, keepaliveInFlightBytes - (Number(bytes) || 0));
        }
    };

    function scheduleRetry(attempts) {
        if (retryTimer) return;
        var delay = Math.min(RETRY_DELAY_MS * Math.max(1, Number(attempts) || 1), RETRY_MAX_DELAY_MS);
        retryTimer = window.setTimeout(function () {
            retryTimer = null;
            flushQueue();
        }, delay);
    }

    function clearTimer(id) {
        try {
            if (typeof window.clearTimeout === 'function') window.clearTimeout(id);
            else if (typeof clearTimeout === 'function') clearTimeout(id);
        } catch (_) { /* ignore */ }
    }

    // 일반 요청(keepalive 없음)으로 보내고 15초 안에 응답 본문까지 읽습니다.
    function postErrorPayload(body) {
        return new Promise(function (resolve, reject) {
            var controller = typeof AbortController === 'function' ? new AbortController() : null;
            var settled = false;
            var timer = window.setTimeout(function () {
                if (settled) return;
                settled = true;
                try { if (controller) controller.abort(); } catch (_) { /* ignore */ }
                var timeoutError = new Error('error log request timed out after ' + REQUEST_TIMEOUT_MS + 'ms');
                timeoutError.transient = true;
                reject(timeoutError);
            }, REQUEST_TIMEOUT_MS);
            var init = {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                body: body,
                mode: 'cors',
                credentials: 'omit',
                cache: 'no-store'
            };
            if (controller) init.signal = controller.signal;
            window.fetch(ERROR_ENDPOINT, init).then(function (response) {
                var readBody = typeof response.text === 'function'
                    ? response.text().catch(function () { return ''; })
                    : Promise.resolve('');
                return readBody.then(function (text) {
                    return { ok: response.ok, status: response.status, text: text };
                });
            }).then(function (result) {
                if (settled) return;
                settled = true;
                clearTimer(timer);
                resolve(result);
            }, function (error) {
                if (settled) return;
                settled = true;
                clearTimer(timer);
                var transportError = error instanceof Error ? error : new Error(safeString(error));
                transportError.transient = navigator.onLine === false || transportError.name === 'TypeError';
                reject(transportError);
            });
        });
    }

    function isRetryableStatus(status) {
        return status === 408 || status === 425 || status === 429 || status >= 500;
    }

    // 같은 보고를 6번 보내도 실패하면 큐에서 빼고, 그 사실을 작은 보고 하나로 남깁니다.
    function dropQueuedEvent(item, reason, lastError) {
        removeQueuedEvent(item.id);
        var payload = item.payload || {};
        if (payload.errorType === 'error_report_queue_dropped') return;
        enqueue({
            appId: payload.appId || defaultAppId,
            userId: payload.userId || getDeviceId(),
            message: '[app:error_report_queue_dropped] ' + String(payload.message || '').slice(0, 300),
            stack: '',
            url: window.location.href.slice(0, 500),
            source: 'error-reporter',
            errorType: 'error_report_queue_dropped',
            errorClass: 'reporter',
            sessionId: String(payload.sessionId || sessionId).slice(0, 64),
            context: getGameContext(),
            extra: {
                reason: reason,
                attempts: Number(item.attempts || 0),
                maxAttempts: MAX_ATTEMPTS,
                droppedErrorType: String(payload.errorType || '').slice(0, 100),
                droppedEventId: payload.extra && payload.extra.eventId || '',
                lastError: String(lastError || '').slice(0, 200)
            }
        }, { deferFlush: true });
    }

    function flushQueue() {
        if (flushing || !queue.length) return;
        if (navigator.onLine === false) {
            scheduleRetry(1);
            return;
        }
        if (typeof window.fetch !== 'function') {
            flushWithBeacon();
            return;
        }

        flushing = true;
        var current = queue[0];
        inFlightId = current.id;
        postErrorPayload(JSON.stringify(current.payload)).then(function (result) {
            if (!result.ok) {
                var httpError = new Error('Error log endpoint returned ' + result.status);
                httpError.status = result.status;
                throw httpError;
            }
            removeQueuedEvent(current.id);
            flushing = false;
            if (inFlightId === current.id) inFlightId = null;
            if (queue.length) window.setTimeout(flushQueue, 0);
        }).catch(function (error) {
            flushing = false;
            if (inFlightId === current.id) inFlightId = null;
            var status = Number(error && error.status || 0);
            var retryable = (error && error.transient) || isRetryableStatus(status);
            if (document.visibilityState === 'hidden' && retryable) {
                persistQueue();
                return;
            }
            current.attempts = Number(current.attempts || 0) + 1;
            if (!retryable || current.attempts >= MAX_ATTEMPTS) {
                dropQueuedEvent(current, retryable ? 'max_attempts' : 'non_retryable', error && error.message);
                if (!queue.length) return;
                if (retryable) scheduleRetry(1);
                else window.setTimeout(flushQueue, 0);
                return;
            }
            persistQueue();
            scheduleRetry(current.attempts);
        });
    }

    // pagehide에서만 씁니다. 한도 안에서 sendBeacon으로 보내고, 한도를 넘거나 거절되면 일반 요청으로 보냅니다.
    function flushWithBeacon() {
        if (!queue.length || navigator.onLine === false) return;
        var acceptedIds = [];
        var needsFetch = false;
        for (var i = 0; i < queue.length; i++) {
            if (queue[i].id === inFlightId) continue;
            var body = JSON.stringify(queue[i].payload);
            var bytes = byteLength(body);
            if (typeof navigator.sendBeacon !== 'function' || !keepaliveBudget.reserve(bytes, BEACON_BUDGET_HOLD_MS)) {
                needsFetch = true;
                break;
            }
            var sent = false;
            try { sent = navigator.sendBeacon(ERROR_ENDPOINT, body); }
            catch (_) { sent = false; }
            if (sent) {
                acceptedIds.push(queue[i].id);
            } else {
                keepaliveBudget.release(bytes);
                needsFetch = true;
                break;
            }
        }
        if (acceptedIds.length) {
            queue = queue.filter(function (item) { return acceptedIds.indexOf(item.id) === -1; });
            persistQueue();
        }
        if (needsFetch && typeof window.fetch === 'function') flushQueue();
    }

    function tryRecoverSameOriginResource(target, resource, tagName) {
        if (!target || typeof target.getAttribute !== 'function') return false;

        var retryAttribute = tagName === 'SCRIPT'
            ? 'data-cupid-script-retries'
            : 'data-cupid-stylesheet-retries';
        if (tagName !== 'SCRIPT'
            && !(tagName === 'LINK' && String(target.rel || '').toLowerCase() === 'stylesheet')) {
            return false;
        }

        var attempts = parseInt(target.getAttribute(retryAttribute) || '0', 10);
        if (attempts >= 2) return false;

        try {
            var retryUrl = new URL(resource, window.location.href);
            if (retryUrl.origin !== window.location.origin) return false;
            target.setAttribute(retryAttribute, String(attempts + 1));
            retryUrl.searchParams.set('retry', Date.now() + '-' + (attempts + 1));
            window.setTimeout(function () {
                if (tagName === 'SCRIPT') target.src = retryUrl.href;
                else target.href = retryUrl.href;
            }, 300 * (attempts + 1));
            return true;
        } catch (_) {
            return false;
        }
    }

    function isIgnorableResourceError(tagName, resource, target) {
        // Pretendard is an optional, same-origin font stylesheet; GA is optional too.
        // 둘 다 게임 오류가 아니며 로드가 취소되어도 핵심 기능을 중단시키지 않는다.
        if (tagName === 'LINK'
            && (/\/assets\/vendor\/pretendard\/pretendard\.css(?:[?#]|$)/i.test(resource || '')
                || /^https?:\/\/[^/]+\/(?:adb_hide_css|via_inject_blocker\.css)(?:[?#]|$)/i.test(resource || '')
                || String(target && target.id || '').toLowerCase() === 'via_inject_css_blocker')) {
            return true;
        }
        if (tagName === 'SCRIPT'
            && (/\/assets\/js\/(?:ga|ga-engagement)\.js(?:[?#]|$)/i.test(resource || '')
                || /^https?:\/\/[^/]+\/seekee[a-z0-9_-]*\.js(?:[?#]|$)/i.test(resource || ''))) {
            return true;
        }
        return false;
    }

    function handleWindowError(event) {
        var target = null;
        try {
            target = event.target || event.srcElement;
        } catch (_) {
            // Firefox denies access to the target of an error event from a foreign
            // (extension/cross-origin) compartment; it is not this page's error (D1 7005, 7006).
            return;
        }
        if (target && target !== window && target !== document) {
            var tagName = String(target.tagName || '').toUpperCase();
            if (tagName !== 'SCRIPT' && tagName !== 'LINK') return;
            var resource = target.src || target.href || '';
            if (isIgnorableResourceError(tagName, resource, target)) return;
            if (target.getAttribute && target.getAttribute('data-cupid-managed-script') === 'true') return;
            if (tryRecoverSameOriginResource(target, resource, tagName)) return;
            report(
                'ResourceError',
                'Failed to load resource: ' + (tagName || 'UNKNOWN'),
                '',
                resource || window.location.href,
                { extra: { tagName: tagName, rel: target.rel || '' } }
            );
            return;
        }

        var error = event.error;
        report(
            (error && error.name) || 'Error',
            event.message || (error && error.message) || 'Script error.',
            (error && error.stack) || '',
            event.filename || window.location.href,
            { extra: mergeObjects({ line: event.lineno || 0, column: event.colno || 0 }, extractErrorExtra(error)) }
        );
    }

    function extractErrorExtra(error) {
        if (!error || typeof error !== 'object') return null;
        var extra = {};
        if (error.turnstileErrorCode !== undefined) extra.turnstileErrorCode = safeString(error.turnstileErrorCode);
        if (Array.isArray(error.turnstileErrorCodes)) {
            extra.turnstileErrorCodes = error.turnstileErrorCodes.slice(0, 6).map(safeString);
        }
        if (error.turnstileWidgetLoaded !== undefined) extra.turnstileWidgetLoaded = Boolean(error.turnstileWidgetLoaded);
        if (error.turnstileScriptLoaded !== undefined) extra.turnstileScriptLoaded = Boolean(error.turnstileScriptLoaded);
        if (error.turnstileBotSuspected !== undefined) extra.turnstileBotSuspected = Boolean(error.turnstileBotSuspected);
        if (error.turnstileStage !== undefined) extra.turnstileStage = safeString(error.turnstileStage);
        if (error.turnstileAttempts !== undefined) extra.turnstileAttempts = Number(error.turnstileAttempts) || 0;
        if (error.turnstileAppearance) extra.turnstileAppearance = safeString(error.turnstileAppearance);
        return Object.keys(extra).length ? extra : null;
    }

    function handleUnhandledRejection(event) {
        var reason = event.reason;
        report(
            'UnhandledRejection',
            (reason && reason.message) || safeString(reason || 'Unhandled rejection'),
            (reason && reason.stack) || '',
            window.location.href,
            { extra: mergeObjects({ reasonType: (reason && reason.name) || typeof reason }, extractErrorExtra(reason)) }
        );
    }

    function handleSecurityPolicyViolation(event) {
        report(
            'SecurityPolicyViolation',
            'Blocked by CSP: ' + (event.violatedDirective || event.effectiveDirective || 'unknown directive'),
            '',
            event.blockedURI || window.location.href,
            { extra: { disposition: event.disposition || '', originalPolicy: event.originalPolicy || '' } }
        );
    }

    // 탭이 보일 때만 전송한다. 백그라운드에서 소켓이 제한돼 재시도 횟수를 소모하지 않게 한다.
    function handleVisibilityChange() {
        if (document.visibilityState !== 'hidden') flushQueue();
    }

    window.addEventListener('error', handleWindowError, true);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    document.addEventListener('securitypolicyviolation', handleSecurityPolicyViolation);

    if (window.console && typeof window.console.error === 'function') {
        var originalConsoleError = window.console.error;
        window.console.error = function () {
            originalConsoleError.apply(window.console, arguments);
            try {
                var args = Array.prototype.slice.call(arguments);
                var errorArg = null;
                for (var i = 0; i < args.length; i++) {
                    if (args[i] instanceof Error) { errorArg = args[i]; break; }
                }
                var stack = errorArg && errorArg.stack ? errorArg.stack : new Error('console.error').stack;
                window.setTimeout(function () {
                    if (errorArg && reportedCaughtErrors && reportedCaughtErrors.has(errorArg)) return;
                    report(
                        (errorArg && errorArg.name) || 'ConsoleError',
                        args.map(safeString).join(' '),
                        stack || '',
                        sourceFromStack(stack),
                        { extra: extractErrorExtra(errorArg) || {} }
                    );
                }, 0);
            } catch (_) { /* preserve console behavior */ }
        };
    }

    window.__cupidLogRuntimeError = function (type, message, stack, source, extra) {
        report(type || 'ManualReport', message, stack, source, { extra: extra || {} });
        return true;
    };
    window.__cupidReportCaughtError = function (error, options) {
        options = options || {};
        var mergedOptions = mergeObjects({}, options);
        mergedOptions.extra = mergeObjects(mergeObjects({}, extractErrorExtra(error)), options.extra);
        try {
            if (reportedCaughtErrors && error && typeof error === 'object') reportedCaughtErrors.add(error);
        } catch (_) { /* ignore */ }
        report(
            mergedOptions.errorType || (error && error.name) || 'CaughtError',
            (error && error.message) || safeString(error || 'Unknown Cupid error'),
            (error && error.stack) || '',
            mergedOptions.source || 'cupid',
            mergedOptions
        );
        return true;
    };
    window.__cupidFlushErrors = flushQueue;
    window.__cupidKeepaliveBudget = keepaliveBudget;
    window.__cupidErrorReporterVersion = VERSION;
    window.__cupidErrorReporterInstalled = true;

    window.addEventListener('online', flushQueue);
    window.addEventListener('pagehide', flushWithBeacon);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    window.setTimeout(flushQueue, 0);
})();
