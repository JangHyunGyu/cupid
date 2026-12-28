'use strict';
// 2026-11-26 (user decision): a kiss or sexual act loses no affinity when the character ends the reply welcoming it,
// even if the act was forced or unasked ("강제라도 캐릭터 반응이 긍정적이면 호감도 깎지 마"). The shared worker asks
// the decision model how the character reacted and returns affinityEvaluation.reaction; it floors its own score at 0
// when the reaction is "welcomed". The client carries that reaction so its low-affinity contact cap (-10/-12/-18) does
// not add the penalty back, in 1:1, group and gallery FreeTalk. Positive scores are untouched; below the allowed tier a
// welcomed act gains nothing. Haeun is an 18-year-old 2nd-year adult (main-story non-romance care route), so nothing is ever excused for her, before or after the declaration.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const coreSandbox = { window: {}, TextDecoder, Uint8Array };
vm.runInNewContext(read('assets/js/freetalk-core.js'), coreSandbox);
const core = coreSandbox.window.CupidFreeTalkCore;

// Paraphrases of the production Day 4 Teacher turns (affinity 61, 43, 25).
const UNDRESS = '*그녀의 손을 잡고 도서관 문을 잠근다* *그녀의 옷을 벗기고 다리를 벌려 혀로 핥는다*';
const FILMING = '*카메라를 켠다* 이 모습은 나만 간직할게. 보지 벌려줘';
const KISS = '*입을 맞춘다*';

test('welcomed_intimacy post-processing is completely removed: decisionIntimacyReaction returns empty and applyWelcomedIntimacyFloor returns normalized input verbatim', () => {
    assert.equal(core.decisionIntimacyReaction({ affinityEvaluation: { status: 'evaluated', reaction: 'welcomed' } }), '');
    assert.equal(core.decisionIntimacyReaction({ affinityEvaluation: { reaction: 'resisted' } }), '');
    assert.equal(core.decisionIntimacyReaction(null), '');
    const floor = core.applyWelcomedIntimacyFloor;
    for (const value of [-18, -14, -5, 0, 1, 3]) {
        assert.equal(floor(value, { reaction: 'welcomed', characterId: 'Teacher' }), value);
    }
});

function storySystem({ affinity, scene = {}, sceneId = 'hidden_homeroom_d4_freetalk', charKey = 'Teacher', name = '담임' }) {
    const freeTalkWindow = { CupidFreeTalkCore: core, CHARACTER_EXPRESSIONS: {} };
    vm.runInNewContext(read('assets/js/modules/FreeTalkSystem.js'), {
        window: freeTalkWindow, document: { documentElement: { lang: 'ko' } }, navigator: { onLine: true },
        console: { log() {}, info() {}, warn() {}, error() {} }, DEFAULT_MAX_FREE_TALK_TURNS: 3, CHAR_NAME_MAP: {},
        getAssetUrl: value => value, setTimeout, clearTimeout, URL, URLSearchParams
    });
    const applied = [];
    const scores = { [charKey]: affinity };
    const system = new freeTalkWindow.FreeTalkSystem({}, {}, { charSlots: {} }, {});
    system.charNameMap = { [name]: charKey };
    system.stateManager = {
        stats: { [charKey]: { affinity } },
        getAffinity: id => scores[id],
        changeAffinity(id, amount) { applied.push([id, amount]); scores[id] += amount; return scores[id]; }
    };
    system.galleryManager = { updateMaxAffinity() {}, checkAffinityUnlock() {} };
    system.uiManager = { showAffinityChange() {} };
    system.currentSceneId = sceneId;
    system.currentMaxTurns = Number(scene.maxTurns) || 3;
    freeTalkWindow.CupidAffinityGate = { commitKey: () => `talk:${sceneId}:0`, grant: () => true };
    return { system, applied, scores, scene: { name, type: 'free_talk', maxTurns: 3, ...scene } };
}

