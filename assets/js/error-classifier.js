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
