'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { registeredSource } = require('../scripts/image-assets.cjs');

const ROOT = path.resolve(__dirname, '..');
const SCENARIO_DIR = path.join(ROOT, 'assets', 'js', 'scenario');
const KO_DIR = path.join(ROOT, 'assets', 'js', 'i18n', 'ko');

function loadFreeTalkCore() {
    const context = { window: {} };
    vm.runInNewContext(
        fs.readFileSync(path.join(ROOT, 'assets', 'js', 'freetalk-core.js'), 'utf8'),
        context,
        { filename: 'freetalk-core.js' }
    );
    return context.window.CupidFreeTalkCore;
}

function loadScenario() {
    const scenario = {};
    for (let day = 0; day <= 5; day++) scenario[day] = {};

    const files = fs.readdirSync(SCENARIO_DIR)
        .filter(file => /^day\d.*\.js$/.test(file))
        .sort();
    for (const file of files) {
        const source = fs.readFileSync(path.join(SCENARIO_DIR, file), 'utf8');
        new Function('SCENARIO', 'Object', source)(scenario, Object);
    }
    return scenario;
}

function loadKoreanCopy() {
    const copy = {};
    const files = fs.readdirSync(KO_DIR)
        .filter(file => /^day\d.*\.json$/.test(file))
        .sort();
    for (const file of files) {
        Object.assign(copy, JSON.parse(fs.readFileSync(path.join(KO_DIR, file), 'utf8')));
    }
    return copy;
}

function loadLocaleCopy(locale) {
    const copy = {};
    const localeDir = path.join(ROOT, 'assets', 'js', 'i18n', locale);
    const files = fs.readdirSync(localeDir)
        .filter(file => /^day\d.*\.json$/.test(file))
        .sort();
    for (const file of files) {
        Object.assign(copy, JSON.parse(fs.readFileSync(path.join(localeDir, file), 'utf8')));
    }
    return copy;
}

function createSceneRenderer(affinities, flags = {}, localizedCopy = null) {
    const source = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'modules', 'SceneRenderer.js'), 'utf8');
    const context = {
        CHAR_NAME_MAP: {},
        console,
        document: {
            createElement() {
                return { toDataURL: () => '' };
            }
        },
        window: { I18N_DATA: localizedCopy }
    };
    vm.runInNewContext(source, context, { filename: 'SceneRenderer.js' });
    const stateManager = {
        getAffinity(character) {
            return affinities[character] ?? 0;
        },
        getFlag(flagName) {
            return flags[flagName] ?? false;
        },
        setFlag(flagName, value = true) {
            flags[flagName] = value;
        }
    };
    return new context.window.SceneRenderer(stateManager, null, null);
}

const scenario = loadScenario();
const korean = loadKoreanCopy();
const scenes = Object.assign({}, ...Object.values(scenario));
const freeTalkCore = loadFreeTalkCore();
const temptationAcceptanceSceneIds = new Set([
    'wall_seo_glimpse_2', 'wall_seo_yuna_tempt_2', 'wall_dain_seo_tempt_2',
    'wall_dain_glimpse_4_c', 'wall_yuna_glimpse_3_b', 'wall_yuna_dain_tempt_2',
    'day4_teacher_seoyeon_counteroffer', 'day4_teacher_dain_counteroffer', 'day4_teacher_yuna_counteroffer',
    'day4_nurse_seoyeon_counteroffer', 'day4_nurse_dain_counteroffer', 'day4_nurse_yuna_counteroffer'
]);

test('direct choice affinity distribution keeps subtle penalties meaningful but secondary', () => {
    const counts = { positive: 0, negative: 0, neutral: 0, mixed: 0 };
    let total = 0;

    for (const dayScenes of Object.values(scenario)) {
        for (const scene of Object.values(dayScenes || {})) {
            for (const choice of scene.choices || []) {
                total++;
                const values = Object.values(choice.stats || {})
                    .map(stat => Number(stat?.affinity))
                    .filter(Number.isFinite);
                const hasPositive = values.some(value => value > 0);
                const hasNegative = values.some(value => value < 0);
                const kind = hasPositive && hasNegative
                    ? 'mixed'
                    : hasPositive ? 'positive' : hasNegative ? 'negative' : 'neutral';
                counts[kind]++;
            }
        }
    }

    // +16 choices: the four Haeun stage scenes (cheer/notice/waver/guilt), each 2 plus + 2 minus.
    assert.equal(total, 401);
    assert.deepEqual(counts, { positive: 67, negative: 162, neutral: 147, mixed: 25 });
});

test('day 2 afterschool rivalry scales with the live relationship instead of inventing plans', () => {
    const checks = [
        ['Seoyeon', 'after2_dain_rival_seo_check', 'after2_dain_rival_seo'],
        ['Yuna', 'after2_dain_rival_yuna_check', 'after2_dain_rival_yuna'],
        ['Dain', 'after2_seo_rival_dain_check', 'after2_seo_rival_dain'],
        ['Yuna', 'after2_seo_rival_yuna_check', 'after2_seo_rival_yuna'],
        ['Dain', 'after2_yuna_rival_dain_check', 'after2_yuna_rival_dain'],
        ['Seoyeon', 'after2_yuna_rival_seo_check', 'after2_yuna_rival_seo']
    ];

    for (const [character, checkId, prefix] of checks) {
        assert.equal(createSceneRenderer({ [character]: -1 }).resolveNextScene(scenes[checkId]), `${prefix}_low`);
        assert.equal(createSceneRenderer({ [character]: -25 }).resolveNextScene(scenes[checkId]), `${prefix}_neg`);
        assert.equal(createSceneRenderer({ [character]: 0 }).resolveNextScene(scenes[checkId]), `${prefix}_low`);
        assert.equal(createSceneRenderer({ [character]: 9 }).resolveNextScene(scenes[checkId]), `${prefix}_low`);
        assert.equal(createSceneRenderer({ [character]: 15 }).resolveNextScene(scenes[checkId]), `${prefix}_mid`);
        assert.equal(createSceneRenderer({ [character]: 30 }).resolveNextScene(scenes[checkId]), `${prefix}_high`);
        assert.equal(scenes[`${prefix}_low`].stats, undefined);
        assert.equal(Object.values(scenes[`${prefix}_mid`].stats)[0].affinity, -2);
        assert.equal(Object.values(scenes[`${prefix}_high`].stats)[0].affinity, -5);
    }

    for (const endpoint of ['after2_dain_end_3e', 'after2_seo_end', 'after2_yuna_end']) {
        assert.equal(scenes[endpoint].stats, undefined, `${endpoint} must not apply telepathic rivalry penalties`);
    }
    for (const endpoint of ['lunch2_seo_end_c1', 'lunch2_seo_end_c2', 'lunch2_dain_end', 'lunch2_yuna_end']) {
        assert.equal(scenes[endpoint].stats, undefined, `${endpoint} must defer rivalry costs until an observed reaction`);
    }
    assert.doesNotMatch(korean.after2_yuna_end.text, /기다렸|일정 바뀌면/);
    assert.doesNotMatch(korean.lunch2_seo_9.text, /오늘도 나 빼고/);

    const localizedNodes = checks.flatMap(([, , prefix]) => [`${prefix}_low`, `${prefix}_mid`, `${prefix}_high`, `${prefix}_neg`]);
    for (const locale of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        const copy = loadLocaleCopy(locale);
        for (const nodeId of localizedNodes) {
            assert.ok(copy[nodeId]?.text?.trim(), `${locale}:${nodeId} must be localized`);
        }
    }
});

test('the first affinity callback is reachable before day 1 lunch', () => {
    assert.equal(scenes.lunch_seo_1.affinityBranches[0].minAffinity, 4);
    assert.equal(createSceneRenderer({ Seoyeon: 4 }).resolveNextScene(scenes.lunch_seo_1), 'lunch_seo_1_aff_high');
    assert.equal(createSceneRenderer({ Seoyeon: 2 }).resolveNextScene(scenes.lunch_seo_1), 'lunch_seo_1_aff_default');
    assert.equal(createSceneRenderer({ Seoyeon: 0 }).resolveNextScene(scenes.lunch_seo_1), 'lunch_seo_1_aff_default');
    assert.equal(createSceneRenderer({ Seoyeon: -1 }).resolveNextScene(scenes.lunch_seo_1), 'lunch_seo_1_aff_default');
    assert.equal(createSceneRenderer({ Seoyeon: -25 }).resolveNextScene(scenes.lunch_seo_1), 'lunch_seo_1_aff_neg');
});

test('midgame relationship tiers preserve promises, distance, and locked fallout', () => {
    assert.equal(scenes.after3_choice.choices.length, 4);
    assert.equal(scenes.after3_choice.choices[3].next, 'after3_walk_home');
    assert.equal(scenes.after3_choice.choices[3].setFlags.includes('route_seoyeon'), false);
    assert.deepEqual([...scenes.morning3_date_seo_low.clearFlags], ['accepted_seoyeon_date']);
    assert.deepEqual([...scenes.morning3_date_yuna_low.clearFlags], ['accepted_yuna_date']);
    assert.deepEqual([...scenes.morning3_date_dain_low.clearFlags], ['accepted_dain_date']);

    const unpromised = createSceneRenderer({ Dain: 40 });
    assert.equal(unpromised.resolveNextScene(scenes.after3_rival_dain_check), 'after3_rival_dain_affinity');
    const promised = createSceneRenderer({ Dain: 40 }, { accepted_dain_date: true });
    assert.equal(promised.resolveNextScene(scenes.after3_rival_dain_check), 'after3_rival_dain_promised_dispatch');

    for (const [character, checkId, lowId, partialId, fullId] of [
        ['Seoyeon', 'after3_seo_affinity_check', 'after3_seo_low_1', 'after3_seo_partial_1', 'after3_seo_1'],
        ['Yuna', 'after3_yuna_affinity_check', 'after3_yuna_low_1', 'after3_yuna_partial_1', 'after3_yuna_1'],
        ['Dain', 'after3_dain_affinity_check', 'after3_dain_low_1', 'after3_dain_partial_1', 'after3_dain_1']
    ]) {
        assert.equal(createSceneRenderer({ [character]: -1 }).resolveNextScene(scenes[checkId]), lowId);
        assert.equal(createSceneRenderer({ [character]: -25 }).resolveNextScene(scenes[checkId]), `${lowId.replace('_low_1', '_neg_1')}`);
        assert.equal(createSceneRenderer({ [character]: 0 }).resolveNextScene(scenes[checkId]), lowId);
        assert.equal(createSceneRenderer({ [character]: 29 }).resolveNextScene(scenes[checkId]), lowId);
        assert.equal(createSceneRenderer({ [character]: 30 }).resolveNextScene(scenes[checkId]), partialId);
        assert.equal(createSceneRenderer({ [character]: 40 }).resolveNextScene(scenes[checkId]), fullId);
        assert.ok(scenes[lowId].clearFlags.includes(`accepted_${character === 'Seoyeon' ? 'seoyeon' : character.toLowerCase()}_date`));
    }

    for (const [character, checkId, tentativeId, normalId, highId] of [
        ['Seoyeon', 'date_seo_tier_check', 'date_seo_tentative_1', 'date_seo_compliment_choice', 'date_seo_high_1'],
        ['Yuna', 'date_yuna_tier_check', 'date_yuna_tentative_1', 'date_yuna_compliment_choice', 'date_yuna_high_1'],
        ['Dain', 'date_dain_tier_check', 'date_dain_tentative_1', 'date_dain_2', 'date_dain_high_1']
    ]) {
        assert.equal(createSceneRenderer({ [character]: 30 }).resolveNextScene(scenes[checkId]), tentativeId);
        assert.equal(createSceneRenderer({ [character]: 45 }).resolveNextScene(scenes[checkId]), normalId);
        assert.equal(createSceneRenderer({ [character]: 65 }).resolveNextScene(scenes[checkId]), highId);
    }

    const caught = createSceneRenderer({}, { day3_caught_multiple_dates: true });
    assert.equal(caught.resolveNextScene(scenes.morning4_end), 'day4_caught_fallout_1');
    assert.equal(caught.resolveNextScene(scenes.morning5_start_branch), 'morning5_caught_fallout_1');
    const unresolved = createSceneRenderer({}, { harem_seed: true });
    assert.equal(unresolved.resolveNextScene(scenes.morning4_end), 'day4_harem_fallout_1');
    assert.equal(unresolved.resolveNextScene(scenes.morning5_start_branch), 'morning5_harem_fallout_1');
});

test('day-three incidents rejoin day-four meetings without erasing distance or setting a deferred confession', () => {
    for (const incident of ['day3_caught_multiple_dates', 'harem_seed']) {
        for (const [character, short] of [['Seoyeon', 'seo'], ['Yuna', 'yuna'], ['Dain', 'dain']]) {
            const flags = { [incident]: true, [`route_${character.toLowerCase()}`]: true };
            const affinity = { [character]: 60 };
            const renderer = createSceneRenderer(affinity, flags);
            let id = 'morning4_end';
            const visited = new Set();
            while (id !== `date_${short}_1`) {
                assert.ok(scenes[id] && !visited.has(id), `${incident}/${character}: ${id}`);
                assert.notEqual(id, 'morning5_start');
                visited.add(id);
                const current = scenes[id];
                for (const flag of current.setFlags || []) flags[flag] = true;
                id = renderer.resolveNextScene(current);
            }
            assert.ok(visited.has('day4_date_branch'));
            assert.ok(visited.has(incident === 'harem_seed' ? 'day4_harem_fallout_4' : 'day4_caught_fallout_4'));
            assert.equal(flags[incident], true);
            assert.notEqual(flags.day4_waited, true);
            assert.equal(renderer.resolveAffinityGuard(scenes[id]), null);
            affinity[character] = -1;
            assert.equal(renderer.resolveAffinityGuard(scenes[id]), `date_${short}_skip`);
        }
    }
});

test('every acceptance completes the next-day confrontation despite earlier incidents and any explanation choice', () => {
    const offers = Object.entries(scenes).filter(([, s]) => s.choices?.some(c => c.setFlags?.includes('day4_counteroffer_penalty_deferred')));
    assert.equal(offers.length, 12);
    for (const [offerId, offer] of offers) {
        const accepted = offer.choices.find(c => c.setFlags?.includes('day4_counteroffer_penalty_deferred'));
        const lead = offerId.startsWith('wall_seo') ? 'Seoyeon' : offerId.startsWith('wall_dain') ? 'Dain' : 'Yuna';
        for (const incident of ['day3_caught_multiple_dates', 'harem_seed', 'both']) {
            for (const answer of [0, 1, 2, 3]) {
                const flags = { [`route_${lead.toLowerCase()}`]: true, day4_waited: true,
                    day3_caught_multiple_dates: incident !== 'harem_seed', harem_seed: incident !== 'day3_caught_multiple_dates', ending_harem: true };
                for (const flag of accepted.setFlags) flags[flag] = true;
                const renderer = createSceneRenderer({ Seoyeon: -100, Yuna: -100, Dain: -100, Teacher: -100, Nurse: -100 }, flags);
                let id = accepted.next;
                const visited = new Set();
                while (id !== 'morning5_counteroffer_group_talk') {
                    assert.ok(scenes[id] && !visited.has(id), `${offerId}/${incident}/${answer}: ${id}`);
                    visited.add(id);
                    const current = scenes[id];
                    const chosen = current.choices ? current.choices[answer] || current.choices[0] : current;
                    for (const flag of chosen.setFlags || []) flags[flag] = true;
                    for (const flag of chosen.clearFlags || []) flags[flag] = false;
                    id = renderer.resolveAffinityGuard(current) || renderer.resolveNextScene(chosen);
                }
                assert.ok([...visited].some(id => /^day4_temptation_.*_freetalk$/.test(id)));
                assert.ok(visited.has('morning5_counteroffer_gather'));
                assert.equal(flags.day5_lied_about_counteroffer === true, answer !== 0);
                assert.equal(renderer.resolveNextScene(scenes.after5_ending_check), 'ending_start');
                assert.equal(renderer.resolveNextScene(scenes.ending_start), 'ending_counteroffer_bitter');
                assert.equal(flags.day3_caught_multiple_dates, incident !== 'harem_seed');
                assert.equal(flags.harem_seed, incident !== 'day3_caught_multiple_dates');
            }
        }
    }
});

