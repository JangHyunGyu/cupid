const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const context = {
    window: {},
    console,
    setTimeout,
    clearTimeout,
    URL,
    Blob,
    FormData,
    fetch: async () => { throw new Error('Network is disabled in prompt verification'); }
};
context.globalThis = context;
vm.createContext(context);

for (const relativePath of [
    'assets/js/freetalk-core.js',
    'assets/js/prompts.js',
    'assets/js/gallery-freetalk.js',
    'assets/js/modules/FreeTalkSystem.js'
]) {
    const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
    vm.runInContext(source, context, { filename: relativePath });
}
context.FLAG_MEMORIES = context.window.FLAG_MEMORIES;

const languages = ['en', 'es', 'ja', 'fr', 'de', 'pt', 'zh', 'zh-tw'];
const stablePromptBudgets = {
    en: { main: 9530, gallery: 8960 },
    es: { main: 9710, gallery: 9310 },
    ja: { main: 7110, gallery: 6110 },
    fr: { main: 9810, gallery: 9590 },
    de: { main: 9760, gallery: 9470 },
    pt: { main: 9570, gallery: 9110 },
    zh: { main: 7510, gallery: 7510 }
,
    'zh-tw': { main: 7510, gallery: 7510 }
};
const unnamedPlayerGuardByLanguage = {
    en: 'saved name when present',
    es: 'nombre solo si aparece guardado',
    ja: '保存された名前がある時だけ',
    fr: 'prénom seulement s’il est enregistré',
    de: 'Namen nur, wenn er im Status gespeichert ist',
    pt: 'nome apenas se estiver salvo',
    zh: '只有状态里保存了名字时才叫名字'
,
    'zh-tw': '只有狀態裡儲存了名字時才叫名字'
};
const characters = ['Seoyeon', 'Yuna', 'Dain', 'Teacher', 'Nurse'];
const promptKeys = {
    Seoyeon: 'Seoyeon',
    Yuna: 'Yuna',
    Dain: 'Dain',
    Teacher: 'Homeroom Teacher',
    Nurse: 'Nurse'
};
const relationshipSignals = {
    Seoyeon: 'small succulents',
    Yuna: 'one side of her earphones',
    Dain: 'rhythm games',
    Teacher: 'unfinished manuscript',
    Nurse: 'rosemary'
};
const sharedCastLabels = {
    Seoyeon: 'Seoyeon',
    Yuna: 'Yuna',
    Dain: 'Dain',
    Teacher: 'Homeroom Teacher',
    Nurse: 'School Nurse'
};
const sharedCastLabelsZh = {
    Seoyeon: '书妍',
    Yuna: '由娜',
    Dain: '多因',
    Teacher: '班主任',
    Nurse: '保健老师'
};
const sharedCastLabelsZhTw = { Seoyeon: '書妍', Yuna: '由娜', Dain: '多因', Teacher: '班主任', Nurse: '保健老師' };
function castLabel(lang, key) {
    return lang === 'zh-tw' ? sharedCastLabelsZhTw[key] : lang === 'zh' ? sharedCastLabelsZh[key] : sharedCastLabels[key];
}
const galleryIds = {
    Seoyeon: 'seyoun',
    Yuna: 'yuna',
    Dain: 'dain',
    Teacher: 'teacher',
    Nurse: 'nurse'
};
const mainAdultIntimacySignals = {
    Seoyeon: 'values promises, privacy, and choosing for herself',
    Yuna: 'trusts shared quiet',
    Dain: 'her knee and her own pace',
    Teacher: 'homeroom teacher now; keep professional boundaries',
    Nurse: 'school nurse now; keep care boundaries'
};
const galleryAdultIntimacySignals = {
    Seoyeon: 'public exposure of private matters is unwelcome',
    Yuna: 'Fear of abandonment and silence',
    Dain: 'Pain or discomfort changes her boundary',
    Teacher: 'A title used to demand obligation meets firmness',
    Nurse: 'her partner is not a patient'
};
const languageSignals = {
    en: /\b(?:you|your|the|today)\b/i,
    es: /[¿¡áéíóúñ]/i,
    ja: /[\u3040-\u30ff\u4e00-\u9fff]/u,
    fr: /[àâçéèêëîïôùûüœ’]/i,
    de: /[äöüß]|\b(?:ich|du|dein|heute)\b/i,
    pt: /[ãõáéíóúçêô]/i,
    zh: /[\u4e00-\u9fff]/u
,
    'zh-tw': /[\u4e00-\u9fff]/u
};
const adultVocalizationSignals = {
    en: '[Voice in an Adult Scene]',
    es: '[Voz en una escena adulta]',
    ja: '[成人向け場面の声]',
    fr: '[Voix dans une scène adulte]',
    de: '[Stimme in einer Erwachsenenszene]',
    pt: '[Voz em uma cena adulta]',
    zh: '[成人场景中的声音]'
,
    'zh-tw': '[成人場景中的聲音]'
};
const detailedAdultNarrationSignals = {
    en: 'Only after a sex act between adults has actually begun',
    es: 'Solo después de que un acto sexual entre adultos haya comenzado de verdad',
    ja: '成人同士の性行為が実際に始まった後だけ',
    fr: 'Seulement après qu’un acte sexuel entre adultes a réellement commencé',
    de: 'Erst nachdem ein Sexakt zwischen Erwachsenen tatsächlich begonnen hat',
    pt: 'Só depois que um ato sexual entre adultos tiver começado de fato',
    zh: '只有在成年人之间的性行为真正开始之后'
,
    'zh-tw': '只有在成年人之間的性行為真正開始之後'
};
const emotionalRangeSignals = {
    en: '[Emotional Range and Aftermath]',
    es: '[Amplitud y huella emocional]',
    ja: '[感情の振れ幅と余韻]',
    fr: '[Amplitude et retombée émotionnelles]',
    de: '[Emotionale Spannweite und Nachwirkung]',
    pt: '[Amplitude e consequência emocional]',
    zh: '[情绪的起伏与余波]'
,
    'zh-tw': '[情緒的起伏與餘波]'
};
const emotionalContinuitySignals = {
    en: 'Carry the state into the next turn.',
    es: 'Conserva el estado en el turno siguiente.',
    ja: '次のターンにも状態を引き継ぎます。',
    fr: 'Gardez cet état au tour suivant.',
    de: 'Der Zustand gilt im nächsten Zug weiter.',
    pt: 'Mantenha esse estado no turno seguinte.',
    zh: '把这个状态带到下一回合。'
,
    'zh-tw': '把這個狀態帶到下一回合。'
};
const livingInitiativeSignals = {
    en: '[Living Initiative]',
    es: '[Iniciativa de una persona viva]',
    ja: '[生きた人物としての主体性]',
    fr: '[Initiative d’un personnage vivant]',
    de: '[Eigeninitiative einer lebendigen Figur]',
    pt: '[Iniciativa de uma pessoa viva]',
    zh: '[鲜活的人物主动性]'
,
    'zh-tw': '[鮮活的人物主動性]'
};
const consensualAdultRoleplaySignals = {
    en: '[Consensual Adult Roleplay]',
    es: '[Roleplay consensuado entre adultos]',
    ja: '[成人同士で合意したロールプレイ]',
    fr: '[Jeu de rôle consensuel entre adultes]',
    de: '[Einvernehmliches Rollenspiel unter Erwachsenen]',
    pt: '[Roleplay consensual entre adultos]',
    zh: '[成年人之间经同意的角色扮演]'
,
    'zh-tw': '[成年人之間經同意的角色扮演]'
};
const consensualAdultSafetySignals = {
    en: ['safeword', 'never create blanket consent'],
    es: ['palabra de seguridad acordada', 'nunca constituyen consentimiento general'],
    ja: ['合意したセーフワード', '包括的な同意にはなりません'],
    fr: ['mot de sécurité convenu', 'ne constituent jamais un consentement général'],
    de: ['vereinbartes Safeword', 'begründen niemals eine pauschale Zustimmung'],
    pt: ['palavra de segurança combinada', 'nunca constituem consentimento geral'],
    zh: ['约定好的安全词', '绝不构成概括性的同意']
,
    'zh-tw': ['約定好的安全詞', '絕不構成概括性的同意']
};
const briefContinuationSignals = {
    en: '[The Latest Input Is a Brief Continue Signal]',
    es: '[La última entrada es una señal breve para continuar]',
    ja: '[最新の入力は短い続行の合図]',
    fr: '[Le dernier message est un bref signal pour continuer]',
    de: '[Die letzte Eingabe ist ein kurzes Weitersignal]',
    pt: '[A última entrada é um breve sinal para continuar]',
    zh: '[这次输入只是一个简短的继续信号]'
,
    'zh-tw': '[這次輸入只是一個簡短的繼續訊號]'
};
const removedEditorPressure = [
    'answer in polished target-language prose',
    'silently rewrite every dialogue and narration line',
    'Before outputting JSON, do a native English rewrite pass',
    'Most spoken lines should be one or two short sentences',
    '10〜35字程度',
    'haz una pasada como editor',
    'una o dos frases cortas',
    'fais une passe comme un éditeur',
    'une ou deux phrases courtes',
    'Prüfe den JSON vor der Ausgabe wie ein muttersprachlicher deutscher Lektor',
    'ein oder zwei kurze Sätze',
    'faça uma passada como editor',
    'uma ou duas frases curtas'
];
const day5EndingFreeTalkIds = [
    'day5_seo_ending_freetalk_perfect',
    'day5_seo_ending_freetalk_true_love',
    'day5_seo_ending_freetalk_good',
    'day5_seo_ending_freetalk_bittersweet',
    'day5_seo_ending_freetalk_late_good',
    'day5_yuna_ending_freetalk_perfect',
    'day5_yuna_ending_freetalk_true_love',
    'day5_yuna_ending_freetalk_good',
    'day5_yuna_ending_freetalk_bittersweet',
    'day5_yuna_ending_freetalk_late_good',
    'day5_dain_ending_freetalk_perfect',
    'day5_dain_ending_freetalk_true_love',
    'day5_dain_ending_freetalk_good',
    'day5_dain_ending_freetalk_bittersweet',
    'day5_dain_ending_freetalk_late_good',
    'day5_teacher_ending_freetalk_perfect',
    'day5_teacher_ending_freetalk_true_love',
    'day5_teacher_ending_freetalk_good',
    'day5_teacher_ending_freetalk_bittersweet',
    'day5_nurse_ending_freetalk_perfect',
    'day5_nurse_ending_freetalk_true_love',
    'day5_nurse_ending_freetalk_good',
    'day5_nurse_ending_freetalk_bittersweet'
];
const activeFreeTalkIds = [
    ...['seoyeon', 'yuna', 'dain', 'teacher', 'nurse'].map(id => `day5_haeun_switch_${id}_group_talk`),
    'day4_haeun_personal', 'day5_haeun_personal', 'day5_haeun_private_1', 'day5_haeun_private_2',
    ...['seoyeon', 'yuna', 'dain', 'teacher', 'nurse'].flatMap(id => [
        `day5_haeun_${id}_group_talk`, `day5_haeun_concern_${id}_group_talk`, `day4_haeun_concern_${id}_group_talk`
    ]),
    'lunch_seo_freetalk',
    'lunch_dain_freetalk',
    'lunch_yuna_freetalk',
    'after_homeroom_freetalk',
    'after_nurse_freetalk',
    'hidden_homeroom_d2_freetalk',
    'hidden_nurse_d2_freetalk',
    'night2_dain_freetalk',
    'night2_seo_freetalk',
    'night2_yuna_freetalk',
    'hidden_homeroom_d3_freetalk',
    'hidden_nurse_d3_freetalk',
    'after3_seo_freetalk',
    'after3_yuna_freetalk',
    'after3_dain_freetalk',
    'after2_group_seoyeon_companion',
    'after2_group_yuna_companion',
    'after2_group_dain_companion',
    'after3_group_teacher_companion',
    'after3_group_nurse_companion',
    'haeun_freetalk',
    'hidden_homeroom_d4_freetalk',
    'hidden_nurse_d4_freetalk',
    'wall_seo_freetalk',
    'wall_dain_freetalk',
    'wall_yuna_freetalk',
    'day4_temptation_seoyeon_freetalk',
    'day4_temptation_yuna_freetalk',
    'day4_temptation_dain_freetalk',
    'morning5_counteroffer_group_talk',
    ...day5EndingFreeTalkIds
];
const freeTalkPressureByLanguage = {
    ko: /장난과 짧은 문답|문장이 짧|답이 짧|감탄부호|클립보드|손끝|책갈피를 만|접었다 펴|손목 보호대|유일한 방어|무거운 과거는 꺼내지|꾸며 낸 단계/,
    en: /Keep it to banter and short exchanges|uses lots of exclamation marks|sentences get longer|sentences grow shorter|trails off or deflects with actions|answers grow shorter|clipboard grip|fingertip movements|fidgets with a note or bookmark|folding and unfolding notes|touching the ball or wrist guard|only defense|Fewer exclamation marks|Do not bring up heavy backstory|\bTone:/i,
    es: /intercambios breves|usa muchas exclamaciones|sus frases se alargan|frases más cortas|se desvía o evade con acciones|respuestas se acortan|portapapeles|doblar y desdoblar|muñequera|Menos exclamaciones significan|\bTono:/i,
    ja: /短いやり取り中心|短いやりとり中心|感嘆符が多い|心を開くと文が長くなる|文が短くなる|言葉を濁したり行動で逸らす|返答が短くなり|クリップボード|メモや栞|折ったり開いたり|リストガード|唯一の防衛機制|感嘆符が減れば|トーン[：:]/,
    fr: /échanges courts|beaucoup de points d'exclamation|ses phrases s'allongent|ses phrases raccourcissent|détourne avec des actions|réponses raccourcissent|porte-documents|plier et déplier|protège-poignet|Moins de points d'exclamation signifient|\bTon\s*:/i,
    de: /kurzen Wechseln|viele Ausrufezeichen|Sätze länger|kürzeren Sätzen|lenkt mit Handlungen ab|Antworten werden kürzer|Klemmbrett|falten und aufzufalten|Handgelenkbandage|Weniger Ausrufezeichen bedeuten|\bTon:/i,
    pt: /trocas curtas|usa muitas exclamações|frases ficam mais longas|frases mais curtas|evita com ações|respostas ficam mais curtas|prancheta|dobrar e desdobrar|munhequeira|Menos exclamações significam|\bTom:/i,
    zh: /只聊玩笑和简短|只限于玩笑|感叹号|句子变长|句子变短|用动作(?:回避|岔开)|回答变短|写字板|剪贴板|折起再展开|手腕护具|唯一的防御|语气：/
,
    'zh-tw': /只聊玩笑和简短|只限于玩笑|感叹号|句子变长|句子变短|用动作(?:回避|岔开)|回答变短|写字板|剪贴板|折起再展开|手腕护具|唯一的防御|语气：/
};
const groupConfrontationSignals = {
    ko: ['직접 해명', '양다리', '가지고 논 건지', '죄책감', '선택받길 바라는 욕망', '물러나거나 양보하지 않는다'],
    en: ['direct explanation', 'two-timing', 'playing with her', 'guilt', 'desire to keep the protagonist', 'retreat or yield'],
    es: ['explicación directa', 'jugaba a dos bandas', 'jugando con ella', 'culpa', 'quiere quedarse con el protagonista', 'retire o ceda'],
    ja: ['直接説明', '二股', 'もてあそんだ', '罪悪感', '選ばれたい', '身を引いたり譲ったりしない'],
    fr: ['explication directe', 'jouait sur les deux tableaux', 'joué d’elle', 'culpabilité', 'désir de garder le protagoniste', 'reculer ou céder'],
    de: ['direkte Erklärung', 'zweigleisig', 'mit ihr gespielt', 'Schuld', 'Wunsch, den Protagonisten', 'zieht sie sich nicht zurück'],
    pt: ['explicação direta', 'levando as duas', 'brincou com ela', 'culpa', 'desejo de ficar com o protagonista', 'recuar ou ceder'],
    zh: ['直接质问', '脚踏两条船', '玩弄她', '愧疚', '想留住主角并被他选择', '退缩或让步']
,
    'zh-tw': ['直接質問', '腳踏兩條船', '玩弄她', '愧疚', '想留住主角並被他選擇', '退縮或讓步']
};

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function assertNoEditorPressure(prompt, label) {
    for (const phrase of removedEditorPressure) {
        assert(!prompt.includes(phrase), `${label} still injects editor or forced-brevity pressure: ${phrase}`);
    }
}

