const fixture = require('./affinity-fixture.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const runtime = { window: {}, console, setTimeout, clearTimeout };
vm.createContext(runtime);
for (const file of ['assets/js/freetalk-core.js', 'assets/js/example-dialogues-ko.js', 'assets/js/prompts.js', 'assets/js/modules/StateManager.js', 'assets/js/modules/FreeTalkSystem.js', 'assets/js/scenario/day4_4_night.js']) {
    vm.runInContext(read(file), runtime, { filename: file });
}
const core = runtime.window.CupidFreeTalkCore;
const prototype = runtime.window.FreeTalkSystem.prototype;
const characters = ['Seoyeon', 'Yuna', 'Dain'];
const languages = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'];

test('only the three five-turn interludes use dialogue affinity 100; stored scores and other scenes remain independent', async () => {
    for (const character of characters) {
        const id = `day4_temptation_${character.toLowerCase()}_freetalk`;
        const scene = { ...runtime.SCENARIO[4][id], name: character };
        assert.equal(scene.maxTurns, 5);
        for (const affinity of [-100, 0, 8, 90, 100]) {
            const stateManager = { stats: { [character]: { affinity } }, getAffinity: () => affinity };
            const context = { charNameMap: {}, stateManager };
            const policy = prototype._getSceneDialoguePolicy.call(context, scene, id);
            assert.equal(policy.affinity, 100);
            assert.equal(policy.actualAffinity, affinity);
            assert.equal(policy.romanticInterlude, true);
            assert.equal(stateManager.stats[character].affinity, affinity, 'reading the dialogue policy must not overwrite the stored score');
            for (const otherId of ['wall_seo_freetalk', 'morning5_counteroffer_group_talk', 'day5_seo_ending_freetalk_perfect', 'gallery', '']) {
                const normal = prototype._getSceneDialoguePolicy.call(context, scene, otherId);
                assert.equal(normal.affinity, affinity);
                assert.equal(normal.romanticInterlude, false);
            }
            assert.equal(prototype._getSceneDialoguePolicy.call(context, { ...scene, romanticInterlude: false }, id).romanticInterlude, false);
            assert.equal(prototype._getSceneDialoguePolicy.call(context, { ...scene, name: 'Teacher' }, id).romanticInterlude, false);
        }
    }
});

test('interludes score positive and negative turns using real point caps while keeping dialogue affinity 100', async () => {
    for (const character of characters) {
        const id = `day4_temptation_${character.toLowerCase()}_freetalk`;
        const scene = runtime.SCENARIO[4][id];
        assert.equal(scene.affinityLocked, false);
        const stateManager = new runtime.window.StateManager();
        const context = Object.assign(Object.create(prototype), {
            currentSceneId: id, currentMaxTurns: 5, charNameMap: {}, stateManager,
            uiManager: { showAffinityChange() {} },
            galleryManager: { updateMaxAffinity() {}, checkAffinityUnlock() {} }
        });
        fixture.seed(stateManager, character, 0);
        for (let turn = 1; turn <= 5; turn++) {
            assert.equal((await fixture.talk(context, 5, scene, '손을 잡아도 돼?')).change, 3);
            assert.equal(stateManager.getAffinity(character), turn * 3);
            assert.equal(context._getSceneDialoguePolicy(scene).affinity, 100);
        }
        assert.equal((await fixture.talk(context, -4, scene)).change, -4);
        assert.equal(stateManager.getAffinity(character), 11);
        assert.equal(context._getSceneDialoguePolicy(scene).affinity, 100);
        fixture.seed(stateManager, character, 89);
        assert.equal((await fixture.talk(context, 5, scene)).change, 3);
        assert.equal((await fixture.talk(context, 5, scene)).change, 3);
        assert.equal(stateManager.getAffinity(character), 95);
        fixture.seed(stateManager, character, 99);
        assert.equal((await fixture.talk(context, 50, scene)).change, 1);
        assert.equal((await fixture.talk(context, 5, scene)).change, 0);
        fixture.seed(stateManager, character, -99);
        assert.equal((await fixture.talk(context, -50, scene)).change, -1);
        assert.equal((await fixture.talk(context, 5, scene, '손을 잡아도 돼?')).change, 3);
        assert.equal(stateManager.getAffinity(character), -97);
        const saved = stateManager.exportState();
        const restored = new runtime.window.StateManager();
        restored.importState(saved);
        assert.equal(restored.getAffinity(character), -97);
        const ending = { ...scene, affinityLocked: true };
        assert.equal((await fixture.talk(context, 5, ending)).change, 0);
        assert.equal((await fixture.talk(context, -50, ending)).change, 0);
        context.currentSceneId = 'wall_seo_freetalk';
        const normal = { name: character, type: 'free_talk' };
        assert.equal(context._getSceneDialoguePolicy(normal).affinity, -97);
        assert.equal((await fixture.talk(context, 0, normal, '손을 잡아도 돼?')).change, 0);
        assert.equal((await fixture.talk(context, 5, normal, '손을 잡아도 돼?')).change, 3);
    }
});

test('every interlude preserves its CG and localized character voice with a separate stable cache prefix', async () => {
    for (const lang of languages) {
        const copy = JSON.parse(read(`assets/js/i18n/${lang}/day4_4_night.json`));
        for (const character of characters) {
            const id = `day4_temptation_${character.toLowerCase()}_freetalk`;
            const scene = runtime.SCENARIO[4][id];
            assert.equal(scene.background, `assets/images/background/event_temptation_${character.toLowerCase()}.png`);
            assert.equal(scene.character, null);
            assert.equal(scene.backgroundVariant, undefined);
            assert.equal(scene.next, 'day4_temptation_return_home');
            assert.ok(copy[id].name && copy[id].text && copy[id].precedingHistory && copy[id].context && copy[id].personality);
            assert.ok(copy[id].precedingHistory.includes({
                Seoyeon: { ko: '내 손이 얼마나 떨리는지, 느껴져', en: 'feel how much my hand is trembling', ja: '私の手がどれだけ震えてるか', es: 'Sientes cuánto me tiembla la mano', fr: 'sens à quel point ma main tremble', de: 'Spürst du, wie sehr meine Hand zittert', pt: 'sente como a minha mão está tremendo', zh: '感觉到我的手在抖了吗', 'zh-tw': '感覺到我的手在抖了嗎' },
                Yuna: { ko: '누구도 우리 사이에 끼어들게 두지 않을 거야', en: 'anyone come between us', ja: '誰にも二人の間に入らせない', es: 'nadie se interponga entre nosotros', fr: 'personne s’interposer entre nous', de: 'niemand zwischen uns stehen', pt: 'ninguém ficar entre nós', zh: '不会让任何人插进我们之间', 'zh-tw': '不會讓任何人插進我們之間' },
                Dain: { ko: '오늘 밤엔 나만 안아 주면 안 돼', en: 'just hold me tonight', ja: '今夜は私だけを抱きしめて', es: 'abrázame solo a mí esta noche', fr: 'serre-moi seulement dans tes bras ce soir', de: 'nimm mich heute Nacht einfach in den Arm', pt: 'só me abraça hoje à noite', zh: '今晚能不能只抱着我', 'zh-tw': '今晚能不能只抱著我' }
            }[character][lang]));
            for (const banned of ['맨가슴', 'bare chest', 'pecho desnudo', '裸の胸', 'poitrine nue', 'nackte Brust', 'peito nu', '赤裸的胸口', '赤裸的胸', '유니폼 안으로', 'inside my jersey', '천 한 장', 'scrap of cloth', '목깃을 끌어내려', 'pulled her collar down', '가슴 사이', 'between your breasts']) {
                assert.equal(copy[id].text.includes(banned), false, `${lang}:${id}.text must not include ${banned}`);
                assert.equal(copy[id].precedingHistory.includes(banned), false, `${lang}:${id}.precedingHistory must not include ${banned}`);
                assert.equal(copy[id].context.includes(banned), false, `${lang}:${id}.context must not include ${banned}`);
                assert.equal(copy[id].personality.includes(banned), false, `${lang}:${id}.personality must not include ${banned}`);
            }
            const params = { lang, sceneName: character, displayName: copy[id].name,
                locationName: scene.locationKey, context: copy[id].context, extraGuideline: copy[id].personality,
                affinity: 100, affinityLocked: false, romanticInterlude: true,
                promptData: runtime.window.getPromptData(lang, 'Player'), playerName: 'Player', knowsName: true, isRemote: false };
            const prompt = runtime.window.buildSystemPrompt(params);
            const variant = runtime.window.buildSystemPrompt({ ...params, playerName: 'Other', context: 'Changed current scene', gameContext: 'Different saved memories' });
            assert.equal(prompt.split(core.CACHE_BOUNDARY_MARKER).length, 2);
            assert.equal(core.getStablePromptFingerprint(prompt), core.getStablePromptFingerprint(variant));
            const normal = runtime.window.buildSystemPrompt({ ...params, affinity: 0, romanticInterlude: false, affinityLocked: false });
            assert.notEqual(core.getStablePromptFingerprint(prompt), core.getStablePromptFingerprint(normal));
            const [stable, dynamic] = prompt.split(core.CACHE_BOUNDARY_MARKER);
            assert.ok(stable.includes(runtime.window.buildCupidTemptationRomanceGuidance(lang)));
            assert.ok(dynamic.includes('100'));
            assert.ok(dynamic.includes(copy[id].personality));
            assert.ok(!stable.includes(copy[id].context));
            assert.ok(!prompt.includes('This after-ending conversation'));
            assert.ok(!prompt.includes('엔딩 후 대화에서는'));
            assert.ok(prompt.includes(core.buildAffinityChangeGuidance(lang)));
            assert.ok(!prompt.includes('This interlude does not change affinity.'));
            assert.ok(!prompt.includes('이 장면 대화는 호감도를 바꾸지 않습니다.'));
            prototype.applyExpression.call({}, 'happy', scene);
            assert.equal(prototype.processExpressionTags.call({}, '[EXPRESSION:happy]Hello', scene), 'Hello');
            assert.ok(stable.includes(runtime.window.buildCupidTemptationSceneCanonRule(lang)) === false);
            assert.ok(copy[id].context.includes({
                Seoyeon: { ko: '붉어진 뺨', en: 'flushed cheek', ja: '赤く染まった頬', es: 'mejilla encendida', fr: 'joue rouge', de: 'gerötete Wange', pt: 'bochecha corada', zh: '泛红的脸颊', 'zh-tw': '泛紅的臉頰' },
                Yuna: { ko: '손목을 붙잡아', en: 'caught the protagonist’s wrist', ja: '手首を掴んで', es: 'sujetó su muñeca', fr: 'saisi son poignet', de: 'Handgelenk festgehalten', pt: 'segurou seu pulso', zh: '抓住手腕', 'zh-tw': '抓住手腕' },
                Dain: { ko: '어깨 쪽으로 두 팔을 뻗어', en: 'reached both arms around', ja: '両腕を肩へ伸ばして', es: 'extendió ambos brazos', fr: 'tendu les deux bras', de: 'beide Arme um', pt: 'estendeu os dois braços', zh: '张开双臂环向', 'zh-tw': '張開雙臂環向' }
            }[character][lang]));
            assert.doesNotMatch(copy[id].text, /앉을래|sit beside me|Come sit with me|¿Te sientas a mi lado|Siéntate aquí|Ven, siéntate|Tu t’assieds à côté|Assieds-toi ici|Viens t’asseoir|Setzt du dich neben mich|Setz dich hierher|setz dich zu mir|Senta aqui do meu lado|Senta aqui\.|Vem sentar|隣に座ってくれる|こっちに座って|隣に来て/);
            assert.ok(dynamic.includes(copy[id].context));
            assert.ok(runtime.window.buildCupidTemptationRomanceGuidance(lang).includes({
                ko: '직전 대본에서 이미 일어난 접촉과 유혹 대사',
                en: 'preceding scripted scene are present facts',
                es: 'ya establecidos en la escena anterior son hechos presentes',
                ja: '直前の脚本ですでに起きた接触と誘惑の台詞',
                fr: 'déjà établis dans la scène écrite précédente sont des faits présents',
                de: 'bereits geschehene Kontakt und die Verführungsworte sind jetzt Tatsache',
                pt: 'já estabelecidos na cena anterior são fatos presentes',
                zh: '已经发生的接触和挑逗的话，现在都是既成事实',
                'zh-tw': '已經發生的接觸和挑逗的話，現在都是既成事實'
            }[lang]));
            assert.ok(!runtime.window.buildCupidTemptationRomanceGuidance(lang).includes('비노골'));
            assert.ok(!runtime.window.buildCupidTemptationRomanceGuidance(lang).includes('non-graphic'));
            assert.ok(!runtime.window.buildCupidTemptationRomanceGuidance(lang).includes('성행위가 시작됐다고 단정하지는'));
            assert.ok(!runtime.window.buildCupidTemptationRomanceGuidance(lang).includes('성적 스킨십에 매우 적극'));
            assert.ok(!runtime.window.buildCupidTemptationRomanceGuidance(lang).includes('highly proactive about sexual skinship'));
            assert.ok(!runtime.window.buildCupidTemptationRomanceGuidance(lang).includes("guide the user's hand onto their body"));
            assert.ok(runtime.window.buildCupidTemptationRomanceGuidance(lang).includes({
                ko: '방식은 캐릭터 고유의 말투와 취향을 따릅니다',
                en: 'follows this character’s own voice and tastes',
                es: 'El modo sigue su voz y sus gustos',
                ja: 'やり方は人物固有の口調と好みに従い',
                fr: 'La manière suit sa voix et ses goûts',
                de: 'Die Art folgt ihrer Stimme und ihren Vorlieben',
                pt: 'O jeito segue a voz e os gostos dela',
                zh: '方式要遵循这个角色自己的声音和喜好',
                'zh-tw': '方式要遵循這個角色自己的聲音和喜好'
            }[lang]));
            assert.ok(copy[id].personality.includes({
                Seoyeon: { ko: '차분한 말투', en: 'calm voice over the hand', ja: '落ち着いた口調', es: 'voz serena', fr: 'voix calme', de: 'ruhige Stimme', pt: 'voz calma', zh: '保持她平静的声音', 'zh-tw': '保持她平靜的聲音' },
                Yuna: { ko: '말은 짧게', en: 'lines short', ja: '言葉は短く', es: 'Habla poco', fr: 'Parle peu', de: 'Sätze kurz', pt: 'Fale pouco', zh: '台词要简短', 'zh-tw': '台詞要簡短' },
                Dain: { ko: '두 팔을 풀지 않고', en: 'arms loosely around', ja: '両腕をほどかずに', es: 'sin soltar los brazos', fr: 'sans lâcher les bras', de: 'ohne die Arme zu lösen', pt: 'sem soltar os braços', zh: '不松开双臂', 'zh-tw': '不鬆開雙臂' }
            }[character][lang]));
            assert.ok(stable.includes(runtime.window.buildCupidThirdPersonAdultCameraRule(lang)));
        }
    }
});

test('interlude post-history keeps the scripted contact after the agency hand-holding example', async () => {
    const canon = runtime.window.buildCupidTemptationSceneCanonRule('ko');
    const post = core.buildPostHistoryGuidance([{ role: 'user', content: '뺨에 댄 내 손' }], 'ko', {
        boundaryRule: runtime.window.buildCupidTemptationRomanceGuidance('ko'),
        sceneCanonRule: canon
    });
    const agencyAt = post.indexOf('손을 잡았다고 단정한 지문');
    const canonAt = post.indexOf('장면 맥락의 직전 접촉은 이미 일어난 사실');
    assert.ok(agencyAt >= 0);
    assert.ok(canonAt > agencyAt);
    assert.match(read('assets/js/modules/FreeTalkSystem.js'), /buildCupidTemptationSceneCanonRule/);
    assert.match(read('assets/js/freetalk-core.js'), /sceneCanonRule/);
    const fingerprintBase = 'stable prefix\n===CACHE_BOUNDARY===\nlive';
    assert.equal(
        core.getStablePromptFingerprint(core.appendDynamicContext(fingerprintBase, post)),
        core.getStablePromptFingerprint(fingerprintBase)
    );
});

test('scripted temptation contact is seeded into 1:1 history and kept as the tempter’s private night in group prompts', async () => {
    for (const lang of languages) {
        const copy = JSON.parse(read(`assets/js/i18n/${lang}/day4_4_night.json`));
        for (const character of characters) {
            const id = `day4_temptation_${character.toLowerCase()}_freetalk`;
            const scene = { ...runtime.SCENARIO[4][id], ...copy[id] };
            const seeded = prototype._withTemptationSceneHistory([], scene);
            assert.equal(seeded[0].role, 'user');
            assert.equal(seeded[0].content, copy[id].precedingHistory);
            const reopened = prototype._withTemptationSceneHistory([
                { role: 'assistant', content: copy[id].text },
                { role: 'user', content: 'why' }
            ], scene);
            assert.equal(reopened.map(message => message.role).join(','), 'user,assistant,user');
            assert.equal(reopened[0].content, copy[id].precedingHistory);
            assert.equal(reopened[1].content, copy[id].text);
            assert.equal(prototype._withTemptationSceneHistory(reopened, scene).length, reopened.length);
            const checkpoint = prototype._getFreeTalkCheckpoint.call(
                { stateManager: { freeTalkCheckpoint: null, getFlag: () => false } },
                scene,
                id,
                [...reopened, { role: 'assistant', content: 'continued' }]
            );
            assert.equal(checkpoint.turns, 1);
        }
    }

    const seoyeonHistory = JSON.parse(read('assets/js/i18n/ko/day4_4_night.json'))
        .day4_temptation_seoyeon_freetalk.precedingHistory;
    runtime.window.I18N_DATA = { day4_temptation_seoyeon_freetalk: { precedingHistory: seoyeonHistory } };
    const flags = { day4_took_seoyeon_counteroffer: true, day4_confession_accepted: true };
    const context = {
        stateManager: {
            playerName: 'Player',
            getFlag: flag => flags[flag] || false,
            getAffinity: () => 20,
            stats: { Seoyeon: { affinity: 20 }, Dain: { affinity: 20 } }
        },
        charNameMap: {},
        groupParticipants: [
            { id: 'Dain', name: '다인', role: 'lead' },
            { id: 'Seoyeon', name: '서연', role: 'tempter' }
        ],
        getGameContext: () => '',
        _getGroupChoiceState: prototype._getGroupChoiceState,
        _getLocalizedGroupLocation: prototype._getLocalizedGroupLocation,
        _buildTemptationNightMemoryBlock: prototype._buildTemptationNightMemoryBlock,
        _getTemptationPrecedingHistory: prototype._getTemptationPrecedingHistory
    };
    const prompt = prototype._buildCurrentGroupSystemPrompt.call(
        context,
        { groupParticipants: 'counteroffer_confrontation' },
        'ko'
    );
    const [stable, dynamic] = prompt.split(core.CACHE_BOUNDARY_MARKER);
    assert.ok(dynamic.includes(seoyeonHistory));
    assert.ok(dynamic.includes('이 인물만 아는 어젯밤'));
    assert.ok(dynamic.includes('원래 상대는 주인공이 직접 말하기 전에'));
    assert.ok(!stable.includes(seoyeonHistory));
    const ordinary = prototype._buildCurrentGroupSystemPrompt.call(context, { groupParticipants: 'counteroffer_confrontation' }, 'ko');
    flags.day4_took_seoyeon_counteroffer = false;
    const withoutNight = prototype._buildCurrentGroupSystemPrompt.call(context, { groupParticipants: 'counteroffer_confrontation' }, 'ko');
    assert.equal(core.getStablePromptFingerprint(ordinary), core.getStablePromptFingerprint(withoutNight));
    assert.ok(!withoutNight.split(core.CACHE_BOUNDARY_MARKER)[1].includes(seoyeonHistory));
});

test('confrontation history and relationship status change only the live prompt tail in every language', async () => {
    for (const lang of languages) {
        const flags = { day4_confession_accepted: true };
        const context = {
            stateManager: { playerName: 'Player', getFlag: flag => flags[flag] || false, getAffinity: () => 20 },
            charNameMap: {},
            groupParticipants: [{ id: 'Seoyeon', name: 'Seoyeon', role: 'lead' }, { id: 'Dain', name: 'Dain', role: 'tempter' }],
            getGameContext: () => '',
            _getGroupChoiceState: prototype._getGroupChoiceState,
            _getLocalizedGroupLocation: prototype._getLocalizedGroupLocation,
            _buildTemptationNightMemoryBlock: prototype._buildTemptationNightMemoryBlock,
            _getTemptationPrecedingHistory: prototype._getTemptationPrecedingHistory
        };
        const scene = { groupParticipants: 'counteroffer_confrontation' };
        const ordinary = prototype._buildCurrentGroupSystemPrompt.call(context, scene, lang);
        const ordinaryState = context._getGroupChoiceState(scene, lang);
        flags.day3_caught_multiple_dates = true;
        const caughtState = context._getGroupChoiceState(scene, lang);
        assert.notEqual(caughtState, ordinaryState, lang);
        flags.harem_seed = true;
        flags.day4_confession_accepted = false;
        const incidentState = context._getGroupChoiceState(scene, lang);
        assert.notEqual(incidentState, caughtState, lang);
        const incident = prototype._buildCurrentGroupSystemPrompt.call(context, scene, lang);
        const [stable, dynamic] = incident.split(core.CACHE_BOUNDARY_MARKER);
        assert.equal(stable, ordinary.split(core.CACHE_BOUNDARY_MARKER)[0], lang);
        assert.ok(dynamic.includes(incidentState), lang);
        assert.equal(core.getStablePromptFingerprint(ordinary), core.getStablePromptFingerprint(incident), lang);
        flags.day5_lied_about_counteroffer = true;
        assert.notEqual(context._getGroupChoiceState(scene, lang), incidentState, lang);
        assert.equal(context._getGroupChoiceState({groupChoiceState:'Fixed social context'},lang), 'Fixed social context');
    }
});

test('1:1, group, and gallery affinityContext forward romanticInterlude and establishedRelationship cleanly', () => {
    const ftsSource = read('assets/js/modules/FreeTalkSystem.js');
    assert.match(ftsSource, /_sceneDialogue\.romanticInterlude \? \{ romanticInterlude: true \} : \{\}/);
    assert.match(ftsSource, /_isDatingCurrentForBoundary && !\(charKey === 'Haeun' && scene\.haeunRomance !== true\) \? \{ establishedRelationship: true \} : \{\}/);
    assert.match(ftsSource, /isDatingItem && !nonRomance \? \{ establishedRelationship: true \} : \{\}/);

    const gftSource = read('assets/js/gallery-freetalk.js');
    assert.match(gftSource, /affinityContext:\s*\{\s*\[requestCharId\]:\s*\{\s*score:\s*_currentAffinity,\s*establishedRelationship:\s*true\s*\}\s*\}/);
});