test('eligible tentative student routes continue through confession into rival temptation routing', () => {
    const cases = [
        {
            character: 'Seoyeon',
            routeFlag: 'route_seoyeon',
            routeCheck: 'after3_seo_affinity_check',
            partialScene: 'after3_seo_partial_1',
            dateEntry: 'date_seo_1',
            dateTier: 'date_seo_tier_check',
            tentativeScene: 'date_seo_tentative_1',
            tentativeEnd: 'date_seo_tentative_3',
            tentativeFlag: 'day4_tentative_seoyeon',
            confession: 'confess_seo_2',
            rivalRouter: 'wall_seo_rival_rank',
            counteroffer: 'wall_seo_glimpse_1'
        },
        {
            character: 'Yuna',
            routeFlag: 'route_yuna',
            routeCheck: 'after3_yuna_affinity_check',
            partialScene: 'after3_yuna_partial_1',
            dateEntry: 'date_yuna_1',
            dateTier: 'date_yuna_tier_check',
            tentativeScene: 'date_yuna_tentative_1',
            tentativeEnd: 'date_yuna_tentative_3',
            tentativeFlag: 'day4_tentative_yuna',
            confession: 'confess_yuna_1',
            rivalRouter: 'wall_yuna_rival_rank',
            counteroffer: 'wall_yuna_glimpse_1'
        },
        {
            character: 'Dain',
            routeFlag: 'route_dain',
            routeCheck: 'after3_dain_affinity_check',
            partialScene: 'after3_dain_partial_1',
            dateEntry: 'date_dain_1',
            dateTier: 'date_dain_tier_check',
            tentativeScene: 'date_dain_tentative_1',
            tentativeEnd: 'date_dain_tentative_3',
            tentativeFlag: 'day4_tentative_dain',
            confession: 'confess_dain_1',
            rivalRouter: 'wall_dain_rival_rank',
            counteroffer: 'wall_dain_seo_tempt_1'
        }
    ];

    for (const route of cases) {
        const renderer = createSceneRenderer(
            { Seoyeon: 0, Yuna: 0, Dain: 0, [route.character]: 30 },
            { [route.routeFlag]: true }
        );
        assert.equal(renderer.resolveNextScene(scenes[route.routeCheck]), route.partialScene);
        assert.equal(renderer.resolveAffinityGuard(scenes[route.dateEntry]), null);
        assert.equal(renderer.resolveNextScene(scenes[route.dateTier]), route.tentativeScene);
        assert.deepEqual(scenes[route.tentativeEnd].setFlags, [route.tentativeFlag]);
        assert.equal(scenes[route.tentativeEnd].next, 'pre_confess_minsu');
        assert.equal(renderer.resolveAffinityGuard(scenes[route.confession]), null);
        assert.equal(renderer.resolveNextScene(scenes.day4_student_night_branch), route.rivalRouter.replace('_rival_rank', '_1'));
        assert.equal(renderer.resolveNextScene(scenes[route.rivalRouter]), route.counteroffer);
    }
});

test('late confession and final-day callbacks use aligned live-affinity thresholds', () => {
    for (const id of ['ending_confessed_aff_seo', 'ending_confessed_aff_yuna', 'ending_confessed_aff_dain']) {
        assert.equal(scenes[id].affinityBranches[0].minAffinity, 50);
    }
    assert.doesNotMatch(korean.morning5_mood_high.text, /옥상|열쇠/);

    for (const [character, checkId, midId, highId] of [
        ['Seoyeon', 'tour_seo_affinity_check', 'tour_seo_affinity_60', 'tour_seo_affinity_80'],
        ['Yuna', 'tour_yuna_affinity_check', 'tour_yuna_affinity_60', 'tour_yuna_affinity_80'],
        ['Dain', 'tour_dain_affinity_check', 'tour_dain_affinity_60', 'tour_dain_affinity_80']
    ]) {
        assert.equal(createSceneRenderer({ [character]: 65 }).resolveNextScene(scenes[checkId]), midId);
        assert.equal(createSceneRenderer({ [character]: 85 }).resolveNextScene(scenes[checkId]), highId);
    }

    const tieredRivalNodes = [
        ['lunch3_give_seo_dain_mid', -2],
        ['lunch3_give_seo_dain_low', -1],
        ['lunch3_give_dain_seo_mid', -2],
        ['lunch3_give_dain_seo_low', -1],
        ['lunch3_give_yuna_dain_mid', -2],
        ['lunch3_give_yuna_dain_low', -1]
    ];
    for (const [id, expected] of tieredRivalNodes) {
        const affinity = Object.values(scenes[id].stats)[0].affinity;
        assert.equal(affinity, expected, `${id} affinity tier drifted`);
    }
});

test('every affinity screen that had only two options now adds two localized negative traps', () => {
    const expandedSceneIds = [
        'lunch_seo_choice',
        'lunch_yuna_choice',
        'after1_jealousy_seo_choice',
        'after_homeroom_honest_choice2',
        'after_hidden_nurse_choice',
        'lunch2_yuna_choice',
        'hidden_nurse_d2_choice1',
        'hidden_nurse_d2_choice2',
        'after2_seo_choice1',
        'hidden_homeroom_d3_choice',
        'morning3_date_seo_choice',
        'morning3_date_dain_choice',
        'morning3_date_yuna_choice',
        'lunch3_seo_witness_choice',
        'after3_seo_choice',
        'after3_yuna_choice',
        'after3_dain_choice',
        'after3_dain_dilemma_final',
        'date_dain_compliment_choice',
        'wall_seo_hug_choice',
        'confess_seo_choice',
        'confess_yuna_choice',
        'confess_dain_choice',
        'day4_teacher_seoyeon_counteroffer',
        'day4_teacher_dain_counteroffer',
        'day4_teacher_yuna_counteroffer',
        'day4_nurse_seoyeon_counteroffer',
        'day4_nurse_dain_counteroffer',
        'day4_nurse_yuna_counteroffer',
        'wall_seo_glimpse_2',
        'wall_seo_yuna_tempt_2',
        'wall_dain_glimpse_4_c',
        'wall_dain_seo_tempt_2',
        'wall_yuna_glimpse_3_b',
        'wall_yuna_dain_tempt_2',
        'morning5_caught_teacher_counteroffer',
        'morning5_caught_nurse_counteroffer',
        'morning5_caught_seoyeon_by_dain',
        'morning5_caught_seoyeon_by_yuna',
        'morning5_caught_dain_by_seoyeon',
        'morning5_caught_dain_by_yuna',
        'morning5_caught_yuna_by_seoyeon',
        'morning5_caught_yuna_by_dain',
        'hidden_homeroom_d5_choice'
    ];
    const localizedCopies = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy);

    assert.equal(expandedSceneIds.length, 44);
    for (const sceneId of expandedSceneIds) {
        const scene = scenes[sceneId];
        assert.equal(scene?.choices?.length, 4, `${sceneId} must expose four choices`);
        for (const trap of scene.choices.slice(2)) {
            const deltas = Object.values(trap.stats || {})
                .map(stat => Number(stat?.affinity))
                .filter(Number.isFinite);
            assert.ok(deltas.length > 0, `${sceneId} traps must change affinity`);
            assert.ok(deltas.every(value => value < 0), `${sceneId} traps must be strictly negative`);
        }
        for (const copy of localizedCopies) {
            assert.equal(copy[sceneId]?.choices?.length, 4, `${sceneId} must have four choices in every locale`);
            assert.ok(copy[sceneId].choices.slice(2).every(choice => choice.trim().length > 0));
        }
    }

    const remainingTwoChoiceAffinityScreens = Object.entries(scenes)
        .filter(([, scene]) => scene.choices?.length === 2)
        .filter(([, scene]) => scene.choices.some(choice =>
            Object.values(choice.stats || {}).some(stat => Number(stat?.affinity) !== 0)
        ))
        .map(([sceneId]) => sceneId);
    assert.deepEqual(remainingTwoChoiceAffinityScreens, []);
});

test('the only remaining two-choice screens are deliberate structural binary decisions', () => {
    const remaining = Object.entries(scenes)
        .filter(([, scene]) => scene.choices?.length === 2);

    assert.equal(remaining.length, 44);
    for (const [sceneId, scene] of remaining) {
        assert.ok(
            /^forced_violation_day[1-5]_after_/.test(sceneId)
                || /^date_choice_(perfect|true)_/.test(sceneId)
                || sceneId === 'hidden_dual_route_choice'
                || sceneId === 'nurse_perfect_pills_2'
                || ['day5_haeun_route_choice', 'day5_haeun_explain_choice', 'day5_haeun_concern_choice', 'day4_haeun_concern_choice'].includes(sceneId),
            `${sceneId} is not an approved structural two-choice screen`
        );
        assert.equal(
            scene.choices.some(choice => Object.values(choice.stats || {})
                .some(stat => Number(stat?.affinity) !== 0)),
            false,
            `${sceneId} must remain affinity-neutral`
        );
    }
});

test('audited trap copy follows the selected intent into a matching reaction', () => {
    assert.deepEqual(korean.after_homeroom_honest_choice2.choices.slice(2), [
        '저만 특별히 챙겨주시는 거라고 생각해도 돼요?',
        '다음에도 선생님이 골라주신 걸로 부탁드릴게요'
    ]);
    assert.equal(korean.hidden_nurse_d2_choice1.choices[3], '선생님한테 치료받으면 다친 것도 나쁘진 않네요');
    assert.equal(korean.hidden_homeroom_d5_choice.choices[2], '어려운 부분은 선생님 의도일 테니 그대로 둘게요');

    assert.equal(scenes.lunch2_yuna_choice.choices[2].next, 'lunch2_yuna_trap_compare');
    assert.equal(scenes.lunch2_yuna_choice.choices[3].next, 'lunch2_yuna_trap_exclusive');
    assert.equal(scenes.lunch2_yuna_trap_compare.next, 'lunch2_yuna_trap_bridge');
    assert.equal(scenes.lunch2_yuna_trap_exclusive.next, 'lunch2_yuna_trap_bridge');
    assert.equal(scenes.lunch2_yuna_trap_bridge.next, 'lunch2_yuna_end');
    assert.match(korean.lunch2_yuna_trap_compare.text, /그렇게 쉽게 비교하지 마/);
    assert.match(korean.lunch2_yuna_trap_exclusive.text, /얘기할지는 내가 정해/);

    for (const [sceneId, character, flag] of [
        ['confess_seo_choice', 'Seoyeon', 'postponed_seoyeon'],
        ['confess_yuna_choice', 'Yuna', 'postponed_yuna'],
        ['confess_dain_choice', 'Dain', 'postponed_dain']
    ]) {
        for (const [index, penalty] of [[2, -4], [3, -5]]) {
            const choice = scenes[sceneId].choices[index];
            assert.equal(choice.stats[character].affinity, penalty);
            assert.equal(choice.next, `${sceneId.replace('_choice', '')}_no_evade`);
            assert.ok(choice.setFlags.includes(flag));
        }
    }

    for (const copy of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy)) {
        assert.ok(copy.lunch2_yuna_trap_compare?.name && copy.lunch2_yuna_trap_compare?.text);
        assert.ok(copy.lunch2_yuna_trap_exclusive?.name && copy.lunch2_yuna_trap_exclusive?.text);
    }
});

test('two-option screens retain their original response and add the trap as a third choice', () => {
    const restoredOptions = [
        ['lunch_dain_choice', { Dain: 2 }, '아는 척한 거야.'],
        ['after_nurse_enter_choice', { Nurse: 2 }, '보건실은 조용하네요'],
        ['hidden_homeroom_d2_choice1', { Teacher: 2 }, '읽는 건 좋아해요'],
        ['lunch2_seo_choice', { Seoyeon: 2 }, '직접 닦을게'],
        ['after2_yuna_choice', { Yuna: 4 }, '조용해서 좋다'],
        ['hidden_homeroom_d4_cafe_choice', { Teacher: 4 }, '문예부 애들한테도 전부 보여주실 거죠?'],
        ['hidden_nurse_d4_name_choice', { Nurse: 2 }, '병원과 학교는 뭐가 제일 달라요?'],
        ['hidden_nurse_d4_choice', { Nurse: 2 }, '괜찮아요, 저 이만 갈게요'],
        ['date_seo_compliment_choice', { Seoyeon: 4 }, '오늘 신경 많이 썼네.'],
        ['date_yuna_compliment_choice', { Yuna: 4 }, '오늘은 좀 달라 보이네.'],
        ['hidden_nurse_d5_choice', { Nurse: 4 }, '카드보다 상담실 예약 방법을 알려주세요.'],
        ['after5_last_chance_choice', {}, '아직 말하지 않는다']
    ];

    for (const [sceneId, effects, text] of restoredOptions) {
        assert.equal(scenes[sceneId]?.choices?.length, 3, `${sceneId} must expose the added trap separately`);
        const choice = scenes[sceneId].choices[1];
        for (const [character, affinity] of Object.entries(effects)) {
            assert.equal(choice.stats?.[character]?.affinity, affinity, `${sceneId} restored affinity drifted`);
        }
        assert.equal(korean[sceneId]?.choices?.[1], text, `${sceneId} restored Korean copy drifted`);
    }
});

test('ordinary safe-only dialogue screens add a localized third trap without changing the best route', () => {
    const traps = [
        ['after_hidden_homeroom_choice', 'Teacher', -2, '전학생이라고 특별히 챙기실 필요는 없는데요.', 'after_homeroom_choice_trap', 'teacher_worried.png'],
        ['hidden_homeroom_d2_choice2', 'Teacher', -3, '따로 불러서 챙겨주시는 것도 업무예요?', 'hidden_homeroom_d2_choice2_trap', 'teacher_angry.png'],
        ['after2_seo_choice2', 'Seoyeon', -3, '이 정도는 혼자 마무리할 수 있지?', 'after2_seo_choice2_trap', 'seyoun_pout.png'],
        ['hidden_homeroom_d3_reveal_choice', 'Teacher', -4, '7년이면 이제 접을 때도 되지 않았어요?', 'hidden_homeroom_d3_reveal_choice_trap', 'teacher_sad.png'],
        ['hidden_nurse_d3_choice1', 'Nurse', -3, '병원이 싫어서 학교로 오신 거예요?', 'hidden_nurse_d3_choice1_c', 'nurse_worried.png'],
        ['hidden_nurse_d3_choice2', 'Nurse', -4, '다 말하고 나면 오히려 편해지지 않아요?', 'hidden_nurse_d3_choice2_c', 'nurse_worried.png'],
        ['hidden_homeroom_d4_choice', 'Teacher', -4, '저만 따로 불러내셔도 됐을 텐데요.', 'hidden_homeroom_d4_choice_trap', 'teacher_worried.png'],
        ['hidden_nurse_d4_morning_choice', 'Nurse', -5, '선생님한테만 말하면 안 돼요?', 'hidden_nurse_d4_morning_choice_trap', 'nurse_worried.png']
    ];
    const localizedCopies = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy);

    for (const [sceneId, character, penalty, text, reactionId, avatar] of traps) {
        const scene = scenes[sceneId];
        assert.equal(scene?.choices?.length, 3, `${sceneId} must offer three distinct tones`);
        assert.equal(scene.choices[2].stats?.[character]?.affinity, penalty);
        assert.equal(scene.choices[2].next, reactionId);
        assert.equal(korean[sceneId]?.choices?.[2], text);
        assert.ok(scenes[reactionId]?.character?.endsWith(avatar), `${reactionId} must use the matching reaction expression`);
        for (const copy of localizedCopies) {
            assert.equal(copy[sceneId]?.choices?.length, 3, `${sceneId} must have three choices in every locale`);
            assert.ok(copy[reactionId]?.name && copy[reactionId]?.text, `${reactionId} must be localized`);
        }
    }

    assert.deepEqual(korean.hidden_nurse_d3_choice1.choices, [
        '그때 무슨 일이 있었어요?',
        '말하기 힘드시면 안 하셔도 돼요.',
        '병원이 싫어서 학교로 오신 거예요?'
    ], 'the hospital follow-up must answer the preceding question coherently');
});