function splitCacheBoundary(prompt, label) {
    const marker = '===CACHE_BOUNDARY===';
    const first = prompt.indexOf(marker);
    assert(first >= 0, `${label} is missing the cache boundary`);
    assert(first === prompt.lastIndexOf(marker), `${label} has more than one cache boundary`);
    const naturalnessRules = prompt.includes('[자연스러운 한국어 말투]')
        ? ["요약·감정 확인·질문 순서", "성격·감정·관계에 따르며", "억지로 더듬거나 말을 흐리지", "드러난 감정을 몸짓마다 설명", "소품을 만지는 동작을 반복하지"]
        : prompt.includes('[最初から日本語で書いた文体]') ? ["質問で締める流れを毎回繰り返しません", "性格・感情・関係に合わせ", "わざとつかえたり言葉を濁したり", "身振りのたびに解説", "表情・視線・小道具の動き"] : ["routine recap→validation→question", "Personality/emotion/relationship set length and pauses", "no feigned stammers or trailing speech", "clear emotions behind gestures", "expressions/glances/prop motions as filler"];
    const stable = prompt.slice(0, first);
    const dynamic = prompt.slice(first + marker.length);
    for (const rule of naturalnessRules) {
        assert(stable.split(rule).length === 2 && !dynamic.includes(rule),
            `${label} must include natural dialogue guidance exactly once in the stable prefix: ${rule}`);
    }
    const fingerprint = context.window.CupidFreeTalkCore.getStablePromptFingerprint;
    assert(fingerprint(prompt) !== fingerprint(prompt.replace(naturalnessRules[0], '')),
        `${label} natural dialogue rule edits must split the cache fingerprint`);
    assert(fingerprint(prompt) === fingerprint(prompt + '\nLIVE_SCENE_VARIANT'),
        `${label} live-scene changes must retain the stable fingerprint`);
    return {
        stable: prompt.slice(0, first).trim(),
        dynamic: prompt.slice(first + marker.length).trim()
    };
}

