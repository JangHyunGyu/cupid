const fixture = require('./affinity-fixture.cjs');
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function runtime() {
    const window = { GAME_LANG: 'ko' };
    const context = vm.createContext({
        window, console: { log() {}, warn() {}, error() {} },
        document: { documentElement: { lang: 'ko' } },
        DEFAULT_MAX_FREE_TALK_TURNS: 3, CHAR_NAME_MAP: {},
        setTimeout, clearTimeout, URL, TextDecoder, Uint8Array
    });
    for (const file of ['freetalk-core.js', 'modules/StateManager.js', 'modules/FreeTalkSystem.js']) {
        vm.runInContext(read(`assets/js/${file}`), context);
    }
    const state = new window.StateManager();
    const talk = new window.FreeTalkSystem(state, {}, {}, {});
    return { window, state, talk, context };
}

test('committed dialogue progress survives save import while a pending turn does not', () => {
    const { window, state, talk } = runtime();
    talk.currentSceneId = 'night2_yuna_freetalk';
    talk.currentMaxTurns = 3;
    talk.freeTalkTurns = 1;
    talk._commitFreeTalkCheckpoint({ content: '세 번째 곡은 어땠어?', speakerId: 'Yuna' });
    talk.freeTalkTurns += 1; // A request has started but has not produced a valid response.
    const loaded = new window.StateManager();
    loaded.importState(JSON.parse(JSON.stringify(state.exportState())));
    assert.equal(loaded.freeTalkCheckpoint.turns, 1);
    assert.equal(loaded.freeTalkCheckpoint.lastReply.content, '세 번째 곡은 어땠어?');
    loaded.freeTalkCheckpoint.lastReply.content = 'changed';
    assert.equal(state.freeTalkCheckpoint.lastReply.content, '세 번째 곡은 어땠어?');
    loaded.resetForNewGame();
    assert.equal(loaded.freeTalkCheckpoint, null);
});

test('last-turn completion is saved together with the response and cannot grant another turn', () => {
    const { state, talk } = runtime();
    talk.currentSceneId = 'after3_seo_freetalk';
    talk.currentMaxTurns = 3;
    talk.freeTalkTurns = 3;
    talk._commitFreeTalkCheckpoint({ content: '내일 봐.' });
    const save = JSON.parse(JSON.stringify(state.exportState()));
    assert.equal(save.flags.messaged_after3_seo_freetalk, true);
    assert.equal(save.freeTalkCheckpoint.completed, true);
    assert.equal(save.freeTalkCheckpoint.turns, 3);
});

test('legacy individual saves recover only replies after this scene’s opening', () => {
    const { talk } = runtime();
    const history = [
        { role: 'assistant', content: 'Earlier scene' },
        { role: 'user', content: 'Earlier question' },
        { role: 'assistant', content: 'Opening' },
        { role: 'user', content: 'Current question' },
        { role: 'assistant', content: 'Current reply' }
    ];
    const checkpoint = talk._getFreeTalkCheckpoint({ text: 'Opening', maxTurns: 3 }, 'scene', history);
    assert.equal(checkpoint.turns, 1);
    assert.equal(checkpoint.lastReply.content, 'Current reply');
    assert.equal(talk._getFreeTalkCheckpoint({ text: 'Unseen opening' }, 'other', history), null);
});

test('legacy group save preserves its original speakers even after affinity ranks change', () => {
    const { state, talk } = runtime();
    state.addGroupConversationMemory({
        sessionId: 'group_scene', turnId: 'one', participants: ['Dain', 'Yuna'],
        userContent: '들어볼게.', assistantMessages: [{ speakerId: 'Yuna', content: '내 말도 들어.' }]
    });
    fixture.seed(state, 'Seoyeon', 99);
    const restored = talk._getFreeTalkCheckpoint({ type: 'group_free_talk', maxTurns: 3 }, 'group_scene');
    assert.deepEqual(Array.from(restored.participants, p => [p.id, p.side]), [['Dain', 'left'], ['Yuna', 'right']]);
    assert.equal(restored.turns, 1);
    assert.equal(restored.lastReply.content, '내 말도 들어.');
});

