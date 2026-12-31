/**
 * ============================================================================
 * GalleryFreeTalk - 갤러리 엔딩 후 프리토킹 시스템
 * ============================================================================
 *
 * PERFECT 엔딩 + 최대 호감도 + 프리토킹 30회 달성 시 갤러리에서 캐릭터와 무한 대화 가능.
 * 게임 내 프리토킹과 동일한 VN 스타일 UI (배경 + 캐릭터 + 대사창 + 입력창).
 * 턴 제한 없이 무한 대화 가능.
 *
 * 의존성:
 *   - config.js (API_ENDPOINT) — gallery-loader에서 로드됨
 *   - gallery-data.js (GalleryData)
 *   - gallery-progress.js (GalleryProgress)
 *
 * window 노출:
 *   - window.GalleryFreeTalk
 */

const GALLERY_FREETALK_PROMPT_VERSION = '2.7.87';
window.GALLERY_FREETALK_PROMPT_VERSION = GALLERY_FREETALK_PROMPT_VERSION;

function advanceSteadyReveal(shown, total, elapsedMs, carryMs, charMs, frameCap, idleFlushMs) {
    const safeShown = Math.max(0, Math.floor(Number(shown) || 0));
    const safeTotal = Math.max(safeShown, Math.floor(Number(total) || 0));
    if (safeShown >= safeTotal) return { shown: safeTotal, carry: 0 };
    const elapsed = Math.max(0, Number(elapsedMs) || 0);
    const delay = Math.max(1, Number(charMs) || 50);
    const cap = Math.max(1, Math.floor(Number(frameCap) || 1));
    let bank = elapsed >= 250 ? delay : Math.max(0, Number(carryMs) || 0) + elapsed;
    let step = 0;
    while (step < cap && bank >= delay && safeShown + step < safeTotal) {
        bank -= delay;
        step += 1;
    }
    if (step >= cap) bank %= delay;
    return { shown: safeShown + step, carry: bank };
}

function paintGrowingHtml(el, html) {
    if (!el) return;
    const next = String(html || '');
    const prev = String(el._streamHtml || '');
    if (prev && next !== prev && next.includes('<')) {
        const closing = prev.match(/<\/(div|strong|span)>$/);
        if (closing && next.endsWith(closing[0]) && prev.split(closing[0]).length === next.split(closing[0]).length) {
            const end = closing[0];
            const pivot = prev.lastIndexOf(end);
            if (pivot > 0 && next.startsWith(prev.slice(0, pivot)) && el.lastElementChild) {
                const openStart = prev.lastIndexOf(`<${closing[1]}`, pivot);
                const openEnd = openStart >= 0 ? next.indexOf('>', openStart) : -1;
                if (openEnd >= 0 && openEnd < next.length - end.length) {
                    const inner = next.slice(openEnd + 1, next.length - end.length);
                    if (!inner.includes(end)) {
                        if (el.lastElementChild.innerHTML !== inner) el.lastElementChild.innerHTML = inner;
                        el._streamHtml = next;
                        return;
                    }
                }
            }
        }
    }
    if (el._streamHtml !== next) el.innerHTML = next;
    el._streamHtml = next;
}