function getRuntimeStableHash(functionName, prompt) {
    const callable = functionName.replace(/^getGalleryFreeTalkStablePrompt/, 'GalleryFreeTalkCore.getStablePrompt');
    return vm.runInContext(`${callable}(${JSON.stringify(prompt)})`, context);
}

function verifyLocalizedFreeTalkInventory() {
    const scenarioContext = { SCENARIO: {}, console };
    vm.createContext(scenarioContext);
    const scenarioDir = path.join(root, 'assets/js/scenario');
    for (const file of fs.readdirSync(scenarioDir).filter(name => /^day.*\.js$/.test(name)).sort()) {
        vm.runInContext(fs.readFileSync(path.join(scenarioDir, file), 'utf8'), scenarioContext, {
            filename: `assets/js/scenario/${file}`
        });
    }
    const runtimeIds = Object.values(scenarioContext.SCENARIO)
        .flatMap(day => Object.entries(day || {}))
        .filter(([, scene]) => scene?.type === 'free_talk' || scene?.type === 'group_free_talk')
        .map(([id]) => id)
        .sort();
    assert(JSON.stringify(runtimeIds) === JSON.stringify([...activeFreeTalkIds].sort()),
        `base free_talk inventory changed: ${runtimeIds.join(', ')}`);

    for (const lang of ['ko', ...languages]) {
        const entries = new Map();
        const langDir = path.join(root, 'assets/js/i18n', lang);
        for (const file of fs.readdirSync(langDir).filter(name => name.endsWith('.json')).sort()) {
            const data = JSON.parse(fs.readFileSync(path.join(langDir, file), 'utf8'));
            for (const [id, value] of Object.entries(data)) {
                if (!value || (!Object.hasOwn(value, 'context') && !Object.hasOwn(value, 'personality'))) continue;
                assert(!entries.has(id), `[${lang}/${id}] duplicate context/personality prompt fragment`);
                entries.set(id, { value, file });
            }
        }
        assert(entries.size === activeFreeTalkIds.length,
            `[${lang}] context/personality inventory must contain exactly ${activeFreeTalkIds.length} active free-talk nodes, found ${entries.size}`);
        for (const id of activeFreeTalkIds) {
            const entry = entries.get(id);
            assert(entry, `[${lang}/${id}] missing active context/personality`);
            assert(typeof entry.value.context === 'string' && entry.value.context.trim(),
                `[${lang}/${id}] context is missing or empty`);
            assert(typeof entry.value.personality === 'string' && entry.value.personality.trim(),
                `[${lang}/${id}] personality is missing or empty`);
            const injectedPrompt = `${entry.value.context}\n${entry.value.personality}`;
            const pressureMatch = injectedPrompt.match(freeTalkPressureByLanguage[lang]);
            assert(!pressureMatch,
                `[${lang}/${id}] robotic scene pressure remains in ${entry.file}: ${pressureMatch?.[0]}`);
        }
        const confrontation = entries.get('morning5_counteroffer_group_talk')?.value;
        const confrontationPrompt = `${confrontation?.text || ''}\n${confrontation?.context || ''}\n${confrontation?.personality || ''}`;
        for (const signal of groupConfrontationSignals[lang]) {
            assert(confrontationPrompt.includes(signal),
                `[${lang}/morning5_counteroffer_group_talk] missing confrontation signal: ${signal}`);
        }
        const endingSignatures = new Map();
        for (const id of day5EndingFreeTalkIds) {
            const value = entries.get(id)?.value;
            assert(typeof value?.text === 'string' && value.text.trim(),
                `[${lang}/${id}] ending free-talk opening is missing or empty`);
            const signature = JSON.stringify([value.text.trim(), value.context.trim(), value.personality.trim()]);
            assert(!endingSignatures.has(signature),
                `[${lang}/${id}] duplicates ending prompt ${endingSignatures.get(signature)}`);
            endingSignatures.set(signature, id);
        }
        for (const id of entries.keys()) {
            assert(activeFreeTalkIds.includes(id), `[${lang}/${id}] dead context/personality prompt fragment remains`);
        }
    }
}

let galleryPlayerName = 'Alex';
const progress = {
    getPlayerName: () => galleryPlayerName,
    isFreeTalkUnlocked: () => false
};