test('interrupting a group between speakers commits no partial affinity or gallery reward', async () => {
    const { talk } = runtime();
    const rewards = [];
    talk._assertRequestContext = () => {};
    talk._setGroupActiveSpeaker = () => {};
    talk._applyGroupExpression = () => {};
    talk._applyGroupAffinity = (...args) => { rewards.push(args); return { positiveUsed: 1 }; };
    talk.galleryManager = { incrementFreeTalkCount: id => rewards.push(id) };
    talk.uiManager = { updateNameTag() {}, showNextIndicator() {} };
    talk.dialogueSystem = { async typeText() {}, getChatRenderReceipt() { return {}; } };
    talk._waitForGroupMessageAdvance = async () => { throw Error('Scene changed'); };
    const messages = ['Dain', 'Yuna'].map(id => ({ speakerId: id, speakerName: id, text: id, affinity: 3 }));
    await assert.rejects(talk._renderGroupConversations(messages, {}, '', 'ko'), /Scene changed/);
    assert.deepEqual(rewards, []);
});

function scenarios() {
    const context = vm.createContext({ console });
    for (const file of fs.readdirSync(path.join(root, 'assets/js/scenario')).filter(file => /^day[1-5]_/.test(file))) {
        vm.runInContext(read(`assets/js/scenario/${file}`), context);
    }
    return Object.assign({}, ...Object.values(context.SCENARIO));
}

test('all authored conversations declare their medium independently of localized wording', () => {
    const all = scenarios();
    for (const [id, scene] of Object.entries(all)) {
        if (!['free_talk', 'group_free_talk'].includes(scene.type)) continue;
        assert.equal(scene.isRemote, /^night2_(dain|seo|yuna)_freetalk$/.test(id), id);
    }
});

test('Day 3 departure paths route to exits without resurrecting the departed character', () => {
    const all = scenarios();
    for (const id of ['after3_seo_end', 'after3_yuna_end', 'after3_dain_departed_end']) {
        assert.equal(all[id].routeBeforeRender, true, id);
        assert.equal(all[id].character, undefined, id);
    }
    for (const id of ['after3_dain_pity_trap_10', 'after3_dain_tell_confirm_3']) {
        assert.equal(all[id].next, 'after3_dain_departed_end');
    }
    assert.equal(all.night3_faithful_check.branches[0].condition, 'seo_trust_deep');
    assert.equal(all.night3_faithful_check.branches[1].condition, 'yuna_trust_deep');
    assert.equal(all.night3_faithful_check.branches[2].condition, 'dain_trust_deep');
});

test('history-dependent night messages have complete alternatives in every language', () => {
    const all = scenarios();
    for (const [id, flag] of [
        ['night2_reply_dain_1', 'chose_dain_after2'],
        ['night2_reply_yuna_1', 'chose_yuna_lunch || chose_yuna_after2'],
        ['night2_reply_yuna_4', 'chose_yuna_after2'],
        ['night2_msg_generic_3', 'chose_yuna_lunch']
    ]) {
        assert.equal(all[id].routeBeforeRender, true);
        assert.equal(all[id].branches[0].condition, flag);
        for (const lang of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
            const copy = JSON.parse(read(`assets/js/i18n/${lang}/day2_4_night.json`));
            assert.ok(copy[`${id}_established`].text.trim(), `${lang}:${id}:established`);
            assert.ok(copy[`${id}_first`].text.trim(), `${lang}:${id}:first`);
            assert.notEqual(copy[`${id}_established`].text, copy[`${id}_first`].text);
        }
    }
});

test('history routers select only established memories and preserve rewards on either path', () => {
    const { window, state, context } = runtime();
    vm.runInContext(read('assets/js/modules/SceneRenderer.js'), context);
    const renderer = new window.SceneRenderer(state, {}, {});
    const all = scenarios();
    for (const [id, flag] of [
        ['night2_reply_dain_1', 'chose_dain_after2'],
        ['night2_reply_yuna_1', 'chose_yuna_lunch'],
        ['night2_reply_yuna_4', 'chose_yuna_after2'],
        ['night2_msg_generic_3', 'chose_yuna_lunch'],
        ['true_yuna_5', 'heard_yuna_third_song'],
        ['true_yuna_6', 'heard_yuna_third_song'],
        ['good_epilogue_1_yuna', 'chose_yuna_lunch']
    ]) {
        state.flags = {};
        state.setFlag(flag, false);
        assert.equal(renderer.resolveNextScene(all[id]), `${id}_first`);
        state.setFlag(flag, true);
        const establishedNext = all[id].branches[0].next;
        if (establishedNext === `${id}_visit`) {
            assert.equal(renderer.resolveNextScene(all[id]), `${id}_visit`);
            fixture.seed(state, 'Dain', 8);
            fixture.seed(state, 'Yuna', 8);
            assert.equal(renderer.resolveNextScene(all[`${id}_visit`]), `${id}_established`);
            fixture.seed(state, 'Dain', -2);
            fixture.seed(state, 'Yuna', -2);
            assert.equal(renderer.resolveNextScene(all[`${id}_visit`]), `${id}_established`);
            fixture.seed(state, 'Dain', -25);
            fixture.seed(state, 'Yuna', -25);
            assert.match(renderer.resolveNextScene(all[`${id}_visit`]), /_react_neg$/);
        } else {
            assert.equal(renderer.resolveNextScene(all[id]), `${id}_established`);
        }
        assert.deepEqual(all[`${id}_first`].stats, all[`${id}_established`].stats, id);
        assert.equal(all[`${id}_first`].next, all[`${id}_established`].next, id);
        assert.equal(all[id].stats, undefined, 'routing itself must not grant the reward twice');
    }
    state.flags = { chose_yuna_after2: true };
    assert.equal(renderer.resolveNextScene(all.night2_reply_yuna_1), 'night2_reply_yuna_1_established');
});

