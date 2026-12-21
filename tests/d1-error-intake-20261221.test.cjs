'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const esm = (rel) => import(`data:text/javascript;base64,${Buffer.from(read(rel)).toString('base64')}`);

test('runtime-support polyfills Array.prototype.flat and flatMap for legacy browsers', () => {
  const src = read('assets/js/runtime-support.js');
  const win = {
    document: { documentElement: { lang: 'en' }, readyState: 'complete', body: null, addEventListener() {} },
    navigator: {},
    Promise,
    Object,
    Symbol,
    Array,
    String,
    RegExp,
    Number,
    Math,
    TypeError,
    Error,
    fetch: async () => ({}),
  };
  win.window = win;
  win.self = win;
  win.globalThis = win;

  const origFlat = Array.prototype.flat;
  const origFlatMap = Array.prototype.flatMap;
  try {
    delete Array.prototype.flat;
    delete Array.prototype.flatMap;
    vm.runInNewContext(src, win);
    assert.equal(typeof Array.prototype.flat, 'function');
    assert.equal(typeof Array.prototype.flatMap, 'function');
    assert.equal(JSON.stringify([1, [2, [3]]].flat()), JSON.stringify([1, 2, [3]]));
    assert.equal(JSON.stringify([1, [2, [3]]].flat(2)), JSON.stringify([1, 2, 3]));
    assert.equal(JSON.stringify(['a', 'b'].flatMap((x) => (x === 'a' ? [1, 2] : []))), JSON.stringify([1, 2]));
  } finally {
    if (origFlat) Object.defineProperty(Array.prototype, 'flat', { value: origFlat, writable: true, configurable: true });
    if (origFlatMap) Object.defineProperty(Array.prototype, 'flatMap', { value: origFlatMap, writable: true, configurable: true });
  }
});

test('prompts.js and gallery-outings.js contain no untranspiled nullish coalescing operators', () => {
  for (const rel of ['assets/js/prompts.js', 'assets/js/gallery-outings.js']) {
    const lines = read(rel).split(/\r?\n/);
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
      assert.equal(/(?<!['"`])\?\?(?!['"`])/.test(line), false, `${rel}:${idx + 1} has raw ?? operator: ${trimmed}`);
    });
  }
});

test('error-classifier marks Expired userscript document and SCRAMJET internals as external', () => {
  const classifier = require(path.join(ROOT, 'assets/js/error-classifier.js'));
  assert.equal(
    classifier.classify('Error', '[app:Error] Error: Expired userscript document', 'global code@https://cupid.archerlab.dev/index-zh:1:123', 'https://cupid.archerlab.dev/index-zh'),
    'external'
  );
  assert.equal(
    classifier.classify('TypeError', "[app:TypeError] ERROR FROM SCRAMJET INTERNALS Cannot read properties of undefined (reading 'url')", 'at Object.apply (https://proxy.example/scram2/scramjet.js:18:31755)', 'https://proxy.example/scram2/scramjet.js:18:31755'),
    'external'
  );
});

test('hidden-images does not share an inflight Promise across concurrent cold calls', async () => {
  const hiddenLib = await esm('functions/_lib/hidden-images.js');
  hiddenLib.resetHiddenImagesMemo();
  let calls = 0;
  const sha = '0123456789abcdef';
  const fetchImpl = async () => {
    calls += 1;
    if (calls === 1) throw new Error('simulated aborted request 1');
    return new Response(JSON.stringify({ ok: true, revision: 'r2', sha16: [sha] }), { status: 200 });
  };
  const [, second] = await Promise.all([
    hiddenLib.getHiddenImages({ fetchImpl, now: 100000, edgeCache: null }),
    hiddenLib.getHiddenImages({ fetchImpl, now: 100000, edgeCache: null }),
  ]);
  assert.equal(calls, 2);
  assert.equal(second.shas.has(sha), true);
  hiddenLib.resetHiddenImagesMemo();
});

test('modules/index.js deduplicates concurrent initGame and initGameFromSave calls', async () => {
  const src = read('assets/js/modules/index.js');
  let constructs = 0;
  let starts = 0;
  let continues = 0;
  const win = {
    addEventListener() {},
    preventAutoStart: true,
    _i18nReady: Promise.resolve(),
    StateManager: function () {},
    SaveManager: function () {},
    GalleryManager: function () {},
    KoreanProcessor: function () {},
    UIManager: function () {},
    DialogueSystem: function () {},
    FreeTalkSystem: function () {},
    SceneRenderer: function () {},
    GameEngine: function () {
      constructs += 1;
      this.startNewGame = async () => { starts += 1; await new Promise((r) => setTimeout(r, 15)); };
      this.continueGame = async () => { continues += 1; await new Promise((r) => setTimeout(r, 15)); };
    },
  };
  vm.runInNewContext(src, {
    window: win,
    document: { readyState: 'complete' },
    console: { log() {}, warn() {}, error() {} },
    GameEngine: win.GameEngine,
    SaveManager: win.SaveManager,
    Promise,
    setTimeout,
  });
  await Promise.all([win.initGame(), win.initGame(), win.initGameFromSave()]);
  assert.equal(constructs, 1);
  assert.equal(starts, 1);
  assert.equal(continues, 0);
});

test('game-loader verifies CHAR_NAME_MAP after onload and retries truncated script downloads', () => {
  const src = read('assets/js/loaders/game-loader.js');
  assert.match(src, /'CHAR_NAME_MAP'/);
  assert.match(src, /'GalleryData'/);
  assert.match(src, /'modules\/config\.js':\s*'CHAR_NAME_MAP'/);
  assert.match(src, /rejectLoad\('missing-global:' \+ expectedGlobal\)/);
});

test('ai-browser-proof sha256 fallback matches native SHA-256 when crypto.subtle is absent', async () => {
  const src = read('assets/js/ai-browser-proof.js');
  const start = src.indexOf('function utf8Bytes(text)');
  const end = src.indexOf('function load()', start);
  assert.ok(start >= 0 && end > start);
  const sandbox = {
    crypto: {},
    TextEncoder,
    Uint8Array,
    DataView,
    Array,
    Math,
    unescape,
    encodeURIComponent,
  };
  vm.runInNewContext(src.slice(start, end) + '\n;this.__digest = digest;', sandbox);
  assert.equal(
    await sandbox.__digest('character', '{"ok":true}'),
    createHash('sha256').update('character\n{"ok":true}', 'utf8').digest('hex')
  );
});