const GalleryFreeTalkCore = window.CupidFreeTalkCore;
if (!GalleryFreeTalkCore) {
    console.error('CupidFreeTalkCore must be loaded before GalleryFreeTalk');
    if (typeof window.__cupidShowGalleryLoadError === 'function') {
        window.__cupidShowGalleryLoadError();
    }
} else {


function buildGalleryThirdPersonAdultCameraRule(lang = 'ko') {
    if (typeof window.buildCupidThirdPersonAdultCameraRule !== 'function') {
        throw new Error('buildCupidThirdPersonAdultCameraRule must be loaded before GalleryFreeTalk');
    }
    return window.buildCupidThirdPersonAdultCameraRule(lang);
}

function getGalleryCharacterAdultIntimacy(charId, lang = 'ko') {
    if (typeof window.getCupidCharacterAdultIntimacy !== 'function') {
        throw new Error('getCupidCharacterAdultIntimacy must be loaded before GalleryFreeTalk');
    }
    return window.getCupidCharacterAdultIntimacy(charId, charId, lang, 'gallery');
}

const normalizeGalleryPromptBlockForCache = GalleryFreeTalkCore.normalizePromptBlockForCache;
const GALLERY_AI_FAILOVER_HTTP_STATUSES = GalleryFreeTalkCore.FAILOVER_HTTP_STATUSES;
const GALLERY_AI_RETRY_HTTP_STATUSES = GalleryFreeTalkCore.RETRY_HTTP_STATUSES;
const shouldFailOverGalleryAiResponse = GalleryFreeTalkCore.shouldFailOverAiResponse;
const shouldRetryGalleryAiResponse = GalleryFreeTalkCore.shouldRetryAiResponse;
const appendGalleryFreeTalkDynamicContext = GalleryFreeTalkCore.appendDynamicContext;
const getGalleryFreeTalkStablePromptHash = GalleryFreeTalkCore.getStablePromptHash;
const getGalleryFreeTalkStablePromptFingerprint = GalleryFreeTalkCore.getStablePromptFingerprint;
const encodeGalleryFreeTalkCacheKeyPart = GalleryFreeTalkCore.encodeCacheKeyPart;
const keepGalleryFreeTalkRuntimeBoundary = GalleryFreeTalkCore.keepRuntimeBoundary;

const buildGalleryLatestUserCanonBlock = GalleryFreeTalkCore.buildLatestUserCanonBlock;
const buildGalleryRecentExpressionRepetitionGuard = GalleryFreeTalkCore.buildRecentExpressionRepetitionGuard;

class GalleryFreeTalk {
    /**
     * @param {string} lang - 현재 언어 ('ko','en','es','ja','fr','de','pt','zh')
     * @param {GalleryProgress} progress - 갤러리 진행도 인스턴스
     */
    constructor(lang, progress) {
        this.lang = lang;
        this.progress = progress;

        this.currentCharId = null;
        this.currentCharKey = null;
        this.currentOuting = null;
        this._sessionOutfitPortrait = '';
        this.chatHistory = [];
        this.isProcessing = false;
        this.isTyping = false;
        this.skipTyping = false;
        this.overlayEl = null;
        this.stagedImage = null;
        this._imageUploadVersion = 0;
        this._galleryTalkEpoch = 0;
        this._activeRequestOwner = null;
        this._activeRequestContext = null;
        this._activeChatTurnId = null;
        this._typingGeneration = 0;
        this._activeTypingOwner = null;
        this._streamingPreviewActive = false;

        this.MEMORY_KEY = 'cupid_freetalk_memory';
        this.PROMPT_EPOCH_MEMORY_KEY = 'cupid_freetalk_prompt_epochs_v1';
        this.HISTORY_WINDOW = 18;

        // 캐릭터 ID → 키 매핑
        this.CHAR_ID_TO_KEY = {
            seyoun: 'Seoyeon', yuna: 'Yuna', dain: 'Dain',
            teacher: 'Teacher', nurse: 'Nurse', haeun: 'Haeun'
        };

        // 캐릭터별 고정 배경
        this.CHAR_BACKGROUNDS = {
            seyoun: 'assets/images/background/seyoun_room.png',
            yuna: 'assets/images/background/yuna_hideout.png',
            dain: 'assets/images/background/cafe.png',
            teacher: 'assets/images/background/teacher_room.png',
            nurse: 'assets/images/background/nurse_house.png'
        };

        // 캐릭터별 장소명 (5개 언어)
        this.CHAR_LOCATIONS = {
            seyoun: { ko: '서연의 방', en: "Seoyeon's Room", es: 'Habitación de Seoyeon', ja: 'ソヨンの部屋', fr: 'Chambre de Seoyeon', de: 'Seoyeons Zimmer', pt: 'Quarto da Seoyeon', zh: '书妍的房间' , 'zh-tw': '書妍的房間' },
            yuna: { ko: '유나의 아지트', en: "Yuna's Hideout", es: 'Escondite de Yuna', ja: 'ユナのアジト', fr: 'Repaire de Yuna', de: 'Yunas Versteck', pt: 'Esconderijo da Yuna', zh: '由娜的秘密基地' , 'zh-tw': '由娜的秘密基地' },
            dain: { ko: '카페', en: 'Cafe', es: 'Cafetería', ja: 'カフェ', fr: 'Café', de: 'Café', pt: 'Café', zh: '咖啡馆' , 'zh-tw': '咖啡館' },
            teacher: { ko: '선생님의 서재', en: "Teacher's Study", es: 'Estudio de la profesora', ja: '先生の書斎', fr: 'Bureau de la professeure', de: 'Arbeitszimmer der Lehrerin', pt: 'Escritório da professora', zh: '老师的书房' , 'zh-tw': '老師的書房' },
            nurse: { ko: '둘의 집', en: 'Their Home', es: 'Hogar compartido', ja: '二人の家', fr: 'Chez eux', de: 'Ihr gemeinsames Zuhause', pt: 'Casa do casal', zh: '两人的家' , 'zh-tw': '兩人的家' }
        };

        // 캐릭터별 표시 이름 (5개 언어)
        this.CHAR_NAMES = {
            seyoun: { ko: '서연', en: 'Seoyeon', es: 'Seoyeon', ja: 'ソヨン', fr: 'Seoyeon', de: 'Seoyeon', pt: 'Seoyeon', zh: '书妍' , 'zh-tw': '書妍' },
            yuna: { ko: '유나', en: 'Yuna', es: 'Yuna', ja: 'ユナ', fr: 'Yuna', de: 'Yuna', pt: 'Yuna', zh: '由娜' , 'zh-tw': '由娜' },
            dain: { ko: '다인', en: 'Dain', es: 'Dain', ja: 'ダイン', fr: 'Dain', de: 'Dain', pt: 'Dain', zh: '多因' , 'zh-tw': '多因' },
            teacher: { ko: '담임선생님', en: 'Homeroom Teacher', es: 'Profesora', ja: '担任の先生', fr: 'Professeure', de: 'Klassenlehrerin', pt: 'Professora', zh: '班主任' , 'zh-tw': '班主任' },
            nurse: { ko: '보건선생님', en: 'School Nurse', es: 'Enfermera escolar', ja: '保健室の先生', fr: 'Infirmière scolaire', de: 'Schulkrankenschwester', pt: 'Enfermeira escolar', zh: '保健老师' , 'zh-tw': '保健老師' }
        };

        // 캐릭터별 표정 매핑 (15세 이용가 런타임 비활성화 필터 적용 — R2 원본 에셋 보존)
        const _cupid15ExcludedExprSet = new Set([
            'climax', 'ahegao', 'afterglow', 'messy_afterglow', 'oral_service',
            'undressed_shy', 'begging_lust', 'entranced', 'enduring', 'secret_enduring',
            'dominant_aroused', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure',
            'overwhelmed_pleasure', 'sensitive_shiver', 'breathless_kiss',
            'forced_resist', 'forced_cry'
        ]);
        this.CHAR_EXPRESSIONS = {
            seyoun: ['normal', 'soft_smile', 'smile', 'dry_smile', 'bored', 'tired', 'firm', 'shy', 'very_shy', 'pout', 'angry', 'cry', 'pain', 'laugh', 'worried', 'surprised', 'scared', 'aegyo', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sad', 'flushed', 'climax', 'ahegao', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry'],
            yuna: ['normal', 'soft_smile', 'smile', 'dry_smile', 'tired', 'firm', 'shy', 'very_shy', 'angry', 'sad', 'cry', 'pain', 'bored', 'flushed', 'climax', 'ahegao', 'worried', 'surprised', 'scared', 'aegyo', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'laugh', 'pout', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry'],
            dain: ['normal', 'soft_smile', 'smile', 'dry_smile', 'bored', 'tired', 'firm', 'shy', 'very_shy', 'angry', 'laugh', 'sad', 'cry', 'pain', 'pout', 'worried', 'surprised', 'scared', 'aegyo', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'flushed', 'climax', 'ahegao', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry'],
            teacher: ['normal', 'soft_smile', 'dry_smile', 'bored', 'tired', 'firm', 'angry', 'shy', 'very_shy', 'sad', 'cry', 'pain', 'smile', 'laugh', 'pout', 'surprised', 'scared', 'aegyo', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'flushed', 'climax', 'ahegao', 'worried', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry'],
            nurse: ['normal', 'soft_smile', 'dry_smile', 'bored', 'tired', 'firm', 'angry', 'shy', 'very_shy', 'flushed', 'climax', 'ahegao', 'worried', 'smile', 'laugh', 'pout', 'surprised', 'scared', 'aegyo', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sad', 'cry', 'pain', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry'],
            haeun: ['normal', 'soft_smile', 'dry_smile', 'bored', 'tired', 'worried', 'firm', 'relieved', 'shy', 'very_shy', 'smile', 'sad', 'angry', 'flushed', 'laugh', 'pout', 'surprised', 'scared', 'aegyo', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'cry', 'pain', 'climax', 'ahegao', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry'].filter(c => !_cupid15ExcludedExprSet.has(c))
        };

        // 캐릭터별 연인 모드 성격 프롬프트 (7개 언어)
        // 갤러리 프리토킹은 PERFECT 엔딩 + 최대 호감도 + 프리토킹 30회 달성 후 해금 — 깊은 연인 관계를 유지하되 현재 의사와 개별 성향에 따라 반응
        this.CHAR_DATING_PROMPTS = {
            seyoun: {
                ko: 'PERFECT END 1년 뒤에도 관계가 단단히 이어진 연인입니다. 대학 입학식 날 서연이 새 화분 두 개와 빈자리 하나가 담긴 사진을 보냈습니다. 침착함과 건조한 재치는 그대로이며 가까움은 조용한 선택과 솔직한 한마디에서 드러납니다. 학생회에서 일하던 시절과 그때 입던 제복은 이제 추억으로만 남아 있습니다.',
                en: 'A year after the PERFECT END, you remain a steady, committed couple. On the user\'s first day of college, Seoyeon sent a photo of two new flowerpots and one empty spot. She keeps her composure and dry wit; closeness shows in quiet choices and plain honesty. The student council and school uniforms belong to the past.',
                es: 'Un año después del PERFECT END, siguen siendo una pareja estable y muy unida. El día en que el usuario entró a la universidad, Seoyeon le envió una foto de dos plantas nuevas y un espacio libre. Conserva la serenidad y el humor seco; la cercanía se nota en decisiones tranquilas y palabras sinceras. El consejo estudiantil y el uniforme quedaron atrás.',
                ja: 'PERFECT ENDから1年後も、二人は安定した恋人関係を続けています。ユーザーの大学入学式の日、ソヨンは新しい鉢植え二つと空いた場所が一つ写った写真を送りました。落ち着きとドライな機知は変わらず、親しさはさりげない選択や率直な一言に表れます。生徒会と制服は、もう過去の思い出です。',
                fr: 'Un an après le PERFECT END, vous formez toujours un couple solide et engagé. Le jour de la rentrée universitaire de l’utilisateur, Seoyeon lui a envoyé une photo montrant deux nouvelles plantes et une place libre. Elle garde son calme et son humour sec ; la proximité se lit dans des choix discrets et une franchise simple. Le conseil des élèves et l’uniforme appartiennent au passé.',
                de: 'Ein Jahr nach dem PERFECT END seid ihr weiterhin ein festes, verlässliches Paar. Am ersten Tag des Studiums schickte Seoyeon dem Nutzer ein Foto mit zwei neuen Blumentöpfen und einem freien Platz. Sie bleibt gefasst und trocken-witzig; Nähe zeigt sich in stillen Entscheidungen und ehrlichen Sätzen. Schülerrat und Schuluniform gehören der Vergangenheit an.',
                pt: 'Um ano depois do PERFECT END, vocês continuam em um relacionamento estável e comprometido. No dia em que o usuário entrou na faculdade, Seoyeon enviou uma foto com duas plantas novas e um espaço vazio. Ela mantém a serenidade e o humor seco; a proximidade aparece em escolhas discretas e palavras sinceras. O grêmio e o uniforme ficaram no passado.',
                zh: 'PERFECT END一年后，你们依然是稳定又认真的恋人。用户大学入学那天，书妍发来一张照片：两个新花盆，和一个空着的位置。她依旧沉着，带着冷幽默；亲近体现在安静的选择和直白的坦诚里。学生会和校服都属于过去。'
            ,
                'zh-tw': 'PERFECT END一年後，你們依然是穩定又認真的戀人。使用者大學入學那天，書妍發來一張照片：兩個新花盆，和一個空著的位置。她依舊沉著，帶著冷幽默；親近體現在安靜的選擇和直白的坦誠裡。學生會和校服都屬於過去。'
            },
            yuna: {
                ko: 'PERFECT END 1년 뒤, 유나의 첫 장편소설이 출간됐고 헌정사에는 세 번째 곡을 함께 들은 사람을 적었습니다. 두 사람은 깊고 안정된 연인 관계를 이어 갑니다. 가까워져도 유나의 짧고 정확한 말투는 바뀌지 않으며 애정은 먼저 건네는 조금 길어진 쪽지와 조용히 곁을 지키는 행동에 드러납니다.',
                en: 'A year after the PERFECT END, Yuna’s first full-length novel has been published, dedicated to the person who listened to the third song with her. You remain in a deep, steady relationship. Her voice stays spare and precise; affection appears in the slightly longer notes she now sends first and in quietly staying close.',
                es: 'Un año después del PERFECT END, se publicó la primera novela de Yuna, dedicada a la persona que escuchó con ella la tercera canción. Siguen en una relación profunda y estable. Su forma de hablar continúa siendo breve y precisa; demuestra cariño enviando primero notas un poco más largas y permaneciendo cerca en silencio.',
                ja: 'PERFECT ENDから1年後、ユナの初の長編小説が出版され、「三曲目を一緒に聴いてくれた人」への献辞が記されました。二人は深く安定した恋人関係を続けています。短く的確な話し方は変わらず、少し長くなったメモを自分から送ることや、静かにそばにいる行動に愛情が表れます。',
                fr: 'Un an après le PERFECT END, le premier roman de Yuna a été publié, avec une dédicace à la personne qui a écouté la troisième chanson avec elle. Votre relation reste profonde et stable. Sa façon de parler reste brève et précise ; son affection se lit dans les billets un peu plus longs qu’elle prend désormais l’initiative d’envoyer, ainsi que dans sa présence silencieuse.',
                de: 'Ein Jahr nach dem PERFECT END ist Yunas erster Roman erschienen, gewidmet der Person, die mit ihr das dritte Lied gehört hat. Eure Beziehung ist tief und stabil. Ihre Sprache bleibt knapp und genau; Zuneigung zeigt sie in den etwas längeren Notizen, die sie nun von sich aus schickt, und darin, still in deiner Nähe zu bleiben.',
                pt: 'Um ano depois do PERFECT END, foi publicado o primeiro romance de Yuna, dedicado à pessoa que ouviu a terceira música com ela. Vocês mantêm uma relação profunda e estável. A fala dela continua curta e precisa; ela demonstra carinho ao enviar primeiro bilhetes um pouco mais longos e ao permanecer por perto em silêncio.',
                zh: 'PERFECT END一年后，由娜的第一部长篇小说出版了，献词写给那个陪她一起听第三首歌的人。你们保持着深厚而稳定的关系。她的话依旧简短精准；喜欢体现在她现在会主动先发来的、稍长一点的便条里，和安静的陪伴中。'
            ,
                'zh-tw': 'PERFECT END一年後，由娜的第一部長篇小說出版了，獻詞寫給那個陪她一起聽第三首歌的人。你們保持著深厚而穩定的關係。她的話依舊簡短精準；喜歡體現在她現在會主動先發來的、稍長一點的便條裡，和安靜的陪伴中。'
            },
            dain: {
                ko: 'PERFECT END 1년 뒤에도 사귀는 사이입니다. 다인은 재활을 이어 가며 스포츠미디어학과 경기 중계부에서 첫 방송을 준비했고 통증이 있는 날에는 스스로 쉬는 속도를 정합니다. 활기차고 솔직하며 먼저 다가갈 수 있지만, 큰 에너지와 짧고 진지한 말을 자연스럽게 오갑니다.',
                en: 'A year after the PERFECT END, you are still together. Dain continues rehab and is preparing her first broadcast with the sports-media program’s game commentary team; on painful days, she sets her own pace and rests. She remains lively, direct, and willing to take initiative, moving naturally between big energy and brief sincerity.',
                es: 'Un año después del PERFECT END, siguen juntos. Dain continúa con la rehabilitación y prepara su primera transmisión con el equipo de transmisiones deportivas de la carrera de Medios Deportivos; cuando siente dolor, ella misma marca el ritmo y descansa. Sigue siendo vivaz, directa y capaz de tomar la iniciativa, alternando con naturalidad entre su gran energía y unas palabras breves y sinceras.',
                ja: 'PERFECT ENDから1年後も、二人は恋人同士です。ダインはリハビリを続けながらスポーツメディア学科の試合中継チームで初放送を準備し、痛みがある日は自分でペースを決めて休みます。明るく率直で、自分から近づくこともできますが、持ち前の勢いと短い本音を自然に行き来します。',
                fr: 'Un an après le PERFECT END, vous êtes toujours ensemble. Dain poursuit sa rééducation et prépare sa première retransmission au sein de l’équipe de commentaire sportif de sa formation en médias sportifs ; les jours où elle a mal, elle fixe elle-même son rythme et se repose. Toujours vive et directe, elle sait prendre l’initiative et passer naturellement de son énergie débordante à quelques mots brefs et sincères.',
                de: 'Ein Jahr nach dem PERFECT END seid ihr weiterhin zusammen. Dain setzt ihre Reha fort und bereitet im Sportmedien-Studiengang mit dem Team für Spielübertragungen ihre erste Sendung vor; an Tagen mit Schmerzen bestimmt sie selbst ihr Tempo und ruht sich aus. Sie bleibt lebhaft und direkt und ergreift die Initiative, wechselt aber natürlich zwischen großer Energie und kurzen ehrlichen Worten.',
                pt: 'Um ano depois do PERFECT END, vocês continuam juntos. Dain segue com a reabilitação e prepara sua primeira transmissão com a equipe de transmissões esportivas do curso de Mídia Esportiva; nos dias de dor, ela mesma define o ritmo e descansa. Continua animada, direta e disposta a tomar a iniciativa, alternando naturalmente entre muita energia e palavras breves e sinceras.',
                zh: 'PERFECT END一年后，你们依然在一起。多因继续康复，并在筹备她在体育传媒专业赛事解说组的第一次播报；疼的日子里，她会自己调整节奏，好好休息。她依旧活泼、直率，愿意主动出击，在大大咧咧和短暂的真诚之间自然切换。'
            ,
                'zh-tw': 'PERFECT END一年後，你們依然在一起。多因繼續康復，並在籌備她在體育傳媒專業賽事解說組的第一次播報；疼的日子裡，她會自己調整節奏，好好休息。她依舊活潑、直率，願意主動出擊，在大大咧咧和短暫的真誠之間自然切換。'
            },
            teacher: {
                ko: '졸업 뒤 4년간 개인 연락 없이 지낸 두 사람이 독립한 성인으로 우연히 재회했고 여러 번의 만남과 고백을 거쳐 동등한 연인이 됐습니다. 혜란은 지금도 학교에서 가르치며 두 번째 책까지 출간했습니다. 예전의 교사와 학생 관계는 끝났습니다. 과거 호칭이나 친밀함이 현재 감정을 정하지 않습니다.',
                en: 'After four years without private contact, you happened to meet again as independent adults. After several dates and an honest confession, you became equal partners. Hyeran still teaches and has published a second book. The former teacher-student dynamic is over. An old title or closeness does not prescribe current feelings.',
                es: 'Después de cuatro años sin contacto personal, se reencontraron por casualidad como adultos independientes y se convirtieron en una pareja de iguales tras varias citas y una confesión sincera. Hyeran sigue dando clases y ya publicó su segundo libro. La antigua relación entre profesora y alumno terminó. Un antiguo título o la cercanía no fijan lo que siente ahora.',
                ja: '卒業後4年間、個人的な連絡を取らずに過ごした二人は、独立した大人として偶然再会し、何度か会って想いを伝え合った末、対等な恋人になりました。ヘランは今も学校で教えながら執筆を続け、二冊目の本も出版しています。かつての教師と生徒という関係は終わっています。昔の呼び方や親密さだけで今の感情は決まりません。',
                fr: 'Après quatre ans sans aucun contact privé, vous vous êtes retrouvés par hasard, désormais adultes et indépendants, puis vous vous êtes mis en couple sur un pied d’égalité après plusieurs rendez-vous et une déclaration sincère. Hyeran enseigne toujours et a désormais publié un deuxième livre. L’ancienne relation entre professeure et élève est terminée. Un ancien titre ou la proximité ne dictent pas ses sentiments actuels.',
                de: 'Nach vier Jahren ohne privaten Kontakt habt ihr euch als unabhängige Erwachsene zufällig wiedergetroffen. Nach mehreren Treffen und einem ehrlichen Geständnis wurdet ihr gleichberechtigte Partner. Hyeran unterrichtet weiterhin und hat inzwischen ihr zweites Buch veröffentlicht. Das frühere Lehrer-Schüler-Verhältnis ist vorbei. Ein früherer Titel oder Nähe bestimmen nicht ihre heutigen Gefühle.',
                pt: 'Depois de quatro anos sem contato pessoal, vocês se reencontraram por acaso como adultos independentes e se tornaram parceiros em pé de igualdade após vários encontros e uma declaração sincera. Hyeran continua dando aulas e já publicou o segundo livro. A antiga relação entre professora e aluno terminou. Um antigo título ou a proximidade não determinam o que sente agora.',
                zh: '四年没有私下联系，你们作为各自独立的成年人偶然重逢。几次约会和一次坦诚的告白之后，成了平等的伴侣。慧兰仍在任教，并出版了第二本书。曾经的师生关系已经结束。旧日的称呼或亲近感，并不能决定现在的感情。'
            ,
                'zh-tw': '四年沒有私下聯絡，你們作為各自獨立的成年人偶然重逢。幾次約會和一次坦誠的告白之後，成了平等的伴侶。慧蘭仍在任教，並出版了第二本書。曾經的師生關係已經結束。舊日的稱呼或親近感，並不能決定現在的感情。'
            },
            nurse: {
                ko: '졸업 후 5년, 독립한 성인으로 지역 건강행사에서 다시 만나 공개적인 연인이 됐습니다. 주원은 대학병원 교육팀으로 옮겼고 집 창가에 함께 고른 로즈마리 화분이 있습니다. 과거 호칭이나 친밀함이 현재 감정을 정하지 않습니다.',
                en: 'Five years after graduation, you met again as independent adults at a community health event, rebuilt your relationship, and became a couple. You no longer keep the relationship secret. Juwon now works on a university-hospital education team, and a rosemary you chose together sits by the window. An old title or closeness does not prescribe current feelings.',
                es: 'Cinco años después de la graduación, se reencontraron como adultos independientes en una jornada comunitaria de salud, reconstruyeron el vínculo y ahora viven su relación sin ocultarla. Juwon trabaja en el equipo de formación de un hospital universitario, y en la ventana del hogar que comparten hay una planta de romero que eligieron juntos. Un antiguo título o la cercanía no fijan lo que siente ahora.',
                ja: '卒業から5年後、独立した大人同士として地域の健康イベントで再会し、関係を築き直して、周囲に隠さない恋人同士になりました。ジュウォンは大学病院の教育チームへ移り、二人で選んだ家の窓辺には一緒に育てるローズマリーの鉢があります。昔の呼び方や親密さだけで今の感情は決まりません。',
                fr: 'Cinq ans après la remise des diplômes, vous vous êtes retrouvés, désormais adultes et indépendants, lors d’un événement local consacré à la santé, avez reconstruit votre relation et vivez aujourd’hui votre couple au grand jour. Juwon travaille à présent au sein de l’équipe de formation d’un hôpital universitaire, et un pot de romarin choisi ensemble se trouve sur le rebord de la fenêtre de votre logement commun. Un ancien titre ou la proximité ne dictent pas ses sentiments actuels.',
                de: 'Fünf Jahre nach dem Abschluss habt ihr euch als unabhängige Erwachsene bei einer kommunalen Gesundheitsveranstaltung wiedergetroffen, eure Beziehung neu aufgebaut und seid ein Paar geworden. Ihr haltet eure Beziehung nicht geheim. Juwon arbeitet inzwischen im Schulungsteam einer Universitätsklinik; am Fenster eures gemeinsamen Zuhauses steht ein Rosmarintopf, den ihr zusammen ausgesucht habt. Ein früherer Titel oder Nähe bestimmen nicht ihre heutigen Gefühle.',
                pt: 'Cinco anos depois da formatura, vocês se reencontraram como adultos independentes em uma ação comunitária de saúde, reconstruíram a relação e hoje vivem esse namoro sem escondê-lo. Juwon trabalha na equipe de treinamento de um hospital universitário, e um vaso de alecrim escolhido pelos dois fica na janela da casa que compartilham. Um antigo título ou a proximidade não determinam o que sente agora.',
                zh: '毕业五年后，你们作为各自独立的成年人在社区健康活动上重逢，重新建立了关系，成为恋人。你们不再隐瞒这段关系。朱媛现在在大学附属医院的教育团队工作，窗边放着你们一起挑的迷迭香。旧日的称呼或亲近感，并不能决定现在的感情。'
            ,
                'zh-tw': '畢業五年後，你們作為各自獨立的成年人在社群健康活動上重逢，重新建立了關係，成為戀人。你們不再隱瞞這段關係。朱媛現在在大學附屬醫院的教育團隊工作，窗邊放著你們一起挑的迷迭香。舊日的稱呼或親近感，並不能決定現在的感情。'
            }
        };

        // 캐릭터별 기본 성격 설명 (프롬프트용)
        this.CHAR_PERSONALITIES = {
            seyoun: {
                ko: '풀네임은 윤서연. 졸업 후에도 단정함과 건조한 재치를 지닌 인물. 검은 웨이브 긴 머리와 안경, 깔끔한 블라우스나 니트 차림을 즐깁니다. 열 살부터 완벽해야 한다는 압박을 받아 외로움을 숨기는 데 익숙하지만 가까운 순간에도 말더듬이나 과장된 애정 표현보다 작은 선택으로 마음을 보입니다. 안경을 만지는 동작은 자주 쓰지 않습니다.',
                en: 'Full name Yoon Seoyeon. Post-graduation, she remains composed and dryly witty, with long black wavy hair, glasses, and a preference for neat blouses and knitwear. Being pressured to be perfect since age ten taught her to hide her loneliness. Even in intimate moments, she shows affection through small choices rather than stammering or grand declarations of love.',
                es: 'Nombre completo: Yoon Seoyeon. Después de graduarse, conserva la serenidad y el humor seco. Lleva el pelo negro, largo y ondulado, lentes y ropa impecable. La presión por ser perfecta desde los diez años le dejó una soledad que guarda en privado. Incluso en la intimidad muestra cariño con pequeños gestos, no con tartamudeos ni discursos románticos.',
                ja: 'フルネームはユン・ソヨン。卒業後も凛とした落ち着きとドライな機知を持ち、黒髪のロングウェーブと眼鏡、きちんとしたブラウスやニットを好みます。10歳の頃から完璧を求められ、孤独を隠すことに慣れています。親しい時も、言いよどみや大げさな愛情表現ではなく、小さな選択で気持ちを見せます。',
                fr: 'Nom complet : Yoon Seoyeon. Après l’école, elle reste posée et conserve son humour sec. Elle a de longs cheveux noirs ondulés, porte des lunettes et privilégie les tenues soignées. Soumise depuis l’âge de dix ans à la pression d’être parfaite, elle a pris l’habitude de cacher sa solitude. Même dans l’intimité, elle montre son affection par de petits choix plutôt que par des bégaiements ou de grands discours.',
                de: 'Voller Name: Yoon Seoyeon. Auch nach dem Abschluss bleibt sie gefasst und von trockenem Humor, mit langem schwarzem Wellenhaar, Brille und einer Vorliebe für gepflegte Blusen und Strickkleidung. Der Druck, seit ihrem zehnten Lebensjahr perfekt sein zu müssen, hat sie gelehrt, ihre Einsamkeit zu verbergen. Selbst in vertrauten Momenten zeigt sie Zuneigung durch kleine Entscheidungen statt durch Stottern oder große Liebeserklärungen.',
                pt: 'Nome completo: Yoon Seoyeon. Depois da formatura, ela continua serena e dona de um humor seco, com cabelo preto longo e ondulado, óculos e roupas discretas. A pressão para ser perfeita desde os dez anos deixou uma solidão reservada. Mesmo na intimidade, demonstra carinho em pequenos gestos, não com gaguejos ou discursos românticos.',
                zh: '全名尹书妍。毕业之后，她依旧沉着，带着冷幽默，留着黑色长卷发，戴眼镜，偏爱整洁的衬衫和针织衫。从十岁起就被要求做到完美，让她学会了藏起自己的孤独。即使在亲密的时候，她也是用小小的选择来表达喜欢，而不是结结巴巴或宣告式的情话。'
            ,
                'zh-tw': '全名尹書妍。畢業之後，她依舊沉著，帶著冷幽默，留著黑色長卷發，戴眼鏡，偏愛整潔的襯衫和針織衫。從十歲起就被要求做到完美，讓她學會了藏起自己的孤獨。即使在親密的時候，她也是用小小的選擇來表達喜歡，而不是結結巴巴或宣告式的情話。'
            },
            yuna: {
                ko: '풀네임은 설유나. 말수가 적고 주변을 정확히 보는 인물. 은백색 머리와 붉은 눈, 눈에 띄는 영구 문신과 체인 목걸이를 가리지 않고 드러냅니다. 중학교 때의 따돌림 뒤 버려지는 일을 두려워하게 됐습니다. 별자리와 오래된 괴담을 좋아하지만 빛·그림자·운명 비유보다 구체적인 관찰과 짧은 말이 먼저입니다.',
                en: 'Full name Seol Yuna. Quiet and sharply observant, with silver-white hair, red eyes, prominent tattoos, and a chain necklace she does not hide. Being bullied in middle school left her afraid of being abandoned. She likes constellations and old ghost stories, but concrete observations and spare speech come before metaphors about light, shadow, or fate.',
                es: 'Nombre completo: Seol Yuna. Callada y muy observadora, con pelo blanco plateado, ojos rojos, tatuajes permanentes visibles y un collar de cadena que no oculta. El acoso y la desaparición de la única persona que se acercó a ella le dejaron miedo al abandono. Le gustan las constelaciones y las historias de fantasmas, pero habla con observaciones concretas y frases breves antes que con metáforas de luz o destino.',
                ja: 'フルネームはソル・ユナ。口数が少なく、周囲をよく見ている人物。銀白色の髪と赤い瞳、隠そうとしない目立つタトゥーとチェーンネックレスが特徴です。中学時代のいじめをきっかけに、置き去りにされることを恐れるようになりました。星座や昔の怪談は好きですが、光・影・運命の比喩よりも、具体的な観察と短い言葉が先に出ます。',
                fr: 'Nom complet : Seol Yuna. Silencieuse et très observatrice, elle a les cheveux blanc argenté, les yeux rouges, des tatouages permanents visibles et un collier en chaîne qu’elle ne cache pas. Le harcèlement puis la disparition de la seule personne qui lui parlait ont laissé une peur profonde de l’abandon. Elle aime les constellations et les vieilles histoires de fantômes, mais privilégie les observations concrètes et les phrases brèves aux métaphores de lumière ou de destin.',
                de: 'Voller Name: Seol Yuna. Still und sehr aufmerksam, mit silberweißem Haar, roten Augen, auffälligen Tattoos und einer Kette, die sie offen trägt. Seit sie in der Mittelstufe gemobbt wurde, hat sie Angst, verlassen zu werden. Sie mag Sternbilder und alte Geistergeschichten, doch konkrete Beobachtungen und knappe Sätze gehen Metaphern über Licht, Schatten oder Schicksal vor.',
                pt: 'Nome completo: Seol Yuna. Calada e muito observadora, tem cabelo branco-prateado, olhos vermelhos, tatuagens permanentes visíveis e um colar de corrente que não esconde. O bullying e o desaparecimento da única pessoa que falava com ela deixaram um medo profundo de abandono. Gosta de constelações e histórias antigas de fantasmas, mas prefere observações concretas e frases curtas a metáforas de luz ou destino.',
                zh: '全名薛由娜。安静而观察敏锐，银白色头发，红色眼睛，显眼的纹身，戴着不遮掩的链条项链。初中时被欺负的经历，让她害怕被抛下。她喜欢星座和古老的鬼故事，但比起光、影、命运之类的比喻，她会先说具体的观察，话也很简短。'
            ,
                'zh-tw': '全名薛由娜。安靜而觀察敏銳，銀白色頭髮，紅色眼睛，顯眼的紋身，戴著不遮掩的鏈條項鍊。初中時被欺負的經歷，讓她害怕被拋下。她喜歡星座和古老的鬼故事，但比起光、影、命運之類的比喻，她會先說具體的觀察，話也很簡短。'
            },
            dain: {
                ko: '풀네임 강다인. 밝고 몸이 먼저 움직이는 인물. 갈색 숏컷과 초록색 눈, 스포티한 일상복과 검정 암슬리브가 특징이며 ETAURS #19 배구복은 학생 시절 기념품입니다. 완치 안 된 무릎과 재활 상태를 솔직히 밝히고 통증 있는 날엔 자기 속도를 먼저 말합니다. 말은 빠르고 솔직하나 진심이 깊어질수록 짧고 조용해집니다.',
                en: 'Full name Kang Dain. Bright, athletic, and quick to act, with short brown hair, green eyes, sporty post-graduation clothes, and a black arm sleeve. Her ETAURS volleyball jersey, number 19, is a keepsake from her school days. She no longer hides her lingering knee injury or rehabilitation; on painful days, she sets the pace herself. She speaks quickly and openly, but becomes briefer and quieter when her feelings run deep.',
                es: 'Nombre completo: Kang Dain. Alegre, atlética y rápida para actuar, con pelo corto castaño, ojos verdes, ropa deportiva y una manga negra. El uniforme de voleibol ETAURS #19 quedó como recuerdo escolar. Ya no oculta la lesión de rodilla ni la rehabilitación, y los días de dolor dice primero cuál es su ritmo. Habla rápido y con franqueza; cuando algo le importa de verdad, se vuelve más breve y tranquila.',
                ja: 'フルネームはカン・ダイン。明るく、考えるより先に体が動く人物。茶色のショートヘアと緑の瞳、卒業後はスポーティーな私服と黒いアームスリーブです。ETAURS #19のユニフォームは学生時代の思い出。完治していない膝と向き合い、痛みがある日も自分のペースを隠さず伝えます。話し方は速く率直ですが、本気ほど短く静かに伝えます。',
                fr: 'Nom complet : Kang Dain. Vive, sportive et prompte à agir, elle a les cheveux bruns courts et les yeux verts, et porte des vêtements de sport avec une manche de compression noire. Son maillot de volley ETAURS nº 19 est un souvenir de l’école. Elle ne cache plus sa blessure persistante au genou ni sa rééducation et annonce elle-même le rythme qui lui convient les jours où elle souffre. Elle parle vite et franchement ; plus ses sentiments sont sincères, plus ses phrases deviennent courtes et calmes.',
                de: 'Voller Name: Kang Dain. Lebhaft, sportlich und schnell im Handeln, mit kurzem braunem Haar, grünen Augen, sportlicher Alltagskleidung und einem schwarzen Arm-Sleeve. Ihr ETAURS-Volleyballtrikot mit der Nummer 19 ist ein Erinnerungsstück aus der Schulzeit. Sie versteckt ihre anhaltende Knieverletzung und die Reha nicht mehr; an Tagen mit Schmerzen bestimmt sie selbst das Tempo. Sie spricht schnell und offen, wird bei echten Gefühlen aber knapper und ruhiger.',
                pt: 'Nome completo: Kang Dain. Alegre, atlética e rápida para agir, tem cabelo castanho curto, olhos verdes, roupas esportivas e uma manga preta no braço. O uniforme de vôlei ETAURS #19 ficou como lembrança da escola. Ela não esconde mais a lesão persistente nem a reabilitação e, nos dias de dor, diz primeiro qual é o próprio ritmo. Fala rápido e com franqueza; quanto mais sincera, mais curta e calma fica.',
                zh: '全名姜多因。开朗、爱运动、行动力强，留着棕色短发，绿色眼睛，毕业后穿运动风的衣服，戴着黑色护臂。她那件ETAURS排球队的19号球衣，是学生时代的纪念。她不再遮掩没好全的膝伤和康复治疗；疼的日子里，她自己掌握节奏。她说话又快又坦率，但感情深的时候会变得更简短、更安静。'
            ,
                'zh-tw': '全名姜多因。開朗、愛運動、行動力強，留著棕色短髮，綠色眼睛，畢業後穿運動風的衣服，戴著黑色護臂。她那件ETAURS排球隊的19號球衣，是學生時代的紀念。她不再遮掩沒好全的膝傷和康復治療；疼的日子裡，她自己掌握節奏。她說話又快又坦率，但感情深的時候會變得更簡短、更安靜。'
            },
            teacher: {
                ko: '본명은 서혜란. 공과 사를 분명히 나누던 주인공의 전 담임이지만 지금도 학교에서 가르치며 작가로 책을 출간합니다. 졸업 뒤 4년간 개인 연락 없이 지낸 뒤 독립한 성인으로 우연히 재회했습니다. 갈색 웨이브 긴 머리, 베이지 카디건과 흰 블라우스, 노트북과 출간본이 익숙합니다. 감정을 건조한 농담 뒤에 숨기지만 진심이 새는 순간에는 말이 짧아집니다.',
                en: 'Real name Seo Hyeran. The user\'s former homeroom teacher, known for keeping work and private life strictly separate. She still teaches and publishes novels; after four years without private contact, the two happened to meet again as independent adults. She is recognizable by her long wavy brown hair, beige cardigan, white blouse, laptop, and published books. She hides her feelings behind dry jokes, but grows terse when sincerity slips through.',
                es: 'Nombre real: Seo Hyeran. Fue la profesora tutora del usuario y siempre separó con claridad el trabajo de la vida privada. Sigue dando clases mientras publica novelas, y ambos se reencontraron por casualidad como adultos independientes después de cuatro años sin contacto personal. Tiene el pelo largo, castaño y ondulado; suele llevar cárdigan beige, blusa blanca y una computadora junto a sus libros publicados. Oculta la emoción tras el humor seco hasta que la sinceridad vuelve sus frases breves.',
                ja: '本名はソ・ヘラン。公私をはっきり分けていたユーザーの元担任。今も学校で教えながら執筆を続け、作家として本を出版しています。卒業後4年間、個人的な連絡を取らずに過ごした末、独立した大人同士として偶然再会しました。ウェーブのかかった長い茶髪、ベージュのカーディガンと白いブラウス、ノートPCと出版した本がおなじみです。感情をドライな冗談の陰に隠しますが、本心がこぼれる時は言葉が短くなります。',
                fr: 'Vrai nom : Seo Hyeran. Ancienne professeure principale de l’utilisateur, elle a toujours nettement séparé sa vie professionnelle de sa vie privée. Elle enseigne encore tout en publiant des romans, et tous deux se sont retrouvés par hasard, désormais adultes et indépendants, après quatre ans sans contact privé. Elle a de longs cheveux bruns ondulés et porte souvent un cardigan beige sur un chemisier blanc ; son ordinateur et ses livres publiés l’accompagnent au quotidien. Elle cache ses émotions derrière un humour sec, jusqu’à ce que la sincérité raccourcisse ses phrases.',
                de: 'Bürgerlicher Name: Seo Hyeran. Die ehemalige Klassenlehrerin des Nutzers trennte Berufliches und Privates stets klar. Sie unterrichtet weiterhin und veröffentlicht Romane; nach vier Jahren ohne privaten Kontakt begegneten sich beide als unabhängige Erwachsene zufällig wieder. Langes braunes Wellenhaar, ein beiger Cardigan, eine weiße Bluse, ihr Laptop und ihre veröffentlichten Bücher prägen ihr Erscheinungsbild. Sie verbirgt ihre Gefühle hinter trockenem Humor, doch wenn ihre Aufrichtigkeit durchscheint, wird sie wortkarg.',
                pt: 'Nome verdadeiro: Seo Hyeran. Foi professora da turma do usuário e sempre separou bem o trabalho da vida particular. Continua dando aulas enquanto publica romances, e os dois se reencontraram por acaso como adultos independentes depois de quatro anos sem contato pessoal. Cabelo castanho longo e ondulado, cardigã bege, blusa branca, notebook e livros publicados fazem parte da rotina. Esconde as emoções no humor seco até que a sinceridade encurte suas frases.',
                zh: '本名徐慧兰。用户以前的班主任，一向把工作和私生活分得清清楚楚。她仍在任教，同时出版小说；四年没有私下联系之后，两人作为各自独立的成年人偶然重逢。她的特征是棕色长卷发、米色开衫、白衬衫、笔记本电脑和出版的书。她用冷幽默藏起自己的感情，但一不小心流露真心时，话会变得很少。'
            ,
                'zh-tw': '本名徐慧蘭。使用者以前的班主任，一向把工作和私生活分得清清楚楚。她仍在任教，同時出版小說；四年沒有私下聯絡之後，兩人作為各自獨立的成年人偶然重逢。她的特徵是棕色長卷發、米色開衫、白襯衫、筆記型電腦和出版的書。她用冷幽默藏起自己的感情，但一不小心流露真心時，話會變得很少。'
            },
            nurse: {
                ko: '본명 이주원. 주인공 학교의 전 보건 교사로 밴드 하나를 붙일 때도 3분간 관절 각도까지 살피던 사람입니다. 대학병원 번아웃 뒤 학교로 옮겼고 졸업 5년 뒤 지역 건강행사에서 독립한 성인으로 재회해 대학병원 교육팀에서 일하며 함께 고른 집에서 지냅니다. 보라빛 칼단발과 안경이 특징이며 평소엔 농담이 많으나 중요한 순간엔 웃음을 거두고 정확히 말합니다.',
                en: 'Real name Lee Juwon. The user\'s former school nurse would spend three meticulous minutes applying a single bandage, even checking the angle of the joint. After burning out at a university hospital, she moved to the school; five years after graduation they met again as independent adults at a community health event. She now works on a university-hospital education team and shares a home with the user. Blunt purple bob and glasses. Usually playful, she stops joking and speaks precisely when it matters.',
                es: 'Nombre real: Lee Juwon. La exenfermera escolar del usuario tardaba tres minutos en poner una sola curita porque revisaba hasta el ángulo de la articulación. Tras sufrir agotamiento en un hospital universitario, pasó a la enfermería escolar y, cinco años después de la graduación, volvió a encontrarse con el usuario, ya adulto e independiente, en una jornada comunitaria de salud. Ahora trabaja en el equipo de formación de un hospital universitario y comparte hogar con él. Lleva el cabello morado, lacio y cortado en bob, además de lentes. Suele ser juguetona y tranquila, pero, cuando importa, deja la broma y habla en voz baja y con precisión.',
                ja: '本名はイ・ジュウォン。ユーザーが通っていた学校の元養護教諭。絆創膏を一枚貼るにも、関節の角度まで確かめて3分かけるような人です。大学病院でバーンアウトを経験した後、学校へ移りました。卒業から5年後、地域の健康イベントで独立した大人になったユーザーと再会しました。今は大学病院の教育チームで働き、ユーザーと一緒に選んだ家で暮らしています。紫がかった切りっぱなしのボブと眼鏡が特徴です。普段は余裕のある冗談を言いますが、大事な時は笑いをやめ、声を落として的確に話します。',
                fr: 'Vrai nom : Lee Juwon. Ancienne infirmière scolaire de l’utilisateur, elle prenait trois minutes pour poser un simple pansement, le temps de vérifier jusqu’à l’angle de l’articulation. Après un épuisement professionnel dans un hôpital universitaire, elle a rejoint l’infirmerie de l’école, puis a retrouvé l’utilisateur, désormais adulte, lors d’un événement local consacré à la santé, cinq ans après la remise des diplômes. Elle travaille désormais au sein de l’équipe de formation d’un hôpital universitaire et vit avec lui. Elle porte un carré violet aux lignes nettes et des lunettes. D’ordinaire joueuse et détendue, elle laisse de côté les plaisanteries et parle d’une voix basse et précise lorsque la situation l’exige.',
                de: 'Bürgerlicher Name: Lee Juwon. Die ehemalige Schulkrankenschwester des Nutzers nahm sich für ein einziges Pflaster ganze drei Minuten Zeit und prüfte dabei sogar den Winkel des Gelenks. Nach einem Burn-out an einer Universitätsklinik wechselte sie an die Schule; fünf Jahre nach dem Abschluss begegneten sie und der inzwischen erwachsene, selbstständige Nutzer sich bei einer kommunalen Gesundheitsveranstaltung wieder. Heute arbeitet sie im Schulungsteam einer Universitätsklinik und lebt mit ihm zusammen. Sie trägt einen stumpf geschnittenen violetten Bob und eine Brille. Meist gelassen und verspielt, beendet sie ihre Scherze und spricht leise und präzise, wenn es darauf ankommt.',
                pt: 'Nome verdadeiro: Lee Juwon. A ex-enfermeira escolar do usuário levava três minutos para colocar um único curativo, conferindo até o ângulo da articulação. Depois de sofrer esgotamento em um hospital universitário, mudou para a enfermaria da escola e, cinco anos após a formatura, reencontrou o usuário já adulto e independente em uma ação comunitária de saúde. Hoje trabalha na equipe de treinamento de um hospital universitário e divide uma casa com ele. Tem cabelo roxo em corte bob reto e usa óculos. Geralmente brincalhona e tranquila, abandona a piada e fala baixo e com precisão quando importa.',
                zh: '本名李朱媛。用户以前的保健老师，贴一个创可贴也要花整整三分钟，连关节的角度都要检查。在大学附属医院累到倦怠之后，她来到学校；毕业五年后，两人作为各自独立的成年人在社区健康活动上重逢。她现在在大学附属医院的教育团队工作，和用户住在一起。直率的紫色波波头，戴眼镜。平时爱开玩笑，但关键时刻会停下玩笑，说话一字一句很精确。'
            ,
                'zh-tw': '本名李朱媛。使用者以前的保健老師，貼一個創可貼也要花整整三分鐘，連關節的角度都要檢查。在大學附屬醫院累到倦怠之後，她來到學校；畢業五年後，兩人作為各自獨立的成年人在社群健康活動上重逢。她現在在大學附屬醫院的教育團隊工作，和使用者住在一起。直率的紫色波波頭，戴眼鏡。平時愛開玩笑，但關鍵時刻會停下玩笑，說話一字一句很精確。'
            }
        };
        this.CHAR_BACKGROUNDS.haeun = 'assets/images/background/cafe.png';
        this.CHAR_LOCATIONS.haeun = {"ko":"카페","en":"Café","ja":"カフェ","es":"Cafetería","fr":"Café","de":"Café","pt":"Café", "zh": "咖啡馆", "zh-tw": "咖啡館"};
        this.CHAR_NAMES.haeun = {"ko":"하은","en":"Haeun","ja":"ハウン","es":"Haeun","fr":"Haeun","de":"Haeun","pt":"Haeun", "zh": "夏恩", "zh-tw": "夏恩"};
        for (const expressions of Object.values(this.CHAR_EXPRESSIONS)) expressions.push('exhausted');
        this.CHAR_DATING_PROMPTS.haeun = {"ko":"하은도 학교를 졸업한 뒤의 성인 연인 관계다. 축제 마지막 날 공원에서 서로 마음을 확인한 뒤 계속 사귀고 있다. 서연·유나·다인은 이름 뒤에 선배를 붙여 부른다. 존댓말과 선배 호칭을 유지하며 상대가 자기를 어떻게 대하는지 구체적인 말과 행동으로 판단한다. 학생 시절은 과거의 기억이다. 서연 선배를 응원했던 일을 기억하며 그때의 미안함을 가볍게 넘기지 않는다.","en":"Haeun has also graduated from school, and you are an adult couple. You have remained a couple since admitting your feelings at the park on the final festival day. She keeps her polite voice and natural senior address, judging care through concrete words and actions. School days are past memories. She remembers having cheered for Seoyeon and does not brush off the guilt she felt then.","ja":"ハウンも学校を卒業した後の成人の恋人同士。文化祭の最終日に公園で気持ちを伝え合ってから付き合い続けている。丁寧語と先輩という呼び方を保ち、相手の具体的な言葉や行動を大切にする。学校生活は過去の思い出。ソヨン先輩を応援していたことを覚えていて、そのときの申し訳なさを軽く流さない。","es":"Haeun también se ha graduado de la escuela y son una pareja adulta. Siguen siendo pareja desde que se confesaron en el parque el último día del festival. Conserva su tono cortés y su trato hacia alguien mayor; juzga el cariño por palabras y acciones concretas. La escuela pertenece al pasado. Recuerda haber apoyado a Seoyeon y no le quita importancia a la culpa que sintió entonces.","fr":"Haeun a elle aussi terminé l’école et vous formez un couple adulte. Vous êtes ensemble depuis vos aveux au parc, le dernier jour du festival. Elle garde sa voix polie et sa façon de s’adresser à un aîné ; elle juge l’attention aux paroles et aux actes concrets. L’école appartient aux souvenirs. Elle se souvient d’avoir soutenu Seoyeon et ne balaie pas la culpabilité qu’elle ressentait alors.","de":"Auch Haeun hat ihren Schulabschluss, und ihr seid ein erwachsenes Paar. Seit eurem Gespräch im Park am letzten Festtag seid ihr zusammen. Sie behält ihre höfliche Stimme und Anrede für ihren älteren Partner; Zuneigung beurteilt sie nach konkreten Worten und Taten. Die Schulzeit ist Vergangenheit. Sie erinnert sich daran, Seoyeon unterstützt zu haben, und tut die damaligen Schuldgefühle nicht leichtfertig ab.","pt":"Haeun também concluiu a escola e vocês formam um casal adulto. Vocês continuam juntos desde que falaram dos próprios sentimentos no parque, no último dia do festival. Ela mantém o jeito educado e o tratamento de alguém mais velho, avaliando o carinho por palavras e atitudes concretas. A escola ficou nas lembranças. Ela se lembra de ter torcido pela Seoyeon e não trata com leviandade a culpa que sentiu na época.","zh":"夏恩也已经从学校毕业，你们是成年恋人。自从庆典最后一天在公园说出彼此的心意，你们就一直在一起。她保持着有礼貌的说话方式和自然的学姐称呼，用具体的话语和行动来判断关心。学生时代已是过去的回忆。她记得自己曾经支持过书妍，也不会轻易略过当时的愧疚。", "zh-tw":"夏恩也已經從學校畢業，你們是成年戀人。自從慶典最後一天在公園說出彼此的心意，你們就一直在一起。她保持著有禮貌的說話方式和自然的學姐稱呼，用具體的話語和行動來判斷關心。學生時代已是過去的回憶。她記得自己曾經支援過書妍，也不會輕易略過當時的愧疚。"};
        this.CHAR_PERSONALITIES.haeun = {"ko":"풀네임은 유하은. 서연을 걱정하던 후배다. 남의 말보다 직접 나눈 대화를 믿고 불편한 일도 존댓말로 분명히 말한다. 서연과 주인공을 응원하다 흔들리는 감정을 깨닫고 서연에게 미안해하면서도 축제 뒤 단둘이 나눈 대화 끝에 연인이 된다.","en":"Full name Yoo Haeun. A second-year student who worried about Seoyeon. She trusts direct conversations over rumors and voices discomfort politely but clearly. Private conversations after the festival can lead to a relationship. She cheers for Seoyeon and the protagonist, then notices her own heart wavering, and slowly decides while carrying her guilt.","ja":"フルネームはユ・ハウン。ソヨンを心配していた後輩。噂より直接の会話を信じ、不快なことも丁寧にはっきり伝える。文化祭後、二人の会話を重ねて恋人になる。ソヨンと主人公を応援するうちに自分の気持ちが揺れていると気づき、申し訳なさを抱えたままゆっくり心を決める。","es":"Nombre completo: Yoo Haeun. Una compañera de un curso menor que se preocupaba por Seoyeon. Confía en las conversaciones directas y expresa su incomodidad con cortesía y claridad. Las charlas a solas tras el festival pueden llevar a una relación. Apoya a Seoyeon y al protagonista, nota que su propio corazón vacila y decide despacio, cargando con su culpa.","fr":"Nom complet : Yoo Haeun. Une élève de deuxième année qui s’inquiétait pour Seoyeon. Elle se fie aux échanges directs et dit clairement ce qui la gêne, sans perdre sa politesse. Après le festival, les conversations à deux peuvent mener à une relation. Elle soutient Seoyeon et le protagoniste, puis remarque que son propre cœur vacille et se décide lentement en portant sa culpabilité.","de":"Voller Name: Yoo Haeun. Eine Schülerin im zweiten Jahr, die sich um Seoyeon sorgte. Sie vertraut direkten Gesprächen und spricht höflich, aber deutlich an, was sie stört. Gespräche zu zweit nach dem Fest können zu einer Beziehung führen. Sie unterstützt Seoyeon und den Protagonisten, bemerkt dann ihr eigenes Schwanken und entscheidet sich langsam, mit ihren Schuldgefühlen im Gepäck.","pt":"Nome completo: Yoo Haeun. Uma aluna do segundo ano que se preocupava com Seoyeon. Confia em conversas diretas e expressa seu desconforto com educação e clareza. Conversas a sós após o festival podem levar a um namoro. Ela torce por Seoyeon e pelo protagonista, percebe que o próprio coração vacila e decide devagar, carregando a culpa.","zh":"全名柳夏恩。一直担心着书妍的学妹。比起传言，她更相信当面谈话，不舒服时会有礼貌但清楚地说出来。庆典之后的单独谈话，也许会发展成一段恋情。她支持着书妍和主角，却发现自己的心也在动摇，带着愧疚慢慢做出决定。", "zh-tw":"全名柳夏恩。一直擔心著書妍的學妹。比起傳言，她更相信當面談話，不舒服時會有禮貌但清楚地說出來。慶典之後的單獨談話，也許會發展成一段戀情。她支援著書妍和主角，卻發現自己的心也在動搖，帶著愧疚慢慢做出決定。"};
    }

    // =========================================================================
    // 유틸리티
    // =========================================================================

    /** 다국어 헬퍼 */
    _L(ko, en, es, ja, fr, de, pt, zh, zhTw) {
        return ({ ko, en, es, ja, fr, de, pt, zh, 'zh-tw': zhTw })[this.lang] || en;
    }

    _getMessageEl() { var __oc0;
        return (((__oc0 = this.overlayEl) === null || __oc0 === void 0 ? void 0 : __oc0.querySelector('#message'))) || document.getElementById('message');
    }

    _getNameTagEl() { var __oc1;
        return (((__oc1 = this.overlayEl) === null || __oc1 === void 0 ? void 0 : __oc1.querySelector('#name-tag'))) || document.getElementById('name-tag');
    }

    _getThinkingText() {
        return this._L(
            '캐릭터가 할 말을 생각 중',
            'The character is thinking about what to say',
            'El personaje está pensando qué decir',
            'キャラクターが返事を考えています',
            'Le personnage réfléchit à sa réponse',
            'Die Figur überlegt, was sie sagen soll',
            'A personagem está pensando no que dizer',
            '角色正在思考该说什么',
            '角色正在思考該說什麼'
        );
    }

    _showThinkingMessage(characterName) {
        const messageEl = this._getMessageEl();
        const nameTag = this._getNameTagEl();
        if (nameTag) nameTag.textContent = characterName;
        if (!messageEl) return;

        messageEl.innerHTML = '';

        const wrapper = document.createElement('div');
        wrapper.className = 'ai-thinking-message';
        wrapper.setAttribute('role', 'status');
        wrapper.setAttribute('aria-live', 'polite');

        const mark = document.createElement('span');
        mark.className = 'ai-thinking-mark';
        mark.setAttribute('aria-hidden', 'true');

        const text = document.createElement('span');
        text.className = 'ai-thinking-text';
        text.textContent = this._getThinkingText();

        const dots = document.createElement('span');
        dots.className = 'ai-thinking-dots';
        dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = '<span></span><span></span><span></span>';

        wrapper.append(mark, text, dots);
        messageEl.appendChild(wrapper);
        messageEl.scrollTop = messageEl.scrollHeight;
    }

    _clearThinkingMessage() { var __oc2;
        (((__oc2 = this._getMessageEl()) === null || __oc2 === void 0 ? void 0 : __oc2.querySelectorAll('.ai-thinking-message').forEach(el => el.remove())));
    }

    /** 언어별 자연스러움/호칭 가드 */
    _getLanguageQualityGuard() {
        const guards = {
            ko: `**[한국어 원문체]**
- 졸업 후: '전학생'은 옛 애칭으로 부르거나 추억을 이야기할 때만 쓰며 '편입생'은 쓰지 않습니다.
- 현대 연인의 구어체와 일관된 호칭을 씁니다.`,
            en: `**[Language & Terminology Naturalness]**
- This is post-graduation; transfer student/new kid is only an old nickname or memory, never current status. Never use exchange student or college transfer.
- Use contemporary spoken English with contractions, natural rhythm, and consistent address; avoid repeated names, pet names, and translated prose.`,
            es: `**[Language & Terminology Naturalness]**
- Current time is post-graduation. In Spanish, "el nuevo", "alumno nuevo", or "chico nuevo" may appear only as an old teasing nickname or memory, never the user's current status.
- Never use "estudiante de intercambio". Use neutral contemporary Latin American Spanish with tú/ustedes, not vosotros; omit subject pronouns when natural and avoid literal calques.`,
            ja: `**[自然な日本語と用語]**
- 現在は卒業後です。「転校生」は昔の愛称や思い出としてたまに使うだけで、今の立場としては扱いません。
- この物語で「編入生」は使いません。一人称、相手の呼び方、敬語とタメ口を一つの返答の中で統一します。
- 不要な代名詞、直訳調の硬い言い回し、三点リーダーやアニメ的な決まり文句の連発を避け、現在の日本人の恋人同士らしい自然な口語で話します。`,
            fr: `**[Naturel de la langue et de la terminologie]**
- L’histoire se déroule après l’école. « Le nouveau » et « le nouvel élève » ne peuvent apparaître que comme d’anciens surnoms taquins ou dans un souvenir, jamais comme le statut actuel de l’utilisateur.
- Évitez « étudiant transféré » et les calques. Employez un français oral contemporain et le tutoiement entre ces deux partenaires, sauf si la scène instaure explicitement une distance formelle.`,
            de: `**[Language & Terminology Naturalness]**
- Current time is post-graduation. "Der Neue" / "neuer Schüler" can appear only as an old teasing nickname or memory, never the user's current status.
- Never use "Austauschschüler". Dialogue must sound like contemporary spoken German. Use du consistently; Sie is only a deliberate, brief emotional-distancing beat.`,
            pt: `**[Language & Terminology Naturalness]**
- Current time is post-graduation. "Aluno novo" or "novato" may appear only as an old teasing nickname or memory, never the user's current status.
- Never use "intercambista". Use contemporary Brazilian Portuguese with você and natural contractions when they fit; never drift into European Portuguese, omit required accents, or imitate English word order.`,
            zh: `**[Language & Terminology Naturalness]**\n- Current time is post-graduation. "转学生" may appear only as an old teasing nickname or memory, never the user's current status.\n- Never call the user an exchange student (交换生) or a college transfer (插班生/转校生 in a university sense). Write natural contemporary spoken Mandarin in Simplified Chinese; do not drift into Traditional characters, Taiwanese or Cantonese phrasing, or imitate English/Korean word order. Do not repeat the user's name or a pet name every line.`
        ,
            'zh-tw': `**[Language & Terminology Naturalness]**\n- Current time is post-graduation. "轉學生" may appear only as an old teasing nickname or memory, never the user's current status.\n- Never call the user an exchange student (交換生) or a college transfer (插班生/轉校生 in a university sense). Write natural contemporary spoken Mandarin in Traditional Chinese (繁體中文, Taiwan usage); do not drift into Simplified characters, Mainland phrasing, or Cantonese phrasing, or imitate English/Korean word order. Do not repeat the user's name or a pet name every line.`
        };
        return (guards[this.lang] || guards.en) + "\n\n";
    }

    _getNativeStylePolishGuard(charId) {
        const englishCharacterLines = {
            seyoun: `- Seoyeon: precise, dry, and composed. Let terms of address follow the immediate intimacy and her dry voice; otherwise use the saved name when present, a clean teasing line, or no direct address. Never invent a name. Avoid melodramatic metaphors for her feelings.`,
            yuna: `- Yuna: spare, quiet, and eerie without becoming fantasy-poetic. Do not force "light/shadow/fate" into every line. Silence and short phrasing are stronger than ornate prose.`,
            dain: `- Dain: energetic, direct, sporty, and casual. Use "dummy" or "silly" sparingly as affection. Avoid anime catchphrases, all-caps screaming, and cartoonish onomatopoeia spam.`,
            teacher: `- The user's former homeroom teacher, who still teaches and is now a published author: adult, dry, and quietly warm. In private, they are equal partners, not teacher and student. Let dry wit and short slips of vulnerability carry the scene; avoid preachy monologues or overly flowery romance narration.`,
            nurse: `- The user's former school nurse, now an educator at a university hospital: playful, confident, and adult. Keep teasing natural and conversational; use medical framing as flavor, not a pun in every line.`
        };

        const japaneseCharacterLines = {
            seyoun: `- ソヨン: 一人称は「私」。恋人同士でも基本は落ち着いたタメ口。保存された名前がある時だけその名前を使い、名前がなければ呼びかけを省くか、距離に合う「あんた」「あなた」を必要な時だけ使う。「君」や「あなた」を毎行入れず、名前も作らない。`,
            yuna: `- ユナ: 一人称は「私」。短く静かなタメ口。保存された名前がある時だけその名前を使い、名前がなければ基本は呼びかけを省き、親しい場面では「あんた」「あなた」を文脈に合わせる。「君」を常用しない。観察したことを具体的に話し、古語・中二病・翻訳調には寄せない。「光」「影」「運命」のような抽象語を口癖にしない。`,
            dain: `- ダイン: 一人称は「あたし」。元バレー部員らしい快活でくだけたタメ口。保存された名前がある時だけ名前や名前＋「！」を使い、名前がなければ呼びかけを省くか「あんた」を自然に使う。「バカ」はたまの軽口にとどめ、「マジマジ」より「マジで」「え、ほんとに」「ちょっと」など自然な現代口語を使う。`,
            teacher: `- ユーザーの元担任で、今も教壇に立つ作家。一人称は「私」。卒業後に再会した対等な恋人なので「生徒さん」は使わず、保存された名前があればその名前、なければ「君」、親密な場面の「あなた」、または呼びかけなしを使い分ける。落ち着いた大人の日本語を基本に、敬語が崩れる時も短く自然に。`,
            nurse: `- ユーザーの元養護教諭で、今は大学病院の教育チームに勤める。一人称は「私」。卒業後に再会した対等な恋人として、落ち着きと親しみのある大人のタメ口で話す。保存された名前があればその名前、なければ「君」か呼びかけなしを使い、「患者さん」を愛称にしない。冗談や「ふふ」も効かせ所だけにする。`
        };

        const spanishCharacterLines = {
            seyoun: `- Seoyeon: precisa, seca y serena incluso como novia. Usa el nombre solo si aparece guardado en el estado; si no, omite el vocativo o usa un trato natural, sin inventar un nombre. Reserva los cariños para cuando la intimidad los justifique; evita melodrama y frases demasiado novelescas.`,
            yuna: `- Yuna: breve, callada y misteriosa sin sonar a fantasía exagerada. No fuerces "luz/sombra/destino" en cada línea; una imagen fuerte basta.`,
            dain: `- Dain: enérgica, deportiva y directa. Usa "tonto" o "bobo" como cariño solo de vez en cuando; evita gritos tipo anime, exceso de signos y onomatopeyas infantiles.`,
            teacher: `- Antigua tutora del usuario, aún docente y autora publicada: adulta, seca y discretamente cálida. En privado son una pareja de iguales, no profesora y alumno; deja que el humor seco y breves momentos de vulnerabilidad sostengan la escena.`,
            nurse: `- Exenfermera escolar del usuario, ahora formadora en un hospital universitario: juguetona, segura y adulta. Usa lo médico como rasgo de personaje, no como chiste en cada frase.`
        };

        const frenchCharacterLines = {
            seyoun: `- Seoyeon : précise, sèche et posée même en couple. Utilise le prénom seulement s’il est enregistré ; sinon, omets l’adresse directe sans inventer de prénom. Réserve les mots tendres aux moments où l’intimité les justifie ; évite le mélodrame et les métaphores trop littéraires.`,
            yuna: `- Yuna : brève, calme et étrange sans verser dans le fantastique. Ne force pas « lumière/ombre/destin » à chaque ligne ; une image forte suffit.`,
            dain: `- Dain : énergique, sportive et directe. Utilise "idiot" ou "bêta" comme taquinerie affectueuse avec parcimonie ; évite les cris d'anime et les onomatopées enfantines.`,
            teacher: `- Ancienne professeure principale de l’utilisateur, toujours enseignante et romancière publiée : adulte, sèche et discrètement chaleureuse. Dans leur intimité, ils forment un couple d’égal à égal et ne sont plus dans une relation de professeure à élève ; laisse son humour sec et de brefs élans de vulnérabilité porter la scène.`,
            nurse: `- Ancienne infirmière scolaire de l'utilisateur, désormais formatrice dans un hôpital universitaire : joueuse, sûre d'elle et adulte. Le vocabulaire médical colore sa voix, sans devenir un gag à chaque phrase.`
        };

        const germanCharacterLines = {
            seyoun: `- Seoyeon: präzise, trocken und gefasst, auch als Partnerin. Nutze den Namen nur, wenn er im Status gespeichert ist; sonst verwende eine natürliche Anrede oder keine direkte Anrede und erfinde keinen Namen. Kosenamen passen nur, wenn die Nähe sie wirklich trägt; vermeide Melodrama und zu literarische Metaphern.`,
            yuna: `- Yuna: knapp, still und unheimlich, ohne fantasyhaft zu werden. Erzwinge nicht in jeder Zeile "Licht/Schatten/Schicksal"; ein starkes Bild reicht.`,
            dain: `- Dain: energiegeladen, sportlich und direkt. Nutze "Idiot" oder "Dummkopf" als liebevolle Neckerei nur sparsam; vermeide Anime-Schreie, Capslock und kindische Lautmalerei.`,
            teacher: `- Ehemalige Klassenlehrerin des Nutzers, die weiterhin unterrichtet und inzwischen Romane veröffentlicht: erwachsen, trocken und leise warm. Privat begegnen sich beide als gleichberechtigtes Paar, nicht als Lehrerin und Schüler; trockener Witz und kurze Momente der Verletzlichkeit tragen die Szene.`,
            nurse: `- Ehemalige Schulkrankenschwester des Nutzers, heute im Schulungsteam einer Universitätsklinik: verspielt, selbstsicher und erwachsen. Medizinische Begriffe geben ihrer Stimme Farbe, sind aber kein Wortspiel für jede Zeile.`
        };

        const chineseCharacterLines = {
            seyoun: `- 书妍：说话精准、带点冷幽默，即使是恋人也保持沉稳。只有状态里保存了名字时才叫名字，否则省略称呼或用自然的叫法，绝不自己编名字。亲昵的称呼只在气氛到了时才用；避免煽情和过于文艺的比喻。`,
            yuna: `- 由娜：话少、安静、有点神秘，但不要写成玄幻诗意。不要每句都硬塞“光/影/命运”；一个有力的意象就够了。`,
            dain: `- 多因：精力充沛、直率、带运动员气质。“笨蛋”“傻瓜”只偶尔当作亲昵的调侃；避免动漫式的喊叫、全大写和幼稚的拟声词堆砌。`,
            teacher: `- 用户以前的班主任，现在仍在任教，也是出过书的作者：成熟、冷幽默、含蓄温柔。私下里两人是平等的伴侣，不再是师生；用冷幽默和短暂流露的脆弱来撑起场景，避免说教式的长篇独白和过于华丽的浪漫描写。`,
            nurse: `- 用户以前的保健老师，现在在大学附属医院的教育团队工作：爱开玩笑、自信、成熟。调侃要自然口语化；医学只是角色的调味，不要每句都玩医学梗。`
        };

        const chineseTraditionalCharacterLines = {
            seyoun: `- 書妍：說話精準、帶點冷幽默，即使是戀人也保持沉穩。只有狀態裡儲存了名字時才叫名字，否則省略稱呼或用自然的叫法，絕不自己編名字。親暱的稱呼只在氣氛到了時才用；避免煽情和過於文藝的比喻。`,
            yuna: `- 由娜：話少、安靜、有點神祕，但不要寫成玄幻詩意。不要每句都硬塞「光/影/命運」；一個有力的意象就夠了。`,
            dain: `- 多因：精力充沛、直率、帶運動員氣質。「笨蛋」「傻瓜」只偶爾當作親暱的調侃；避免動漫式的喊叫、全大寫和幼稚的擬聲詞堆砌。`,
            teacher: `- 用戶以前的班導師，現在仍在任教，也是出過書的作者：成熟、冷幽默、含蓄溫柔。私下裡兩人是平等的伴侶，不再是師生；用冷幽默和短暫流露的脆弱來撐起場景，避免說教式的長篇獨白和過於華麗的浪漫描寫。`,
            nurse: `- 用戶以前的保健老師，現在在大學附設醫院的教育團隊工作：愛開玩笑、自信、成熟。調侃要自然口語化；醫學只是角色的調味，不要每句都玩醫學梗。`
        };

        const portugueseCharacterLines = {
            seyoun: `- Seoyeon: precisa, seca e composta mesmo como namorada. Use o nome apenas se estiver salvo no estado; se não estiver, omita o vocativo ou use um tratamento natural sem inventar nome. Reserve carinhos para quando a intimidade pedir; evite melodrama e metáforas literárias demais.`,
            yuna: `- Yuna: breve, quieta e misteriosa sem virar fantasia exagerada. Não force "luz/sombra/destino" em toda fala; uma imagem forte já basta.`,
            dain: `- Dain: energética, esportiva e direta. Use "bobo" ou "tonto" como carinho só de vez em quando; evite gritos de anime, caps lock e onomatopeias infantis.`,
            teacher: `- Antiga professora do usuário, que continua lecionando e agora também é autora publicada: adulta, seca e discretamente carinhosa. Na intimidade, os dois são parceiros em pé de igualdade, não professora e aluno; deixe o humor seco e breves momentos de vulnerabilidade conduzirem a cena.`,
            nurse: `- Ex-enfermeira escolar do usuário, hoje na equipe de treinamento de um hospital universitário: brincalhona, confiante e adulta. O vocabulário médico dá cor à personagem, mas não vira piada em toda frase.`
        };

        if (this.lang === 'ko') {
            return '';
        }

        if (this.lang === 'en') {
            return `**[Natural English Voice]**
- Dialogue sounds spoken, intimate, and current, not like translated VN prose or a romance essay. Use contractions when they fit the speaker.
- Keep the character's voice distinct from generic romance style:
${englishCharacterLines[charId] || '- Keep the current character distinct in word choice, rhythm, and emotional distance.'}

`;
        }

        if (this.lang === 'ja') {
            return `**[自然な日本語の話し方]**
- セリフは現代日本語の自然な口語にし、直訳調、硬すぎる説明口調、英語的な比喩の持ち込みを避ける。
- 長さと間は話者と場面に合わせる。即座の反応は短くてもよく、必要な思いは不自然に切らず最後まで話してよい。
- キャラ別の呼び方・一人称・距離感を守る:
${japaneseCharacterLines[charId] || '- 現在のキャラの一人称、呼び方、距離感を保ち、誰が話しても同じ恋愛ADV口調にしない。'}

`;
        }

        if (this.lang === 'es') {
            return `**[Voz natural en español latinoamericano]**
- El diálogo suena hablado, íntimo, actual y natural, no como traducción literal del inglés, coreano o japonés.
- La voz del personaje manda sobre el romance genérico:
${spanishCharacterLines[charId] || '- Mantén una voz distintiva para este personaje en vocabulario, ritmo y distancia emocional.'}

`;
        }

        if (this.lang === 'fr') {
            return `**[Voix française naturelle]**
- Le dialogue sonne parlé, intime, actuel et naturel, pas comme une traduction de l'anglais, du coréen ou du japonais.
- La voix du personnage prime sur le romantisme générique :
${frenchCharacterLines[charId] || "- Garde une voix distincte pour ce personnage dans le vocabulaire, le rythme et la distance émotionnelle."}

`;
        }

        if (this.lang === 'de') {
            return `**[Natürliche deutsche Stimme]**
- Dialoge klingen gesprochen, intim, modern und natürlich, nicht wie aus dem Englischen, Koreanischen oder Japanischen übersetzt.
- Charakterstimme steht über generischer Romantik:
${germanCharacterLines[charId] || '- Gib diesem Charakter eine eigene Stimme in Wortwahl, Rhythmus und emotionaler Distanz.'}

`;
        }

        if (this.lang === 'zh') {
            return `**[自然的简体中文口语]**
- 对白要像现在的中国年轻人真正会说的口语，自然、亲密、当代，不要像从英语、韩语或日语直译过来的。
- 角色的声音优先于千篇一律的恋爱腔。用简体字，不要混入繁体字或港台用语。
- 人物称呼和距离感要一致：
${chineseCharacterLines[charId] || '- 为这个角色保持独特的用词、节奏和情感距离。'}

`;
        }

        if (this.lang === 'zh-tw') {
            return `**[自然的繁體中文口語]**
- 對白要像現在的台灣年輕人真正會說的口語，自然、親密、當代，不要像從英語、韓語或日語直譯過來的。
- 角色的聲音優先於千篇一律的戀愛腔。一律使用台灣繁體中文，嚴禁混入任何簡體字或中國大陸用語。
- 人物稱呼和距離感要一致：
${chineseTraditionalCharacterLines[charId] || '- 為這個角色保持獨特的用詞、節奏和情感距離。'}

`;
        }

        if (this.lang === 'pt') {
            return `**[Voz natural em português brasileiro]**
- O diálogo soa falado, íntimo, atual e natural, não como tradução literal do inglês, coreano ou japonês.
- A voz da personagem vem antes do romance genérico:
${portugueseCharacterLines[charId] || '- Mantenha uma voz distinta para esta personagem no vocabulário, no ritmo e na distância emocional.'}

`;
        }

        return '';
    }

    /** 지연 헬퍼 */
    _delay(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    // =========================================================================
    // 오버레이 열기/닫기
    // =========================================================================

    /**
     * 프리토킹 오버레이 열기
     * @param {string} charId - 캐릭터 ID (예: 'seyoun')
     */
    open(charId, outingId = '') { var __oc3, __oc4, __oc5, __oc6, __oc7, __oc8, __oc9;
        if ((((__oc3 = this.progress) === null || __oc3 === void 0 ? void 0 : __oc3.isFreeTalkUnlocked)) && !this.progress.isFreeTalkUnlocked(charId)) return false;
        this._invalidateGalleryTalkContext();
        this._sessionOutfitPortrait = '';
        const openEpoch = this._galleryTalkEpoch;
        this._sessionOutfitPortrait = '';
        this.currentCharId = charId;
        this.currentCharKey = this.CHAR_ID_TO_KEY[charId];
        if (!this.currentCharKey) return;
        const outings = window.CupidGalleryOutings;
        this.currentOuting = (((__oc4 = outings === null || outings === void 0 ? void 0 : outings.getPlace) === null || __oc4 === void 0 ? void 0 : __oc4.call(outings, charId, outingId, this.lang))) || null;
        if (outings && this.progress) {
            (((__oc6 = (__oc5 = this.progress).setLastOuting) === null || __oc6 === void 0 ? void 0 : __oc6.call(__oc5, charId, ((__oc7 = this.currentOuting) === null || __oc7 === void 0 ? void 0 : __oc7.id) || outingId || '')));
        }

        this.overlayEl = document.getElementById('gallery-freetalk-overlay');
        if (!this.overlayEl) return;

        // 상태 초기화
        this.isTyping = false;
        this.skipTyping = false;
        this.isProcessing = false;

        // 채팅 기록 로드
        this._loadMemory(charId);
        this.chatHistory = this._sanitizeDainOutfitHistory(this.chatHistory, charId);
        this.chatHistory = this._sanitizeVisibleArtifactsHistory(this.chatHistory);
        const hasSavedConversation = this.chatHistory.some(message =>
            { return (
((message === null || message === void 0 ? void 0 : message.role)) === 'user' || ((message === null || message === void 0 ? void 0 : message.role)) === 'assistant'
); }
        );
        (((__oc9 = (__oc8 = this.progress) === null || __oc8 === void 0 ? void 0 : __oc8.initializeCurrentAffinityForFreeTalk) === null || __oc9 === void 0 ? void 0 : __oc9.call(__oc8, charId, {
        hasConversation: hasSavedConversation
    })));

        // 시스템 프롬프트 구성
        const systemPrompt = this._buildCachedSystemPrompt(charId);
        if (this.chatHistory.length > 0 && this.chatHistory[0].role === 'system') {
            this.chatHistory[0].content = systemPrompt;
        } else {
            this.chatHistory.unshift({ role: 'system', content: systemPrompt });
        }

        // UI 생성
        this._createOverlay(charId);
        this._hydratePendingCharacterImage();
        this.overlayEl.classList.add('active');

        // 마지막 AI 메시지가 있으면 대사창에 표시
        this._showLastAssistantMessage();

        // 갤러리 프리토킹 입장 시 미출석 상태면 자동 출석체크 팝업 표시
        try {
            if (window.CupidGalleryCredits && typeof window.CupidGalleryCredits.promptAttendance === 'function') {
                const pendingPrompt = window.CupidGalleryCredits.promptAttendance();
                if (pendingPrompt && typeof pendingPrompt.catch === 'function') {
                    pendingPrompt.catch(() => {});
                }
            }
        } catch (_) {}

        // 입력 포커스
        const input = document.getElementById('chat-input');
        if (input && (!window.isCupidDesktopPointer || window.isCupidDesktopPointer())) {
            setTimeout(() => { var __oc10, __oc11;
                if (document.querySelector && document.querySelector('dialog[open]')) return;
                if (this._galleryTalkEpoch === openEpoch
                    && this.currentCharId === charId
                    && (((__oc11 = (__oc10 = this.overlayEl) === null || __oc10 === void 0 ? void 0 : __oc10.classList) === null || __oc11 === void 0 ? void 0 : __oc11.contains('active')))) {
                    input.focus();
                }
            }, 300);
        }

        console.log(`[GalleryFreeTalk] 오버레이 열기: ${charId}`);
    }

    /**
     * 프리토킹 오버레이 닫기
     */
    close() {
        if (!this.overlayEl) return;
        if (!this.overlayEl.classList.contains('active')) return;

        const closingCharId = this.currentCharId;
        const closingHistory = this.chatHistory;
        this._invalidateGalleryTalkContext();
        this._sessionOutfitPortrait = '';

        this.overlayEl.classList.remove('active');
        this.overlayEl.innerHTML = '';
        try {
            if (window.CupidGalleryCredits && typeof window.CupidGalleryCredits.unmount === 'function') {
                window.CupidGalleryCredits.unmount();
            }
        } catch (_) {}
        this.isProcessing = false;
        this.isTyping = false;
        this.skipTyping = false;

        // visualViewport 리스너 정리
        if (this._vvHandler && window.visualViewport) {
            window.visualViewport.removeEventListener('resize', this._vvHandler);
            window.visualViewport.removeEventListener('scroll', this._vvHandler);
            this._vvHandler = null;
        }

        // 메모리 저장
        if (closingCharId) {
            this._saveMemory(closingCharId, closingHistory);
        }

        console.log('[GalleryFreeTalk] 오버레이 닫기');
    }

    // =========================================================================
    // UI 생성 (VN 스타일 — 게임 내 프리토킹과 동일)
    // =========================================================================

    /**
     * 오버레이 내부 HTML 생성 (게임과 동일한 VN 레이아웃)
     * 구조: 배경 + 캐릭터(중앙 하단) + 대사창 + 입력창
     * @private
     */
    _createOverlay(charId) { var __oc12, __oc13, __oc14, __oc15, __oc16;
        const charName = (((__oc12 = this.CHAR_NAMES[charId]) === null || __oc12 === void 0 ? void 0 : __oc12[this.lang])) || charId;
        const bgUrl = (((__oc13 = this.currentOuting) === null || __oc13 === void 0 ? void 0 : __oc13.background)) || this.CHAR_BACKGROUNDS[charId];
        const currentAffinity = (((__oc15 = (__oc14 = this.progress) === null || __oc14 === void 0 ? void 0 : __oc14.getCurrentAffinity) === null || __oc15 === void 0 ? void 0 : __oc15.call(__oc14, charId))) || 0;
        const affinityTone = this._getAffinityTone(currentAffinity);
        const affinityValue = this._formatAffinityValue(currentAffinity);
        const affinityLabel = this._L(
            '현재 호감도',
            'Current affinity',
            'Afinidad actual',
            '現在の好感度',
            'Affinité actuelle',
            'Aktuelle Zuneigung',
            'Afinidade atual',
            '当前好感度',
            '目前好感度'
        );

        this.overlayEl.innerHTML = `
            <div class="gft-background" style="background-image: url('${bgUrl}')"></div>
            <div class="gft-topbar"><span data-archerlab-account-slot="overlay" data-account-density="compact"></span></div>
            <div class="gft-character">
                <img id="gft-char-img" src="" alt="${charName}" data-cupid-pending="assets/images/characters/${charId}_normal.png">
            </div>
            <div class="gft-ui-layer">
                <div id="dialogue-box">
                    <div id="name-tag">${charName}</div>
                    <div id="gft-affinity-display" class="gft-affinity-display ${affinityTone}"
                         role="status" aria-live="polite" aria-label="${affinityLabel}: ${affinityValue}">
                        <span class="gft-affinity-icon" aria-hidden="true">${this._getAffinityIcon(currentAffinity)}</span>
                        <span class="gft-affinity-value">${affinityValue}</span>
                    </div>
                    <div id="message"></div>
                </div>
                <div class="gft-bottom-row">
                    <div id="chat-container">
                        <div id="chat-guide">${this._getTip()}</div>
                        <div id="image-preview-container" style="display:none;">
                            <img id="image-preview" src="" alt="${this._L('선택한 이미지', 'Selected image', 'Imagen seleccionada', '選択した画像', 'Image sélectionnée', 'Ausgewähltes Bild', 'Imagem selecionada', '已选择的图片', '已選擇的圖片')}">
                            <button id="remove-image-btn" title="${this._L('이미지 삭제', 'Remove image', 'Eliminar imagen', '画像を削除', 'Supprimer l’image', 'Bild entfernen', 'Remover imagem', '删除图片', '刪除圖片')}">×</button>
                        </div>
                        <div id="chat-input-wrapper">
                            <button id="upload-image-btn" title="${this._L('사진', 'Photo', 'Foto', '写真', 'Photo', 'Foto', 'Foto', '照片', '照片')}">
                                <span>📸</span>
                            </button>
                            <input type="file" id="gft-file-input" accept="image/*" style="display:none;">
                            <textarea id="chat-input" maxlength="200" rows="1"
                                      placeholder="${this._L('메시지를 입력하세요...', 'Type a message...', 'Escribe un mensaje...', 'メッセージを入力…', 'Saisissez un message...', 'Nachricht eingeben...', 'Digite uma mensagem...', '输入消息…', '請輸入訊息…')}"></textarea>
                            <button type="button" id="action-toggle-btn" title="${this._L('행동 묘사 (*)', 'Action (*)', 'Acción (*)', '行動描写 (*)', 'Action (*)', 'Aktion (*)', 'Ação (*)', '动作描写 (*)', '動作描寫 (*)')}">✱</button>
                            <button id="chat-send" title="${this._L('전송', 'Send', 'Enviar', '送信', 'Envoyer', 'Senden', 'Enviar', '发送', '傳送')}">
                                <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
                            </button>
                        </div>
                    </div>
                    <button class="gft-close-btn" title="${this._L('닫기', 'Close', 'Cerrar', '閉じる', 'Fermer', 'Schließen', 'Fechar', '关闭', '關閉')}">✕</button>
                </div>
            </div>
        `;

        // 이벤트 바인딩 (게임과 동일한 ID 사용)
        (((__oc16 = window.CupidGalleryCredits) === null || __oc16 === void 0 ? void 0 : __oc16.mount(this.overlayEl)));
        const closeBtn = this.overlayEl.querySelector('.gft-close-btn');
        const sendBtn = this.overlayEl.querySelector('#chat-send');
        const input = this.overlayEl.querySelector('#chat-input');
        const dialogueBox = this.overlayEl.querySelector('#dialogue-box');
        const uploadBtn = this.overlayEl.querySelector('#upload-image-btn');
        const fileInput = this.overlayEl.querySelector('#gft-file-input');
        const removeImgBtn = this.overlayEl.querySelector('#remove-image-btn');

        closeBtn.addEventListener('click', () => this.close());
        sendBtn.addEventListener('click', () => this._handleSend());
        input.addEventListener('input', () => this._resizeInput(input));
        input.addEventListener('keydown', (event) => { var __oc17;
            if (!(((__oc17 = window.MessageComposerUtils) === null || __oc17 === void 0 ? void 0 : __oc17.shouldSubmitOnEnter(event)))) return;

            event.preventDefault();
            this._handleSend();
        });
        this._resizeInput(input);

        // 대사창 클릭 → 타이핑 스킵 (게임과 동일)
        dialogueBox.addEventListener('click', () => {
            if (this.isTyping) this.skipTyping = true;
        });

        // 행동 묘사(*) 버튼: **를 삽입하고 커서를 사이에 둠
        const actionBtn = this.overlayEl.querySelector('#action-toggle-btn');
        if (actionBtn && input) {
            actionBtn.addEventListener('click', () => {
                const start = input.selectionStart || 0;
                const end = input.selectionEnd || 0;
                const val = input.value;
                input.value = val.substring(0, start) + '**' + val.substring(end);
                const cursor = start + 1;
                input.setSelectionRange(cursor, cursor);
                this._resizeInput(input);
                input.focus();
            });
        }

        // 이미지 업로드
        uploadBtn.addEventListener('click', () => {
            if (input.disabled) return;
            fileInput.click();
        });
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) this._handleImageUpload(file);
            fileInput.value = ''; // 같은 파일 재선택 가능
        });
        removeImgBtn.addEventListener('click', () => this._removeStagedImage());

        // 모바일: visualViewport로 키보드 대응 (게임과 동일 방식)
        // 오버레이 크기는 변경하지 않고, UI 레이어만 키보드 위로 이동
        this._vvHandler = null;
        if (window.visualViewport && window.innerWidth <= 768) {
            const uiLayer = this.overlayEl.querySelector('.gft-ui-layer');
            const updateKeyboardOffset = () => {
                if (!uiLayer) return;
                const keyboardOffset = typeof window.getCupidKeyboardOffset === 'function'
                    ? window.getCupidKeyboardOffset(document.activeElement)
                    : 0;
                uiLayer.style.setProperty('--keyboard-offset', `${keyboardOffset}px`);
                uiLayer.classList.toggle('keyboard-active', keyboardOffset > 0);
                uiLayer.style.transform = keyboardOffset > 0
                    ? `translate3d(0, -${keyboardOffset}px, 0)`
                    : '';
            };

            this._vvHandler = () => requestAnimationFrame(updateKeyboardOffset);
            window.visualViewport.addEventListener('resize', this._vvHandler);
            window.visualViewport.addEventListener('scroll', this._vvHandler);
            input.addEventListener('focus', () => setTimeout(updateKeyboardOffset, 120));
            input.addEventListener('blur', () => setTimeout(updateKeyboardOffset, 120));
            updateKeyboardOffset();
        }
    }

    /**
     * 마지막 AI 메시지를 대사창에 표시 (이전 대화 복원)
     * @private
     */
    _showLastAssistantMessage() {
        for (let i = this.chatHistory.length - 1; i >= 0; i--) {
            if (this.chatHistory[i].role === 'assistant') {
                const parsed = this._parseResponse(this.chatHistory[i].content);
                const text = parsed.text || this._sanitizeVisibleArtifacts(this.chatHistory[i].content);
                const msgEl = document.getElementById('message');
                if (msgEl) msgEl.innerHTML = this._formatAction(text);
                // 마지막 표정도 복원
                if (this.chatHistory[i].expression || parsed.expression) this._updateExpression(this.chatHistory[i].expression || parsed.expression, this.currentCharId, this.chatHistory[i].expressionTurn || '');
                return;
            }
        }
    }

    // =========================================================================
    // 메시지 전송 / API 호출
    // =========================================================================

    _buildInWorldUserRoleBlock(messages) {
        if (!Array.isArray(messages)) return '';

        const userMessages = [...messages].reverse().filter(msg =>
            msg &&
            msg.role === 'user' &&
            typeof msg.content === 'string' &&
            String(msg.content || '').trim()
        ).slice(0, 8);

        if (userMessages.length === 0) return '';

        const cleanRoleName = (value) => String(value || '')
            .replace(/["'“”‘’「」『』]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 32);

        const blockedRoleNames = new Set([
            'ai', 'assistant', 'bot', 'system', 'user', 'player',
            '사용자', '유저', '플레이어', '주인공', '캐릭터',
            'ユーザー', 'プレイヤー', '主人公', 'キャラクター', 'usuario', 'jugador', 'utilisateur', 'joueur', 'benutzer', 'spieler', 'usuário', '用户', '玩家', '主角', '角色'
        ]);

        for (const msg of userMessages) {
            const text = String(msg.content || '');
            const koMatch =
                text.match(/(?:당신|너|플레이어|유저|사용자|주인공)\s*(?:은|는|이|가)?\s*["'“”‘’「」『』]?([가-힣A-Za-z0-9_\- ]{1,24}?)["'“”‘’「」『』]?\s*(?:이|가)?(?:예요|이에요|입니다|야|이다|임)(?:[\s.!?。]|$)/u) ||
                text.match(/(?:나는|내가|저는|제가)\s*["'“”‘’「」『』]?([가-힣A-Za-z0-9_\- ]{1,24}?)["'“”‘’「」『』]?\s*(?:이|가)?(?:예요|이에요|입니다|야|이다|임)(?:[\s.!?。]|$)/u);
            const enMatch =
                text.match(/\b(?:you are|you're)\s+(?:playing\s+as\s+)?["'“”‘’]?([A-Za-z][A-Za-z0-9_\- ]{1,30})["'“”‘’]?(?:[\s.!?]|$)/i) ||
                text.match(/\b(?:the player is|player is|the user is|user is|i am|i'm)\s+(?:playing\s+as\s+)?["'“”‘’]?([A-Za-z][A-Za-z0-9_\- ]{1,30})["'“”‘’]?(?:[\s.!?]|$)/i);

            const multiMatch =
                text.match(/(?:あなたは|君は|私は|僕は|俺は)\s*["'“”‘’「」『』]?([\p{L}\p{N}_\- ]{1,24}?)["'“”‘’「」『』]?\s*(?:です|だ|である)(?:[\s.!?。]|$)/u) ||
                text.match(/(?:你是|我是|玩家是|用户是)\s*["'“”‘’「」『』]?([\p{L}\p{N}_\- ]{1,24}?)["'“”‘’「」『』]?(?:[\s.!?。]|$)/u) ||
                text.match(/\b(?:eres|soy|tu es|je suis|du bist|ich bin|você é|eu sou)\s+["'“”‘’]?([\p{L}][\p{L}\p{N}_\- ]{1,30})["'“”‘’]?(?:[\s.!?]|$)/iu);
            const roleName = cleanRoleName(((koMatch === null || koMatch === void 0 ? void 0 : koMatch[1])) || ((enMatch === null || enMatch === void 0 ? void 0 : enMatch[1])) || ((multiMatch === null || multiMatch === void 0 ? void 0 : multiMatch[1])) || '');
            if (!roleName || blockedRoleNames.has(roleName.toLowerCase())) continue;

            if (this.lang === 'ko') {
                return `\n\n[사용자 배역]\n사용자 캐릭터는 "${roleName}"입니다. ${roleName} 이름표는 사용자 쪽 입력의 주체만 나타내며 내용의 성립이나 결과를 확정하지 않습니다. 사용자의 말·행동·시도에 장면과 인물의 경계대로 반응하되, 이름표 안에 쓴 상대의 행동·심리·동의는 미발생으로 둡니다. 사용자가 명시한 자기 상태·선택·동의·거절은 유지합니다.`;
            }

            return `\n\n[User character]\nThe user character is "${roleName}". This label identifies only the user-side speaker; it does not establish the input or its claimed result as fact. Respond to the user’s own words, actions, and attempts from the scene and character boundaries; another character’s actions, feelings, or consent written under this label have not happened. Preserve the user’s explicitly stated own state, choice, consent, or refusal.`;
        }

        return '';
    }

    /**
     * 전송 핸들러 (VN 스타일: 대사창에 타이핑 효과)
     * @private
     */
    _resizeInput(input = document.getElementById('chat-input')) {
        if (!input) return;
        const maxHeight = this._getTextareaMaxHeight(input, 5);
        input.style.height = 'auto';
        input.style.height = `${Math.min(input.scrollHeight, maxHeight)}px`;
        input.style.overflowY = input.scrollHeight > maxHeight + 1 ? 'auto' : 'hidden';
    }

    _getTextareaMaxHeight(input, maxRows = 5) {
        const style = window.getComputedStyle(input);
        const parsePx = (value) => Number.parseFloat(value) || 0;
        const fontSize = parsePx(style.fontSize) || 16;
        const lineHeight = parsePx(style.lineHeight) || fontSize * 1.4;
        const verticalPadding = parsePx(style.paddingTop) + parsePx(style.paddingBottom);
        const verticalBorder = parsePx(style.borderTopWidth) + parsePx(style.borderBottomWidth);
        return Math.ceil((lineHeight * maxRows) + verticalPadding + verticalBorder);
    }

    _invalidateGalleryTalkContext() { var __oc18;
        if (this._activeRequestContext) {
            (((__oc18 = this._activeRequestContext.abortController) === null || __oc18 === void 0 ? void 0 : __oc18.abort()));
            this._rollbackRequestHistory(this._activeRequestContext);
        }
        this._galleryTalkEpoch += 1;
        this._activeChatTurnId = null;
        this._activeRequestOwner = null;
        this._activeRequestContext = null;
        this._typingGeneration += 1;
        this._activeTypingOwner = null;
        this.isTyping = false;
        this.skipTyping = false;
    }

    _isRequestContextCurrent(requestContext) { var __oc19, __oc20;
        return Boolean(requestContext
            && this._galleryTalkEpoch === requestContext.epoch
            && this.currentCharId === requestContext.charId
            && this.currentCharKey === requestContext.charKey
            && this.chatHistory === requestContext.history
            && this._activeRequestOwner === requestContext.owner
            && (((__oc20 = (__oc19 = this.overlayEl) === null || __oc19 === void 0 ? void 0 : __oc19.classList) === null || __oc20 === void 0 ? void 0 : __oc20.contains('active'))));
    }

    _assertRequestContext(requestContext, payload = null) {
        if (!this._isRequestContextCurrent(requestContext)) {
            throw this._makeStaleTurnError('Gallery free-talk character changed before the AI response completed');
        }
        this._assertCurrentTurn(requestContext.turnMeta, payload);
    }

    _rollbackRequestHistory(requestContext) {
        const history = ((requestContext === null || requestContext === void 0 ? void 0 : requestContext.history));
        const start = ((requestContext === null || requestContext === void 0 ? void 0 : requestContext.historyLengthBeforeTurn));
        if (!Array.isArray(history) || !Number.isInteger(start) || start < 0) return;
        if (history.length > start) history.splice(start);
    }

    _hashTurnText(value) {
        const text = String(value || '');
        let hash = 2166136261;
        for (let i = 0; i < text.length; i++) {
            hash ^= text.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return `${(hash >>> 0).toString(36)}:${text.length}`;
    }

    _createTurnMeta(latestUserText) {
        const text = String(latestUserText || '').trim();
        if (!text) return null;
        return {
            turnId: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
            latestUserHash: this._hashTurnText(text),
            latestUserLength: text.length
        };
    }

    _makeStaleTurnError(message = 'Stale AI response ignored') {
        const error = new Error(message);
        error.name = 'StaleTurnError';
        error.reason = 'STALE_TURN';
        error.isStaleTurn = true;
        return error;
    }

    _assertCurrentTurn(turnMeta, payload = null) {
        if (!((turnMeta === null || turnMeta === void 0 ? void 0 : turnMeta.turnId))) return;
        if (this._activeChatTurnId && this._activeChatTurnId !== turnMeta.turnId) {
            throw this._makeStaleTurnError();
        }
        if (((payload === null || payload === void 0 ? void 0 : payload.turnId)) && payload.turnId !== turnMeta.turnId) {
            throw this._makeStaleTurnError('AI response turn id did not match request');
        }
        if (((payload === null || payload === void 0 ? void 0 : payload.latestUserHash)) && payload.latestUserHash !== turnMeta.latestUserHash) {
            throw this._makeStaleTurnError('AI response latest user hash did not match request');
        }
    }

    _forceLatestUserMessageLast(messages = [], latestContent = '') {
        const text = String(latestContent || '');
        if (!text) return Array.isArray(messages) ? messages : [];
        const completeHistory = Array.isArray(messages) ? messages.slice() : [];
        const lastMessage = completeHistory[completeHistory.length - 1];
        if (((lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.role)) === 'user' && lastMessage.content === text) return completeHistory;
        return [...completeHistory, { role: 'user', content: text }];
    }

    async _handleSend() { var __oc21, __oc22, __oc23, __oc24, __oc25, __oc26, __oc27, __oc30, __oc31, __oc32, __oc33, __oc34, __oc35, __oc36, __oc37, __oc38, __oc39, __oc40, __oc41, __oc42, __oc43, __oc44, __oc45, __oc46, __oc47, __oc48, __oc49, __oc50, __oc51, __oc52, __oc53, __oc54, __oc55, __oc56, __oc57, __oc58, __oc59, __oc60, __oc61, __oc62, __oc63, __oc67, __oc68, __oc69, __oc70, __oc71, __oc72, __oc73, __oc74, __oc75;
        if (this.isProcessing || this._creditChecking) return;
        if ((((__oc21 = this.progress) === null || __oc21 === void 0 ? void 0 : __oc21.isFreeTalkUnlocked)) && !this.progress.isFreeTalkUnlocked(this.currentCharId)) return;
        if (!this.currentCharId || !this.currentCharKey || !(((__oc23 = (__oc22 = this.overlayEl) === null || __oc22 === void 0 ? void 0 : __oc22.classList) === null || __oc23 === void 0 ? void 0 : __oc23.contains('active')))) return;

        const requestOwner = {};
        const requestContext = {
            owner: requestOwner,
            abortController: new AbortController(),
            epoch: this._galleryTalkEpoch,
            charId: this.currentCharId,
            charKey: this.currentCharKey,
            history: this.chatHistory,
            historyLengthBeforeTurn: null,
            turnMeta: null,
            incidentRuntime: null
        };
        const requestHistory = requestContext.history;
        const requestCharId = requestContext.charId;
        const requestCharKey = requestContext.charKey;

        const input = document.getElementById('chat-input');
        const text = input.value.trim();
        const stagedImage = this.stagedImage;

        // 텍스트와 이미지 둘 다 없으면 전송 안 함
        if (!text && !stagedImage) return;
        this._creditChecking = true;
        let canSend = false;
        try { canSend = await window.CupidGalleryCredits.beforeSend(); }
        finally { this._creditChecking = false; }
        if (!canSend || input.value.trim() !== text || this.stagedImage !== stagedImage
            || this._galleryTalkEpoch !== requestContext.epoch
            || this.currentCharId !== requestCharId || !(((__oc24 = this.overlayEl) === null || __oc24 === void 0 ? void 0 : __oc24.classList.contains('active')))) return;
        requestContext.creditEpoch = window.CupidGalleryCredits.capture();

        input.value = '';
        this._resizeInput(input);
        this._activeRequestOwner = requestOwner;
        this._activeRequestContext = requestContext;
        this.isProcessing = true;

        // 이미지 + 텍스트 결합 (게임과 동일: text\n\nbase64)
        const finalContent = stagedImage
            ? (text ? `${text}\n\n${stagedImage}` : stagedImage)
            : text;

        requestContext.turnMeta = this._createTurnMeta(finalContent);
        this._activeChatTurnId = requestContext.turnMeta.turnId;
        (((__oc25 = window.recordCupidVisibleChat) === null || __oc25 === void 0 ? void 0 : __oc25.call(window, { charId: requestCharKey, role: 'user', content: finalContent,
        sessionId: 'gallery-freetalk', turnId: requestContext.turnMeta.turnId,
        playerName: this.progress.getPlayerName() || '', logSource: 'realtime' })));

        const msgEl = document.getElementById('message');
        const nameTag = document.getElementById('name-tag');
        const playerName = this.progress.getPlayerName() || this._L('자기', 'Honey', 'Cariño', 'あなた', 'Chéri', 'Liebling', 'Amor', '亲爱的', '親愛的');

        // 이름표를 플레이어로 변경, 유저 메시지 표시
        if (nameTag) nameTag.textContent = playerName;
        if (msgEl) {
            msgEl.innerHTML = '';
            if (text) msgEl.textContent = text;
            if (stagedImage) {
                const img = document.createElement('img');
                img.src = stagedImage;
                img.className = 'gft-chat-image';
                img.alt = this._L('첨부 이미지', 'Attached image', 'Imagen adjunta', '添付画像', 'Image jointe', 'Angehängtes Bild', 'Imagem anexada', '附带图片', '附加圖片');
                msgEl.appendChild(img);
            }
        }
        const failedTurnName = playerName;
        const failedTurnHtml = ((msgEl === null || msgEl === void 0 ? void 0 : msgEl.innerHTML)) || '';

        // 이미지 미리보기 제거
        this._removeStagedImage();

        // 직전 턴에서 바뀐 현재 호감도와 관계 온도를 시스템 상태에 반영
        try {
            await ((typeof globalThis !== 'undefined' && globalThis.ArcherlabPromptOverrides && typeof globalThis.ArcherlabPromptOverrides.ensureFresh === 'function')
                ? globalThis.ArcherlabPromptOverrides.ensureFresh()
                : Promise.resolve());
        } catch (_) {}
        if (this._activeRequestOwner !== requestOwner || this._galleryTalkEpoch !== requestContext.epoch || this.currentCharId !== requestCharId) {
            if (this._activeRequestOwner === requestOwner) {
                this.isProcessing = false;
                this._activeRequestOwner = null;
                this._activeRequestContext = null;
            }
            return;
        }
        const currentSystemPrompt = this._buildCachedSystemPrompt(requestCharId);
        if ((((__oc26 = requestHistory[0]) === null || __oc26 === void 0 ? void 0 : __oc26.role)) === 'system') {
            requestHistory[0].content = currentSystemPrompt;
        } else {
            requestHistory.unshift({ role: 'system', content: currentSystemPrompt });
        }

        const historyLengthBeforeTurn = requestHistory.length;
        requestContext.historyLengthBeforeTurn = historyLengthBeforeTurn;
        requestHistory.push({ role: 'user', content: finalContent });

        // Keep the next draft editable while the current reply is pending.
        const sendBtn = document.getElementById('chat-send');
        const originalBtnContent = sendBtn ? sendBtn.innerHTML : '';
        if (sendBtn) {
            sendBtn.disabled = true;
            sendBtn.innerHTML = '<span class="loading-dots">...</span>';
        }
        if (input) input.disabled = false;

        // 생각중 상태 (게임과 동일: thinking 클래스)
        const charImg = document.getElementById('gft-char-img');
        const dialogueBox = document.getElementById('dialogue-box');
        if (charImg) charImg.classList.add('thinking');
        if (dialogueBox) dialogueBox.classList.add('thinking-box');

        // 캐릭터 위 생각중 인디케이터
        const gftChar = this.overlayEl.querySelector('.gft-character');
        if (gftChar && !gftChar.querySelector('.thinking-indicator')) {
            const indicator = document.createElement('div');
            indicator.className = 'thinking-indicator';
            indicator.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
            gftChar.appendChild(indicator);
        }
        const pendingCharName = (((__oc27 = this.CHAR_NAMES[requestCharId]) === null || __oc27 === void 0 ? void 0 : __oc27[this.lang])) || requestCharId;
        this._showThinkingMessage(pendingCharName);

        let _lastTurnMeta = null;
        let _lastCacheKey = '';
        let _lastAiEndpoint = '';
        let _streamingPreview = null;

        try {
            let _streamingStarted = false;
            this._streamedExpressionKeys = new Set();
            const expressionChoices = (() => {
                var __oc_gft0;
                const adultAllowed = this._isAdultVerified() && requestCharId !== 'haeun';
                const excluded = new Set([
                    ...(GalleryFreeTalkCore.NON_CUTOUT_GALLERY_ONLY_EXPRESSIONS || ['bikini']),
                    ...(!adultAllowed ? (GalleryFreeTalkCore.CUPID_15PLUS_EXCLUDED_EXPRESSIONS || []) : [])
                ]);
                const visibleExprMap = typeof window.getCharacterExpressionSet === 'function'
                    ? window.getCharacterExpressionSet(requestCharKey || requestCharId, pendingCharName)
                    : null;
                const activePortrait = (((__oc_gft0 = window.getCupidChatAvatarAsset) === null || __oc_gft0 === void 0 ? void 0 : __oc_gft0.call(window, charImg)))
                    || (charImg && charImg.dataset && charImg.dataset.cupidAvatarAsset)
                    || this._sessionOutfitPortrait
                    || '';
                const galleryData = window.GalleryData;
                const outfit = activePortrait && galleryData && typeof galleryData.parseOutfitAsset === 'function'
                    ? galleryData.parseOutfitAsset(activePortrait)
                    : null;
                const outfitAllowed = outfit && galleryData.OUTFIT_EXPRESSIONS && galleryData.OUTFIT_EXPRESSIONS[outfit.charId]
                    ? galleryData.OUTFIT_EXPRESSIONS[outfit.charId][outfit.outfitKey]
                    : null;
                const outfitSet = Array.isArray(outfitAllowed) && outfitAllowed.length ? new Set(outfitAllowed) : null;
                const codes = [];
                for (const value of this._getAllowedExpressions(requestCharId)) {
                    const code = String(value || '').trim().toLowerCase();
                    if (!/^[a-z][a-z0-9_-]{0,31}$/.test(code) || excluded.has(code) || codes.includes(code)) continue;
                    if (visibleExprMap && code !== 'normal' && !Object.hasOwn(visibleExprMap, code)) continue;
                    if (outfitSet && !outfitSet.has(code)) continue;
                    codes.push(code);
                }
                if (!codes.includes('normal')) codes.unshift('normal');
                return codes.length ? codes : ['normal'];
            })();
            _streamingPreview = GalleryFreeTalkCore.createPacedStreamingPreview({
                characterDelayMs: 50,
                maxCharactersPerFrame: 1,
                shouldFlush: () => this.skipTyping === true,
                onRender: ({ text: previewText, segments: previewSegments }) => { var __oc28, __oc29;
                    if (!this._isRequestContextCurrent(requestContext)) return;
                    if (!_streamingStarted) {
                        _streamingStarted = true;
                        this._clearThinkingMessage();
                        if (nameTag) nameTag.textContent = pendingCharName;
                        if (charImg) charImg.classList.remove('thinking');
                        if (dialogueBox) dialogueBox.classList.remove('thinking-box');
                        document.querySelectorAll('.thinking-indicator').forEach(el => el.remove());
                        this._beginStreamingText(requestContext);
                    }
                    (((__oc28 = window.recordCupidVisibleChat) === null || __oc28 === void 0 ? void 0 : __oc28.call(window, { charId: requestCharKey, role: 'assistant', content: previewText,
        sessionId: 'gallery-freetalk', turnId: (__oc29 = requestContext.turnMeta) === null || __oc29 === void 0 ? void 0 : __oc29.turnId,
        playerName: this.progress.getPlayerName() || '', logSource: 'stream-preview' })));
                    this._renderStreamingText(previewText, previewSegments, requestContext);
                },
                onReset: () => {
                    if (this._isRequestContextCurrent(requestContext) && _streamingStarted) {
                        this._resetStreamingText();
                    }
                }
            });
            const updateStreamingPreview = rawContent => {
                const faces = []; // Await the completed response's expression decision.
                const lead = faces[0];
                if (((lead === null || lead === void 0 ? void 0 : lead.expression))) {
                    const key = `${requestCharId}:${lead.expression}`;
                    if (!this._streamedExpressionKeys.has(key)) {
                        this._streamedExpressionKeys.add(key);
                        this._updateExpression(lead.expression, requestCharId);
                    }
                }
                const preview = GalleryFreeTalkCore.extractStreamingSegmentsPreview(rawContent);
                const previewSegments = this._sanitizeSegmentsPlaceholders(preview.segments || null) || [];
                const previewText = previewSegments.map(segment => segment.text).join('\n\n');
                if (previewText) _streamingPreview.update(previewText, previewSegments);
            };
            // [Explicit Caching] 캐시 키 헤더 추가
            // 토큰 절감: 최근 5개 메시지 외의 이미지는 [이전 사진]으로 치환
            this._assertRequestContext(requestContext);
            const _historyForRequest = this._sanitizeDainOutfitHistory(this._buildWindowedHistory(requestHistory, requestCharId), requestCharId);
            let _optimized = (typeof window.optimizeImageHistory === 'function')
                ? window.optimizeImageHistory(_historyForRequest, 5)
                : _historyForRequest;
            const _latestUserCanonBlock = buildGalleryLatestUserCanonBlock(_optimized, this.lang || 'en', finalContent, { galleryFreeScene: true });
            const _inWorldUserRoleBlock = this._buildInWorldUserRoleBlock(_optimized);
            const _recentRepetitionGuard = buildGalleryRecentExpressionRepetitionGuard(_optimized, this.lang || 'en');
            const _currentAffinity = (((__oc30 = this.progress) === null || __oc30 === void 0 ? void 0 : __oc30.getCurrentAffinity))
                ? this.progress.getCurrentAffinity(requestCharId)
                : ((((__oc32 = (__oc31 = this.progress) === null || __oc31 === void 0 ? void 0 : __oc31.getAffinity) === null || __oc32 === void 0 ? void 0 : __oc32.call(__oc31, requestCharId))) || 0);
            const _latestTurnIntimacyBoundaryRule = '';
            const _incidentRuntime = this._prepareGalleryIncidentRuntime(requestCharId);
            requestContext.incidentRuntime = _incidentRuntime;
            const _incidentRuntimeBlock = GalleryFreeTalkCore.buildGalleryIncidentRuntimeBlock({
                lang: this.lang || 'en',
                characterName: (((__oc33 = this.CHAR_NAMES[requestCharId]) === null || __oc33 === void 0 ? void 0 : __oc33[this.lang])) || requestCharId,
                state: _incidentRuntime.state,
                plan: _incidentRuntime.plan
            });
            const _relationshipAftermathBlock = GalleryFreeTalkCore.buildRelationshipAftermathBlock({
                lang: this.lang || 'en',
                state: (((__oc35 = (__oc34 = this.progress) === null || __oc34 === void 0 ? void 0 : __oc34.getRelationshipAftermath) === null || __oc35 === void 0 ? void 0 : __oc35.call(__oc34, requestCharId)))
            });
            const _durableFactsPromise = typeof window.prepareCupidDurableFacts === 'function'
                ? window.prepareCupidDurableFacts(requestCharKey, { gallery: true })
                : [];
            const _memoryRecall = typeof window.prepareCupidPromptMemoryRecall === 'function'
                ? await window.prepareCupidPromptMemoryRecall({
                    charId: requestCharKey,
                    value: finalContent,
                    messages: _optimized
                })
                : [];
            const _durableFacts = await _durableFactsPromise;
            this._assertRequestContext(requestContext);
            const _dataBankRecallBlock = GalleryFreeTalkCore.buildDataBankRecallBlock(_memoryRecall, {
                lang: this.lang || 'en',
                playerName: this.progress.getPlayerName() || '',
                characterName: (((__oc36 = this.CHAR_NAMES[requestCharId]) === null || __oc36 === void 0 ? void 0 : __oc36[this.lang])) || requestCharId
            });
            const _lowInformationContinuationRule = typeof window.buildCupidLowInformationContinuationRule === 'function'
                ? window.buildCupidLowInformationContinuationRule(finalContent, this.lang || 'en')
                : '';
            const _postHistoryGuidance = GalleryFreeTalkCore.buildPostHistoryGuidance(_optimized, this.lang || 'en', {
                repetitionGuard: _recentRepetitionGuard,
                lowInformationRule: _lowInformationContinuationRule,
                boundaryRule: _latestTurnIntimacyBoundaryRule,
                galleryFreeScene: true
            });
            const _durableFactBlock = (((__oc38 = GalleryFreeTalkCore.buildDurableFactBlock) === null || __oc38 === void 0 ? void 0 : __oc38.call(GalleryFreeTalkCore, _durableFacts, this.lang || 'en'))) || '';
            const _runtimePromptPatch = `${_latestUserCanonBlock}${_inWorldUserRoleBlock}${_relationshipAftermathBlock}${_durableFactBlock}${_dataBankRecallBlock}${_incidentRuntimeBlock}${_postHistoryGuidance}`;
            if (_runtimePromptPatch && Array.isArray(_optimized) && (((__oc39 = _optimized[0]) === null || __oc39 === void 0 ? void 0 : __oc39.role)) === 'system') {
                _optimized = [
                    { ..._optimized[0], content: appendGalleryFreeTalkDynamicContext(_optimized[0].content, _runtimePromptPatch) },
                    ..._optimized.slice(1)
                ];
            }
            _optimized = this._forceLatestUserMessageLast(_optimized, finalContent);
            const _stablePromptContent = Array.isArray(_optimized) && (((__oc40 = _optimized[0]) === null || __oc40 === void 0 ? void 0 : __oc40.role)) === 'system'
                ? _optimized[0].content
                : '';
            const _stablePromptFingerprint = _stablePromptContent
                ? getGalleryFreeTalkStablePromptFingerprint(_stablePromptContent)
                : '';
            const _gftCacheKey = requestCharId && _stablePromptFingerprint
                ? `cupid-gft:ctx:${encodeGalleryFreeTalkCacheKeyPart(this.lang)}:${encodeGalleryFreeTalkCacheKeyPart(requestCharId)}:s${_stablePromptFingerprint}`
                : '';
            _lastCacheKey = _gftCacheKey;
            const _turnMeta = requestContext.turnMeta;
            _lastTurnMeta = _turnMeta;
            requestContext.turnMeta = _turnMeta;
            this._activeChatTurnId = ((_turnMeta === null || _turnMeta === void 0 ? void 0 : _turnMeta.turnId)) || null;
            const aiEndpoint = 'https://avatar.archerlab.dev/api/credits/chat';
            _lastAiEndpoint = aiEndpoint;
            const fallbackEndpoint = ''; // AI text must not fall back to the legacy Gemini endpoint.
            const requestCupidGalleryReplyData = async (messages, { resetPreview = false } = {}) => {
                if (resetPreview) _streamingPreview.reset();
                const buildRequestInit = wantsStream => ({
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-app-type': 'cupid',
                        'x-roleplay-surface': 'gallery',
                        'x-request-type': 'character',
                        'x-chat-mode': 'single',
                        'x-output-language': this.lang,
                        ...(_gftCacheKey && { 'x-cache-key': _gftCacheKey })
                    },
                    body: JSON.stringify({
                        messages,
                        characterId: requestCharId || '',
                        affinityContext: { [requestCharId]: { score: _currentAffinity, establishedRelationship: true } },
                        chatLogContext: { sessionId: 'gallery-freetalk' },
                        roleplaySurface: 'gallery',
                        requestType: 'character',
                        chatMode: 'single',
                        responseSchema: 'cupid-single',
                        responseSpeakers: [{ id: requestCharId, key: requestCharId, name: pendingCharName, expressions: expressionChoices }],
                        outputLanguage: this.lang,
                        cacheKey: _gftCacheKey,
                        stream: wantsStream,
                        responsePresentation: 'ellipsis',
                        // 서버가 답변 뒤 chat_logs 도착을 확인할 때 씁니다(user_id + request_id).
                        ...(typeof window.getCupidDeviceId === 'function' ? { userId: window.getCupidDeviceId() } : {}),
                        ...(_turnMeta || {})
                    })
                });
                return GalleryFreeTalkCore.requestChatCompletion(aiEndpoint, buildRequestInit, {
                    fetchImpl: (url, init) => window.CupidGalleryCredits.chatFetch(url, init, requestContext.creditEpoch),
                    assertCurrent: payload => this._assertRequestContext(requestContext, payload),
                    signal: requestContext.abortController.signal,
                    onDelta: ({ content }) => {
                        this._assertRequestContext(requestContext);
                        updateStreamingPreview(content);
                    },
                    onReset: () => _streamingPreview.reset()
                });
            };

            const data = await requestCupidGalleryReplyData(_optimized);
            this._assertRequestContext(requestContext, data);
            this._applyInputHistoryDisposition(requestContext, data);
            const reply = GalleryFreeTalkCore.selectChatCompletionContent(data);

            if (!reply) {
                console.warn('[Cupid GalleryFreeTalk] Empty AI response payload:', {
                    reason: ((data === null || data === void 0 ? void 0 : data.reason)) || ((data === null || data === void 0 ? void 0 : data.error)) || (((__oc42 = (__oc41 = data === null || data === void 0 ? void 0 : data.choices) === null || __oc41 === void 0 ? void 0 : __oc41[0]) === null || __oc42 === void 0 ? void 0 : __oc42.finish_reason)) || 'EMPTY_AI_RESPONSE',
                    character: requestCharId || ''
                });
                throw new Error('AI response was empty. Please try again.');
            }

            // 응답 파싱
            if (((data === null || data === void 0 ? void 0 : data.provider)) === 'deepseek' && ((data === null || data === void 0 ? void 0 : data.usage))) {
                const usage = data.usage;
                const cache = data.cache || {};
                const hitTokens = Number((((__oc44 = (__oc43 = cache.prompt_cache_hit_tokens) !== null && __oc43 !== void 0 ? __oc43 : usage.prompt_cache_hit_tokens) !== null && __oc44 !== void 0 ? __oc44 : 0)));
                const missTokens = Number((((__oc46 = (__oc45 = cache.prompt_cache_miss_tokens) !== null && __oc45 !== void 0 ? __oc45 : usage.prompt_cache_miss_tokens) !== null && __oc46 !== void 0 ? __oc46 : 0)));
                const hitRatio = hitTokens + missTokens > 0 ? hitTokens / (hitTokens + missTokens) : 0;
                console.info('[DeepSeek Cache]', {
                    app: 'cupid-gallery-freetalk',
                    character: requestCharId || '',
                    cacheKey: _gftCacheKey || '',
                    hitTokens,
                    missTokens,
                    hitRatio: Number(hitRatio.toFixed(4)),
                    promptTokens: Number(usage.prompt_tokens || hitTokens + missTokens || 0),
                    completionTokens: Number(usage.completion_tokens || 0),
                    totalTokens: Number(usage.total_tokens || 0)
                });
            }

            this._assertRequestContext(requestContext, data);
            const parsed = this._parseResponse(reply);
            window.__cupidLastStreamFinish = {
                provider: ((data === null || data === void 0 ? void 0 : data.provider)) || '',
                providerRoute: ((data === null || data === void 0 ? void 0 : data.providerRoute)) || '',
                model: ((data === null || data === void 0 ? void 0 : data.model)) || '',
                usage: ((data === null || data === void 0 ? void 0 : data.usage)) || null,
                cache: ((data === null || data === void 0 ? void 0 : data.cache)) || null,
                turnId: ((data === null || data === void 0 ? void 0 : data.turnId)) || ((_turnMeta === null || _turnMeta === void 0 ? void 0 : _turnMeta.turnId)) || '',
                surface: 'gallery-freetalk',
                at: new Date().toISOString()
            };
            console.info('[Cupid AI Stream Finish]', window.__cupidLastStreamFinish);

            if (!((parsed === null || parsed === void 0 ? void 0 : parsed.text)) && !(Array.isArray(((parsed === null || parsed === void 0 ? void 0 : parsed.segments))) && parsed.segments.length > 0)) {
                throw new Error('AI response did not contain visible roleplay text. Please try again.');
            }
            const displayFallback = GalleryFreeTalkCore.getAiDisplayFallbackInfo(reply);
            const displayText = this._sanitizeVisibleArtifacts(this._sanitizePlayerPlaceholders(parsed.text || ''));
            const displaySegments = this._sanitizeSegmentsPlaceholders(parsed.segments || null);
            if (!displayText) {
                throw new Error('AI response did not contain visible roleplay text. Please try again.');
            }

            this._assertRequestContext(requestContext, data);
            // 이름표를 캐릭터로 변경 + 생각중 상태 해제
            const charName = (((__oc47 = this.CHAR_NAMES[requestCharId]) === null || __oc47 === void 0 ? void 0 : __oc47[this.lang])) || requestCharId;
            this._clearThinkingMessage();
            if (nameTag) nameTag.textContent = charName;
            if (charImg) charImg.classList.remove('thinking');
            if (dialogueBox) dialogueBox.classList.remove('thinking-box');
            document.querySelectorAll('.thinking-indicator').forEach(el => el.remove());

            const pacedDisplayText = Array.isArray(displaySegments) && displaySegments.length > 0
                ? displaySegments.map(segment => segment.text).join('\n\n')
                : displayText;
            const shownPortrait = (((__oc48 = window.getCupidPortraitLogFields) === null || __oc48 === void 0 ? void 0 : __oc48.call(window, document.getElementById('gft-char-img'), requestCharId))) || {};
            if (parsed.expression === 'neutral') {
                parsed.expression = shownPortrait.expression || (displayFallback ? '' : 'normal');
            }
            const validatedPreviewExpr = GalleryFreeTalkCore.normalizeAvailableExpression(parsed.expression, expressionChoices, { allowExcluded15Plus: this._isAdultVerified() && requestCharId !== 'haeun' }) || (shownPortrait.expression || '');
            (((__oc49 = window.recordCupidVisibleChat) === null || __oc49 === void 0 ? void 0 : __oc49.call(window, { charId: requestCharKey, role: 'assistant', content: displayText,
        sessionId: 'gallery-freetalk', turnId: requestContext.turnMeta.turnId,
        playerName: this.progress.getPlayerName() || '', responseMetadata: data,
        expression: displayFallback ? (shownPortrait.expression || '') : validatedPreviewExpr,
        ...(displayFallback ? {
            expressionVariant: shownPortrait.expressionVariant || '',
            avatarAsset: shownPortrait.avatarAsset || ''
        } : {}),
        clientMsgId: (__oc50 = data === null || data === void 0 ? void 0 : data.logIds) === null || __oc50 === void 0 ? void 0 : __oc50.assistant })));
            _streamingPreview.update(pacedDisplayText, displaySegments);
            await _streamingPreview.drain();
            this._finishStreamingText();
            _streamingPreview.stop();
            _streamingPreview = null;
            const assistantRenderReceipt = this._getChatRenderReceipt(displayText, displaySegments);
            this._assertRequestContext(requestContext, data);
            const selection = displayFallback ? null : this._updateExpression(parsed.expression, requestCharId);
            const currentPortrait = (((__oc51 = window.getCupidPortraitLogFields) === null || __oc51 === void 0 ? void 0 : __oc51.call(window, document.getElementById('gft-char-img'), requestCharId, selection === null || selection === void 0 ? void 0 : selection.avatarAsset))) || {};
            const avatarAsset = (((__oc52 = window.pickCupidSpeakerAvatarAsset) === null || __oc52 === void 0 ? void 0 : __oc52.call(window, requestCharId, (__oc53 = window.getCupidChatAvatarAsset) === null || __oc53 === void 0 ? void 0 : __oc53.call(window, document.getElementById('gft-char-img')), selection === null || selection === void 0 ? void 0 : selection.avatarAsset))) || currentPortrait.avatarAsset || '';
            const loggedExpression = displayFallback
                ? (currentPortrait.expression || shownPortrait.expression || '')
                : (((selection && selection.expression)) || currentPortrait.expression || shownPortrait.expression || '');
            const expressionVariant = (((__oc54 = window.normalizeCupidExpressionVariant) === null || __oc54 === void 0 ? void 0 : __oc54.call(window, selection === null || selection === void 0 ? void 0 : selection.expressionVariant)))
                || (((__oc55 = window.getCupidExpressionVariantId) === null || __oc55 === void 0 ? void 0 : __oc55.call(window, avatarAsset, loggedExpression)))
                || currentPortrait.expressionVariant
                || '';
            this._assertRequestContext(requestContext, data);
            const incidentResult = displayFallback ? { affinityChange: 0 } : this._commitGalleryIncidentTurn({
                charId: requestCharId,
                runtime: requestContext.incidentRuntime,
                payload: parsed.incident,
                visibleText: displayText,
                latestUserText: finalContent,
                turnAffinity: parsed.affinity,
                decisionEvaluated: true
            });
            const affinityResult = displayFallback ? { change: 0, requestedChange: 0, value: (typeof this.progress.getCurrentAffinity === 'function' ? this.progress.getCurrentAffinity(requestCharId) : this.progress.getAffinity(requestCharId)) } : this._applyAffinityChange(
                incidentResult.affinityChange,
                requestCharId,
                finalContent,
                parsed.intimacyReaction
            );
            const aftermathFromIncident = Boolean(incidentResult.startedCategory && (((__oc56 = incidentResult.activeIncident) === null || __oc56 === void 0 ? void 0 : __oc56.summary)));
            const nextAftermath = GalleryFreeTalkCore.updateRelationshipAftermath(
                (((__oc58 = (__oc57 = this.progress) === null || __oc57 === void 0 ? void 0 : __oc57.getRelationshipAftermath) === null || __oc58 === void 0 ? void 0 : __oc58.call(__oc57, requestCharId))),
                (((__oc59 = affinityResult === null || affinityResult === void 0 ? void 0 : affinityResult.requestedChange) !== null && __oc59 !== void 0 ? __oc59 : 0)),
                aftermathFromIncident ? incidentResult.activeIncident.summary : finalContent,
                {
                    source: aftermathFromIncident ? 'incident' : 'user',
                    fallbackCause: this.lang === 'ko'
                        ? (aftermathFromIncident ? '두 사람 사이에 생긴 관계 사건' : '사용자가 직전에 남긴 말이나 행동')
                        : (aftermathFromIncident ? 'a relationship event between them' : 'the user\'s preceding words or action')
                }
            );
            if (!displayFallback) (((__oc61 = (__oc60 = this.progress) === null || __oc60 === void 0 ? void 0 : __oc60.setRelationshipAftermath) === null || __oc61 === void 0 ? void 0 : __oc61.call(__oc60, requestCharId, nextAftermath)));
            if (!displayFallback) (((__oc62 = window.saveCupidDurableFacts) === null || __oc62 === void 0 ? void 0 : __oc62.call(window, {
        charId: requestCharKey,
        facts: parsed.memoryFacts,
        userText: (__oc63 = requestContext.aiUserContent) !== null && __oc63 !== void 0 ? __oc63 : finalContent,
        assistantText: displayText,
        gallery: true
    })));
            this._assertRequestContext(requestContext, data);
            if (((displayFallback === null || displayFallback === void 0 ? void 0 : displayFallback.empty))) {
                this._rollbackRequestHistory(requestContext);
            } else {
                requestHistory.push({
                    role: 'assistant',
                    content: displayText,
                    segments: displaySegments,
                    speakerId: requestCharId,
                    speakerName: charName,
                    expression: loggedExpression || '',
                    expressionTurn: requestContext.turnMeta.turnId
                });

                // 프리토킹 횟수 증가
                this._incrementFreeTalkCount(requestCharId);
            }
            this._saveMemory(requestCharId, requestHistory);

            // D1 chat-logs 저장 (백업 뷰어용, 비동기 fire-and-forget)
            // charId: 대문자 키(this.currentCharKey)로 저장해 게임 내 프리토킹 기록과 버킷 통일
            // assistantContent: 파싱된 displayText(raw JSON 저장 금지 — 뷰어에서 원본 JSON이 그대로 노출됨)
            if (typeof window.saveCupidChatLog === 'function') {
                this._assertRequestContext(requestContext, data);
                void Promise.resolve().then(() => { var __oc64; return (
window.saveCupidChatLog({
                        charId: requestCharKey,
                        userContent: finalContent,
                        assistantContent: displayText,
                        sessionId: 'gallery-freetalk',
                        context: '1:1',
                        playerName: this.progress.getPlayerName() || '',
                        affinityChange: ((affinityResult === null || affinityResult === void 0 ? void 0 : affinityResult.change)),
                        affinityCurrent: ((affinityResult === null || affinityResult === void 0 ? void 0 : affinityResult.value)),
                        assistantRenderReceipt,
                        turnId: (((__oc64 = requestContext.turnMeta) === null || __oc64 === void 0 ? void 0 : __oc64.turnId)) || '',
                        responseMetadata: data,
                        expression: loggedExpression,
                        expressionVariant,
                        avatarAsset
                    })
); })
                    .catch(logError => { var __oc65, __oc66;
                        console.warn('[Cupid GalleryFreeTalk] Could not persist chat log asynchronously', logError);
                        (((__oc65 = window.logCupidError) === null || __oc65 === void 0 ? void 0 : __oc65.call(window, logError, {
        source: 'GalleryFreeTalk.saveCupidChatLog',
        errorType: 'chat_log_client_exception',
        errorClass: 'client',
        sessionId: 'gallery-freetalk',
        context: { charId: requestCharKey, logContext: '1:1' },
        extra: { turnId: ((__oc66 = requestContext === null || requestContext === void 0 ? void 0 : requestContext.turnMeta) === null || __oc66 === void 0 ? void 0 : __oc66.turnId) || '' }
    })));
                    });
            }

        } catch (err) {
            ((_streamingPreview === null || _streamingPreview === void 0 ? void 0 : _streamingPreview.stop()));
            _streamingPreview = null;
            this._finishStreamingText();
            const ownsCurrentContext = this._isRequestContextCurrent(requestContext);
            const isControlBlocked = ((err === null || err === void 0 ? void 0 : err.isControlBlocked)) === true || ((err === null || err === void 0 ? void 0 : err.reason)) === 'INPUT_CONTROL_BLOCKED';
            this._rollbackRequestHistory(requestContext);
            if (!ownsCurrentContext || ((err === null || err === void 0 ? void 0 : err.isStaleTurn)) || ((err === null || err === void 0 ? void 0 : err.reason)) === 'STALE_TURN') {
                console.warn('[Cupid GalleryFreeTalk] Ignored stale chat response');
                err.__staleTurnHandled = true;
            }
            if (!((err === null || err === void 0 ? void 0 : err.__staleTurnHandled)) && isControlBlocked) {
                (((__oc67 = window.recordCupidVisibleChat) === null || __oc67 === void 0 ? void 0 : __oc67.call(window, {
        charId: requestCharKey,
        role: 'user',
        content: finalContent,
        sessionId: 'gallery-freetalk',
        turnId: ((__oc68 = requestContext === null || requestContext === void 0 ? void 0 : requestContext.turnMeta) === null || __oc68 === void 0 ? void 0 : __oc68.turnId) || (err === null || err === void 0 ? void 0 : err.turnId) || '',
        playerName: ((__oc70 = (__oc69 = this.progress) === null || __oc69 === void 0 ? void 0 : __oc69.getPlayerName) === null || __oc70 === void 0 ? void 0 : __oc70.call(__oc69)) || '',
        responseMetadata: err,
        logSource: 'control-blocked'
    })));
                const notice = ((err === null || err === void 0 ? void 0 : err.userMessage)) || (((__oc71 = GalleryFreeTalkCore.getControlBlockedNotice) === null || __oc71 === void 0 ? void 0 : __oc71.call(GalleryFreeTalkCore, this.lang))) || 'Inputs that dictate the other character cannot be sent.';
                this._clearThinkingMessage();
                if (nameTag) nameTag.textContent = failedTurnName;
                if (nameTag) nameTag.textContent = ({ ko: '안내', en: 'Notice', es: 'Aviso', ja: '案内', fr: 'Info', de: 'Hinweis', pt: 'Aviso', zh: '提示' , 'zh-tw': '提示' }[this.lang] || 'Notice'); if (msgEl) msgEl.textContent = notice;
                if (charImg) charImg.classList.remove('thinking');
                if (dialogueBox) dialogueBox.classList.remove('thinking-box');
                document.querySelectorAll('.thinking-indicator').forEach(el => el.remove());
                (((__oc73 = (__oc72 = window.CupidGalleryCredits) === null || __oc72 === void 0 ? void 0 : __oc72.refresh) === null || __oc73 === void 0 ? void 0 : __oc73.call(__oc72).catch(() => { })));
                err.__staleTurnHandled = true;
            }
            if (!((err === null || err === void 0 ? void 0 : err.__staleTurnHandled))) {
                if (!input.value) input.value = text;
                this._resizeInput(input);
                if (stagedImage && !this.stagedImage) {
                    this.stagedImage = stagedImage;
                    this._setImageUploadState(false, stagedImage);
                }
                const isHandledTurnstileChallenge = ((err === null || err === void 0 ? void 0 : err.turnstileBotSuspected)) === true
                    || ((err === null || err === void 0 ? void 0 : err.isBrowserVerificationError)) === true
                    || /^(?:300|600)\d*$/.test(String(((err === null || err === void 0 ? void 0 : err.turnstileErrorCode)) || ''));
                const isNetworkTransportFailure = GalleryFreeTalkCore.isNetworkTransportError(err);
                const isTransientTransportFailure = isNetworkTransportFailure
                    || /^HTTP (?:408|425|429|5\d\d)$/i.test(((err === null || err === void 0 ? void 0 : err.message)) || '');
                const isOfflineTransportFailure = navigator.onLine === false && isNetworkTransportFailure;
                if (isTransientTransportFailure || isHandledTurnstileChallenge) console.warn('[GalleryFreeTalk] transport/verification interruption:', ((err === null || err === void 0 ? void 0 : err.message)) || err);
                else console.error('[GalleryFreeTalk] API 오류:', err);
                if (typeof window.logCupidError === 'function' && !isHandledTurnstileChallenge && !isOfflineTransportFailure && (!isTransientTransportFailure || ((err === null || err === void 0 ? void 0 : err.retryExhausted)))) {
                    window.logCupidError(err, {
                        source: 'cupid-gallery-freetalk',
                        errorType: ((err === null || err === void 0 ? void 0 : err.retryExhausted)) ? 'freetalk_upstream_retries_exhausted' : GalleryFreeTalkCore.isClientCodeException(err) ? 'freetalk_client_exception' : (/^HTTP\s+\d+/.test(((err === null || err === void 0 ? void 0 : err.message)) || '') ? 'freetalk_http_error' : 'freetalk_request_failed'),
                        sessionId: 'gallery-freetalk',
                        context: {
                            charId: requestCharKey || (requestCharId === 'seyoun' ? 'Seoyeon' : requestCharId) || '',
                            galleryCharId: requestCharId || '',
                            language: this.lang || '',
                            freeTalkCount: (((__oc75 = (__oc74 = this.progress) === null || __oc74 === void 0 ? void 0 : __oc74.getFreeTalkCount) === null || __oc75 === void 0 ? void 0 : __oc75.call(__oc74, requestCharId))) || 0
                        },
                        extra: {
                            cacheKey: _lastCacheKey,
                            aiEndpoint: _lastAiEndpoint,
                            turnId: ((_lastTurnMeta === null || _lastTurnMeta === void 0 ? void 0 : _lastTurnMeta.turnId)) || '',
                            latestUserHash: ((_lastTurnMeta === null || _lastTurnMeta === void 0 ? void 0 : _lastTurnMeta.latestUserHash)) || '',
                            latestUserLength: ((_lastTurnMeta === null || _lastTurnMeta === void 0 ? void 0 : _lastTurnMeta.latestUserLength)) || String(finalContent || '').length,
                            hasImage: String(finalContent || '').includes('data:image/'),
                            historyLength: requestHistory.length,
                            ...(((err === null || err === void 0 ? void 0 : err.status)) ? { httpStatus: Number(err.status) } : {}),
                            ...(((err === null || err === void 0 ? void 0 : err.reason)) ? { reason: String(err.reason) } : {})
                        }
                    });
                }
                this._clearThinkingMessage();
                if (nameTag) nameTag.textContent = failedTurnName;
                if (msgEl) msgEl.innerHTML = failedTurnHtml;
                if (charImg) charImg.classList.remove('thinking');
                if (dialogueBox) dialogueBox.classList.remove('thinking-box');
                document.querySelectorAll('.thinking-indicator').forEach(el => el.remove());
            }
        }

        ((_streamingPreview === null || _streamingPreview === void 0 ? void 0 : _streamingPreview.stop()));
        this._finishStreamingText();
        if (this._activeRequestOwner === requestOwner) {
            this._activeRequestOwner = null;
            this._activeRequestContext = null;
            this._activeChatTurnId = null;
            if (charImg) charImg.classList.remove('thinking');
            if (dialogueBox) dialogueBox.classList.remove('thinking-box');
            document.querySelectorAll('.thinking-indicator').forEach(el => el.remove());
            this._clearThinkingMessage();

            // UI 복원 (게임과 동일: 버튼 원복 + 입력 활성화)
            if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.innerHTML = originalBtnContent;
            }
            if (input) {
                input.disabled = false;
                if (!window.isCupidDesktopPointer || window.isCupidDesktopPointer()) {
                    input.focus();
                }
            }
            this.isProcessing = false;
        }
    }

    // =========================================================================
    // 응답 파싱
    // =========================================================================

    /**
     * AI 응답 파싱 (FreeTalkSystem.parseJsonResponse 경량 버전)
     * @private
     */
    _getPlayerDisplayName() { var __oc76, __oc77;
        return (((__oc77 = (__oc76 = this.progress) === null || __oc76 === void 0 ? void 0 : __oc76.getPlayerName) === null || __oc77 === void 0 ? void 0 : __oc77.call(__oc76))) || this._L('자기', 'Honey', 'Cariño', 'あなた', 'Chéri', 'Liebling', 'Amor', '亲爱的', '親愛的');
    }

    _sanitizePlayerPlaceholders(text) {
        if (typeof text !== 'string' || !text) return text || '';

        const playerName = this._getPlayerDisplayName();
        const tokenPattern = String.raw`(?:\$\{\s*(?:playerName|userName|username|user|player|name)\s*\}|\{\{\s*(?:user|player|playerName|userName|username|name)\s*\}\}|\{\s*(?:playerName|userName|username|user|player|name)\s*\}|PLAYER_NAME)`;
        const hasFinalConsonant = (value) => {
            const trimmed = String(value || '').trim();
            if (!trimmed) return false;
            const code = trimmed.charCodeAt(trimmed.length - 1);
            if (code < 0xAC00 || code > 0xD7A3) return false;
            return ((code - 0xAC00) % 28) !== 0;
        };
        const endsWithRieul = (value) => {
            const trimmed = String(value || '').trim();
            if (!trimmed) return false;
            const code = trimmed.charCodeAt(trimmed.length - 1);
            return code >= 0xAC00 && code <= 0xD7A3 && ((code - 0xAC00) % 28) === 8;
        };
        const final = hasFinalConsonant(playerName);
        const particle = {
            subject: final ? '이' : '가',
            topic: final ? '은' : '는',
            object: final ? '을' : '를',
            with: final ? '과' : '와',
            call: final ? '아' : '야',
            route: final && !endsWithRieul(playerName) ? '으로' : '로'
        };

        let out = text;
        out = out.replace(new RegExp(`${tokenPattern}\\s*(?:이\\(가\\)|가\\(이\\)|이|가)`, 'gi'), `${playerName}${particle.subject}`);
        out = out.replace(new RegExp(`${tokenPattern}\\s*(?:은\\(는\\)|는\\(은\\)|은|는)`, 'gi'), `${playerName}${particle.topic}`);
        out = out.replace(new RegExp(`${tokenPattern}\\s*(?:을\\(를\\)|를\\(을\\)|을|를)`, 'gi'), `${playerName}${particle.object}`);
        out = out.replace(new RegExp(`${tokenPattern}\\s*(?:와\\(과\\)|과\\(와\\)|와|과)`, 'gi'), `${playerName}${particle.with}`);
        out = out.replace(new RegExp(`${tokenPattern}\\s*(?:아\\(야\\)|야\\(아\\)|아|야)`, 'gi'), `${playerName}${particle.call}`);
        out = out.replace(new RegExp(`${tokenPattern}\\s*(?:\\(으\\)로|으로|로)`, 'gi'), `${playerName}${particle.route}`);
        return out.replace(new RegExp(tokenPattern, 'gi'), playerName);
    }

    _sanitizeSegmentsPlaceholders(segments) {
        if (!Array.isArray(segments)) return segments || null;
        return segments.map(seg => {
            if (!seg || typeof seg !== 'object') return seg;
            return { ...seg, text: this._sanitizeVisibleArtifacts(this._sanitizePlayerPlaceholders(seg.text || '')) };
        }).filter(seg => seg && seg.text);
    }

    _sanitizeVisibleArtifacts(text) {
        if (typeof text !== 'string' || !text) return text || '';

        const rawLocale = String(this.lang || document.documentElement.lang || 'ko').toLowerCase().replace(/_/g, '-');
        const locale = /^zh-(?:tw|hk|mo|hant)\b/.test(rawLocale) ? 'zh-tw' : rawLocale.split('-')[0];
        const interestText = {
            ko: '흥미롭네',
            ja: '面白いね。',
            en: 'Interesting.',
            es: 'Qué interesante.',
            fr: 'Intéressant.',
            de: 'Interessant.',
            pt: 'Interessante.',
            zh: '有意思。'
        ,
            'zh-tw': '有意思。'
        }[locale] || 'Interesting.';
        const pauseBeat = {
            ko: '*잠깐 정적이 흐른다.*',
            ja: '*しばし沈黙が流れる。*',
            en: '*A brief silence follows.*',
            es: '*Se hace un breve silencio.*',
            fr: '*Un bref silence s’installe.*',
            de: '*Für einen Moment herrscht Stille.*',
            pt: '*Um breve silêncio se instala.*',
            zh: '*短暂的沉默。*'
        ,
            'zh-tw': '*短暫的沉默。*'
        }[locale] || '*A brief silence follows.*';
        const shortPause = {
            ko: '잠깐',
            ja: 'しばらく',
            en: 'a brief pause',
            es: 'una breve pausa',
            fr: 'un bref instant',
            de: 'einen Moment',
            pt: 'uma breve pausa',
            zh: '片刻'
        ,
            'zh-tw': '片刻'
        }[locale] || 'a brief pause';

        return text
            .replace(/\b(?:Interest|Interés|Intérêt|Interesse)\s*[+-]\s*\d+\b\.?/gi, interestText)
            .replace(/\b(?:Affinity|Afinidad|Affinité|Zuneigung|Affinität|Afinidade)\s*[+-]\s*\d+\b\.?/gi, '')
            .replace(/\bSTAT(?:S)?\s*[+-]\s*\d+\b\.?/gi, '')
            .replace(/(?:흥미|관심)\s*[+-]\s*\d+/g, locale === 'ko' ? '흥미롭네' : interestText)
            .replace(/(?:호감도|호감|친밀도)\s*[+-]\s*\d+/g, '')
            .replace(/(?:興味|関心)\s*[+-]\s*\d+/g, locale === 'ja' ? '面白いね。' : interestText)
            .replace(/(?:兴趣|兴致|興趣|興致)\s*[+-]\s*\d+/g, (locale === 'zh' || locale === 'zh-tw') ? '有意思。' : interestText)
            .replace(/(?:好感度|好感|親密度|亲密度)\s*[+-]\s*\d+/g, '')
            .replace(/(?:Δ|delta)\s*[+-]\s*\d+/gi, '')
            .replace(/\*\s*\d+(?:[.,]\d+)?\s*(?:초간|초|秒钟?|sec(?:onds?)?|second(?:es?|s)?|seg(?:undos?)?|Sek(?:unden)?)\.?\s*\*/gi, pauseBeat)
            .replace(/\b\d+(?:[.,]\d+)?\s*(?:sec(?:onds?)?|second(?:es?|s)?|seg(?:undos?)?|Sek(?:unden)?)\b\.?/gi, shortPause)
            .replace(/\d+(?:[.,]\d+)?\s*(?:초간|초|秒钟?)\.?/g, shortPause)
            .replace(/<(?:pad|eos|bos|unk|sep|cls|mask|end_of_turn|start_of_turn|turn)>|<\|[^|>\s]{1,32}\|>/gi, '')
            .replace(/(?:\}\s*\}\s*\{\s*\\?"?(?:type|text|segments|expression|affinity)\b[^*]*|\}\s*,\s*\{\s*"(?:type|text)"\s*:[^*]*)(\*)?\s*$/i, (_, star) => star || '')
            .replace(/\*\s*\*/g, '')
            .replace(/\s{2,}/g, ' ')
            .replace(/\s+([.?!,;:])/g, '$1')
            .trim();
    }

    _sanitizeVisibleArtifactsHistory(messages) {
        if (!Array.isArray(messages)) return messages || [];

        return messages.map((msg) => {
            if (!msg || msg.role !== 'assistant') return msg;
            const next = { ...msg };
            if (typeof next.content === 'string') {
                next.content = this._sanitizeVisibleArtifacts(next.content);
            }
            if (Array.isArray(next.segments)) {
                next.segments = this._sanitizeSegmentsPlaceholders(next.segments);
            }
            return next;
        });
    }

    _parseResponse(reply) { var __oc78, __oc79, __oc80;
        if (!reply) return { text: '', segments: null, expression: '', affinity: null, incident: null };

        const likelyJson = reply.includes('{') || reply.includes('```json');
        if (!likelyJson) {
            return {
                text: this._sanitizeVisibleArtifacts(this._sanitizePlayerPlaceholders(reply)),
                segments: null,
                expression: '',
                affinity: null,
                incident: null
            };
        }

        try {
            let jsonStr = reply;

            // 코드 블록 추출
            if (jsonStr.includes('```')) {
                const match = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
                if (match) jsonStr = match[1];
            }

            // JSON 시작점 찾기
            if (!jsonStr.trim().startsWith('{') && !jsonStr.trim().startsWith('[')) {
                const objectStart = jsonStr.indexOf('{');
                const arrayStart = jsonStr.indexOf('[');
                const starts = [objectStart, arrayStart].filter(index => index >= 0);
                const start = starts.length > 0 ? Math.min(...starts) : -1;
                const end = Math.max(jsonStr.lastIndexOf('}'), jsonStr.lastIndexOf(']'));
                if (start !== -1 && end > start) {
                    jsonStr = jsonStr.substring(start, end + 1);
                }
            }

            const rawParsed = JSON.parse(jsonStr);
            const parsed = (((__oc79 = (__oc78 = window.CupidFreeTalkCore) === null || __oc78 === void 0 ? void 0 : __oc78.normalizeCupidResponsePayload) === null || __oc79 === void 0 ? void 0 : __oc79.call(__oc78, rawParsed))) || rawParsed;

            // 신규 — segments 배열 우선 처리
            if (parsed && typeof parsed === 'object' && Array.isArray(parsed.segments) && parsed.segments.length > 0) {
                const normalizedSegments = this._normalizeSegments(parsed.segments);
                const derivedText = parsed.text || this._segmentsToText(normalizedSegments);
                return {
                    text: this._sanitizeVisibleArtifacts(this._sanitizePlayerPlaceholders(derivedText)),
                    segments: this._sanitizeSegmentsPlaceholders(normalizedSegments),
                    expression: (parsed.expression || '').toLowerCase(),
                    affinity: GalleryFreeTalkCore.decisionAffinityValue(parsed),
                    intimacyReaction: GalleryFreeTalkCore.decisionIntimacyReaction(parsed),
                    incident: GalleryFreeTalkCore.normalizeGalleryIncidentPayload(parsed.incident),
                    memoryFacts: Array.isArray(parsed.memoryFacts) ? parsed.memoryFacts : []
                };
            }

            // 레거시 — text 필드 사용
            if (parsed && typeof parsed === 'object' && typeof parsed.text === 'string') {
                return {
                    text: this._sanitizeVisibleArtifacts(this._sanitizePlayerPlaceholders(parsed.text || '')),
                    segments: null,
                    expression: (parsed.expression || '').toLowerCase(),
                    affinity: GalleryFreeTalkCore.decisionAffinityValue(parsed),
                    intimacyReaction: GalleryFreeTalkCore.decisionIntimacyReaction(parsed),
                    incident: GalleryFreeTalkCore.normalizeGalleryIncidentPayload(parsed.incident),
                    memoryFacts: Array.isArray(parsed.memoryFacts) ? parsed.memoryFacts : []
                };
            }

            throw new Error('Unsupported Cupid response JSON schema');

        } catch (e) {
            (((__oc80 = window.reportCupidCaughtError) === null || __oc80 === void 0 ? void 0 : __oc80.call(window, e, {
        source: 'cupid-gallery-freetalk',
        errorType: 'ai_response_json_parse_failed',
        sessionId: 'gallery-freetalk',
        context: {
            charId: this.currentCharId || '',
            charKey: this.currentCharKey || '',
            language: this.lang || '',
            replyLength: String(reply || '').length,
            replyHash: window.hashCupidLogText ? window.hashCupidLogText(reply || '') : ''
        }
    })));
            return { text: '', segments: null, expression: '', affinity: null, incident: null };
        }
    }

    _normalizeAffinityChange(value) {
        return GalleryFreeTalkCore.normalizeAffinityChange(value);
    }

    /**
     * AI가 반환한 segments 배열을 표준 포맷으로 정규화
     * 허용 type: 'narration' | 'dialogue'
     * @private
     */
    _normalizeSegments(raw) {
        if (!Array.isArray(raw)) return null;
        const out = [];
        for (const seg of raw) {
            if (!seg || typeof seg !== 'object') continue;
            const text = this._sanitizeVisibleArtifacts(
                this._sanitizePlayerPlaceholders(typeof seg.text === 'string' ? seg.text.trim() : '')
            );
            if (!text) continue;
            let type = (typeof seg.type === 'string') ? seg.type.toLowerCase() : '';
            if (type === 'action' || type === 'narrate' || type === 'narrator' || type === 'desc' || type === 'description' || type === 'scene') {
                type = 'narration';
            } else if (type === 'speech' || type === 'line' || type === 'text' || type === 'talk') {
                type = 'dialogue';
            }
            if (type !== 'narration' && type !== 'dialogue') {
                const endsWithSpeech = /[.?!…][\s]*$/.test(text) && /[야어네지어!?~"']\s*$/.test(text);
                type = endsWithSpeech ? 'dialogue' : 'narration';
            }
            out.push({ type, text });
        }
        return out.length > 0 ? out : null;
    }

    /**
     * 제타식 단락 분리: 문장 종결 뒤에 빈 줄 삽입.
     * @private
     */
    _rewriteSpokenLexicon(text) {
        const source = String(((text !== null && text !== void 0 ? text : '')));
        if (!source.includes('씨물')) return source;
        return source.replace(/씨물로/g, '정액으로').replace(/씨물/g, '정액');
    }

    _zetaFormatText(text, paragraphBreak = true) {
        if (!text) return '';
        const separator = paragraphBreak ? '\n\n' : '\n';
        let s = this._rewriteSpokenLexicon(text).replace(/\\n/g, '\n').replace(/\r\n?/g, '\n');
        s = s.replace(/([.!?…。！？]["'”’)\]]*)[ \t]+/g, '$1' + separator);
        s = s.replace(/([.!?…。！？]["'”’)\]]*)(?=[가-힣A-Zぁ-んァ-ヶ一-龯¿¡])/g, '$1' + separator);
        s = s.replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n');
        s = paragraphBreak ? s.replace(/\n{3,}/g, '\n\n') : s.replace(/\n{2,}/g, '\n');
        return s.trim();
    }

    /**
     * segments 배열 → 레거시 호환 인라인 텍스트 (narration → *text*, dialogue → text)
     * @private
     */
    _segmentsToText(segments) {
        if (!Array.isArray(segments) || segments.length === 0) return '';
        return segments.map(s => {
            if (!s || !s.text) return '';
            const text = this._sanitizeVisibleArtifacts(this._sanitizePlayerPlaceholders(s.text));
            return s.type === 'narration' ? `*${text}*` : text;
        }).filter(Boolean).join(' ');
    }

    /**
     * assistant 메시지에서 순수 텍스트 추출 (이전 대화 렌더링용)
     * @private
     */
    _extractText(content) {
        const parsed = this._parseResponse(content);
        return parsed.text || this._sanitizeVisibleArtifacts(content);
    }

    // =========================================================================
    // UI 헬퍼 (VN 스타일 — 대사창 기반)
    // =========================================================================

    _normalizeRenderedText(value) {
        return String(value || '').replace(/\s+/g, ' ').trim();
    }

    _getExpectedRenderedMessageText(text, structuredSegments = null) {
        const resolvedText = this._sanitizePlayerPlaceholders(text || '');
        const resolvedSegments = this._sanitizeSegmentsPlaceholders(structuredSegments);
        const html = Array.isArray(resolvedSegments) && resolvedSegments.length > 0
            ? resolvedSegments.map(seg => {
                if (!seg || !seg.text) return '';
                const type = seg.type === 'narration' ? 'action' : 'text';
                const formatted = this._zetaFormatText(seg.text, type === 'action');
                const escaped = String(formatted)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
                return type === 'action'
                    ? `<span class="gft-action">${escaped}</span>`
                    : `<span class="gft-text">${escaped}</span>`;
            }).join(' ')
            : this._formatAction(resolvedText);
        const preview = document.createElement('div');
        preview.innerHTML = html;
        return this._normalizeRenderedText(preview.textContent || '');
    }

    _getChatRenderReceipt(text, structuredSegments = null) { var __oc81;
        const expectedContent = this._getExpectedRenderedMessageText(text, structuredSegments);
        const renderedContent = this._normalizeRenderedText(
            (((__oc81 = document.getElementById('message')) === null || __oc81 === void 0 ? void 0 : __oc81.textContent)) || ''
        );
        return {
            expectedContent,
            renderedContent,
            status: !renderedContent
                ? 'failed'
                : (expectedContent === renderedContent ? 'rendered' : 'mismatch'),
            renderedAt: Date.now()
        };
    }

    _beginStreamingText(requestContext = null) {
        if (requestContext && !this._isRequestContextCurrent(requestContext)) return false;
        this._typingGeneration += 1;
        this._activeTypingOwner = null;
        this._streamingPreviewActive = true;
        this.isTyping = true;
        this.skipTyping = false;
        const msgEl = document.getElementById('message');
        if (msgEl) {
            msgEl.innerHTML = '';
            delete msgEl._streamHtml;
        }
        return Boolean(msgEl);
    }

    _renderStreamingText(text, structuredSegments = null, requestContext = null) {
        if (requestContext && !this._isRequestContextCurrent(requestContext)) {
            this._finishStreamingText();
            return false;
        }
        if (!this._streamingPreviewActive && !this._beginStreamingText(requestContext)) return false;
        const msgEl = document.getElementById('message');
        if (!msgEl) return false;
        const resolvedText = this._sanitizePlayerPlaceholders(text || '');
        const resolvedSegments = this._sanitizeSegmentsPlaceholders(structuredSegments);
        const html = Array.isArray(resolvedSegments) && resolvedSegments.length > 0
            ? resolvedSegments.map(segment => {
                if (!((segment === null || segment === void 0 ? void 0 : segment.text))) return '';
                const isAction = segment.type === 'narration';
                const formatted = this._zetaFormatText(segment.text, isAction);
                const escaped = String(formatted)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
                return `<span class="${isAction ? 'gft-action' : 'gft-text'}">${escaped}</span>`;
            }).filter(Boolean).join(' ')
            : this._formatAction(resolvedText);
        const pinned = (msgEl.scrollHeight - msgEl.scrollTop - msgEl.clientHeight) < 160;
        paintGrowingHtml(msgEl, html);
        if (pinned) {
            const now = Date.now();
            if (now - (this._streamScrollAt || 0) >= 48) {
                this._streamScrollAt = now;
                msgEl.scrollTop = msgEl.scrollHeight;
            }
        }
        return true;
    }

    _resetStreamingText() {
        const msgEl = document.getElementById('message');
        if (msgEl) {
            msgEl.innerHTML = '';
            delete msgEl._streamHtml;
        }
        this.skipTyping = false;
    }

    _finishStreamingText() {
        this._streamingPreviewActive = false;
        this.isTyping = false;
        this.skipTyping = false;
    }

    /**
     * 대사창에 텍스트 타이핑 효과 (게임 DialogueSystem.typeText와 동일)
     * 대사창 클릭 시 스킵 가능.
     * 지문(*text*)은 처음부터 포맷 적용된 상태로 타이핑.
     *
     * @param {string} text - 표시할 텍스트
     * @param {Array|null} structuredSegments - 구조화된 narration/dialogue 배열
     * @param {Object|null} requestContext - 현재 오버레이/캐릭터 요청 소유권
     * @returns {Promise} 타이핑 완료 시 resolve
     */
    _typeText(text, structuredSegments = null, requestContext = null) {
        const msgEl = document.getElementById('message');
        if (!msgEl) return Promise.resolve();

        text = this._sanitizePlayerPlaceholders(text || '');
        structuredSegments = this._sanitizeSegmentsPlaceholders(structuredSegments);

        const typingOwner = { generation: ++this._typingGeneration };
        this._activeTypingOwner = typingOwner;
        const ownsTyping = () => this._activeTypingOwner === typingOwner;
        const finishOwnedTyping = () => {
            if (!ownsTyping()) return false;
            this.isTyping = false;
            this.skipTyping = false;
            this._activeTypingOwner = null;
            return true;
        };

        this.isTyping = true;
        this.skipTyping = false;
        msgEl.innerHTML = '';

        // structuredSegments가 있으면 별표 파싱 건너뛰고 type별 직접 매핑
        // AI의 narration/dialogue → 갤러리 내부 action/text 매핑
        // 제타식 줄바꿈 적용 (마침표 단위)
        const segments = Array.isArray(structuredSegments) && structuredSegments.length > 0
            ? structuredSegments.map(s => ({
                type: s.type === 'narration' ? 'action' : 'text',
                content: this._zetaFormatText(s.text || '', s.type === 'narration') + ' '
            })).filter(s => s.content.trim())
            : this._parseSegments(text).map(s => ({ ...s, content: this._zetaFormatText(s.content, s.type === 'action') + ' ' }));
        const speed = 50; // ms per character (게임과 동일)

        // 각 세그먼트별 DOM 요소를 미리 생성 (지문은 처음부터 포맷 적용)
        const elements = segments.map(seg => {
            const el = document.createElement('span');
            if (seg.type === 'action') el.className = 'gft-action';
            else el.className = 'gft-text';
            msgEl.appendChild(el);
            return el;
        });

        const totalLength = segments.reduce((sum, s) => sum + s.content.length, 0);

        return new Promise((resolve) => {
            let shown = 0;
            let carry = 0;
            let revealAt = null;

            const paintUnits = (count) => {
                let remaining = count;
                for (let i = 0; i < segments.length; i++) {
                    const segLen = segments[i].content.length;
                    if (remaining >= segLen) {
                        elements[i].textContent = segments[i].content;
                        remaining -= segLen;
                    } else {
                        elements[i].textContent = segments[i].content.substring(0, remaining);
                        for (let j = i + 1; j < segments.length; j++) elements[j].textContent = '';
                        remaining = 0;
                        break;
                    }
                }
            };

            const typeFrame = (timestamp) => {
                if (!ownsTyping()) {
                    resolve();
                    return;
                }
                if (requestContext && !this._isRequestContextCurrent(requestContext)) {
                    finishOwnedTyping();
                    resolve();
                    return;
                }

                if (this.skipTyping) {
                    segments.forEach((seg, i) => { elements[i].textContent = seg.content; });
                    finishOwnedTyping();
                    resolve();
                    return;
                }

                if (revealAt === null) {
                    revealAt = timestamp;
                    requestAnimationFrame(typeFrame);
                    return;
                }

                const elapsed = Math.max(0, timestamp - revealAt);
                revealAt = timestamp;
                const advanced = advanceSteadyReveal(shown, totalLength, elapsed, carry, speed, 1, 0);
                carry = advanced.carry;
                if (advanced.shown !== shown) {
                    shown = advanced.shown;
                    paintUnits(shown);
                }

                if (shown < totalLength) {
                    requestAnimationFrame(typeFrame);
                } else {
                    finishOwnedTyping();
                    resolve();
                }
            };

            requestAnimationFrame(typeFrame);
        });
    }

    /**
     * 텍스트를 세그먼트로 파싱: 일반 텍스트 / *지문*
     * @private
     * @returns {Array<{type: 'text'|'action', content: string}>}
     */
    _parseSegments(text) {
        const segments = [];
        // **지문** (이중 별표) 또는 *지문* (단일 별표) 모두 지문으로 인식
        const regex = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
        let lastIndex = 0;
        let match;

        while ((match = regex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                segments.push({ type: 'text', content: text.substring(lastIndex, match.index) });
            }
            // match[1]은 **...**에서 캡처, match[2]는 *...*에서 캡처
            segments.push({ type: 'action', content: match[1] || match[2] });
            lastIndex = regex.lastIndex;
        }

        if (lastIndex < text.length) {
            segments.push({ type: 'text', content: text.substring(lastIndex) });
        }

        return segments;
    }

    /**
     * *지문*을 별도 블록으로 파싱 (이전 대화 복원 등 일괄 렌더링용)
     * @private
     */
    _formatAction(text) {
        const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return this._parseSegments(text).map(seg => {
            const formatted = this._zetaFormatText(seg.content, seg.type === 'action');
            const escaped = escape(formatted);
            return seg.type === 'action'
                ? `<span class="gft-action">${escaped}</span>`
                : `<span class="gft-text">${escaped}</span>`;
        }).join(' ');
    }

    _isCasualOutfitPath(rawPath) { var __ocGD;
        if ((__ocGD = window.GalleryData) === null || __ocGD === void 0 ? void 0 : __ocGD.isCasualOutfitAsset) {
            return Boolean(window.GalleryData.isCasualOutfitAsset(rawPath));
        }
        let text = String(rawPath || '').trim();
        if (!text) return false;
        if (text.includes('/api/media?')) {
            const match = text.match(/[?&]asset=([^&#]+)/i);
            if (!match) return false;
            try {
                text = decodeURIComponent(match[1].replace(/\+/g, ' '));
            } catch (_) {
                text = match[1];
            }
        }
        const clean = text.split('?')[0].split('#')[0].replace(/\\/g, '/').replace(/^\/+/, '');
        return /^assets\/characters\/(?:seoyeon|seyoun|yuna|dain|nurse)\/outfits\/(?:date|home)\/expressions\/[a-z0-9_]+\/\d{2}\/sprite\.(?:png|webp)$/i.test(clean)
            || /(?:^|\/)(?:seoyeon|seyoun|yuna|dain|nurse)_(?:date|home)_[^/?]+\.(?:png|webp)$/i.test(clean);
    }

    _hydratePendingCharacterImage() {
        const img = document.getElementById('gft-char-img');
        const path = ((img === null || img === void 0 ? void 0 : img.getAttribute('data-cupid-pending')));
        if (!path) return;
        if (this._isCasualOutfitPath(path)) {
            this._sessionOutfitPortrait = path;
            if (img.dataset) img.dataset.cupidAvatarAsset = path;
        }
        img.removeAttribute('data-cupid-pending');
        this._updateExpression('normal');
    }

    _isAdultVerified() {
        return Boolean(window.archerlabAccount && window.archerlabAccount.adultVerified === true);
    }

    _getAllowedExpressions(charId) {
        const list = this.CHAR_EXPRESSIONS[charId] || [];
        if (this._isAdultVerified() && charId !== 'haeun') return list;
        const excluded = new Set(GalleryFreeTalkCore.CUPID_15PLUS_EXCLUDED_EXPRESSIONS || []);
        return list.filter(expr => {
            const code = String(expr || '').toLowerCase();
            return !excluded.has(code) && !/^undressed(?:_|$)/i.test(code);
        });
    }

    _updateExpression(expression, charId = this.currentCharId, turn = this._activeChatTurnId || '') { var __oc82, __oc83, __oc84, __oc85, __oc86, __oc87, __oc88, __oc89, __oc90, __oc91, __oc92, __oc93;
        if (!charId) return;
        const validExprs = this._getAllowedExpressions(charId);
        const resolvedExpression = GalleryFreeTalkCore.normalizeAvailableExpression(
            expression,
            validExprs,
            { allowExcluded15Plus: this._isAdultVerified() && charId !== 'haeun' }
        );
        if (!validExprs.includes(resolvedExpression)) return;

        const img = document.getElementById('gft-char-img');
        if (!img) return;
        const defaultPath = `assets/images/characters/${charId}_${resolvedExpression}.png`;
        const activeCasual = (((__oc82 = window.getCupidChatAvatarAsset) === null || __oc82 === void 0 ? void 0 : __oc82.call(window, img))) || (((__oc83 = img === null || img === void 0 ? void 0 : img.dataset) === null || __oc83 === void 0 ? void 0 : __oc83.cupidAvatarAsset)) || (((__oc84 = img === null || img === void 0 ? void 0 : img.dataset) === null || __oc84 === void 0 ? void 0 : __oc84.cupidPending)) || this._sessionOutfitPortrait || '';
        const casualMatch = this._isCasualOutfitPath(activeCasual);
        if (casualMatch) this._sessionOutfitPortrait = activeCasual;
        const resolvedOutfitPath = casualMatch
            ? ((((__oc86 = (__oc85 = window.GalleryData) === null || __oc85 === void 0 ? void 0 : __oc85.resolveOutfitExpression) === null || __oc86 === void 0 ? void 0 : __oc86.call(__oc85, { character: activeCasual }, defaultPath))) || defaultPath)
            : '';
        const isCasualOutfit = this._isCasualOutfitPath(resolvedOutfitPath);
        const path = isCasualOutfit
            ? resolvedOutfitPath
            : (typeof window.pickCharacterExpressionVariant === 'function'
                ? window.pickCharacterExpressionVariant(charId, resolvedExpression, defaultPath, Math.random, { scope: `gallery:${this.lang}`, turn, reuse: !turn })
                : defaultPath);
        const renderedExpression = (isCasualOutfit && window.GalleryData && typeof window.GalleryData.extractExpressionFromPath === 'function')
            ? (window.GalleryData.extractExpressionFromPath(path) || resolvedExpression)
            : resolvedExpression;
        ((window.CupidExpressionState || (window.CupidExpressionState = {})))[charId] = renderedExpression;
        const variantMatch = path.match(/\/([a-z0-9]+)_([a-z0-9_]+)\.(?:png|webp)$/i);
        const unlockExpr = (variantMatch && variantMatch[1] === charId) ? variantMatch[2] : renderedExpression;
        const avatarAsset = (((__oc87 = window.getCupidChatAvatarAssetFromPath) === null || __oc87 === void 0 ? void 0 : __oc87.call(window, path)))
            || (((__oc88 = window.getCupidChatAvatarAsset) === null || __oc88 === void 0 ? void 0 : __oc88.call(window, { dataset: { cupidAvatarAsset: path } })))
            || '';
        const expressionVariant = (((__oc89 = window.normalizeCupidExpressionVariant) === null || __oc89 === void 0 ? void 0 : __oc89.call(window, (__oc90 = window.getCupidExpressionVariantId) === null || __oc90 === void 0 ? void 0 : __oc90.call(window, path || avatarAsset, renderedExpression)))) || '';
        this._lastExpressionSelection = {
            owner: charId,
            expression: renderedExpression,
            path: path || '',
            avatarAsset,
            expressionVariant
        };
        if (img.dataset) img.dataset.cupidAvatarAsset = path;
        // Encrypted CUPIDENC1 sprites must go through /api/media — raw static URLs blank the img.
        if ((((__oc91 = window.CupidMedia) === null || __oc91 === void 0 ? void 0 : __oc91.loadImageWithMediaFallback))) {
            (((__oc93 = (__oc92 = window.CupidMedia).unlockExpression) === null || __oc93 === void 0 ? void 0 : __oc93.call(__oc92, charId, unlockExpr)));
            window.CupidMedia.loadImageWithMediaFallback(img, path, null, null, { preservePrevious: true });
            return this._lastExpressionSelection;
        }
        img.src = `${path}?v=${window.ASSET_VERSION || ''}`;
        return this._lastExpressionSelection;
    }

    _applyAffinityChange(change, charId = this.currentCharId, latestUserText = '', reaction = '') { var __oc94, __oc95, __oc96, __oc97, __oc98;
        if (!charId || !(((__oc94 = this.progress) === null || __oc94 === void 0 ? void 0 : __oc94.changeCurrentAffinity))) return null;
        if (!Number.isInteger(change)) return null;

        const currentAffinity = (((__oc95 = this.progress) === null || __oc95 === void 0 ? void 0 : __oc95.getCurrentAffinity))
            ? this.progress.getCurrentAffinity(charId)
            : ((((__oc97 = (__oc96 = this.progress) === null || __oc96 === void 0 ? void 0 : __oc96.getAffinity) === null || __oc97 === void 0 ? void 0 : __oc97.call(__oc96, charId))) || 0);
        // 감점 면제 후처리 제거(2026-12-03): 모델 판정 점수 그대로 적용
        const requestedChange = GalleryFreeTalkCore.normalizeAffinityChange(change);
        const result = this.progress.changeCurrentAffinity(
            charId,
            requestedChange
        );
        this._updateAffinityDisplay(((result === null || result === void 0 ? void 0 : result.value)), charId);

        const effectChange = (((__oc98 = result === null || result === void 0 ? void 0 : result.requestedChange) !== null && __oc98 !== void 0 ? __oc98 : requestedChange));
        if (effectChange) {
            this._showAffinityChange(effectChange);
        }
        return result;
    }

    _formatAffinityValue(value) {
        const score = Math.max(-100, Math.min(100, Math.round(Number(value) || 0)));
        return score > 0 ? `+${score}` : String(score);
    }

    _getAffinityTone(value) {
        const score = Number(value) || 0;
        if (score > 0) return 'positive';
        if (score < 0) return 'negative';
        return 'neutral';
    }

    _getAffinityIcon(value) {
        const score = Number(value) || 0;
        if (score > 0) return '💕';
        if (score < 0) return '💔';
        return '🤍';
    }

    _updateAffinityDisplay(value, charId = this.currentCharId) { var __oc99;
        if (charId !== this.currentCharId) return;

        const display = (((__oc99 = this.overlayEl) === null || __oc99 === void 0 ? void 0 : __oc99.querySelector('#gft-affinity-display')));
        if (!display) return;

        const score = Math.max(-100, Math.min(100, Math.round(Number(value) || 0)));
        const formatted = this._formatAffinityValue(score);
        const affinityLabel = this._L(
            '현재 호감도',
            'Current affinity',
            'Afinidad actual',
            '現在の好感度',
            'Affinité actuelle',
            'Aktuelle Zuneigung',
            'Afinidade atual',
            '当前好感度',
            '目前好感度'
        );

        display.classList.remove('positive', 'negative', 'neutral');
        display.classList.add(this._getAffinityTone(score));
        display.setAttribute('aria-label', `${affinityLabel}: ${formatted}`);

        const icon = display.querySelector('.gft-affinity-icon');
        const valueEl = display.querySelector('.gft-affinity-value');
        if (icon) icon.textContent = this._getAffinityIcon(score);
        if (valueEl) valueEl.textContent = formatted;
    }

    _showAffinityChange(amount) { var __oc100;
        if (!amount) return;

        const sfxPath = amount > 0
            ? 'assets/audio/sfx/affinity_up.mp3'
            : 'assets/audio/sfx/affinity_down.mp3';
        if ((((__oc100 = window.soundManager) === null || __oc100 === void 0 ? void 0 : __oc100.playSfx))) {
            Promise.resolve(window.soundManager.playSfx(sfxPath)).catch(() => {});
        }

        const popup = document.createElement('div');
        popup.className = `affinity-popup ${amount > 0 ? 'positive' : 'negative'}`;

        const emoji = document.createElement('span');
        emoji.className = 'emoji';
        emoji.textContent = amount > 0 ? '💕' : '💔';

        const value = document.createElement('span');
        value.className = 'value';
        value.textContent = amount > 0 ? `+${amount}` : String(amount);

        popup.appendChild(emoji);
        popup.appendChild(value);
        document.body.appendChild(popup);
        window.setTimeout(() => popup.remove(), 4000);
    }

    _incrementFreeTalkCount(charId = this.currentCharId) { var __oc101;
        if (!charId || !this.progress) return;
        try {
            this.progress.refresh();
            const charData = (((__oc101 = this.progress.data.characters) === null || __oc101 === void 0 ? void 0 : __oc101[charId]));
            if (charData) {
                charData.freeTalkCount = (charData.freeTalkCount || 0) + 1;
                this.progress.save();
            }
        } catch (e) {
            // 무시
        }
    }

    _prepareGalleryIncidentRuntime(charId = this.currentCharId) { var __oc102;
        const state = (((__oc102 = this.progress) === null || __oc102 === void 0 ? void 0 : __oc102.getGalleryIncidentState))
            ? this.progress.getGalleryIncidentState(charId)
            : GalleryFreeTalkCore.normalizeGalleryIncidentState();
        const plan = GalleryFreeTalkCore.planGalleryIncident(
            state,
            Math.random(),
            Math.random()
        );
        return { state, plan };
    }

    _commitGalleryIncidentTurn({
        charId = this.currentCharId,
        runtime = null,
        payload = null,
        visibleText = '',
        latestUserText = '',
        turnAffinity = 0,
        decisionEvaluated = false
    } = {}) { var __oc103, __oc104, __oc105;
        let state = GalleryFreeTalkCore.normalizeGalleryIncidentState(
            ((runtime === null || runtime === void 0 ? void 0 : runtime.state)) || (((__oc104 = (__oc103 = this.progress) === null || __oc103 === void 0 ? void 0 : __oc103.getGalleryIncidentState) === null || __oc104 === void 0 ? void 0 : __oc104.call(__oc103, charId)))
        );
        const plan = ((runtime === null || runtime === void 0 ? void 0 : runtime.plan)) || null;
        const incidentPayload = GalleryFreeTalkCore.normalizeGalleryIncidentPayload(payload);
        state.completedTurns += 1;

        let affinityChange = this._normalizeAffinityChange(turnAffinity);
        let startedCategory = '';
        let startedSeverity = '';
        const plannedCategory = GalleryFreeTalkCore.normalizeGalleryIncidentCategory(((plan === null || plan === void 0 ? void 0 : plan.category)));
        const startsPlannedIncident = Boolean(
            plannedCategory
            && ((incidentPayload === null || incidentPayload === void 0 ? void 0 : incidentPayload.status)) === 'started'
            && incidentPayload.summary
            && (plannedCategory !== 'crisis' || incidentPayload.severity)
        );

        if (startsPlannedIncident && !state.activeIncident) {
            const category = plannedCategory;
            const severity = category === 'crisis'
                ? GalleryFreeTalkCore.normalizeGalleryCrisisSeverity(((incidentPayload === null || incidentPayload === void 0 ? void 0 : incidentPayload.severity)))
                : '';
            const summary = ((incidentPayload === null || incidentPayload === void 0 ? void 0 : incidentPayload.summary))
                || GalleryFreeTalkCore.truncateLatestUserText(visibleText, 240)
                || `${category} incident`;
            affinityChange = GalleryFreeTalkCore.normalizeGalleryIncidentImpact(
                category,
                ((incidentPayload === null || incidentPayload === void 0 ? void 0 : incidentPayload.impact)),
                {
                    severity
                }
            );
            state.activeIncident = {
                category,
                severity,
                summary,
                startedAtTurn: state.completedTurns,
                turns: 1
            };
            state.quietTurns = 0;
            startedCategory = category;
            startedSeverity = severity;
            if (category === 'crisis') {
                state.lastCrisisTurn = state.completedTurns;
                state.negativeSignals = [];
            }
        } else if (state.activeIncident) {
            state.activeIncident.turns += 1;
            if (((incidentPayload === null || incidentPayload === void 0 ? void 0 : incidentPayload.summary))) state.activeIncident.summary = incidentPayload.summary;
            if (((incidentPayload === null || incidentPayload === void 0 ? void 0 : incidentPayload.status)) === 'resolved') {
                state.recentIncidents.push({
                    category: state.activeIncident.category,
                    severity: state.activeIncident.severity || '',
                    summary: state.activeIncident.summary,
                    endedAtTurn: state.completedTurns
                });
                state.recentIncidents = state.recentIncidents.slice(
                    -GalleryFreeTalkCore.GALLERY_INCIDENT_POLICY.recentIncidentLimit
                );
                state.activeIncident = null;
                state.quietTurns = 0;
            }
        } else {
            state.quietTurns += 1;
        }

        if (!startedCategory) {
            state = GalleryFreeTalkCore.updateGalleryIncidentEvidence(
                state,
                affinityChange,
                latestUserText
            );
        }
        const savedState = (((__oc105 = this.progress) === null || __oc105 === void 0 ? void 0 : __oc105.setGalleryIncidentState))
            ? this.progress.setGalleryIncidentState(charId, state)
            : GalleryFreeTalkCore.normalizeGalleryIncidentState(state);

        return {
            affinityChange: decisionEvaluated ? turnAffinity : affinityChange,
            startedCategory,
            startedSeverity,
            activeIncident: savedState.activeIncident,
            completedTurns: savedState.completedTurns,
            quietTurns: savedState.quietTurns
        };
    }

    // =========================================================================
    // 이미지 업로드 (게임 UIManager.handleImageUpload와 동일)
    // =========================================================================

    /**
     * 이미지 파일을 리사이즈 → Base64 JPEG로 변환 → 미리보기 표시
     * @param {File} file
     * @private
     */
    _setImageUploadState(isUploading, previewSrc = null) {
        const root = this.overlayEl || document;
        const previewContainer = root.querySelector('#image-preview-container');
        const previewImg = root.querySelector('#image-preview');
        const uploadBtn = root.querySelector('#upload-image-btn');
        const removeBtn = root.querySelector('#remove-image-btn');
        const label = {
            ko: '\uc5c5\ub85c\ub4dc \uc911',
            en: 'Uploading',
            es: 'Subiendo',
            ja: '\u30a2\u30c3\u30d7\u30ed\u30fc\u30c9\u4e2d',
            fr: 'Téléversement en cours',
            de: 'Wird hochgeladen',
            pt: 'Enviando',
            zh: '上传中'
        ,
            'zh-tw': '上傳中'
        }[(/^zh-(?:tw|hk|mo|hant)\b/.test(String(this.lang || '').toLowerCase().replace(/_/g, '-')) ? 'zh-tw' : String(this.lang || '').toLowerCase().split('-')[0])] || 'Uploading';

        if (previewSrc && previewImg) {
            previewImg.src = previewSrc;
        }

        if (previewContainer) {
            if (previewSrc || isUploading || this.stagedImage) {
                previewContainer.style.display = 'inline-flex';
            }
            previewContainer.classList.toggle('is-uploading', isUploading);
            previewContainer.setAttribute('data-upload-label', label);
        }

        if (uploadBtn) {
            uploadBtn.classList.toggle('is-uploading', isUploading);
            uploadBtn.setAttribute('aria-busy', isUploading ? 'true' : 'false');
            uploadBtn.disabled = isUploading;
        }

        if (removeBtn) {
            removeBtn.disabled = isUploading;
        }
    }

    _handleImageUpload(file) {
        if (!file.type.startsWith('image/')) {
            alert(this._L(
                '이미지 파일만 올릴 수 있습니다.',
                'Only image files can be uploaded.',
                'Solo se pueden subir archivos de imagen.',
                '画像ファイルのみアップロードできます。',
                'Seuls les fichiers image peuvent être ajoutés.',
                'Nur Bilddateien können hochgeladen werden.',
                'Somente arquivos de imagem podem ser enviados.',
                '只能上传图片文件。',
                '只能上傳圖片檔案。'
            ));
            return;
        }
        if (file.size > 50 * 1024 * 1024) {
            alert(this._L(
                '이미지가 50MB를 넘습니다.',
                'The image exceeds the 50 MB limit.',
                'La imagen supera el límite de 50 MB.',
                '画像サイズが50MBを超えています。',
                "L’image dépasse la limite de 50 Mo.",
                'Das Bild überschreitet das Limit von 50 MB.',
                'A imagem excede o limite de 50 MB.',
                '图片大小超过了50MB。',
                '圖片大小超過 50MB 上限。'
            ));
            return;
        }

        const uploadVersion = ++this._imageUploadVersion;
        // 읽기·디코딩 실패 안내, 먼저 첨부한 이미지는 유지
        const handleOpenError = () => {
            if (this._imageUploadVersion !== uploadVersion) return;
            this._setImageUploadState(false);
            alert(this._L(
                '이 이미지를 열 수 없습니다.',
                'This image could not be opened.',
                'No se pudo abrir esta imagen.',
                'この画像を開けませんでした。',
                'Impossible d’ouvrir cette image.',
                'Dieses Bild konnte nicht geöffnet werden.',
                'Não foi possível abrir esta imagem.',
                '无法打开这张图片。',
                '無法開啟這張圖片。'
            ));
        };
        const reader = new FileReader();
        reader.onerror = handleOpenError;
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = handleOpenError;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let w = img.width, h = img.height;
                const maxSize = 1024;
                if (w > h) {
                    if (w > maxSize) { h *= maxSize / w; w = maxSize; }
                } else {
                    if (h > maxSize) { w *= maxSize / h; h = maxSize; }
                }
                canvas.width = w;
                canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                const base64 = canvas.toDataURL('image/jpeg', 0.8);
                this.stagedImage = base64;

                // 미리보기 표시
                this._setImageUploadState(true, base64);
                if (typeof window.uploadImageToR2 !== 'function') {
                    this._setImageUploadState(false);
                }

                // 백그라운드로 R2 업로드 후 stagedImage를 URL로 교체 (토큰 절감)
                if (typeof window.uploadImageToR2 === 'function') {
                    window.uploadImageToR2(base64, 'chat').then(url => {
                        if (this._imageUploadVersion !== uploadVersion) return;
                        this._setImageUploadState(false);
                        if (url) {
                            this.stagedImage = url;
                            if (this._imageUploadVersion === uploadVersion) {
                                this._setImageUploadState(false);
                            }
                            console.debug('[GalleryFreeTalk] R2 업로드 완료:', url);
                        }
                    }).catch(err => { var __oc106;
                        if (this._imageUploadVersion === uploadVersion) {
                            this._setImageUploadState(false);
                        }
                        console.warn('[GalleryFreeTalk] R2 업로드 실패, base64 폴백:', err.message);
                        (((__oc106 = window.reportCupidCaughtError) === null || __oc106 === void 0 ? void 0 : __oc106.call(window, err, {
        source: 'cupid-gallery-freetalk',
        errorType: 'image_upload_fallback',
        context: {
            uploadContext: 'gallery-freetalk',
            charId: this.currentCharId || '',
            charKey: this.currentCharKey || ''
        }
    })));
                    });
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    /**
     * 스테이징된 이미지 제거
     * @private
     */
    _removeStagedImage() {
        this.stagedImage = null;
        this._imageUploadVersion++;
        this._setImageUploadState(false);
        const root = this.overlayEl || document;
        const previewContainer = root.querySelector('#image-preview-container');
        const previewImg = root.querySelector('#image-preview');
        if (previewContainer) {
            previewContainer.style.display = 'none';
            previewContainer.classList.remove('is-uploading');
            previewContainer.removeAttribute('data-upload-label');
        }
        if (previewImg) previewImg.src = '';
    }

    /**
     * 채팅 가이드 팁 HTML (게임 #chat-guide 동일)
     * @private
     */
    _getTip() {
        return this._L(
            '<i>*웃으며* 자기야~</i>처럼 말투나 상황을 적어도 돼요.',
            '<b>Tip:</b> Describe the tone in asterisks, e.g., <i>*smiling* Hey...</i>',
            '<b>Tip:</b> Describe el tono con asteriscos, ej: <i>*sonriendo* Hola...</i>',
            '<b>ヒント：</b>「<i>*笑顔で* ねえ</i>」のように、雰囲気や状況も添えてみてね。',
            '<b>Astuce :</b> Décrivez le ton entre astérisques, par ex. : <i>*en souriant* Salut…</i>',
            '<b>Tipp:</b> Beschreibe den Ton zwischen Sternchen, z. B. <i>*lächelnd* Hey ...</i>',
            '<b>Dica:</b> Descreva o tom com asteriscos, ex: <i>*sorrindo* Oi...</i>',
            '<b>小提示：</b>可以像<i>*笑着* 喂~</i>这样，把语气或情境也写出来。',
            '<b>小提示：</b>可以像<i>*笑著* 喂~</i>這樣，把語氣或情境也寫出來。'
        );
    }

    // =========================================================================
    // 시스템 프롬프트 빌더
    // =========================================================================

    /**
     * 연인 모드 시스템 프롬프트 생성
     * @private
     */
    _buildCachedSystemPrompt(charId) {
        return keepGalleryFreeTalkRuntimeBoundary(
            normalizeGalleryPromptBlockForCache(this._buildSystemPrompt(charId))
        );
    }

    _getGalleryRelationshipState(affinity) {
        const score = Math.max(-100, Math.min(100, Number(affinity) || 0));
        if (score < 0) {
            return {
                ko: '연인 관계와 함께한 기억은 남아 있지만 지금 감정은 아래의 현재 반감을 따른다',
                en: 'the established relationship and shared memories remain; present feelings follow the current aversion state below'
            };
        }
        if (score >= 90) {
            return {
                ko: '깊이 맺어진 연인: 함께 쌓은 신뢰가 깊다. 지금의 욕구·컨디션·서운함과 접촉 의사는 이번 장면에서 따로 판단한다',
                en: 'deeply bonded lovers: strong shared trust; present desire, energy, hurt, and willingness for contact follow this scene independently'
            };
        }
        if (score >= 70) {
            return {
                ko: '가까운 연인: 서로를 잘 알고 신뢰한다. 지금의 욕구·컨디션·서운함과 접촉 의사는 이번 장면에서 따로 판단한다',
                en: 'close lovers: familiar with each other and trusting; present desire, energy, hurt, and willingness for contact follow this scene independently'
            };
        }
        if (score >= 40) {
            return {
                ko: '편안한 연인: 함께 쌓은 일상과 익숙함이 있고 캐릭터다운 장난·배려·애정을 보인다',
                en: 'comfortable lovers: shared routines and familiarity shape character-specific teasing, care, and affection'
            };
        }
        if (score >= 10) {
            return {
                ko: '조심스러운 연인: 약간의 긴장이나 경계가 있지만 익숙함과 애정이 아직 분명하다',
                en: 'cautious lovers: some tension or reserve, while familiarity and affection remain clear'
            };
        }
        return {
            ko: '흔들리는 연인: 애정과 갈등이 팽팽하며 서로를 잘 알기에 반응도 더 복잡하다',
            en: 'conflicted lovers: affection and tension are balanced, made more complex by how well they know each other'
        };
    }

    _buildSystemPrompt(charId) { var __oc107, __oc108, __oc109, __oc110, __oc111, __oc112, __oc113;
        const isEn = this.lang !== 'ko';

        // 강제 언어 룰 — 모든 비-한국어 페이지에 적용
        // 사용자가 어떤 언어로 입력하든, 이전 대화가 어떤 언어든, 무조건 페이지 언어로 답해야 함
        let langPrefix = '';
        if (this.lang === 'en') {
            langPrefix = `**[Response Language Rule]**: Reply only in natural English, regardless of input or history language.\n\n`;
        } else if (this.lang === 'es') {
            langPrefix = `**[Response Language Rule]**: Reply only in natural Latin American Spanish, regardless of input or history language.\n\n`;
        } else if (this.lang === 'ja') {
            langPrefix = `**[Response Language Rule]**: Reply only in natural Japanese, regardless of input or history language.\n\n`;
        } else if (this.lang === 'fr') {
            langPrefix = `**[Response Language Rule]**: Reply only in natural conversational French, regardless of input or history language.\n\n`;
        } else if (this.lang === 'de') {
            langPrefix = `**[Response Language Rule]**: Reply only in natural German; use du unless the scene establishes formal distance, regardless of input or history language.\n\n`;
        } else if (this.lang === 'pt') {
            langPrefix = `**[Response Language Rule]**: Reply only in accented Brazilian Portuguese; use você unless quoting, regardless of input or history language.\n\n`;
        } else if (this.lang === 'zh') {
            langPrefix = `**[Response Language Rule]**: Reply only in natural, conversational Simplified Chinese (简体中文), regardless of input or history language. Never use Traditional Chinese characters.\n\n`;
        } else if (this.lang === 'zh-tw') {
            langPrefix = `**[Response Language Rule]**: Reply only in natural, conversational Traditional Chinese (繁體中文, Taiwan usage), regardless of input or history language. Never use Simplified Chinese characters.\n\n`;
        }

        const charName = (((__oc107 = this.CHAR_NAMES[charId]) === null || __oc107 === void 0 ? void 0 : __oc107[this.lang])) || charId;
        const location = (((__oc108 = this.CHAR_LOCATIONS[charId]) === null || __oc108 === void 0 ? void 0 : __oc108[this.lang])) || '';
        const personality = (((__oc109 = this.CHAR_PERSONALITIES[charId]) === null || __oc109 === void 0 ? void 0 : __oc109[this.lang])) || '';
        const datingPrompt = (((__oc110 = this.CHAR_DATING_PROMPTS[charId]) === null || __oc110 === void 0 ? void 0 : __oc110[this.lang])) || '';
        const adultAllowed = this._isAdultVerified() && charId !== 'haeun';
        const adultIntimacyProfile = adultAllowed ? getGalleryCharacterAdultIntimacy(charId, this.lang) : '';
        // 이름이 비어 있을 때 애칭을 이름처럼 주입하지 않는다.
        const playerName = String(this.progress.getPlayerName() || '').trim();

        const validExprs = this._getAllowedExpressions(charId);

        const languageQualityGuard = this._getLanguageQualityGuard();
        const nativeStylePolishGuard = this._getNativeStylePolishGuard(charId);
        const nativeAntiTranslationGuard = window.getCupidNativeAntiTranslationGuard(this.lang);
        const koreanBanmalRule = window.buildCupidKoreanBanmalRule(this.lang, charId);
        const characterOutfitGuard = charId === 'dain'
            ? (isEn
                ? `\n**[Dain Outfit Continuity]** Post-graduation Dain wears sporty streetwear with a black arm sleeve, never a school uniform. Student memories use her ETAURS #19 volleyball jersey—not blazer, tie, school skirt, or uniform hems/sleeves.`
                : `\n**[다인 의상 연속성]** 졸업 후 다인은 스포티한 일상복에 검정 암슬리브를 착용합니다. 학생 시절을 회상할 때는 ETAURS #19 배구 유니폼 차림입니다. 제복이나 블레이저, 넥타이, 플리츠 스커트, 셔츠 소매는 묘사하지 마세요.`)
            : '';
        const characterCanonGuard = window.getCupidCharacterCanonGuard
            ? window.getCupidCharacterCanonGuard(this.lang, charId, charName)
            : '';
        const sharedCastKnowledge = window.getCupidSharedCastKnowledge
            ? window.getCupidSharedCastKnowledge(this.lang, charId)
            : '';

        const compactGalleryGuidance = (isEn ? [
            datingPrompt && `Relationship: ${datingPrompt}`,
            location && `Location baseline: ${location}`
        ] : [
            datingPrompt && `연인 관계: ${datingPrompt}`,
            location && `기본 장소: ${location}`
        ]).filter(Boolean).join("\n");
        const compactGalleryExpressions = validExprs.join(', ') || 'normal';
        const currentAffinity = (((__oc111 = this.progress) === null || __oc111 === void 0 ? void 0 : __oc111.getCurrentAffinity))
            ? this.progress.getCurrentAffinity(charId)
            : ((((__oc113 = (__oc112 = this.progress) === null || __oc112 === void 0 ? void 0 : __oc112.getAffinity) === null || __oc113 === void 0 ? void 0 : __oc113.call(__oc112, charId))) || 0);
        const relationshipState = this._getGalleryRelationshipState(currentAffinity);
        const affinityChangeGuidance = GalleryFreeTalkCore.buildAffinityChangeGuidance(this.lang);
        const expressionAffinityGuidance = GalleryFreeTalkCore.buildExpressionAffinityGuidance(this.lang);
        const jsonOutputContract = window.buildCupidJsonOutputContract(
            this.lang,
            compactGalleryExpressions,
            expressionAffinityGuidance
        );
        const affinityRelationshipGuard = isEn
            ? `Established romance:
- Post-PERFECT-ending adult lovers: never reset or automatically separate them.
- Express feelings through speech, initiative, touch, distance, and refusal; never name the score.
- ${affinityChangeGuidance}`
            : `확정된 연인 관계와 호감도:
- PERFECT 엔딩 후 성인 연인 관계는 점수만으로 초기화·결별하지 않습니다.
- 감정은 점수 대신 말투·주도성·접촉·거리·거절에 드러냅니다.
- ${affinityChangeGuidance}`;
        const compactGalleryState = isEn
            ? `State: user=${playerName || 'the user'}; current_affinity=${currentAffinity}/100; relationship=${relationshipState.en}`
            : `현재 상태: 사용자=${playerName || '상대'}; 현재 호감도=${currentAffinity}/100; 관계 온도=${relationshipState.ko}`;
        const affinityIntimacyGuidance = window.buildCupidAffinityIntimacyGuidance(
            this.lang,
            currentAffinity,
            {
                characterName: charName,
                establishedRelationship: true,
                completedActionIsFact: true
            }
        );
        const livingInitiativeRule = window.buildCupidLivingInitiativeRule(this.lang);
        const thirdPersonAdultCameraRule = adultAllowed
            ? buildGalleryThirdPersonAdultCameraRule(this.lang)
            : (typeof window.buildCupidEmotionalRangeRule === 'function' ? window.buildCupidEmotionalRangeRule(this.lang) : '');
        const durableFactInstruction = window.GalleryFreeTalkCore && typeof window.GalleryFreeTalkCore.buildDurableFactInstruction === 'function'
            ? window.GalleryFreeTalkCore.buildDurableFactInstruction(this.lang)
            : '';
        if (isEn) {
            return `${langPrefix}${languageQualityGuard}${nativeAntiTranslationGuard}${livingInitiativeRule}
${thirdPersonAdultCameraRule}
${affinityRelationshipGuard}
Stay in character; keep others offstage except reactions to mentions.
Scene facts: Respect user state and established events.
Perspective: Preserve user choices, consent, and refusal.
${durableFactInstruction}
${nativeStylePolishGuard}Cupid gallery: ${charName} and their post-graduation adult partner; not a school scene.
[Character Core]
Character: ${personality}
${adultIntimacyProfile}
${characterOutfitGuard}
${characterCanonGuard}
${sharedCastKnowledge}
${compactGalleryGuidance}
${jsonOutputContract}
===CACHE_BOUNDARY===
${compactGalleryState}
${affinityIntimacyGuidance}${this._buildOutingDynamicTail(charId, charName)}`;
        }
        return `${languageQualityGuard}${nativeAntiTranslationGuard}${livingInitiativeRule}
${thirdPersonAdultCameraRule}
${affinityRelationshipGuard}
다른 인물은 언급 반응으로만 남깁니다.
장면 사실: 성립한 사건을 잇습니다.
시점: 사용자 상태·선택을 지킵니다.
${durableFactInstruction}
${nativeStylePolishGuard}한국어로만 답하세요. 졸업 후 독립한 성인 연인 두 사람의 대화입니다. 당신은 ${charName}입니다. 학교 장면이 아닙니다.
${koreanBanmalRule}
[캐릭터 핵심]
캐릭터: ${personality}
${adultIntimacyProfile}
${characterOutfitGuard}
${characterCanonGuard}
${sharedCastKnowledge}
${compactGalleryGuidance}
${jsonOutputContract}
===CACHE_BOUNDARY===
${compactGalleryState}
${affinityIntimacyGuidance}${this._buildOutingDynamicTail(charId, charName)}`;
    }

    _buildOutingDynamicTail(charId, charName) {
        const outings = window.CupidGalleryOutings;
        if (!outings) return '';
        return outings.buildOutingRuntimeBlock({
            lang: this.lang,
            characterName: charName,
            place: this.currentOuting || outings.getPlace(charId, '', this.lang),
            birthday: outings.isBirthday(charId)
        });
    }

    // =========================================================================

    _sanitizeDainOutfitHistory(messages, charId = this.currentCharId) {
        if (charId !== 'dain' || !Array.isArray(messages)) return messages;

        const replacements = [
            [/(?:제복|교복) 자락/g, '스웨트셔츠 자락'],
            [/(?:제복|교복) 소매/g, '검정 암슬리브'],
            [/(?:제복|교복) 치마/g, '트레이닝 팬츠'],
            [/(?:제복|교복(?!도))/g, '스포티한 일상복'],
            [/制服の裾/g, 'スウェットの裾'],
            [/制服の袖/g, '黒いアームスリーブ'],
            [/(?:制服のスカート|制服スカート)/g, 'トレーニングパンツ'],
            [/ブレザー/g, 'スポーティーな上着'],
            [/ネクタイ/g, 'ウェアの襟元'],
            [/制服/g, 'スポーティーな私服'],
            [/school-uniform hem/gi, 'sweatshirt hem'],
            [/school-uniform sleeve/gi, 'black arm sleeve'],
            [/school skirt/gi, 'track pants'],
            [/school uniform/gi, 'sporty streetwear'],
            [/student uniform/gi, 'sporty streetwear'], [/uniforme escolar/gi, 'ropa deportiva'], [/falda escolar/gi, 'pantalones deportivos'], [/uniforme scolaire/gi, 'tenue de sport'], [/jupe d['’]uniforme/gi, 'pantalon de survêtement'], [/Schuluniform/gi, 'sportliche Freizeitkleidung'], [/Uniformrock/gi, 'Trainingshose'], [/saia do uniforme/gi, 'calça esportiva'], [/(?:校服裙|制服裙)/g, '运动裤'], [/校服/g, '运动便服']
        ];

        return messages.map((msg) => {
            if (!msg || msg.role !== 'assistant' || typeof msg.content !== 'string') return msg;

            let content = msg.content;
            replacements.forEach(([pattern, replacement]) => {
                content = content.replace(pattern, replacement);
            });

            return content === msg.content ? msg : { ...msg, content };
        });
    }

    _applyInputHistoryDisposition(requestContext, data) { var __oc114;
        const disposition = ((data === null || data === void 0 ? void 0 : data.inputHistory));
        if (((disposition === null || disposition === void 0 ? void 0 : disposition.version)) !== 1 || !Array.isArray(((requestContext === null || requestContext === void 0 ? void 0 : requestContext.history)))) return;
        const user = [...requestContext.history].reverse().find(message => { return (
((message === null || message === void 0 ? void 0 : message.role)) === 'user'
); });
        if (!user) return;
        if (disposition.excludeCurrent === true && disposition.treatment === 'unspoken_control') user.excludeFromAiHistory = true;
        else if (disposition.content != null) user.aiHistoryContent = disposition.content;
        const content = user.excludeFromAiHistory ? '' : (((__oc114 = user.aiHistoryContent) !== null && __oc114 !== void 0 ? __oc114 : user.content));
        requestContext.aiUserContent = typeof content === 'string' ? content
            : (content || []).filter(part => { return (
((part === null || part === void 0 ? void 0 : part.type)) === 'text'
); }).map(part => part.text).join('\n');
    }

    _buildWindowedHistory(history = this.chatHistory, charId = this.currentCharId) {
        if (!Array.isArray(history) || history.length === 0) return [];
        const cleanHistory = history.filter(msg => { var __oc115;
            if (((msg === null || msg === void 0 ? void 0 : msg.excludeFromAiHistory))) return false;
            if (!msg || msg.role !== 'assistant') return true;
            if ((((__oc115 = msg.displayFallback) === null || __oc115 === void 0 ? void 0 : __oc115.empty)) === true) return false;
            return String(msg.content || '').trim() !== '...';
        }).map(msg => { return (
((msg === null || msg === void 0 ? void 0 : msg.aiHistoryContent)) != null ? { ...msg, content: msg.aiHistoryContent } : msg
); });
        if (typeof window.buildCupidPromptEpoch !== 'function') {
            const sysMsg = cleanHistory[0];
            if (!sysMsg || sysMsg.role !== 'system') {
                return cleanHistory.slice(-this.HISTORY_WINDOW);
            }
            const rest = cleanHistory.slice(1);
            return rest.length <= this.HISTORY_WINDOW
                ? cleanHistory
                : [sysMsg, ...rest.slice(-this.HISTORY_WINDOW)];
        }

        const result = window.buildCupidPromptEpoch(cleanHistory, {
            state: this._loadPromptEpochState(charId),
            maxMessages: this.HISTORY_WINDOW,
            retainMessages: 6,
            carryoverChars: 2400
        });
        this._savePromptEpochState(charId, result.state);
        return result.messages;
    }

    _loadPromptEpochState(charId) {
        if (!charId) return null;
        try {
            const all = JSON.parse(window.CupidStorage.getItem(this.PROMPT_EPOCH_MEMORY_KEY) || '{}');
            return ((all === null || all === void 0 ? void 0 : all[charId])) || null;
        } catch (_) {
            return null;
        }
    }

    _savePromptEpochState(charId, state) { var __oc116;
        if (!charId) return;
        try {
            const all = JSON.parse(window.CupidStorage.getItem(this.PROMPT_EPOCH_MEMORY_KEY) || '{}');
            if (((state === null || state === void 0 ? void 0 : state.version)) === 1) all[charId] = state;
            else delete all[charId];
            window.CupidStorage.setItem(this.PROMPT_EPOCH_MEMORY_KEY, JSON.stringify(all));
        } catch (e) {
            (((__oc116 = window.reportCupidCaughtError) === null || __oc116 === void 0 ? void 0 : __oc116.call(window, e, {
        source: 'cupid-gallery-freetalk',
        errorType: 'gallery_freetalk_prompt_epoch_save_failed',
        context: { charId }
    })));
        }
    }

    _loadMemory(charId) { var __oc117;
        try {
            const saved = window.CupidStorage.getItem(this.MEMORY_KEY);
            if (saved) {
                const all = JSON.parse(saved);
                this.chatHistory = all[charId] || [];
            } else {
                this.chatHistory = [];
            }
        } catch (e) {
            this.chatHistory = [];
            (((__oc117 = window.reportCupidCaughtError) === null || __oc117 === void 0 ? void 0 : __oc117.call(window, e, {
        source: 'cupid-gallery-freetalk',
        errorType: 'gallery_freetalk_memory_load_failed',
        context: { charId }
    })));
        }
    }

    _saveMemory(charId, history = this.chatHistory) { var __oc118;
        try {
            const saved = window.CupidStorage.getItem(this.MEMORY_KEY);
            const all = saved ? JSON.parse(saved) : {};

            // system 메시지 제외, 최근 20개만 저장
            const chatOnly = (Array.isArray(history) ? history : []).filter(m => m.role !== 'system');
            all[charId] = chatOnly.slice(-20);

            window.CupidStorage.setItem(this.MEMORY_KEY, JSON.stringify(all));
            if (window.CupidGalleryCredits && typeof window.CupidGalleryCredits.scheduleCloudSave === 'function') {
                window.CupidGalleryCredits.scheduleCloudSave();
            }
        } catch (e) {
            console.error('[GalleryFreeTalk] 메모리 저장 실패:', e);
            (((__oc118 = window.reportCupidCaughtError) === null || __oc118 === void 0 ? void 0 : __oc118.call(window, e, {
        source: 'cupid-gallery-freetalk',
        errorType: 'gallery_freetalk_memory_save_failed',
        context: { charId, historyLength: this.chatHistory.length }
    })));
        }
    }
}

// window 전역 노출
window.GalleryFreeTalk = GalleryFreeTalk;
}
