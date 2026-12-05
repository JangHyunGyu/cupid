(function (globalScope) {
  'use strict';

  var APP_NAME = 'cupid';
  var ENDPOINT = 'https://chatbot-api.yama5993.workers.dev/prompt-overrides?app=' + encodeURIComponent(APP_NAME);
  var STORAGE_KEY = 'archerlab_prompt_overrides_v1:' + APP_NAME;
  var TTL_MS = 30000;
  var TIMEOUT_MS = 1500;

  var state = {
    overrides: {},
    revision: '',
    updatedAt: '',
    lastAttemptAt: 0,
    lastSuccessAt: 0,
    inflight: null,
  };

  function normalizeLang(lang) {
    var raw = String(lang || '').trim().toLowerCase().replace(/_/g, '-');
    if (!raw || raw === '*') return '*';
    if (/^zh-(?:tw|hk|mo|hant)\b/.test(raw) || raw === 'zh-tw') return 'zh-tw';
    if (/^zh\b/.test(raw)) return 'zh';
    var base = raw.split('-')[0];
    return base || '*';
  }

  function normalizeScope(scope) {
    return String(scope || '').trim().toLowerCase() === 'individual' ? 'individual' : 'common';
  }

  function hydrateFromStorage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage || typeof localStorage.getItem !== 'function') return;
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.overrides && typeof parsed.overrides === 'object') {
        state.overrides = parsed.overrides;
        state.revision = String(parsed.revision || '');
        state.updatedAt = String(parsed.updatedAt || '');
      }
    } catch (_) {
      // fail-open
    }
  }

  function persistToStorage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage || typeof localStorage.setItem !== 'function') return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        revision: state.revision,
        updatedAt: state.updatedAt,
        overrides: state.overrides,
      }));
    } catch (_) {}
  }

  async function fetchOverrides() {
    if (typeof fetch !== 'function') return state.revision;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () {
      try { controller.abort(); } catch (_) {}
    }, TIMEOUT_MS) : null;
    try {
      var res = await fetch(ENDPOINT, {
        method: 'GET',
        credentials: 'omit',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined,
      });
      if (!res || !res.ok) return state.revision;
      var data = await res.json();
      if (data && data.ok && data.overrides && typeof data.overrides === 'object') {
        state.overrides = data.overrides;
        state.revision = String(data.revision || '');
        state.updatedAt = String(data.updatedAt || '');
        state.lastSuccessAt = Date.now();
        persistToStorage();
      }
    } catch (_) {
      // fail-open
    } finally {
      if (timer) clearTimeout(timer);
    }
    return state.revision;
  }

  function ensureFresh(force) {
    var now = Date.now();
    if (!force && state.lastAttemptAt > 0 && (now - state.lastAttemptAt) < TTL_MS) {
      return state.inflight || Promise.resolve(state.revision);
    }
    if (state.inflight) return state.inflight;
    state.lastAttemptAt = now;
    state.inflight = fetchOverrides().then(function (value) {
      state.inflight = null;
      return value;
    }, function (err) {
      state.inflight = null;
      throw err;
    });
    return state.inflight;
  }

  function get(scope, promptKey, lang) {
    var keyStr = String(promptKey || '').trim();
    if (!keyStr || !state.overrides) return null;
    var normScope = normalizeScope(scope);
    var normLang = normalizeLang(lang);
    var exactKey = normScope + '|' + keyStr + '|' + normLang;
    if (Object.prototype.hasOwnProperty.call(state.overrides, exactKey)) {
      var exactVal = state.overrides[exactKey];
      if (typeof exactVal === 'string' && exactVal.length > 0) return exactVal;
    }
    if (normLang !== '*') {
      var wildKey = normScope + '|' + keyStr + '|*';
      if (Object.prototype.hasOwnProperty.call(state.overrides, wildKey)) {
        var wildVal = state.overrides[wildKey];
        if (typeof wildVal === 'string' && wildVal.length > 0) return wildVal;
      }
    }
    return null;
  }

  function resolve(scope, promptKey, lang, fallback) {
    var hit = get(scope, promptKey, lang);
    return hit !== null ? hit : fallback;
  }

  function getRevision() {
    return state.revision;
  }

  function setOverridesForTest(map, revision) {
    state.overrides = map && typeof map === 'object' ? { ...map } : {};
    state.revision = String(revision || '');
    state.lastSuccessAt = Date.now();
    state.lastAttemptAt = Date.now();
  }

  function clearCache() {
    state.overrides = {};
    state.revision = '';
    state.updatedAt = '';
    state.lastAttemptAt = 0;
    state.lastSuccessAt = 0;
    state.inflight = null;
    try {
      if (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.removeItem === 'function') {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (_) {}
  }

  hydrateFromStorage();
  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    try {
      var p = ensureFresh(false);
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (_) {}
  }

  globalScope.ArcherlabPromptOverrides = {
    app: APP_NAME,
    ensureFresh: ensureFresh,
    get: get,
    resolve: resolve,
    getRevision: getRevision,
    setOverridesForTest: setOverridesForTest,
    clearCache: clearCache,
  };
})(typeof window !== 'undefined' ? window : globalThis);