test('trust messages do not follow rejection paths merely because the route event happened', () => {
    const { window, state, context } = runtime();
    vm.runInContext(read('assets/js/modules/SceneRenderer.js'), context);
    const renderer = new window.SceneRenderer(state, {}, {});
    const all = scenarios();
    for (const [character, flag, target] of [
        ['seo', 'seo_trust_deep', 'night3_faithful_msg_seo_1'],
        ['yuna', 'yuna_trust_deep', 'night3_faithful_msg_yuna_1'],
        ['dain', 'dain_trust_deep', 'night3_faithful_msg_dain_1']
    ]) {
        state.flags = { [`${character}_day3`]: true };
        assert.equal(renderer.resolveNextScene(all.night3_faithful_check), 'night3_dream_1');
        state.setFlag(flag);
        assert.equal(renderer.resolveNextScene(all.night3_faithful_check), target);
    }
});

test('adult route counteroffers occur after the check-in promise and return home before messages', () => {
    const all = scenarios();
    for (const role of ['teacher', 'nurse']) {
        assert.equal(all[`day4_${role}_checkin`].next, `day4_adult_${role}_student_rank`);
        for (const student of ['seoyeon', 'yuna', 'dain']) {
            const scene = all[`day4_${role}_${student}_counteroffer`];
            for (const index of [0, 2, 3]) assert.equal(scene.choices[index].next, 'day4_adult_return_home');
        }
    }
    assert.equal(all.day4_adult_return_home.next, 'day4_hidden_msg_branch');
});

test('Minsu recalls a warning only on paths where he actually gave it', () => {
    const { window, state, context } = runtime();
    vm.runInContext(read('assets/js/modules/SceneRenderer.js'), context);
    const renderer = new window.SceneRenderer(state, {}, {});
    const all = scenarios();
    const flags = ['after2_left_alone', 'chose_seoyeon_lunch2', 'chose_seo_after2', 'chose_dain_lunch2', 'chose_dain_after2', 'chose_yuna_lunch2', 'chose_yuna_after2'];
    for (let combination = 0; combination < 128; combination++) {
        state.flags = Object.fromEntries(flags.map((flag, i) => [flag, !!(combination & (1 << i))]));
        const wasWarned = renderer.resolveNextScene(all.minsu_warn_gate) === 'minsu_warn_1';
        assert.equal(renderer.resolveNextScene(all.minsu_d3_4), wasWarned ? 'minsu_d3_4_established' : 'minsu_d3_4_first', String(combination));
    }
});

test('the same invitation flag recalls school supervision or romance according to the actual route', () => {
    const { state, talk, context, window } = runtime();
    vm.runInContext(read('assets/js/prompts.js'), context);
    const names = { seoyeon: 'Seoyeon', yuna: 'Yuna', dain: 'Dain' };
    for (const [id, char] of Object.entries(names)) {
        const flag = `day4_took_${id}_counteroffer`;
        const memory = window.FLAG_MEMORIES.find(m => m.flag === flag);
        for (const lang of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
            state.flags = { [flag]: true };
            const student = talk.getGameContext(char, lang, { includeGroupConversations: false });
            assert.ok(student.includes(memory[lang]), `${lang}/${id}/student`);
            for (const role of ['teacher', 'nurse']) {
                state.flags = { [flag]: true, [`day4_counteroffer_target_${role}`]: true };
                const staff = talk.getGameContext(char, lang, { includeGroupConversations: false });
                assert.ok(staff.includes(memory.variants[0][lang]), `${lang}/${id}/${role}`);
                assert.ok(!staff.includes(memory[lang]), 'school support must not become a romantic betrayal');
            }
        }
    }
});