test('negative-choice screens stay distributed across every story day', () => {
    const expected = {
        1: { choiceScreens: 16, negativeScreens: 9 },
        2: { choiceScreens: 18, negativeScreens: 10 },
        3: { choiceScreens: 25, negativeScreens: 15 },
        4: { choiceScreens: 35, negativeScreens: 28 },
        5: { choiceScreens: 38, negativeScreens: 13 } // Includes the two-pill crossover choice.
    };

    for (const [day, expectedCounts] of Object.entries(expected)) {
        const choiceScenes = Object.values(scenario[day] || {}).filter(scene => scene.choices?.length);
        const negativeScenes = choiceScenes.filter(scene => scene.choices.some(choice =>
            Object.values(choice.stats || {}).some(stat => Number(stat?.affinity) < 0)
        ));

        assert.deepEqual(
            { choiceScreens: choiceScenes.length, negativeScreens: negativeScenes.length },
            expectedCounts,
            `day ${day} negative-choice coverage drifted`
        );
    }
});

test('day 4 rival temptations grant +8 while retaining relationship costs and localization', () => {
    const counteroffers = [
        {
            sceneId: 'wall_seo_glimpse_2',
            routeCharacter: 'Seoyeon',
            rivalCharacter: 'Dain',
            heldGain: 3,
            heldFlag: 'day4_held_route_seoyeon',
            temptedFlag: 'day4_took_dain_counteroffer',
            choices: ['공원으로 가서 서연과의 약속을 지킨다', '체육관으로 들어가 다인의 부탁을 받아준다']
        },
        {
            sceneId: 'wall_seo_yuna_tempt_2',
            routeCharacter: 'Seoyeon',
            rivalCharacter: 'Yuna',
            heldGain: 4,
            heldFlag: 'day4_held_route_seoyeon',
            temptedFlag: 'day4_took_yuna_counteroffer',
            choices: ['서연에게 답장하고 공원으로 간다', '별관으로 가서 유나 곁에 남는다']
        },
        {
            sceneId: 'wall_dain_seo_tempt_2',
            routeCharacter: 'Dain',
            rivalCharacter: 'Seoyeon',
            heldGain: 5,
            heldFlag: 'day4_held_route_dain',
            temptedFlag: 'day4_took_seoyeon_counteroffer',
            choices: ['다인에게 답장하고 체육관으로 간다', '서연을 따라 옥상에 올라가 손을 잡는다']
        },
        {
            sceneId: 'wall_dain_glimpse_4_c',
            routeCharacter: 'Dain',
            rivalCharacter: 'Yuna',
            heldGain: 5,
            heldFlag: 'day4_held_route_dain',
            temptedFlag: 'day4_took_yuna_counteroffer',
            choices: ['다인에게 답장하고 체육관으로 간다', '별관으로 돌아가 유나 곁에 남는다']
        },
        {
            sceneId: 'wall_yuna_glimpse_3_b',
            routeCharacter: 'Yuna',
            rivalCharacter: 'Seoyeon',
            heldGain: 4,
            heldFlag: 'day4_held_route_yuna',
            temptedFlag: 'day4_took_seoyeon_counteroffer',
            choices: ['유나에게 답장하고 학교 후문으로 간다', '서연을 따라 옥상으로 올라가 손을 잡는다']
        },
        {
            sceneId: 'wall_yuna_dain_tempt_2',
            routeCharacter: 'Yuna',
            rivalCharacter: 'Dain',
            heldGain: 4,
            heldFlag: 'day4_held_route_yuna',
            temptedFlag: 'day4_took_dain_counteroffer',
            choices: ['유나에게 답장하고 학교 후문으로 간다', '체육관으로 들어가 다인의 부탁을 받아준다']
        }
    ];
    const localizedCopies = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy);

    for (const counteroffer of counteroffers) {
        const scene = scenes[counteroffer.sceneId];
        assert.equal(scene?.competitiveAffinity, true, `${counteroffer.sceneId} must stay marked as competitive`);
        assert.equal(scene?.choices?.length, 4, `${counteroffer.sceneId} must present two routes and two traps`);
        assert.equal(scene.choices[0].stats?.[counteroffer.routeCharacter]?.affinity, counteroffer.heldGain);
        assert.equal(scene.choices[0].stats?.[counteroffer.rivalCharacter]?.affinity, -6);
        assert.ok(scene.choices[0].setFlags?.includes(counteroffer.heldFlag));
        assert.equal(scene.choices[1].stats?.[counteroffer.rivalCharacter]?.affinity, 8);
        assert.equal(scene.choices[1].stats?.[counteroffer.routeCharacter]?.affinity, -10);
        assert.ok(scene.choices[1].setFlags?.includes(counteroffer.temptedFlag));
        assert.ok(scene.choices[1].setFlags?.includes('day4_counteroffer_penalty_deferred'));
        assert.deepEqual(korean[counteroffer.sceneId]?.choices?.slice(0, 2), counteroffer.choices);

        for (const choice of scene.choices) {
            const deltas = Object.values(choice.stats).map(stat => Number(stat.affinity));
            assert.equal(deltas.length, 2, `${counteroffer.sceneId} must affect exactly two rivals`);
            const total = deltas.reduce((sum, value) => sum + value, 0);
            if (choice === scene.choices[1]) assert.equal(total, -2, `${counteroffer.sceneId} acceptance must cost more trust than it gains`);
            else assert.ok(total <= 0, `${counteroffer.sceneId} other choices must not create net affinity`);
        }
        for (const copy of localizedCopies) {
            assert.equal(copy[counteroffer.sceneId]?.choices?.length, 4, `${counteroffer.sceneId} must exist in every locale`);
        }
    }
});

test('all twelve +8 acceptances retain the incident ending even at 100 affinity', () => {
    const accepts = Object.entries(scenes).filter(([, scene]) => scene.choices?.some(choice => choice.setFlags?.includes('day4_counteroffer_penalty_deferred')));
    assert.deepEqual(accepts.map(([id]) => id).sort(), [...temptationAcceptanceSceneIds].sort());
    for (const [id, scene] of accepts) {
        const accept = scene.choices[1];
        assert.deepEqual(Object.values(accept.stats).map(stat => stat.affinity).sort((a, b) => a - b), [-10, 8], id);
        const lead = Object.keys(accept.stats).find(character => accept.stats[character].affinity < 0);
        for (const score of [-100, 0, 50, 100]) {
            for (const choice of ['lead', 'tempter', 'neither']) {
                const affinities = Object.fromEntries(['Seoyeon', 'Yuna', 'Dain', 'Teacher', 'Nurse'].map(character => [character, score]));
                const flags = { [`route_${lead.toLowerCase()}`]: true, day4_confession_accepted: true,
                    [`day5_counteroffer_choice_${choice}`]: true, ...Object.fromEntries(accept.setFlags.map(flag => [flag, true])) };
                if (lead === 'Teacher' || lead === 'Nurse') flags[`hidden_route_chosen_${lead.toLowerCase()}`] = true;
                const renderer = createSceneRenderer(affinities, flags);
                assert.equal(renderer.resolveNextScene(scenes.ending_start), 'ending_counteroffer_bitter', `${id}/${score}`);
                assert.equal(renderer.resolveNextScene(scenes.ending_counteroffer_bitter), `ending_counteroffer_choice_${choice}`);
            }
        }
    }
});

test('rival temptation scenes use ordinary night backgrounds and temptation CGs are retired', () => {
    const acceptanceScenes = {
        wall_seo_glimpse_4: { bg: 'gym.png', char: 'dain_flushed.png', variant: 'lights-off' },
        wall_seo_yuna_tempt_accept: { bg: 'yuna_hideout.png', char: 'yuna_flushed.png' },
        wall_dain_glimpse_4: { bg: 'yuna_hideout.png', char: 'yuna_flushed.png' },
        wall_dain_seo_tempt_accept: { bg: 'top_school.png', char: 'seyoun_flushed.png' },
        wall_yuna_glimpse_4: { bg: 'top_school.png', char: 'seyoun_flushed.png' },
        wall_yuna_dain_tempt_accept: { bg: 'gym.png', char: 'dain_flushed.png', variant: 'lights-off' },
        day4_adult_counteroffer_accept_seoyeon: { bg: 'top_school.png', char: 'seyoun_flushed.png' },
        day4_adult_counteroffer_accept_dain: { bg: 'gym.png', char: 'dain_flushed.png', variant: 'lights-off' },
        day4_adult_counteroffer_accept_yuna: { bg: 'yuna_hideout.png', char: 'yuna_flushed.png' }
    };
    const retiredTemptationIds = ['event_temptation_seoyeon', 'event_temptation_yuna', 'event_temptation_dain'];
    for (const [sceneId, scene] of Object.entries(scenes)) {
        assert.doesNotMatch(scene.background || '', /event_temptation_/, `${sceneId} must not reference retired temptation CG`);
    }
    const gdSource = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'gallery-data.js'), 'utf8');
    const gdCtx = { window: {} };
    vm.runInNewContext(gdSource, gdCtx, { filename: 'gallery-data.js' });
    const configSource = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'modules', 'config.js'), 'utf8');
    const registeredIds = vm.runInNewContext(configSource.match(/const REGISTERED_CG_IDS = new Set\(\[[\s\S]*?\]\);/)[0] + '\n[...REGISTERED_CG_IDS]');
    for (const cgId of retiredTemptationIds) {
        assert.equal(gdCtx.window.GalleryData.RETIRED_CG_IDS.includes(cgId), true, `${cgId} must be retired`);
        assert.equal(gdCtx.window.GalleryData.getAllCGIds().has(cgId), false, `${cgId} must not appear in gallery`);
        assert.equal(registeredIds.includes(cgId), false, `${cgId} must not be in REGISTERED_CG_IDS`);
    }

    for (const [sceneId, expected] of Object.entries(acceptanceScenes)) {
        assert.equal(scenes[sceneId].background, `assets/images/background/${expected.bg}`);
        assert.equal(scenes[sceneId].character, `assets/images/characters/${expected.char}`, `${sceneId} must show standing flushed sprite`);
        if (expected.variant) assert.equal(scenes[sceneId].backgroundVariant, expected.variant);

        const incomingChoices = Object.values(scenes)
            .flatMap(scene => scene.choices || [])
            .filter(choice => choice.next === sceneId || choice.affinityBranches?.some(branch => branch.next === sceneId));
        const expectedIncoming = sceneId.startsWith('day4_adult_counteroffer_accept_') ? 2 : 1;
        assert.equal(incomingChoices.length, expectedIncoming, `${sceneId} acceptance entry count drifted`);
        for (const incomingChoice of incomingChoices) {
            assert.ok(
                incomingChoice.setFlags?.some(flag => /^day4_took_.+_counteroffer$/.test(flag)),
                `${sceneId} must be gated by an accepted counteroffer`
            );
            assert.equal(incomingChoice.next, sceneId, `${sceneId} must follow acceptance at any affinity`);
            assert.equal(incomingChoice.affinityBranches, undefined, `${sceneId} must not recheck rival affinity`);
            assert.equal(incomingChoice.affinityChar, undefined);
        }
    }
});

test('accepted temptations damage trust in two causal stages when the lead sees the notification', () => {
    const cases = [
        ['wall_seo_glimpse_2', 'Seoyeon', 'morning5_caught_seoyeon_by_dain', 'morning5_caught_seoyeon_honest', 'morning5_caught_seoyeon_lie'],
        ['wall_seo_yuna_tempt_2', 'Seoyeon', 'morning5_caught_seoyeon_by_yuna', 'morning5_caught_seoyeon_honest', 'morning5_caught_seoyeon_lie'],
        ['wall_dain_seo_tempt_2', 'Dain', 'morning5_caught_dain_by_seoyeon', 'morning5_caught_dain_honest', 'morning5_caught_dain_lie'],
        ['wall_dain_glimpse_4_c', 'Dain', 'morning5_caught_dain_by_yuna', 'morning5_caught_dain_honest', 'morning5_caught_dain_lie'],
        ['wall_yuna_glimpse_3_b', 'Yuna', 'morning5_caught_yuna_by_seoyeon', 'morning5_caught_yuna_honest', 'morning5_caught_yuna_lie'],
        ['wall_yuna_dain_tempt_2', 'Yuna', 'morning5_caught_yuna_by_dain', 'morning5_caught_yuna_honest', 'morning5_caught_yuna_lie']
    ];
    const localizedCopies = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy);

    assert.deepEqual(
        scenes.morning5_temptation_counteroffer_branch.branches.map(branch => branch.condition || 'fallback'),
        ['day4_counteroffer_target_teacher', 'day4_counteroffer_target_nurse', 'day4_took_seoyeon_counteroffer', 'day4_took_yuna_counteroffer', 'day4_took_dain_counteroffer', 'fallback']
    );
    assert.deepEqual(scenes.morning5_temptation_discovery_branch.branches, [
        { condition: 'day4_counteroffer_penalty_deferred', next: 'morning5_temptation_counteroffer_branch' },
        { next: 'morning5_committed_start' }
    ]);

    for (const [acceptSceneId, lead, caughtSceneId, honestNext, lieNext] of cases) {
        const acceptance = scenes[acceptSceneId].choices[1];
        const caught = scenes[caughtSceneId];
        assert.equal(acceptance.stats[lead].affinity, -10, `${acceptSceneId} must apply only the unanswered-message hurt`);
        assert.equal(caught.choices.length, 4, `${caughtSceneId} must allow honesty, a lie, and two deceptive traps`);
        assert.equal(caught.choices[0].next, honestNext);
        assert.equal(caught.choices[0].stats[lead].affinity, -40);
        assert.equal(caught.choices[1].next, lieNext);
        assert.equal(caught.choices[1].stats[lead].affinity, -50);
        assert.equal(acceptance.stats[lead].affinity + caught.choices[0].stats[lead].affinity, -50);
        assert.equal(acceptance.stats[lead].affinity + caught.choices[1].stats[lead].affinity, -60);

        for (const copy of localizedCopies) {
            assert.equal(copy[caughtSceneId]?.choices?.length, 4, `${caughtSceneId} choices must exist in every locale`);
            assert.ok(copy[honestNext]?.text, `${honestNext} text must exist in every locale`);
            assert.ok(copy[lieNext]?.text, `${lieNext} text must exist in every locale`);
        }
    }

    const adultCases = [
        ['day4_teacher_seoyeon_counteroffer', 'Teacher', 'morning5_caught_teacher_counteroffer', 'morning5_caught_teacher_honest', 'morning5_caught_teacher_lie'],
        ['day4_teacher_dain_counteroffer', 'Teacher', 'morning5_caught_teacher_counteroffer', 'morning5_caught_teacher_honest', 'morning5_caught_teacher_lie'],
        ['day4_teacher_yuna_counteroffer', 'Teacher', 'morning5_caught_teacher_counteroffer', 'morning5_caught_teacher_honest', 'morning5_caught_teacher_lie'],
        ['day4_nurse_seoyeon_counteroffer', 'Nurse', 'morning5_caught_nurse_counteroffer', 'morning5_caught_nurse_honest', 'morning5_caught_nurse_lie'],
        ['day4_nurse_dain_counteroffer', 'Nurse', 'morning5_caught_nurse_counteroffer', 'morning5_caught_nurse_honest', 'morning5_caught_nurse_lie'],
        ['day4_nurse_yuna_counteroffer', 'Nurse', 'morning5_caught_nurse_counteroffer', 'morning5_caught_nurse_honest', 'morning5_caught_nurse_lie']
    ];
    for (const [acceptSceneId, lead, caughtSceneId, honestNext, lieNext] of adultCases) {
        const acceptance = scenes[acceptSceneId].choices[1];
        const caught = scenes[caughtSceneId];
        assert.equal(acceptance.stats[lead].affinity, -10);
        assert.equal(caught.choices[0].stats[lead].affinity, -40);
        assert.equal(caught.choices[1].stats[lead].affinity, -50);
        assert.equal(acceptance.stats[lead].affinity + caught.choices[0].stats[lead].affinity, -50);
        assert.equal(acceptance.stats[lead].affinity + caught.choices[1].stats[lead].affinity, -60);
        for (const copy of localizedCopies) {
            assert.equal(copy[acceptSceneId]?.choices?.length, 4, `${acceptSceneId} choices must exist in every locale`);
            assert.equal(copy[caughtSceneId]?.choices?.length, 4, `${caughtSceneId} choices must exist in every locale`);
            assert.ok(copy[honestNext]?.text, `${honestNext} text must exist in every locale`);
            assert.ok(copy[lieNext]?.text, `${lieNext} text must exist in every locale`);
        }
    }

    const rankedRivals = [
        ...scenes.wall_seo_rival_rank.rankedRivalBranches,
        ...scenes.wall_dain_rival_rank.rankedRivalBranches,
        ...scenes.wall_yuna_rival_rank.rankedRivalBranches
    ].map(branch => branch.character);
    assert.equal(rankedRivals.includes('Teacher'), false);
    assert.equal(rankedRivals.includes('Nurse'), false);
});