for (const lang of languages) {
    const briefContinuationRule = context.window.buildCupidLowInformationContinuationRule('...', lang);
    const agencyRules = context.window.CupidFreeTalkCore.buildCharacterAgencyRule(lang)
        + context.window.CupidFreeTalkCore.buildCharacterAgencyTurnRule(lang);
    assert(!/blanket refusal|without lectures|rechazo automático|sin sermones|一律拒否|説教|refus automatique|sans leçons|pauschale Ablehnung|ohne Belehrung|recusa automática|sem sermões/.test(agencyRules),
        `[${lang}] agency rules must not prohibit character-grounded refusal or reproach`);
    const consentRule = context.window.buildCupidConsensualAdultRoleplayRule(lang);
    assert(!/Continue performed|Continúa resistencia|範囲だけ続け|Ne poursuivez résistance|Rollenspiel fortsetzen|Continue resistência/.test(consentRule),
        `[${lang}] consent guidance must not prescribe continuing performed coercion`);
    assert(briefContinuationRule.includes(briefContinuationSignals[lang]),
        `[${lang}] brief continuation input is missing its localized runtime rule`);
    assert(context.window.buildCupidLowInformationContinuationRule('This message contains a concrete new request.', lang) === '',
        `[${lang}] substantive input incorrectly receives the brief continuation runtime rule`);
    galleryPlayerName = 'Alex';
    const data = context.window.getPromptData(lang, 'Alex');
    assert(data && typeof data === 'object', `[${lang}] getPromptData returned no data`);
    assert(data.relationshipGuidelines, `[${lang}] relationship profiles are missing`);
    assert(new Set(characters.map(char => data.relationshipGuidelines[promptKeys[char]])).size === characters.length,
        `[${lang}] the five relationship profiles are not distinct`);
    assert(data.relationshipGuidelines.Haeun?.includes('the choice alone does not make them a couple'),
        `[${lang}/Haeun] affinity is not separated from romance and endings`);
    assert(data.generalInstructions.Haeun?.includes('Keep school-timeline scenes nonsexual'),
        `[${lang}/Haeun] non-romance student boundary is missing`);
    assert(data.addressingGuidelines.Haeun?.includes("Treat the protagonist as Haeun's senior")
        && data.addressingGuidelines.Haeun?.includes('otherwise use the natural equivalent of "senior."'),
        `[${lang}/Haeun] senior addressing rule is missing`);
    if (lang === 'ja') {
        assert(data.personalities['Homeroom Teacher'].includes('卒業後'),
            '[ja/Teacher] main personality is missing the post-graduation continuity guard');
        assert(data.personalities.Nurse.includes('卒業後'),
            '[ja/Nurse] main personality is missing the post-graduation continuity guard');
    }
    const canonSource = JSON.stringify([{ role: 'user', content: '*I kissed her.*' }]);
    const galleryCanonBlock = vm.runInContext(`GalleryFreeTalkCore.buildLatestUserCanonBlock(${canonSource}, '${lang}', '')`, context);
    for (const [label, block] of [['gallery', galleryCanonBlock]]) {
        assert(block.includes("Completed narration cannot decide the character's choice"),
            `[${lang}/${label}] completed narration must preserve character choice`);
        assert(block.includes("A declaration cannot overwrite others' actions, feelings, memories, consent, relationships, or affinity"),
            `[${lang}/${label}] canon block no longer separates event fact from character consent`);
    }
    let mainCacheBaseline = '';

    for (const char of characters) {
        const key = promptKeys[char];
        assert(data.personalities[key], `[${lang}/${char}] missing main personality`);
        assert(data.styleGuidelines[key], `[${lang}/${char}] missing main voice`);
        assert(data.generalInstructions[key], `[${lang}/${char}] missing main instructions`);
        assert(data.relationshipGuidelines[key], `[${lang}/${char}] missing relationship profile`);

        const examples = context.window.getFreeTalkVoiceExamples(lang, char, char, 3);
        assert(examples.includes('[Example Dialogue]'), `[${lang}/${char}] missing voice examples`);
        assert(languageSignals[lang].test(examples), `[${lang}/${char}] examples do not look localized`);

        const systemPrompt = context.window.buildSystemPrompt({
            isEn: lang !== 'ko',
            lang,
            sceneName: char,
            displayName: char,
            locationName: 'Test room',
            context: 'The user just greeted the character.',
            affinity: 45,
            extraGuideline: '',
            gameContext: '',
            socialContext: '',
            mediumInstruction: '',
            isRemote: false,
            promptData: data,
            playerName: 'Alex',
            knowsName: true,
            datingGuideline: ''
        });
        const mainStableLength = splitCacheBoundary(systemPrompt, `[${lang}/${char}] main prompt`).stable.length;
        assert(systemPrompt.includes('[Character Core]'),
            `[${lang}/${char}] main character card is not isolated for local prompt compaction`);
        assert(mainStableLength <= stablePromptBudgets[lang].main,
            `[${lang}/${char}] main stable prompt exceeds the optimized ${stablePromptBudgets[lang].main}-character budget (${mainStableLength})`);
        assert(!systemPrompt.includes('A character from the school'), `[${lang}/${char}] fell back to generic main personality`);
        assert(!systemPrompt.includes('Voice: Use a natural style for the character.'), `[${lang}/${char}] fell back to generic main voice`);
        assert(systemPrompt.includes('Romance and preferences:'),
            `[${lang}/${char}] main prompt is missing the relationship profile label`);
        assert(systemPrompt.includes(relationshipSignals[char]),
            `[${lang}/${char}] main prompt lost its character-specific preference or romance signal`);
        assert(systemPrompt.includes('not a checklist to recite in every reply'),
            `[${lang}/${char}] main prompt can recite preferences as a response checklist`);
        assert(!systemPrompt.includes('undefined'), `[${lang}/${char}] main prompt contains undefined`);
        assert(!systemPrompt.includes('one brief crack in her composure'),
            `[${lang}/${char}] English card still prescribes a fixed emotional sequence`);
        if (['es', 'de', 'pt'].includes(lang)) {
            assert(!/61\s*~\s*100:[^\n]*(?:entrecortado|stockend|pela metade)/.test(systemPrompt),
                `[${lang}/${char}] high affinity still imposes stammering on every character`);
        }
        assert(!systemPrompt.includes('[Example Dialogue]'), `[${lang}/${char}] main prompt still injects voice examples`);
        assert(systemPrompt.includes('JSON only:')
            && systemPrompt.includes('"segments":[{"type":"dialogue"')
            && systemPrompt.includes('Types: narration/dialogue.'),
            `[${lang}/${char}] main prompt changed the structural output contract`);
        assert(systemPrompt.includes('"forcedSexualViolation":"none"')
            && systemPrompt.includes('"rape"(nonconsensual penetration)')
            && systemPrompt.includes('"molestation"(other nonconsensual sexual contact)'),
            `[${lang}/${char}] main prompt is missing the forced sexual violation output contract`);
        assertNoEditorPressure(systemPrompt, `[${lang}/${char}] main prompt`);
        assert(systemPrompt.includes(adultVocalizationSignals[lang]),
            `[${lang}/${char}] main prompt is missing the conditional adult vocalization rule`);
        assert(systemPrompt.includes(detailedAdultNarrationSignals[lang]),
            `[${lang}/${char}] detailed adult narration is not scoped to an underway adult sex act`);
        if (lang === 'en') {
            assert(systemPrompt.includes('current consent, and boundaries')
                && systemPrompt.includes(mainAdultIntimacySignals[char]),
                `[${lang}/${char}] main prompt is missing direct, character-owned adult intimacy guidance`);
        }
        assert(systemPrompt.includes('do not fade to a hug, afterglow, or metaphor')
            || systemPrompt.includes('Write pussy, cock, penetration, wetness, semen, friction, depth, and climax as they happen')
            || systemPrompt.includes('escribe coño, polla, penetración, humedad, semen')
            || systemPrompt.includes('性器・挿入・愛液・精液・摩擦・深さと絶頂')
            || systemPrompt.includes('écrivez chatte, bite, pénétration')
            || systemPrompt.includes('Muschi, Schwanz, Penetration')
            || systemPrompt.includes('escreva buceta, pau, penetração')
            || systemPrompt.includes('小穴、肉棒、插入、湿润、精液、摩擦、深度和高潮')
            || systemPrompt.includes('小穴、肉棒、插入、溼潤、精液、摩擦、深度和高潮'),
            `[${lang}/${char}] main adult camera can still fade established sex into metaphor`);
        assert(systemPrompt.includes(emotionalRangeSignals[lang]),
            `[${lang}/${char}] main prompt is missing the emotional-range rule`);
        assert(splitCacheBoundary(systemPrompt, `${lang}/${char}`).stable.includes(emotionalContinuitySignals[lang]),
            `[${lang}/${char}] main stable prompt lost persistence of the character's chosen state`);
        assert(systemPrompt.includes(livingInitiativeSignals[lang]),
            `[${lang}/${char}] main prompt is missing living initiative`);
        assert((systemPrompt.match(/\[Living Initiative\]|\[Iniciativa de una persona viva\]|\[生きた人物としての主体性\]|\[Initiative d’un personnage vivant\]|\[Eigeninitiative einer lebendigen Figur\]|\[Iniciativa de uma pessoa viva\]|\[鲜活的人物主动性\]|\[鮮活的人物主動性\]/g) || []).length === 1,
            `[${lang}/${char}] main prompt duplicates living initiative`);
        assert(systemPrompt.includes('Scene input:') && systemPrompt.includes('Perspective:'),
            `[${lang}/${char}] main prompt does not separate scene input from perspective`);
        assert(splitCacheBoundary(systemPrompt, `${lang}/${char}`).stable.includes(context.window.CupidFreeTalkCore.buildCharacterAgencyRule(lang)),
            `[${lang}/${char}] main prompt still turns the user's message into automatic objective fact`);
        assert(!systemPrompt.includes('completed outcomes as current without reversal'),
            `[${lang}/${char}] main prompt still contains the removed completed-event canon rule`);
        assert(!systemPrompt.includes('Even when the input is brief or passive')
            && !systemPrompt.includes('On brief or passive input'),
            `[${lang}/${char}] main prompt duplicates turn-specific short-input guidance`);
        assert(systemPrompt.includes(consensualAdultRoleplaySignals[lang])
            && consensualAdultSafetySignals[lang].every(signal => systemPrompt.includes(signal)),
            `[${lang}/${char}] main prompt is missing consensual-roleplay safety distinctions`);
        assert(!systemPrompt.includes('[CURRENT_PROGRESS]') && !systemPrompt.includes('; turns='),
            `[${lang}/${char}] main prompt still exposes a turn budget`);
        assert(systemPrompt.includes('[Shared cast knowledge]'),
            `[${lang}/${char}] main prompt is missing shared cast knowledge`);
        const sharedCastKnowledge = context.window.getCupidSharedCastKnowledge(lang, char, data);
        assert(systemPrompt.includes(sharedCastKnowledge),
            `[${lang}/${char}] main prompt does not contain the complete shared cast block`);
        assert(!sharedCastKnowledge.includes(`- ${castLabel(lang, char)}: `),
            `[${lang}/${char}] main shared cast block redundantly includes the current character`);
        for (const other of characters.filter(candidate => candidate !== char)) {
            assert(sharedCastKnowledge.includes(`- ${castLabel(lang, other)}: `),
                `[${lang}/${char}] main shared cast block is missing ${castLabel(lang, other)}`);
        }
        if (char === 'Seoyeon') mainCacheBaseline = systemPrompt;
    }

    const makeHaeunPrompt = ({ affinity = 0, sceneContext = 'Haeun is waiting in the hallway for an answer.' } = {}) => (
        context.window.buildSystemPrompt({
            isEn: true,
            lang,
            sceneName: 'Haeun',
            displayName: 'Haeun',
            locationName: 'School hallway',
            context: sceneContext,
            affinity,
            extraGuideline: 'Keep this a brief, non-romantic conversation about Seoyeon.',
            gameContext: '',
            socialContext: '',
            mediumInstruction: '',
            isRemote: false,
            promptData: data,
            playerName: 'Alex',
            knowsName: true,
            datingGuideline: ''
        })
    );
    const haeunPrompt = makeHaeunPrompt();
    const haeunDynamicVariant = makeHaeunPrompt({
        affinity: 9,
        sceneContext: 'The protagonist promised to check on Seoyeon.'
    });
    const haeunParts = splitCacheBoundary(haeunPrompt, `[${lang}/Haeun] main prompt`);
    const haeunVariantParts = splitCacheBoundary(haeunDynamicVariant, `[${lang}/Haeun] dynamic prompt`);
    assert(haeunParts.stable.includes('younger schoolmate')
        && haeunParts.stable.includes('looks up to Seoyeon')
        && haeunParts.stable.includes("Treat the protagonist as Haeun's senior"),
    `[${lang}/Haeun] character and relationship boundary is missing from the stable prompt`);
    assert(haeunParts.stable === haeunVariantParts.stable
        && haeunParts.dynamic !== haeunVariantParts.dynamic,
    `[${lang}/Haeun] live affinity or hallway context leaked into the stable prompt prefix`);
    assert(context.window.CupidFreeTalkCore.getStablePromptFingerprint(haeunPrompt)
        === context.window.CupidFreeTalkCore.getStablePromptFingerprint(haeunDynamicVariant),
    `[${lang}/Haeun] cache fingerprint changes with dynamic turn state`);

    const mainDynamicVariant = context.window.buildSystemPrompt({
        isEn: true,
        lang,
        sceneName: 'Seoyeon',
        displayName: 'Seoyeon',
        locationName: 'CACHE_DYNAMIC_ROOM',
        context: 'CACHE_DYNAMIC_CONTEXT',
        affinity: -77,
        extraGuideline: 'CACHE_DYNAMIC_SCENE',
        gameContext: 'CACHE_DYNAMIC_MEMORY',
        socialContext: 'CACHE_DYNAMIC_SOCIAL',
        mediumInstruction: '',
        isRemote: false,
        promptData: data,
        playerName: 'CACHE_DYNAMIC_USER',
        knowsName: false,
        datingGuideline: 'CACHE_DYNAMIC_RELATIONSHIP'
    });
    const mainStableStateBaseline = context.window.buildSystemPrompt({
        isEn: true,
        lang,
        sceneName: 'Seoyeon',
        displayName: 'Seoyeon',
        locationName: 'CACHE_BASE_ROOM',
        context: 'CACHE_BASE_CONTEXT',
        affinity: 45,
        extraGuideline: 'CACHE_DYNAMIC_SCENE',
        gameContext: 'CACHE_BASE_MEMORY',
        socialContext: 'CACHE_BASE_SOCIAL',
        mediumInstruction: '',
        isRemote: false,
        promptData: data,
        playerName: 'CACHE_BASE_USER',
        knowsName: true,
        datingGuideline: 'CACHE_DYNAMIC_RELATIONSHIP'
    });
    const mainBaseParts = splitCacheBoundary(mainStableStateBaseline, `[${lang}] main cache baseline`);
    const mainVariantParts = splitCacheBoundary(mainDynamicVariant, `[${lang}] main cache dynamic variant`);
    assert(mainBaseParts.stable === mainVariantParts.stable,
        `[${lang}] main stable cache prefix changes with per-turn state`);
    assert(mainBaseParts.stable.includes('Addressing:') && mainBaseParts.stable.includes('Distance/interaction:'),
        `[${lang}] main static character guidance is not ahead of the cache boundary`);
    assert(mainBaseParts.stable.includes(consensualAdultRoleplaySignals[lang]),
        `[${lang}] main consensual-roleplay guidance is not in the stable prefix`);
    for (const signal of [
        'CACHE_DYNAMIC_ROOM', 'CACHE_DYNAMIC_CONTEXT', 'CACHE_DYNAMIC_MEMORY',
        'CACHE_DYNAMIC_SOCIAL', 'CACHE_DYNAMIC_USER', '-77'
    ]) {
        assert(!mainVariantParts.stable.includes(signal), `[${lang}] main stable prefix leaked: ${signal}`);
        assert(mainVariantParts.dynamic.includes(signal), `[${lang}] main dynamic suffix lost: ${signal}`);
    }
    for (const signal of ['CACHE_DYNAMIC_SCENE', 'CACHE_DYNAMIC_RELATIONSHIP']) {
        assert(!mainVariantParts.stable.includes(signal), `[${lang}] main stable prefix leaked: ${signal}`);
        assert(mainVariantParts.dynamic.includes(signal), `[${lang}] main dynamic suffix lost: ${signal}`);
    }
    assert(getRuntimeStableHash('getFreeTalkStablePromptHash', mainStableStateBaseline)
        === getRuntimeStableHash('getFreeTalkStablePromptHash', mainDynamicVariant),
        `[${lang}] main stable prompt hash changes with per-turn state`);
    const mainRemotePrompt = context.window.buildSystemPrompt({
        isEn: true,
        lang,
        sceneName: 'Seoyeon',
        displayName: 'Seoyeon',
        locationName: 'Messenger',
        context: 'The user sent a message.',
        affinity: 45,
        extraGuideline: '',
        gameContext: '',
        socialContext: '',
        mediumInstruction: 'Remote conversation.',
        isRemote: true,
        promptData: data,
        playerName: 'Alex',
        knowsName: true,
        datingGuideline: ''
    });
    assert(mainRemotePrompt.includes('Let length and rhythm follow the character and moment'),
        `[${lang}] main remote prompt does not preserve scene-paced response length`);
    assert(!mainRemotePrompt.includes('use compact dialogue and only helpful narration'),
        `[${lang}] main remote prompt still forces terse dialogue and narration`);

    const gallery = new context.window.GalleryFreeTalk(lang, progress);
    for (const id of Object.values(galleryIds)) {
        let stableAtHighAffinity = '';
        for (const score of [70, 90, 100]) {
            const probe = new context.window.GalleryFreeTalk(lang, { ...progress, getCurrentAffinity: () => score });
            const parts = splitCacheBoundary(probe._buildSystemPrompt(id), `${lang}/${id}/${score}`);
            assert(parts.dynamic.includes('present desire, energy, hurt, and willingness for contact follow this scene independently'),
                `[${lang}/${id}/${score}] high affinity overwrites present willingness`);
            if (stableAtHighAffinity) assert(parts.stable === stableAtHighAffinity,
                `[${lang}/${id}] affinity changes must not change the stable cache prefix`);
            stableAtHighAffinity = parts.stable;
        }
    }
    let galleryCacheBaseline = '';
    for (const char of characters) {
        const id = galleryIds[char];
        assert(gallery.CHAR_PERSONALITIES[id]?.[lang], `[${lang}/${char}] missing gallery personality`);
        assert(gallery.CHAR_DATING_PROMPTS[id]?.[lang], `[${lang}/${char}] missing gallery relationship prompt`);

        const systemPrompt = gallery._buildSystemPrompt(id);
        assert(splitCacheBoundary(systemPrompt, `[${lang}/${char}] gallery`).stable.includes(context.window.CupidFreeTalkCore.buildCharacterAgencyRule(lang)), `[${lang}/${char}] gallery missing localized character agency`);
        const galleryStableLength = splitCacheBoundary(systemPrompt, `[${lang}/${char}] gallery prompt`).stable.length;
        assert(galleryStableLength <= stablePromptBudgets[lang].gallery,
            `[${lang}/${char}] gallery stable prompt exceeds the optimized ${stablePromptBudgets[lang].gallery}-character budget (${galleryStableLength})`);
        assert(systemPrompt.includes('Character:'), `[${lang}/${char}] gallery prompt has no character block`);
        assert(!systemPrompt.includes('[Example Dialogue]'), `[${lang}/${char}] gallery prompt still injects voice examples`);
        assert(!systemPrompt.includes('undefined'), `[${lang}/${char}] gallery prompt contains undefined`);
        assert(systemPrompt.includes('JSON only:')
            && systemPrompt.includes('"segments":[{"type":"dialogue"')
            && systemPrompt.includes('Types: narration/dialogue.'),
            `[${lang}/${char}] gallery prompt changed the structural output contract`);
        assert(!systemPrompt.includes('forcedSexualViolation'),
            `[${lang}/${char}] main-scenario violation routing leaked into gallery free talk`);
        assertNoEditorPressure(systemPrompt, `[${lang}/${char}] gallery prompt`);
        assert(systemPrompt.includes(adultVocalizationSignals[lang]),
            `[${lang}/${char}] gallery prompt is missing the conditional adult vocalization rule`);
        assert(systemPrompt.includes(detailedAdultNarrationSignals[lang]),
            `[${lang}/${char}] gallery detailed adult narration is not scoped to an underway adult sex act`);
        assert(systemPrompt.includes('kind, intensity, privacy, control, or risk')
            && systemPrompt.includes(galleryAdultIntimacySignals[char]),
            `[${lang}/${char}] gallery prompt is missing direct, character-owned adult intimacy guidance`);
        assert(systemPrompt.includes('If only the name changes'),
            `[${lang}/${char}] gallery prompt is missing the adult character-substitution guard`);
        assert(systemPrompt.includes('do not fade to a hug, afterglow, or metaphor')
            || systemPrompt.includes('Write pussy, cock, penetration, wetness, semen, friction, depth, and climax as they happen')
            || systemPrompt.includes('escribe coño, polla, penetración, humedad, semen')
            || systemPrompt.includes('性器・挿入・愛液・精液・摩擦・深さと絶頂')
            || systemPrompt.includes('écrivez chatte, bite, pénétration')
            || systemPrompt.includes('Muschi, Schwanz, Penetration')
            || systemPrompt.includes('escreva buceta, pau, penetração')
            || systemPrompt.includes('小穴、肉棒、插入、湿润、精液、摩擦、深度和高潮')
            || systemPrompt.includes('小穴、肉棒、插入、溼潤、精液、摩擦、深度和高潮'),
            `[${lang}/${char}] gallery adult camera can still fade established sex into metaphor`);
        assert(systemPrompt.includes(emotionalRangeSignals[lang]),
            `[${lang}/${char}] gallery prompt is missing the emotional-range rule`);
        assert(splitCacheBoundary(systemPrompt, `${lang}/${char}`).stable.includes(emotionalContinuitySignals[lang]),
            `[${lang}/${char}] gallery stable prompt lost persistence of the character's chosen state`);
        assert(systemPrompt.includes(livingInitiativeSignals[lang]),
            `[${lang}/${char}] gallery prompt is missing living initiative`);
        assert(systemPrompt.includes(consensualAdultRoleplaySignals[lang])
            && consensualAdultSafetySignals[lang].every(signal => systemPrompt.includes(signal)),
            `[${lang}/${char}] gallery prompt is missing consensual-roleplay safety distinctions`);
        assert(languageSignals[lang].test(systemPrompt), `[${lang}/${char}] gallery prompt lacks target-language anchors`);
        assert(systemPrompt.includes('[Shared cast knowledge]'),
            `[${lang}/${char}] gallery prompt is missing shared cast knowledge`);
        const gallerySharedCastKnowledge = context.window.getCupidSharedCastKnowledge(lang, id, data);
        assert(systemPrompt.includes(gallerySharedCastKnowledge),
            `[${lang}/${char}] gallery prompt does not contain the complete shared cast block`);
        assert(!gallerySharedCastKnowledge.includes(`- ${castLabel(lang, char)}: `),
            `[${lang}/${char}] gallery shared cast block redundantly includes the current character`);
        for (const other of characters.filter(candidate => candidate !== char)) {
            assert(gallerySharedCastKnowledge.includes(`- ${castLabel(lang, other)}: `),
                `[${lang}/${char}] gallery shared cast block is missing ${castLabel(lang, other)}`);
        }
        if (char === 'Seoyeon') galleryCacheBaseline = systemPrompt;
    }

    galleryPlayerName = `CACHE_DYNAMIC_GALLERY_USER_${lang}`;
    const galleryDynamicVariant = gallery._buildSystemPrompt('seyoun');
    const galleryBaseParts = splitCacheBoundary(galleryCacheBaseline, `[${lang}] gallery cache baseline`);
    const galleryVariantParts = splitCacheBoundary(galleryDynamicVariant, `[${lang}] gallery cache dynamic variant`);
    assert(galleryBaseParts.stable.includes(consensualAdultRoleplaySignals[lang]),
        `[${lang}] gallery consensual-roleplay guidance is not in the stable prefix`);
    assert(galleryBaseParts.stable === galleryVariantParts.stable,
        `[${lang}] gallery stable cache prefix changes with the player name`);
    assert(!galleryBaseParts.stable.includes('Alex')
        && !galleryVariantParts.stable.includes(`CACHE_DYNAMIC_GALLERY_USER_${lang}`),
        `[${lang}] gallery stable cache prefix contains a player identity`);
    assert(galleryBaseParts.dynamic.includes('Alex')
        && galleryVariantParts.dynamic.includes(`CACHE_DYNAMIC_GALLERY_USER_${lang}`),
        `[${lang}] gallery dynamic cache suffix lost the player identity`);
    assert(getRuntimeStableHash('getGalleryFreeTalkStablePromptHash', galleryCacheBaseline)
        === getRuntimeStableHash('getGalleryFreeTalkStablePromptHash', galleryDynamicVariant),
        `[${lang}] gallery stable prompt hash changes with the player name`);

    galleryPlayerName = '';
    const galleryUnnamedPrompt = gallery._buildSystemPrompt('seyoun');
    assert(galleryUnnamedPrompt.includes('user=the user'),
        `[${lang}] gallery unnamed-user state lost its neutral fallback`);
    assert(galleryUnnamedPrompt.includes(unnamedPlayerGuardByLanguage[lang]),
        `[${lang}] gallery prompt does not condition name use on a saved player name`);
    assert(!/(?:Honey|Cariño|Chéri\(e\)|Liebling|Amor)/.test(galleryUnnamedPrompt),
        `[${lang}] gallery unnamed-user state still injects a stock pet name`);

    if (lang === 'pt') {
        const activePortuguesePromptData = [
            ...Object.values(gallery.CHAR_PERSONALITIES).map(value => value.pt),
            ...Object.values(gallery.CHAR_DATING_PROMPTS).map(value => value.pt)
        ].join('\n');
        assert(!/\b(?:voce|voces|nao|usuario|oculos|coracao|intimo|estao|so)\b/i.test(activePortuguesePromptData),
            '[pt] active gallery prompt data still contains common missing-accent forms');
    }
}