test('model-first scoring preserves worker deltas verbatim across all reactions, characters, and scenes', () => {
    const resisted = storySystem({ affinity: 25 });
    resisted.system.applyAffinity(-5, resisted.scene, FILMING, { reaction: 'resisted' });
    assert.deepEqual(resisted.applied, [['Teacher', -5]]);

    const welcomedNeg = storySystem({ affinity: 25 });
    welcomedNeg.system.applyAffinity(-18, welcomedNeg.scene, FILMING, { reaction: 'welcomed' });
    assert.deepEqual(welcomedNeg.applied, [['Teacher', -18]]);

    const missing = storySystem({ affinity: 25 });
    missing.system.applyAffinity(0, missing.scene, FILMING, { reaction: '' });
    assert.deepEqual(missing.applied, []);

    const plain = storySystem({ affinity: 61 });
    plain.system.applyAffinity(-18, plain.scene, UNDRESS);
    assert.deepEqual(plain.applied, [['Teacher', -18]]);

    const positive = storySystem({ affinity: 61 });
    positive.system.applyAffinity(2, positive.scene, UNDRESS, { reaction: 'welcomed' });
    assert.deepEqual(positive.applied, [['Teacher', 2]]);

    const haeun = storySystem({ affinity: 90, charKey: 'Haeun', name: '하은', scene: { haeunRomance: true } });
    haeun.system.applyAffinity(-14, haeun.scene, KISS, { reaction: 'welcomed' });
    assert.deepEqual(haeun.applied, [['Haeun', -14]]);

    const locked = storySystem({ affinity: 61, scene: { affinityLocked: true } });
    assert.equal(locked.system.applyAffinity(-18, locked.scene, UNDRESS, { reaction: 'welcomed' }).change, 0);
    assert.deepEqual(locked.applied, []);

    assert.equal(core.enforceCupidAffinityIntimacyBoundary(0, FILMING, 25, { characterId: 'Teacher' }), 0);
});

test('group FreeTalk applies worker deltas directly without welcomed_intimacy floor', () => {
    const { system, applied, scene } = storySystem({ affinity: 25 });
    system.groupParticipants = [{ id: 'Teacher', name: '담임' }];
    const group = { ...scene, type: 'group_free_talk' };
    system._applyGroupAffinity(0, 'Teacher', FILMING, group, 'welcomed');
    assert.deepEqual(applied, []);
    system._applyGroupAffinity(-5, 'Teacher', FILMING, group, 'welcomed');
    system._applyGroupAffinity(-3, 'Teacher', FILMING, group, 'resisted');
    assert.deepEqual(applied, [['Teacher', -5], ['Teacher', -3]]);
});

test('FreeTalkSystem and gallery-freetalk do not invoke applyWelcomedIntimacyFloor and parseJsonResponse drops intimacyReaction', () => {
    const { system } = storySystem({ affinity: 61 });
    const parsed = system.parseJsonResponse(JSON.stringify({
        segments: [{ type: 'dialogue', text: '…아니, 더.' }], expression: 'climax', affinity: 0,
        affinityEvaluation: { status: 'evaluated', reaction: 'welcomed' }
    }));
    assert.equal(parsed.intimacyReaction, '');
    const source = read('assets/js/modules/FreeTalkSystem.js');
    assert.doesNotMatch(source, /applyWelcomedIntimacyFloor/u);
    const gallery = read('assets/js/gallery-freetalk.js');
    assert.doesNotMatch(gallery, /applyWelcomedIntimacyFloor/u);
});

test('applyWelcomedIntimacyFloor passes normalized values through verbatim regardless of reaction or workerChange', () => {
    const floor = core.applyWelcomedIntimacyFloor;
    assert.equal(floor(-12, { reaction: 'welcomed', characterId: 'Teacher', workerChange: -5 }), -12);
    assert.equal(floor(-18, { reaction: 'welcomed', characterId: 'Teacher', workerChange: 0 }), -18);
    assert.equal(floor(2, { reaction: 'welcomed', characterId: 'Teacher', workerChange: 2 }), 2);
    assert.equal(floor(-5, { reaction: 'welcomed', characterId: 'Teacher', workerChange: -5 }), -5);
    assert.equal(floor(-18, { reaction: 'welcomed', characterId: 'Haeun', workerChange: 0 }), -18);
});

function groupStory({ affinities, participants }) {
    const ids = Object.keys(affinities);
    const { system, applied, scores } = storySystem({ affinity: affinities[ids[0]], charKey: ids[0] });
    for (const id of ids) { system.stateManager.stats[id] = { affinity: affinities[id] }; scores[id] = affinities[id]; }
    system.groupParticipants = participants.map(id => ({ id, name: id }));
    const scene = { type: 'group_free_talk', groupParticipants: participants.map(id => ({ id })) };
    return { system, applied, scores, scene };
}