test('bittersweet CGs are localized in every gallery and temptation CGs are retired', () => {
    const source = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'gallery-data.js'), 'utf8');
    const context = { window: {} };
    vm.runInNewContext(source, context, { filename: 'gallery-data.js' });
    const retiredIds = [
        'event_temptation_seoyeon',
        'event_temptation_yuna',
        'event_temptation_dain'
    ];
    const cgIds = [
        'ending_bittersweet_teacher',
        'ending_bittersweet_nurse'
    ];

    for (const cgId of retiredIds) {
        assert.equal(context.window.GalleryData.RETIRED_CG_IDS.includes(cgId), true, `${cgId} must be in RETIRED_CG_IDS`);
    }
    for (const locale of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        for (const cgId of retiredIds) {
            assert.equal(Boolean(context.window.GalleryData.getCG(locale, cgId)), false, `${locale}:${cgId} must be hidden from gallery`);
        }
        for (const cgId of cgIds) {
            const entry = context.window.GalleryData.getCG(locale, cgId);
            assert.ok(entry, `${locale}:${cgId} must be present in the gallery`);
            assert.ok(entry.name && entry.description && entry.unlockHint, `${locale}:${cgId} copy must be complete`);
            assert.equal(fs.existsSync(path.join(ROOT, entry.file)) || Boolean(registeredSource(ROOT, entry.file)), true, `${cgId} image must exist`);
        }
    }
});

test('competitive scenes retain both relationship tradeoffs and add two all-negative traps', () => {
    const competitiveScenes = Object.entries(scenes).filter(([, scene]) => scene.competitiveAffinity);
    assert.ok(competitiveScenes.length > 0, 'at least one competitive choice scene must exist');

    for (const [sceneId, scene] of competitiveScenes) {
        assert.equal(scene.choices?.length, 4, `${sceneId} must expose four choices`);
        for (const choice of scene.choices.slice(0, 2)) {
            const deltas = Object.values(choice.stats || {})
                .map(stat => Number(stat?.affinity))
                .filter(Number.isFinite);
            assert.equal(deltas.length, 2, `${sceneId} must affect exactly two characters`);
            assert.ok(deltas.some(value => value > 0) && deltas.some(value => value < 0), `${sceneId} must trade affinity between rivals`);
            if (choice.setFlags?.includes('day4_counteroffer_penalty_deferred')) {
                assert.ok(temptationAcceptanceSceneIds.has(sceneId), `${sceneId} is not a registered +8 temptation acceptance`);
                assert.equal(choice, scene.choices[1]);
                assert.deepEqual(deltas.sort((a, b) => a - b), [-10, 8]);
            } else {
                assert.ok(deltas.reduce((sum, value) => sum + value, 0) <= 0, `${sceneId} must not create net affinity`);
            }
        }
        for (const choice of scene.choices.slice(2)) {
            const deltas = Object.values(choice.stats || {})
                .map(stat => Number(stat?.affinity))
                .filter(Number.isFinite);
            assert.equal(deltas.length, 2, `${sceneId} traps must affect both characters`);
            assert.ok(deltas.every(value => value < 0), `${sceneId} traps must reduce both relationships`);
        }
    }
});

test('authored optimal-route choice budgets stay fixed after added group turns', () => {
    const optimalRouteEffects = {
        Seoyeon: [
            ['seoyeon_choice', 0], ['lunch_seo_3'], ['lunch_seo_choice', 0],
            ['lunch2_seo_2b_warm'], ['lunch2_seo_choice', 0], ['after2_seo_1'],
            ['after2_seo_choice1', 0], ['after2_seo_choice2', 0], ['night2_reply_seo_1'],
            ['night2_reply_seo_react_high'], ['morning3_date_seo_choice', 0],
            ['lunch3_give_seo_1'], ['after3_seo_choice', 1], ['night3_dream_seo_bonus'],
            ['date_seo_compliment_choice', 1], ['date_seo_pretty_high'],
            ['wall_seo_hug_choice', 0], ['wall_seo_line_choice', 0],
            ['wall_seo_glimpse_2', 0], ['tour_seo_14']
        ],
        Yuna: [
            ['lunch_yuna_4'], ['lunch_yuna_choice', 0], ['lunch2_yuna_3_yuna'],
            ['lunch2_yuna_choice', 1], ['after2_yuna_2'], ['after2_yuna_choice', 0],
            ['night2_reply_yuna_1_established'], ['night2_reply_yuna_react_high'],
            ['morning3_date_yuna_choice', 0], ['lunch3_give_yuna_1'],
            ['after3_yuna_choice', 1], ['night3_dream_yuna_bonus'],
            ['date_yuna_compliment_choice', 1], ['date_yuna_pretty_high'],
            ['wall_yuna_choice', 0], ['wall_yuna_glimpse_3_b', 0], ['tour_yuna_11']
        ],
        Dain: [
            ['lunch_dain_2'], ['lunch_dain_choice', 0], ['lunch2_dain_2'],
            ['lunch2_dain_choice', 2], ['after2_dain_1'], ['night2_reply_dain_1_established'],
            ['night2_reply_dain_react_high'], ['morning3_date_dain_choice', 0],
            ['lunch3_give_dain_1'], ['after3_dain_choice', 1],
            ['after3_dain_dilemma_final', 1], ['night3_dream_dain_bonus'],
            ['date_dain_pretty_high'], ['wall_dain_choice', 1],
            ['wall_dain_glimpse_4_c', 0], ['tour_dain_end']
        ],
        Teacher: [
            ['after_hidden_homeroom_choice', 1], ['after_homeroom_honest_choice2', 0],
            ['hidden_homeroom_d2_choice1', 0], ['hidden_homeroom_d2_choice2', 0],
            ['hidden_homeroom_d3_choice', 0], ['hidden_homeroom_d3_reveal_choice', 0],
            ['hidden_homeroom_d4_choice', 0], ['hidden_homeroom_d4_cafe_choice', 0],
            ['hidden_homeroom_d5_choice', 1], ['hidden_homeroom_d5_8']
        ],
        Nurse: [
            ['after_nurse_enter_2'], ['after_nurse_enter_choice', 0],
            ['hidden_nurse_d2_choice1', 0], ['hidden_nurse_d2_choice2', 0],
            ['hidden_nurse_d3_choice1', 0], ['hidden_nurse_d3_choice2', 0],
            ['hidden_nurse_d4_morning_choice', 0], ['hidden_nurse_d4_name_choice', 0],
            ['hidden_nurse_d4_choice', 0], ['hidden_nurse_d5_choice', 0],
            ['hidden_nurse_d5_7']
        ]
    };

    const expectedTotals = { Seoyeon: 71, Yuna: 71, Dain: 72, Teacher: 69, Nurse: 69 };
    for (const [character, effects] of Object.entries(optimalRouteEffects)) {
        const total = effects.reduce((sum, [sceneId, choiceIndex]) => {
            const source = Number.isInteger(choiceIndex) ? scenes[sceneId]?.choices?.[choiceIndex] : scenes[sceneId];
            const affinity = Number(source?.stats?.[character]?.affinity);
            assert.ok(Number.isFinite(affinity) && affinity > 0, `${sceneId} must grant ${character} positive affinity`);
            return sum + affinity;
        }, 0);
        assert.equal(total, expectedTotals[character], `${character} optimal authored route budget drifted`);
    }

    assert.equal(scenes.after2_seo_1.stats.Seoyeon.affinity, 3);
    assert.equal(scenes.after2_yuna_2.stats.Yuna.affinity, 3);
    assert.equal(scenes.after2_dain_1.stats.Dain.affinity, 3);
    assert.equal(scenes.hidden_homeroom_d2_choice1.choices[0].stats.Teacher.affinity, 5);
    assert.equal(scenes.hidden_nurse_d2_choice1.choices[0].stats.Nurse.affinity, 5);
    assert.equal(scenes.after3_seo_choice.choices[1].stats.Seoyeon.affinity, 9);
    assert.equal(scenes.wall_seo_line_choice.choices[0].stats.Seoyeon.affinity, 6);
    assert.equal(scenes.wall_seo_line_choice.choices[1].stats.Seoyeon.affinity, 6);
    assert.equal(scenes.wall_seo_glimpse_2.choices[0].stats.Seoyeon.affinity, 3);
    assert.equal(scenes.tour_seo_14.stats.Seoyeon.affinity, 1);
    assert.equal(scenes.tour_yuna_11.stats.Yuna.affinity, 1);
    assert.equal(scenes.tour_dain_end.stats.Dain.affinity, 3);
    assert.equal(scenes.after3_yuna_choice.choices[1].stats.Yuna.affinity, 10);
    assert.equal(scenes.wall_yuna_choice.choices[0].stats.Yuna.affinity, 4);
    assert.equal(scenes.after3_dain_choice.choices[1].stats.Dain.affinity, 10);
    assert.equal(scenes.hidden_homeroom_d3_choice.choices[0].stats.Teacher.affinity, 6);
    assert.equal(scenes.hidden_nurse_d3_choice1.choices[0].stats.Nurse.affinity, 3);
    assert.ok(scenes.after3_dain_dilemma_final.choices[1].setFlags.includes('dain_planned_nurse_visit'));
    assert.equal(scenes.after3_dain_dilemma_final.choices[1].setFlags.includes('ignored_dain_knee'), false);
    assert.equal(korean.after3_dain_dilemma_final.choices[1], '알겠어. 네가 직접 말해. 대신 보건실엔 같이 갈게.');
    assert.equal(korean.after3_dain_choice1_react3.text, "*다인이 벤치 위에 놓인 내 손등을 뜨거운 손으로 살며시 덮는다.* 나 보건실 갈 때 문 앞까지만이라도 꼭 같이 있어 줘.");
    assert.equal(scenes.wall_dain_choice.choices[1].stats.Dain.affinity, 5);
    assert.equal(scenes.hidden_homeroom_d4_choice.choices[0].stats.Teacher.affinity, 5);
    assert.equal(scenes.hidden_homeroom_d4_cafe_choice.choices[0].stats.Teacher.affinity, 7);
    assert.equal(scenes.hidden_homeroom_d5_choice.choices[1].stats.Teacher.affinity, 9);
    assert.equal(scenes.hidden_nurse_d4_name_choice.choices[0].stats.Nurse.affinity, 4);
    assert.equal(scenes.hidden_nurse_d4_choice.choices[0].stats.Nurse.affinity, 5);
    assert.equal(scenes.hidden_nurse_d5_choice.choices[0].stats.Nurse.affinity, 5);
    assert.equal(scenes.hidden_homeroom_d5_8.stats.Teacher.affinity, 10);
    assert.equal(scenes.hidden_nurse_d5_7.stats.Nurse.affinity, 10);
    assert.equal(scenes.hidden_nurse_d5_7_both.stats.Nurse.affinity, 10);
});

test('every after-ending free-talk scene locks affinity changes', () => {
    const endingFreeTalkScenes = Object.entries(scenes).filter(([sceneId, scene]) => (
        /^day5_(?:seo|yuna|dain|teacher|nurse)_ending_freetalk_(?!intro|router)/.test(sceneId)
        && scene?.type === 'free_talk'
    ));

    assert.equal(endingFreeTalkScenes.length, 23);
    for (const [sceneId, scene] of endingFreeTalkScenes) {
        assert.equal(scene.affinityLocked, true, `${sceneId} must not change affinity`);
    }
});

test('personal free-talk routes keep earning positive affinity without a lifetime cap', () => {
    const personalFreeTalkRoutes = {
        Seoyeon: ['lunch_seo_freetalk', 'night2_seo_freetalk', 'after3_seo_freetalk', 'wall_seo_freetalk'],
        Yuna: ['lunch_yuna_freetalk', 'night2_yuna_freetalk', 'after3_yuna_freetalk', 'wall_yuna_freetalk'],
        Dain: ['lunch_dain_freetalk', 'night2_dain_freetalk', 'after3_dain_freetalk', 'wall_dain_freetalk'],
        Teacher: ['after_homeroom_freetalk', 'hidden_homeroom_d2_freetalk', 'hidden_homeroom_d3_freetalk', 'hidden_homeroom_d4_freetalk'],
        Nurse: ['after_nurse_freetalk', 'hidden_nurse_d2_freetalk', 'hidden_nurse_d3_freetalk', 'hidden_nurse_d4_freetalk'],
        Haeun: ['haeun_freetalk']
    };
    const authoredMaximum = { Seoyeon: 71, Yuna: 71, Dain: 72, Teacher: 69, Nurse: 69, Haeun: 0 };
    const expectedBalance = {
        Seoyeon: { authored: 71, freeTalk: 36, theoretical: 107, stored: 100 },
        Yuna: { authored: 71, freeTalk: 36, theoretical: 107, stored: 100 },
        Dain: { authored: 72, freeTalk: 36, theoretical: 108, stored: 100 },
        Teacher: { authored: 69, freeTalk: 36, theoretical: 105, stored: 100 },
        Nurse: { authored: 69, freeTalk: 36, theoretical: 105, stored: 100 },
        Haeun: { authored: 0, freeTalk: 15, theoretical: 15, stored: 15 }
    };

    const actualBalance = {};
    for (const [character, sceneIds] of Object.entries(personalFreeTalkRoutes)) {
        const turns = sceneIds.reduce((sum, sceneId) => {
            const scene = scenes[sceneId];
            assert.equal(scene?.type, 'free_talk', `${sceneId} must remain a personal free-talk scene`);
            assert.ok(Number.isInteger(scene.maxTurns) && scene.maxTurns > 0, `${sceneId} must have a positive turn limit`);
            return sum + scene.maxTurns;
        }, 0);

        let affinity = 0;
        for (let turn = 0; turn < turns; turn += 1) {
            const gain = freeTalkCore.normalizeStoryFreeTalkAffinityChange(5, affinity);
            affinity += gain;
        }

        const authored = authoredMaximum[character];
        const theoretical = authored + affinity;
        actualBalance[character] = {
            authored,
            freeTalk: affinity,
            theoretical,
            stored: Math.min(100, theoretical)
        };
    }

    assert.deepEqual(actualBalance, expectedBalance);
});