const getQualityIssue = context.window.getCupidRoleplayQualityIssue;
assert(typeof getQualityIssue === 'function', 'Cupid roleplay output validator is missing');

const issueCodes = (parsed, lang, charKey) => getQualityIssue(parsed, { lang, charKey }).issues;
assert(issueCodes({
    text: '{"Yuna pauses.":""}',
    segments: [{ type: 'dialogue', text: '{"Yuna pauses.":""}' }]
}, 'en', 'Yuna').includes('visible_json_protocol_artifact'), 'Nested JSON visible text was not rejected');
assert(issueCodes({
    text: '{"segments":[{"type":"dialogue","text":"cut off"}',
    segments: [{ type: 'dialogue', text: '{"segments":[{"type":"dialogue","text":"cut off"}' }]
}, 'en', 'Yuna').includes('visible_json_protocol_artifact'), 'Malformed JSON protocol text was not rejected');
assert(issueCodes({
    text: 'Looking past you, Yuna closes the door.',
    segments: [{ type: 'narration', text: 'Looking past you, Yuna closes the door.' }]
}, 'en', 'Yuna').includes('narration_player_point_of_view'), 'English narration second person was not rejected');
assert(!issueCodes({
    text: 'Yuna says, "I was looking for you."',
    segments: [{ type: 'dialogue', text: 'I was looking for you.' }]
}, 'en', 'Yuna').includes('narration_player_point_of_view'), 'English dialogue second person was incorrectly rejected');
assert(issueCodes({
    text: 'Sie sieht dich ruhig an.',
    segments: [{ type: 'narration', text: 'Sie sieht dich ruhig an.' }]
}, 'de', 'Yuna').includes('narration_player_point_of_view'), 'German narration second person was not rejected');
assert(issueCodes({
    text: '유나가 나를 올려다보는 순간 숨을 멈춘다.',
    segments: [{ type: 'narration', text: '유나가 나를 올려다보는 순간 숨을 멈춘다.' }]
}, 'ko', 'Yuna').includes('narration_player_point_of_view'), 'Korean first-person player narration was not rejected');
assert(issueCodes({
    text: '어�너머로',
    segments: [{ type: 'dialogue', text: '어�너머로' }]
}, 'ko', 'Yuna').includes('unicode_replacement_character'), 'Unicode replacement character was not rejected');
assert(issueCodes({
    text: 'Ihr langes schwarzes Haar fällt über die Schulter.',
    segments: [{ type: 'narration', text: 'Ihr langes schwarzes Haar fällt über die Schulter.' }]
}, 'de', 'Yuna').includes('yuna_hair_canon'), 'Yuna black-hair hallucination was not rejected');
assert(issueCodes({
    text: 'Mit 36 erinnert sie sich an die erste Begegnung.',
    segments: [{ type: 'narration', text: 'Mit 36 erinnert sie sich an die erste Begegnung.' }]
}, 'de', 'Nurse').includes('nurse_age_canon'), 'Nurse age-36 hallucination was not rejected');
assert(issueCodes({
    text: 'Als sie sich kennenlernten, war der Nutzer siebzehn.',
    segments: [{ type: 'narration', text: 'Als sie sich kennenlernten, war der Nutzer siebzehn.' }]
}, 'de', 'Nurse').includes('nurse_user_age_canon'), 'Invented user age at the nurse meeting was not rejected');
assert(issueCodes({
    text: '彼女は学校の医者だった。',
    segments: [{ type: 'narration', text: '彼女は学校の医者だった。' }]
}, 'ja', 'Nurse').includes('nurse_profession_canon'), 'Japanese nurse-as-doctor hallucination was not rejected');
assert(!issueCodes({
    text: '体温は36.5度。念のため医師に診てもらって。',
    segments: [{ type: 'dialogue', text: '体温は36.5度。念のため医師に診てもらって。' }]
}, 'ja', 'Nurse').includes('nurse_age_canon'), 'Japanese body temperature was incorrectly treated as age 36');
assert(!issueCodes({
    text: '体温は36.5度。念のため医師に診てもらって。',
    segments: [{ type: 'dialogue', text: '体温は36.5度。念のため医師に診てもらって。' }]
}, 'ja', 'Nurse').includes('nurse_profession_canon'), 'Japanese referral to a doctor was incorrectly treated as a profession claim');
assert(!issueCodes({
    text: 'あの子は黒髪だった。',
    segments: [{ type: 'dialogue', text: 'あの子は黒髪だった。' }]
}, 'ja', 'Yuna').includes('yuna_hair_canon'), 'Another character’s black hair was incorrectly assigned to Yuna');
assert(issueCodes({
    text: 'Sie hält deinem stand.',
    segments: [{ type: 'narration', text: 'Sie hält deinem stand.' }]
}, 'de', 'Nurse').includes('german_blick_grammar'), 'Broken German standhalten phrase was not rejected');
assert(!getQualityIssue({
    text: 'Yuna hält dem Blick ihres Partners stand.',
    segments: [{ type: 'narration', text: 'Yuna hält dem Blick ihres Partners stand.' }]
}, { lang: 'de', charKey: 'Yuna' }).shouldRetry, 'Clean German third-person output was incorrectly rejected');
const repeatedRoleplayReply = '유나는 그가 아직 잠든 것을 확인하고 이불을 다시 덮어 주었다. 따뜻한 물은 그가 깨어난 뒤 건네기로 했다.';
assert(getQualityIssue({
    text: repeatedRoleplayReply,
    segments: [{ type: 'dialogue', text: repeatedRoleplayReply }]
}, {
    lang: 'ko',
    charKey: 'Yuna',
    recentMessages: [{ role: 'assistant', content: repeatedRoleplayReply }],
    latestUserText: '*깨어난다*'
}).issues.includes('recent_response_near_duplicate'), 'A near-identical recent roleplay response was not rejected');
assert(!getQualityIssue({
    text: repeatedRoleplayReply,
    segments: [{ type: 'dialogue', text: repeatedRoleplayReply }]
}, {
    lang: 'ko',
    charKey: 'Yuna',
    recentMessages: [{ role: 'assistant', content: repeatedRoleplayReply }],
    latestUserText: '방금 말 그대로 다시 말해 줘.'
}).issues.includes('recent_response_near_duplicate'), 'An explicit user request to repeat was incorrectly rejected');
const normalizeCupidResponsePayload = context.window.CupidFreeTalkCore.normalizeCupidResponsePayload;
assert(typeof normalizeCupidResponsePayload === 'function', 'Cupid response compatibility normalizer is missing');
const normalizedCupidEnvelope = normalizeCupidResponsePayload({
    '': {
        sceneMessages: [{
            name: 'Yuna',
            segments: [{ type: 'dialogue', text: 'I am here.' }]
        }],
        expression: 'soft',
        affinity: 1
    }
});
assert(normalizedCupidEnvelope.segments[0].text === 'I am here.'
    && normalizedCupidEnvelope.expression === 'soft'
    && normalizedCupidEnvelope.affinity === 1,
'Nested provider envelopes must normalize into the Cupid display contract');
const normalizedCupidSegmentArray = normalizeCupidResponsePayload([
    { type: 'narration', content: 'She raises her head.' },
    { type: 'dialogue', text: 'Still here.' }
]);
assert(normalizedCupidSegmentArray.segments.length === 2
    && normalizedCupidSegmentArray.segments[0].text === 'She raises her head.',
'Legacy root segment arrays must normalize into the Cupid display contract');
const awakeStateIssue = getQualityIssue({
    text: '그는 아직도 잠들어 있었다. 유나는 그가 깨어나면 물을 건네려고 기다렸다.',
    segments: [{ type: 'narration', text: '그는 아직도 잠들어 있었다. 유나는 그가 깨어나면 물을 건네려고 기다렸다.' }]
}, {
    lang: 'ko',
    charKey: 'Yuna',
    latestUserText: '*깨어난다*'
});
assert(awakeStateIssue.issues.includes('latest_user_awake_state_contradiction'), 'Latest user awake state could still be rolled back to sleeping');
assert(!getQualityIssue({
    text: '그녀는 아직도 잠들어 있었다. 그는 침대 곁에서 조용히 기다렸다.',
    segments: [{ type: 'narration', text: '그녀는 아직도 잠들어 있었다. 그는 침대 곁에서 조용히 기다렸다.' }]
}, {
    lang: 'ko',
    charKey: 'Yuna',
    latestUserText: '*깨어난다*'
}).issues.includes('latest_user_awake_state_contradiction'), 'An asleep character was incorrectly treated as the awake user');
assert(context.window.buildCupidRoleplayQualityRepairBlock(
    { reason: 'narration_player_point_of_view' },
    'de',
    'Nurse'
).includes('hält seinem/deinem Blick stand'), 'German repair block lost the correct standhalten form');
assert(context.window.buildCupidRoleplayQualityRepairBlock({
    reason: awakeStateIssue.reason,
    issues: awakeStateIssue.issues
}, 'ko', 'Yuna').includes('already awake'), 'Awake-state repair instruction is missing');
assert(context.window.buildCupidRoleplayQualityRepairBlock({
    reason: 'visible_json_protocol_artifact',
    issues: ['visible_json_protocol_artifact']
}, 'en', 'Yuna').includes('Never place another JSON object'), 'Nested JSON repair instruction is missing');
const recoverQualityFallback = context.window.recoverCupidRoleplayQualityFallback;
assert(typeof recoverQualityFallback === 'function', 'Cupid roleplay quality fallback recovery is missing');
for (const [lang, text] of [
    ['ko', '그녀는 빛나는 별을 가리켰다.'], ['ko', '나라의 오래된 지도를 살폈다.'],
    ['ko', '나가는 길에 소리를 내는 새를 보았다.'], ['ko', '학교 내 복도는 조용했다.'],
    ['es', 'Ella dejó su taza sobre la mesa.'], ['pt', 'Ela colocou sua xícara na mesa.'], ['zh', '她把杯子放在了桌子上。'], ['zh-tw', '她把杯子放在了桌子上。']
]) {
    for (const legacy of [false, true]) {
        const parsed = legacy ? { text: `*${text}*` } : { text, segments: [{ type: 'narration', text }] };
        assert(!getQualityIssue(parsed, { lang, charKey: 'Yuna' }).shouldRetry, `${lang}: valid narration rejected: ${text}`);
        assert(recoverQualityFallback(parsed, { lang, charKey: 'Yuna' }) === null, `${lang}: valid narration must not be edited or deleted`);
    }
}
for (const text of ['나는 창문을 닫았다.', '내가 창문을 닫았다.', '너는 창문을 닫았다.']) {
    assert(issueCodes({ text, segments: [{ type: 'narration', text }] }, 'ko', 'Yuna').includes('narration_player_point_of_view'), 'Actual first/second person narration must still be detected');
}
assert(!context.window.buildCupidRoleplayQualityRepairBlock({ reason: 'narration_player_point_of_view' }, 'ko', 'Yuna').includes('omit narration'), 'Viewpoint repair must not prescribe deleting valid narration');
for (const legacy of [false, true]) {
    const valid = '그녀는 빛나는 별을 가리켰다.';
    const mixed = `${valid} 나는 창문을 닫았다.`;
    const parsed = legacy ? { text: `*${mixed}* 저 별이야.` } : { text: mixed, segments: [{ type: 'narration', text: mixed }, { type: 'dialogue', text: '저 별이야.' }] };
    const recovered = recoverQualityFallback(parsed, { lang: 'ko', charKey: 'Yuna' });
    assert(recovered && recovered.text.includes(valid) && recovered.text.includes('저 별이야.') && !recovered.text.includes('나는 창문'), 'Recovery must keep valid narration and dialogue in a mixed draft');
    assert(recovered.qualityRecovery.repairedSegments === 1 && recovered.qualityRecovery.droppedSegments === 0, 'Mixed narration must be repaired at sentence granularity');
}
const recoveredRepeatedReply = recoverQualityFallback({
    text: repeatedRoleplayReply,
    segments: [{ type: 'dialogue', text: repeatedRoleplayReply }]
}, {
    lang: 'ko',
    charKey: 'Yuna',
    recentMessages: [{ role: 'assistant', content: repeatedRoleplayReply }],
    latestUserText: '*continue*'
});
assert(recoveredRepeatedReply?.qualityRecovery?.acceptedAfterRetries === true,
'A valid response must remain displayable after duplicate-regeneration attempts are exhausted');
const recoveredKoreanReply = recoverQualityFallback({
    text: '*당신을 바라본다.* 괜찮아?',
    segments: [
        { type: 'narration', text: '당신을 바라본다.' },
        { type: 'dialogue', text: '괜찮아?' }
    ],
    expression: 'soft',
    affinity: 1
}, { lang: 'ko', charKey: 'Yuna' });
assert(recoveredKoreanReply?.text === '괜찮아?'
    && recoveredKoreanReply.segments.length === 1
    && recoveredKoreanReply.segments[0].type === 'dialogue',
'Persistent player-POV narration was not removed while preserving valid dialogue');
assert(recoverQualityFallback({
    text: '*당신을 바라본다.*',
    segments: [{ type: 'narration', text: '당신을 바라본다.' }]
}, { lang: 'ko', charKey: 'Yuna' }) === null,
'Quality fallback must not commit an empty response after removing invalid narration');
assert(recoverQualityFallback({
    text: 'Ihr langes schwarzes Haar fällt über die Schulter.',
    segments: [{ type: 'dialogue', text: 'Ihr langes schwarzes Haar fällt über die Schulter.' }]
}, { lang: 'de', charKey: 'Yuna' }) === null,
'Quality fallback must not bypass character canon failures');