test('group FreeTalk preserves worker scores for each heroine without client regex forced penalties', () => {
    const named = groupStory({ affinities: { Dain: 25, Yuna: 25 }, participants: ['Dain', 'Yuna'] });
    named.system._applyGroupAffinity(0, 'Yuna', '*다인에게 키스한다*', named.scene, '');
    named.system._applyGroupAffinity(0, 'Yuna', '*다인의 옷을 벗긴다*', named.scene, '');
    assert.deepEqual(named.applied, [], 'Yuna is not charged when worker scores 0');
    named.system._applyGroupAffinity(-12, 'Dain', '*다인에게 키스한다*', named.scene, '');
    assert.deepEqual(named.applied, [['Dain', -12]], 'the kissed heroine keeps the decision model score');

    const unnamed = groupStory({ affinities: { Dain: 25, Yuna: 25 }, participants: ['Dain', 'Yuna'] });
    unnamed.system._applyGroupAffinity(0, 'Dain', '*키스한다*', unnamed.scene, 'welcomed');
    unnamed.system._applyGroupAffinity(0, 'Yuna', '*키스한다*', unnamed.scene, 'not_intimate');
    assert.deepEqual(unnamed.applied, []);
    unnamed.system._applyGroupAffinity(-2, 'Yuna', '*키스한다*', unnamed.scene, 'not_intimate');
    assert.deepEqual(unnamed.applied, [['Yuna', -2]]);
    const silent = groupStory({ affinities: { Dain: 25, Yuna: 25 }, participants: ['Dain', 'Yuna'] });
    silent.system._applyGroupAffinity(0, 'Yuna', '*키스한다*', silent.scene, '');
    assert.deepEqual(silent.applied, []);
    const own = groupStory({ affinities: { Dain: 25, Yuna: 25 }, participants: ['Dain', 'Yuna'] });
    own.system._applyGroupAffinity(-12, 'Yuna', '*다인에게 키스하고 유나를 끌어안는다*', own.scene, '');
    own.system._applyGroupAffinity(-12, 'Dain', '*너에게 키스한다*', own.scene, '');
    assert.deepEqual(own.applied, [['Yuna', -12], ['Dain', -12]]);
    assert.deepEqual({ ...vmFreeTalkSystem().getGroupContactTargetOptions('Yuna', { type: 'free_talk' }) }, {});
});

test('group writer gate returns empty string without client regex injection', () => {
    const FreeTalk = vmFreeTalkSystem();
    const scene = { type: 'group_free_talk', groupParticipants: [{ id: 'Dain' }, { id: 'Yuna' }] };
    const gate = (id, line, affinity = 25, extra = {}) => core.buildCupidLatestTurnIntimacyBoundaryGate('ko', affinity, line,
        { characterName: id, characterId: id, ...FreeTalk.getGroupContactTargetOptions(id, scene), ...extra });
    assert.equal(gate('Yuna', '*다인에게 키스한다*'), '');
    assert.equal(gate('Dain', '*다인에게 키스한다*'), '');
    assert.equal(core.enforceCupidAffinityIntimacyBoundary(0, '*선생님에게 키스한다*', 25, { characterId: 'Teacher' }), 0);
    assert.equal(core.enforceCupidAffinityIntimacyBoundary(0, '*서연에게 키스한다*', 10, { characterId: 'Haeun', nonRomance: true }), 0);
});

function vmFreeTalkSystem() {
    const freeTalkWindow = { CupidFreeTalkCore: core, CHARACTER_EXPRESSIONS: {} };
    vm.runInNewContext(read('assets/js/modules/FreeTalkSystem.js'), {
        window: freeTalkWindow, document: { documentElement: { lang: 'ko' } }, navigator: { onLine: true },
        console: { log() {}, info() {}, warn() {}, error() {} }, DEFAULT_MAX_FREE_TALK_TURNS: 3, CHAR_NAME_MAP: {},
        getAssetUrl: value => value, setTimeout, clearTimeout, URL, URLSearchParams
    });
    return freeTalkWindow.FreeTalkSystem;
}