test('optimal routes keep the flat +3 per-turn budget and a 100 ending threshold after affinity-locked ending free talk', () => {
    const routes = {
        Seoyeon: [
            ['authored', 10], ['free', 'lunch_seo_freetalk'],
            ['authored', 21], ['group', 'after2_group_seoyeon_companion'],
            ['authored', 3], ['free', 'night2_seo_freetalk'],
            ['authored', 17], ['free', 'after3_seo_freetalk'], ['group', 'after3_group_teacher_companion'],
            ['authored', 1],
            ['authored', 18], ['free', 'wall_seo_freetalk'],
            ['authored', 1], ['ending'], ['free', 'day5_seo_ending_freetalk_perfect']
        ],
        Yuna: [
            ['authored', 8], ['free', 'lunch_yuna_freetalk'],
            ['authored', 19], ['group', 'after2_group_yuna_companion'],
            ['authored', 5], ['free', 'night2_yuna_freetalk'],
            ['authored', 19], ['free', 'after3_yuna_freetalk'], ['group', 'after3_group_teacher_companion'],
            ['authored', 4],
            ['authored', 15], ['free', 'wall_yuna_freetalk'],
            ['authored', 1], ['ending'], ['free', 'day5_yuna_ending_freetalk_perfect']
        ],
        Dain: [
            ['authored', 13], ['free', 'lunch_dain_freetalk'],
            ['authored', 13], ['group', 'after2_group_dain_companion'],
            ['authored', 6], ['free', 'night2_dain_freetalk'],
            ['authored', 23], ['free', 'after3_dain_freetalk'], ['group', 'after3_group_teacher_companion'],
            ['authored', 2],
            ['authored', 12], ['free', 'wall_dain_freetalk'],
            ['authored', 3], ['ending'], ['free', 'day5_dain_ending_freetalk_perfect']
        ],
        Teacher: [
            ['authored', 14], ['free', 'after_homeroom_freetalk'],
            ['authored', 11], ['free', 'hidden_homeroom_d2_freetalk'], ['group', 'after2_group_seoyeon_companion'],
            ['authored', 13], ['free', 'hidden_homeroom_d3_freetalk'], ['group', 'after3_group_teacher_companion'],
            ['authored', 12], ['free', 'hidden_homeroom_d4_freetalk'],
            ['authored', 19], ['ending'], ['free', 'day5_teacher_ending_freetalk_perfect']
        ],
        Nurse: [
            ['authored', 14], ['free', 'after_nurse_freetalk'],
            ['authored', 11], ['free', 'hidden_nurse_d2_freetalk'], ['group', 'after2_group_seoyeon_companion'],
            ['authored', 12], ['free', 'hidden_nurse_d3_freetalk'], ['group', 'after3_group_nurse_companion'],
            ['authored', 17], ['free', 'hidden_nurse_d4_freetalk'],
            ['authored', 15], ['ending'], ['free', 'day5_nurse_ending_freetalk_perfect']
        ]
    };
    // The reduced +2 cap at affinity 90+ was removed (2026-10-02): every turn is capped at +3 at every affinity level.
    const expected = {
        Seoyeon: { authored: 71, freeTalk: 54, preEnding: 125, theoretical: 125 },
        Yuna: { authored: 71, freeTalk: 54, preEnding: 125, theoretical: 125 },
        Dain: { authored: 72, freeTalk: 54, preEnding: 126, theoretical: 126 },
        Teacher: { authored: 69, freeTalk: 54, preEnding: 123, theoretical: 123 },
        Nurse: { authored: 69, freeTalk: 54, preEnding: 123, theoretical: 123 }
    };

    for (const [character, steps] of Object.entries(routes)) {
        let affinity = 0;
        let authored = 0;
        let freeTalk = 0;
        let preEnding = null;

        for (const [type, value] of steps) {
            if (type === 'authored') {
                authored += value;
                affinity += value;
                continue;
            }
            if (type === 'ending') {
                preEnding = affinity;
                continue;
            }

            const scene = scenes[value];
            assert.equal(scene?.type, type === 'group' ? 'group_free_talk' : 'free_talk', `${value} type drifted`);
            assert.ok(Number.isInteger(scene.maxTurns) && scene.maxTurns > 0, `${value} must have a positive turn limit`);
            for (let turn = 0; turn < scene.maxTurns; turn += 1) {
                const gain = scene.affinityLocked === true
                    ? 0
                    : freeTalkCore.normalizeStoryFreeTalkAffinityChange(type === 'group' ? 3 : 5, affinity);
                affinity += gain;
                freeTalk += gain;
            }
        }

        assert.equal(authored, expected[character].authored, `${character} authored route total drifted`);
        assert.equal(freeTalk, expected[character].freeTalk, `${character} combined free-talk maximum drifted`);
        assert.equal(preEnding, expected[character].preEnding, `${character} pre-ending maximum drifted`);
        assert.ok(preEnding >= 100, `${character} must be able to reach the perfect ending threshold`);
        assert.equal(affinity, expected[character].theoretical, `${character} theoretical maximum drifted`);
        assert.equal(Math.min(100, affinity), 100, `${character} stored affinity must cap at 100`);
    }
});

test('all five character routes share the 100/60/40/bittersweet ending tiers', () => {
    const routeChecks = [
        ['ending_aff_check_seo', 'Seoyeon', ['perfect_seo_1', 'true_seo_1', 'day5_ending_good', 'bitter_seo_1']],
        ['ending_aff_check_yuna', 'Yuna', ['perfect_yuna_1', 'true_yuna_1', 'day5_ending_good', 'bitter_yuna_1']],
        ['ending_aff_check_dain', 'Dain', ['perfect_dain_1', 'true_dain_1', 'day5_ending_good', 'bitter_dain_1']],
        ['hidden_perfect_homeroom_check', 'Teacher', ['hidden_perfect_homeroom_1', 'hidden_true_homeroom_1', 'hidden_good_homeroom_1', 'hidden_bitter_homeroom_1']],
        ['hidden_perfect_nurse_check', 'Nurse', ['hidden_perfect_nurse_1', 'hidden_true_nurse_1', 'hidden_good_nurse_1', 'hidden_bitter_nurse_1']]
    ];

    for (const [sceneId, character, targets] of routeChecks) {
        const scene = scenes[sceneId];
        assert.equal(scene?.affinityChar, character, `${sceneId} must evaluate ${character}`);
        assert.deepEqual(
            scene.affinityBranches.map(branch => [branch.minAffinity, branch.next]),
            [[100, targets[0]], [60, targets[1]], [40, targets[2]], [-100, targets[3]]],
            `${sceneId} ending thresholds drifted`
        );
        assert.equal(scene.next, targets[3], `${sceneId} must default to the bittersweet route`);
    }
});

test('ranked rival routing selects the strongest rival without checking the lead rank', () => {
    const affinities = { Seoyeon: 80, Dain: 50, Yuna: 70 };
    const renderer = createSceneRenderer(affinities);

    assert.equal(renderer.resolveNextScene(scenes.wall_seo_rival_rank), 'wall_seo_yuna_tempt_1');
    affinities.Dain = 70;
    assert.equal(renderer.resolveNextScene(scenes.wall_seo_rival_rank), 'wall_seo_glimpse_1', 'authored order must break rival ties');

    Object.assign(affinities, { Seoyeon: 70, Dain: 80, Yuna: 60 });
    assert.equal(renderer.resolveNextScene(scenes.wall_dain_rival_rank), 'wall_dain_seo_tempt_1');
    Object.assign(affinities, { Seoyeon: 60, Dain: 70, Yuna: 80 });
    assert.equal(renderer.resolveNextScene(scenes.wall_yuna_rival_rank), 'wall_yuna_dain_tempt_1');

    Object.assign(affinities, { Seoyeon: 59, Dain: -1, Yuna: -30 });
    assert.equal(renderer.resolveNextScene(scenes.wall_seo_rival_rank), 'wall_seo_glimpse_1', 'negative affinity must not block temptation entry');
    Object.assign(affinities, { Seoyeon: 80, Dain: 0, Yuna: -20 });
    assert.equal(renderer.resolveNextScene(scenes.wall_seo_rival_rank), 'wall_seo_glimpse_1', 'a rival at zero must satisfy the threshold');
    Object.assign(affinities, { Seoyeon: 50, Dain: 80, Yuna: 30 });
    assert.equal(renderer.resolveNextScene(scenes.wall_seo_rival_rank), 'wall_seo_glimpse_1', 'a nonnegative rival may tempt a lower-ranked route lead');

    Object.assign(affinities, { Seoyeon: 50, Dain: 80, Yuna: 70 });
    assert.equal(renderer.resolveNextScene(scenes.wall_seo_rival_rank), 'wall_seo_glimpse_1', 'the route lead rank must not block the strongest rival');

    Object.assign(affinities, { Seoyeon: 80, Dain: -1, Yuna: -10 });
    assert.equal(renderer.resolveNextScene(scenes.wall_seo_rival_rank), 'wall_seo_glimpse_1', 'negative rivals must still enter the offer scene');
});

test('day-five continuity keeps availability, history, affinity, and final choice separate', () => {
    const acceptedHidden = createSceneRenderer({}, {
        homeroom_day5: true,
        day4_confession_accepted: true,
        route_seoyeon: true
    });
    assert.equal(acceptedHidden.resolveNextScene(scenes.after5_hidden_route_choice_check), 'ending_start');
    assert.equal(acceptedHidden.resolveNextScene(scenes.ending_start), 'ending_affinity_check');

    const waitedHidden = createSceneRenderer({}, { homeroom_day5: true, day4_waited: true, route_seoyeon: true });
    assert.equal(waitedHidden.resolveNextScene(scenes.after5_hidden_route_choice_check), 'after5_hidden_route_choice');
    assert.equal(scenes.after5_hidden_route_choice.choices.length, 3);
    assert.equal(scenes.after5_hidden_route_choice.choices[0].condition, undefined);
    assert.deepEqual([...scenes.after5_hidden_route_choice.choices[1].setFlags], ['hidden_route_chosen_teacher']);
    assert.deepEqual([...scenes.after5_hidden_route_choice.choices[2].setFlags], ['hidden_route_chosen_nurse']);

    const teacherChosen = createSceneRenderer({}, {
        homeroom_day5: true,
        day4_waited: true,
        hidden_route_chosen_teacher: true
    });
    assert.equal(teacherChosen.resolveNextScene(scenes.ending_start), 'hidden_perfect_homeroom_check');
    const nurseChosen = createSceneRenderer({}, {
        nurse_day5: true,
        day4_waited: true,
        hidden_route_chosen_nurse: true
    });
    assert.equal(nurseChosen.resolveNextScene(scenes.ending_start), 'hidden_perfect_nurse_check');

    for (const [character, sceneId, highNext, regularNext] of [
        ['Seoyeon', 'after5_farewell_seo_affinity_check', 'after5_farewell_seo_high_1', 'after5_farewell_seo_2'],
        ['Yuna', 'after5_farewell_yuna_affinity_check', 'after5_farewell_yuna_high_1', 'after5_farewell_yuna_2'],
        ['Dain', 'after5_farewell_dain_affinity_check', 'after5_farewell_dain_high_1', 'after5_farewell_dain_2']
    ]) {
        assert.equal(createSceneRenderer({ [character]: 80 }).resolveNextScene(scenes[sceneId]), highNext);
        assert.equal(createSceneRenderer({ [character]: 79 }).resolveNextScene(scenes[sceneId]), regularNext);
    }

    for (const [route, character] of [['seo', 'seoyeon'], ['dain', 'dain'], ['yuna', 'yuna']]) {
        const historyScene = scenes[`after5_last_chance_${route}_history_check`];
        assert.equal(
            createSceneRenderer({}, { [`postponed_${character}`]: true }).resolveNextScene(historyScene),
            `after5_last_chance_${route}_postponed`
        );
        assert.equal(
            createSceneRenderer({}, { [`day4_tentative_${character}`]: true }).resolveNextScene(historyScene),
            `after5_last_chance_${route}_tentative`
        );
        assert.equal(
            createSceneRenderer({}, { [`day4_distance_${character}`]: true }).resolveNextScene(historyScene),
            `after5_last_chance_${route}_distance`
        );
        const affChar = character === 'seoyeon' ? 'Seoyeon' : character === 'yuna' ? 'Yuna' : 'Dain';
        const affCheck = scenes[`after5_last_chance_${route}_aff_check`];
        assert.equal(
            createSceneRenderer({ [affChar]: 12 }, { [`route_${character}`]: true, [`postponed_${character}`]: true })
                .resolveNextScene(scenes.after5_last_chance_route_check),
            `after5_last_chance_${route}_aff_check`
        );
        assert.equal(createSceneRenderer({ [affChar]: 12 }).resolveNextScene(affCheck), `after5_last_chance_${route}_low_1`);
        assert.equal(createSceneRenderer({ [affChar]: 50 }).resolveNextScene(affCheck), `after5_last_chance_${route}_history_check`);
        assert.equal(scenes[`after5_last_chance_${route}_postponed`].next, route === 'seo' ? 'after5_last_chance_2_b' : route === 'dain' ? 'after5_last_chance_2_k' : 'after5_last_chance_yuna_1');
    }

    assert.equal(createSceneRenderer({ Teacher: 60 }).resolveNextScene(scenes.after5_hidden_teacher_affinity_check), 'after5_hidden_teacher_high');
    assert.equal(createSceneRenderer({ Teacher: 40 }).resolveNextScene(scenes.after5_hidden_teacher_affinity_check), 'after5_hidden_teacher_mid');
    assert.equal(createSceneRenderer({ Nurse: 39 }).resolveNextScene(scenes.after5_hidden_nurse_affinity_check), 'after5_hidden_nurse_low');
    assert.equal(createSceneRenderer({ Nurse: -1 }).resolveNextScene(scenes.after5_hidden_nurse_affinity_check), 'after5_hidden_nurse_low');
    assert.equal(createSceneRenderer({ Nurse: -25 }).resolveNextScene(scenes.after5_hidden_nurse_affinity_check), 'after5_hidden_nurse_neg');
    assert.equal(createSceneRenderer({ Teacher: -1 }).resolveNextScene(scenes.after5_hidden_teacher_affinity_check), 'after5_hidden_teacher_low');
    assert.equal(createSceneRenderer({ Teacher: -25 }).resolveNextScene(scenes.after5_hidden_teacher_affinity_check), 'after5_hidden_teacher_neg');

    assert.equal(scenes.morning5_counteroffer_group_talk.next, 'morning5_counteroffer_choice');
    assert.deepEqual(
        scenes.morning5_counteroffer_choice.choices.map(choice => choice.setFlags[0]),
        ['day5_counteroffer_choice_lead', 'day5_counteroffer_choice_tempter', 'day5_counteroffer_choice_neither']
    );
    assert.deepEqual(
        scenes.ending_counteroffer_bitter.branches.slice(0, 3).map(branch => branch.condition),
        ['day5_counteroffer_choice_lead', 'day5_counteroffer_choice_tempter', 'day5_counteroffer_choice_neither']
    );

    const requiredCopy = [
        'day4_adult_counteroffer_accept_seoyeon',
        'morning5_counteroffer_choice',
        'after5_farewell_seo_high_2',
        'after5_hidden_teacher_high',
        'after5_last_chance_yuna_distance',
        'after5_hidden_return_to_park',
        'ending_counteroffer_choice_neither'
    ];
    for (const locale of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        const localized = loadLocaleCopy(locale);
        for (const sceneId of requiredCopy) {
            assert.ok(localized[sceneId]?.text?.trim(), `${locale}:${sceneId} must be localized`);
        }
    }
});