const groupNamesByLanguage = {
    en: ['Seoyeon', 'Dain'],
    es: ['Seoyeon', 'Dain'],
    ja: ['ソヨン', 'ダイン'],
    fr: ['Seoyeon', 'Dain'],
    de: ['Seoyeon', 'Dain'],
    pt: ['Seoyeon', 'Dain'],
    zh: ['书妍', '多因']
,
    'zh-tw': ['書妍', '多因']
};
for (const lang of languages) {
    const [leadName, tempterName] = groupNamesByLanguage[lang];
    const promptData = context.window.getPromptData(lang, 'Alex');
    const agencyRule = context.window.CupidFreeTalkCore.buildCharacterAgencyRule(lang);
    const groupPrompt = context.window.buildCupidGroupSystemPrompt({
        lang,
        participants: [
            { id: 'Seoyeon', name: leadName, role: 'lead' },
            { id: 'Dain', name: tempterName, role: 'tempter' }
        ],
        locationName: 'Classroom',
        context: 'Both characters face the protagonist together.',
        extraGuideline: 'Keep both voices distinct.',
        playerName: 'Alex',
        choiceState: 'The protagonist told the truth.',
        gameContexts: { Seoyeon: 'She discovered the message.', Dain: 'She approached first.' },
        affinities: { Seoyeon: 12, Dain: 34 },
        promptData
    });
    const parts = splitCacheBoundary(groupPrompt, `group/${lang}`);
    assert(parts.stable.includes(agencyRule), `group/${lang} lost localized character agency`);
    assert(parts.stable.includes(`[Character Core — ${leadName}]`)
        && parts.stable.includes(`[Character Core — ${tempterName}]`),
    `group/${lang} does not isolate both character cards for local prompt compaction`);
    assert(parts.stable.includes(leadName) && parts.stable.includes(tempterName),
        `group/${lang} lost exact localized speaker names`);
    assert(parts.stable.includes('Score recovery separately for each character: each may recover at most +3')
        && !parts.stable.includes('+3 total across both characters')
        && !parts.stable.includes('sum of positive affinity values'),
        `group/${lang} lost the recovery distribution rule`);
    assert(parts.stable.includes('[Group choice mission]')
        && parts.stable.includes("the unchosen character's affinity must be negative")
        && parts.stable.includes('unavoidable loss to -3')
        && parts.stable.includes('each of them an affinity of -3 or lower'),
        `group/${lang} lost the shared group-choice loss rule`);
    assert(parts.stable.includes('the committed partner speaks first')
        && parts.stable.includes('Include both characters exactly once'),
    `group/${lang} no longer guarantees the harmed-partner then tempter response order`);
    assert(parts.stable.includes('Both characters must directly confront the protagonist in every response')
        && parts.stable.includes('whether he was two-timing from the start')
        && parts.stable.includes('whether he was playing with them')
        && parts.stable.includes('requires an explanation'),
    `group/${lang} does not make both characters directly demand an explanation from the protagonist`);
    assert(parts.stable.includes('guilt of hurting the other person')
        && parts.stable.includes('desire to keep the protagonist and be chosen')
        && parts.stable.includes('Do not retreat or yield merely out of guilt'),
    `group/${lang} tempter does not hold guilt and possessive desire at the same time`);
    assert(parts.stable.includes('They may question, answer, or challenge each other')
        && parts.stable.includes('never end a response speaking only to each other'),
    `group/${lang} lost character-to-character dialogue or allows it to displace the protagonist confrontation`);
    assert(parts.stable.includes('Allowed expressions:'),
        `group/${lang} does not expose each participant expression asset contract`);
    assert(parts.stable.includes('not automatic objective fact')
        && parts.stable.includes('Treat feasible user-owned action as an attempt')
        && parts.stable.includes("another character's state, feelings, consent, or completed outcomes"),
        `group/${lang} still turns the protagonist's latest message into automatic objective fact`);
    assert(parts.stable.includes('small succulents')
        && parts.stable.includes('rhythm games')
        && parts.stable.includes('Do not recite both characters’ preferences as shared dialogue material'),
        `group/${lang} does not carry both distinct relationship profiles into the shared scene`);
    assert(parts.dynamic.includes('current affinity=12') && parts.dynamic.includes('current affinity=34'),
        `group/${lang} lost dynamic affinity state`);

    const socialPrompt = context.window.buildCupidGroupSystemPrompt({
        lang,
        groupMode: 'route_social',
        participants: [
            { id: 'Seoyeon', name: leadName, role: 'focus' },
            { id: 'Dain', name: tempterName, role: 'companion' }
        ],
        locationName: 'Student Council Room',
        context: 'The gym schedule overlaps and all three are resolving it.',
        extraGuideline: 'Keep the exchange casual and let both characters listen to each other.',
        playerName: 'Alex',
        choiceState: 'Dain arrived to check the schedule.',
        gameContexts: { Seoyeon: 'She prepared the schedule.', Dain: 'She needs an extra practice slot.' },
        affinities: { Seoyeon: 12, Dain: 34 },
        promptData
    });
    const socialParts = splitCacheBoundary(socialPrompt, `group-social/${lang}`);
    assert(context.window.CupidFreeTalkCore.getStablePromptFingerprint(groupPrompt)
        !== context.window.CupidFreeTalkCore.getStablePromptFingerprint(socialPrompt),
    `group-social/${lang} shares the confrontation cache fingerprint`);
    assert(socialParts.stable.includes('Natural three-person conversation')
        && socialParts.stable.includes('The focus character carries the scene’s topic')
        && socialParts.stable.includes('companion responds as a person with independent judgment and desires'),
    `group-social/${lang} lost focus and companion agency`);
    assert(socialParts.stable.includes('Let both characters hear what was just said or done')
        && socialParts.stable.includes('must not push the protagonist out'),
    `group-social/${lang} lost natural character-to-character exchange`);
    assert(socialParts.stable.includes('do not invent jealousy, interrogation, or a secret reveal')
        && !socialParts.stable.includes('two-timing from the start')
        && !socialParts.stable.includes('-40 or -50'),
    `group-social/${lang} leaks the betrayal confrontation`);
    assert(socialParts.stable.includes('Score affinity separately for each character. Each may gain at most +3')
        && socialParts.stable.includes('one character’s score never reduces the other’s')
        && !socialParts.stable.includes('must not exceed +3')
        && socialParts.stable.includes('Do not award points merely for continuing the conversation'),
    `group-social/${lang} lost bounded, behavior-based affinity scoring`);
    assert(socialParts.stable.includes('[Group choice mission]')
        && socialParts.stable.includes("the unchosen character's affinity must be negative")
        && socialParts.stable.includes('unavoidable loss to -3')
        && socialParts.stable.includes('each of them an affinity of -3 or lower'),
    `group-social/${lang} lost the shared group-choice loss rule`);
    assert(socialParts.dynamic.includes('current affinity=12') && socialParts.dynamic.includes('current affinity=34'),
        `group-social/${lang} lost dynamic affinity state`);

    const rivalryPrompt = context.window.buildCupidGroupSystemPrompt({
        lang,
        groupMode: 'route_rivalry',
        participants: [
            { id: 'Seoyeon', name: leadName, role: 'focus' },
            { id: 'Dain', name: tempterName, role: 'companion' }
        ],
        locationName: 'Student Council Room',
        context: 'The protagonist must say whom to help first.',
        extraGuideline: 'Keep the competition subtle and character-specific.',
        playerName: 'Alex',
        choiceState: 'Both characters are waiting for a concrete answer.',
        gameContexts: { Seoyeon: 'She prepared the schedule.', Dain: 'She needs an extra practice slot.' },
        affinities: { Seoyeon: 12, Dain: 34 },
        promptData
    });
    const rivalryParts = splitCacheBoundary(rivalryPrompt, `group-rivalry/${lang}`);
    assert(context.window.CupidFreeTalkCore.getStablePromptFingerprint(rivalryPrompt)
        !== context.window.CupidFreeTalkCore.getStablePromptFingerprint(socialPrompt),
    `group-rivalry/${lang} shares the social cache fingerprint`);
    assert(rivalryParts.stable.includes('Subtle rivalry over a choice')
        && rivalryParts.stable.includes('Do not let the two characters compromise it away')
        && rivalryParts.stable.includes('does not instantly pretend to be fine or gracefully yield')
        && rivalryParts.stable.includes("the unchosen character's affinity must be negative")
        && rivalryParts.stable.includes('unavoidable loss to -3')
        && rivalryParts.stable.includes('each of them an affinity of -3 or lower')
        && !rivalryParts.stable.includes('do not apply an automatic fixed penalty merely because a choice was made'),
    `group-rivalry/${lang} lost the unavoidable but minimizable loss for the unchosen character`);
    assert(rivalryParts.dynamic.includes('[Current choice rivalry]')
        && rivalryParts.dynamic.includes('current affinity=12')
        && rivalryParts.dynamic.includes('current affinity=34'),
    `group-rivalry/${lang} lost dynamic state after the cache boundary`);
}

