'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('error-classifier and error-reporter treat Via Browser injected blocker CSS as external/ignored', () => {
  const classifier = require(path.join(ROOT, 'assets/js/error-classifier.js'));
  assert.equal(
    classifier.classify('ResourceError', '[network:ResourceError] Failed to load resource: LINK', '', 'https://cupid.archerlab.dev/via_inject_blocker.css?retry=123-2'),
    'external'
  );
  assert.equal(
    classifier.classify('ResourceError', '[network:ResourceError] Failed to load resource: LINK', '', 'https://cupid.archerlab.dev/assets/css/style.css?v=1'),
    'network'
  );

  const listeners = new Map();
  const reports = [];
  const win = {
    location: { href: 'https://cupid.archerlab.dev/index-zh', origin: 'https://cupid.archerlab.dev', pathname: '/index-zh' },
    innerWidth: 361,
    innerHeight: 624,
    crypto: { randomUUID: () => 'evt-1' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {} },
    console: { error() {}, warn() {}, log() {} },
    addEventListener: (t, fn) => listeners.set(t, fn),
    setTimeout: () => 0,
    fetch: async (_url, opts) => { reports.push(JSON.parse(opts.body)); return { ok: true, text: async () => '' }; },
  };
  vm.runInNewContext(read('assets/js/error-reporter.js'), {
    window: win,
    document: { documentElement: { lang: 'zh' }, visibilityState: 'visible', referrer: '', addEventListener() {} },
    navigator: { userAgent: 'Chrome/150', onLine: true, sendBeacon: () => false },
    URL, Date, Math, JSON, String, Error, WeakSet, Array, Promise,
  });
  listeners.get('error')({ target: { tagName: 'LINK', rel: 'stylesheet', id: '', href: 'https://cupid.archerlab.dev/via_inject_blocker.css?retry=1', getAttribute: () => null, setAttribute() {} } });
  listeners.get('error')({ target: { tagName: 'LINK', rel: 'stylesheet', id: 'via_inject_css_blocker', href: 'https://cupid.archerlab.dev/custom.css', getAttribute: () => null, setAttribute() {} } });
  assert.equal(reports.length, 0);
});

test('sound.js treats service-worker 503 Offline responses as NetworkError without reporting SoundLoadError', async () => {
  const makeSound = (fetchImpl) => {
    const reported = [];
    const ctx = {
      window: { addEventListener() {} },
      document: { addEventListener() {}, visibilityState: 'visible' },
      navigator: { onLine: true },
      localStorage: { getItem: () => null, setItem() {} },
      console: { log() {}, warn() {}, error() {} },
      fetch: fetchImpl,
      setTimeout: (fn) => { fn(); return 0; },
      clearTimeout() {},
      Promise, Error, String, Number, Math,
    };
    vm.runInNewContext(read('assets/js/sound.js'), ctx, { filename: 'sound.js' });
    const sound = ctx.window.soundManager;
    sound._ensureAudioContext = () => ({ decodeAudioData: async () => ({ duration: 1 }) });
    sound._reportSoundLoadError = (err) => reported.push(err);
    sound.currentBgmPath = 'assets/audio/bgm/main.mp3';
    sound._bgmRecoveryAttempts = 3;
    return { sound, reported };
  };

  // SW X-Cupid-Offline header
  const h1 = makeSound(async () => ({
    ok: false,
    status: 503,
    headers: { get: (k) => (String(k).toLowerCase() === 'x-cupid-offline' ? '1' : '') },
    text: async () => 'Offline',
  }));
  assert.equal(await h1.sound._loadBuffer('assets/audio/bgm/main.mp3', true), null);
  assert.equal(h1.reported.length, 0);

  // SW plain Offline body without header (older SW)
  const h2 = makeSound(async () => ({
    ok: false,
    status: 503,
    headers: { get: () => '' },
    text: async () => 'Offline',
  }));
  assert.equal(await h2.sound._loadBuffer('assets/audio/bgm/main.mp3', true), null);
  assert.equal(h2.reported.length, 0);

  // Genuine origin 503 still reports SoundLoadError
  const h3 = makeSound(async () => ({
    ok: false,
    status: 503,
    headers: { get: () => '' },
    text: async () => 'Service Unavailable',
  }));
  assert.equal(await h3.sound._loadBuffer('assets/audio/bgm/main.mp3', true), null);
  assert.equal(h3.reported.length, 1);
  assert.equal(h3.reported[0].message, 'HTTP 503');
});

test('error-reporter preserves retry attempts while document is hidden and flushes when visible', async () => {
  const docListeners = new Map();
  const storage = new Map();
  const delivered = [];
  let failFetch = true;
  const document = {
    documentElement: { lang: 'ko' },
    visibilityState: 'hidden',
    referrer: '',
    addEventListener: (t, fn) => docListeners.set(t, fn),
  };
  const win = {
    location: { href: 'https://cupid.archerlab.dev/', origin: 'https://cupid.archerlab.dev', pathname: '/' },
    innerWidth: 1000,
    innerHeight: 700,
    crypto: { randomUUID: () => 'evt-hidden' },
    localStorage: {
      getItem: (k) => storage.get(k) || null,
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
    sessionStorage: { getItem: () => null, setItem() {} },
    console: { error() {}, warn() {}, log() {} },
    addEventListener() {},
    setTimeout: () => 0,
    clearTimeout() {},
    fetch: async (_url, opts) => {
      if (failFetch) throw new TypeError('Failed to fetch');
      delivered.push(JSON.parse(opts.body));
      return { ok: true, text: async () => '' };
    },
  };
  vm.runInNewContext(read('assets/js/error-reporter.js'), {
    window: win, document,
    navigator: { userAgent: 'Chrome/148', onLine: true, sendBeacon: () => false },
    URL, Date, Math, JSON, String, Error, WeakSet, Array, Promise,
  });
  for (let i = 0; i < 8; i++) {
    win.__cupidLogRuntimeError('SoundLoadError', 'HTTP 503', '', 'bgm.mp3');
    for (let m = 0; m < 10; m++) await Promise.resolve();
  }
  const queuedWhileHidden = JSON.parse(storage.get('cupid-error-queue-v2') || '[]');
  assert.equal(queuedWhileHidden.some((q) => q.payload.errorType === 'error_report_queue_dropped'), false);
  assert.equal(queuedWhileHidden[0].attempts, 0);

  failFetch = false;
  document.visibilityState = 'visible';
  docListeners.get('visibilitychange')();
  for (let m = 0; m < 40; m++) await Promise.resolve();
  assert.ok(delivered.length >= 1);
  assert.equal(delivered[0].errorType, 'SoundLoadError');
});