test('live affinity guards enforce relationship thresholds and provide localized exits', () => {
    const guardedEntries = [
        ['hidden_homeroom_d2_1', 'Teacher', 0, 'hidden_homeroom_d2_skip'],
        ['hidden_nurse_d2_1', 'Nurse', 0, 'hidden_nurse_d2_skip'],
        ['hidden_homeroom_d3_1', 'Teacher', 0, 'hidden_homeroom_d3_skip'],
        ['hidden_nurse_d3_1', 'Nurse', 0, 'hidden_nurse_d3_skip'],
        ['morning3_date_seo_1', 'Seoyeon', 20, 'morning3_date_seo_skip'],
        ['morning3_date_dain_1', 'Dain', 20, 'morning3_date_dain_skip'],
        ['morning3_date_yuna_1', 'Yuna', 20, 'morning3_date_yuna_skip'],
        ['hidden_homeroom_d4_1', 'Teacher', 0, 'hidden_homeroom_d4_skip'],
        ['hidden_nurse_d4_morning_1', 'Nurse', 0, 'hidden_nurse_d4_skip'],
        ['hidden_nurse_d4_1', 'Nurse', 0, 'hidden_nurse_d4_skip'],
        ['date_seo_1', 'Seoyeon', 30, 'date_seo_skip'],
        ['date_yuna_1', 'Yuna', 30, 'date_yuna_skip'],
        ['date_dain_1', 'Dain', 30, 'date_dain_skip'],
        ['confess_seo_2', 'Seoyeon', 0, 'confess_seo_low'],
        ['confess_yuna_1', 'Yuna', 0, 'confess_yuna_low'],
        ['confess_dain_1', 'Dain', 0, 'confess_dain_low'],
        ['night2_msg_dain_specific', 'Dain', -19, 'night2_msg_seo_general'],
        ['night2_msg_seo_specific', 'Seoyeon', -19, 'night2_msg_dain_general'],
        ['night2_msg_yuna_specific', 'Yuna', -19, 'night2_msg_dain_general'],
        ['night2_reply_seo_1', 'Seoyeon', -19, 'night2_reply_seo_react_neg'],
        ['night2_reply_dain_1', 'Dain', -19, 'night2_reply_dain_react_neg'],
        ['night2_reply_yuna_1', 'Yuna', -19, 'night2_reply_yuna_react_neg'],
        ['night2_msg_generic', 'Dain', -19, 'night2_msg_generic_2'],
        ['night2_msg_generic_2', 'Seoyeon', -19, 'night2_msg_generic_3'],
        ['night2_msg_generic_3', 'Yuna', -19, 'night2_msg_7'],
        ['night2_msg_seo_general', 'Seoyeon', -19, 'night2_msg_yuna_general'],
        ['night2_msg_yuna_general', 'Yuna', -19, 'night2_msg_7'],
        ['night2_msg_dain_general', 'Dain', -19, 'night2_msg_seo_general_route'],
        ['night2_msg_seo_general_alt', 'Seoyeon', -19, 'night2_msg_seo_general_alt_gate'],
        ['morning4_seo_msg_1', 'Seoyeon', 30, 'morning4_hidden_check'],
        ['morning4_yuna_msg_1', 'Yuna', 30, 'morning4_hidden_check'],
        ['morning4_dain_msg_1', 'Dain', 30, 'morning4_hidden_check'],
        ['night3_faithful_msg_seo_1', 'Seoyeon', 20, 'night3_dream_1'],
        ['night3_faithful_msg_yuna_1', 'Yuna', 20, 'night3_dream_1'],
        ['night3_faithful_msg_dain_1', 'Dain', 20, 'night3_dream_1'],
        ['hidden_homeroom_d5_1', 'Teacher', 15, 'hidden_homeroom_d5_skip'],
        ['hidden_nurse_d5_1', 'Nurse', 15, 'hidden_nurse_d5_skip'],
        ['tour_seo_1', 'Seoyeon', 40, 'tour_seo_skip'],
        ['tour_yuna_1_check', 'Yuna', 40, 'tour_yuna_skip'],
        ['tour_dain_1_check', 'Dain', 40, 'tour_dain_skip'],
        ['after5_farewell_seo_1', 'Seoyeon', 40, 'after5_farewell_seo_skip'],
        ['after5_farewell_yuna_1', 'Yuna', 40, 'after5_farewell_yuna_skip'],
        ['after5_farewell_dain_1', 'Dain', 40, 'after5_farewell_dain_skip']
    ];
    const localizedCopies = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy);
    const affinities = { Seoyeon: 0, Yuna: 0, Dain: 0, Teacher: 0, Nurse: 0 };
    const renderer = createSceneRenderer(affinities);

    for (const [sceneId, character, minAffinity, fallback] of guardedEntries) {
        const scene = scenes[sceneId];
        assert.deepEqual(scene?.affinityGuard, { character, minAffinity, fallback }, `${sceneId} guard drifted`);

        affinities[character] = minAffinity - 1;
        assert.equal(renderer.resolveAffinityGuard(scene), fallback, `${sceneId} must reject affinity below ${minAffinity}`);
        affinities[character] = minAffinity;
        assert.equal(renderer.resolveAffinityGuard(scene), null, `${sceneId} must allow affinity at ${minAffinity}`);

        for (const copy of localizedCopies) {
            if (scenes[fallback]?.routeBeforeRender) continue;
            assert.ok(copy[fallback]?.name && copy[fallback]?.text, `${fallback} must have complete copy in every locale`);
        }
    }
});

test('date route gates cover automatic, manual, multiple-promise, and saved-entry paths', () => {
    for (const [character, short] of [['Seoyeon', 'seo'], ['Yuna', 'yuna'], ['Dain', 'dain']]) {
        const routeFlag = `route_${character.toLowerCase()}`;
        const promiseFlag = `accepted_${character.toLowerCase()}_date`;
        for (const affinity of [-100, -1, 0, 19, 20, 29, 30, 39, 40, 100]) {
            const flags = { [routeFlag]: true, [promiseFlag]: true, day3_has_multiple_dates: true };
            const renderer = createSceneRenderer({ [character]: affinity }, flags);
            assert.equal(renderer.resolveAffinityGuard(scenes[`morning3_date_${short}_1`]),
                affinity < 20 ? `morning3_date_${short}_skip` : null);
            for (const entry of [`after3_auto_${short}`, `after3_rivals_for_${short}_start`]) {
                assert.equal(renderer.resolveAffinityGuard(scenes[entry]),
                    affinity < 30 ? `after3_${short}_skip` : null, `${entry}/${affinity}`);
            }
            for (const chooser of ['after3_choice', 'after3_multi_choice']) {
                const choice = scenes[chooser].choices.find(option => option.setFlags?.includes(routeFlag));
                assert.ok(choice, `${chooser} must retain the ${character} choice`);
                assert.equal(renderer.resolveAffinityGuard(scenes[choice.next]),
                    affinity < 30 ? `after3_${short}_skip` : null);
            }
            if (affinity < 30) {
                assert.equal(renderer.resolveNextScene(scenes[`after3_${short}_skip`]),
                    affinity < -19 ? `after3_${short}_neg_1` : `after3_${short}_low_1`,
                    `after3_${short}_skip/${affinity}`);
            }
            assert.equal(renderer.resolveAffinityGuard(scenes[`date_${short}_1`]),
                affinity < 30 ? `date_${short}_skip` : null);
            if (affinity < 30) {
                assert.equal(
                    renderer.resolveNextScene(scenes[`date_${short}_tier_check`]),
                    affinity < -19 ? `date_${short}_neg` : `date_${short}_low`,
                    'Continuing an old saved date entry must still check the live score'
                );
            }
        }
        const refusal = scenes[`after3_${short}_low_1`];
        assert.ok(refusal.clearFlags.includes(routeFlag));
        assert.ok(refusal.clearFlags.includes(promiseFlag));
        assert.equal(refusal.next, 'after3_final');
        assert.equal(refusal.stats, undefined, 'A failed route must not penalize the other characters');
        const negativeRefusal = scenes[`after3_${short}_neg_1`];
        assert.ok(negativeRefusal.clearFlags.includes(routeFlag));
        assert.ok(negativeRefusal.clearFlags.includes(promiseFlag));
        assert.equal(negativeRefusal.next, 'after3_final');
        assert.equal(negativeRefusal.stats, undefined, 'A failed negative route must not penalize the other characters');
    }
    for (const locale of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        const copy = loadLocaleCopy(locale);
        for (const id of ['after3_choice', 'after3_multi_choice', 'after3_seo_low_1', 'after3_yuna_low_1', 'after3_dain_low_1', 'after3_seo_neg_1', 'after3_yuna_neg_1', 'after3_dain_neg_1']) {
            assert.doesNotMatch(copy[id].text, /\d/, `${locale}:${id} must convey the relationship without numeric notices`);
        }
    }
});

test('a weekend without a date skips messages that assume a date was arranged', () => {
    const renderer = createSceneRenderer({ Seoyeon: 29, Yuna: 0, Dain: 0 });
    assert.equal(scenes.morning4_start.next, 'morning4_date_plan_check');
    assert.equal(renderer.resolveNextScene(scenes.morning4_date_plan_check), 'morning4_fallback_msg');
    assert.equal(scenes.morning4_fallback_msg.next, 'morning4_hidden_check');
    for (const character of ['seoyeon', 'yuna', 'dain']) {
        for (const flag of [`route_${character}`, `accepted_${character}_date`]) {
            assert.equal(createSceneRenderer({}, { [flag]: true }).resolveNextScene(scenes.morning4_date_plan_check), 'morning4_nightmare_check');
        }
    }
});

test('rival affinity is checked before the wall scene and free talk exits cleanly', () => {
    assert.equal(scenes.hidden_nurse_d3_freetalk.next, 'morning3_date_intro_b');
    assert.equal(scenes.morning3_date_intro_b.next, 'morning3_date_seo_1');
    assert.equal(scenes.morning3_date_seo_1.affinityGuard.minAffinity, 20);

    const studentRoutes = [
        ['seoyeon', 'seo'],
        ['dain', 'dain'],
        ['yuna', 'yuna']
    ];
    for (const [route, short] of studentRoutes) {
        const rankId = `wall_${short}_rival_rank`;
        const routeBranch = scenes.day4_student_night_branch.branches.find(branch => branch.condition === `route_${route}`);
        assert.equal(routeBranch.next, `wall_${short}_1`);
        assert.equal(scenes[`wall_${short}_freetalk`].next, 'day4_student_return_home');
        assert.equal(scenes.day4_student_return_home.next, 'day4_hidden_msg_branch');
        assert.equal(scenes[rankId].minLeadAffinity, undefined);
        assert.equal(scenes[rankId].minRivalAffinity, undefined);
        assert.equal(scenes[rankId].leadCharacter, undefined);
        assert.equal(scenes[rankId].maxLeadRank, undefined);
        assert.equal(scenes[rankId].rankedRivalFallback, { seo: 'wall_seo_to_park', dain: 'wall_dain_4', yuna: 'wall_yuna_2' }[short]);
    }

    for (const rankId of ['day4_adult_teacher_student_rank', 'day4_adult_nurse_student_rank']) {
        assert.equal(scenes[rankId].minLeadAffinity, undefined);
        assert.equal(scenes[rankId].minRivalAffinity, undefined);
        assert.equal(scenes[rankId].leadCharacter, undefined);
        assert.equal(scenes[rankId].maxLeadRank, undefined);
        assert.equal(scenes[rankId].rankedRivalFallback, 'day4_student_night_branch');
    }
});

test('distance flags keep declined closeness separate from deferred confessions', () => {
    for (const route of ['seoyeon', 'yuna', 'dain']) {
        const flags = { [`route_${route}`]: true, day4_waited: true, [`day4_distance_${route}`]: true };
        const renderer = createSceneRenderer({ Seoyeon: 100, Yuna: 100, Dain: 100 }, flags);
        assert.equal(renderer.resolveNextScene(scenes.day4_student_night_branch), 'day4_night_regret');
        flags[`day4_distance_${route}`] = false;
        assert.equal(renderer.resolveNextScene(scenes.day4_student_night_branch), 'day4_waited_night_branch');
        assert.equal(renderer.resolveNextScene(scenes.day4_waited_night_branch), `day4_waited_${route}_invite`);
    }
    const noRoute = createSceneRenderer({}, { day4_waited: true });
    assert.equal(noRoute.resolveNextScene(scenes.day4_waited_night_branch), 'day4_night_regret');
});

test('every eligible day-four route shows the accepted rival CG at any affinity before the next-morning confrontation', () => {
    const routes = [
        ['Seoyeon', 'route_seoyeon', ['Dain', 'Yuna']],
        ['Yuna', 'route_yuna', ['Seoyeon', 'Dain']],
        ['Dain', 'route_dain', ['Seoyeon', 'Yuna']],
        ['Teacher', 'homeroom_day4', ['Seoyeon', 'Dain', 'Yuna']],
        ['Nurse', 'nurse_day4', ['Seoyeon', 'Dain', 'Yuna']]
    ];

    for (const locale of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        const copy = loadLocaleCopy(locale);
        for (const [lead, routeFlag, rivals] of routes) {
            for (const rival of rivals) {
                for (const leadAffinity of [59, 60, 100]) {
                  for (const rivalAffinity of [-100, -9, -8, -1, 0, 100]) {
                    if (rivalAffinity === -100 && rival !== rivals[0]) continue;
                  for (const deferred of [false, true]) {
                    const label = `${locale}/${lead}:${leadAffinity}/${rival}:${rivalAffinity}/deferred:${deferred}`;
                    const affinities = { Seoyeon: -100, Yuna: -100, Dain: -100, Teacher: -100, Nurse: -100 };
                    affinities[lead] = leadAffinity;
                    affinities[rival] = rivalAffinity;
                    const flags = { [routeFlag]: true, day4_confession_accepted: !deferred, day4_waited: deferred };
                    const renderer = createSceneRenderer(affinities, flags, copy);
                    const visited = new Set();
                    let id = 'day4_night_start';
                    while (id !== 'morning5_counteroffer_group_talk') {
                        assert.ok(scenes[id], `${label}: missing scene ${id}`);
                        assert.ok(!visited.has(id), `${label}: loop at ${id}`);
                        visited.add(id);
                        const scene = renderer._applyI18n(scenes[id], id);
                        if (scene.type === 'free_talk') {
                            assert.equal(id, `day4_temptation_${rival.toLowerCase()}_freetalk`, label);
                            assert.equal(scene.maxTurns, 5, label);
                            assert.equal(scene.affinityLocked, false, label);
                            assert.equal(scene.romanticInterlude, true, label);
                        }
                        assert.notEqual(scene.type, 'group_free_talk', `${label}: wrong group at ${id}`);
                        const effect = scene.choices
                            ? scene.choices.find(choice => choice.setFlags?.includes('day4_counteroffer_penalty_deferred')) || scene.choices[0]
                            : scene;
                        if (scene.choices) assert.ok(effect.text?.trim(), `${label}: untranslated choice at ${id}`);
                        if (effect.setFlag) flags[effect.setFlag] = true;
                        for (const flag of effect.clearFlags || []) flags[flag] = false;
                        for (const flag of effect.setFlags || []) flags[flag] = true;
                        for (const [character, stats] of Object.entries(effect.stats || {})) {
                            affinities[character] = Math.max(-100, Math.min(100, affinities[character] + (stats.affinity || 0)));
                        }
                        id = renderer.resolveAffinityGuard(scene) || renderer.resolveNextScene(effect);
                    }
                    assert.equal(flags[`day4_took_${rival.toLowerCase()}_counteroffer`], true, label);
                    assert.equal(flags.day5_confessed_counteroffer, true, label);
                    assert.equal(flags.day4_confession_accepted, !deferred, label);
                    if (deferred && !['Teacher', 'Nurse'].includes(lead)) {
                        const invite = `day4_waited_${lead.toLowerCase()}_invite`;
                        const promise = `day4_waited_${lead.toLowerCase()}_promise`;
                        assert.ok(visited.has(invite) && visited.has(promise), label);
                        const path = [...visited];
                        const offerIndex = path.findIndex(id => scenes[id].choices?.some(choice => choice.setFlags?.includes('day4_counteroffer_penalty_deferred')));
                        assert.ok(path.indexOf(invite) < path.indexOf(promise) && path.indexOf(promise) < offerIndex, label);
                        assert.equal(flags[`day4_night_promised_${lead.toLowerCase()}`], true, label);
                        assert.notEqual(flags[`isDating_${lead}`], true, label);
                        assert.ok(copy[invite]?.text && copy[promise]?.text, label);
                    }
                    const displayedCGs = [...visited]
                        .map(sceneId => scenes[sceneId])
                        .filter(scene => scene.type !== 'free_talk' && /\/event_temptation_/.test(scene.background || ''));
                    assert.equal(displayedCGs.length, 0, `${label}: retired temptation CG must not appear`);
                    const rivalTalkId = `day4_temptation_${rival.toLowerCase()}_freetalk`;
                    const rivalBg = { seoyeon: 'top_school.png', yuna: 'yuna_hideout.png', dain: 'gym.png' }[rival.toLowerCase()];
                    assert.ok(visited.has(rivalTalkId), label);
                    assert.equal(scenes[rivalTalkId].background, `assets/images/background/${rivalBg}`, label);
                    assert.ok(copy[rivalTalkId]?.text?.trim(), `${label}: missing localized interlude scene`);
                    const group = renderer._applyI18n(scenes[id], id);
                    assert.equal(group.type, 'group_free_talk', label);
                    assert.equal(group.groupParticipants, 'counteroffer_confrontation', label);
                    assert.equal(group.text, copy[id].text, label);
                    assert.equal(group.maxTurns, 3, label);
                  }
                  }
                }
            }
        }
    }
});