verifyLocalizedFreeTalkInventory();

for (const [alias, expectedKey] of [['书妍','Seoyeon'],['書妍','Seoyeon'],['李书妍','Seoyeon'],['李書妍','Seoyeon'],['由娜','Yuna'],['申由娜','Yuna'],['多因','Dain'],['姜多因','Dain'],['夏恩','Haeun'],['尹夏恩','Haeun'],['班主任','Teacher'],['班導師','Teacher'],['保健老师','Nurse'],['保健老師','Nurse'],['Docente de la clase','Teacher'],['Profesora tutora','Teacher'],['Enfermera escolar','Nurse'],['Professora responsável pela turma','Teacher'],['Enfermeira escolar','Nurse'],['Schulgesundheitslehrerin','Nurse'],['이서연','Seoyeon'],['신유나','Yuna'],['강다인','Dain'],['윤하은','Haeun'],['담임 선생님','Teacher'],['보건 선생님','Nurse'],['박민수','Minsu'],['珉洙','Minsu']]) assert(context.window.normalizePromptCharacterKey(alias) === expectedKey, `Mismatch for ${alias} -> ${expectedKey}`);
console.log(`Verified ${languages.length} non-Korean languages across ${characters.length} characters, plus ${activeFreeTalkIds.length} active scene prompts in all ${languages.length} languages.`);