test('editing removes repeated beats without losing legacy save destinations or rewards', () => {
    const all = scenarios();
    const expectedRoutes = {
        "lunch_seo_after_7": {
            "next": "lunch_seo_freetalk"
        },
        "after_kakao_5": {
            "next": "after_kakao_end"
        },
        "after_nurse_enter_11_j": {
            "next": "after_nurse_enter_11_k"
        },
        "hidden_homeroom_d2_8_f": {
            "next": "hidden_homeroom_d2_9"
        },
        "lunch2_seo_c2_3": {
            "next": "lunch2_seo_end_c2"
        },
        "after2_seo_sunset_joke_b": {
            "next": "after2_seo_sunset_react"
        },
        "after2_seo_sunset_react_b": {
            "next": "after2_seo_9"
        },
        "night2_msg_1": {
            "branches": [
                {
                    "condition": "chose_dain_after2",
                    "next": "night2_msg_dain_specific"
                },
                {
                    "condition": "chose_seo_after2",
                    "next": "night2_msg_seo_specific"
                },
                {
                    "condition": "chose_yuna_after2",
                    "next": "night2_msg_yuna_specific"
                },
                {
                    "next": "night2_msg_generic"
                }
            ]
        },
        "night2_end_2_b": {
            "next": "night2_end_3_b"
        },
        "hidden_nurse_d3_3_c": {
            "next": "hidden_nurse_d3_3_d"
        },
        "hidden_nurse_d3_3_d": {
            "next": "hidden_nurse_d3_4"
        },
        "lunch3_expose_5": {
            "next": "lunch3_expose_6"
        },
        "after5_farewell_seo_high_1": {
            "next": "after5_farewell_seo_high_2"
        },
        "lunch2_dain_end_q": {
            "next": "lunch2_dain_end_r"
        },
        "day5_yuna_ending_freetalk_intro": {
            "next": "day5_yuna_ending_freetalk_router"
        },
        "day5_dain_ending_freetalk_intro": {
            "next": "day5_dain_ending_freetalk_router"
        },
        "hidden_nurse_d5_2_b": {
            "next": "hidden_nurse_d5_2_c"
        },
        "hidden_nurse_d5_2_c": {
            "next": "hidden_nurse_d5_3"
        },
        "hidden_nurse_d5_3_d": {
            "next": "hidden_nurse_d5_3_e"
        },
        "hidden_nurse_d5_3_e": {
            "next": "hidden_nurse_d5_3_f"
        },
        "hidden_nurse_d5_3_g": {
            "next": "hidden_nurse_d5_3_h"
        },
        "hidden_nurse_d5_3_h": {
            "next": "hidden_nurse_d5_3_i"
        },
        "hidden_nurse_d5_3_i": {
            "next": "hidden_nurse_d5_4"
        }
    };
    for (const [id, route] of Object.entries(expectedRoutes)) {
        assert.deepEqual(JSON.parse(JSON.stringify(all[id])), { ...route, routeBeforeRender: true }, id);
    }
    for (const lang of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        const copy = {};
        const dir = path.join(root, 'assets/js/i18n', lang);
        for (const file of fs.readdirSync(dir).filter(f => /^day[1-5]_/.test(f))) {
            Object.assign(copy, JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')));
        }
        for (const id of Object.keys(expectedRoutes)) assert.deepEqual(copy[id], {}, lang + ':' + id);
    }
});

test('night-two branch routing still delivers music only when Yuna actually played it', () => {
    const { window, state, context } = runtime();
    vm.runInContext(read('assets/js/modules/SceneRenderer.js'), context);
    const renderer = new window.SceneRenderer(state, {}, {});
    const scene = scenarios().night2_msg_1;
    assert.equal(scene.routeBeforeRender, true);
    state.flags = {};
    assert.equal(renderer.resolveNextScene(scene), 'night2_msg_generic');
    for (const [flag, target] of [
        ['chose_dain_after2', 'night2_msg_dain_specific'],
        ['chose_seo_after2', 'night2_msg_seo_specific'],
        ['chose_yuna_after2', 'night2_msg_yuna_specific']
    ]) {
        state.flags = { [flag]: true };
        assert.equal(renderer.resolveNextScene(scene), target);
    }
});

test('first-week continuity preserves unsent apologies, injury limits and spoken confessions', () => {
    const ko = {};
    for (const file of fs.readdirSync(path.join(root, 'assets/js/i18n/ko')).filter(f => /^day[1-5]_/.test(f))) {
        Object.assign(ko, JSON.parse(read('assets/js/i18n/ko/' + file)));
    }
    assert.match(ko.night3_nightmare_end.text, /아직 보내지(?:는)? 않았다/);
    assert.match(ko.day4_caught_fallout_1.text, /입력창에 남아/);
    assert.doesNotMatch(ko.day4_caught_fallout_1.text, /읽음/);
    assert.doesNotMatch(ko.day4_harem_fallout_3.text, /컵/);
    assert.match(ko.wall_dain_21.text, /걷는 것도 아팠/);
    assert.doesNotMatch(ko.wall_dain_21.text, /뛰어다니/);
    for (const id of ['wall_seo_glimpse_2', 'wall_yuna_dain_tempt_2']) {
        assert.doesNotMatch(ko[id].text, /열 번|토스/);
    }
    assert.match(ko.true_dain_6.text, /재활은 계속/);
    assert.match(ko.after5_confess_react_yuna_low.text, /들었어/);
    assert.doesNotMatch(ko.after5_confess_react_yuna_low.text, /읽었어/);
    assert.match(ko.morning5_caught_dain_honest.text, /기다린다고/);
    assert.match(ko.day4_night_regret_msg_dain.text, /기다리고 있어/);
    for (const id of ['morning5_mood_high', 'morning5_mood_mid', 'morning5_mood_low', 'tour_yuna_freetalk', 'tour_dain_freetalk']) {
        assert.doesNotMatch(ko[id].text, /마지막/);
    }
});

test('persistent event memories stay dated and remember the completed public workshop', () => {
    const context = { window: {} };
    vm.runInNewContext(read('assets/js/prompts.js'), context);
    const get = flag => context.window.FLAG_MEMORIES.find(entry => entry.flag === flag);
    for (const flag of ['datedDainDay1', 'helpedSeoyeon', 'day2_ate_lunch_seoyeon', 'visitedWarehouseAtLunch', 'day2_dain_bet']) {
        assert.doesNotMatch(get(flag).ko, /오늘|어제/, flag);
        assert.doesNotMatch(get(flag).en, /today|yesterday/i, flag);
    }
    for (const lang of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        assert.ok(get('homeroom_day4')[lang]?.trim());
        assert.ok(get('nurse_day3')[lang]?.trim());
    }
    assert.match(get('homeroom_day4').ko, /다른 부원들도 참석/);
    assert.doesNotMatch(get('homeroom_day4').ko, /합평에 낼/);
    assert.doesNotMatch(get('nurse_day3').ko, /예약한/);
});

test('day-4 manuscript miss shows the closed gate instead of the teacher refusal', () => {
    const all = scenarios();
    const miss = all.morning4_manuscript_check.branches.find(branch => !branch.condition);
    assert.equal(miss.next, 'hidden_homeroom_d4_missed');
    assert.equal(all.hidden_homeroom_d4_missed.background, 'assets/images/background/street.png');
    assert.equal(all.hidden_homeroom_d4_missed.character, null);
    assert.equal(all.hidden_homeroom_d4_missed.next, 'hidden_nurse_d4_check');
    assert.equal(all.hidden_homeroom_d4_missed.routeBeforeRender, undefined);
    assert.equal(all.hidden_homeroom_d4_1.affinityGuard.fallback, 'hidden_homeroom_d4_skip');
    assert.equal(all.hidden_homeroom_d4_skip.routeBeforeRender, true);
    assert.equal(all.hidden_homeroom_d4_skip.affinityChar, 'Teacher');
    for (const lang of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        const copy = JSON.parse(read(`assets/js/i18n/${lang}/day4_1_morning.json`));
        assert.equal(copy.hidden_homeroom_d4_missed.name, '{name}');
        assert.match(copy.hidden_homeroom_d4_missed.text, /\S/);
        assert.equal(copy.hidden_homeroom_d4_skip, undefined);
    }
});

test('counteroffer bitter router keeps ending_bittersweet before the ending freetalk choice', async () => {
    const context = vm.createContext({
        window: {},
        console: { log() {}, warn() {}, error() {} },
        setTimeout,
        clearTimeout
    });
    vm.runInContext(read('assets/js/modules/SceneRenderer.js'), context);
    vm.runInContext(read('assets/js/modules/GameEngine.js'), context);
    const flags = {};
    const scenes = {
        ending_counteroffer_bitter: {
            routeBeforeRender: true,
            setFlags: ['ending_bittersweet'],
            next: 'co_bitter_seo_1'
        },
        co_bitter_seo_1: { background: 'park.png', next: 'bitter_epilogue_3' },
        day5_seo_ending_freetalk_router: {
            routeBeforeRender: true,
            branches: [
                { condition: 'ending_bittersweet', next: 'day5_seo_ending_freetalk_bittersweet' },
                { condition: 'day5_confessed', next: 'day5_seo_ending_freetalk_late_good' },
                { next: 'day5_seo_ending_freetalk_good' }
            ]
        },
        day5_seo_ending_freetalk_bittersweet: { type: 'free_talk' },
        day5_seo_ending_freetalk_good: { type: 'free_talk' },
        day5_seo_ending_freetalk_late_good: { type: 'free_talk' }
    };
    const engine = Object.assign(Object.create(context.window.GameEngine.prototype), {
        stateManager: {
            getFlag: name => flags[name] || false,
            setFlag: (name, value = true) => { flags[name] = value; }
        },
        sceneRenderer: {
            cgTransition: { cancel() {} },
            currentSceneId: '',
            resolveSceneAlias: id => id,
            resolveAffinityGuard: () => null,
            processSceneFlags(scene) {
                for (const flag of scene.setFlags || []) flags[flag] = true;
            },
            resolveNextScene(scene) {
                const branch = scene.branches?.find(item => !item.condition || flags[item.condition]);
                return branch?.next || scene.next || null;
            }
        },
        dialogueSystem: { resetAdvanceCooldown() {} },
        _getSceneWithLazyContent: async id => scenes[id] || null,
        _resolveNextScene(scene, sceneId) {
            return this.sceneRenderer.resolveNextScene(scene, sceneId);
        }
    });
    await engine.renderScene('ending_counteroffer_bitter').catch(() => {});
    assert.equal(flags.ending_bittersweet, true);
    assert.equal(engine.sceneRenderer.currentSceneId, 'co_bitter_seo_1');
    await engine.renderScene('day5_seo_ending_freetalk_router').catch(() => {});
    assert.equal(engine.sceneRenderer.currentSceneId, 'day5_seo_ending_freetalk_bittersweet');
});

test('day 1-5 scenario overhaul preserves speaker alignment, branching continuity, casual outfits, and deferred counteroffer flags', () => {
    const sandbox = { window: {}, SCENARIO: {}, Object };
    sandbox.window = sandbox;
    const ctx = vm.createContext(sandbox);
    const scenarioDir = path.join(root, 'assets/js/scenario');
    for (const file of fs.readdirSync(scenarioDir).filter(f => /^day\d+.*\.js$/.test(f)).sort()) {
        vm.runInContext(read(`assets/js/scenario/${file}`), ctx);
    }
    const all = Object.assign({}, ...Object.values(sandbox.SCENARIO));
    const ko = {};
    const koDir = path.join(root, 'assets/js/i18n/ko');
    for (const file of fs.readdirSync(koDir).filter(f => f.endsWith('.json')).sort()) {
        Object.assign(ko, JSON.parse(read(`assets/js/i18n/ko/${file}`)));
    }

    assert.equal(ko.seoyeon_meet_2.name, '{name}');
    assert.equal(ko.seoyeon_meet_3.name, '서연');
    assert.equal(ko.after1_jealousy_dain_2.name, '서연');
    assert.equal(ko.after3_confront_lie.name, '다인');

    assert.equal(
        all.hidden_nurse_d2_choice2_a.branches.map(b => `${b.condition || 'default'}:${b.next}`).join('|'),
        'day2_pe_done:hidden_nurse_d2_choice2_a_pe|default:hidden_nurse_d2_choice2_a_nope'
    );
    const after2Groups = Object.values(all).filter(s => s?.type === 'group_free_talk' && s.groupMode === 'route_rivalry' && s.next === 'after2_group_return');
    assert.equal(after2Groups.length, 3);
    for (const groupScene of after2Groups) {
        assert.ok(groupScene.groupParticipants.tiePriority.every(c => ['Seoyeon', 'Dain', 'Yuna'].includes(c)));
    }

    assert.equal(all.morning3_start_2.background, 'assets/images/background/school.png');
    assert.equal(all.after3_confront_dispatch.branches[0].condition, 'accepted_seoyeon_date && accepted_dain_date');
    assert.equal(ko.hidden_nurse_d3_6_e.text.includes('동갑'), false);

    assert.equal(all.wall_seo_freetalk.character, 'assets/images/characters/seyoun_date_cry.webp');

    for (const [sceneId, expectedFlag] of [
        ['morning5_caught_teacher_counteroffer', 'day5_abandoned_teacher'],
        ['morning5_caught_nurse_counteroffer', 'day5_abandoned_nurse'],
        ['morning5_caught_seoyeon_by_dain', 'day5_abandoned_seoyeon'],
        ['morning5_caught_dain_by_seoyeon', 'day5_abandoned_dain'],
        ['morning5_caught_yuna_by_seoyeon', 'day5_abandoned_yuna']
    ]) {
        assert.ok(all[sceneId].choices.every(c => (c.setFlags || []).includes(expectedFlag)), sceneId);
    }

    assert.equal(ko.day5_haeun_guilt_1.text.includes('서연 선배'), false);
    assert.equal(
        all.day5_haeun_resume.branches.map(b => `${b.condition || 'default'}:${b.next}`).join('|'),
        [
            'day4_counteroffer_penalty_deferred:tour_co_branch',
            'route_dain:tour_dain_1_check',
            'route_yuna:tour_yuna_1_check',
            'route_seoyeon:tour_seo_1',
            'default:after5_start'
        ].join('|')
    );

    const gameEngine = read('assets/js/modules/GameEngine.js');
    assert.equal(gameEngine.includes('day4_counteroffer_accepted'), false);
    assert.equal(gameEngine.includes('day4_counteroffer_penalty_deferred'), true);

    assert.equal(all.hidden_nurse_d4_4_k.next, 'hidden_nurse_d4_name_choice');
    assert.equal(all.morning5_harem_fallout_3.next, 'after5_set_harem');
    assert.equal(
        all.after5_normal_start.branches.map(b => `${b.condition || 'default'}:${b.next}`).join('|'),
        'day4_confession_accepted:after5_normal_start_committed|default:after5_sunset_1'
    );

    const configSrc = read('assets/js/modules/config.js');
    assert.match(configSrc, /"서혜란":\s*"Teacher"/);
    assert.match(configSrc, /"이주원":\s*"Nurse"/);
    const dialogueSrc = read('assets/js/modules/DialogueSystem.js');
    assert.match(dialogueSrc, /"서혜란":\s*"teacher"/);
    assert.match(dialogueSrc, /"이주원":\s*"nurse"/);
});

test('SCENARIO.md full continuity audit preserves empty-router gating, visual bindings, branching, and canon facts', () => {
    const context = { SCENARIO: {} };
    vm.createContext(context);
    for (const file of fs.readdirSync(path.join(root, 'assets/js/scenario')).filter(f => /^day.*\.js$/.test(f)).sort()) {
        vm.runInContext(read('assets/js/scenario/' + file), context);
    }
    const all = Object.assign({}, ...Object.values(context.SCENARIO));
    const loadLocale = lang => {
        const merged = {};
        for (const file of fs.readdirSync(path.join(root, 'assets/js/i18n', lang)).filter(f => /^day.*\.json$/.test(f))) {
            Object.assign(merged, JSON.parse(read(`assets/js/i18n/${lang}/${file}`)));
        }
        return merged;
    };
    const ko = loadLocale('ko');
    const en = loadLocale('en');

    // 1. Empty {} scenes must routeBeforeRender (except stats nodes), and routeBeforeRender nodes must never carry stats
    for (const [id, scene] of Object.entries(all)) {
        if (scene.routeBeforeRender === true) {
            assert.equal(scene.stats, undefined, `${id} must not combine routeBeforeRender with stats`);
        }
        const entry = ko[id];
        const isEmptyText = !entry || (!entry.text && !entry.choices);
        if (isEmptyText && !scene.routeBeforeRender && !scene.type && !scene.choices && !scene.input) {
            assert.ok(scene.stats, `${id} is an empty non-stats scene missing routeBeforeRender: true`);
        }
    }

    // 2. Visual & speaker fixes
    assert.match(all.after3_confront_sy_1.character, /seyoun_cold\.png$/);
    assert.equal(all.day4_harem_fallout_3.characters.left.opacity, 0.35);
    assert.equal(all.day4_harem_fallout_3.characters.right.opacity, 0.35);
    assert.equal(all.day4_harem_fallout_2.character, undefined);
    assert.match(all.day4_harem_fallout_2.characters.center.src, /seyoun_date_firm\.webp$/);
    assert.equal(all.lunch2_yuna_end.inheritVisualContext, true);
    assert.equal(all.lunch2_yuna_end.background, undefined);
    assert.equal(all.night2_flashback_2.timeOfDay, 'day');
    assert.equal(all.night3_nightmare_3.messenger, false);
    assert.equal(all.after5_set_harem.bgm, 'sunset2.mp3');
    assert.equal(all.date_choice_true_seo.background, 'assets/images/background/school.png');
    assert.equal(all.date_choice_true_yuna.background, 'assets/images/background/street.png');
    assert.equal(all.day5_yuna_ending_freetalk_late_good.background, 'assets/images/background/school_back.png');
    assert.equal(all.day5_haeun_leave_nurse.background, 'assets/images/background/nurse_room.png');
    assert.equal(all.day5_haeun_switch_nurse_group_talk.background, 'assets/images/background/nurse_room.png');
    for (const id of ['friend_4_seo', 'friend_4_yuna', 'friend_4_dain']) {
        assert.equal(all[id].character, null, id);
    }
    const haeunNames = { ko: '하은', en: 'Haeun', es: 'Haeun', ja: 'ハウン', fr: 'Haeun', de: 'Haeun', pt: 'Haeun', zh: '夏恩', 'zh-tw': '夏恩' };
    for (const [lang, expected] of Object.entries(haeunNames)) {
        const d4 = JSON.parse(read(`assets/js/i18n/${lang}/day4_4_night.json`));
        assert.equal(d4.forced_violation_day4_haeun_apologize.name, expected, `${lang} haeun speaker`);
    }

    // 3. Routing & flag fixes
    assert.equal(all.morning2_seo_1.affinityGuard.fallback, 'morning2_break_transition');
    assert.equal(all.hidden_homeroom_d2_11_cool.next, 'hidden_homeroom_d2_12');
    assert.equal((all.hidden_homeroom_d3_reveal_trap_end.setFlags || []).includes('homeroom_route_unlocked'), false);
    assert.equal((all.after3_reject_for_dain_3.setFlags || []).includes('yuna_trust_broken'), true);
    assert.equal(all.lunch3_give_dain_3_check.branches[0].condition, 'accepted_dain_date && accepted_yuna_date');
    assert.equal(all.lunch3_give_yuna_3_check.branches[0].condition, 'accepted_dain_date && accepted_yuna_date');
    assert.equal((all.date_seo_1.setFlags || []).includes('route_seoyeon'), true);
    assert.equal((all.date_yuna_1.setFlags || []).includes('route_yuna'), true);
    assert.equal((all.date_dain_1.setFlags || []).includes('route_dain'), true);
    assert.equal(all.day5_haeun_route_gate.branches[0].condition, 'day4_counteroffer_penalty_deferred');
    assert.equal(all.day5_haeun_route_gate.branches[0].next, 'after5_original_start');
    for (const flag of ['day4_waited', 'homeroom_day5', 'nurse_day5', 'both_hidden_day5']) {
        assert.equal(all.day5_haeun_fallback_solo.clearFlags.includes(flag), true, `fallback_solo clears ${flag}`);
    }
    for (const id of ['after5_co_tempter_seo_2', 'after5_co_tempter_yuna_2', 'after5_co_tempter_dain_2']) {
        assert.equal(all[id].next, 'after5_sunset_1', id);
    }
    assert.ok(all.after5_hidden_route_choice_check.branches.some(b => b.condition === 'both_hidden_day5' && b.next === 'ending_start'));
    assert.equal(all.after5_last_chance_no_route.clearFlags.includes('day5_last_chance_path'), true);
    assert.equal(all.ending_last_chance_resolve.branches.at(-1).next, 'day5_ending_alone');

    // 4. Factual & text continuity fixes
    assert.doesNotMatch(ko.morning5_yuna_story_2.text, /사물함/);
    assert.doesNotMatch(ko.after5_farewell_yuna_high_1.text, /사물함/);
    assert.match(ko.day5_ending_haeun_epilogue.text, /두 번째 봄/);
    assert.match(en.day5_ending_haeun_epilogue.text, /second spring/i);
    assert.doesNotMatch(ko.day5_yuna_ending_freetalk_perfect.context, /세 번째 곡/);
    assert.match(ko.day5_yuna_ending_freetalk_perfect.context, /마지막 페이지를 처음 읽어 준/);
    assert.doesNotMatch(ko.hidden_good_nurse_3.text, /노트/);
    assert.doesNotMatch(ko.day5_nurse_ending_freetalk_good.text, /연두색/);
    assert.doesNotMatch(ko.day4_adult_counteroffer_accept_dain.text, /계속 계속/);
    assert.equal(ko.tour_yuna_low.name, '{name}');
    assert.equal(en.tour_yuna_low.name, '{name}');
    assert.doesNotMatch(ko.after5_farewell_seo_high_2.text, /아침에 남긴 쪽지/);
    assert.match(ko.after5_last_chance_seo_low_2.text, /오른손/);
    assert.doesNotMatch(ko.bitter_yuna_3.text, /교문/);
});