test('Haeun free talk branches by personal trust before rejoining the Seoyeon route', () => {
    const router = scenes.haeun_affinity_check;
    assert.equal(scenes.haeun_freetalk.next, 'haeun_affinity_check');
    assert.equal(scenes.haeun_freetalk.forcedSexualViolationNext, 'haeun_warn_8b');
    assert.equal(router.routeBeforeRender, true);
    assert.equal(router.affinityChar, 'Haeun');
    assert.deepEqual(
        router.affinityBranches.map(branch => [branch.minAffinity, branch.next]),
        [
            [8, 'haeun_affinity_high_1'],
            [0, 'haeun_affinity_neutral_1'],
            [-100, 'haeun_affinity_low_1']
        ]
    );

    const affinities = { Haeun: 8 };
    const renderer = createSceneRenderer(affinities);
    assert.equal(renderer.resolveNextScene(router), 'haeun_affinity_high_1');
    affinities.Haeun = 0;
    assert.equal(renderer.resolveNextScene(router), 'haeun_affinity_neutral_1');
    affinities.Haeun = -1;
    assert.equal(renderer.resolveNextScene(router), 'haeun_affinity_low_1');
    affinities.Haeun = -25;
    assert.equal(renderer.resolveNextScene(router), 'haeun_affinity_low_1');

    for (const copy of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy)) {
        for (const id of [
            'haeun_affinity_high_1', 'haeun_affinity_high_2',
            'haeun_affinity_neutral_1', 'haeun_affinity_neutral_2',
            'haeun_affinity_low_1', 'haeun_affinity_low_2'
        ]) {
            assert.ok(copy[id]?.name && copy[id]?.text, `${id} must be localized in every language`);
        }
    }
});

test('forced sexual violation aftermath covers every day and resumes every free-talk next scene', () => {
    const gameEngineSource = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'modules', 'GameEngine.js'), 'utf8');
    assert.match(gameEngineSource, /if \(scene\.inheritVisualContext !== true\) \{/);

    const characterSlugs = {
        Seoyeon: 'seoyeon',
        Yuna: 'yuna',
        Dain: 'dain',
        Teacher: 'teacher',
        Nurse: 'nurse',
        Haeun: 'haeun'
    };
    function inferFreeTalkCharacter(sceneId, scene) {
        const identity = `${sceneId} ${scene.character || ''}`.toLowerCase();
        if (identity.includes('homeroom') || identity.includes('teacher')) return 'Teacher';
        if (identity.includes('nurse')) return 'Nurse';
        if (identity.includes('seo') || identity.includes('seyoun')) return 'Seoyeon';
        if (identity.includes('yuna')) return 'Yuna';
        if (identity.includes('dain')) return 'Dain';
        if (identity.includes('haeun')) return 'Haeun';
        return null;
    }

    const routes = [];
    for (let day = 1; day <= 5; day++) {
        const dayCharacters = new Set();
        for (const [freeTalkId, freeTalk] of Object.entries(scenario[day])) {
            if (freeTalk.type !== 'free_talk') continue;
            const character = inferFreeTalkCharacter(freeTalkId, freeTalk);
            assert.ok(character, `unable to infer free-talk character for ${freeTalkId}`);
            dayCharacters.add(character);
            routes.push([day, character, freeTalkId]);
        }
        const expectedCharacters = Object.keys(characterSlugs)
            .filter(character => character !== 'Haeun' || day >= 3)
            .sort();
        assert.deepEqual([...dayCharacters].sort(), expectedCharacters,
            `day ${day} forced-violation coverage drifted`);
    }
    assert.equal(routes.length, 51, 'every authored main-story free talk must be covered');

    const localizedCopies = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(loadLocaleCopy);

    for (const [day, character, freeTalkId] of routes) {
        const characterSlug = characterSlugs[character];
        const aftermathId = `forced_violation_day${day}_after_${characterSlug}`;
        const resumeId = `forced_violation_day${day}_resume`;
        const freeTalk = scenario[day][freeTalkId];
        const flags = {
            forced_sexual_violation: {
                character,
                type: 'molestation',
                sceneId: freeTalkId,
                day
            }
        };
        const renderer = createSceneRenderer({}, flags);
        renderer.currentSceneId = freeTalkId;

        assert.equal(renderer.resolveNextScene(freeTalk), aftermathId);
        assert.equal(flags.forced_sexual_violation.handled, true);
        const expectedReturnScene = freeTalk.forcedSexualViolationNext || freeTalk.next;
        assert.equal(flags.forced_sexual_violation.returnScene, expectedReturnScene);

        const aftermath = scenario[day][aftermathId];
        assert.equal(aftermath.runtimeEntrypoint, true);
        assert.equal(aftermath.inheritVisualContext, true);
        assert.equal(aftermath.choices.length, 2);
        assert.equal(aftermath.stats, undefined);
        for (const choice of aftermath.choices) {
            const reaction = scenario[day][choice.next];
            assert.equal(reaction.inheritVisualContext, true);
            assert.equal(reaction.next, resumeId);
            assert.equal(reaction.stats, undefined);
        }

        for (const copy of localizedCopies) {
            assert.ok(copy[aftermathId]?.name && copy[aftermathId]?.text);
            assert.equal(copy[aftermathId].choices?.length, 2);
            for (const choice of aftermath.choices) {
                assert.ok(copy[choice.next]?.name && copy[choice.next]?.text);
            }
        }

        assert.equal(renderer.resolveNextScene(scenario[day][resumeId]), expectedReturnScene);
        renderer.currentSceneId = freeTalkId;
        assert.equal(renderer.resolveNextScene(freeTalk), freeTalk.next, `${freeTalkId} aftermath must run only once`);
    }

    const staleFlags = {
        forced_sexual_violation: {
            character: 'Seoyeon',
            type: 'rape',
            sceneId: 'another_freetalk',
            day: 4
        }
    };
    const staleRenderer = createSceneRenderer({}, staleFlags);
    staleRenderer.currentSceneId = 'wall_seo_freetalk';
    assert.equal(staleRenderer.resolveNextScene(scenes.wall_seo_freetalk), scenes.wall_seo_freetalk.next);

    const invalidDayFlags = {
        forced_sexual_violation: {
            character: 'Seoyeon',
            type: 'rape',
            sceneId: 'lunch_seo_freetalk',
            day: 0
        }
    };
    const invalidDayRenderer = createSceneRenderer({}, invalidDayFlags);
    invalidDayRenderer.currentSceneId = 'lunch_seo_freetalk';
    assert.equal(
        invalidDayRenderer.resolveNextScene(scenes.lunch_seo_freetalk),
        scenes.lunch_seo_freetalk.next
    );
});

test('day-five mood uses the highest live affinity instead of a pseudo-character key', () => {
    const affinities = { Seoyeon: 82, Yuna: 25, Dain: -40, Teacher: 10, Nurse: 15 };
    const renderer = createSceneRenderer(affinities);

    assert.deepEqual(scenes.morning5_mood_check.affinityCandidates, ['Seoyeon', 'Yuna', 'Dain', 'Teacher', 'Nurse']);
    assert.equal(renderer.resolveNextScene(scenes.morning5_mood_check), 'morning5_mood_high');
    affinities.Seoyeon = 55;
    assert.equal(renderer.resolveNextScene(scenes.morning5_mood_check), 'morning5_mood_mid');
    affinities.Seoyeon = 35;
    assert.equal(renderer.resolveNextScene(scenes.morning5_mood_check), 'morning5_mood_low');
});

test('day-four visits cannot replace an established student route or make its lead a rival', () => {
    for (const locale of ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw']) {
        const copy = loadLocaleCopy(locale);
        for (const [lead, short] of [['Seoyeon', 'seo'], ['Yuna', 'yuna'], ['Dain', 'dain']]) {
            for (const visits of [{}, { nurse_day4: true }, { homeroom_day4: true }, { nurse_day4: true, homeroom_day4: true }]) {
                const flags = { [`route_${lead.toLowerCase()}`]: true, day4_confession_accepted: true, ...visits };
                const affinities = { Seoyeon: 71, Yuna: -4, Dain: -5, Teacher: 0, Nurse: 16, [lead]: 71 };
                const renderer = createSceneRenderer(affinities, flags, copy);
                assert.equal(renderer.resolveNextScene(scenes.day4_night_branch), 'day4_student_visit_branch');
                const rank = scenes[`wall_${short}_rival_rank`];
                assert.ok(rank.rankedRivalBranches.every(branch => branch.character !== lead));
                const rival = [...rank.rankedRivalBranches].sort((a, b) => affinities[b.character] - affinities[a.character])[0].character;
                let id = 'day4_night_start';
                const visited = new Set();
                while (!scenes[id]?.choices?.some(choice => choice.setFlags?.includes('day4_counteroffer_penalty_deferred'))) {
                    assert.ok(scenes[id] && !visited.has(id), `${locale}/${lead}: unexpected route at ${id}`);
                    visited.add(id);
                    const scene = renderer._applyI18n(scenes[id], id);
                    for (const flag of scene.setFlags || []) flags[flag] = true;
                    id = renderer.resolveAffinityGuard(scene) || renderer.resolveNextScene(scene);
                }
                assert.ok(visited.has(`wall_${short}_rival_rank`));
                assert.ok(!visited.has('day4_nurse_checkin') && !visited.has('day4_teacher_checkin'));
                const checkin = visits.homeroom_day4 && visits.nurse_day4 ? 'day4_student_both_checkin'
                    : visits.homeroom_day4 ? 'day4_student_teacher_checkin'
                    : visits.nurse_day4 ? 'day4_student_nurse_checkin' : '';
                const path = [...visited];
                const checkins = path.filter(id => ['day4_student_both_checkin', 'day4_student_teacher_checkin', 'day4_student_nurse_checkin'].includes(id));
                assert.deepEqual(checkins, checkin ? [checkin] : [], `${locale}/${lead}: check only the staff actually visited`);
                assert.equal(Boolean(flags.day4_staff_checkin_completed), Boolean(checkin));
                assert.equal(Boolean(flags.day4_staff_checkin_teacher), Boolean(visits.homeroom_day4));
                assert.equal(Boolean(flags.day4_staff_checkin_nurse), Boolean(visits.nurse_day4));
                assert.equal(visited.has('day4_student_night_branch'), !checkin, 'do not narrate arriving home twice');
                if (checkin) {
                    assert.ok(copy[checkin]?.text?.trim() && copy.day4_student_checkin_return_home?.text?.trim());
                    assert.ok(path.indexOf(checkin) < path.indexOf('day4_student_checkin_return_home'));
                    assert.ok(path.indexOf('day4_student_checkin_return_home') < path.indexOf(`wall_${short}_1`));
                    for (const id of [checkin, 'day4_student_checkin_return_home']) {
                        assert.equal(scenes[id].stats, undefined);
                        assert.equal(scenes[id].choices, undefined);
                        assert.notEqual(scenes[id].type, 'free_talk');
                    }
                }
                const offer = renderer._applyI18n(scenes[id], id);
                const accept = offer.choices.find(choice => choice.setFlags?.includes('day4_counteroffer_penalty_deferred'));
                assert.ok(accept.text?.trim(), `${locale}/${id}: missing choice`);
                assert.equal(accept.stats[lead].affinity, -10);
                assert.equal(accept.stats[rival].affinity, 8);
                assert.equal(accept.stats.Teacher, undefined);
                assert.equal(accept.stats.Nurse, undefined);
                assert.ok(!accept.setFlags.some(flag => /^day4_counteroffer_target_(teacher|nurse)$/.test(flag)));

                affinities.Teacher = 100;
                affinities.Nurse = 100;
                affinities[lead] = -50;
                assert.equal(renderer.resolveNextScene(scenes.day4_night_branch), 'day4_student_visit_branch', 'live ranks must not replace an established route');
                flags.day4_waited = true;
                assert.equal(renderer.resolveNextScene(scenes.day4_student_night_branch), 'day4_waited_night_branch');
                assert.equal(renderer.resolveNextScene(scenes.day4_student_checkin_return_home), 'day4_waited_night_branch');
                flags[`day4_distance_${lead.toLowerCase()}`] = true;
                assert.equal(renderer.resolveNextScene(scenes.day4_student_night_branch), 'day4_night_regret');
                assert.equal(renderer.resolveNextScene(scenes.day4_student_checkin_return_home), 'day4_night_regret');
            }
        }
    }
});

test('adult day-four routes remain available without an established student route', () => {
    for (const [flag, next] of [['homeroom_day4', 'day4_teacher_checkin'], ['nurse_day4', 'day4_nurse_checkin']]) {
        const flags = { [flag]: true, route_seoyeon: false, route_yuna: false, route_dain: false };
        assert.equal(createSceneRenderer({}, flags).resolveNextScene(scenes.day4_night_branch), next);
    }
    assert.equal(createSceneRenderer({}, {}).resolveNextScene(scenes.day4_night_branch), 'day4_student_night_branch');
});

test('adult day-four routes use the strongest student rival without rank gates', () => {
    const affinities = { Teacher: 80, Nurse: 70, Seoyeon: 55, Dain: 65, Yuna: 60 };
    const renderer = createSceneRenderer(affinities);

    assert.deepEqual(scenes.day4_night_branch.branches, [
        { condition: 'route_seoyeon', next: 'day4_student_visit_branch' },
        { condition: 'route_yuna', next: 'day4_student_visit_branch' },
        { condition: 'route_dain', next: 'day4_student_visit_branch' },
        { condition: 'homeroom_day4', next: 'day4_teacher_checkin' },
        { condition: 'nurse_day4', next: 'day4_nurse_checkin' },
        { next: 'day4_student_night_branch' }
    ]);
    assert.equal(scenes.day4_adult_teacher_overall_rank, undefined);
    assert.equal(scenes.day4_adult_nurse_flag_check, undefined);
    assert.equal(scenes.day4_adult_nurse_overall_rank, undefined);
    assert.equal(renderer.resolveNextScene(scenes.day4_adult_teacher_student_rank), 'day4_teacher_dain_counteroffer');

    Object.assign(affinities, { Teacher: 75, Nurse: 85, Seoyeon: 70, Dain: 60, Yuna: 65 });
    assert.equal(renderer.resolveNextScene(scenes.day4_adult_teacher_student_rank), 'day4_teacher_seoyeon_counteroffer');
    assert.equal(renderer.resolveNextScene(scenes.day4_adult_nurse_student_rank), 'day4_nurse_seoyeon_counteroffer');

    Object.assign(affinities, { Teacher: 50, Nurse: 30, Seoyeon: 0, Dain: -10, Yuna: -20 });
    assert.equal(renderer.resolveNextScene(scenes.day4_adult_teacher_student_rank), 'day4_teacher_seoyeon_counteroffer', 'a student rival at zero may tempt the adult lead');

    Object.assign(affinities, { Teacher: 40, Nurse: 30, Seoyeon: 70, Dain: 65, Yuna: 10 });
    assert.equal(renderer.resolveNextScene(scenes.day4_adult_teacher_student_rank), 'day4_teacher_seoyeon_counteroffer', 'the adult lead rank must not block the strongest student rival');

    Object.assign(affinities, { Teacher: 85, Nurse: 30, Seoyeon: -1, Dain: -10, Yuna: -30 });
    assert.equal(renderer.resolveNextScene(scenes.day4_adult_teacher_student_rank), 'day4_teacher_seoyeon_counteroffer', 'negative student affinity must not block an adult-route offer');
});

test('prior-lunch dialogue is reachable only through the flag that proves the lunch happened', () => {
    const branchScene = scenes.lunch2_seo_12;
    assert.deepEqual(branchScene.branches, [
        { condition: 'chose_dain_lunch', next: 'lunch2_seo_13' },
        { next: 'lunch2_seo_13b' }
    ]);
    assert.match(korean.lunch2_seo_13.text, /어제는 나랑 먹었으면서/);
    assert.doesNotMatch(korean.lunch2_seo_13b.text, /어제|나랑 먹었/);

    const flagProducers = Object.values(scenario[1])
        .flatMap(scene => scene.choices || [])
        .filter(choice => choice.setFlags?.includes('chose_dain_lunch'));
    assert.equal(flagProducers.length, 1);
    assert.equal(flagProducers[0].next, 'lunch_dain_1');
});

test('day 2 through 5 rivalry copy stays synchronized across every supported locale', () => {
    const nodeIds = [
        'lunch2_seo_9', 'lunch2_seo_10', 'lunch2_seo_11', 'lunch2_seo_13',
        'lunch2_seo_13b', 'lunch2_seo_13b_b', 'lunch2_seo_14', 'lunch2_seo_16',
        'lunch2_seo_17', 'lunch2_seo_19', 'lunch2_seo_20',
        'after2_dain_rival_seo_low', 'after2_dain_rival_seo_mid', 'after2_dain_rival_seo_high',
        'after2_dain_rival_yuna_low', 'after2_dain_rival_yuna_mid', 'after2_dain_rival_yuna_high',
        'after2_seo_rival_dain_low', 'after2_seo_rival_dain_mid', 'after2_seo_rival_dain_high',
        'after2_seo_rival_yuna_low', 'after2_seo_rival_yuna_mid', 'after2_seo_rival_yuna_high',
        'after2_yuna_rival_dain_low', 'after2_yuna_rival_dain_mid', 'after2_yuna_rival_dain_high',
        'after2_yuna_rival_seo_low', 'after2_yuna_rival_seo_mid', 'after2_yuna_rival_seo_high',
        'morning3_date_seo_1', 'morning3_date_seo_choice', 'morning3_date_seo_accept',
        'morning3_date_seo_decline', 'morning3_date_dain_1', 'morning3_date_dain_2',
        'morning3_date_dain_choice', 'morning3_date_dain_accept', 'morning3_date_dain_decline',
        'morning3_date_yuna_1', 'morning3_date_yuna_1_b', 'morning3_date_yuna_2',
        'morning3_date_yuna_choice', 'morning3_date_yuna_accept',
        'lunch3_start', 'lunch3_start_2_b', 'lunch3_meal_1', 'lunch3_meal_3',
        'lunch3_meal_7_b',
        'after5_farewell_seo_4', 'after5_farewell_seo_6', 'after5_farewell_yuna_3',
        'after5_farewell_dain_2', 'after5_farewell_dain_4', 'after5_farewell_dain_4_c'
    ];
    // Reviewed dialogue-balance copy in all eight languages; see docs/qa/dialogue-balance-2026-10-04.json, docs/qa/scene-upgrade-20261015.json, docs/qa/scenario-copy-polish-20261015.json, and docs/qa/scenario-copy-polish-20261224.json.
    const expectedDigests = {
        "ko": "01b602bcc255326b386e569648067786ba2c66fd51512217e5a93fc9c0361155",
        "en": "1a375015302c7848a7e0d28a771eb8ca7c2fa8b97ad442bbb412d19d2af39b84",
        "ja": "5d283b559abef87a4cd83e089c07c5c1bb9704f9280dd0fce7857e4905334d40",
        "es": "b246b459156b4f03b89ae0c80313ea4b9897efa9c3a2b067534768b65ed9dc8b",
        "fr": "05e99b1f08071db03a2c640aa5215c669a680f072f2fb07e166eb1be0bd7e77f",
        "de": "141e5adace8a55d6acc49b6291ba50aa5be46c15712189204d41d7b1c19a049e",
        "pt": "88a2a7675da7af3d00ad72f8418a265bbe8f1fdaa351ed29d5eb68692e9dc3bb",
        "zh": "8000fe2812a1fb2944c9a9ee548d1ae9d2c645f4fb1cc53836cbdaf9b70d3bfd",
        "zh-tw": "c24d8a49d676d300ee406f005f21a161f8be0b2a72a8f776d58b1dc8ac88a379"
    };

    for (const [locale, expectedDigest] of Object.entries(expectedDigests)) {
        const copy = loadLocaleCopy(locale);
        const projection = nodeIds.map(nodeId => {
            const node = copy[nodeId];
            assert.ok(node, `${locale}:${nodeId} must exist`);
            return [nodeId, node.name, node.text, node.choices ?? null];
        });
        const digest = crypto.createHash('sha256')
            .update(JSON.stringify(projection))
            .digest('hex');
        assert.equal(digest, expectedDigest, `${locale} rivalry copy changed without synchronizing the locale set`);
    }
});

test('ranked temptation outcomes stay affinity-driven without a forced breakup flag', () => {
    const allSetFlags = Object.values(scenes)
        .flatMap(scene => [scene, ...(scene.choices || [])])
        .flatMap(item => item.setFlags || []);
    assert.equal(allSetFlags.some(flag => flag.startsWith('day4_betrayed_route_')), false);
    assert.equal(scenes.ending_start.branches.some(branch => branch.condition?.startsWith('day4_betrayed_route_')), false);
});

test('character-specific trap choices retain their understated Korean wording and penalties', () => {
    const traps = [
        ['lunch_seo_choice', 1, { Seoyeon: -2 }, '제일 잘 말린 건 네가 먹어'],
        ['lunch_dain_choice', 2, { Dain: -3 }, '그냥 분위기 맞춰 본 거야.'],
        ['lunch_yuna_choice', 1, { Yuna: -2 }, '매일 혼자 책만 보면 좀 답답하지 않아?'],
        ['after_homeroom_honest_choice2', 1, { Teacher: -2 }, '그럼 다음에도 주스로 부탁드릴게요, 선생님.'],
        ['after_nurse_enter_choice', 2, { Nurse: -3 }, '여긴 선생님 혼자 계셔서 편하시겠어요.'],
        ['hidden_homeroom_d2_choice1', 2, { Teacher: -3 }, '선생님은 어려운 책만 읽으시죠?'],
        ['lunch2_seo_choice', 2, { Seoyeon: -2 }, '이 정도는 혼자 할 수 있어.'],
        ['lunch2_yuna_choice', 0, { Yuna: -3 }, '그 사람, 지금은?'],
        ['hidden_nurse_d2_choice1', 1, { Nurse: -2 }, '밴드 하나도 꼼꼼하시네요.'],
        ['hidden_nurse_d2_choice2', 1, { Nurse: -3 }, '네, 안 봤어요'],
        ['after2_seo_choice1', 1, { Seoyeon: -3 }, '매일 하는 거면 익숙하겠네.'],
        ['after2_yuna_choice', 2, { Yuna: -3 }, '여긴 사람이 별로 없어서 좋다. 누구랑 와도 편하겠어.'],
        ['hidden_homeroom_d3_choice', 1, { Teacher: -3 }, '죄송합니다, 안 봤어요.'],
        ['hidden_homeroom_d4_cafe_choice', 2, { Teacher: -4 }, '선생님 글이면 애들도 좋다고 하겠네요.'],
        ['hidden_nurse_d4_name_choice', 2, { Nurse: -3 }, '학교에선 크게 다칠 일도 드물어서 마음은 좀 편하시겠어요.'],
        ['hidden_nurse_d4_choice', 2, { Nurse: -4 }, '선생님이 하시는 게 더 빠르겠어요.'],
        ['date_seo_compliment_choice', 2, { Seoyeon: -4 }, '역시 학생회장은 데이트도 빈틈없네.'],
        ['date_yuna_compliment_choice', 2, { Yuna: -3 }, '평소보다 훨씬 말 걸기 편해 보여.'],
        ['date_dain_compliment_choice', 1, { Dain: -3 }, '역시 운동복이 제일 너답다.'],
        ['wall_seo_line_choice', 2, { Seoyeon: -4 }, '굳이 설명 안 해도 알 것 같아.'],
        ['wall_dain_choice', 2, { Dain: -4 }, '공부터 정리하자. 내일 병원도 예약하고.'],
        ['hidden_nurse_d5_choice', 2, { Nurse: -6 }, '이 카드만 있으면 상담실까지는 안 가도 되겠네요.'],
        ['after5_last_chance_choice', 2, { '#{current_character}': -4 }, '오늘은 서로 생각할 시간을 갖자.']
    ];

    for (const [sceneId, choiceIndex, effects, text] of traps) {
        const choice = scenes[sceneId]?.choices?.[choiceIndex];
        assert.ok(choice, `${sceneId}[${choiceIndex}] is missing`);
        for (const [character, affinity] of Object.entries(effects)) {
            assert.equal(choice.stats?.[character]?.affinity, affinity, `${sceneId} ${character} affinity drifted`);
        }
        assert.equal(korean[sceneId]?.choices?.[choiceIndex], text, `${sceneId} Korean copy drifted`);
    }

    const reactions = {
        lunch_dain_trap_1: "야, 관심 없으면 차라리 없다고 솔직히 말해. 억지로 분위기 맞춰 주는 게 제일 별로거든.",
        after_nurse_enter_trap: "학생들이 없을 땐 일지도 정리하고 약품 재고도 맞춰야 해. 방이 조용하다고 해서 늘 놀고 있는 건 아니란다.",
        hidden_homeroom_d2_choice1_trap: "국어 선생이라고 해서 쉬는 시간에 읽는 책까지 딱딱하고 어려울 필요는 없잖아.",
        lunch2_seo_trap_1: "*내밀었던 물티슈를 말없이 거둔다.* 그래, 그런 건 혼자서도 잘하겠지.",
        after2_yuna_trap: "…이 방 말고 나랑 있는 게 좋다는 얘기인 줄 알았는데.",
        date_seo_role_trap: "*서연이 쥐고 있던 가방끈을 스르르 놓는다.* 오늘은 학생회장으로 나온 거 아닌데.",
        date_yuna_trap: "그럼 학교에서는 나한테 말 걸기가 그만큼 불편했다는 거네.",
        date_dain_bright: "*웃던 다인이 모자챙을 한 번 더 깊숙이 눌러쓴다.* 하하, 그렇지? 역시 난 꾸미는 것보다 편한 운동복이 제일 잘 맞나 봐.",
        hidden_homeroom_d4_cafe_trap: "그런 인사치레나 들을 자리였으면 애초에 인쇄본을 돌리지도 않았지. 담임이 쓴 글이라고 덮어놓고 봐주는 건 사양이야.",
        hidden_nurse_d4_name_trap: "눈에 보이는 상처만 치료하면 되는 곳이면 얼마나 좋겠어. 학교엔 티도 못 내고 속으로 곪으면서 버티는 애들이 훨씬 많거든.",
        hidden_nurse_d4_trap: "혼자서도 할 수야 있지. 그래도 기왕 시작한 거 마지막 상자까지 같이 마무리해 주면 좋겠다 싶어서 물어본 거야.",
        wall_seo_line_react_3: "다 아는 것처럼 그렇게 쉽게 말하지 마.",
        wall_dain_lastspike_2: "*공 보관함 쪽을 바라보던 다인이 불현듯 고개를 든다.* 잠깐만. 내 공인데 왜 네가 마음대로 다 정리하려고 해.",
        hidden_nurse_d5_choice_trap: "*단호하게 고개를 젓는다.* 정반대야. 이 카드는 너 혼자 참으라고 주는 부적이 아니야.",
        after5_defer_seo: "*서연이 내밀었던 오른손을 천천히 거두어 가방끈을 쥔다.* ...그래. 네가 그렇게 정했다면 어쩔 수 없지.",
        after5_defer_dain: "*다인이 배구공을 다시 두 팔로 끌어안는다.* ...그래. 오늘도 여기까지네.",
        after5_defer_yuna: "*유나가 조금 내렸던 책을 다시 가슴에 끌어안는다.* ...알겠어. 오늘도 우리 얘기는 여기까지네."
    };

    for (const [sceneId, text] of Object.entries(reactions)) {
        assert.equal(korean[sceneId]?.text, text, `${sceneId} Korean reaction drifted`);
    }

    const authoredReactionAvatars = {
        lunch_dain_trap_1: 'dain_angry.png',
        after2_yuna_trap: 'yuna_sad.png',
        after2_yuna_trap_react: 'yuna_cold.png',
        date_seo_role_trap: 'seyoun_date_pout.webp',
        date_yuna_trap: 'yuna_date_cold.webp'
    };
    for (const [sceneId, filename] of Object.entries(authoredReactionAvatars)) {
        assert.ok(
            scenes[sceneId]?.character?.endsWith(filename),
            `${sceneId} must keep its deliberately authored reaction avatar`
        );
    }
});

test('every character has at least two direct negative affinity effects', () => {
    const negativeCounts = { Seoyeon: 0, Yuna: 0, Dain: 0, Teacher: 0, Nurse: 0 };

    for (const dayScenes of Object.values(scenario)) {
        for (const scene of Object.values(dayScenes || {})) {
            for (const choice of scene.choices || []) {
                for (const [character, stat] of Object.entries(choice.stats || {})) {
                    if (Number(stat?.affinity) < 0 && character in negativeCounts) negativeCounts[character]++;
                }
            }
        }
    }

    for (const [character, count] of Object.entries(negativeCounts)) {
        assert.ok(count >= 2, `${character} has only ${count} negative choice effects`);
    }
});
