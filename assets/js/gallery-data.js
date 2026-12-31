var __oc5, __oc6, __oc7, __oc14;
/**
 * ============================================================================
 * GalleryData - 갤러리 데이터 클래스
 * ============================================================================
 * 
 * 이 클래스는 Cupid 게임의 갤러리에서 사용하는 모든 정적 데이터를 관리합니다.
 * 
 * 포함 데이터:
 * - 캐릭터 정보 (이름, 설명, 프로필, 표정 목록)
 * - 표정 이름 매핑 (코드 → 표시명)
 * - CG 목록 (이벤트 CG 정보)
 * - BGM 목록 (배경음악 정보)
 * 
 * 사용 예시:
 *   GalleryData.getCharacter('ko', 'seyoun');  // 서연 캐릭터 데이터
 *   GalleryData.getExpressionName('ko', 'shy'); // '수줍음'
 */

class GalleryData {
    // =========================================================================
    // 버전 정보
    // =========================================================================

    /**
     * 갤러리 데이터 버전
     * 데이터 구조가 변경되면 버전을 올려서 자동 리셋 유도
     */
    

    /** 기존 100점 기록을 새 퍼펙트 기준에 맞춰 한 번만 재조정하는 버전 */
    

    

    /**
     * 기존 최고 호감도 100 기록을 99로 낮추고 100점·퍼펙트 전용 해금을 회수합니다.
     * 새 버전에서 다시 100과 퍼펙트 엔딩을 달성하면 기존 해금 흐름으로 복구됩니다.
     *
     * @param {Object} progress cupid_gallery 진행 데이터
     * @returns {{changed:boolean, downgradedCharacters:string[]}}
     */
    static migrateLegacyPerfectAffinity(progress) { var __oc0;
        if (!progress || typeof progress !== 'object') {
            return { changed: false, downgradedCharacters: [] };
        }
        const targetedChanged = (((__oc0 = window.CupidAffinityCorrections) === null || __oc0 === void 0 ? void 0 : __oc0.correctGallery(progress))) || false;
        const prevVersion = Number(progress.affinityRebalanceVersion) || 0;
        if (prevVersion >= this.AFFINITY_REBALANCE_VERSION) {
            return { changed: targetedChanged, downgradedCharacters: [] };
        }

        const downgradedCharacters = [];
        const characters = progress.characters && typeof progress.characters === 'object'
            ? progress.characters
            : {};
        if (progress.characters !== characters) progress.characters = characters;
        if (!progress.cg || typeof progress.cg !== 'object') progress.cg = {};

        for (const [charId, perfectCgId] of Object.entries(this.PERFECT_CG_BY_CHARACTER)) {
            if (prevVersion >= 1 && charId !== 'haeun') continue;
            const charData = characters[charId];
            if (!charData || typeof charData !== 'object') continue;
            if ((Number(charData.maxAffinity) || 0) < 100) continue;

            charData.maxAffinity = 99;
            if ((Number(charData.currentAffinity) || 0) >= 100) charData.currentAffinity = 99;
            delete charData.unlocked;
            delete charData.unlockedAt;
            delete charData.perfectEndingCleared;
            delete charData.trueEndingCleared;
            delete progress.cg[perfectCgId];
            downgradedCharacters.push(charId);
        }

        progress.affinityRebalanceVersion = this.AFFINITY_REBALANCE_VERSION;
        return { changed: true, downgradedCharacters };
    }

    // =========================================================================
    // 캐릭터 데이터 (Character Data)
    // =========================================================================
    // 
    // 각 캐릭터의 상세 정보를 담고 있는 객체
    // 'ko'(한국어)와 'en'(영어) 두 가지 언어를 지원
    // 
    // 구조 설명:
    // - id: 캐릭터 고유 식별자 (이미지 파일명에 사용)
    // - name: 캐릭터 이름
    // - title: 캐릭터의 별명/칭호
    // - shortDescription: 짧은 소개 (호감도 80 미만에서 표시)
    // - description: 전체 소개 (호감도 80 이상에서 표시)
    // - age, birthday, height, weight, bust: 프로필 정보
    // - hobby, personality: 취미와 성격
    // - expressions: 사용 가능한 표정 목록 (이미지 파일명에 사용)
    //   예: 'normal' → 'seyoun_normal.png'

    

    // =========================================================================
    // 표정 이름 매핑 (Expression Name Mappings)
    // =========================================================================
    // 표정 코드(예: 'shy')를 사용자에게 표시할 이름(예: '수줍음')으로 변환
    // 표정 선택 버튼에 텍스트로 표시됨

    

    // =========================================================================
    // CG 데이터 (이벤트 CG 목록)
    // =========================================================================
    // 게임 내 특별 이벤트에서 표시되는 일러스트(CG) 목록
    // 
    // 구조 설명:
    // - id: CG 고유 식별자 (해금 상태 저장에 사용)
    // - name: CG 제목
    // - character: 해당 CG에 등장하는 캐릭터
    // - description: CG 설명
    // - file: 원본 이미지 경로
    // - thumbnail: 썸네일 이미지 경로 (목록에서 표시용)

    

    

    

    // =========================================================================
    // BGM 데이터 (배경음악 목록)
    // =========================================================================
    // 게임에서 사용되는 배경음악 목록
    // 게임 내에서 해당 BGM이 재생되면 자동으로 갤러리에서 해금됨
    //
    // 구조 설명:
    // - id: BGM 고유 식별자 (파일명과 동일하게 설정 권장)
    // - name: BGM 제목
    // - artist: 작곡가/아티스트
    // - duration: 재생 시간
    // - file: 오디오 파일 경로

    

    // =========================================================================
    // 헬퍼 메서드 (Helper Methods)
    // =========================================================================

    /**
     * 특정 캐릭터 데이터 가져오기
     * 
     * @param {string} lang - 언어 코드 ('ko' 또는 'en')
     * @param {string} charId - 캐릭터 ID (예: 'seyoun', 'yuna')
     * @returns {Object|null} 캐릭터 데이터 객체 또는 null
     * 
     * @example
     * const char = GalleryData.getCharacter('ko', 'seyoun');
     * console.log(char.name); // '서연'
     */
    static getCharacter(lang, charId) { var __oc1;
        return (((__oc1 = this.characters[lang]) === null || __oc1 === void 0 ? void 0 : __oc1[charId])) || null;
    }

    /**
     * 모든 캐릭터 목록 가져오기
     * 
     * @param {string} lang - 언어 코드 ('ko' 또는 'en')
     * @returns {Object} 해당 언어의 모든 캐릭터 객체
     * 
     * @example
     * const allChars = GalleryData.getAllCharacters('ko');
     * Object.values(allChars).forEach(char => console.log(char.name));
     */
    static getAllCharacters(lang) {
        return this.characters[lang] || {};
    }

    /**
     * 표정 코드를 표시 이름으로 변환
     * 
     * @param {string} lang - 언어 코드 ('ko' 또는 'en')
     * @param {string} expr - 표정 코드 (예: 'shy', 'angry')
     * @returns {string} 표정 표시 이름 (예: '수줍음', 'Angry')
     * 
     * @example
     * GalleryData.getExpressionName('ko', 'shy'); // '수줍음'
     * GalleryData.getExpressionName('en', 'shy'); // 'Shy'
     */
    static getExpressionName(lang, expr) { var __oc2;
        return (((__oc2 = this.expressions[lang]) === null || __oc2 === void 0 ? void 0 : __oc2[expr])) || expr;
    }

    /**
     * CG 목록 가져오기
     * 
     * @param {string} lang - 언어 코드 ('ko' 또는 'en')
     * @returns {Array} CG 객체 배열
     */
    static getCGList(lang) {
        return this.cg[lang] || [];
    }

    /**
     * 특정 CG 찾기
     * 
     * @param {string} lang - 언어 코드
     * @param {string} cgId - CG ID
     * @returns {Object|null} CG 객체 또는 null
     */
    static getCG(lang, cgId) { var __oc3;
        return (((__oc3 = this.cg[lang]) === null || __oc3 === void 0 ? void 0 : __oc3.find(cg => cg.id === cgId))) || null;
    }

    static getEndingCopy(lang) {
        return this.endingCopy[lang] || this.endingCopy.en;
    }

    static getEndingCatalog(lang) {
        const copy = this.getEndingCopy(lang);
        return this.endingRoutes.map((route, index) => { var __oc4;
            const characterName = route.character ? ((((__oc4 = this.getCharacter(lang, route.character)) === null || __oc4 === void 0 ? void 0 : __oc4.name)) || route.character) : '';
            return {
                ...route,
                number: index + 1,
                name: characterName ? `${characterName} · ${copy.labels[route.kind]}` : copy.labels[route.kind],
                hint: copy.hints[route.kind].replace('{character}', characterName)
            };
        });
    }

    static resolveEndingId(sceneId, getFlag = () => false) {
        if (sceneId === 'day5_seo_ending_freetalk_bittersweet') {
            return getFlag('day5_abandoned_seoyeon') ? 'counteroffer_seoyeon' : 'bittersweet_seoyeon';
        }
        if (sceneId === 'day5_teacher_ending_freetalk_bittersweet') {
            return getFlag('day5_abandoned_teacher') ? 'counteroffer_teacher' : 'bittersweet_teacher';
        }
        if (sceneId === 'day5_ending_confess_fail') {
            if (getFlag('route_seoyeon')) return 'confess_fail_seoyeon';
            if (getFlag('route_yuna')) return 'confess_fail_yuna';
            if (getFlag('route_dain')) return 'confess_fail_dain';
            return null;
        }
        const direct = {
            day5_ending_haeun: 'perfect_haeun',
            day5_ending_haeun_epilogue: 'perfect_haeun',
            day5_seo_ending_freetalk_perfect: 'perfect_seoyeon',
            day5_yuna_ending_freetalk_perfect: 'perfect_yuna',
            day5_dain_ending_freetalk_perfect: 'perfect_dain',
            day5_seo_ending_freetalk_true_love: 'true_seoyeon',
            day5_yuna_ending_freetalk_true_love: 'true_yuna',
            day5_dain_ending_freetalk_true_love: 'true_dain',
            day5_seo_ending_freetalk_good: 'good_seoyeon',
            day5_yuna_ending_freetalk_good: 'good_yuna',
            day5_dain_ending_freetalk_good: 'good_dain',
            day5_yuna_ending_freetalk_bittersweet: 'bittersweet_yuna',
            day5_dain_ending_freetalk_bittersweet: 'bittersweet_dain',
            day5_seo_ending_freetalk_late_good: 'late_good_seoyeon',
            day5_yuna_ending_freetalk_late_good: 'late_good_yuna',
            day5_dain_ending_freetalk_late_good: 'late_good_dain',
            day5_ending_friend: 'friend',
            day5_ending_mayhem: 'mayhem',
            day5_ending_harem: 'unresolved',
            day5_ending_alone: 'alone',
            day5_teacher_ending_freetalk_perfect: 'perfect_teacher',
            day5_teacher_ending_freetalk_true_love: 'true_teacher',
            day5_teacher_ending_freetalk_good: 'good_teacher',
            day5_nurse_ending_freetalk_perfect: 'perfect_nurse',
            day5_nurse_ending_freetalk_true_love: 'true_nurse',
            day5_nurse_ending_freetalk_good: 'good_nurse',
            day5_nurse_ending_freetalk_bittersweet: 'bittersweet_nurse'
        };
        return direct[sceneId] || null;
    }

    /**
     * 모든 CG ID 목록 가져오기 (언어 무관)
     * CG 경로에서 ID 추출 시 유효성 검증에 사용
     * 
     * @returns {Set} 모든 CG ID의 Set
     */
    static getAllCGIds() {
        return new Set([
            ...this.cg.ko.map(cg => cg.id),
            ...this.cg.en.map(cg => cg.id),
            ...(this.cg.es || []).map(cg => cg.id),
            ...(this.cg.ja || []).map(cg => cg.id),
            ...(this.cg.fr || []).map(cg => cg.id),
            ...(this.cg.de || []).map(cg => cg.id),
            ...(this.cg.pt || []).map(cg => cg.id),
            ...(this.cg.zh || []).map(cg => cg.id),
            ...(this.cg['zh-tw'] || []).map(cg => cg.id)
        ]);
    }

    /**
     * BGM 목록 가져오기
     * 
     * @param {string} lang - 언어 코드 ('ko' 또는 'en')
     * @returns {Array} BGM 객체 배열
     */
    static getBGMList(lang) {
        return this.bgm[lang] || [];
    }
}
GalleryData.VERSION = 2;
GalleryData.AFFINITY_REBALANCE_VERSION = 2;
GalleryData.PERFECT_CG_BY_CHARACTER = Object.freeze({
        seyoun: 'ending_perfect_seoyeon',
        yuna: 'ending_perfect_yuna',
        dain: 'ending_perfect_dain',
        teacher: 'ending_perfect_teacher',
        nurse: 'ending_perfect_nurse',
        haeun: 'ending_perfect_haeun'
    });
GalleryData.characters = {
        // ===== 한국어 데이터 =====
        ko: {
            // 서연 - 빈틈을 기록하는 학생회장
            seyoun: {
                id: 'seyoun',
                name: '서연',
                title: '빈틈을 기록하는 학생회장',
                shortDescription: '일정표와 열쇠 사용대장을 꼼꼼히 챙기는 학생회장.',
                description: '행사 순서와 사용대장을 빈칸 없이 정리하는 학생회장. 부탁할 때도 이유와 시간을 먼저 말한다. 혼자 감당하던 일을 나누기 시작한다. 정식으로 빌린 옥상 열쇠와 다음 약속을 함께 기록한다.',
                age: '19세',
                birthday: '3월 14일',
                height: '165cm',
                weight: '52kg',
                bust: '36-23-35 70E',
                hobby: '음악 감상, 독서',
                personality: '책임감, 신중함',
                expressions: ['normal', 'shy', 'very_shy', 'angry', 'sad', 'laugh', 'cry', 'pout', 'worried', 'back', 'flushed', 'bikini']
            },

            // 유나 - 쪽지로 문장을 고르는 독서가
            yuna: {
                id: 'yuna',
                name: '유나',
                title: '쪽지로 문장을 고르는 독서가',
                shortDescription: '말보다 책갈피와 쪽지에 먼저 문장을 남기는 독서가.',
                description: '도서관 별관의 조용한 자리를 아끼는 독서가. 대답을 서두르지 않는다. 말하기 어려운 문장은 연보라색 잉크로 적는다. 혼자 쓰던 소설을 건네며 상대가 읽고 답할 시간을 남겨 둔다.',
                age: '19세',
                birthday: '7월 22일',
                height: '162cm',
                weight: '49kg',
                bust: '34-21-34 65E',
                hobby: '음악 감상, 소설 쓰기',
                personality: '관찰형, 신중함',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'bored', 'flushed', 'worried', 'laugh', 'pout', 'bikini']
            },

            // 다인 - 코트 밖의 진로를 찾는 배구부원
            dain: {
                id: 'dain',
                name: '다인',
                title: '코트 밖의 진로를 찾는 배구부원',
                shortDescription: '승부는 바로 걸고 아픈 무릎은 뒤늦게 인정한 배구부원.',
                description: '가위바위보도 배구처럼 전력으로 하는 배구부원. 괜찮다는 말로 통증을 넘기려 했지만 코치와 부모님께 먼저 알리고 재활을 예약했다. 선수뿐 아니라 스포츠 중계라는 다음 길도 직접 시험해 보려 한다.',
                age: '19세',
                birthday: '12월 25일',
                height: '158cm',
                weight: '54kg',
                bust: '37-22-35 65H',
                hobby: '배구, 스포츠 중계',
                personality: '직진, 승부욕',
                expressions: ['normal', 'shy', 'angry', 'sad', 'pain', 'laugh', 'pout', 'active', 'sweat', 'flushed', 'bikini']
            },

            // 담임선생님 - 원고를 다시 쓰는 교사
            teacher: {
                id: 'teacher',
                name: '담임선생님',
                title: '원고를 다시 쓰는 담임',
                shortDescription: '학생에게 답 대신 읽은 흔적을 부탁하는 국어 교사.',
                description: '수업과 상담의 경계를 분명히 지키는 국어 교사. 7년간 덮어 둔 원고를 문예부 공개 합평에 낸다. 익명 의견을 받아 마지막 장을 다시 쓴다. 교사와 학생의 관계는 졸업식의 공식적인 작별로 마무리한다.',
                age: '28세',
                birthday: '5월 5일',
                height: '170cm',
                weight: '58kg',
                bust: '38-24-38 70G',
                hobby: '독서, 영화 감상',
                personality: '원칙적, 성찰적',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'flushed', 'worried', 'bikini']
            },

            // 보건선생님 - 도움을 연결하는 보건교사
            nurse: {
                id: 'nurse',
                name: '보건선생님',
                title: '도움을 연결하는 보건교사',
                shortDescription: '증상과 기록을 확인하고 필요한 상담·지원 창구로 연결하는 보건교사.',
                description: '농담보다 먼저 상태와 예약 시간을 확인하는 보건교사. 보건실, 교내 상담실, 가족과 담당 교사를 잇는 방법을 구체적으로 알려 준다. 상담이 끝나면 기록을 정식으로 마치고 졸업생을 각자의 일상으로 돌려보낸다.',
                age: '26세',
                birthday: '9월 12일',
                height: '168cm',
                weight: '60kg',
                bust: '38-24-38 70H',
                hobby: '원예, 명상',
                personality: '실무적, 침착함',
                expressions: ['normal', 'shy', 'angry', 'flushed', 'worried', 'tired', 'dry_smile', 'smile', 'sad', 'bikini']
            }
        },

        // ===== 영어 데이터 (English Data) =====
        // 한국어 데이터와 동일한 구조, 영어로 번역된 텍스트
        en: {
            // Seoyeon - 빈틈을 기록하는 학생회장
            seyoun: {
                id: 'seyoun',
                name: 'Seoyeon',
                title: 'The Student Council President Who Leaves No Blanks',
                shortDescription: 'A student council president who carefully tracks schedules and the key-use log.',
                description: 'A student council president who keeps event plans and usage logs complete. Even when asking a favor, she gives the reason and time first. As she learns to share work she once handled alone, she records both the officially borrowed rooftop key and their next plans together.',
                age: '19 years old',
                birthday: 'March 14',
                height: '165 cm',
                weight: '52 kg',
                bust: '36-23-35 70E',
                hobby: 'Music, Reading',
                personality: 'Responsible, Cautious',
                expressions: ['normal', 'shy', 'very_shy', 'angry', 'sad', 'laugh', 'cry', 'pout', 'worried', 'back', 'flushed', 'bikini']
            },

            // Yuna - 쪽지로 문장을 고르는 독서가
            yuna: {
                id: 'yuna',
                name: 'Yuna',
                title: 'The Reader Who Chooses Her Words in Notes',
                shortDescription: 'A reader who writes her thoughts on bookmarks and notes before saying them aloud.',
                description: 'A reader who treasures a quiet seat in the library annex. She never rushes an answer and writes hard-to-say sentences in pale purple ink. When she hands over the novel she had been writing alone, she gives the other person time to read and respond.',
                age: '19 years old',
                birthday: 'July 22',
                height: '162 cm',
                weight: '49 kg',
                bust: '34-21-34 65E',
                hobby: 'Music, Writing Fiction',
                personality: 'Observant, Cautious',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'bored', 'flushed', 'worried', 'laugh', 'pout', 'bikini']
            },

            // Dain - 코트 밖의 진로를 찾는 배구부원
            dain: {
                id: 'dain',
                name: 'Dain',
                title: 'The Volleyball Player Finding a Future Beyond the Court',
                shortDescription: 'A volleyball player quick to take any challenge—and slower to admit her injured knee.',
                description: 'A volleyball player who puts as much into rock-paper-scissors as she does into volleyball. She tried to wave away the pain by saying she was fine, but finally told her coach and parents and booked rehabilitation. Now she wants to test another path for herself: sports broadcasting, not only competing.',
                age: '19 years old',
                birthday: 'December 25',
                height: '158 cm',
                weight: '54 kg',
                bust: '37-22-35 65H',
                hobby: 'Volleyball, Sports Broadcasting',
                personality: 'Straightforward, Competitive',
                expressions: ['normal', 'shy', 'angry', 'sad', 'pain', 'laugh', 'pout', 'active', 'sweat', 'flushed', 'bikini']
            },

            // Homeroom Teacher - 원고를 다시 쓰는 교사
            teacher: {
                id: 'teacher',
                name: 'Homeroom Teacher',
                title: 'The Homeroom Teacher Rewriting Her Manuscript',
                shortDescription: 'A literature teacher who asks students to show what they have read rather than give her the “right” answer.',
                description: 'A literature teacher who keeps clear boundaries between teaching, counseling, and her own writing. She submits a manuscript left untouched for seven years to the literature club\'s open critique, then rewrites the final chapter in response to anonymous feedback. The teacher-student relationship ends with a formal farewell at graduation.',
                age: '28 years old',
                birthday: 'May 5',
                height: '170 cm',
                weight: '58 kg',
                bust: '38-24-38 70G',
                hobby: 'Reading, Watching Films',
                personality: 'Principled, Introspective',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'flushed', 'worried', 'bikini']
            },

            // School Nurse - 도움을 연결하는 보건교사
            nurse: {
                id: 'nurse',
                name: 'School Nurse',
                title: 'The School Nurse Who Connects Students to Help',
                shortDescription: 'A school nurse who checks symptoms and records, then connects students with the support and counseling they need.',
                description: 'A school nurse who checks a student\'s condition and appointment time before making a joke. She explains exactly how students can seek help from the school infirmary, counseling office, family, and teachers. Once counseling ends, she formally closes the record and lets each graduate move on with their own life.',
                age: '26 years old',
                birthday: 'September 12',
                height: '168 cm',
                weight: '60 kg',
                bust: '38-24-38 70H',
                hobby: 'Gardening, Meditation',
                personality: 'Practical, Calm',
                expressions: ['normal', 'shy', 'angry', 'flushed', 'worried', 'tired', 'dry_smile', 'smile', 'sad', 'bikini']
            }
        },

        // ===== 스페인어 데이터 (Spanish Data) =====
        es: {
            seyoun: {
                id: 'seyoun',
                name: 'Seoyeon',
                title: 'La presidenta que no deja casillas en blanco',
                shortDescription: 'La presidenta del consejo estudiantil que lleva al detalle el horario y el registro de llaves.',
                description: 'La presidenta del consejo estudiantil que mantiene completos el programa de cada acto y los registros de uso. Incluso al pedir un favor, explica primero el motivo y la hora. Ahora que empieza a repartir el trabajo que antes asumía sola, anota tanto el préstamo oficial de la llave de la azotea como sus próximos planes juntos.',
                age: '19 años',
                birthday: '14 de marzo',
                height: '165 cm',
                weight: '52 kg',
                bust: '36-23-35 70E',
                hobby: 'Música, Lectura',
                personality: 'Responsable, Prudente',
                expressions: ['normal', 'shy', 'very_shy', 'angry', 'sad', 'laugh', 'cry', 'pout', 'worried', 'back', 'flushed', 'bikini']
            },
            yuna: {
                id: 'yuna',
                name: 'Yuna',
                title: 'La lectora que elige sus palabras por escrito',
                shortDescription: 'Una lectora que escribe sus frases en separadores de libros y notas antes de decirlas en voz alta.',
                description: 'Una lectora que aprecia un asiento tranquilo en el anexo de la biblioteca. No se apresura a responder y escribe con tinta violeta clara las frases difíciles de pronunciar. Al entregar la novela que escribía a solas, deja a la otra persona tiempo para leerla y contestar.',
                age: '19 años',
                birthday: '22 de julio',
                height: '162 cm',
                weight: '49 kg',
                bust: '34-21-34 65E',
                hobby: 'Música, Escribir novelas',
                personality: 'Observadora, Prudente',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'bored', 'flushed', 'worried', 'laugh', 'pout', 'bikini']
            },
            dain: {
                id: 'dain',
                name: 'Dain',
                title: 'La jugadora de voleibol que busca su futuro fuera de la cancha',
                shortDescription: 'Una jugadora de voleibol que acepta cualquier reto al instante, pero tardó en admitir que le dolía la rodilla.',
                description: 'Una jugadora de voleibol que se toma piedra, papel o tijera con la misma intensidad que un partido. Intentó ocultar el dolor diciendo que estaba bien, pero terminó contándoselo a su entrenador y a sus padres y programó su rehabilitación. Ahora quiere explorar por sí misma otro camino además de competir: la transmisión deportiva.',
                age: '19 años',
                birthday: '25 de diciembre',
                height: '158 cm',
                weight: '54 kg',
                bust: '37-22-35 65H',
                hobby: 'Voleibol, Transmisión deportiva',
                personality: 'Directa, Competitiva',
                expressions: ['normal', 'shy', 'angry', 'sad', 'pain', 'laugh', 'pout', 'active', 'sweat', 'flushed', 'bikini']
            },
            teacher: {
                id: 'teacher',
                name: 'Profesora',
                title: 'La profesora que reescribe su manuscrito',
                shortDescription: 'Una profesora de literatura que no pide respuestas, sino señales de que sus alumnos han leído.',
                description: 'Una profesora de literatura que mantiene claros los límites entre las clases, la orientación y su propia escritura. Presenta en la crítica pública del club de literatura un manuscrito que llevaba siete años guardado y reescribe el último capítulo a partir de opiniones anónimas. La relación entre profesora y alumno termina con una despedida formal en la graduación.',
                age: '28 años',
                birthday: '5 de mayo',
                height: '170 cm',
                weight: '58 kg',
                bust: '38-24-38 70G',
                hobby: 'Lectura, Cine',
                personality: 'Íntegra, Reflexiva',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'flushed', 'worried', 'bikini']
            },
            nurse: {
                id: 'nurse',
                name: 'Enfermera',
                title: 'La enfermera que conecta a los alumnos con la ayuda que necesitan',
                shortDescription: 'Una enfermera escolar que comprueba síntomas y registros y deriva a cada alumno al apoyo adecuado.',
                description: 'Una enfermera escolar que comprueba el estado y la hora de la cita antes de bromear. Explica de forma concreta cómo acudir a la enfermería, al servicio de orientación, a la familia y al profesorado. Al terminar la orientación, cierra oficialmente el expediente y devuelve a cada graduado a su propia vida.',
                age: '26 años',
                birthday: '12 de septiembre',
                height: '168 cm',
                weight: '60 kg',
                bust: '38-24-38 70H',
                hobby: 'Jardinería, Meditación',
                personality: 'Práctica, Serena',
                expressions: ['normal', 'shy', 'angry', 'flushed', 'worried', 'tired', 'dry_smile', 'smile', 'sad', 'bikini']
            }
        },

        // ===== 일본어 데이터 (Japanese Data) =====
        ja: {
            seyoun: {
                id: 'seyoun',
                name: 'ソヨン',
                title: '空欄を残さない生徒会長',
                shortDescription: 'スケジュールと鍵の使用記録を欠かさず確認する生徒会長。',
                description: '行事の進行表も使用記録も、空欄を残さずきっちりまとめる生徒会長。何かを頼む時も、まず理由と時間を伝える。一人で抱えてきた仕事を分担するようになり、正式に借りた屋上の鍵の使用記録をつけながら、次の約束も一緒に残していく。',
                age: '19歳',
                birthday: '3月14日',
                height: '165cm',
                weight: '52kg',
                bust: '36-23-35 70E',
                hobby: '音楽鑑賞、読書',
                personality: '責任感が強い、慎重',
                expressions: ['normal', 'shy', 'very_shy', 'angry', 'sad', 'laugh', 'cry', 'pout', 'worried', 'back', 'flushed', 'bikini']
            },
            yuna: {
                id: 'yuna',
                name: 'ユナ',
                title: 'しおりに言葉を綴る読書家',
                shortDescription: '口にする前に、しおりやメモに思いを綴る読書家。',
                description: '図書館別館の静かな席を気に入っている読書家。答えを急がず、口にしにくい言葉は淡い紫のインクで書き留める。一人で書いていた小説を手渡し、相手が読んで返事をするまでの時間も大切にする。',
                age: '19歳',
                birthday: '7月22日',
                height: '162cm',
                weight: '49kg',
                bust: '34-21-34 65E',
                hobby: '音楽鑑賞、小説を書くこと',
                personality: '観察力が鋭い、慎重',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'bored', 'flushed', 'worried', 'laugh', 'pout', 'bikini']
            },
            dain: {
                id: 'dain',
                name: 'ダイン',
                title: 'コートの外にも進路を探すバレー部員',
                shortDescription: '勝負にはすぐ挑み、痛む膝のことはようやく認めたバレー部員。',
                description: 'じゃんけんにもバレーと同じくらい全力で挑むバレー部員。「平気」と痛みをごまかしていたが、コーチと両親にきちんと伝え、リハビリを予約した。選手だけでなく、スポーツ中継という次の道にも自分の力で挑もうとしている。',
                age: '19歳',
                birthday: '12月25日',
                height: '158cm',
                weight: '54kg',
                bust: '37-22-35 65H',
                hobby: 'バレーボール、スポーツ中継',
                personality: 'まっすぐ、負けず嫌い',
                expressions: ['normal', 'shy', 'angry', 'sad', 'pain', 'laugh', 'pout', 'active', 'sweat', 'flushed', 'bikini']
            },
            teacher: {
                id: 'teacher',
                name: '担任の先生',
                title: '原稿を書き直す担任教師',
                shortDescription: '答えではなく、読んだ跡を残してほしいと生徒に頼む国語教師。',
                description: '授業・評価と個人の創作を明確に切り分ける国語教師。7年間しまい込んでいた原稿を文芸部の公開合評会に出し、番号だけが付いた感想を受けて最終章を書き直す。教師と生徒としての関係には、卒業式で正式に区切りをつける。',
                age: '28歳',
                birthday: '5月5日',
                height: '170cm',
                weight: '58kg',
                bust: '38-24-38 70G',
                hobby: '読書、映画鑑賞',
                personality: '原則を重んじる、内省的',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'flushed', 'worried', 'bikini']
            },
            nurse: {
                id: 'nurse',
                name: '保健室の先生',
                title: '支援につなぐ養護教諭',
                shortDescription: '症状と記録を確認し、必要な相談・支援窓口へつなぐ養護教諭。',
                description: '冗談より先に体調と予約時間を確認する養護教諭。保健室、教育相談室、家族、担当教員へつなぐ具体的な方法を教えてくれる。相談が終われば記録も正式に終了し、卒業生をそれぞれの生活へ送り出す。',
                age: '26歳',
                birthday: '9月12日',
                height: '168cm',
                weight: '60kg',
                bust: '38-24-38 70H',
                hobby: '園芸、瞑想',
                personality: '実務的、冷静',
                expressions: ['normal', 'shy', 'angry', 'flushed', 'worried', 'tired', 'dry_smile', 'smile', 'sad', 'bikini']
            }
        },

        // ===== 프랑스어 데이터 (French Data) =====
        fr: {
            seyoun: {
                id: 'seyoun',
                name: 'Seoyeon',
                title: 'La présidente qui ne laisse aucune case vide',
                shortDescription: 'La présidente du conseil des élèves qui tient soigneusement le planning et le registre des clés.',
                description: 'La présidente du conseil des élèves qui complète sans rien omettre le déroulé des événements et les registres d\'utilisation. Même lorsqu\'elle demande un service, elle commence par en préciser la raison et l\'heure. Maintenant qu\'elle partage le travail qu\'elle assumait seule, elle consigne à la fois l\'emprunt officiel de la clé du toit et leurs prochains rendez-vous.',
                age: '19 ans',
                birthday: '14 mars',
                height: '165 cm',
                weight: '52 kg',
                bust: '36-23-35 70E',
                hobby: 'Musique, Lecture',
                personality: 'Responsable, Prudente',
                expressions: ['normal', 'shy', 'very_shy', 'angry', 'sad', 'laugh', 'cry', 'pout', 'worried', 'back', 'flushed', 'bikini']
            },
            yuna: {
                id: 'yuna',
                name: 'Yuna',
                title: 'La lectrice qui choisit ses mots par écrit',
                shortDescription: 'Une lectrice qui confie ses phrases à des marque-pages et des petits mots avant de les prononcer.',
                description: 'Une lectrice attachée à une place tranquille dans l\'annexe de la bibliothèque. Elle ne précipite jamais sa réponse et écrit à l\'encre violet pâle les phrases difficiles à dire. Lorsqu\'elle confie le roman qu\'elle écrivait seule, elle laisse à l\'autre le temps de le lire et de lui répondre.',
                age: '19 ans',
                birthday: '22 juillet',
                height: '162 cm',
                weight: '49 kg',
                bust: '34-21-34 65E',
                hobby: 'Musique, Écriture de romans',
                personality: 'Observatrice, Prudente',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'bored', 'flushed', 'worried', 'laugh', 'pout', 'bikini']
            },
            dain: {
                id: 'dain',
                name: 'Dain',
                title: 'La volleyeuse qui cherche sa voie hors du terrain',
                shortDescription: 'Une volleyeuse qui relève aussitôt chaque défi, mais qui a tardé à reconnaître sa blessure au genou.',
                description: 'Une volleyeuse qui joue à pierre-feuille-ciseaux avec autant d\'intensité qu\'un match. Elle a tenté d\'ignorer la douleur en assurant que tout allait bien, avant de prévenir son entraîneur et ses parents et de réserver sa rééducation. Elle veut désormais essayer une autre voie que la compétition : la retransmission sportive.',
                age: '19 ans',
                birthday: '25 décembre',
                height: '158 cm',
                weight: '54 kg',
                bust: '37-22-35 65H',
                hobby: 'Volley-ball, Retransmission sportive',
                personality: 'Franche, Compétitive',
                expressions: ['normal', 'shy', 'angry', 'sad', 'pain', 'laugh', 'pout', 'active', 'sweat', 'flushed', 'bikini']
            },
            teacher: {
                id: 'teacher',
                name: 'Professeure principale',
                title: 'La professeure principale qui reprend son manuscrit',
                shortDescription: 'Une professeure de littérature qui demande à ses élèves des traces de lecture plutôt que la bonne réponse.',
                description: 'Une professeure de littérature qui maintient des limites claires entre ses cours, les entretiens et ses propres écrits. Elle soumet à la séance publique du club littéraire un manuscrit laissé de côté pendant sept ans, puis en réécrit le dernier chapitre à partir d\'avis anonymes. La relation entre professeure et élève se conclut par des adieux officiels lors de la remise des diplômes.',
                age: '28 ans',
                birthday: '5 mai',
                height: '170 cm',
                weight: '58 kg',
                bust: '38-24-38 70G',
                hobby: 'Lecture, Cinéma',
                personality: 'Intègre, Réfléchie',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'flushed', 'worried', 'bikini']
            },
            nurse: {
                id: 'nurse',
                name: 'Infirmière',
                title: 'L\'infirmière qui oriente les élèves vers la bonne aide',
                shortDescription: 'Une infirmière scolaire qui vérifie symptômes et dossiers avant d\'orienter chaque élève vers le relais compétent.',
                description: 'Une infirmière scolaire qui vérifie l\'état de santé et l\'heure du rendez-vous avant de plaisanter. Elle explique concrètement comment joindre l\'infirmerie, le service d\'orientation, la famille et les enseignants. Une fois le suivi terminé, elle clôt officiellement le dossier et laisse chaque diplômé reprendre sa propre vie.',
                age: '26 ans',
                birthday: '12 septembre',
                height: '168 cm',
                weight: '60 kg',
                bust: '38-24-38 70H',
                hobby: 'Jardinage, Méditation',
                personality: 'Pragmatique, Calme',
                expressions: ['normal', 'shy', 'angry', 'flushed', 'worried', 'tired', 'dry_smile', 'smile', 'sad', 'bikini']
            }
        },

        // ===== 독일어 데이터 (German Data) =====
        de: {
            seyoun: {
                id: 'seyoun',
                name: 'Seoyeon',
                title: 'Die Schülersprecherin, die nichts dem Zufall überlässt',
                shortDescription: 'Eine Schülersprecherin, die Terminpläne und das Schlüsselregister gewissenhaft führt.',
                description: 'Eine Schülersprecherin, die Ablaufpläne und Nutzungsprotokolle lückenlos führt. Selbst bei einer Bitte nennt sie zuerst Grund und Zeitpunkt. Seit sie die Arbeit teilt, die sie früher allein getragen hat, hält sie sowohl den offiziell ausgeliehenen Dachschlüssel als auch die nächste gemeinsame Verabredung fest.',
                age: '19 Jahre',
                birthday: '14. März',
                height: '165 cm',
                weight: '52 kg',
                bust: '36-23-35 70E',
                hobby: 'Musik, Lesen',
                personality: 'Verantwortungsbewusst, Bedacht',
                expressions: ['normal', 'shy', 'very_shy', 'angry', 'sad', 'laugh', 'cry', 'pout', 'worried', 'back', 'flushed', 'bikini']
            },
            yuna: {
                id: 'yuna',
                name: 'Yuna',
                title: 'Die Leserin, die ihre Worte auf Zetteln findet',
                shortDescription: 'Eine Leserin, die ihre Sätze zuerst auf Lesezeichen und Zettel schreibt.',
                description: 'Eine Leserin, die ihren ruhigen Platz im Bibliotheksanbau schätzt. Sie lässt sich mit Antworten Zeit und schreibt Sätze, die ihr schwer über die Lippen kommen, mit blassvioletter Tinte auf. Wenn sie den Roman überreicht, an dem sie allein geschrieben hat, lässt sie ihrem Gegenüber Zeit zum Lesen und Antworten.',
                age: '19 Jahre',
                birthday: '22. Juli',
                height: '162 cm',
                weight: '49 kg',
                bust: '34-21-34 65E',
                hobby: 'Musik, Romane schreiben',
                personality: 'Aufmerksam, Bedacht',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'bored', 'flushed', 'worried', 'laugh', 'pout', 'bikini']
            },
            dain: {
                id: 'dain',
                name: 'Dain',
                title: 'Die Volleyballerin auf der Suche nach einem Weg jenseits des Spielfelds',
                shortDescription: 'Eine Volleyballerin, die jede Herausforderung sofort annimmt, ihr schmerzendes Knie aber erst spät eingestand.',
                description: 'Eine Volleyballerin, die selbst Schere, Stein, Papier mit demselben Einsatz spielt wie Volleyball. Sie wollte die Schmerzen mit einem „Alles gut“ abtun, informierte dann aber ihren Trainer und ihre Eltern und vereinbarte die Reha. Nun will sie neben dem Leistungssport auch einen neuen Weg selbst erproben: Sportübertragungen.',
                age: '19 Jahre',
                birthday: '25. Dezember',
                height: '158 cm',
                weight: '54 kg',
                bust: '37-22-35 65H',
                hobby: 'Volleyball, Sportübertragungen',
                personality: 'Direkt, Ehrgeizig',
                expressions: ['normal', 'shy', 'angry', 'sad', 'pain', 'laugh', 'pout', 'active', 'sweat', 'flushed', 'bikini']
            },
            teacher: {
                id: 'teacher',
                name: 'Klassenlehrerin',
                title: 'Die Klassenlehrerin, die ihr Manuskript neu schreibt',
                shortDescription: 'Eine Literaturlehrerin, die ihre Schüler nicht um die richtige Antwort, sondern um ihre Leseeindrücke bittet.',
                description: 'Eine Literaturlehrerin, die klare Grenzen zwischen Unterricht, Beratung und ihrem eigenen Schreiben zieht. Sie legt ein sieben Jahre lang beiseitegelegtes Manuskript der öffentlichen Kritikrunde der Literatur-AG vor und schreibt anhand anonymer Rückmeldungen das letzte Kapitel neu. Das Verhältnis zwischen Lehrerin und Schüler endet mit einem offiziellen Abschied bei der Abschlussfeier.',
                age: '28 Jahre',
                birthday: '5. Mai',
                height: '170 cm',
                weight: '58 kg',
                bust: '38-24-38 70G',
                hobby: 'Lesen, Filme schauen',
                personality: 'Prinzipientreu, Reflektiert',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'flushed', 'worried', 'bikini']
            },
            nurse: {
                id: 'nurse',
                name: 'Schulkrankenschwester',
                title: 'Die Schulkrankenschwester, die Hilfe vermittelt',
                shortDescription: 'Eine Schulkrankenschwester, die Symptome und Akten prüft und Schüler an die passenden Anlaufstellen weiterleitet.',
                description: 'Eine Schulkrankenschwester, die erst Zustand und Termin prüft und dann einen Scherz macht. Sie erklärt konkret, wie Schüler im Schulsanitätsraum, bei der Schulberatung, bei ihrer Familie und bei Lehrkräften Hilfe bekommen. Nach Abschluss der Beratung schließt sie die Akte offiziell, damit die Absolventen ihr eigenes Leben weiterführen können.',
                age: '26 Jahre',
                birthday: '12. September',
                height: '168 cm',
                weight: '60 kg',
                bust: '38-24-38 70H',
                hobby: 'Gartenarbeit, Meditation',
                personality: 'Praktisch, Ruhig',
                expressions: ['normal', 'shy', 'angry', 'flushed', 'worried', 'tired', 'dry_smile', 'smile', 'sad', 'bikini']
            }
        },

        // ===== 포르투갈어 데이터 (Brazilian Portuguese Data) =====
        pt: {
            seyoun: {
                id: 'seyoun',
                name: 'Seoyeon',
                title: 'A presidente do grêmio que não deixa lacunas',
                shortDescription: 'A presidente do grêmio estudantil que confere com cuidado o cronograma e o registro das chaves.',
                description: 'A presidente do grêmio estudantil que mantém completos o roteiro dos eventos e os registros de uso. Até quando pede um favor, começa explicando o motivo e o horário. Agora que divide o trabalho que antes assumia sozinha, ela registra tanto o empréstimo oficial da chave do terraço quanto os próximos compromissos dos dois.',
                age: '19 anos',
                birthday: '14 de março',
                height: '165 cm',
                weight: '52 kg',
                bust: '36-23-35 70E',
                hobby: 'Música, Leitura',
                personality: 'Responsável, Cautelosa',
                expressions: ['normal', 'shy', 'very_shy', 'angry', 'sad', 'laugh', 'cry', 'pout', 'worried', 'back', 'flushed', 'bikini']
            },
            yuna: {
                id: 'yuna',
                name: 'Yuna',
                title: 'A leitora que escolhe as palavras por escrito',
                shortDescription: 'Uma leitora que escreve suas frases em marcadores e bilhetes antes de dizê-las.',
                description: 'Uma leitora que gosta de um lugar tranquilo no anexo da biblioteca. Ela não apressa nenhuma resposta e escreve com tinta lilás as frases difíceis de dizer. Ao entregar o romance que escrevia sozinha, dá à outra pessoa tempo para ler e responder.',
                age: '19 anos',
                birthday: '22 de julho',
                height: '162 cm',
                weight: '49 kg',
                bust: '34-21-34 65E',
                hobby: 'Música, Escrever romances',
                personality: 'Observadora, Cautelosa',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'bored', 'flushed', 'worried', 'laugh', 'pout', 'bikini']
            },
            dain: {
                id: 'dain',
                name: 'Dain',
                title: 'A jogadora de vôlei em busca de um futuro fora da quadra',
                shortDescription: 'Uma jogadora de vôlei que aceita qualquer desafio na hora, mas demorou a admitir a dor no joelho.',
                description: 'Uma jogadora de vôlei que leva pedra, papel e tesoura tão a sério quanto uma partida. Ela tentou ignorar a dor dizendo que estava bem, mas contou ao técnico e aos pais e marcou a fisioterapia. Agora quer testar por conta própria outro caminho além de jogar: a transmissão esportiva.',
                age: '19 anos',
                birthday: '25 de dezembro',
                height: '158 cm',
                weight: '54 kg',
                bust: '37-22-35 65H',
                hobby: 'Vôlei, Transmissão esportiva',
                personality: 'Direta, Competitiva',
                expressions: ['normal', 'shy', 'angry', 'sad', 'pain', 'laugh', 'pout', 'active', 'sweat', 'flushed', 'bikini']
            },
            teacher: {
                id: 'teacher',
                name: 'Professora',
                title: 'A professora que reescreve seu manuscrito',
                shortDescription: 'Uma professora de literatura que pede aos alunos sinais de leitura, não a resposta certa.',
                description: 'Uma professora de literatura que mantém limites claros entre as aulas, a orientação e seus próprios textos. Ela apresenta ao clube de literatura, em uma sessão pública de crítica, um manuscrito guardado por sete anos e reescreve o último capítulo com base em comentários anônimos. A relação entre professora e aluno termina com uma despedida formal na formatura.',
                age: '28 anos',
                birthday: '5 de maio',
                height: '170 cm',
                weight: '58 kg',
                bust: '38-24-38 70G',
                hobby: 'Leitura, Cinema',
                personality: 'Íntegra, Reflexiva',
                expressions: ['normal', 'smile', 'shy', 'angry', 'sad', 'flushed', 'worried', 'bikini']
            },
            nurse: {
                id: 'nurse',
                name: 'Enfermeira',
                title: 'A enfermeira que encaminha os alunos para a ajuda certa',
                shortDescription: 'Uma enfermeira escolar que confere sintomas e registros e encaminha cada aluno ao apoio adequado.',
                description: 'Uma enfermeira escolar que confere o estado do aluno e o horário da consulta antes de brincar. Ela explica de forma concreta como procurar a enfermaria, a orientação escolar, a família e os professores. Quando o acompanhamento termina, encerra oficialmente o registro e deixa cada formando seguir a própria vida.',
                age: '26 anos',
                birthday: '12 de setembro',
                height: '168 cm',
                weight: '60 kg',
                bust: '38-24-38 70H',
                hobby: 'Jardinagem, Meditação',
                personality: 'Prática, Tranquila',
                expressions: ['normal', 'shy', 'angry', 'flushed', 'worried', 'tired', 'dry_smile', 'smile', 'sad', 'bikini']
            }
        },
        zh: {
            "seyoun": {
                id: 'seyoun',
                "name": "书妍",
                "title": "不留任何空白的学生会长",
                "shortDescription": "仔细核对日程和钥匙使用登记的学生会长。",
                "description": "把活动流程和使用记录都记得一丝不苟的学生会长。就连拜托别人帮忙，也会先把理由和时间讲清楚。她正在学着和别人分担原本独自扛下的事，把正式借出的天台钥匙和两人接下来的约定一并记了下来。",
                "age": "19岁",
                "birthday": "3月14日",
                "height": "165 cm",
                "weight": "52 kg",
                "bust": "36-23-35 70E",
                "hobby": "音乐、读书",
                "personality": "负责、谨慎",
                "expressions": [
                    "normal",
                    "shy",
                    "very_shy",
                    "angry",
                    "sad",
                    "laugh",
                    "cry",
                    "pout",
                    "worried",
                    "back",
                    "flushed",
                    "climax",
                    "bikini"
                ]
            },
            "yuna": {
                id: 'yuna',
                "name": "由娜",
                "title": "用便条挑选话语的读书人",
                "shortDescription": "会先把想说的话写在书签和便条上，再开口的读书人。",
                "description": "珍惜图书馆别馆那个安静座位的读书人。她从不催着要答案，会用淡紫色墨水把难以说出口的句子写下来。当她把独自写了很久的小说交给对方时，会留出时间让对方慢慢读、慢慢回应。",
                "age": "19岁",
                "birthday": "7月22日",
                "height": "162 cm",
                "weight": "49 kg",
                "bust": "34-21-34 65E",
                "hobby": "音乐、写小说",
                "personality": "善于观察、谨慎",
                "expressions": [
                    "normal",
                    "smile",
                    "shy",
                    "angry",
                    "sad",
                    "bored",
                    "flushed",
                    "worried",
                    "laugh",
                    "pout",
                    "climax",
                    "bikini"
                ]
            },
            "dain": {
                id: 'dain',
                "name": "多因",
                "title": "寻找球场之外前路的排球队员",
                "shortDescription": "遇到挑战立刻接招，却迟迟不肯承认膝盖受伤的排球队员。",
                "description": "猜拳和打排球一样全力以赴的排球队员。她曾想用一句“我没事”把疼痛糊弄过去，最后还是告诉了教练和父母，并预约了康复治疗。如今她想为自己试一试另一条路：不只是上场比赛，也可以做体育解说。",
                "age": "19岁",
                "birthday": "12月25日",
                "height": "158 cm",
                "weight": "54 kg",
                "bust": "37-22-35 65H",
                "hobby": "排球、体育转播",
                "personality": "直率、好胜",
                "expressions": [
                    "normal",
                    "shy",
                    "angry",
                    "sad",
                    "pain",
                    "laugh",
                    "pout",
                    "active",
                    "sweat",
                    "flushed",
                    "climax",
                    "bikini"
                ]
            },
            "teacher": {
                id: 'teacher',
                "name": "班主任",
                "title": "重写自己手稿的班主任",
                "shortDescription": "希望学生拿出自己读到的东西，而不是给她“标准答案”的语文老师。",
                "description": "把授课、咨询和自己的写作划分得清清楚楚的语文老师。她把搁置了七年的手稿交给文艺部的公开合评，并根据匿名意见重写了最后一章。师生关系会在毕业典礼上以一句郑重的告别画上句号。",
                "age": "28岁",
                "birthday": "5月5日",
                "height": "170 cm",
                "weight": "58 kg",
                "bust": "38-24-38 70G",
                "hobby": "读书、看电影",
                "personality": "有原则、爱反思",
                "expressions": [
                    "normal",
                    "smile",
                    "shy",
                    "angry",
                    "sad",
                    "flushed",
                    "worried",
                    "climax",
                    "bikini"
                ]
            },
            "nurse": {
                id: 'nurse',
                "name": "保健老师",
                "title": "为学生牵线求助的保健老师",
                "shortDescription": "先确认症状和记录，再把学生引向合适求助渠道的保健老师。",
                "description": "会先确认学生的状态和就诊时间，然后才开玩笑的保健老师。她会具体地告诉学生，该怎样向保健室、心理咨询室、家人和老师求助。咨询结束后，她会正式结案，让每一位毕业生走向各自的人生。",
                "age": "26岁",
                "birthday": "9月12日",
                "height": "168 cm",
                "weight": "60 kg",
                "bust": "38-24-38 70H",
                "hobby": "园艺、冥想",
                "personality": "务实、沉稳",
                "expressions": [
                    "normal",
                    "shy",
                    "angry",
                    "flushed",
                    "worried",
                    "tired",
                    "dry_smile",
                    "smile",
                    "sad",
                    "climax",
                    "bikini"
                ]
            }
        }
    ,
        'zh-tw': {
            "seyoun": {
                id: 'seyoun',
                "name": "書妍",
                "title": "不留任何空白的學生會長",
                "shortDescription": "仔細核對日程和鑰匙使用登記的學生會長。",
                "description": "把活動流程和使用記錄都記得一絲不苟的學生會長。就連拜託別人幫忙，也會先把理由和時間講清楚。她正在學著和別人分擔原本獨自扛下的事，把正式借出的天台鑰匙和兩人接下來的約定一併記了下來。",
                "age": "19歲",
                "birthday": "3月14日",
                "height": "165 cm",
                "weight": "52 kg",
                "bust": "36-23-35 70E",
                "hobby": "音樂、讀書",
                "personality": "負責、謹慎",
                "expressions": [
                    "normal",
                    "shy",
                    "very_shy",
                    "angry",
                    "sad",
                    "laugh",
                    "cry",
                    "pout",
                    "worried",
                    "back",
                    "flushed",
                    "climax",
                    "bikini"
                ]
            },
            "yuna": {
                id: 'yuna',
                "name": "由娜",
                "title": "用便條挑選話語的讀書人",
                "shortDescription": "會先把想說的話寫在書籤和便條上，再開口的讀書人。",
                "description": "珍惜圖書館別館那個安靜座位的讀書人。她從不催著要答案，會用淡紫色墨水把難以說出口的句子寫下來。當她把獨自寫了很久的小說交給對方時，會留出時間讓對方慢慢讀、慢慢回應。",
                "age": "19歲",
                "birthday": "7月22日",
                "height": "162 cm",
                "weight": "49 kg",
                "bust": "34-21-34 65E",
                "hobby": "音樂、寫小說",
                "personality": "善於觀察、謹慎",
                "expressions": [
                    "normal",
                    "smile",
                    "shy",
                    "angry",
                    "sad",
                    "bored",
                    "flushed",
                    "worried",
                    "laugh",
                    "pout",
                    "climax",
                    "bikini"
                ]
            },
            "dain": {
                id: 'dain',
                "name": "多因",
                "title": "尋找球場之外前路的排球隊員",
                "shortDescription": "遇到挑戰立刻接招，卻遲遲不肯承認膝蓋受傷的排球隊員。",
                "description": "猜拳和打排球一樣全力以赴的排球隊員。她曾想用一句“我沒事”把疼痛糊弄過去，最後還是告訴了教練和父母，並預約了康復治療。如今她想為自己試一試另一條路：不只是上場比賽，也可以做體育解說。",
                "age": "19歲",
                "birthday": "12月25日",
                "height": "158 cm",
                "weight": "54 kg",
                "bust": "37-22-35 65H",
                "hobby": "排球、體育轉播",
                "personality": "直率、好勝",
                "expressions": [
                    "normal",
                    "shy",
                    "angry",
                    "sad",
                    "pain",
                    "laugh",
                    "pout",
                    "active",
                    "sweat",
                    "flushed",
                    "climax",
                    "bikini"
                ]
            },
            "teacher": {
                id: 'teacher',
                "name": "班主任",
                "title": "重寫自己手稿的班主任",
                "shortDescription": "希望學生拿出自己讀到的東西，而不是給她“標準答案”的語文老師。",
                "description": "把授課、諮詢和自己的寫作劃分得清清楚楚的語文老師。她把擱置了七年的手稿交給文藝部的公開合評，並根據匿名意見重寫了最後一章。師生關係會在畢業典禮上以一句鄭重的告別畫上句號。",
                "age": "28歲",
                "birthday": "5月5日",
                "height": "170 cm",
                "weight": "58 kg",
                "bust": "38-24-38 70G",
                "hobby": "讀書、看電影",
                "personality": "有原則、愛反思",
                "expressions": [
                    "normal",
                    "smile",
                    "shy",
                    "angry",
                    "sad",
                    "flushed",
                    "worried",
                    "climax",
                    "bikini"
                ]
            },
            "nurse": {
                id: 'nurse',
                "name": "保健老師",
                "title": "為學生牽線求助的保健老師",
                "shortDescription": "先確認症狀和記錄，再把學生引向合適求助管道的保健老師。",
                "description": "會先確認學生的狀態和就診時間，然後才開玩笑的保健老師。她會具體地告訴學生，該怎樣向保健室、心理諮詢室、家人和老師求助。諮詢結束後，她會正式結案，讓每一位畢業生走向各自的人生。",
                "age": "26歲",
                "birthday": "9月12日",
                "height": "168 cm",
                "weight": "60 kg",
                "bust": "38-24-38 70H",
                "hobby": "園藝、冥想",
                "personality": "務實、沉穩",
                "expressions": [
                    "normal",
                    "shy",
                    "angry",
                    "flushed",
                    "worried",
                    "tired",
                    "dry_smile",
                    "smile",
                    "sad",
                    "climax",
                    "bikini"
                ]
            }
        }
    };
GalleryData.expressions = {
        // 한국어 표정 이름
        ko: {
            normal: '기본',      // 기본 표정
            shy: '수줍음',       // 수줍은 표정
            very_shy: '몹시 수줍음',     // 약한 수줍음보다 더한 표정
            angry: '화남',       // 화난 표정
            sad: '슬픔',         // 슬픈 표정
            pain: '통증',
            laugh: '웃음',       // 웃는 표정
            cry: '울음',         // 우는 표정
            pout: '삐짐',        // 삐친 표정
            worried: '걱정',     // 걱정하는 표정
            tired: '피곤함',
            dry_smile: '쓴웃음',
            back: '뒷모습',      // 뒷모습
            smile: '미소',       // 미소짓는 표정
            bored: '지루함',     // 지루해하는 표정
            active: '활발',      // 활발한 표정
            sweat: '땀 흘림',     // 땀에 젖은 표정
            flushed: '달아오름',
            climax: '절정',
            bikini: '???',       // 특별 표정 라벨 (호감도 100 + 프리토킹 30회 해금). 미스터리 연출 위해 '???' 사용 — 해금 전까지 무엇인지 숨김
            awkward: '어색함'
        },

        // 영어 표정 이름
        en: {
            normal: 'Normal',
            shy: 'Shy',
            very_shy: 'Very shy',
            angry: 'Angry',
            sad: 'Sad',
            pain: 'Pain',
            laugh: 'Laugh',
            cry: 'Cry',
            pout: 'Pout',
            worried: 'Worried',
            tired: 'Tired',
            dry_smile: 'Dry Smile',
            back: 'Rear View',
            smile: 'Smile',
            bored: 'Bored',
            active: 'Active',
            sweat: 'Sweaty',
            flushed: 'Flushed',
            climax: 'Climax',
            bikini: '???',
            awkward: 'Awkward'
        },

        // 스페인어 표정 이름
        es: {
            normal: 'Normal',
            shy: 'Tímida',
            very_shy: 'Más tímida',
            angry: 'Enojada',
            sad: 'Triste',
            pain: 'Dolor',
            laugh: 'Risa',
            cry: 'Llanto',
            pout: 'Puchero',
            worried: 'Preocupada',
            tired: 'Cansada',
            dry_smile: 'Sonrisa irónica',
            back: 'Espalda',
            smile: 'Sonrisa',
            bored: 'Aburrida',
            active: 'Activa',
            sweat: 'Sudorosa',
            flushed: 'Sonrojada',
            climax: 'Clímax',
            bikini: '???',
            awkward: 'Incómoda'
        },

        // 일본어 표정 이름
        ja: {
            normal: '普段',
            shy: '照れ',
            very_shy: '強い照れ',
            angry: '怒り',
            sad: '悲しみ',
            pain: '痛み',
            laugh: '笑い',
            cry: '泣き顔',
            pout: 'ふくれっ面',
            worried: '心配',
            tired: '疲れ',
            dry_smile: '苦笑い',
            back: '後ろ姿',
            smile: '微笑み',
            bored: '退屈',
            active: '元気',
            sweat: '汗',
            flushed: '火照り',
            climax: '絶頂',
            bikini: '???',
            awkward: '気まずい'
        },

        // 프랑스어 표정 이름
        fr: {
            normal: 'Normale',
            shy: 'Timide',
            very_shy: 'Très timide',
            angry: 'En colère',
            sad: 'Triste',
            pain: 'Douleur',
            laugh: 'Rieuse',
            cry: 'En pleurs',
            pout: 'Boudeuse',
            worried: 'Inquiète',
            tired: 'Fatiguée',
            dry_smile: 'Sourire en coin',
            back: 'De dos',
            smile: 'Souriante',
            bored: 'Ennuyée',
            active: 'Dynamique',
            sweat: 'En sueur',
            flushed: 'Rougissante',
            climax: 'Orgasme',
            bikini: '???',
            awkward: 'Gênée'
        },

        // 독일어 표정 이름
        de: {
            normal: 'Normal',
            shy: 'Schüchtern',
            very_shy: 'Sehr schüchtern',
            angry: 'Wütend',
            sad: 'Traurig',
            pain: 'Schmerz',
            laugh: 'Lachen',
            cry: 'Weinen',
            pout: 'Schmollen',
            worried: 'Besorgt',
            tired: 'Müde',
            dry_smile: 'Trockenes Lächeln',
            back: 'Rückansicht',
            smile: 'Lächeln',
            bored: 'Gelangweilt',
            active: 'Aktiv',
            sweat: 'Verschwitzt',
            flushed: 'Errötet',
            climax: 'Höhepunkt',
            bikini: '???',
            awkward: 'Verlegen'
        },

        // 포르투갈어 표정 이름
        pt: {
            normal: 'Normal',
            shy: 'Tímida',
            very_shy: 'Mais tímida',
            angry: 'Brava',
            sad: 'Triste',
            pain: 'Dor',
            laugh: 'Rindo',
            cry: 'Chorando',
            pout: 'Emburrada',
            worried: 'Preocupada',
            tired: 'Cansada',
            dry_smile: 'Sorriso irônico',
            back: 'De costas',
            smile: 'Sorrindo',
            bored: 'Entediada',
            active: 'Animada',
            sweat: 'Suada',
            flushed: 'Corada',
            climax: 'Clímax',
            bikini: '???',
            awkward: 'Sem jeito'
        },
        zh: {
            "normal": "普通",
            "shy": "害羞",
            "very_shy": "更害羞",
            "angry": "生气",
            "sad": "难过",
            "pain": "疼痛",
            "laugh": "大笑",
            "cry": "哭泣",
            "pout": "闹别扭",
            "worried": "担心",
            "tired": "疲惫",
            "dry_smile": "苦笑",
            "back": "背影",
            "smile": "微笑",
            "bored": "无聊",
            "active": "活泼",
            "sweat": "出汗",
            "flushed": "脸红",
            "climax": "高潮",
            "bikini": "???",
            "awkward": "尴尬"
        }
    ,
        'zh-tw': {
            "normal": "普通",
            "shy": "害羞",
            "very_shy": "更害羞",
            "angry": "生氣",
            "sad": "難過",
            "pain": "疼痛",
            "laugh": "大笑",
            "cry": "哭泣",
            "pout": "鬧彆扭",
            "worried": "擔心",
            "tired": "疲憊",
            "dry_smile": "苦笑",
            "back": "背影",
            "smile": "微笑",
            "bored": "無聊",
            "active": "活潑",
            "sweat": "出汗",
            "flushed": "臉紅",
            "climax": "高潮",
            "bikini": "???",
            "awkward": "尷尬"
        }
    };
GalleryData.cg = {
        ko: [
            {"id":"event_haeun_trust","name":"제가 부탁했어요","character":"하은","description":"방송실 앞에서 서류 상자를 끌어당기며 주인공을 두둔하는 하은","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"하은 신뢰 8 이상으로 5일차 점심에 하은이 두둔하는 장면 보기"},
            {"id":"event_haeun_reputation","name":"교문 앞의 해명","character":"하은","description":"교문 앞에서 전날 대화가 불편했던 이유를 말하는 하은","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"하은 신뢰가 음수일 때 4일차 아침의 평판 해명 장면 보기"},
            {
                id: 'nurse_home_event1',
                name: '주원의 집에서 맞은 아침',
                character: '보건선생님',
                description: '졸업 5년 뒤 다시 만나 몇 달간 주말을 보낸 두 성인이 함께 맞은 아침',
                file: 'assets/images/background/nurse_home_event1.png',
                thumbnail: 'assets/images/background/nurse_home_event1.png'
            },
            {
                id: 'dain_hurt_event1',
                name: '다인의 부상',
                character: '다인',
                description: '체육관에서 무릎을 다친 다인',
                file: 'assets/images/background/dain_hurt_event1.png',
                thumbnail: 'assets/images/background/dain_hurt_event1.png'
            },
            {
                id: 'dain_depression_event1',
                name: '다인의 눈물',
                character: '다인',
                description: '어두운 체육관에서 혼자 울고 있는 다인',
                file: 'assets/images/background/dain_depression_event1.png',
                thumbnail: 'assets/images/background/dain_depression_event1.png'
            },
            {
                id: 'ending_perfect_seoyeon',
                unlockHint: "서연 퍼펙트 엔딩 도달"
            ,
                name: '서연과의 약속',
                character: '서연',
                description: '옥상 화분을 함께 정리한 뒤, 서연이 열린 문 앞에서 내일 약속을 남긴 순간',
                file: 'assets/images/background/ending_perfect_seoyeon.png',
                thumbnail: 'assets/images/background/ending_perfect_seoyeon.png'
            },
            {
                id: 'ending_perfect_yuna',
                unlockHint: "유나 퍼펙트 엔딩 도달"
            ,
                name: '유나의 대답',
                character: '유나',
                description: '도서관 별관에서 소설을 건넨 유나가 한 뼘 앞에서 허락을 기다린 순간',
                file: 'assets/images/background/ending_perfect_yuna.png',
                thumbnail: 'assets/images/background/ending_perfect_yuna.png'
            },
            {
                id: 'ending_perfect_dain',
                unlockHint: "다인 퍼펙트 엔딩 도달"
            ,
                name: '다인의 승리',
                character: '다인',
                description: '체육관에서 먼저 허락을 묻고 다친 무릎에 힘을 싣지 않은 채 안긴 순간',
                file: 'assets/images/background/ending_perfect_dain.png',
                thumbnail: 'assets/images/background/ending_perfect_dain.png'
            },
            {
                id: 'ending_bittersweet',
                unlockHint: "비터스위트 엔딩 도달"
            ,
                name: '빗속의 이별',
                character: null,
                description: '비 오는 학교 정문, 우산 아래 혼자 서서 멀어지는 뒷모습을 바라보다',
                file: 'assets/images/background/ending_bittersweet.png',
                thumbnail: 'assets/images/background/ending_bittersweet.png'
            },
            {
                id: 'ending_true_teacher',
                unlockHint: "담임선생님 트루러브 엔딩 도달"
            ,
                name: '다음 주의 약속',
                character: '담임선생님',
                description: '졸업 4년 뒤 우연히 다시 만난 두 성인이 카페에서 다음 약속을 묻는 순간',
                file: 'assets/images/background/ending_true_teacher.png',
                thumbnail: 'assets/images/background/ending_true_teacher.png'
            },
            {
                id: 'ending_true_nurse',
                unlockHint: "보건선생님 트루러브 엔딩 도달"
            ,
                name: '안전한 곳',
                character: '보건선생님',
                description: '졸업 4년 뒤 다시 만나 석 달간 약속을 이어 온 두 성인이 함께 영화를 본 밤',
                file: 'assets/images/background/ending_true_nurse.png',
                thumbnail: 'assets/images/background/ending_true_nurse.png'
            },
            {
                id: 'ending_harem',
                unlockHint: "엇갈린 대답 엔딩 도달"
            ,
                name: '엇갈린 대답',
                character: null,
                description: '세 사람 앞에서 솔직한 대답과 각자의 경계를 확인한 순간',
                file: 'assets/images/background/ending_harem.png',
                thumbnail: 'assets/images/background/ending_harem.png'
            },
            {
                id: 'ending_alone',
                unlockHint: "혼자 엔딩 도달"
            ,
                name: '혼자 남은 방',
                character: null,
                description: '어두운 방, 꺼진 휴대폰, 창밖의 가로등.',
                file: 'assets/images/background/ending_alone.png',
                thumbnail: 'assets/images/background/ending_alone.png'
            },
            {
                id: 'ending_friend',
                unlockHint: "친구 엔딩 도달"
            ,
                name: '우리들의 졸업사진',
                character: null,
                description: '졸업식 날, 교실에서 찍은 다섯 명의 단체 셀카',
                file: 'assets/images/background/ending_friend.png',
                thumbnail: 'assets/images/background/ending_friend.png'
            },
            { id: 'ending_true_seoyeon', name: '서연의 방', character: '서연', description: '서연의 방에서 컵 두 개를 사이에 두고 화분 받침 아래 접은 문장을 남겨 둔 밤', file: 'assets/images/background/ending_true_seoyeon.png', thumbnail: 'assets/images/background/ending_true_seoyeon.png',
                unlockHint: "서연 트루 엔딩 도달"
            },
            { id: 'ending_true_yuna', name: '옥상의 별', character: '유나', description: '옥상 난간에 나란히 앉아 야경과 초승달을 바라보는 밤', file: 'assets/images/background/ending_true_yuna.png', thumbnail: 'assets/images/background/ending_true_yuna.png',
                unlockHint: "유나 트루 엔딩 도달"
            },
            { id: 'ending_true_dain', name: '다인의 다음 약속', character: '다인', description: '병원 예약을 마친 다인이 체육관 벤치 옆자리를 비워 두고 답을 기다리는 순간', file: 'assets/images/background/ending_true_dain.png', thumbnail: 'assets/images/background/ending_true_dain.png',
                unlockHint: "다인 트루 엔딩 도달"
            },
            { id: 'ending_good_seoyeon', name: '공원의 두 사람', character: '서연', description: '해 질 녘 공원길에서 발맞춰 걸으며 다음에 만날 시간과 장소를 정한 순간', file: 'assets/images/background/ending_good_seoyeon.png', thumbnail: 'assets/images/background/ending_good_seoyeon.png',
                unlockHint: "서연 굿 엔딩 도달"
            },
            { id: 'ending_good_yuna', name: '옥상의 다음 장', character: '유나', description: '운동장 스피커가 꺼진 뒤에도 같은 난간 앞에 남아 다음 책갈피를 고른 순간', file: 'assets/images/background/ending_good_yuna.png', thumbnail: 'assets/images/background/ending_good_yuna.png',
                unlockHint: "유나 굿 엔딩 도달"
            },
            { id: 'ending_good_dain', name: '교문 앞 인사', character: '다인', description: '노을 진 교문 앞에서 다인이 주먹을 내밀고 대답을 기다리는 순간', file: 'assets/images/background/ending_good_dain.png', thumbnail: 'assets/images/background/ending_good_dain.png',
                unlockHint: "다인 굿 엔딩 도달"
            },
            { id: 'ending_confess_fail_seoyeon', name: '서연의 대답', character: '서연', description: '노을 진 공원에서 끝까지 들은 뒤 지금은 아니라고 분명히 답하는 서연', file: 'assets/images/background/ending_confess_fail_seoyeon.png', thumbnail: 'assets/images/background/ending_confess_fail_seoyeon.png',
                unlockHint: "서연에게 고백 거절당하기"
            },
            { id: 'ending_confess_fail_yuna', name: '유나의 대답', character: '유나', description: '공원 출구까지 나란히 걸은 뒤 그 마음을 받을 수 없다고 답하는 유나', file: 'assets/images/background/ending_confess_fail_yuna.png', thumbnail: 'assets/images/background/ending_confess_fail_yuna.png',
                unlockHint: "유나에게 고백 거절당하기"
            },
            { id: 'ending_confess_fail_dain', name: '다인의 대답', character: '다인', description: '눈가를 닦은 뒤 친구로 남고 싶다고 분명히 말하는 다인', file: 'assets/images/background/ending_confess_fail_dain.png', thumbnail: 'assets/images/background/ending_confess_fail_dain.png',
                unlockHint: "다인에게 고백 거절당하기"
            },
            { id: 'ending_mayhem', name: '읽음 뒤의 거리', character: null, description: '답하지 못한 세 대화방과 각자 다른 방향으로 멀어진 세 사람', file: 'assets/images/background/ending_mayhem.png', thumbnail: 'assets/images/background/ending_mayhem.png',
                unlockHint: "양다리 들키기"
            },
            { id: 'event_temptation_seoyeon', name: '돌아갈 틈', character: '서연', description: '밤바람이 부는 옥상에서 서연이 망설임 없이 손을 내밀며 대답을 기다린 순간', file: 'assets/images/background/event_temptation_seoyeon.png', thumbnail: 'assets/images/background/event_temptation_seoyeon.png',
                unlockHint: "4일차에 라이벌 서연의 제안을 받아들이기"
            },
            { id: 'event_temptation_yuna', name: '숨을 곳 없는 거리', character: '유나', description: '낡은 도서관 은신처에서 유나가 책장에 손을 짚고 물러서지 않은 채 대답을 기다린 순간', file: 'assets/images/background/event_temptation_yuna.png', thumbnail: 'assets/images/background/event_temptation_yuna.png',
                unlockHint: "4일차에 라이벌 유나의 제안을 받아들이기"
            },
            { id: 'event_temptation_dain', name: '불 꺼진 체육관', character: '다인', description: '훈련이 끝난 어두운 체육관에서 다인이 공을 낮춘 채 한 걸음 다가온 순간', file: 'assets/images/background/event_temptation_dain.png', thumbnail: 'assets/images/background/event_temptation_dain.png',
                unlockHint: "4일차에 라이벌 다인의 제안을 받아들이기"
            },
            { id: 'ending_bittersweet_teacher', name: '돌아온 편지', character: '담임선생님', description: '졸업식 뒤 빈 교실, 담임선생님이 추천서와 편지를 책상 위에 돌려놓고 작별을 택한 순간', file: 'assets/images/background/ending_bittersweet_teacher.png', thumbnail: 'assets/images/background/ending_bittersweet_teacher.png',
                unlockHint: "담임선생님 비터스위트 엔딩 도달"
            },
            { id: 'ending_bittersweet_nurse', name: '상담 종료', character: '보건선생님', description: '상담 기록과 연락처 쪽지가 책상 위로 돌아오고 보건실 문이 닫히기 직전에 남은 마지막 인사', file: 'assets/images/background/ending_bittersweet_nurse.png', thumbnail: 'assets/images/background/ending_bittersweet_nurse.png',
                unlockHint: "보건선생님 비터스위트 엔딩 도달"
            },
            { id: 'ending_good_teacher', name: '졸업식의 작별', character: '담임선생님', description: '졸업식 날 추천서와 합평본을 건넨 뒤, 복도 창가에서 졸업생들을 배웅하는 담임선생님', file: 'assets/images/background/ending_good_teacher.png', thumbnail: 'assets/images/background/ending_good_teacher.png',
                unlockHint: "담임선생님 굿 엔딩 도달"
            },
            { id: 'ending_good_nurse', name: '마지막 확인', character: '보건선생님', description: '졸업식 날 상담 기록을 마무리하고 졸업생과 가볍게 인사를 나누는 보건선생님', file: 'assets/images/background/ending_good_nurse.png', thumbnail: 'assets/images/background/ending_good_nurse.png',
                unlockHint: "보건선생님 굿 엔딩 도달"
            },
            { id: 'ending_perfect_teacher', name: '벚꽃 아래 꽃다발', character: '담임선생님', description: '졸업 4년 뒤 다시 만난 두 성인. 벚꽃 테라스에서 작가가 된 혜란이 꽃다발을 건네는 순간', file: 'assets/images/background/ending_perfect_teacher.png', thumbnail: 'assets/images/background/ending_perfect_teacher.png',
                unlockHint: "담임선생님 퍼펙트 엔딩 도달"
            },
            { id: 'ending_perfect_nurse', name: '함께 맞은 아침', character: '보건선생님', description: '졸업 5년 뒤 다시 만나 몇 달간 약속을 이어 온 두 성인이 함께 맞은 아침', file: 'assets/images/background/ending_perfect_nurse.png', thumbnail: 'assets/images/background/ending_perfect_nurse.png',
                unlockHint: "보건선생님 퍼펙트 엔딩 도달"
            }
        ],
        en: [
            {"id":"event_haeun_trust","name":"I Asked for Help","character":"Haeun","description":"Haeun pulls the box of paperwork closer and speaks in the protagonist’s defense outside the broadcasting room","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"See Haeun defend the protagonist at lunch on Day 5 with her trust at 8 or above"},
            {"id":"event_haeun_reputation","name":"An Explanation at the Gate","character":"Haeun","description":"Haeun explains at the school gate why yesterday’s conversation made her uncomfortable","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"Reach the reputation clarification on the morning of Day 4 with Haeun’s trust below zero"},
            {
                id: 'nurse_home_event1',
                name: 'Morning at Juwon\'s Home',
                character: 'School Nurse',
                description: 'A morning shared by two adults who reunited five years after graduation and spent several months seeing each other on weekends',
                file: 'assets/images/background/nurse_home_event1.png',
                thumbnail: 'assets/images/background/nurse_home_event1.png'
            },
            {
                id: 'dain_hurt_event1',
                name: 'Dain\'s Injury',
                character: 'Dain',
                description: 'Dain suffers a knee injury in the gym',
                file: 'assets/images/background/dain_hurt_event1.png',
                thumbnail: 'assets/images/background/dain_hurt_event1.png'
            },
            {
                id: 'dain_depression_event1',
                name: 'Dain\'s Tears',
                character: 'Dain',
                description: 'Dain crying alone in the darkened gym',
                file: 'assets/images/background/dain_depression_event1.png',
                thumbnail: 'assets/images/background/dain_depression_event1.png'
            },
            { id: 'ending_perfect_seoyeon', name: 'A Promise with Seoyeon', character: 'Seoyeon', description: 'After they finish tending the rooftop planters, Seoyeon leaves a promise for tomorrow by the open door', file: 'assets/images/background/ending_perfect_seoyeon.png', thumbnail: 'assets/images/background/ending_perfect_seoyeon.png',
                unlockHint: "Reach Seoyeon's Perfect Ending"
            },
            { id: 'ending_perfect_yuna', name: 'Yuna\'s Answer', character: 'Yuna', description: 'After handing over her novel in the library annex, Yuna waits a handspan away for permission', file: 'assets/images/background/ending_perfect_yuna.png', thumbnail: 'assets/images/background/ending_perfect_yuna.png',
                unlockHint: "Reach Yuna's Perfect Ending"
            },
            { id: 'ending_perfect_dain', name: 'Dain\'s Victory', character: 'Dain', description: 'In the gym, Dain asks permission first, then embraces you without putting weight on her injured knee', file: 'assets/images/background/ending_perfect_dain.png', thumbnail: 'assets/images/background/ending_perfect_dain.png',
                unlockHint: "Reach Dain's Perfect Ending"
            },
            { id: 'ending_bittersweet', name: 'Farewell in the Rain', character: null, description: 'At the school gate in the rain, standing alone beneath an umbrella and watching someone recede into the distance', file: 'assets/images/background/ending_bittersweet.png', thumbnail: 'assets/images/background/ending_bittersweet.png',
                unlockHint: "Reach the Bittersweet Ending"
            },
            { id: 'ending_true_teacher', name: 'Next Week\'s Promise', character: 'Homeroom Teacher', description: 'Four years after graduation, two adults meet again by chance and ask about their next meeting at a cafe', file: 'assets/images/background/ending_true_teacher.png', thumbnail: 'assets/images/background/ending_true_teacher.png',
                unlockHint: "Reach the Homeroom Teacher's True Love Ending"
            },
            { id: 'ending_true_nurse', name: 'A Safe Place', character: 'School Nurse', description: 'A night when two adults, reunited four years after graduation and seeing each other for three months, watch a film together', file: 'assets/images/background/ending_true_nurse.png', thumbnail: 'assets/images/background/ending_true_nurse.png',
                unlockHint: "Reach the School Nurse's True Love Ending"
            },
            { id: 'ending_harem', name: 'Different Answers', character: null, description: 'The moment an honest answer is given in front of all three and everyone\'s boundaries become clear', file: 'assets/images/background/ending_harem.png', thumbnail: 'assets/images/background/ending_harem.png',
                unlockHint: "Reach the Different Answers Ending"
            },
            { id: 'ending_alone', name: 'The Empty Room', character: null, description: 'A dark room. A switched-off phone. A streetlight outside the window.', file: 'assets/images/background/ending_alone.png', thumbnail: 'assets/images/background/ending_alone.png',
                unlockHint: "Reach the Alone Ending"
            },
            { id: 'ending_friend', name: 'Our Graduation Photo', character: null, description: 'A five-person group selfie taken in the classroom on graduation day', file: 'assets/images/background/ending_friend.png', thumbnail: 'assets/images/background/ending_friend.png',
                unlockHint: "Reach the Friend Ending"
            },
            { id: 'ending_true_seoyeon', name: 'Seoyeon\'s Room', character: 'Seoyeon', description: 'A night in Seoyeon\'s room, with two cups between them and a folded sentence left beneath a plant saucer', file: 'assets/images/background/ending_true_seoyeon.png', thumbnail: 'assets/images/background/ending_true_seoyeon.png',
                unlockHint: "Reach Seoyeon's True Ending"
            },
            { id: 'ending_true_yuna', name: 'Stars on the Rooftop', character: 'Yuna', description: 'A night sitting side by side at the rooftop railing, looking out at the city and a crescent moon', file: 'assets/images/background/ending_true_yuna.png', thumbnail: 'assets/images/background/ending_true_yuna.png',
                unlockHint: "Reach Yuna's True Ending"
            },
            { id: 'ending_true_dain', name: 'Dain\'s Next Promise', character: 'Dain', description: 'After booking her hospital appointment, Dain leaves a shoulder\'s width of space in the gym and waits for an answer', file: 'assets/images/background/ending_true_dain.png', thumbnail: 'assets/images/background/ending_true_dain.png',
                unlockHint: "Reach Dain's True Ending"
            },
            { id: 'ending_good_seoyeon', name: 'Two in the Park', character: 'Seoyeon', description: 'At dusk in the park, they match their pace and choose the time and place of their next meeting', file: 'assets/images/background/ending_good_seoyeon.png', thumbnail: 'assets/images/background/ending_good_seoyeon.png',
                unlockHint: "Reach Seoyeon's Good Ending"
            },
            { id: 'ending_good_yuna', name: 'The Rooftop\'s Next Chapter', character: 'Yuna', description: 'After the school speakers go quiet, they stay by the same railing and choose the next bookmark', file: 'assets/images/background/ending_good_yuna.png', thumbnail: 'assets/images/background/ending_good_yuna.png',
                unlockHint: "Reach Yuna's Good Ending"
            },
            { id: 'ending_good_dain', name: 'A Greeting at the School Gate', character: 'Dain', description: 'At the school gate at sunset, Dain holds out her fist and waits for an answer', file: 'assets/images/background/ending_good_dain.png', thumbnail: 'assets/images/background/ending_good_dain.png',
                unlockHint: "Reach Dain's Good Ending"
            },
            { id: 'ending_confess_fail_seoyeon', name: 'Seoyeon\'s Answer', character: 'Seoyeon', description: 'In the park at sunset, Seoyeon listens to the end and clearly says that now is not the right time', file: 'assets/images/background/ending_confess_fail_seoyeon.png', thumbnail: 'assets/images/background/ending_confess_fail_seoyeon.png',
                unlockHint: "Get rejected by Seoyeon"
            },
            { id: 'ending_confess_fail_yuna', name: 'Yuna\'s Answer', character: 'Yuna', description: 'After walking side by side to the park exit, Yuna says that she cannot return those feelings', file: 'assets/images/background/ending_confess_fail_yuna.png', thumbnail: 'assets/images/background/ending_confess_fail_yuna.png',
                unlockHint: "Get rejected by Yuna"
            },
            { id: 'ending_confess_fail_dain', name: 'Dain\'s Answer', character: 'Dain', description: 'After wiping her eyes, Dain clearly says that she wants them to remain friends', file: 'assets/images/background/ending_confess_fail_dain.png', thumbnail: 'assets/images/background/ending_confess_fail_dain.png',
                unlockHint: "Get rejected by Dain"
            },
            { id: 'ending_mayhem', name: 'Distance After the Read Receipts', character: null, description: 'Three unanswered chats and three people walking away in different directions', file: 'assets/images/background/ending_mayhem.png', thumbnail: 'assets/images/background/ending_mayhem.png',
                unlockHint: "Get caught two-timing"
            },
            { id: 'event_temptation_seoyeon', name: 'No Way Back', character: 'Seoyeon', description: 'On the windy rooftop at night, Seoyeon extends her hand without hesitation and waits for an answer', file: 'assets/images/background/event_temptation_seoyeon.png', thumbnail: 'assets/images/background/event_temptation_seoyeon.png',
                unlockHint: "Accept rival Seoyeon\'s offer on Day 4"
            },
            { id: 'event_temptation_yuna', name: 'Nowhere Left to Hide', character: 'Yuna', description: 'In the old library hideout, Yuna braces a hand against the shelf and waits for an answer without backing away', file: 'assets/images/background/event_temptation_yuna.png', thumbnail: 'assets/images/background/event_temptation_yuna.png',
                unlockHint: "Accept rival Yuna\'s offer on Day 4"
            },
            { id: 'event_temptation_dain', name: 'The Darkened Gym', character: 'Dain', description: 'After practice, Dain steps closer in the darkened gym with the ball lowered', file: 'assets/images/background/event_temptation_dain.png', thumbnail: 'assets/images/background/event_temptation_dain.png',
                unlockHint: "Accept rival Dain\'s offer on Day 4"
            },
            { id: 'ending_bittersweet_teacher', name: 'The Returned Letter', character: 'Homeroom Teacher', description: 'After graduation in an empty classroom, the homeroom teacher leaves the recommendation and letter on the desk and chooses goodbye', file: 'assets/images/background/ending_bittersweet_teacher.png', thumbnail: 'assets/images/background/ending_bittersweet_teacher.png',
                unlockHint: "Reach the Homeroom Teacher\'s Bittersweet Ending"
            },
            { id: 'ending_bittersweet_nurse', name: 'Closing the File', character: 'School Nurse', description: 'The counseling record and contact note are returned to the desk, leaving one last goodbye before the nurse\'s office door closes', file: 'assets/images/background/ending_bittersweet_nurse.png', thumbnail: 'assets/images/background/ending_bittersweet_nurse.png',
                unlockHint: "Reach the School Nurse\'s Bittersweet Ending"
            },
            { id: 'ending_good_teacher', name: 'A Graduation Farewell', character: 'Homeroom Teacher', description: 'After handing over a recommendation and the critique copy on graduation day, the homeroom teacher sees the graduates off from the hallway window', file: 'assets/images/background/ending_good_teacher.png', thumbnail: 'assets/images/background/ending_good_teacher.png',
                unlockHint: "Reach the Homeroom Teacher's Good Ending"
            },
            { id: 'ending_good_nurse', name: 'The Final Check-in', character: 'School Nurse', description: 'On graduation day, the school nurse closes the counseling record and briefly says goodbye to the graduate', file: 'assets/images/background/ending_good_nurse.png', thumbnail: 'assets/images/background/ending_good_nurse.png',
                unlockHint: "Reach the School Nurse's Good Ending"
            },
            { id: 'ending_perfect_teacher', name: 'A Bouquet Beneath the Cherry Blossoms', character: 'Homeroom Teacher', description: 'Four years after graduation, two adults meet again and the published author presents a celebratory bouquet on a cherry-blossom terrace', file: 'assets/images/background/ending_perfect_teacher.png', thumbnail: 'assets/images/background/ending_perfect_teacher.png',
                unlockHint: "Reach the Homeroom Teacher's Perfect Ending"
            },
            { id: 'ending_perfect_nurse', name: 'Morning Together', character: 'School Nurse', description: 'A morning shared by two adults who reunited five years after graduation and kept seeing each other for several months', file: 'assets/images/background/ending_perfect_nurse.png', thumbnail: 'assets/images/background/ending_perfect_nurse.png',
                unlockHint: "Reach the School Nurse's Perfect Ending"
            }
        ],
        es: [
            {"id":"event_haeun_trust","name":"Yo pedí ayuda","character":"Haeun","description":"Haeun acerca la caja de documentos y defiende al protagonista frente a la sala de radio","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"Ve a Haeun defender al protagonista al mediodía del día 5 con su confianza en 8 o más"},
            {"id":"event_haeun_reputation","name":"Una explicación en la entrada","character":"Haeun","description":"Haeun explica en la entrada de la escuela por qué la conversación de ayer la incomodó","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"Llega a la aclaración sobre tu reputación la mañana del día 4 con la confianza de Haeun por debajo de cero"},
            {
                id: 'nurse_home_event1',
                name: 'Una mañana en casa de Juwon',
                character: 'Enfermera',
                description: 'La mañana que comparten dos adultos que se reencontraron cinco años después de graduarse y pasaron varios meses viéndose los fines de semana',
                file: 'assets/images/background/nurse_home_event1.png',
                thumbnail: 'assets/images/background/nurse_home_event1.png'
            },
            {
                id: 'dain_hurt_event1',
                name: 'Lesión de Dain',
                character: 'Dain',
                description: 'Dain sufre una lesión de rodilla en el gimnasio',
                file: 'assets/images/background/dain_hurt_event1.png',
                thumbnail: 'assets/images/background/dain_hurt_event1.png'
            },
            {
                id: 'dain_depression_event1',
                name: 'Las lágrimas de Dain',
                character: 'Dain',
                description: 'Dain llora sola en el gimnasio a oscuras',
                file: 'assets/images/background/dain_depression_event1.png',
                thumbnail: 'assets/images/background/dain_depression_event1.png'
            },
            { id: 'ending_perfect_seoyeon', name: 'Una promesa con Seoyeon', character: 'Seoyeon', description: 'Después de ordenar juntos las macetas de la azotea, Seoyeon deja junto a la puerta abierta una promesa para el día siguiente', file: 'assets/images/background/ending_perfect_seoyeon.png', thumbnail: 'assets/images/background/ending_perfect_seoyeon.png',
                unlockHint: "Alcanza el final perfecto de Seoyeon"
            },
            { id: 'ending_perfect_yuna', name: 'La respuesta de Yuna', character: 'Yuna', description: 'Tras entregar su novela en el anexo de la biblioteca, Yuna espera una respuesta a un palmo de distancia', file: 'assets/images/background/ending_perfect_yuna.png', thumbnail: 'assets/images/background/ending_perfect_yuna.png',
                unlockHint: "Alcanza el final perfecto de Yuna"
            },
            { id: 'ending_perfect_dain', name: 'La victoria de Dain', character: 'Dain', description: 'En el gimnasio, Dain pide permiso antes de abrazarte sin apoyar el peso en la rodilla lesionada', file: 'assets/images/background/ending_perfect_dain.png', thumbnail: 'assets/images/background/ending_perfect_dain.png',
                unlockHint: "Alcanza el final perfecto de Dain"
            },
            { id: 'ending_bittersweet', name: 'Despedida bajo la lluvia', character: null, description: 'Frente a la escuela bajo la lluvia, a solas bajo un paraguas, contemplando cómo alguien se aleja', file: 'assets/images/background/ending_bittersweet.png', thumbnail: 'assets/images/background/ending_bittersweet.png',
                unlockHint: "Alcanza el final agridulce"
            },
            { id: 'ending_true_teacher', name: 'La promesa de la próxima semana', character: 'Profesora', description: 'Cuatro años después de la graduación, dos adultos se reencuentran por casualidad y hablan en una cafetería de su próxima cita', file: 'assets/images/background/ending_true_teacher.png', thumbnail: 'assets/images/background/ending_true_teacher.png',
                unlockHint: "Alcanza el final de amor verdadero de la profesora"
            },
            { id: 'ending_true_nurse', name: 'Un lugar seguro', character: 'Enfermera', description: 'La noche en que dos adultos, reencontrados cuatro años después de la graduación y tras tres meses de citas, ven una película juntos', file: 'assets/images/background/ending_true_nurse.png', thumbnail: 'assets/images/background/ending_true_nurse.png',
                unlockHint: "Alcanza el final de amor verdadero de la enfermera"
            },
            { id: 'ending_harem', name: 'Respuestas distintas', character: null, description: 'El momento en que, frente a las tres, se expresa una respuesta sincera y quedan claros los límites de cada persona', file: 'assets/images/background/ending_harem.png', thumbnail: 'assets/images/background/ending_harem.png',
                unlockHint: "Alcanza el final de las respuestas distintas"
            },
            { id: 'ending_alone', name: 'La habitación vacía', character: null, description: 'Una habitación oscura. Un teléfono apagado. Una farola al otro lado de la ventana.', file: 'assets/images/background/ending_alone.png', thumbnail: 'assets/images/background/ending_alone.png',
                unlockHint: "Alcanza el final en solitario"
            },
            { id: 'ending_friend', name: 'Nuestra foto de graduación', character: null, description: 'Un selfi de cinco personas tomado en el aula el día de la graduación', file: 'assets/images/background/ending_friend.png', thumbnail: 'assets/images/background/ending_friend.png',
                unlockHint: "Alcanza el final de amistad"
            },
            { id: 'ending_true_seoyeon', name: 'La habitación de Seoyeon', character: 'Seoyeon', description: 'Una noche en la habitación de Seoyeon, con dos tazas entre ambos y una frase doblada bajo el plato de una maceta', file: 'assets/images/background/ending_true_seoyeon.png', thumbnail: 'assets/images/background/ending_true_seoyeon.png',
                unlockHint: "Alcanza el final verdadero de Seoyeon"
            },
            { id: 'ending_true_yuna', name: 'Estrellas en la azotea', character: 'Yuna', description: 'Una noche sentados uno junto al otro ante la baranda de la azotea, contemplando la ciudad y la luna creciente', file: 'assets/images/background/ending_true_yuna.png', thumbnail: 'assets/images/background/ending_true_yuna.png',
                unlockHint: "Alcanza el final verdadero de Yuna"
            },
            { id: 'ending_true_dain', name: 'La próxima promesa de Dain', character: 'Dain', description: 'Después de reservar su cita en el hospital, Dain deja entre ambos un espacio del ancho de un hombro en el gimnasio y espera una respuesta', file: 'assets/images/background/ending_true_dain.png', thumbnail: 'assets/images/background/ending_true_dain.png',
                unlockHint: "Alcanza el final verdadero de Dain"
            },
            { id: 'ending_good_seoyeon', name: 'Dos personas en el parque', character: 'Seoyeon', description: 'Al atardecer en el parque, igualan el paso y deciden la hora y el lugar de su próximo encuentro', file: 'assets/images/background/ending_good_seoyeon.png', thumbnail: 'assets/images/background/ending_good_seoyeon.png',
                unlockHint: "Alcanza el buen final de Seoyeon"
            },
            { id: 'ending_good_yuna', name: 'El próximo capítulo en la azotea', character: 'Yuna', description: 'Cuando los altavoces de la escuela se apagan, ambos permanecen ante la misma baranda y eligen el próximo separador', file: 'assets/images/background/ending_good_yuna.png', thumbnail: 'assets/images/background/ending_good_yuna.png',
                unlockHint: "Alcanza el buen final de Yuna"
            },
            { id: 'ending_good_dain', name: 'Un saludo frente a la escuela', character: 'Dain', description: 'Frente a la escuela al atardecer, Dain extiende el puño y espera una respuesta', file: 'assets/images/background/ending_good_dain.png', thumbnail: 'assets/images/background/ending_good_dain.png',
                unlockHint: "Alcanza el buen final de Dain"
            },
            { id: 'ending_confess_fail_seoyeon', name: 'La respuesta de Seoyeon', character: 'Seoyeon', description: 'En el parque al atardecer, Seoyeon escucha hasta el final y deja claro que ahora no es el momento', file: 'assets/images/background/ending_confess_fail_seoyeon.png', thumbnail: 'assets/images/background/ending_confess_fail_seoyeon.png',
                unlockHint: "Ser rechazado por Seoyeon"
            },
            { id: 'ending_confess_fail_yuna', name: 'La respuesta de Yuna', character: 'Yuna', description: 'Después de caminar juntos hasta la salida del parque, Yuna dice que no puede corresponder a esos sentimientos', file: 'assets/images/background/ending_confess_fail_yuna.png', thumbnail: 'assets/images/background/ending_confess_fail_yuna.png',
                unlockHint: "Ser rechazado por Yuna"
            },
            { id: 'ending_confess_fail_dain', name: 'La respuesta de Dain', character: 'Dain', description: 'Después de secarse los ojos, Dain dice con claridad que quiere que sigan siendo amigos', file: 'assets/images/background/ending_confess_fail_dain.png', thumbnail: 'assets/images/background/ending_confess_fail_dain.png',
                unlockHint: "Ser rechazado por Dain"
            },
            { id: 'ending_mayhem', name: 'La distancia tras el visto', character: null, description: 'Tres chats sin respuesta y tres personas alejándose en direcciones distintas', file: 'assets/images/background/ending_mayhem.png', thumbnail: 'assets/images/background/ending_mayhem.png',
                unlockHint: "Deja que descubran tu doble juego"
            },
            { id: 'event_temptation_seoyeon', name: 'Sin vuelta atrás', character: 'Seoyeon', description: 'En la azotea azotada por el viento nocturno, Seoyeon tiende la mano sin vacilar y espera una respuesta', file: 'assets/images/background/event_temptation_seoyeon.png', thumbnail: 'assets/images/background/event_temptation_seoyeon.png',
                unlockHint: "Acepta la propuesta de la rival Seoyeon el día 4"
            },
            { id: 'event_temptation_yuna', name: 'Sin lugar donde esconderse', character: 'Yuna', description: 'En el escondite de la vieja biblioteca, Yuna apoya una mano en la estantería y espera una respuesta sin retroceder', file: 'assets/images/background/event_temptation_yuna.png', thumbnail: 'assets/images/background/event_temptation_yuna.png',
                unlockHint: "Acepta la propuesta de la rival Yuna el día 4"
            },
            { id: 'event_temptation_dain', name: 'El gimnasio a oscuras', character: 'Dain', description: 'Tras el entrenamiento, Dain da un paso hacia ti en el gimnasio a oscuras con el balón bajado', file: 'assets/images/background/event_temptation_dain.png', thumbnail: 'assets/images/background/event_temptation_dain.png',
                unlockHint: "Acepta la propuesta de la rival Dain el día 4"
            },
            { id: 'ending_bittersweet_teacher', name: 'La carta devuelta', character: 'Profesora', description: 'Tras la graduación, en un aula vacía, la profesora deja la recomendación y la carta sobre el escritorio y elige despedirse', file: 'assets/images/background/ending_bittersweet_teacher.png', thumbnail: 'assets/images/background/ending_bittersweet_teacher.png',
                unlockHint: "Alcanza el final Bittersweet de la profesora"
            },
            { id: 'ending_bittersweet_nurse', name: 'Consulta cerrada', character: 'Enfermera', description: 'El expediente y la nota de contacto vuelven al escritorio, dejando una última despedida antes de que se cierre la puerta de la enfermería', file: 'assets/images/background/ending_bittersweet_nurse.png', thumbnail: 'assets/images/background/ending_bittersweet_nurse.png',
                unlockHint: "Alcanza el final Bittersweet de la enfermera"
            },
            { id: 'ending_good_teacher', name: 'La despedida de la graduación', character: 'Profesora', description: 'Después de entregar la recomendación y la copia de la crítica el día de la graduación, la profesora despide a los graduados desde la ventana del pasillo', file: 'assets/images/background/ending_good_teacher.png', thumbnail: 'assets/images/background/ending_good_teacher.png',
                unlockHint: "Alcanza el buen final de la profesora"
            },
            { id: 'ending_good_nurse', name: 'La última revisión', character: 'Enfermera', description: 'El día de la graduación, la enfermera cierra el expediente de orientación y se despide brevemente del graduado', file: 'assets/images/background/ending_good_nurse.png', thumbnail: 'assets/images/background/ending_good_nurse.png',
                unlockHint: "Alcanza el buen final de la enfermera"
            },
            { id: 'ending_perfect_teacher', name: 'Un ramo bajo los cerezos', character: 'Profesora', description: 'Cuatro años después de la graduación, dos adultos se reencuentran y la autora publicada entrega un ramo de felicitación en la terraza de una cafetería con vista a los cerezos en flor', file: 'assets/images/background/ending_perfect_teacher.png', thumbnail: 'assets/images/background/ending_perfect_teacher.png',
                unlockHint: "Alcanza el final perfecto de la profesora"
            },
            { id: 'ending_perfect_nurse', name: 'Una mañana juntos', character: 'Enfermera', description: 'La mañana que comparten dos adultos que se reencontraron cinco años después de la graduación y siguieron viéndose durante varios meses', file: 'assets/images/background/ending_perfect_nurse.png', thumbnail: 'assets/images/background/ending_perfect_nurse.png',
                unlockHint: "Alcanza el final perfecto de la enfermera"
            }
        ],
        ja: [
            {"id":"event_haeun_trust","name":"私がお願いしたんです","character":"ハウン","description":"放送室の前で書類の箱を引き寄せ、主人公をかばうハウン","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"ハウンの信頼が8以上で、五日目の昼に主人公をかばう場面を見る"},
            {"id":"event_haeun_reputation","name":"校門での釈明","character":"ハウン","description":"校門で、前日の会話に居心地の悪さを感じた理由を話すハウン","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"ハウンの信頼がマイナスの状態で、四日目の朝に評判をめぐる釈明の場面を見る"},
            {
                id: 'nurse_home_event1',
                name: 'ジュウォンの家で迎えた朝',
                character: '保健室の先生',
                description: '卒業から5年後に再会し、数か月にわたって週末を共にしてきた二人の大人が迎えた朝',
                file: 'assets/images/background/nurse_home_event1.png',
                thumbnail: 'assets/images/background/nurse_home_event1.png'
            },
            {
                id: 'dain_hurt_event1',
                name: 'ダインの負傷',
                character: 'ダイン',
                description: '体育館で膝を負傷したダイン',
                file: 'assets/images/background/dain_hurt_event1.png',
                thumbnail: 'assets/images/background/dain_hurt_event1.png'
            },
            {
                id: 'dain_depression_event1',
                name: 'ダインの涙',
                character: 'ダイン',
                description: '暗い体育館で一人泣いているダイン',
                file: 'assets/images/background/dain_depression_event1.png',
                thumbnail: 'assets/images/background/dain_depression_event1.png'
            },
            { id: 'ending_perfect_seoyeon', name: 'ソヨンとの約束', character: 'ソヨン', description: '屋上の鉢植えの手入れを終え、開いたままの扉の前で「残りは明日見よう」と次の約束をした瞬間', file: 'assets/images/background/ending_perfect_seoyeon.png', thumbnail: 'assets/images/background/ending_perfect_seoyeon.png',
                unlockHint: "ソヨンのパーフェクトエンドに到達"
            },
            { id: 'ending_perfect_yuna', name: 'ユナの答え', character: 'ユナ', description: '図書館別館の秘密の屋根裏部屋で小説を手渡したユナが、「抱きしめてもいい？」と少し距離を空けたまま返事を待つ瞬間', file: 'assets/images/background/ending_perfect_yuna.png', thumbnail: 'assets/images/background/ending_perfect_yuna.png',
                unlockHint: "ユナのパーフェクトエンドに到達"
            },
            { id: 'ending_perfect_dain', name: 'ダインの勝利', character: 'ダイン', description: '体育館で「ちょっとだけ、抱きしめてもいい？」と確かめ、傷めた右膝に体重をかけないように抱きしめた瞬間', file: 'assets/images/background/ending_perfect_dain.png', thumbnail: 'assets/images/background/ending_perfect_dain.png',
                unlockHint: "ダインのパーフェクトエンドに到達"
            },
            { id: 'ending_bittersweet', name: '雨の中の別れ', character: null, description: '雨の降る校門で、一人きりで傘を差し、遠ざかる後ろ姿を見つめる', file: 'assets/images/background/ending_bittersweet.png', thumbnail: 'assets/images/background/ending_bittersweet.png',
                unlockHint: "ビタースイートエンドに到達"
            },
            { id: 'ending_true_teacher', name: '来週の約束', character: '担任の先生', description: '卒業から4年後に偶然再会し、元担任がカフェで「来週も会う？」と返事を待つ瞬間', file: 'assets/images/background/ending_true_teacher.png', thumbnail: 'assets/images/background/ending_true_teacher.png',
                unlockHint: "担任の先生のトゥルーエンドに到達"
            },
            { id: 'ending_true_nurse', name: '安心できる場所', character: '保健室の先生', description: '卒業から4年後に再会し、3か月にわたって会ってきた二人の大人。映画が終わる前にジュウォンが相手の肩にもたれて眠った夜', file: 'assets/images/background/ending_true_nurse.png', thumbnail: 'assets/images/background/ending_true_nurse.png',
                unlockHint: "保健室の先生のトゥルーエンドに到達"
            },
            { id: 'ending_harem', name: '食い違う答え', character: null, description: '三人を前に、率直な答えとそれぞれの境界線を確かめた瞬間', file: 'assets/images/background/ending_harem.png', thumbnail: 'assets/images/background/ending_harem.png',
                unlockHint: "「食い違う答え」エンドに到達"
            },
            { id: 'ending_alone', name: 'ひとりきりの部屋', character: null, description: '暗い部屋。消えたスマホ。窓の外の街灯。', file: 'assets/images/background/ending_alone.png', thumbnail: 'assets/images/background/ending_alone.png',
                unlockHint: "ひとりエンドに到達"
            },
            { id: 'ending_friend', name: '俺たちの卒業写真', character: null, description: '卒業式の日、学校の友人たちと撮った集合写真', file: 'assets/images/background/ending_friend.png', thumbnail: 'assets/images/background/ending_friend.png',
                unlockHint: "友達エンドに到達"
            },
            { id: 'ending_true_seoyeon', name: 'ソヨンの部屋', character: 'ソヨン', description: 'ソヨンの部屋で二つのカップを挟み、植木鉢の受け皿の下にある折りたたんだメモを見せ、また元に戻した夜', file: 'assets/images/background/ending_true_seoyeon.png', thumbnail: 'assets/images/background/ending_true_seoyeon.png',
                unlockHint: "ソヨンのトゥルーエンドに到達"
            },
            { id: 'ending_true_yuna', name: '屋上の星', character: 'ユナ', description: '図書館別館の秘密の屋上で三曲目を聴き、ユナがこぶし一つ分の間を空けて「寄りかかってもいい？」と返事を待つ夜', file: 'assets/images/background/ending_true_yuna.png', thumbnail: 'assets/images/background/ending_true_yuna.png',
                unlockHint: "ユナのトゥルーエンドに到達"
            },
            { id: 'ending_true_dain', name: 'ダインとの次の約束', character: 'ダイン', description: '病院の予約を入れたダインが、体育館でボールを抱え、肩幅ほどの隙間を空けて「ちょっと寄りかかってもいい？」と返事を待つ瞬間', file: 'assets/images/background/ending_true_dain.png', thumbnail: 'assets/images/background/ending_true_dain.png',
                unlockHint: "ダインのトゥルーエンドに到達"
            },
            { id: 'ending_good_seoyeon', name: '桜の道を歩く二人', character: 'ソヨン', description: '桜の散る道で歩幅を合わせ、道の向こう側で次の予定の時間と場所を決めた瞬間', file: 'assets/images/background/ending_good_seoyeon.png', thumbnail: 'assets/images/background/ending_good_seoyeon.png',
                unlockHint: "ソヨンのグッドエンドに到達"
            },
            { id: 'ending_good_yuna', name: '屋上の次のページ', character: 'ユナ', description: '校庭のスピーカーが静まったあとも同じ手すりのそばに残り、新しいページにしおりを挟んだ瞬間', file: 'assets/images/background/ending_good_yuna.png', thumbnail: 'assets/images/background/ending_good_yuna.png',
                unlockHint: "ユナのグッドエンドに到達"
            },
            { id: 'ending_good_dain', name: '校門前の挨拶', character: 'ダイン', description: '夕暮れの校門前で、ダインが拳を差し出して答えを待つ瞬間', file: 'assets/images/background/ending_good_dain.png', thumbnail: 'assets/images/background/ending_good_dain.png',
                unlockHint: "ダインのグッドエンドに到達"
            },
            { id: 'ending_confess_fail_seoyeon', name: 'ソヨンの答え', character: 'ソヨン', description: '夕暮れの公園で最後まで話を聞き、今は応えられないとはっきり伝えるソヨン', file: 'assets/images/background/ending_confess_fail_seoyeon.png', thumbnail: 'assets/images/background/ending_confess_fail_seoyeon.png',
                unlockHint: "ソヨンに告白を断られる"
            },
            { id: 'ending_confess_fail_yuna', name: 'ユナの答え', character: 'ユナ', description: '公園の出口まで並んで歩いたあと、その気持ちには応えられないと伝えるユナ', file: 'assets/images/background/ending_confess_fail_yuna.png', thumbnail: 'assets/images/background/ending_confess_fail_yuna.png',
                unlockHint: "ユナに告白を断られる"
            },
            { id: 'ending_confess_fail_dain', name: 'ダインの答え', character: 'ダイン', description: '目元を拭ったあと、友達のままでいたいとはっきり伝えるダイン', file: 'assets/images/background/ending_confess_fail_dain.png', thumbnail: 'assets/images/background/ending_confess_fail_dain.png',
                unlockHint: "ダインに告白を断られる"
            },
            { id: 'ending_mayhem', name: '既読のあとの距離', character: null, description: '好きだという言葉だけが残った三つのトークルームと、振り返らずに離れていく三人', file: 'assets/images/background/ending_mayhem.png', thumbnail: 'assets/images/background/ending_mayhem.png',
                unlockHint: "複数人への告白が発覚する"
            },
            { id: 'event_temptation_seoyeon', name: '戻れない距離', character: 'ソヨン', description: '夜風の吹く屋上で、ソヨンが迷わず手を差し出し、答えを待った瞬間', file: 'assets/images/background/event_temptation_seoyeon.png', thumbnail: 'assets/images/background/event_temptation_seoyeon.png',
                unlockHint: "4日目にライバルのソヨンの誘いを受け入れる"
            },
            { id: 'event_temptation_yuna', name: '隠れられない距離', character: 'ユナ', description: '古い図書館の隠れ家で、ユナが本棚に手をつき、一歩も引かずに答えを待った瞬間', file: 'assets/images/background/event_temptation_yuna.png', thumbnail: 'assets/images/background/event_temptation_yuna.png',
                unlockHint: "4日目にライバルのユナの誘いを受け入れる"
            },
            { id: 'event_temptation_dain', name: '消灯後の体育館', character: 'ダイン', description: '練習後の暗い体育館で、ダインがボールを下ろしたまま一歩近づいた瞬間', file: 'assets/images/background/event_temptation_dain.png', thumbnail: 'assets/images/background/event_temptation_dain.png',
                unlockHint: "4日目にライバルのダインの誘いを受け入れる"
            },
            { id: 'ending_bittersweet_teacher', name: '返された手紙', character: '担任の先生', description: '卒業式後の誰もいない教室で、担任の先生が推薦状と手紙を机に戻し、別れを選んだ瞬間', file: 'assets/images/background/ending_bittersweet_teacher.png', thumbnail: 'assets/images/background/ending_bittersweet_teacher.png',
                unlockHint: "担任の先生のBittersweetエンドに到達"
            },
            { id: 'ending_bittersweet_nurse', name: '相談終了', character: '保健室の先生', description: '相談記録と連絡先のメモが机に戻され、保健室の扉が閉じる前に最後の挨拶だけが残った瞬間', file: 'assets/images/background/ending_bittersweet_nurse.png', thumbnail: 'assets/images/background/ending_bittersweet_nurse.png',
                unlockHint: "保健室の先生のBittersweetエンドに到達"
            },
            { id: 'ending_good_teacher', name: '卒業式の別れ', character: '担任の先生', description: '卒業式の日、推薦状の控えと文芸部の合評用冊子を渡し、廊下の窓辺から卒業生を見送る担任の先生', file: 'assets/images/background/ending_good_teacher.png', thumbnail: 'assets/images/background/ending_good_teacher.png',
                unlockHint: "担任の先生のグッドエンドに到達"
            },
            { id: 'ending_good_nurse', name: '最後の確認', character: '保健室の先生', description: '卒業式の日、相談記録を終了し、卒業生と軽く挨拶を交わす保健室の先生', file: 'assets/images/background/ending_good_nurse.png', thumbnail: 'assets/images/background/ending_good_nurse.png',
                unlockHint: "保健室の先生のグッドエンドに到達"
            },
            { id: 'ending_perfect_teacher', name: '桜を見下ろすテラスの花束', character: '担任の先生', description: '卒業から4年後に再会した二人の大人。桜を見下ろすカフェテラスで、出版を祝う花束を手渡す瞬間', file: 'assets/images/background/ending_perfect_teacher.png', thumbnail: 'assets/images/background/ending_perfect_teacher.png',
                unlockHint: "担任の先生のパーフェクトエンドに到達"
            },
            { id: 'ending_perfect_nurse', name: '一緒に迎えた朝', character: '保健室の先生', description: '卒業から5年後に再会し、数か月にわたって会う約束を重ねてきた二人の大人が、一緒に迎えた朝', file: 'assets/images/background/ending_perfect_nurse.png', thumbnail: 'assets/images/background/ending_perfect_nurse.png',
                unlockHint: "保健室の先生のパーフェクトエンドに到達"
            }
        ],
        fr: [
            {"id":"event_haeun_trust","name":"C’est moi qui ai demandé","character":"Haeun","description":"Devant la salle radio, Haeun rapproche la caisse de documents et prend la défense du protagoniste","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"Voir Haeun défendre le protagoniste à midi au jour 5 avec une confiance de 8 ou plus"},
            {"id":"event_haeun_reputation","name":"Une explication au portail","character":"Haeun","description":"Au portail de l’école, Haeun explique ce qui l’a mise mal à l’aise dans la conversation de la veille","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"Atteindre la discussion sur votre réputation au matin du jour 4 avec une confiance de Haeun inférieure à zéro"},
            {
                id: 'nurse_home_event1',
                name: 'Un matin chez Juwon',
                character: 'Infirmière',
                description: 'Le matin partagé par deux adultes qui se sont retrouvés cinq ans après la remise des diplômes et se sont vus le week-end pendant plusieurs mois',
                file: 'assets/images/background/nurse_home_event1.png',
                thumbnail: 'assets/images/background/nurse_home_event1.png'
            },
            {
                id: 'dain_hurt_event1',
                name: 'La blessure de Dain',
                character: 'Dain',
                description: 'Dain se blesse au genou dans le gymnase',
                file: 'assets/images/background/dain_hurt_event1.png',
                thumbnail: 'assets/images/background/dain_hurt_event1.png'
            },
            {
                id: 'dain_depression_event1',
                name: 'Les larmes de Dain',
                character: 'Dain',
                description: 'Dain pleure seule dans le gymnase plongé dans le noir',
                file: 'assets/images/background/dain_depression_event1.png',
                thumbnail: 'assets/images/background/dain_depression_event1.png'
            },
            { id: 'ending_perfect_seoyeon', name: 'Une promesse avec Seoyeon', character: 'Seoyeon', description: 'Après avoir rangé ensemble les pots du toit, Seoyeon laisse devant la porte ouverte une promesse pour le lendemain', file: 'assets/images/background/ending_perfect_seoyeon.png', thumbnail: 'assets/images/background/ending_perfect_seoyeon.png',
                unlockHint: "Atteindre la fin parfaite de Seoyeon"
            },
            { id: 'ending_perfect_yuna', name: 'La réponse de Yuna', character: 'Yuna', description: 'Après avoir tendu son roman dans l\'annexe de la bibliothèque, Yuna attend la permission en laissant entre eux la largeur d\'une main', file: 'assets/images/background/ending_perfect_yuna.png', thumbnail: 'assets/images/background/ending_perfect_yuna.png',
                unlockHint: "Atteindre la fin parfaite de Yuna"
            },
            { id: 'ending_perfect_dain', name: 'La victoire de Dain', character: 'Dain', description: 'Dans le gymnase, Dain demande d\'abord la permission puis enlace l\'autre sans prendre appui sur son genou blessé', file: 'assets/images/background/ending_perfect_dain.png', thumbnail: 'assets/images/background/ending_perfect_dain.png',
                unlockHint: "Atteindre la fin parfaite de Dain"
            },
            { id: 'ending_bittersweet', name: 'Adieu sous la pluie', character: null, description: 'Devant l\'école sous la pluie, rester seul sous un parapluie et regarder une personne s\'éloigner', file: 'assets/images/background/ending_bittersweet.png', thumbnail: 'assets/images/background/ending_bittersweet.png',
                unlockHint: "Atteindre la fin douce-amère"
            },
            { id: 'ending_true_teacher', name: 'La promesse de la semaine prochaine', character: 'Professeure principale', description: 'Quatre ans après la remise des diplômes, deux adultes se retrouvent par hasard et parlent dans un café de leur prochain rendez-vous', file: 'assets/images/background/ending_true_teacher.png', thumbnail: 'assets/images/background/ending_true_teacher.png',
                unlockHint: "Atteindre la fin d'amour véritable de la professeure principale"
            },
            { id: 'ending_true_nurse', name: 'Un lieu sûr', character: 'Infirmière', description: 'La soirée où deux adultes, retrouvés quatre ans après la remise des diplômes et se fréquentant depuis trois mois, regardent un film ensemble', file: 'assets/images/background/ending_true_nurse.png', thumbnail: 'assets/images/background/ending_true_nurse.png',
                unlockHint: "Atteindre la fin d'amour véritable de l'infirmière"
            },
            { id: 'ending_harem', name: 'Des réponses divergentes', character: null, description: 'Le moment où, face aux trois, une réponse sincère est donnée et les limites de chacun deviennent claires', file: 'assets/images/background/ending_harem.png', thumbnail: 'assets/images/background/ending_harem.png',
                unlockHint: "Atteindre la fin des réponses divergentes"
            },
            { id: 'ending_alone', name: 'La chambre vide', character: null, description: 'Une chambre sombre. Un téléphone éteint. Un lampadaire derrière la fenêtre.', file: 'assets/images/background/ending_alone.png', thumbnail: 'assets/images/background/ending_alone.png',
                unlockHint: "Atteindre la fin en solitaire"
            },
            { id: 'ending_friend', name: 'Notre photo de remise des diplômes', character: null, description: 'Un selfie à cinq pris dans la salle de classe le jour de la remise des diplômes', file: 'assets/images/background/ending_friend.png', thumbnail: 'assets/images/background/ending_friend.png',
                unlockHint: "Atteindre la fin de l'amitié"
            },
            { id: 'ending_true_seoyeon', name: 'La chambre de Seoyeon', character: 'Seoyeon', description: 'Une soirée dans la chambre de Seoyeon, avec deux tasses entre eux et une phrase pliée glissée sous la soucoupe d\'un pot', file: 'assets/images/background/ending_true_seoyeon.png', thumbnail: 'assets/images/background/ending_true_seoyeon.png',
                unlockHint: "Atteindre la fin véritable de Seoyeon"
            },
            { id: 'ending_true_yuna', name: 'Les étoiles sur le toit', character: 'Yuna', description: 'Une nuit assis côte à côte devant la rambarde du toit, à contempler la ville et un croissant de lune', file: 'assets/images/background/ending_true_yuna.png', thumbnail: 'assets/images/background/ending_true_yuna.png',
                unlockHint: "Atteindre la fin véritable de Yuna"
            },
            { id: 'ending_true_dain', name: 'La prochaine promesse de Dain', character: 'Dain', description: 'Après avoir pris son rendez-vous à l\'hôpital, Dain laisse entre eux la largeur d\'une épaule dans le gymnase et attend une réponse', file: 'assets/images/background/ending_true_dain.png', thumbnail: 'assets/images/background/ending_true_dain.png',
                unlockHint: "Atteindre la fin véritable de Dain"
            },
            { id: 'ending_good_seoyeon', name: 'À deux dans le parc', character: 'Seoyeon', description: 'Au crépuscule dans le parc, ils accordent leur pas et choisissent l\'heure et le lieu de leur prochain rendez-vous', file: 'assets/images/background/ending_good_seoyeon.png', thumbnail: 'assets/images/background/ending_good_seoyeon.png',
                unlockHint: "Atteindre la bonne fin de Seoyeon"
            },
            { id: 'ending_good_yuna', name: 'Le prochain chapitre sur le toit', character: 'Yuna', description: 'Une fois les haut-parleurs de l\'école éteints, ils restent devant la même rambarde et choisissent le prochain marque-page', file: 'assets/images/background/ending_good_yuna.png', thumbnail: 'assets/images/background/ending_good_yuna.png',
                unlockHint: "Atteindre la bonne fin de Yuna"
            },
            { id: 'ending_good_dain', name: 'Un salut devant l\'école', character: 'Dain', description: 'Devant l\'école au coucher du soleil, Dain tend le poing et attend une réponse', file: 'assets/images/background/ending_good_dain.png', thumbnail: 'assets/images/background/ending_good_dain.png',
                unlockHint: "Atteindre la bonne fin de Dain"
            },
            { id: 'ending_confess_fail_seoyeon', name: 'La réponse de Seoyeon', character: 'Seoyeon', description: 'Dans le parc au coucher du soleil, Seoyeon écoute jusqu\'au bout puis répond clairement que ce n\'est pas le bon moment', file: 'assets/images/background/ending_confess_fail_seoyeon.png', thumbnail: 'assets/images/background/ending_confess_fail_seoyeon.png',
                unlockHint: "Se faire rejeter par Seoyeon"
            },
            { id: 'ending_confess_fail_yuna', name: 'La réponse de Yuna', character: 'Yuna', description: 'Après avoir marché côte à côte jusqu\'à la sortie du parc, Yuna dit qu\'elle ne peut pas partager ces sentiments', file: 'assets/images/background/ending_confess_fail_yuna.png', thumbnail: 'assets/images/background/ending_confess_fail_yuna.png',
                unlockHint: "Se faire rejeter par Yuna"
            },
            { id: 'ending_confess_fail_dain', name: 'La réponse de Dain', character: 'Dain', description: 'Après avoir essuyé ses larmes, Dain dit clairement qu\'elle préfère qu\'ils restent amis', file: 'assets/images/background/ending_confess_fail_dain.png', thumbnail: 'assets/images/background/ending_confess_fail_dain.png',
                unlockHint: "Se faire rejeter par Dain"
            },
            { id: 'ending_mayhem', name: 'La distance après les messages lus', character: null, description: 'Trois conversations restées sans réponse et trois personnes parties dans des directions différentes', file: 'assets/images/background/ending_mayhem.png', thumbnail: 'assets/images/background/ending_mayhem.png',
                unlockHint: "Faire découvrir son double jeu"
            },
            { id: 'event_temptation_seoyeon', name: 'Plus de retour possible', character: 'Seoyeon', description: 'Sur le toit balayé par le vent nocturne, Seoyeon tend la main sans hésiter et attend une réponse', file: 'assets/images/background/event_temptation_seoyeon.png', thumbnail: 'assets/images/background/event_temptation_seoyeon.png',
                unlockHint: "Accepter la proposition de la rivale Seoyeon au jour 4"
            },
            { id: 'event_temptation_yuna', name: 'Nulle part où se cacher', character: 'Yuna', description: 'Dans la cachette de la vieille bibliothèque, Yuna pose une main sur l’étagère et attend une réponse sans reculer', file: 'assets/images/background/event_temptation_yuna.png', thumbnail: 'assets/images/background/event_temptation_yuna.png',
                unlockHint: "Accepter la proposition de la rivale Yuna au jour 4"
            },
            { id: 'event_temptation_dain', name: 'Le gymnase dans le noir', character: 'Dain', description: 'Après l’entraînement, Dain fait un pas de plus dans le gymnase assombri, le ballon baissé', file: 'assets/images/background/event_temptation_dain.png', thumbnail: 'assets/images/background/event_temptation_dain.png',
                unlockHint: "Accepter la proposition de la rivale Dain au jour 4"
            },
            { id: 'ending_bittersweet_teacher', name: 'La lettre rendue', character: 'Professeure principale', description: 'Après la remise des diplômes, dans une salle vide, la professeure pose la recommandation et la lettre sur le bureau et choisit les adieux', file: 'assets/images/background/ending_bittersweet_teacher.png', thumbnail: 'assets/images/background/ending_bittersweet_teacher.png',
                unlockHint: "Atteindre la fin Bittersweet de la professeure principale"
            },
            { id: 'ending_bittersweet_nurse', name: 'Dossier clos', character: 'Infirmière', description: 'Le dossier de suivi et le mot avec les coordonnées reviennent sur le bureau, laissant un dernier adieu avant que la porte de l’infirmerie ne se ferme', file: 'assets/images/background/ending_bittersweet_nurse.png', thumbnail: 'assets/images/background/ending_bittersweet_nurse.png',
                unlockHint: "Atteindre la fin Bittersweet de l’infirmière"
            },
            { id: 'ending_good_teacher', name: 'Les adieux de la remise des diplômes', character: 'Professeure principale', description: 'Après avoir remis la recommandation et le dossier de critique le jour de la remise des diplômes, la professeure principale salue les diplômés depuis la fenêtre du couloir', file: 'assets/images/background/ending_good_teacher.png', thumbnail: 'assets/images/background/ending_good_teacher.png',
                unlockHint: "Atteindre la bonne fin de la professeure principale"
            },
            { id: 'ending_good_nurse', name: 'La dernière vérification', character: 'Infirmière', description: 'Le jour de la remise des diplômes, l\'infirmière clôt le dossier de suivi et échange de brefs adieux avec l\'élève diplômé', file: 'assets/images/background/ending_good_nurse.png', thumbnail: 'assets/images/background/ending_good_nurse.png',
                unlockHint: "Atteindre la bonne fin de l'infirmière"
            },
            { id: 'ending_perfect_teacher', name: 'Un bouquet sous les cerisiers', character: 'Professeure principale', description: 'Quatre ans après la remise des diplômes, deux adultes se retrouvent et l\'autrice désormais publiée offre un bouquet de félicitations sur une terrasse fleurie de cerisiers', file: 'assets/images/background/ending_perfect_teacher.png', thumbnail: 'assets/images/background/ending_perfect_teacher.png',
                unlockHint: "Atteindre la fin parfaite de la professeure principale"
            },
            { id: 'ending_perfect_nurse', name: 'Un matin ensemble', character: 'Infirmière', description: 'Le matin partagé par deux adultes qui se sont retrouvés cinq ans après la remise des diplômes et ont continué à se voir pendant plusieurs mois', file: 'assets/images/background/ending_perfect_nurse.png', thumbnail: 'assets/images/background/ending_perfect_nurse.png',
                unlockHint: "Atteindre la fin parfaite de l'infirmière"
            }
        ],
        de: [
            {"id":"event_haeun_trust","name":"Ich habe um Hilfe gebeten","character":"Haeun","description":"Vor dem Rundfunkraum zieht Haeun die Kiste mit Unterlagen näher und verteidigt den Protagonisten","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"Erlebe, wie Haeun den Protagonisten am Mittag von Tag 5 mit einem Vertrauen von mindestens 8 verteidigt"},
            {"id":"event_haeun_reputation","name":"Eine Erklärung am Schultor","character":"Haeun","description":"Am Schultor erklärt Haeun, warum ihr das gestrige Gespräch unangenehm war","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"Erreiche das klärende Gespräch über deinen Ruf am Morgen von Tag 4 mit Haeuns Vertrauen unter null"},
            {
                id: 'nurse_home_event1',
                name: 'Ein Morgen bei Juwon',
                character: 'Schulkrankenschwester',
                description: 'Der gemeinsame Morgen zweier Erwachsener, die sich fünf Jahre nach dem Abschluss wiedersahen und mehrere Monate lang die Wochenenden miteinander verbrachten',
                file: 'assets/images/background/nurse_home_event1.png',
                thumbnail: 'assets/images/background/nurse_home_event1.png'
            },
            {
                id: 'dain_hurt_event1',
                name: 'Dains Verletzung',
                character: 'Dain',
                description: 'Dain verletzt sich das Knie in der Turnhalle',
                file: 'assets/images/background/dain_hurt_event1.png',
                thumbnail: 'assets/images/background/dain_hurt_event1.png'
            },
            {
                id: 'dain_depression_event1',
                name: 'Dains Tränen',
                character: 'Dain',
                description: 'Dain weint allein in der abgedunkelten Turnhalle',
                file: 'assets/images/background/dain_depression_event1.png',
                thumbnail: 'assets/images/background/dain_depression_event1.png'
            },
            { id: 'ending_perfect_seoyeon', name: 'Ein Versprechen mit Seoyeon', character: 'Seoyeon', description: 'Nachdem sie gemeinsam die Pflanzentöpfe auf dem Dach geordnet haben, hinterlässt Seoyeon an der offenen Tür ein Versprechen für morgen', file: 'assets/images/background/ending_perfect_seoyeon.png', thumbnail: 'assets/images/background/ending_perfect_seoyeon.png',
                unlockHint: "Seoyeons perfektes Ende erreichen"
            },
            { id: 'ending_perfect_yuna', name: 'Yunas Antwort', character: 'Yuna', description: 'Nachdem sie im Bibliotheksanbau ihren Roman überreicht hat, wartet Yuna eine Handbreit entfernt auf Erlaubnis', file: 'assets/images/background/ending_perfect_yuna.png', thumbnail: 'assets/images/background/ending_perfect_yuna.png',
                unlockHint: "Yunas perfektes Ende erreichen"
            },
            { id: 'ending_perfect_dain', name: 'Dains Sieg', character: 'Dain', description: 'In der Turnhalle bittet Dain zuerst um Erlaubnis und umarmt ihr Gegenüber, ohne das verletzte Knie zu belasten', file: 'assets/images/background/ending_perfect_dain.png', thumbnail: 'assets/images/background/ending_perfect_dain.png',
                unlockHint: "Dains perfektes Ende erreichen"
            },
            { id: 'ending_bittersweet', name: 'Abschied im Regen', character: null, description: 'Im Regen vor dem Schultor allein unter einem Schirm stehen und einer Gestalt nachblicken, die sich entfernt', file: 'assets/images/background/ending_bittersweet.png', thumbnail: 'assets/images/background/ending_bittersweet.png',
                unlockHint: "Das bittersüße Ende erreichen"
            },
            { id: 'ending_true_teacher', name: 'Das Versprechen für nächste Woche', character: 'Klassenlehrerin', description: 'Vier Jahre nach dem Abschluss begegnen sich zwei Erwachsene zufällig wieder und sprechen in einem Café über ihr nächstes Treffen', file: 'assets/images/background/ending_true_teacher.png', thumbnail: 'assets/images/background/ending_true_teacher.png',
                unlockHint: "Das wahre Liebesende der Klassenlehrerin erreichen"
            },
            { id: 'ending_true_nurse', name: 'Ein sicherer Ort', character: 'Schulkrankenschwester', description: 'Der Abend, an dem zwei Erwachsene, die sich vier Jahre nach dem Abschluss wiedersahen und seit drei Monaten treffen, gemeinsam einen Film ansehen', file: 'assets/images/background/ending_true_nurse.png', thumbnail: 'assets/images/background/ending_true_nurse.png',
                unlockHint: "Das wahre Liebesende der Schulkrankenschwester erreichen"
            },
            { id: 'ending_harem', name: 'Unterschiedliche Antworten', character: null, description: 'Der Moment, in dem vor allen dreien eine ehrliche Antwort gegeben wird und die Grenzen jedes Einzelnen klar werden', file: 'assets/images/background/ending_harem.png', thumbnail: 'assets/images/background/ending_harem.png',
                unlockHint: "Das Ende „Unterschiedliche Antworten“ erreichen"
            },
            { id: 'ending_alone', name: 'Das leere Zimmer', character: null, description: 'Ein dunkles Zimmer. Ein ausgeschaltetes Handy. Eine Straßenlaterne vor dem Fenster.', file: 'assets/images/background/ending_alone.png', thumbnail: 'assets/images/background/ending_alone.png',
                unlockHint: "Das Allein-Ende erreichen"
            },
            { id: 'ending_friend', name: 'Unser Abschlussfoto', character: null, description: 'Ein Gruppenselfie zu fünft, aufgenommen am Tag der Abschlussfeier im Klassenzimmer', file: 'assets/images/background/ending_friend.png', thumbnail: 'assets/images/background/ending_friend.png',
                unlockHint: "Das Freundschaftsende erreichen"
            },
            { id: 'ending_true_seoyeon', name: 'Seoyeons Zimmer', character: 'Seoyeon', description: 'Ein Abend in Seoyeons Zimmer, mit zwei Tassen zwischen ihnen und einem gefalteten Satz unter dem Untersetzer eines Blumentopfs', file: 'assets/images/background/ending_true_seoyeon.png', thumbnail: 'assets/images/background/ending_true_seoyeon.png',
                unlockHint: "Seoyeons wahres Ende erreichen"
            },
            { id: 'ending_true_yuna', name: 'Sterne auf dem Schuldach', character: 'Yuna', description: 'Eine Nacht nebeneinander am Geländer des Schuldachs, mit Blick auf die Stadt und die Mondsichel', file: 'assets/images/background/ending_true_yuna.png', thumbnail: 'assets/images/background/ending_true_yuna.png',
                unlockHint: "Yunas wahres Ende erreichen"
            },
            { id: 'ending_true_dain', name: 'Dains nächstes Versprechen', character: 'Dain', description: 'Nach der Terminvereinbarung im Krankenhaus lässt Dain in der Turnhalle eine Schulterbreite Platz und wartet auf eine Antwort', file: 'assets/images/background/ending_true_dain.png', thumbnail: 'assets/images/background/ending_true_dain.png',
                unlockHint: "Dains wahres Ende erreichen"
            },
            { id: 'ending_good_seoyeon', name: 'Zu zweit im Park', character: 'Seoyeon', description: 'In der Abenddämmerung im Park passen sie ihr Tempo einander an und legen Zeit und Ort des nächsten Treffens fest', file: 'assets/images/background/ending_good_seoyeon.png', thumbnail: 'assets/images/background/ending_good_seoyeon.png',
                unlockHint: "Seoyeons gutes Ende erreichen"
            },
            { id: 'ending_good_yuna', name: 'Das nächste Kapitel auf dem Dach', character: 'Yuna', description: 'Nachdem die Schullautsprecher verstummt sind, bleiben beide am selben Geländer und wählen das nächste Lesezeichen', file: 'assets/images/background/ending_good_yuna.png', thumbnail: 'assets/images/background/ending_good_yuna.png',
                unlockHint: "Yunas gutes Ende erreichen"
            },
            { id: 'ending_good_dain', name: 'Ein Gruß am Schultor', character: 'Dain', description: 'Am Schultor im Abendrot hält Dain ihre Faust hin und wartet auf eine Antwort', file: 'assets/images/background/ending_good_dain.png', thumbnail: 'assets/images/background/ending_good_dain.png',
                unlockHint: "Dains gutes Ende erreichen"
            },
            { id: 'ending_confess_fail_seoyeon', name: 'Seoyeons Antwort', character: 'Seoyeon', description: 'Im Park bei Sonnenuntergang hört Seoyeon bis zum Ende zu und sagt klar, dass jetzt nicht der richtige Zeitpunkt ist', file: 'assets/images/background/ending_confess_fail_seoyeon.png', thumbnail: 'assets/images/background/ending_confess_fail_seoyeon.png',
                unlockHint: "Von Seoyeon abgelehnt werden"
            },
            { id: 'ending_confess_fail_yuna', name: 'Yunas Antwort', character: 'Yuna', description: 'Nachdem sie nebeneinander bis zum Parkausgang gegangen sind, sagt Yuna, dass sie diese Gefühle nicht erwidern kann', file: 'assets/images/background/ending_confess_fail_yuna.png', thumbnail: 'assets/images/background/ending_confess_fail_yuna.png',
                unlockHint: "Von Yuna abgelehnt werden"
            },
            { id: 'ending_confess_fail_dain', name: 'Dains Antwort', character: 'Dain', description: 'Nachdem sie sich die Augen gewischt hat, sagt Dain deutlich, dass sie Freunde bleiben möchte', file: 'assets/images/background/ending_confess_fail_dain.png', thumbnail: 'assets/images/background/ending_confess_fail_dain.png',
                unlockHint: "Von Dain abgelehnt werden"
            },
            { id: 'ending_mayhem', name: 'Distanz nach der Lesebestätigung', character: null, description: 'Drei unbeantwortete Chats und drei Menschen, die in verschiedene Richtungen davongehen', file: 'assets/images/background/ending_mayhem.png', thumbnail: 'assets/images/background/ending_mayhem.png',
                unlockHint: "Beim zweigleisigen Dating auffliegen"
            },
            { id: 'event_temptation_seoyeon', name: 'Kein Weg zurück', character: 'Seoyeon', description: 'Auf dem windigen Dach bei Nacht streckt Seoyeon ohne Zögern die Hand aus und wartet auf eine Antwort', file: 'assets/images/background/event_temptation_seoyeon.png', thumbnail: 'assets/images/background/event_temptation_seoyeon.png',
                unlockHint: "Am 4. Tag das Angebot der Rivalin Seoyeon annehmen"
            },
            { id: 'event_temptation_yuna', name: 'Kein Versteck mehr', character: 'Yuna', description: 'Im Versteck der alten Bibliothek stützt Yuna eine Hand am Regal ab und wartet, ohne zurückzuweichen', file: 'assets/images/background/event_temptation_yuna.png', thumbnail: 'assets/images/background/event_temptation_yuna.png',
                unlockHint: "Am 4. Tag das Angebot der Rivalin Yuna annehmen"
            },
            { id: 'event_temptation_dain', name: 'Die dunkle Turnhalle', character: 'Dain', description: 'Nach dem Training kommt Dain in der dunklen Turnhalle einen Schritt näher, den Ball gesenkt', file: 'assets/images/background/event_temptation_dain.png', thumbnail: 'assets/images/background/event_temptation_dain.png',
                unlockHint: "Am 4. Tag das Angebot der Rivalin Dain annehmen"
            },
            { id: 'ending_bittersweet_teacher', name: 'Der zurückgegebene Brief', character: 'Klassenlehrerin', description: 'Nach der Abschlussfeier legt die Klassenlehrerin im leeren Klassenzimmer Empfehlung und Brief auf den Tisch zurück und entscheidet sich für den Abschied', file: 'assets/images/background/ending_bittersweet_teacher.png', thumbnail: 'assets/images/background/ending_bittersweet_teacher.png',
                unlockHint: "Das Bittersweet-Ende der Klassenlehrerin erreichen"
            },
            { id: 'ending_bittersweet_nurse', name: 'Akte geschlossen', character: 'Schulkrankenschwester', description: 'Beratungsakte und Kontaktnotiz liegen wieder auf dem Tisch, und vor dem Schließen der Krankenzimmertür bleibt nur ein letzter Abschied', file: 'assets/images/background/ending_bittersweet_nurse.png', thumbnail: 'assets/images/background/ending_bittersweet_nurse.png',
                unlockHint: "Das Bittersweet-Ende der Schulkrankenschwester erreichen"
            },
            { id: 'ending_good_teacher', name: 'Abschied bei der Abschlussfeier', character: 'Klassenlehrerin', description: 'Nachdem sie am Tag der Abschlussfeier die Empfehlung und die Kritikfassung überreicht hat, verabschiedet die Klassenlehrerin die Absolventen am Flurfenster', file: 'assets/images/background/ending_good_teacher.png', thumbnail: 'assets/images/background/ending_good_teacher.png',
                unlockHint: "Das gute Ende der Klassenlehrerin erreichen"
            },
            { id: 'ending_good_nurse', name: 'Die letzte Kontrolle', character: 'Schulkrankenschwester', description: 'Am Tag der Abschlussfeier schließt die Schulkrankenschwester die Beratungsakte und verabschiedet sich kurz vom Absolventen', file: 'assets/images/background/ending_good_nurse.png', thumbnail: 'assets/images/background/ending_good_nurse.png',
                unlockHint: "Das gute Ende der Schulkrankenschwester erreichen"
            },
            { id: 'ending_perfect_teacher', name: 'Ein Blumenstrauß unter Kirschblüten', character: 'Klassenlehrerin', description: 'Vier Jahre nach dem Abschluss sehen sich zwei Erwachsene wieder. Die Lehrerin, die inzwischen ein Buch veröffentlicht hat, überreicht auf einer Kirschblütenterrasse einen Glückwunschstrauß', file: 'assets/images/background/ending_perfect_teacher.png', thumbnail: 'assets/images/background/ending_perfect_teacher.png',
                unlockHint: "Das perfekte Ende der Klassenlehrerin erreichen"
            },
            { id: 'ending_perfect_nurse', name: 'Ein gemeinsamer Morgen', character: 'Schulkrankenschwester', description: 'Der gemeinsame Morgen zweier Erwachsener, die sich fünf Jahre nach dem Abschluss wiedersahen und seit mehreren Monaten trafen', file: 'assets/images/background/ending_perfect_nurse.png', thumbnail: 'assets/images/background/ending_perfect_nurse.png',
                unlockHint: "Das perfekte Ende der Schulkrankenschwester erreichen"
            }
        ],
        pt: [
            {"id":"event_haeun_trust","name":"Eu pedi ajuda","character":"Haeun","description":"Diante da sala de rádio, Haeun puxa a caixa de documentos para perto e defende o protagonista","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"Veja Haeun defender o protagonista no almoço do dia 5 com a confiança dela em 8 ou mais"},
            {"id":"event_haeun_reputation","name":"Uma explicação no portão","character":"Haeun","description":"No portão da escola, Haeun explica por que a conversa de ontem a deixou desconfortável","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"Chegue à conversa sobre sua reputação na manhã do dia 4 com a confiança de Haeun abaixo de zero"},
            {
                id: 'nurse_home_event1',
                name: 'Uma manhã na casa de Juwon',
                character: 'Enfermeira',
                description: 'A manhã compartilhada por dois adultos que se reencontraram cinco anos após a formatura e passaram vários meses se vendo nos fins de semana',
                file: 'assets/images/background/nurse_home_event1.png',
                thumbnail: 'assets/images/background/nurse_home_event1.png'
            },
            {
                id: 'dain_hurt_event1',
                name: 'A lesão de Dain',
                character: 'Dain',
                description: 'Dain sofre uma lesão no joelho no ginásio',
                file: 'assets/images/background/dain_hurt_event1.png',
                thumbnail: 'assets/images/background/dain_hurt_event1.png'
            },
            {
                id: 'dain_depression_event1',
                name: 'As lágrimas de Dain',
                character: 'Dain',
                description: 'Dain chora sozinha no ginásio escuro',
                file: 'assets/images/background/dain_depression_event1.png',
                thumbnail: 'assets/images/background/dain_depression_event1.png'
            },
            { id: 'ending_perfect_seoyeon', name: 'Uma promessa com Seoyeon', character: 'Seoyeon', description: 'Depois de arrumarem juntos os vasos do terraço, Seoyeon deixa diante da porta aberta uma promessa para o dia seguinte', file: 'assets/images/background/ending_perfect_seoyeon.png', thumbnail: 'assets/images/background/ending_perfect_seoyeon.png',
                unlockHint: "Alcance o final perfeito de Seoyeon"
            },
            { id: 'ending_perfect_yuna', name: 'A resposta de Yuna', character: 'Yuna', description: 'Depois de entregar seu romance no anexo da biblioteca, Yuna espera uma resposta a um palmo de distância', file: 'assets/images/background/ending_perfect_yuna.png', thumbnail: 'assets/images/background/ending_perfect_yuna.png',
                unlockHint: "Alcance o final perfeito de Yuna"
            },
            { id: 'ending_perfect_dain', name: 'A vitória de Dain', character: 'Dain', description: 'No ginásio, Dain pede permissão antes de abraçar sem apoiar o peso no joelho machucado', file: 'assets/images/background/ending_perfect_dain.png', thumbnail: 'assets/images/background/ending_perfect_dain.png',
                unlockHint: "Alcance o final perfeito de Dain"
            },
            { id: 'ending_bittersweet', name: 'Despedida na chuva', character: null, description: 'Diante da escola sob a chuva, ficar a sós debaixo do guarda-chuva e observar alguém se afastar', file: 'assets/images/background/ending_bittersweet.png', thumbnail: 'assets/images/background/ending_bittersweet.png',
                unlockHint: "Alcance o final agridoce"
            },
            { id: 'ending_true_teacher', name: 'A promessa da próxima semana', character: 'Professora', description: 'Quatro anos depois da formatura, dois adultos se reencontram por acaso e conversam em um café sobre o próximo encontro', file: 'assets/images/background/ending_true_teacher.png', thumbnail: 'assets/images/background/ending_true_teacher.png',
                unlockHint: "Alcance o final de amor verdadeiro da professora"
            },
            { id: 'ending_true_nurse', name: 'Um lugar seguro', character: 'Enfermeira', description: 'A noite em que dois adultos, reencontrados quatro anos após a formatura e se vendo há três meses, assistem a um filme juntos', file: 'assets/images/background/ending_true_nurse.png', thumbnail: 'assets/images/background/ending_true_nurse.png',
                unlockHint: "Alcance o final de amor verdadeiro da enfermeira"
            },
            { id: 'ending_harem', name: 'Respostas desencontradas', character: null, description: 'O momento em que, diante das três, uma resposta sincera é dada e os limites de cada pessoa ficam claros', file: 'assets/images/background/ending_harem.png', thumbnail: 'assets/images/background/ending_harem.png',
                unlockHint: "Alcance o final das respostas desencontradas"
            },
            { id: 'ending_alone', name: 'O quarto vazio', character: null, description: 'Um quarto escuro. Um celular desligado. Um poste do lado de fora da janela.', file: 'assets/images/background/ending_alone.png', thumbnail: 'assets/images/background/ending_alone.png',
                unlockHint: "Alcance o final sozinho"
            },
            { id: 'ending_friend', name: 'Nossa foto de formatura', character: null, description: 'Uma selfie de cinco pessoas tirada na sala de aula no dia da formatura', file: 'assets/images/background/ending_friend.png', thumbnail: 'assets/images/background/ending_friend.png',
                unlockHint: "Alcance o final de amizade"
            },
            { id: 'ending_true_seoyeon', name: 'O quarto de Seoyeon', character: 'Seoyeon', description: 'Uma noite no quarto de Seoyeon, com duas xícaras entre os dois e uma frase dobrada sob o prato de um vaso', file: 'assets/images/background/ending_true_seoyeon.png', thumbnail: 'assets/images/background/ending_true_seoyeon.png',
                unlockHint: "Alcance o final verdadeiro de Seoyeon"
            },
            { id: 'ending_true_yuna', name: 'Estrelas no terraço', character: 'Yuna', description: 'Uma noite sentados lado a lado diante do parapeito do terraço, olhando a cidade e a lua crescente', file: 'assets/images/background/ending_true_yuna.png', thumbnail: 'assets/images/background/ending_true_yuna.png',
                unlockHint: "Alcance o final verdadeiro de Yuna"
            },
            { id: 'ending_true_dain', name: 'A próxima promessa de Dain', character: 'Dain', description: 'Depois de marcar a consulta no hospital, Dain deixa entre os dois um espaço da largura de um ombro no ginásio e espera uma resposta', file: 'assets/images/background/ending_true_dain.png', thumbnail: 'assets/images/background/ending_true_dain.png',
                unlockHint: "Alcance o final verdadeiro de Dain"
            },
            { id: 'ending_good_seoyeon', name: 'Duas pessoas no parque', character: 'Seoyeon', description: 'Ao entardecer no parque, os dois acertam o passo e escolhem o horário e o lugar do próximo encontro', file: 'assets/images/background/ending_good_seoyeon.png', thumbnail: 'assets/images/background/ending_good_seoyeon.png',
                unlockHint: "Alcance o bom final de Seoyeon"
            },
            { id: 'ending_good_yuna', name: 'O próximo capítulo no terraço', character: 'Yuna', description: 'Depois que os alto-falantes da escola se calam, os dois permanecem diante do mesmo parapeito e escolhem o próximo marcador', file: 'assets/images/background/ending_good_yuna.png', thumbnail: 'assets/images/background/ending_good_yuna.png',
                unlockHint: "Alcance o bom final de Yuna"
            },
            { id: 'ending_good_dain', name: 'Um cumprimento no portão da escola', character: 'Dain', description: 'Diante do portão da escola ao entardecer, Dain estende o punho e espera uma resposta', file: 'assets/images/background/ending_good_dain.png', thumbnail: 'assets/images/background/ending_good_dain.png',
                unlockHint: "Alcance o bom final de Dain"
            },
            { id: 'ending_confess_fail_seoyeon', name: 'A resposta de Seoyeon', character: 'Seoyeon', description: 'No parque ao pôr do sol, Seoyeon escuta até o fim e deixa claro que agora não é o momento', file: 'assets/images/background/ending_confess_fail_seoyeon.png', thumbnail: 'assets/images/background/ending_confess_fail_seoyeon.png',
                unlockHint: "Ser rejeitado por Seoyeon"
            },
            { id: 'ending_confess_fail_yuna', name: 'A resposta de Yuna', character: 'Yuna', description: 'Depois de caminharem lado a lado até a saída do parque, Yuna diz que não pode corresponder a esses sentimentos', file: 'assets/images/background/ending_confess_fail_yuna.png', thumbnail: 'assets/images/background/ending_confess_fail_yuna.png',
                unlockHint: "Ser rejeitado por Yuna"
            },
            { id: 'ending_confess_fail_dain', name: 'A resposta de Dain', character: 'Dain', description: 'Depois de enxugar os olhos, Dain diz com clareza que quer continuar apenas como amiga', file: 'assets/images/background/ending_confess_fail_dain.png', thumbnail: 'assets/images/background/ending_confess_fail_dain.png',
                unlockHint: "Ser rejeitado por Dain"
            },
            { id: 'ending_mayhem', name: 'A distância depois do visto', character: null, description: 'Três conversas sem resposta e três pessoas se afastando em direções diferentes', file: 'assets/images/background/ending_mayhem.png', thumbnail: 'assets/images/background/ending_mayhem.png',
                unlockHint: "Deixe que descubram seu jogo duplo"
            },
            { id: 'event_temptation_seoyeon', name: 'Sem volta', character: 'Seoyeon', description: 'No terraço varrido pelo vento noturno, Seoyeon estende a mão sem hesitar e espera uma resposta', file: 'assets/images/background/event_temptation_seoyeon.png', thumbnail: 'assets/images/background/event_temptation_seoyeon.png',
                unlockHint: "Aceite a proposta da rival Seoyeon no dia 4"
            },
            { id: 'event_temptation_yuna', name: 'Sem lugar para se esconder', character: 'Yuna', description: 'No esconderijo da biblioteca antiga, Yuna apoia a mão na estante e espera uma resposta sem recuar', file: 'assets/images/background/event_temptation_yuna.png', thumbnail: 'assets/images/background/event_temptation_yuna.png',
                unlockHint: "Aceite a proposta da rival Yuna no dia 4"
            },
            { id: 'event_temptation_dain', name: 'O ginásio às escuras', character: 'Dain', description: 'Depois do treino, Dain dá um passo à frente no ginásio escuro, com a bola abaixada', file: 'assets/images/background/event_temptation_dain.png', thumbnail: 'assets/images/background/event_temptation_dain.png',
                unlockHint: "Aceite a proposta da rival Dain no dia 4"
            },
            { id: 'ending_bittersweet_teacher', name: 'A carta devolvida', character: 'Professora', description: 'Depois da formatura, numa sala vazia, a professora deixa a recomendação e a carta sobre a mesa e escolhe se despedir', file: 'assets/images/background/ending_bittersweet_teacher.png', thumbnail: 'assets/images/background/ending_bittersweet_teacher.png',
                unlockHint: "Alcance o final Bittersweet da professora"
            },
            { id: 'ending_bittersweet_nurse', name: 'Atendimento encerrado', character: 'Enfermeira', description: 'O registro e o bilhete com o contato voltam para a mesa, deixando apenas uma última despedida antes de a porta da enfermaria se fechar', file: 'assets/images/background/ending_bittersweet_nurse.png', thumbnail: 'assets/images/background/ending_bittersweet_nurse.png',
                unlockHint: "Alcance o final Bittersweet da enfermeira"
            },
            { id: 'ending_good_teacher', name: 'A despedida da formatura', character: 'Professora', description: 'Depois de entregar a recomendação e a cópia da crítica no dia da formatura, a professora se despede dos formandos junto à janela do corredor', file: 'assets/images/background/ending_good_teacher.png', thumbnail: 'assets/images/background/ending_good_teacher.png',
                unlockHint: "Alcance o bom final da professora"
            },
            { id: 'ending_good_nurse', name: 'A última verificação', character: 'Enfermeira', description: 'No dia da formatura, a enfermeira encerra o registro de acompanhamento e se despede brevemente do formando', file: 'assets/images/background/ending_good_nurse.png', thumbnail: 'assets/images/background/ending_good_nurse.png',
                unlockHint: "Alcance o bom final da enfermeira"
            },
            { id: 'ending_perfect_teacher', name: 'Um buquê sob as cerejeiras', character: 'Professora', description: 'Quatro anos depois da formatura, dois adultos se reencontram e a autora já publicada entrega um buquê de parabéns no terraço de um café com vista para as cerejeiras em flor', file: 'assets/images/background/ending_perfect_teacher.png', thumbnail: 'assets/images/background/ending_perfect_teacher.png',
                unlockHint: "Alcance o final perfeito da professora"
            },
            { id: 'ending_perfect_nurse', name: 'Uma manhã juntos', character: 'Enfermeira', description: 'A manhã compartilhada por dois adultos que se reencontraram cinco anos após a formatura e continuaram se vendo por vários meses', file: 'assets/images/background/ending_perfect_nurse.png', thumbnail: 'assets/images/background/ending_perfect_nurse.png',
                unlockHint: "Alcance o final perfeito da enfermeira"
            }
        ],
        zh: [
            {"id":"event_haeun_trust","name":"我求助了","character":"夏恩","description":"在广播室门外，夏恩把文件箱拉到自己身边，替主角说话","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"第五天午休时，夏恩的信任度达到8以上，就能看到她替主角辩护"},
            {"id":"event_haeun_reputation","name":"校门口的解释","character":"夏恩","description":"夏恩在校门口解释，昨天的那番对话为什么让她不舒服","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"夏恩的信任度低于0时，在第四天早晨看到名誉澄清的场景"},
            {"id":"nurse_home_event1","name":"朱媛家的早晨","character":"保健老师","description":"毕业五年后重逢、周末相处了几个月的两个成年人共度的早晨","file":"assets/images/background/nurse_home_event1.png","thumbnail":"assets/images/background/nurse_home_event1.png"},
            {"id":"dain_hurt_event1","name":"多因的伤","character":"多因","description":"多因在体育馆里伤了膝盖","file":"assets/images/background/dain_hurt_event1.png","thumbnail":"assets/images/background/dain_hurt_event1.png"},
            {"id":"dain_depression_event1","name":"多因的眼泪","character":"多因","description":"多因独自在昏暗的体育馆里哭泣","file":"assets/images/background/dain_depression_event1.png","thumbnail":"assets/images/background/dain_depression_event1.png"},
            {"id":"ending_perfect_seoyeon","name":"与书妍的约定","character":"书妍","description":"打理完天台的花盆后，书妍站在敞开的门边，留下了关于明天的约定","file":"assets/images/background/ending_perfect_seoyeon.png","thumbnail":"assets/images/background/ending_perfect_seoyeon.png","unlockHint":"达成书妍的完美结局"},
            {"id":"ending_perfect_yuna","name":"由娜的回答","character":"由娜","description":"在图书馆别馆交出小说之后，由娜隔着一掌的距离，等待你的许可","file":"assets/images/background/ending_perfect_yuna.png","thumbnail":"assets/images/background/ending_perfect_yuna.png","unlockHint":"达成由娜的完美结局"},
            {"id":"ending_perfect_dain","name":"多因的胜利","character":"多因","description":"在体育馆里，多因先征得同意，然后避开受伤的膝盖，抱住了你","file":"assets/images/background/ending_perfect_dain.png","thumbnail":"assets/images/background/ending_perfect_dain.png","unlockHint":"达成多因的完美结局"},
            {"id":"ending_bittersweet","name":"雨中的告别","character":null,"description":"雨天的校门口，独自撑着伞，望着某个人渐渐走远","file":"assets/images/background/ending_bittersweet.png","thumbnail":"assets/images/background/ending_bittersweet.png","unlockHint":"达成苦涩结局"},
            {"id":"ending_true_teacher","name":"下周的约定","character":"班主任","description":"毕业四年后，两个成年人偶然重逢，在咖啡馆里问起下一次见面","file":"assets/images/background/ending_true_teacher.png","thumbnail":"assets/images/background/ending_true_teacher.png","unlockHint":"达成班主任的真爱结局"},
            {"id":"ending_true_nurse","name":"安心的地方","character":"保健老师","description":"毕业四年后重逢、已经交往三个月的两个成年人，一起看电影的夜晚","file":"assets/images/background/ending_true_nurse.png","thumbnail":"assets/images/background/ending_true_nurse.png","unlockHint":"达成保健老师的真爱结局"},
            {"id":"ending_harem","name":"不同的答案","character":null,"description":"当着三个人的面说出真心的答案，每个人的界线都变得清楚的那一刻","file":"assets/images/background/ending_harem.png","thumbnail":"assets/images/background/ending_harem.png","unlockHint":"达成不同的答案结局"},
            {"id":"ending_alone","name":"空荡荡的房间","character":null,"description":"黑暗的房间。关机的手机。窗外的一盏路灯。","file":"assets/images/background/ending_alone.png","thumbnail":"assets/images/background/ending_alone.png","unlockHint":"达成孤单结局"},
            {"id":"ending_friend","name":"我们的毕业照","character":null,"description":"毕业那天在教室里拍下的五个人的合影自拍","file":"assets/images/background/ending_friend.png","thumbnail":"assets/images/background/ending_friend.png","unlockHint":"达成朋友结局"},
            {"id":"ending_true_seoyeon","name":"书妍的房间","character":"书妍","description":"在书妍房间里的一个夜晚，两人之间放着两只杯子，花盆托盘下压着一张折起来的字条","file":"assets/images/background/ending_true_seoyeon.png","thumbnail":"assets/images/background/ending_true_seoyeon.png","unlockHint":"达成书妍的真爱结局"},
            {"id":"ending_true_yuna","name":"天台上的星星","character":"由娜","description":"并肩坐在天台栏杆前，眺望城市和一弯新月的夜晚","file":"assets/images/background/ending_true_yuna.png","thumbnail":"assets/images/background/ending_true_yuna.png","unlockHint":"达成由娜的真爱结局"},
            {"id":"ending_true_dain","name":"多因的下一个约定","character":"多因","description":"预约好医院之后，多因在体育馆里留出一个肩膀宽的距离，等待你的回答","file":"assets/images/background/ending_true_dain.png","thumbnail":"assets/images/background/ending_true_dain.png","unlockHint":"达成多因的真爱结局"},
            {"id":"ending_good_seoyeon","name":"公园里的两个人","character":"书妍","description":"黄昏的公园里，两人放慢脚步走在一起，定下了下次见面的时间和地点","file":"assets/images/background/ending_good_seoyeon.png","thumbnail":"assets/images/background/ending_good_seoyeon.png","unlockHint":"达成书妍的好结局"},
            {"id":"ending_good_yuna","name":"天台的下一章","character":"由娜","description":"校园广播安静下来之后，两人依然留在同一处栏杆旁，挑选下一张书签","file":"assets/images/background/ending_good_yuna.png","thumbnail":"assets/images/background/ending_good_yuna.png","unlockHint":"达成由娜的好结局"},
            {"id":"ending_good_dain","name":"校门口的问候","character":"多因","description":"夕阳下的校门口，多因伸出拳头，等待你的回应","file":"assets/images/background/ending_good_dain.png","thumbnail":"assets/images/background/ending_good_dain.png","unlockHint":"达成多因的好结局"},
            {"id":"ending_confess_fail_seoyeon","name":"书妍的回答","character":"书妍","description":"日落时分的公园里，书妍听到了最后，清楚地说现在还不是时候","file":"assets/images/background/ending_confess_fail_seoyeon.png","thumbnail":"assets/images/background/ending_confess_fail_seoyeon.png","unlockHint":"被书妍拒绝"},
            {"id":"ending_confess_fail_yuna","name":"由娜的回答","character":"由娜","description":"并肩走到公园出口后，由娜说她无法回应这份心意","file":"assets/images/background/ending_confess_fail_yuna.png","thumbnail":"assets/images/background/ending_confess_fail_yuna.png","unlockHint":"被由娜拒绝"},
            {"id":"ending_confess_fail_dain","name":"多因的回答","character":"多因","description":"擦干眼泪之后，多因清楚地说，她希望两人继续做朋友","file":"assets/images/background/ending_confess_fail_dain.png","thumbnail":"assets/images/background/ending_confess_fail_dain.png","unlockHint":"被多因拒绝"},
            {"id":"ending_mayhem","name":"已读之后的距离","character":null,"description":"三个没人回复的聊天窗口，和三个朝不同方向走远的人","file":"assets/images/background/ending_mayhem.png","thumbnail":"assets/images/background/ending_mayhem.png","unlockHint":"劈腿被发现"},
            {"id":"event_temptation_seoyeon","name":"没有回头路","character":"书妍","description":"夜里风很大的天台上，书妍毫不犹豫地伸出手，等待你的回答","file":"assets/images/background/event_temptation_seoyeon.png","thumbnail":"assets/images/background/event_temptation_seoyeon.png","unlockHint":"第四天接受情敌书妍的提议"},
            {"id":"event_temptation_yuna","name":"无处可躲","character":"由娜","description":"在旧图书馆的隐蔽角落，由娜一只手撑在书架上，毫不退缩地等待你的回答","file":"assets/images/background/event_temptation_yuna.png","thumbnail":"assets/images/background/event_temptation_yuna.png","unlockHint":"第四天接受情敌由娜的提议"},
            {"id":"event_temptation_dain","name":"昏暗的体育馆","character":"多因","description":"训练结束后，在昏暗的体育馆里，多因放低球，朝你走近一步","file":"assets/images/background/event_temptation_dain.png","thumbnail":"assets/images/background/event_temptation_dain.png","unlockHint":"第四天接受情敌多因的提议"},
            {"id":"ending_bittersweet_teacher","name":"退回的信","character":"班主任","description":"毕业之后，在空荡荡的教室里，班主任把推荐信和信件放在讲桌上，选择了告别","file":"assets/images/background/ending_bittersweet_teacher.png","thumbnail":"assets/images/background/ending_bittersweet_teacher.png","unlockHint":"达成班主任的苦涩结局"},
            {"id":"ending_bittersweet_nurse","name":"结案","character":"保健老师","description":"咨询档案和联系便条被放回桌上，在保健室的门关上之前，留下最后一句告别","file":"assets/images/background/ending_bittersweet_nurse.png","thumbnail":"assets/images/background/ending_bittersweet_nurse.png","unlockHint":"达成保健老师的苦涩结局"},
            {"id":"ending_good_teacher","name":"毕业典礼上的送别","character":"班主任","description":"毕业那天交出推荐信和合评复印件之后，班主任在走廊的窗边目送毕业生","file":"assets/images/background/ending_good_teacher.png","thumbnail":"assets/images/background/ending_good_teacher.png","unlockHint":"达成班主任的好结局"},
            {"id":"ending_good_nurse","name":"最后一次检查","character":"保健老师","description":"毕业那天，保健老师合上咨询记录，向毕业生简短地道别","file":"assets/images/background/ending_good_nurse.png","thumbnail":"assets/images/background/ending_good_nurse.png","unlockHint":"达成保健老师的好结局"},
            {"id":"ending_perfect_teacher","name":"樱花树下的花束","character":"班主任","description":"毕业四年后，两个成年人重逢，已出版作品的作家在能看到樱花的咖啡馆露台上，递上祝贺的花束","file":"assets/images/background/ending_perfect_teacher.png","thumbnail":"assets/images/background/ending_perfect_teacher.png","unlockHint":"达成班主任的完美结局"},
            {"id":"ending_perfect_nurse","name":"一起度过的早晨","character":"保健老师","description":"毕业五年后重逢、又相处了几个月的两个成年人共度的早晨","file":"assets/images/background/ending_perfect_nurse.png","thumbnail":"assets/images/background/ending_perfect_nurse.png","unlockHint":"达成保健老师的完美结局"}
        ]
    ,
        'zh-tw': [
            {"id":"event_haeun_trust","name":"我求助了","character":"夏恩","description":"在廣播室門外，夏恩把檔案箱拉到自己身邊，替主角說話","file":"assets/images/background/event_haeun_trust.png","thumbnail":"assets/images/background/event_haeun_trust.webp","unlockHint":"第五天午休時，夏恩的信任度達到8以上，就能看到她替主角辯護"},
            {"id":"event_haeun_reputation","name":"校門口的解釋","character":"夏恩","description":"夏恩在校門口解釋，昨天的那番對話為什麼讓她不舒服","file":"assets/images/background/event_haeun_reputation.png","thumbnail":"assets/images/background/event_haeun_reputation.webp","unlockHint":"夏恩的信任度低於0時，在第四天早晨看到名譽澄清的場景"},
            {"id":"nurse_home_event1","name":"朱媛家的早晨","character":"保健老師","description":"畢業五年後重逢、週末相處了幾個月的兩個成年人共度的早晨","file":"assets/images/background/nurse_home_event1.png","thumbnail":"assets/images/background/nurse_home_event1.png"},
            {"id":"dain_hurt_event1","name":"多因的傷","character":"多因","description":"多因在體育館裡傷了膝蓋","file":"assets/images/background/dain_hurt_event1.png","thumbnail":"assets/images/background/dain_hurt_event1.png"},
            {"id":"dain_depression_event1","name":"多因的眼淚","character":"多因","description":"多因獨自在昏暗的體育館裡哭泣","file":"assets/images/background/dain_depression_event1.png","thumbnail":"assets/images/background/dain_depression_event1.png"},
            {"id":"ending_perfect_seoyeon","name":"與書妍的約定","character":"書妍","description":"打理完天台的花盆後，書妍站在敞開的門邊，留下了關於明天的約定","file":"assets/images/background/ending_perfect_seoyeon.png","thumbnail":"assets/images/background/ending_perfect_seoyeon.png","unlockHint":"達成書妍的完美結局"},
            {"id":"ending_perfect_yuna","name":"由娜的回答","character":"由娜","description":"在圖書館別館交出小說之後，由娜隔著一掌的距離，等待你的許可","file":"assets/images/background/ending_perfect_yuna.png","thumbnail":"assets/images/background/ending_perfect_yuna.png","unlockHint":"達成由娜的完美結局"},
            {"id":"ending_perfect_dain","name":"多因的勝利","character":"多因","description":"在體育館裡，多因先徵得同意，然後避開受傷的膝蓋，抱住了你","file":"assets/images/background/ending_perfect_dain.png","thumbnail":"assets/images/background/ending_perfect_dain.png","unlockHint":"達成多因的完美結局"},
            {"id":"ending_bittersweet","name":"雨中的告別","character":null,"description":"雨天的校門口，獨自撐著傘，望著某個人漸漸走遠","file":"assets/images/background/ending_bittersweet.png","thumbnail":"assets/images/background/ending_bittersweet.png","unlockHint":"達成苦澀結局"},
            {"id":"ending_true_teacher","name":"下週的約定","character":"班主任","description":"畢業四年後，兩個成年人偶然重逢，在咖啡館裡問起下一次見面","file":"assets/images/background/ending_true_teacher.png","thumbnail":"assets/images/background/ending_true_teacher.png","unlockHint":"達成班主任的真愛結局"},
            {"id":"ending_true_nurse","name":"安心的地方","character":"保健老師","description":"畢業四年後重逢、已經交往三個月的兩個成年人，一起看電影的夜晚","file":"assets/images/background/ending_true_nurse.png","thumbnail":"assets/images/background/ending_true_nurse.png","unlockHint":"達成保健老師的真愛結局"},
            {"id":"ending_harem","name":"不同的答案","character":null,"description":"當著三個人的面說出真心的答案，每個人的界線都變得清楚的那一刻","file":"assets/images/background/ending_harem.png","thumbnail":"assets/images/background/ending_harem.png","unlockHint":"達成不同的答案結局"},
            {"id":"ending_alone","name":"空蕩蕩的房間","character":null,"description":"黑暗的房間。關機的手機。窗外的一盞路燈。","file":"assets/images/background/ending_alone.png","thumbnail":"assets/images/background/ending_alone.png","unlockHint":"達成孤單結局"},
            {"id":"ending_friend","name":"我們的畢業照","character":null,"description":"畢業那天在教室裡拍下的五個人的合影自拍","file":"assets/images/background/ending_friend.png","thumbnail":"assets/images/background/ending_friend.png","unlockHint":"達成朋友結局"},
            {"id":"ending_true_seoyeon","name":"書妍的房間","character":"書妍","description":"在書妍房間裡的一個夜晚，兩人之間放著兩隻杯子，花盆托盤下壓著一張折起來的字條","file":"assets/images/background/ending_true_seoyeon.png","thumbnail":"assets/images/background/ending_true_seoyeon.png","unlockHint":"達成書妍的真愛結局"},
            {"id":"ending_true_yuna","name":"天台上的星星","character":"由娜","description":"並肩坐在天台欄杆前，眺望城市和一彎新月的夜晚","file":"assets/images/background/ending_true_yuna.png","thumbnail":"assets/images/background/ending_true_yuna.png","unlockHint":"達成由娜的真愛結局"},
            {"id":"ending_true_dain","name":"多因的下一個約定","character":"多因","description":"預約好醫院之後，多因在體育館裡留出一個肩膀寬的距離，等待你的回答","file":"assets/images/background/ending_true_dain.png","thumbnail":"assets/images/background/ending_true_dain.png","unlockHint":"達成多因的真愛結局"},
            {"id":"ending_good_seoyeon","name":"公園裡的兩個人","character":"書妍","description":"黃昏的公園裡，兩人放慢腳步走在一起，定下了下次見面的時間和地點","file":"assets/images/background/ending_good_seoyeon.png","thumbnail":"assets/images/background/ending_good_seoyeon.png","unlockHint":"達成書妍的好結局"},
            {"id":"ending_good_yuna","name":"天台的下一章","character":"由娜","description":"校園廣播安靜下來之後，兩人依然留在同一處欄杆旁，挑選下一張書籤","file":"assets/images/background/ending_good_yuna.png","thumbnail":"assets/images/background/ending_good_yuna.png","unlockHint":"達成由娜的好結局"},
            {"id":"ending_good_dain","name":"校門口的問候","character":"多因","description":"夕陽下的校門口，多因伸出拳頭，等待你的回應","file":"assets/images/background/ending_good_dain.png","thumbnail":"assets/images/background/ending_good_dain.png","unlockHint":"達成多因的好結局"},
            {"id":"ending_confess_fail_seoyeon","name":"書妍的回答","character":"書妍","description":"日落時分的公園裡，書妍聽到了最後，清楚地說現在還不是時候","file":"assets/images/background/ending_confess_fail_seoyeon.png","thumbnail":"assets/images/background/ending_confess_fail_seoyeon.png","unlockHint":"被書妍拒絕"},
            {"id":"ending_confess_fail_yuna","name":"由娜的回答","character":"由娜","description":"並肩走到公園出口後，由娜說她無法回應這份心意","file":"assets/images/background/ending_confess_fail_yuna.png","thumbnail":"assets/images/background/ending_confess_fail_yuna.png","unlockHint":"被由娜拒絕"},
            {"id":"ending_confess_fail_dain","name":"多因的回答","character":"多因","description":"擦乾眼淚之後，多因清楚地說，她希望兩人繼續做朋友","file":"assets/images/background/ending_confess_fail_dain.png","thumbnail":"assets/images/background/ending_confess_fail_dain.png","unlockHint":"被多因拒絕"},
            {"id":"ending_mayhem","name":"已讀之後的距離","character":null,"description":"三個沒人回覆的聊天視窗，和三個朝不同方向走遠的人","file":"assets/images/background/ending_mayhem.png","thumbnail":"assets/images/background/ending_mayhem.png","unlockHint":"劈腿被發現"},
            {"id":"event_temptation_seoyeon","name":"沒有回頭路","character":"書妍","description":"夜裡風很大的天台上，書妍毫不猶豫地伸出手，等待你的回答","file":"assets/images/background/event_temptation_seoyeon.png","thumbnail":"assets/images/background/event_temptation_seoyeon.png","unlockHint":"第四天接受情敵書妍的提議"},
            {"id":"event_temptation_yuna","name":"無處可躲","character":"由娜","description":"在舊圖書館的隱蔽角落，由娜一隻手撐在書架上，毫不退縮地等待你的回答","file":"assets/images/background/event_temptation_yuna.png","thumbnail":"assets/images/background/event_temptation_yuna.png","unlockHint":"第四天接受情敵由娜的提議"},
            {"id":"event_temptation_dain","name":"昏暗的體育館","character":"多因","description":"訓練結束後，在昏暗的體育館裡，多因放低球，朝你走近一步","file":"assets/images/background/event_temptation_dain.png","thumbnail":"assets/images/background/event_temptation_dain.png","unlockHint":"第四天接受情敵多因的提議"},
            {"id":"ending_bittersweet_teacher","name":"退回的信","character":"班主任","description":"畢業之後，在空蕩蕩的教室裡，班主任把推薦信和信件放在講桌上，選擇了告別","file":"assets/images/background/ending_bittersweet_teacher.png","thumbnail":"assets/images/background/ending_bittersweet_teacher.png","unlockHint":"達成班主任的苦澀結局"},
            {"id":"ending_bittersweet_nurse","name":"結案","character":"保健老師","description":"諮詢檔案和聯絡便條被放回桌上，在保健室的門關上之前，留下最後一句告別","file":"assets/images/background/ending_bittersweet_nurse.png","thumbnail":"assets/images/background/ending_bittersweet_nurse.png","unlockHint":"達成保健老師的苦澀結局"},
            {"id":"ending_good_teacher","name":"畢業典禮上的送別","character":"班主任","description":"畢業那天交出推薦信和合評影印件之後，班主任在走廊的窗邊目送畢業生","file":"assets/images/background/ending_good_teacher.png","thumbnail":"assets/images/background/ending_good_teacher.png","unlockHint":"達成班主任的好結局"},
            {"id":"ending_good_nurse","name":"最後一次檢查","character":"保健老師","description":"畢業那天，保健老師合上諮詢記錄，向畢業生簡短地道別","file":"assets/images/background/ending_good_nurse.png","thumbnail":"assets/images/background/ending_good_nurse.png","unlockHint":"達成保健老師的好結局"},
            {"id":"ending_perfect_teacher","name":"櫻花樹下的花束","character":"班主任","description":"畢業四年後，兩個成年人重逢，已出版作品的作家在能看到櫻花的咖啡館露臺上，遞上祝賀的花束","file":"assets/images/background/ending_perfect_teacher.png","thumbnail":"assets/images/background/ending_perfect_teacher.png","unlockHint":"達成班主任的完美結局"},
            {"id":"ending_perfect_nurse","name":"一起度過的早晨","character":"保健老師","description":"畢業五年後重逢、又相處了幾個月的兩個成年人共度的早晨","file":"assets/images/background/ending_perfect_nurse.png","thumbnail":"assets/images/background/ending_perfect_nurse.png","unlockHint":"達成保健老師的完美結局"}
        ]
    };
GalleryData.endingRoutes = [
        { id: 'perfect_haeun', character: 'haeun', kind: 'perfect' },
        { id: 'perfect_seoyeon', character: 'seyoun', kind: 'perfect' },
        { id: 'perfect_yuna', character: 'yuna', kind: 'perfect' },
        { id: 'perfect_dain', character: 'dain', kind: 'perfect' },
        { id: 'true_seoyeon', character: 'seyoun', kind: 'true' },
        { id: 'true_yuna', character: 'yuna', kind: 'true' },
        { id: 'true_dain', character: 'dain', kind: 'true' },
        { id: 'good_seoyeon', character: 'seyoun', kind: 'good' },
        { id: 'good_yuna', character: 'yuna', kind: 'good' },
        { id: 'good_dain', character: 'dain', kind: 'good' },
        { id: 'counteroffer_seoyeon', character: 'seyoun', kind: 'counteroffer' },
        { id: 'counteroffer_teacher', character: 'teacher', kind: 'counteroffer' },
        { id: 'bittersweet_seoyeon', character: 'seyoun', kind: 'bittersweet' },
        { id: 'bittersweet_yuna', character: 'yuna', kind: 'bittersweet' },
        { id: 'bittersweet_dain', character: 'dain', kind: 'bittersweet' },
        { id: 'late_good_seoyeon', character: 'seyoun', kind: 'lateGood' },
        { id: 'late_good_yuna', character: 'yuna', kind: 'lateGood' },
        { id: 'late_good_dain', character: 'dain', kind: 'lateGood' },
        { id: 'confess_fail_seoyeon', character: 'seyoun', kind: 'confessFail' },
        { id: 'confess_fail_yuna', character: 'yuna', kind: 'confessFail' },
        { id: 'confess_fail_dain', character: 'dain', kind: 'confessFail' },
        { id: 'friend', character: null, kind: 'friend' },
        { id: 'mayhem', character: null, kind: 'mayhem' },
        { id: 'unresolved', character: null, kind: 'unresolved' },
        { id: 'alone', character: null, kind: 'alone' },
        { id: 'perfect_teacher', character: 'teacher', kind: 'perfect' },
        { id: 'true_teacher', character: 'teacher', kind: 'true' },
        { id: 'good_teacher', character: 'teacher', kind: 'good' },
        { id: 'bittersweet_teacher', character: 'teacher', kind: 'bittersweet' },
        { id: 'perfect_nurse', character: 'nurse', kind: 'perfect' },
        { id: 'true_nurse', character: 'nurse', kind: 'true' },
        { id: 'good_nurse', character: 'nurse', kind: 'good' },
        { id: 'bittersweet_nurse', character: 'nurse', kind: 'bittersweet' }
    ];
GalleryData.endingCopy = {
        ko: {
            discovered: '발견한 엔딩', complete: '발견 완료', locked: '미발견', hintLabel: '힌트',
            labels: { perfect: 'PERFECT', true: 'TRUE LOVE', good: 'GOOD', counteroffer: '흔들린 선택', bittersweet: 'BITTERSWEET', lateGood: '늦은 고백', confessFail: '고백 실패', friend: '친구', mayhem: '파국', unresolved: '엇갈린 대답', alone: '혼자' },
            hints: {
                perfect: '{character} 루트에서 호감도 100으로 마지막 날까지 가세요.',
                true: '{character} 루트에서 호감도 60 이상으로 마지막 날까지 가세요.',
                good: '{character}의 고백을 받아들이고 호감도 40 이상을 유지하세요.',
                counteroffer: '{character}에게 약속한 뒤 다른 사람의 제안을 받아들이고 그 결과를 마주하세요.',
                bittersweet: '{character} 루트에서 호감도 40 미만으로 마지막 날까지 가세요.',
                lateGood: '{character}의 고백을 미룬 뒤 마지막 기회에 마음을 전하세요.',
                confessFail: '{character}의 고백을 미루고 관계가 깊어지기 전에 마지막 고백을 선택하세요.',
                friend: '마지막 고백 대신 친구로 남는 쪽을 선택하세요.',
                mayhem: '여러 사람과 약속을 겹쳐 잡았다가 들킨 채로 마지막 날까지 가세요.',
                unresolved: '여러 사람 사이에서 누구도 고르지 않은 채 마지막 날까지 가세요.',
                alone: '아무 루트도 고르지 않은 채 마지막 날까지 가세요.'
            }
        },
        en: {
            discovered: 'endings found', complete: 'Discovered', locked: 'Undiscovered', hintLabel: 'Hint',
            labels: { perfect: 'PERFECT', true: 'TRUE LOVE', good: 'GOOD', counteroffer: 'A Shaken Choice', bittersweet: 'BITTERSWEET', lateGood: 'Late Confession', confessFail: 'Confession Failed', friend: 'Friends', mayhem: 'Fallout', unresolved: 'Crossed Answers', alone: 'Alone' },
            hints: {
                perfect: 'Finish {character}\'s route with 100 affinity.', true: 'Reach the last day of {character}\'s route with at least 60 affinity.', good: 'Accept {character}\'s confession and keep at least 40 affinity.', counteroffer: 'Accept someone else\'s offer after committing to {character}, then face the result.', bittersweet: 'Reach the last day of {character}\'s route below 40 affinity.', lateGood: 'Delay {character}\'s confession, then speak honestly at the final chance.', confessFail: 'Delay {character}\'s confession and confess again before the relationship is deep enough.', friend: 'Choose to remain friends instead of making the final confession.', mayhem: 'Make several promises and reach the last day after they are exposed.', unresolved: 'Reach the last day without choosing one answer among several relationships.', alone: 'Reach the last day without entering anyone\'s route.'
            }
        },
        es: {
            discovered: 'finales encontrados', complete: 'Descubierto', locked: 'Sin descubrir', hintLabel: 'Pista',
            labels: { perfect: 'PERFECT', true: 'TRUE LOVE', good: 'GOOD', counteroffer: 'Elección incierta', bittersweet: 'BITTERSWEET', lateGood: 'Confesión tardía', confessFail: 'Confesión fallida', friend: 'Amistad', mayhem: 'Ruptura', unresolved: 'Respuestas cruzadas', alone: 'Soledad' },
            hints: { perfect: 'Termina la ruta de {character} con 100 de afinidad.', true: 'Llega al último día de la ruta de {character} con al menos 60 de afinidad.', good: 'Acepta la confesión de {character} y conserva al menos 40 de afinidad.', counteroffer: 'Acepta la propuesta de otra persona después de comprometerte con {character} y afronta el resultado.', bittersweet: 'Llega al último día de la ruta de {character} con menos de 40 de afinidad.', lateGood: 'Aplaza la confesión de {character} y habla con sinceridad en la última oportunidad.', confessFail: 'Aplaza la confesión de {character} y vuelve a confesarte antes de que la relación sea suficiente.', friend: 'Elige seguir como amigos en lugar de hacer la confesión final.', mayhem: 'Haz varias promesas y deja que se descubran antes del último día.', unresolved: 'Llega al último día sin elegir una sola respuesta entre varias relaciones.', alone: 'Llega al último día sin entrar en la ruta de nadie.' }
        },
        ja: {
            discovered: '発見したエンディング', complete: '発見済み', locked: '未発見', hintLabel: 'ヒント',
            labels: { perfect: 'PERFECT', true: 'TRUE LOVE', good: 'GOOD', counteroffer: '揺れた選択', bittersweet: 'BITTERSWEET', lateGood: '遅い告白', confessFail: '告白失敗', friend: '友達', mayhem: '破局', unresolved: 'すれ違う答え', alone: 'ひとり' },
            hints: { perfect: '{character}ルートを好感度100で終えてください。', true: '{character}ルートの最終日を好感度60以上で迎えてください。', good: '{character}の告白を受け入れ、好感度40以上を保ってください。', counteroffer: '{character}との約束後に別の相手の提案を受け、その結果を見届けてください。', bittersweet: '{character}ルートの最終日を好感度40未満で迎えてください。', lateGood: '{character}の告白を保留し、最後の機会に本心を伝えてください。', confessFail: '{character}の告白を保留し、関係が十分に深まる前に最後の告白を選んでください。', friend: '最後の告白ではなく、友達でいる答えを選んでください。', mayhem: '複数の約束をして、それが知られたまま最終日を迎えてください。', unresolved: '複数の関係から一つの答えを選ばずに最終日を迎えてください。', alone: '誰のルートにも入らず最終日を迎えてください。' }
        },
        fr: {
            discovered: 'fins découvertes', complete: 'Découverte', locked: 'Non découverte', hintLabel: 'Indice',
            labels: { perfect: 'PERFECT', true: 'TRUE LOVE', good: 'GOOD', counteroffer: 'Choix ébranlé', bittersweet: 'BITTERSWEET', lateGood: 'Déclaration tardive', confessFail: 'Déclaration refusée', friend: 'Amitié', mayhem: 'Rupture', unresolved: 'Réponses croisées', alone: 'Solitude' },
            hints: { perfect: 'Terminez la route de {character} avec 100 d’affinité.', true: 'Atteignez le dernier jour de la route de {character} avec au moins 60 d’affinité.', good: 'Acceptez la déclaration de {character} et gardez au moins 40 d’affinité.', counteroffer: 'Acceptez la proposition d’une autre personne après votre engagement envers {character}, puis assumez-en les conséquences.', bittersweet: 'Atteignez le dernier jour de la route de {character} avec moins de 40 d’affinité.', lateGood: 'Repoussez la déclaration de {character}, puis dites la vérité à la dernière occasion.', confessFail: 'Repoussez la déclaration de {character}, puis avouez vos sentiments avant que la relation ne soit assez profonde.', friend: 'Choisissez de rester amis au lieu de faire la dernière déclaration.', mayhem: 'Multipliez les promesses et laissez-les être découvertes avant le dernier jour.', unresolved: 'Atteignez le dernier jour sans choisir une seule réponse parmi plusieurs relations.', alone: 'Atteignez le dernier jour sans entrer dans la route de qui que ce soit.' }
        },
        de: {
            discovered: 'Enden entdeckt', complete: 'Entdeckt', locked: 'Unentdeckt', hintLabel: 'Hinweis',
            labels: { perfect: 'PERFECT', true: 'TRUE LOVE', good: 'GOOD', counteroffer: 'Wankende Entscheidung', bittersweet: 'BITTERSWEET', lateGood: 'Spätes Geständnis', confessFail: 'Geständnis gescheitert', friend: 'Freundschaft', mayhem: 'Zerwürfnis', unresolved: 'Gekreuzte Antworten', alone: 'Allein' },
            hints: { perfect: 'Beende {character}s Route mit 100 Zuneigung.', true: 'Erreiche den letzten Tag von {character}s Route mit mindestens 60 Zuneigung.', good: 'Nimm {character}s Geständnis an und halte mindestens 40 Zuneigung.', counteroffer: 'Nimm nach deinem Versprechen an {character} das Angebot einer anderen Person an und stelle dich den Folgen.', bittersweet: 'Erreiche den letzten Tag von {character}s Route mit weniger als 40 Zuneigung.', lateGood: 'Verschiebe {character}s Geständnis und sprich bei der letzten Gelegenheit ehrlich.', confessFail: 'Verschiebe {character}s Geständnis und gestehe erneut, bevor die Beziehung tief genug ist.', friend: 'Entscheide dich beim letzten Geständnis dafür, Freunde zu bleiben.', mayhem: 'Gib mehrere Versprechen und lass sie vor dem letzten Tag auffliegen.', unresolved: 'Erreiche den letzten Tag, ohne dich zwischen mehreren Beziehungen zu entscheiden.', alone: 'Erreiche den letzten Tag, ohne eine Route zu beginnen.' }
        },
        pt: {
            discovered: 'finais encontrados', complete: 'Descoberto', locked: 'Não descoberto', hintLabel: 'Dica',
            labels: { perfect: 'PERFECT', true: 'TRUE LOVE', good: 'GOOD', counteroffer: 'Escolha abalada', bittersweet: 'BITTERSWEET', lateGood: 'Confissão tardia', confessFail: 'Confissão recusada', friend: 'Amizade', mayhem: 'Ruptura', unresolved: 'Respostas desencontradas', alone: 'Só' },
            hints: { perfect: 'Conclua a rota de {character} com 100 de afinidade.', true: 'Chegue ao último dia da rota de {character} com pelo menos 60 de afinidade.', good: 'Aceite a confissão de {character} e mantenha pelo menos 40 de afinidade.', counteroffer: 'Aceite a proposta de outra pessoa depois de se comprometer com {character} e encare o resultado.', bittersweet: 'Chegue ao último dia da rota de {character} com menos de 40 de afinidade.', lateGood: 'Adie a confissão de {character} e fale com sinceridade na última oportunidade.', confessFail: 'Adie a confissão de {character} e confesse antes que a relação esteja profunda o bastante.', friend: 'Escolha continuar como amigos em vez de fazer a confissão final.', mayhem: 'Faça várias promessas e deixe que sejam descobertas antes do último dia.', unresolved: 'Chegue ao último dia sem escolher uma única resposta entre vários relacionamentos.', alone: 'Chegue ao último dia sem entrar na rota de ninguém.' }
        },
        zh: {
            discovered: "已发现的结局", complete: "已全部发现", locked: "未发现", hintLabel: "提示",
            labels: {"perfect":"完美结局","true":"真爱结局","good":"好结局","counteroffer":"动摇的选择","bittersweet":"苦涩结局","lateGood":"迟来的告白","confessFail":"告白失败","friend":"朋友","mayhem":"混乱结局","unresolved":"未解结局","alone":"孤单"},
            hints: {"perfect":"以好感度100走完{character}的路线。","true":"以至少60的好感度迎来{character}路线的最后一天。","good":"接受{character}的告白，并保持至少40的好感度。","counteroffer":"在向{character}许下约定之后，接受别人的提议，并面对结果。","bittersweet":"以低于40的好感度迎来{character}路线的最后一天。","lateGood":"推迟{character}的告白，在最后的机会坦诚相告。","confessFail":"推迟{character}的告白，并在关系还不够深时再次告白。","friend":"最后选择继续做朋友，而不是告白。","mayhem":"许下多个约定，在事情败露后迎来最后一天。","unresolved":"面对多段关系，始终没有给出唯一的答案，直到最后一天。","alone":"不进入任何人的路线，直接迎来最后一天。"}
        }
    ,
        'zh-tw': {
            discovered: "已發現的結局", complete: "已全部發現", locked: "未發現", hintLabel: "提示",
            labels: {"perfect":"完美結局","true":"真愛結局","good":"好結局","counteroffer":"動搖的選擇","bittersweet":"苦澀結局","lateGood":"遲來的告白","confessFail":"告白失敗","friend":"朋友","mayhem":"混亂結局","unresolved":"未解結局","alone":"孤單"},
            hints: {"perfect":"以好感度100走完{character}的路線。","true":"以至少60的好感度迎來{character}路線的最後一天。","good":"接受{character}的告白，並保持至少40的好感度。","counteroffer":"在向{character}許下約定之後，接受別人的提議，並面對結果。","bittersweet":"以低於40的好感度迎來{character}路線的最後一天。","lateGood":"推遲{character}的告白，在最後的機會坦誠相告。","confessFail":"推遲{character}的告白，並在關係還不夠深時再次告白。","friend":"最後選擇繼續做朋友，而不是告白。","mayhem":"許下多個約定，在事情敗露後迎來最後一天。","unresolved":"面對多段關係，始終沒有給出唯一的答案，直到最後一天。","alone":"不進入任何人的路線，直接迎來最後一天。"}
        }
    };
GalleryData.bgm = {
        ko: [
            { id: 'intro', name: '메인 테마', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: '상쾌한 아침', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: '학교 일상', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: '평화로운 오후', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: '노을 지는 하굣길', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: '노을 직전', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: '약속 있는 오후', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: '고요한 밤', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: '비밀스러운 밤', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: '수상한 기운', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: '고백', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: '엔딩 테마', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ],
        en: [
            { id: 'intro', name: 'Main Theme', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: 'Fresh Morning', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: 'Everyday School Life', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: 'Peaceful Afternoon', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: 'The Walk Home at Sunset', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: 'Just Before Sunset', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: 'An Afternoon With Plans', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: 'Quiet Night', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: 'Secret Night', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: 'Something in the Air', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: 'Confession', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: 'Ending Theme', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ],
        es: [
            { id: 'intro', name: 'Tema principal', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: 'Mañana fresca', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: 'Vida escolar', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: 'Tarde tranquila', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: 'Camino a casa al atardecer', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: 'Justo antes del atardecer', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: 'Una tarde con cita', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: 'Noche tranquila', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: 'Noche secreta', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: 'Algo extraño en el aire', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: 'Confesión', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: 'Tema final', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ],
        ja: [
            { id: 'intro', name: 'メインテーマ', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: 'さわやかな朝', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: '学校の日常', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: '穏やかな午後', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: '夕焼けの帰り道', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: '日没の直前', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: '約束のある午後', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: '静かな夜', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: '秘密の夜', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: '怪しい気配', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: '告白', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: 'エンディングテーマ', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ],
        fr: [
            { id: 'intro', name: 'Thème principal', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: 'Matin frais', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: 'Le quotidien à l\'école', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: 'Après-midi paisible', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: 'Le chemin du retour au crépuscule', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: 'Juste avant le coucher du soleil', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: 'Un après-midi avec un rendez-vous', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: 'Nuit calme', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: 'Nuit secrète', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: 'Une présence étrange', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: 'Déclaration', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: 'Thème de fin', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ],
        de: [
            { id: 'intro', name: 'Hauptthema', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: 'Frischer Morgen', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: 'Schulalltag', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: 'Friedlicher Nachmittag', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: 'Heimweg im Abendrot', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: 'Kurz vor Sonnenuntergang', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: 'Ein Nachmittag mit Verabredung', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: 'Ruhige Nacht', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: 'Geheimnisvolle Nacht', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: 'Eine seltsame Vorahnung', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: 'Liebesgeständnis', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: 'Schlussthema', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ],
        pt: [
            { id: 'intro', name: 'Tema principal', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: 'Manhã fresca', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: 'Rotina escolar', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: 'Tarde tranquila', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: 'Volta para casa ao pôr do sol', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: 'Logo antes do pôr do sol', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: 'Uma tarde com encontro', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: 'Noite tranquila', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: 'Noite secreta', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: 'Algo estranho no ar', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: 'Confissão', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: 'Tema de encerramento', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ],
        zh: [
            { id: 'intro', name: '主题曲', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: '清爽的早晨', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: '日常校园生活', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: '悠闲的午后', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: '夕阳下的回家路', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: '日落之前', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: '有约会的下午', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: '安静的夜晚', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: '秘密的夜晚', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: '空气中的异样', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: '告白', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: '片尾曲', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ]
    ,
        'zh-tw': [
            { id: 'intro', name: '主題曲', artist: 'Cupid OST', duration: '2:30', file: 'assets/audio/bgm/intro.mp3' },
            { id: 'morning', name: '清爽的早晨', artist: 'Cupid OST', duration: '3:25', file: 'assets/audio/bgm/morning.mp3' },
            { id: 'daily', name: '日常校園生活', artist: 'Cupid OST', duration: '3:15', file: 'assets/audio/bgm/daily.mp3' },
            { id: 'daily2', name: '悠閒的午後', artist: 'Cupid OST', duration: '3:00', file: 'assets/audio/bgm/daily2.mp3' },
            { id: 'sunset1', name: '夕陽下的回家路', artist: 'Cupid OST', duration: '2:45', file: 'assets/audio/bgm/sunset1.mp3' },
            { id: 'sunset2', name: '日落之前', artist: 'Cupid OST', duration: '2:50', file: 'assets/audio/bgm/sunset2.mp3' },
            { id: 'date', name: '有約會的下午', artist: 'Cupid OST', duration: '4:16', file: 'assets/audio/bgm/date.mp3' },
            { id: 'night1', name: '安靜的夜晚', artist: 'Cupid OST', duration: '3:20', file: 'assets/audio/bgm/night1.mp3' },
            { id: 'night2', name: '秘密的夜晚', artist: 'Cupid OST', duration: '3:10', file: 'assets/audio/bgm/night2.mp3' },
            { id: 'mystery', name: '空氣中的異樣', artist: 'Cupid OST', duration: '5:16', file: 'assets/audio/bgm/mystery.mp3' },
            { id: 'confession', name: '告白', artist: 'Cupid OST', duration: '6:43', file: 'assets/audio/bgm/confession.mp3' },
            { id: 'ending', name: '片尾曲', artist: 'Cupid OST', duration: '4:56', file: 'assets/audio/bgm/ending.mp3' }
        ]
    };

for (const localizedCharacters of Object.values(GalleryData.characters)) {
    for (const charId of ['seyoun', 'yuna', 'dain', 'teacher', 'nurse']) {
        const expressions = (((__oc5 = localizedCharacters[charId]) === null || __oc5 === void 0 ? void 0 : __oc5.expressions));
        if (!Array.isArray(expressions) || expressions.includes('climax')) continue;
        const bikiniIndex = expressions.indexOf('bikini');
        expressions.splice(bikiniIndex >= 0 ? bikiniIndex : expressions.length, 0, 'climax');
    }
}

// 전역 접근을 위해 window에 노출 (다른 스크립트에서 사용 가능)
const haeunGalleryProfiles = {
    "ko": {
        "id": "haeun",
        "name": "하은",
        "title": "대화로 가까워진 후배",
        "shortDescription": "서연을 걱정하던 학생회 후배. 어려운 말도 존댓말로 또박또박 전한다.",
        "description": "서연을 걱정하던 후배. 남의 말보다 직접 나눈 대화를 믿고 불편한 일도 존댓말로 분명히 말한다. 서연과 주인공을 응원하다 흔들리는 감정을 깨닫고 서연에게 미안해하면서도 축제 뒤 단둘이 나눈 대화 끝에 연인이 된다.",
        "age": "만 19세",
        "birthday": "미공개",
        "height": "미공개",
        "weight": "미공개",
        "bust": "미공개",
        "hobby": "미공개",
        "personality": "예의 바름, 솔직하고 당찬 태도",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    },
    "en": {
        "id": "haeun",
        "name": "Haeun",
        "title": "A bond built through conversation",
        "shortDescription": "A second-year student who worried about Seoyeon. She trusts direct conversations over rumors and voices discomfort politely but clearly. Private conversations after the festival can lead to a relationship. She cheers for Seoyeon and the protagonist, then notices her own heart wavering, and slowly decides while carrying her guilt.",
        "description": "A second-year student who worried about Seoyeon. She trusts direct conversations over rumors and voices discomfort politely but clearly. Private conversations after the festival can lead to a relationship. She cheers for Seoyeon and the protagonist, then notices her own heart wavering, and slowly decides while carrying her guilt.",
        "age": "19 years old",
        "birthday": "Not specified",
        "height": "Not specified",
        "weight": "Not specified",
        "bust": "Not specified",
        "hobby": "Not specified",
        "personality": "A second-year student who worried about Seoyeon. She trusts direct conversations over rumors and voices discomfort politely but clearly. Private conversations after the festival can lead to a relationship. She cheers for Seoyeon and the protagonist, then notices her own heart wavering, and slowly decides while carrying her guilt.",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    },
    "ja": {
        "id": "haeun",
        "name": "ハウン",
        "title": "会話を重ねた後輩",
        "shortDescription": "ソヨンを心配していた後輩。噂より直接の会話を信じ、不快なことも丁寧にはっきり伝える。文化祭後、二人の会話を重ねて恋人になる。ソヨンと主人公を応援するうちに自分の気持ちが揺れていると気づき、申し訳なさを抱えたままゆっくり心を決める。",
        "description": "ソヨンを心配していた後輩。噂より直接の会話を信じ、不快なことも丁寧にはっきり伝える。文化祭後、二人の会話を重ねて恋人になる。ソヨンと主人公を応援するうちに自分の気持ちが揺れていると気づき、申し訳なさを抱えたままゆっくり心を決める。",
        "age": "19歳",
        "birthday": "非公開",
        "height": "非公開",
        "weight": "非公開",
        "bust": "非公開",
        "hobby": "非公開",
        "personality": "ソヨンを心配していた後輩。噂より直接の会話を信じ、不快なことも丁寧にはっきり伝える。文化祭後、二人の会話を重ねて恋人になる。ソヨンと主人公を応援するうちに自分の気持ちが揺れていると気づき、申し訳なさを抱えたままゆっくり心を決める。",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    },
    "es": {
        "id": "haeun",
        "name": "Haeun",
        "title": "Un vínculo entre conversaciones",
        "shortDescription": "Una compañera de un curso menor que se preocupaba por Seoyeon. Confía en las conversaciones directas y expresa su incomodidad con cortesía y claridad. Las charlas a solas tras el festival pueden llevar a una relación. Apoya a Seoyeon y al protagonista, nota que su propio corazón vacila y decide despacio, cargando con su culpa.",
        "description": "Una compañera de un curso menor que se preocupaba por Seoyeon. Confía en las conversaciones directas y expresa su incomodidad con cortesía y claridad. Las charlas a solas tras el festival pueden llevar a una relación. Apoya a Seoyeon y al protagonista, nota que su propio corazón vacila y decide despacio, cargando con su culpa.",
        "age": "19 años",
        "birthday": "Sin especificar",
        "height": "Sin especificar",
        "weight": "Sin especificar",
        "bust": "Sin especificar",
        "hobby": "Sin especificar",
        "personality": "Una compañera de un curso menor que se preocupaba por Seoyeon. Confía en las conversaciones directas y expresa su incomodidad con cortesía y claridad. Las charlas a solas tras el festival pueden llevar a una relación. Apoya a Seoyeon y al protagonista, nota que su propio corazón vacila y decide despacio, cargando con su culpa.",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    },
    "fr": {
        "id": "haeun",
        "name": "Haeun",
        "title": "Un lien né des conversations",
        "shortDescription": "Une élève de deuxième année qui s’inquiétait pour Seoyeon. Elle se fie aux échanges directs et dit clairement ce qui la gêne, sans perdre sa politesse. Après le festival, les conversations à deux peuvent mener à une relation. Elle soutient Seoyeon et le protagoniste, puis remarque que son propre cœur vacille et se décide lentement en portant sa culpabilité.",
        "description": "Une élève de deuxième année qui s’inquiétait pour Seoyeon. Elle se fie aux échanges directs et dit clairement ce qui la gêne, sans perdre sa politesse. Après le festival, les conversations à deux peuvent mener à une relation. Elle soutient Seoyeon et le protagoniste, puis remarque que son propre cœur vacille et se décide lentement en portant sa culpabilité.",
        "age": "19 ans",
        "birthday": "Non précisé",
        "height": "Non précisé",
        "weight": "Non précisé",
        "bust": "Non précisé",
        "hobby": "Non précisé",
        "personality": "Une élève de deuxième année qui s’inquiétait pour Seoyeon. Elle se fie aux échanges directs et dit clairement ce qui la gêne, sans perdre sa politesse. Après le festival, les conversations à deux peuvent mener à une relation. Elle soutient Seoyeon et le protagoniste, puis remarque que son propre cœur vacille et se décide lentement en portant sa culpabilité.",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    },
    "de": {
        "id": "haeun",
        "name": "Haeun",
        "title": "Durch Gespräche vertraut",
        "shortDescription": "Eine Schülerin im zweiten Jahr, die sich um Seoyeon sorgte. Sie vertraut direkten Gesprächen und spricht höflich, aber deutlich an, was sie stört. Gespräche zu zweit nach dem Fest können zu einer Beziehung führen. Sie unterstützt Seoyeon und den Protagonisten, bemerkt dann ihr eigenes Schwanken und entscheidet sich langsam, mit ihren Schuldgefühlen im Gepäck.",
        "description": "Eine Schülerin im zweiten Jahr, die sich um Seoyeon sorgte. Sie vertraut direkten Gesprächen und spricht höflich, aber deutlich an, was sie stört. Gespräche zu zweit nach dem Fest können zu einer Beziehung führen. Sie unterstützt Seoyeon und den Protagonisten, bemerkt dann ihr eigenes Schwanken und entscheidet sich langsam, mit ihren Schuldgefühlen im Gepäck.",
        "age": "19 Jahre",
        "birthday": "Nicht angegeben",
        "height": "Nicht angegeben",
        "weight": "Nicht angegeben",
        "bust": "Nicht angegeben",
        "hobby": "Nicht angegeben",
        "personality": "Eine Schülerin im zweiten Jahr, die sich um Seoyeon sorgte. Sie vertraut direkten Gesprächen und spricht höflich, aber deutlich an, was sie stört. Gespräche zu zweit nach dem Fest können zu einer Beziehung führen. Sie unterstützt Seoyeon und den Protagonisten, bemerkt dann ihr eigenes Schwanken und entscheidet sich langsam, mit ihren Schuldgefühlen im Gepäck.",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    },
    "pt": {
        "id": "haeun",
        "name": "Haeun",
        "title": "Um vínculo criado em conversas",
        "shortDescription": "Uma aluna do segundo ano que se preocupava com Seoyeon. Confia em conversas diretas e expressa seu desconforto com educação e clareza. Conversas a sós após o festival podem levar a um namoro. Ela torce por Seoyeon e pelo protagonista, percebe que o próprio coração vacila e decide devagar, carregando a culpa.",
        "description": "Uma aluna do segundo ano que se preocupava com Seoyeon. Confia em conversas diretas e expressa seu desconforto com educação e clareza. Conversas a sós após o festival podem levar a um namoro. Ela torce por Seoyeon e pelo protagonista, percebe que o próprio coração vacila e decide devagar, carregando a culpa.",
        "age": "19 anos",
        "birthday": "Não informado",
        "height": "Não informado",
        "weight": "Não informado",
        "bust": "Não informado",
        "hobby": "Não informado",
        "personality": "Uma aluna do segundo ano que se preocupava com Seoyeon. Confia em conversas diretas e expressa seu desconforto com educação e clareza. Conversas a sós após o festival podem levar a um namoro. Ela torce por Seoyeon e pelo protagonista, percebe que o próprio coração vacila e decide devagar, carregando a culpa.",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    },
    "zh": {
        "id": "haeun",
        "name": "夏恩",
        "title": "靠聊天走近的学妹",
        "shortDescription": "一直担心着书妍的学妹。比起传言，她更相信当面谈话，不舒服时会有礼貌但清楚地说出来。校园节之后的单独谈话，也许会发展成一段恋情。她支持着书妍和主角，却发现自己的心也在动摇，带着愧疚慢慢做出决定。",
        "description": "一直担心着书妍的学妹。比起传言，她更相信当面谈话，不舒服时会有礼貌但清楚地说出来。校园节之后的单独谈话，也许会发展成一段恋情。她支持着书妍和主角，却发现自己的心也在动摇，带着愧疚慢慢做出决定。",
        "age": "19岁",
        "birthday": "未公开",
        "height": "未公开",
        "weight": "未公开",
        "bust": "未公开",
        "hobby": "未公开",
        "personality": "一直担心着书妍的学妹。比起传言，她更相信当面谈话，不舒服时会有礼貌但清楚地说出来。校园节之后的单独谈话，也许会发展成一段恋情。她支持着书妍和主角，却发现自己的心也在动摇，带着愧疚慢慢做出决定。",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    }
,
    "zh-tw": {
        "id": "haeun",
        "name": "夏恩",
        "title": "靠聊天走近的學妹",
        "shortDescription": "一直擔心著書妍的學妹。比起傳言，她更相信當面談話，不舒服時會有禮貌但清楚地說出來。校園節之後的單獨談話，也許會發展成一段戀情。她支援著書妍和主角，卻發現自己的心也在動搖，帶著愧疚慢慢做出決定。",
        "description": "一直擔心著書妍的學妹。比起傳言，她更相信當面談話，不舒服時會有禮貌但清楚地說出來。校園節之後的單獨談話，也許會發展成一段戀情。她支援著書妍和主角，卻發現自己的心也在動搖，帶著愧疚慢慢做出決定。",
        "age": "19歲",
        "birthday": "未公開",
        "height": "未公開",
        "weight": "未公開",
        "bust": "未公開",
        "hobby": "未公開",
        "personality": "一直擔心著書妍的學妹。比起傳言，她更相信當面談話，不舒服時會有禮貌但清楚地說出來。校園節之後的單獨談話，也許會發展成一段戀情。她支援著書妍和主角，卻發現自己的心也在動搖，帶著愧疚慢慢做出決定。",
        "expressions": [
            "normal",
            "worried",
            "firm",
            "relieved"
        ]
    }
};
for (const [lang, profile] of Object.entries(haeunGalleryProfiles)) {
    profile.expressions.push('shy', 'smile', 'sad');
    GalleryData.characters[lang].haeun = profile;
    Object.assign(GalleryData.expressions[lang], {
        firm: {"ko":"단호함","en":"Firm","ja":"毅然","es":"Firme","fr":"Ferme","de":"Entschlossen","pt":"Firme","zh":"坚决", "zh-tw":"堅決"}[lang],
        relieved: {"ko":"안도","en":"Relieved","ja":"安堵","es":"Aliviada","fr":"Soulagée","de":"Erleichtert","pt":"Aliviada","zh":"安心", "zh-tw":"安心"}[lang]
    });
}
const haeunEndingCG = {
    "ko": {
        "id": "ending_perfect_haeun",
        "name": "내일은 둘이서",
        "character": "하은",
        "description": "축제 뒤 공원 벤치에서 내 옆에 앉아 사귀자고 말하는 하은",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "하은을 선택하고 호감도 100으로 하은 엔딩 보기"
    },
    "en": {
        "id": "ending_perfect_haeun",
        "name": "Tomorrow, Just Us",
        "character": "Haeun",
        "description": "After the festival, Haeun sits beside the protagonist on a park bench and agrees to date",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "Choose Haeun and reach her ending at 100 affinity"
    },
    "ja": {
        "id": "ending_perfect_haeun",
        "name": "明日は二人で",
        "character": "ハウン",
        "description": "文化祭の後、公園のベンチで隣に座り、付き合おうと伝えるハウン",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "ハウンを選び、好感度100でエンディングを見る"
    },
    "es": {
        "id": "ending_perfect_haeun",
        "name": "Mañana, solo nosotros",
        "character": "Haeun",
        "description": "Después del festival, Haeun se sienta junto al protagonista en una banca del parque y acepta ser su pareja",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "Elige a Haeun y alcanza su final con 100 de afinidad"
    },
    "fr": {
        "id": "ending_perfect_haeun",
        "name": "Demain, tous les deux",
        "character": "Haeun",
        "description": "Après le festival, Haeun s’assoit près du protagoniste sur un banc du parc et accepte de sortir avec lui",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "Choisir Haeun et atteindre sa fin avec 100 d’affinité"
    },
    "de": {
        "id": "ending_perfect_haeun",
        "name": "Morgen, nur wir",
        "character": "Haeun",
        "description": "Nach dem Fest setzt sich Haeun im Park neben den Protagonisten und stimmt einer Beziehung zu",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "Wähle Haeun und erreiche ihr Ende mit 100 Zuneigung"
    },
    "pt": {
        "id": "ending_perfect_haeun",
        "name": "Amanhã, só nós",
        "character": "Haeun",
        "description": "Após o festival, Haeun se senta ao lado do protagonista no banco do parque e aceita namorar",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "Escolha Haeun e alcance o final dela com 100 de afinidade"
    },
    "zh": {
        "id": "ending_perfect_haeun",
        "name": "明天，只有我们",
        "character": "夏恩",
        "description": "校园节之后，夏恩在公园长椅上坐到主角身旁，提出交往",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "选择夏恩，以好感度100达成她的结局"
    }
,
    "zh-tw": {
        "id": "ending_perfect_haeun",
        "name": "明天，只有我們",
        "character": "夏恩",
        "description": "校園節之後，夏恩在公園長椅上坐到主角身旁，提出交往",
        "file": "assets/images/background/ending_perfect_haeun.png",
        "thumbnail": "assets/images/background/ending_perfect_haeun.webp",
        "unlockHint": "選擇夏恩，以好感度100達成她的結局"
    }
};
for (const [lang, cg] of Object.entries(haeunEndingCG)) GalleryData.cg[lang].push(cg);
// Preserve the archived asset and old save records; the rewritten ending uses ending_perfect_nurse.
GalleryData.RETIRED_CG_IDS = Object.freeze(['nurse_home_event1']);
for (const lang of Object.keys(GalleryData.cg)) {
    GalleryData.cg[lang] = GalleryData.cg[lang].filter(cg => !GalleryData.RETIRED_CG_IDS.includes(cg.id));
}
window.GalleryData = GalleryData;
const exhaustedExpressionLabels = { ko: '탈진', en: 'Exhausted', ja: '疲労困憊', es: 'Agotamiento', fr: 'Épuisement', de: 'Erschöpft', pt: 'Exaustão', zh: '疲惫不堪' , 'zh-tw': '疲憊不堪' };
const surprisedExpressionLabels = { ko: '놀람', en: 'Surprised', ja: '驚き', es: 'Sorprendida', fr: 'Surprise', de: 'Überrascht', pt: 'Surpresa', zh: '惊讶' , 'zh-tw': '驚訝' };
const softSmileExpressionLabels = { ko: '살짝 미소', en: 'Soft Smile', ja: '微笑み', es: 'Sonrisa suave', fr: 'Sourire doux', de: 'Sanftes Lächeln', pt: 'Sorriso suave', zh: '浅笑' , 'zh-tw': '淺笑' };
const scaredExpressionLabels = { ko: '공포', en: 'Scared', ja: '恐怖', es: 'Asustada', fr: 'Effrayée', de: 'Verängstigt', pt: 'Assustada', zh: '恐惧' , 'zh-tw': '恐懼' };
const aegyoExpressionLabels = { ko: '애교', en: 'Coy Charm', ja: '愛嬌', es: 'Coqueta', fr: 'Charmeuse', de: 'Kokett', pt: 'Charmosa', zh: '撒娇' , 'zh-tw': '撒嬌' };
const ahegaoExpressionLabels = { ko: '아헤가오', en: 'Ahegao', ja: 'アヘ顔', es: 'Ahegao', fr: 'Ahegao', de: 'Ahegao', pt: 'Ahegao', zh: '阿黑颜' , 'zh-tw': '阿黑顏' };
const faintedExpressionLabels = { ko: '졸도', en: 'Fainted', ja: '気絶', es: 'Desmayada', fr: 'Évanouie', de: 'Ohnmächtig', pt: 'Desmaiada', zh: '晕倒' , 'zh-tw': '暈倒' };
const dazedExpressionLabels = { ko: '멍함 (기절)', en: 'Dazed', ja: '呆然', es: 'Aturdida', fr: 'Hébétée', de: 'Benommen', pt: 'Atordoada', zh: '失神' , 'zh-tw': '失神' };
const disgustedExpressionLabels = { ko: '혐오 (질색)', en: 'Disgusted', ja: '嫌悪', es: 'Disgustada', fr: 'Dégoûtée', de: 'Angewidert', pt: 'Enjoada', zh: '厌恶' , 'zh-tw': '厭惡' };
const smirkExpressionLabels = { ko: '비웃음 (썩소)', en: 'Smirk', ja: 'ニヤリ', es: 'Sonrisa burlona', fr: 'Sourire en coin', de: 'Spöttisches Grinsen', pt: 'Sorriso irônico', zh: '坏笑' , 'zh-tw': '壞笑' };
const furiousExpressionLabels = { ko: '격노', en: 'Furious', ja: '激怒', es: 'Furiosa', fr: 'Furieuse', de: 'Wütend', pt: 'Furiosa', zh: '暴怒' , 'zh-tw': '暴怒' };
const confusedExpressionLabels = { ko: '어리둥절 (당황)', en: 'Confused', ja: '困惑', es: 'Confundida', fr: 'Confuse', de: 'Verwirrt', pt: 'Confusa', zh: '困惑' , 'zh-tw': '困惑' };
const relievedExpressionLabels = { ko: '안도', en: 'Relieved', ja: '安堵', es: 'Aliviada', fr: 'Soulagée', de: 'Erleichtert', pt: 'Aliviada', zh: '松了口气' , 'zh-tw': '鬆了口氣' };
const sobExpressionLabels = { ko: '오열 (통곡)', en: 'Sobbing', ja: '号泣', es: 'Sollozando', fr: 'En sanglots', de: 'Schluchzend', pt: 'Soluçando', zh: '痛哭' , 'zh-tw': '痛哭' };
const screamExpressionLabels = { ko: '비명 (경악)', en: 'Screaming', ja: '悲鳴', es: 'Gritando', fr: 'Hurlant', de: 'Schreiend', pt: 'Gritando', zh: '尖叫' , 'zh-tw': '尖叫' };
const chokingExpressionLabels = { ko: '질식', en: 'Choking', ja: '窒息', es: 'Ahogándose', fr: 'Étouffant', de: 'Würgend', pt: 'Engasgando', zh: '窒息' , 'zh-tw': '窒息' };
const deadExpressionLabels = { ko: '사망 (시체)', en: 'Dead', ja: '死亡', es: 'Muerta', fr: 'Morte', de: 'Tot', pt: 'Morta', zh: '死亡' , 'zh-tw': '死亡' };
const humiliatedExpressionLabels = { ko: '굴욕 (수치)', en: 'Humiliated', ja: '屈辱', es: 'Humillada', fr: 'Humiliée', de: 'Gedemütigt', pt: 'Humilhada', zh: '屈辱' , 'zh-tw': '屈辱' };
const dumbfoundedExpressionLabels = { ko: '어이없음 (황당)', en: 'Dumbfounded', ja: '呆れ (ジト目)', es: 'Atónita', fr: 'Sidérée', de: 'Fassungslos', pt: 'Perplexa', zh: '无语' , 'zh-tw': '無語' };
const pleadingExpressionLabels = { ko: '애원 (간청)', en: 'Pleading', ja: '懇願', es: 'Suplicante', fr: 'Suppliante', de: 'Flehend', pt: 'Suplicante', zh: '哀求' , 'zh-tw': '哀求' };
const entrancedExpressionLabels = { ko: '황홀 (매혹)', en: 'Entranced', ja: '恍惚', es: 'Extasiada', fr: 'Envoûtée', de: 'Verzückt', pt: 'Extasiada', zh: '恍惚' , 'zh-tw': '恍惚' };
const seductiveExpressionLabels = { ko: '유혹', en: 'Seductive', ja: '誘惑', es: 'Seductora', fr: 'Séduisante', de: 'Verführerisch', pt: 'Sedutora', zh: '诱惑' , 'zh-tw': '誘惑' };
const jealousExpressionLabels = { ko: '질투', en: 'Jealous', ja: '嫉妬', es: 'Celosa', fr: 'Jalouse', de: 'Eifersüchtig', pt: 'Ciumenta', zh: '嫉妒' , 'zh-tw': '嫉妒' };
const coldExpressionLabels = { ko: '냉담 (경멸)', en: 'Cold Glare', ja: '冷淡 (軽蔑)', es: 'Mirada fría', fr: 'Regard froid', de: 'Kalter Blick', pt: 'Olhar frio', zh: '冷漠' , 'zh-tw': '冷漠' };
const suspiciousExpressionLabels = { ko: '의심 (추궁)', en: 'Suspicious', ja: '疑念 (追及)', es: 'Sospechosa', fr: 'Soupçonneuse', de: 'Misstrauisch', pt: 'Desconfiada', zh: '怀疑' , 'zh-tw': '懷疑' };
const lovestruckExpressionLabels = { ko: '사랑에 빠짐', en: 'Lovestruck', ja: 'メロメロ (溺愛)', es: 'Enamorada', fr: 'Éprise', de: 'Verliebt', pt: 'Apaixonada', zh: '沉溺爱意' , 'zh-tw': '沉溺愛意' };
const kissExpressionLabels = { ko: '입맞춤 (키스)', en: 'Kiss', ja: 'キス', es: 'Beso', fr: 'Baiser', de: 'Kuss', pt: 'Beijo', zh: '亲吻' , 'zh-tw': '親吻' };
const afterglowExpressionLabels = { ko: '여운 (사후)', en: 'Afterglow', ja: '事後の余韻', es: 'Resplandor íntimo', fr: 'Extase apaisée', de: 'Nachglühen', pt: 'Êxtase pós-amor', zh: '事后余韵' , 'zh-tw': '事後餘韻' };
const enduringExpressionLabels = { ko: '신음 참기', en: 'Enduring', ja: '声を堪える', es: 'Conteniéndose', fr: 'Se retenant', de: 'Zurückhaltend', pt: 'Contendo-se', zh: '忍耐呻吟' , 'zh-tw': '忍耐呻吟' };
const oralServiceExpressionLabels = { ko: '구강 봉사 (낼름)', en: 'Oral Service', ja: '舌出し奉仕', es: 'Servicio oral', fr: 'Caresse orale', de: 'Hingebungsvoll', pt: 'Carícia oral', zh: '伸舌侍奉' , 'zh-tw': '伸舌侍奉' };
const undressedShyExpressionLabels = { ko: '흐트러진 옷차림 (수치)', en: 'Disheveled & Shy', ja: '着崩れ (羞恥)', es: 'Desarreglada y tímida', fr: 'Débraillée et pudique', de: 'Zerzaust und scheu', pt: 'Desalinhada e tímida', zh: '衣衫不整 (羞耻)' , 'zh-tw': '衣衫不整 (羞恥)' };
const dominantArousedExpressionLabels = { ko: '주도적 흥분 (도발)', en: 'Dominant Arousal', ja: '主導的な興奮', es: 'Excitación dominante', fr: 'Désir dominant', de: 'Dominante Erregung', pt: 'Excitação dominante', zh: '主导兴奋' , 'zh-tw': '主導興奮' };
const messyAfterglowExpressionLabels = { ko: '격렬한 정사 직후', en: 'Intense Afterglow', ja: '激しい事後の余韻', es: 'Resplandor intenso', fr: 'Après-coup intense', de: 'Intensives Nachglühen', pt: 'Pós-amor intenso', zh: '激烈事后余韵' , 'zh-tw': '激烈事後餘韻' };
const beggingLustExpressionLabels = { ko: '간절한 애원', en: 'Craving & Pleading', ja: 'おねだり (渇望)', es: 'Deseo suplicante', fr: 'Désir suppliant', de: 'Flehendes Verlangen', pt: 'Desejo suplicante', zh: '渴求哀求' , 'zh-tw': '渴求哀求' };
const betrayedExpressionLabels = { ko: '배신감 (충격)', en: 'Betrayed', ja: '裏切りのショック', es: 'Traicionada', fr: 'Trahie', de: 'Verraten', pt: 'Traída', zh: '遭背叛 (震惊)' , 'zh-tw': '遭背叛 (震驚)' };
const combatReadyExpressionLabels = { ko: '무력 제압 (경고)', en: 'Combat Ready', ja: '威圧 (制圧態勢)', es: 'Lista para actuar', fr: 'Prête à intervenir', de: 'Kampfbereit', pt: 'Pronta para agir', zh: '武力压制 (警告)' , 'zh-tw': '武力壓制 (警告)' };
const groggyExpressionLabels = { ko: '의식 회복 (어지러움)', en: 'Groggy', ja: '意識回復 (めまい)', es: 'Aturdida', fr: 'Étourdie', de: 'Benommen', pt: 'Tonta', zh: '意识恢复 (眩晕)' , 'zh-tw': '意識恢復 (眩暈)' };
const schemingExpressionLabels = { ko: '능청스러운 장난', en: 'Playful Scheming', ja: '悪戯っぽい企み', es: 'Travesura pícara', fr: 'Malicieuse', de: 'Schelmisch', pt: 'Travessura', zh: '狡黠玩笑' , 'zh-tw': '狡黠玩笑' };
const touchedExpressionLabels = { ko: '깊은 감동 (울컥)', en: 'Deeply Touched', ja: '深い感動', es: 'Conmovida', fr: 'Émue aux larmes', de: 'Tief gerührt', pt: 'Comovida', zh: '深受感动' , 'zh-tw': '深受感動' };
const sleepingExpressionLabels = { ko: '평온한 수면', en: 'Sleeping', ja: '安らかな眠り', es: 'Durmiendo', fr: 'Endormie', de: 'Schlafend', pt: 'Dormindo', zh: '安睡' , 'zh-tw': '安睡' };
const thinkingExpressionLabels = { ko: '고민 (생각)', en: 'Thinking', ja: '思案', es: 'Pensativa', fr: 'Songeuse', de: 'Nachdenklich', pt: 'Pensativa', zh: '沉思' , 'zh-tw': '沉思' };
const proudExpressionLabels = { ko: '당당함 (뿌듯)', en: 'Proud', ja: '得意げ', es: 'Orgullosa', fr: 'Fière', de: 'Stolz', pt: 'Orgulhosa', zh: '骄傲 (自豪)' , 'zh-tw': '驕傲 (自豪)' };
const obsessedExpressionLabels = { ko: '집착 (섬뜩한 미소)', en: 'Obsessed', ja: '執着 (ヤンデレ)', es: 'Obsesionada', fr: 'Obsédée', de: 'Besessen', pt: 'Obcecada', zh: '执念 (阴森微笑)' , 'zh-tw': '執念 (陰森微笑)' };
const tipsyExpressionLabels = { ko: '취함 (알딸딸)', en: 'Tipsy', ja: 'ほろ酔い', es: 'Achispada', fr: 'Éméchée', de: 'Beschwipst', pt: 'Altinha', zh: '微醺' , 'zh-tw': '微醺' };
const secretEnduringExpressionLabels = { ko: '몰래 참기 (입막음)', en: 'Secretly Enduring', ja: '口を押さえて我慢', es: 'Conteniéndose en secreto', fr: 'Se retenant en secret', de: 'Heimlich zurückhaltend', pt: 'Contendo-se às escondidas', zh: '捂嘴强忍' , 'zh-tw': '捂嘴強忍' };
const sensitiveShiverExpressionLabels = { ko: '움찔 전율', en: 'Sensitive Shiver', ja: 'ビクッと震え', es: 'Escalofrío sensible', fr: 'Frisson sensible', de: 'Empfindliches Schaudern', pt: 'Arrepio sensível', zh: '敏感战栗' , 'zh-tw': '敏感戰慄' };
const hungryLustExpressionLabels = { ko: '억누른 욕정', en: 'Hungry Lust', ja: '抑えきれぬ欲情', es: 'Deseo hambriento', fr: 'Désir affamé', de: 'Hungriges Verlangen', pt: 'Desejo voraz', zh: '难耐欲望' , 'zh-tw': '難耐慾望' };
const submissiveLustExpressionLabels = { ko: '순종적인 눈빛', en: 'Submissive Gaze', ja: '従順な上目遣い', es: 'Mirada sumisa', fr: 'Regard soumis', de: 'Unterwürfiger Blick', pt: 'Olhar submisso', zh: '顺从仰视' , 'zh-tw': '順從仰視' };
const conflictedPleasureExpressionLabels = { ko: '갈등 속 쾌감', en: 'Conflicted Pleasure', ja: '葛藤する快感', es: 'Placer en conflicto', fr: 'Plaisir partagé', de: 'Zwiespältige Lust', pt: 'Prazer em conflito', zh: '挣扎快感' , 'zh-tw': '掙扎快感' };
const overwhelmedPleasureExpressionLabels = { ko: '쾌감의 눈물 (한계)', en: 'Overwhelmed Pleasure', ja: '快感の涙 (限界)', es: 'Placer desbordante', fr: 'Plaisir submergeant', de: 'Überwältigende Lust', pt: 'Prazer transbordante', zh: '极限欢愉 (泪眼)' , 'zh-tw': '極限歡愉 (淚眼)' };
const breathlessKissExpressionLabels = { ko: '키스 직후 여운', en: 'Breathless After Kiss', ja: 'キスの余韻', es: 'Sin aliento tras el beso', fr: 'À bout de souffle', de: 'Atemlos nach dem Kuss', pt: 'Sem fôlego após o beijo', zh: '深吻余韵' , 'zh-tw': '深吻餘韻' };
const sexualRefusalExpressionLabels = { ko: '성접촉 거부', en: 'Sexual Refusal', ja: '性的拒絶', es: 'Rechazo sexual', fr: 'Refus sexuel', de: 'Sexuelle Abwehr', pt: 'Recusa sexual', zh: '拒绝性接触', 'zh-tw': '拒絕性接觸' };
const forcedResistExpressionLabels = { ko: '몸부림 저항', en: 'Forced Resistance', ja: '接触への抵抗', es: 'Resistencia al contacto', fr: 'Résistance forcée', de: 'Körperliche Abwehr', pt: 'Resistência forçada', zh: '推拒抵抗', 'zh-tw': '推拒抵抗' };
const forcedCryExpressionLabels = { ko: '강압 속 눈물', en: 'Forced Tears', ja: '拒絶の涙', es: 'Llanto de rechazo', fr: 'Larmes de refus', de: 'Tränen der Abwehr', pt: 'Choro de recusa', zh: '屈辱落泪', 'zh-tw': '屈辱落淚' };
const additionalCharacterExpressions = {
    seyoun: ['soft_smile', 'smile', 'dry_smile', 'bored', 'tired', 'firm', 'surprised', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry', 'distressed_refusal', 'forced_climax'],
    yuna: ['soft_smile', 'dry_smile', 'tired', 'firm', 'very_shy', 'surprised', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry', 'distressed_refusal', 'forced_climax'],
    dain: ['soft_smile', 'smile', 'dry_smile', 'bored', 'tired', 'firm', 'very_shy', 'worried', 'surprised', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry', 'distressed_refusal', 'forced_climax'],
    teacher: ['soft_smile', 'dry_smile', 'bored', 'tired', 'firm', 'very_shy', 'laugh', 'pout', 'surprised', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry', 'distressed_refusal', 'forced_climax'],
    nurse: ['soft_smile', 'bored', 'firm', 'very_shy', 'laugh', 'pout', 'surprised', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry', 'distressed_refusal', 'forced_climax'],
    haeun: ['soft_smile', 'dry_smile', 'bored', 'tired', 'very_shy', 'angry', 'flushed', 'laugh', 'pout', 'surprised', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'sob', 'scream', 'choking', 'dead', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'sleeping', 'awkward', 'thinking', 'proud', 'obsessed', 'tipsy', 'secret_enduring', 'sensitive_shiver', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure', 'overwhelmed_pleasure', 'breathless_kiss', 'sexual_refusal', 'forced_resist', 'forced_cry', 'distressed_refusal', 'forced_climax']
};
for (const [lang, label] of Object.entries(exhaustedExpressionLabels)) {
    GalleryData.expressions[lang].exhausted = label;
    GalleryData.expressions[lang].surprised = surprisedExpressionLabels[lang];
    GalleryData.expressions[lang].soft_smile = softSmileExpressionLabels[lang];
    GalleryData.expressions[lang].scared = scaredExpressionLabels[lang];
    GalleryData.expressions[lang].aegyo = aegyoExpressionLabels[lang];
    GalleryData.expressions[lang].ahegao = ahegaoExpressionLabels[lang];
    GalleryData.expressions[lang].fainted = faintedExpressionLabels[lang];
    GalleryData.expressions[lang].dazed = dazedExpressionLabels[lang];
    GalleryData.expressions[lang].disgusted = disgustedExpressionLabels[lang];
    GalleryData.expressions[lang].smirk = smirkExpressionLabels[lang];
    GalleryData.expressions[lang].furious = furiousExpressionLabels[lang];
    GalleryData.expressions[lang].confused = confusedExpressionLabels[lang];
    GalleryData.expressions[lang].relieved = relievedExpressionLabels[lang];
    GalleryData.expressions[lang].sob = sobExpressionLabels[lang];
    GalleryData.expressions[lang].scream = screamExpressionLabels[lang];
    GalleryData.expressions[lang].choking = chokingExpressionLabels[lang];
    GalleryData.expressions[lang].dead = deadExpressionLabels[lang];
    GalleryData.expressions[lang].humiliated = humiliatedExpressionLabels[lang];
    GalleryData.expressions[lang].dumbfounded = dumbfoundedExpressionLabels[lang];
    GalleryData.expressions[lang].pleading = pleadingExpressionLabels[lang];
    GalleryData.expressions[lang].entranced = entrancedExpressionLabels[lang];
    GalleryData.expressions[lang].seductive = seductiveExpressionLabels[lang];
    GalleryData.expressions[lang].jealous = jealousExpressionLabels[lang];
    GalleryData.expressions[lang].cold = coldExpressionLabels[lang];
    GalleryData.expressions[lang].suspicious = suspiciousExpressionLabels[lang];
    GalleryData.expressions[lang].lovestruck = lovestruckExpressionLabels[lang];
    GalleryData.expressions[lang].kiss = kissExpressionLabels[lang];
    GalleryData.expressions[lang].afterglow = afterglowExpressionLabels[lang];
    GalleryData.expressions[lang].enduring = enduringExpressionLabels[lang];
    GalleryData.expressions[lang].oral_service = oralServiceExpressionLabels[lang];
    GalleryData.expressions[lang].undressed_shy = undressedShyExpressionLabels[lang];
    GalleryData.expressions[lang].dominant_aroused = dominantArousedExpressionLabels[lang];
    GalleryData.expressions[lang].messy_afterglow = messyAfterglowExpressionLabels[lang];
    GalleryData.expressions[lang].begging_lust = beggingLustExpressionLabels[lang];
    GalleryData.expressions[lang].betrayed = betrayedExpressionLabels[lang];
    GalleryData.expressions[lang].combat_ready = combatReadyExpressionLabels[lang];
    GalleryData.expressions[lang].groggy = groggyExpressionLabels[lang];
    GalleryData.expressions[lang].scheming = schemingExpressionLabels[lang];
    GalleryData.expressions[lang].touched = touchedExpressionLabels[lang];
    GalleryData.expressions[lang].sleeping = sleepingExpressionLabels[lang];
    GalleryData.expressions[lang].thinking = thinkingExpressionLabels[lang];
    GalleryData.expressions[lang].proud = proudExpressionLabels[lang];
    GalleryData.expressions[lang].obsessed = obsessedExpressionLabels[lang];
    GalleryData.expressions[lang].tipsy = tipsyExpressionLabels[lang];
    GalleryData.expressions[lang].secret_enduring = secretEnduringExpressionLabels[lang];
    GalleryData.expressions[lang].sensitive_shiver = sensitiveShiverExpressionLabels[lang];
    GalleryData.expressions[lang].hungry_lust = hungryLustExpressionLabels[lang];
    GalleryData.expressions[lang].submissive_lust = submissiveLustExpressionLabels[lang];
    GalleryData.expressions[lang].conflicted_pleasure = conflictedPleasureExpressionLabels[lang];
    GalleryData.expressions[lang].overwhelmed_pleasure = overwhelmedPleasureExpressionLabels[lang];
    GalleryData.expressions[lang].breathless_kiss = breathlessKissExpressionLabels[lang];
    GalleryData.expressions[lang].sexual_refusal = sexualRefusalExpressionLabels[lang];
    GalleryData.expressions[lang].forced_resist = forcedResistExpressionLabels[lang];
    GalleryData.expressions[lang].forced_cry = forcedCryExpressionLabels[lang];
    GalleryData.expressions[lang].distressed_refusal = {"ko":"괴로운 거부","en":"Faltering Refusal","ja":"力ない拒絶","es":"Rechazo débil","fr":"Refus à bout de forces","de":"Kraftlose Abwehr","pt":"Recusa sem forças","zh":"无力推拒","zh-tw":"無力推拒"}[lang];
    GalleryData.expressions[lang].forced_climax = {"ko":"무너지는 순간","en":"Breaking Point","ja":"張り詰めた糸が切れて","es":"Al límite","fr":"À bout de forces","de":"Am Limit","pt":"No limite","zh":"崩溃瞬间","zh-tw":"崩潰瞬間"}[lang];
    if ((((__oc6 = GalleryData.characters[lang]) === null || __oc6 === void 0 ? void 0 : __oc6.haeun)) && !GalleryData.characters[lang].haeun.expressions.includes('climax')) {
        GalleryData.characters[lang].haeun.expressions.push('climax');
    }
    for (const [charId, extraList] of Object.entries(additionalCharacterExpressions)) {
        const charObj = (((__oc7 = GalleryData.characters[lang]) === null || __oc7 === void 0 ? void 0 : __oc7[charId]));
        if (!charObj) continue;
        for (const expr of extraList) {
            if (!charObj.expressions.includes(expr)) charObj.expressions.push(expr);
        }
    }
    for (const character of Object.values(GalleryData.characters[lang])) {
        if (!character.expressions.includes('cry')) character.expressions.push('cry');
        if (!character.expressions.includes('pain')) character.expressions.push('pain');
        if (!character.expressions.includes('exhausted')) character.expressions.push('exhausted');
    }
}

// Outfit variants share the original expression's unlock threshold and meaning.
GalleryData.OUTFIT_EXPRESSIONS = Object.freeze({
    seyoun: { date: ['normal', 'laugh', 'shy', 'worried', 'sad', 'soft_smile', 'smile', 'very_shy', 'angry', 'cry', 'pain', 'pout', 'surprised', 'back', 'flushed', 'climax', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'sexual_refusal', 'forced_resist', 'forced_cry', 'choking', 'dead', 'dry_smile', 'bored', 'tired', 'firm', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'exhausted'] },
    yuna: { date: ['normal', 'shy', 'smile', 'sad', 'bored', 'soft_smile', 'angry', 'cry', 'pain', 'worried', 'surprised', 'flushed', 'climax', 'laugh', 'pout', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'sexual_refusal', 'forced_resist', 'forced_cry', 'choking', 'dead', 'dry_smile', 'tired', 'firm', 'very_shy', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'exhausted'] },
    dain: { date: ['normal', 'laugh', 'shy', 'sweat', 'angry', 'sad', 'soft_smile', 'smile', 'cry', 'pain', 'pout', 'worried', 'surprised', 'active', 'flushed', 'climax', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'sexual_refusal', 'forced_resist', 'forced_cry', 'choking', 'dead', 'dry_smile', 'bored', 'tired', 'firm', 'very_shy', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'exhausted'] },
    nurse: { home: ['normal', 'smile', 'shy', 'sad', 'angry', 'soft_smile', 'worried', 'tired', 'dry_smile', 'flushed', 'climax', 'laugh', 'pout', 'surprised', 'cry', 'pain', 'scared', 'aegyo', 'ahegao', 'fainted', 'dazed', 'disgusted', 'smirk', 'furious', 'confused', 'relieved', 'sob', 'scream', 'sexual_refusal', 'forced_resist', 'forced_cry', 'choking', 'dead', 'bored', 'firm', 'very_shy', 'humiliated', 'dumbfounded', 'pleading', 'entranced', 'seductive', 'active', 'sweat', 'jealous', 'cold', 'suspicious', 'lovestruck', 'kiss', 'afterglow', 'enduring', 'oral_service', 'undressed_shy', 'dominant_aroused', 'messy_afterglow', 'begging_lust', 'betrayed', 'combat_ready', 'groggy', 'scheming', 'touched', 'exhausted'] }
});
GalleryData.EXPRESSION_VARIANTS = Object.freeze({
    seyoun: {
        flushed: ['02', '03', '04', '05', '06'],
        climax: ['02', '03', '04', '05', '06'],
        afterglow: ['02']
    },
    yuna: {
        flushed: ['02', '03'],
        climax: ['02', '03', '04', '05', '06', '07', '08', '09']
    },
    dain: {
        flushed: ['02', '03'],
        climax: ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11'],
        undressed_shy: ['02', '03', '04']
    },
    teacher: {
        smile: ['02'],
        climax: ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
        scared: ['02'],
        submissive_lust: ['02']
    },
    nurse: {
        smile: ['02'],
        flushed: ['02', '03', '04'],
        climax: ['02', '03', '04', '05', '06', '07', '08', '09'],
        seductive: ['02'],
        smirk: ['02'],
        very_shy: ['02']
    },
    haeun: {
        flushed: ['02', '03', '04'],
        climax: ['02', '03', '04', '05', '06', '07']
    }
});
GalleryData.getExpressionRequirement = function (charId, expression) { var __oc8, __oc9;
    const baseExpressions = ((((__oc8 = this.getCharacter('ko', charId)) === null || __oc8 === void 0 ? void 0 : __oc8.expressions)) || ['normal'])
        .filter(name => name !== 'exhausted' && !/^(date|home)_/.test(name) && !/_[0-9]{2}$/.test(name));
    const base = String(expression).replace(/^(date|home)_/, '').replace(/_[0-9]{2}$/, '');
    if (charId === 'haeun') {
        return (((__oc9 = ({ normal: 0, worried: 33, firm: 67, relieved: 100, shy: 45, very_shy: 45, smile: 60, dry_smile: 20, bored: 20, tired: 20, sad: 20, angry: 20, flushed: 80, laugh: 60, pout: 33, surprised: 20, soft_smile: 20, scared: 20, aegyo: 60, ahegao: 100, fainted: 20, dazed: 20, disgusted: 20, smirk: 20, furious: 20, confused: 20, sob: 20, scream: 20, choking: 100, dead: 20, humiliated: 20, dumbfounded: 20, pleading: 20, entranced: 80, seductive: 80, active: 40, sweat: 20, jealous: 60, cold: 20, suspicious: 20, lovestruck: 80, kiss: 80, afterglow: 100, enduring: 80, oral_service: 100, undressed_shy: 80, dominant_aroused: 80, messy_afterglow: 100, begging_lust: 80, betrayed: 20, combat_ready: 20, groggy: 20, scheming: 40, touched: 80, sleeping: 20, awkward: 20, thinking: 20, proud: 40, obsessed: 60, tipsy: 60, secret_enduring: 80, sensitive_shiver: 80, hungry_lust: 80, submissive_lust: 80, conflicted_pleasure: 80, overwhelmed_pleasure: 100, breathless_kiss: 80, sexual_refusal: 100, forced_resist: 100, forced_cry: 100, distressed_refusal: 100, forced_climax: 100, cry: 20, pain: 20 })[base]) !== null && __oc9 !== void 0 ? __oc9 : 100));
    }
    const index = baseExpressions.indexOf(base);
    if (index < 0) return 100;
    return baseExpressions.length <= 1 ? 0 : Math.round(index / (baseExpressions.length - 1) * 100);
};
GalleryData._unwrapMediaAssetPath = function (rawPath) {
    let text = String(rawPath || '').trim();
    if (!text) return '';
    if (text.includes('/api/media?')) {
        const match = text.match(/[?&]asset=([^&#]+)/i);
        if (!match) return '';
        try {
            text = decodeURIComponent(match[1].replace(/\+/g, ' '));
        } catch (_) {
            text = match[1];
        }
    }
    return text.split('?')[0].split('#')[0].replace(/\\/g, '/').replace(/^\/+/, '');
};
GalleryData.parseOutfitAsset = function (rawPath) {
    const clean = this._unwrapMediaAssetPath(rawPath);
    if (!clean) return null;
    const canonical = clean.match(/^assets\/characters\/(seoyeon|seyoun|yuna|dain|nurse)\/outfits\/(date|home)\/expressions\/([a-z0-9_]+)\/(\d{2})\/sprite\.(?:png|webp)$/i);
    if (canonical) {
        const rawChar = canonical[1].toLowerCase();
        return {
            charId: rawChar === 'seoyeon' ? 'seyoun' : rawChar,
            outfitKey: canonical[2].toLowerCase(),
            expression: canonical[3].toLowerCase()
        };
    }
    const legacy = clean.match(/(?:^|\/)(seoyeon|seyoun|yuna|dain|nurse)_(date|home)_([a-z0-9_]+?)(?:_(\d{2}))?\.(?:png|webp)$/i);
    if (!legacy) return null;
    const rawChar = legacy[1].toLowerCase();
    return {
        charId: rawChar === 'seoyeon' ? 'seyoun' : rawChar,
        outfitKey: legacy[2].toLowerCase(),
        expression: legacy[3].toLowerCase()
    };
};
// Use the same portrait aliases as expression selection. Keep outfit changes in live context.
GalleryData.getOutfitPrompt = function (rawPath, character, lang) {
    const outfit = this.parseOutfitAsset(rawPath);
    const id = String(character || '').toLowerCase().replace(/^seoyeon$/, 'seyoun');
    if (!outfit || outfit.charId !== id) return '';
    const looks = {
        dain_date: ['다인은 크림색 민소매에 회색 카디건을 걸치고 허리까지 올라오는 청반바지를 입었다. 암슬리브는 끼지 않았다.', 'Dain wears a cream tank top, open gray cardigan and high-waisted denim shorts, without an arm sleeve.'],
        seyoun_date: ['서연은 흰 셔츠에 아이보리색 카디건과 긴 남색 치마를 입고 갈색 가방을 비스듬히 멨다.', 'Seoyeon wears a white shirt, ivory cardigan, long navy skirt and brown crossbody bag.'],
        yuna_date: ['유나는 검은 반팔 원피스를 입고 작은 가방을 비스듬히 멨다. 양팔에 문신이 보인다.', 'Yuna wears a short-sleeved black dress and a small crossbody bag. Tattoos show on both arms.'],
        nurse_home: ['주원은 분홍색 블라우스와 검은 치마 차림이다. 집에서는 가운과 청진기를 벗어 뒀다.', 'Juwon wears a pink blouse and black skirt at home, without her lab coat or stethoscope.']
    };
    const look = looks[outfit.charId + '_' + outfit.outfitKey];
    if (!look) return '';
    return lang === 'ko'
        ? '\n[현재 차림] ' + look[0] + ' 이후 옷을 갈아입었다면 그 차림을 따른다.'
        : '\n[Current outfit] ' + look[1] + ' Follow any subsequent changes in the scene.';
};
GalleryData.isCasualOutfitAsset = function (rawPath) {
    return Boolean(this.parseOutfitAsset(rawPath));
};
GalleryData.extractExpressionFromPath = function (rawPath) {
    const clean = this._unwrapMediaAssetPath(rawPath);
    if (!clean) return 'normal';
    const canonical = clean.match(/^assets\/characters\/[a-z0-9_]+\/(?:(?:outfits\/[a-z0-9_]+\/)?expressions\/([a-z0-9_]+)|(?:poses|special)\/([a-z0-9_]+))\/\d{2}\/sprite\.(?:png|webp)$/i);
    if (canonical) {
        return (canonical[1] || canonical[2] || 'normal').toLowerCase();
    }
    const rawFile = clean.split('/').pop() || '';
    return rawFile
        .replace(/^[^_]+_/, '')
        .replace(/^(?:date|home)_/i, '')
        .replace(/\.(?:png|webp)$/i, '')
        .replace(/_[0-9]{2}$/, '')
        .toLowerCase() || 'normal';
};
GalleryData.resolveOutfitExpression = function (scene, rawPath) { var __oc10, __oc11, __oc12, __oc13;
    const scenePortrait = String(((scene === null || scene === void 0 ? void 0 : scene.character)) || (((__oc11 = (__oc10 = scene === null || scene === void 0 ? void 0 : scene.characters) === null || __oc10 === void 0 ? void 0 : __oc10.center) === null || __oc11 === void 0 ? void 0 : __oc11.src)) || (((__oc12 = scene === null || scene === void 0 ? void 0 : scene.characters) === null || __oc12 === void 0 ? void 0 : __oc12.center)) || '');
    const outfit = this.parseOutfitAsset(scenePortrait);
    if (!outfit) return rawPath;
    const charId = outfit.charId;
    const outfitKey = outfit.outfitKey;
    const available = (((__oc13 = this.OUTFIT_EXPRESSIONS[charId]) === null || __oc13 === void 0 ? void 0 : __oc13[outfitKey]));
    if (!available || !available.length) return rawPath;
    const expression = this.extractExpressionFromPath(rawPath);
    const alternatives = {
        angry: available.includes('worried') ? 'worried' : 'bored',
        pout: 'sad',
        worried: 'sad',
        surprised: available.includes('worried') ? 'worried' : available.includes('sweat') ? 'sweat' : 'shy',
        scared: available.includes('worried') ? 'worried' : 'sad',
        fainted: available.includes('exhausted') ? 'exhausted' : 'sad',
        dazed: available.includes('scared') ? 'scared' : 'surprised',
        disgusted: 'angry',
        smirk: 'smile',
        furious: 'angry',
        confused: 'surprised',
        relieved: 'soft_smile',
        sob: 'cry',
        scream: 'scared',
        choking: available.includes('pain') ? 'pain' : 'sad',
        dead: available.includes('exhausted') ? 'exhausted' : 'sad',
        humiliated: 'shy',
        dumbfounded: available.includes('bored') ? 'bored' : 'sad',
        pleading: available.includes('worried') ? 'worried' : 'sad',
        entranced: available.includes('flushed') ? 'flushed' : 'shy',
        seductive: available.includes('smile') ? 'smile' : 'laugh',
        jealous: 'pout',
        cold: available.includes('bored') ? 'bored' : 'normal',
        suspicious: available.includes('worried') ? 'worried' : 'normal',
        lovestruck: available.includes('smile') ? 'smile' : 'shy',
        kiss: 'shy',
        afterglow: available.includes('flushed') ? 'flushed' : 'shy',
        enduring: available.includes('flushed') ? 'flushed' : 'shy',
        oral_service: available.includes('flushed') ? 'flushed' : 'shy',
        undressed_shy: 'shy',
        dominant_aroused: available.includes('smile') ? 'smile' : 'laugh',
        messy_afterglow: available.includes('flushed') ? 'flushed' : 'shy',
        begging_lust: available.includes('flushed') ? 'flushed' : 'shy',
        betrayed: 'sad',
        combat_ready: 'angry',
        groggy: available.includes('worried') ? 'worried' : 'sad',
        scheming: available.includes('smile') ? 'smile' : 'laugh',
        touched: available.includes('smile') ? 'smile' : 'shy',
        sleeping: available.includes('tired') ? 'tired' : 'normal',
        awkward: available.includes('dry_smile') ? 'dry_smile' : 'shy',
        thinking: available.includes('firm') ? 'firm' : 'normal',
        proud: available.includes('smile') ? 'smile' : 'laugh',
        obsessed: available.includes('smirk') ? 'smirk' : 'cold',
        tipsy: available.includes('flushed') ? 'flushed' : 'shy',
        secret_enduring: available.includes('enduring') ? 'enduring' : available.includes('flushed') ? 'flushed' : 'shy',
        sensitive_shiver: available.includes('flushed') ? 'flushed' : 'shy',
        hungry_lust: available.includes('dominant_aroused') ? 'dominant_aroused' : available.includes('flushed') ? 'flushed' : 'shy',
        submissive_lust: available.includes('begging_lust') ? 'begging_lust' : available.includes('flushed') ? 'flushed' : 'shy',
        conflicted_pleasure: available.includes('enduring') ? 'enduring' : available.includes('flushed') ? 'flushed' : 'shy',
        overwhelmed_pleasure: available.includes('climax') ? 'climax' : available.includes('flushed') ? 'flushed' : 'shy',
        breathless_kiss: available.includes('kiss') ? 'kiss' : available.includes('flushed') ? 'flushed' : 'shy',
        sexual_refusal: available.includes('forced_resist') ? 'forced_resist' : available.includes('scared') ? 'scared' : 'angry',
        forced_resist: available.includes('sexual_refusal') ? 'sexual_refusal' : available.includes('scared') ? 'scared' : 'cry',
        forced_cry: available.includes('sob') ? 'sob' : 'cry',
        sweat: available.includes('worried') ? 'worried' : 'shy',
        dry_smile: available.includes('smile') ? 'smile' : 'sad',
        tired: available.includes('sweat') ? 'sweat' : 'sad',
        bored: available.includes('bored') ? 'bored' : 'normal',
        firm: 'normal',
        pain: 'sad',
        cry: 'sad',
        laugh: 'smile',
        smile: 'laugh',
        soft_smile: available.includes('smile') ? 'smile' : 'normal',
        aegyo: available.includes('laugh') ? 'laugh' : available.includes('smile') ? 'smile' : 'shy',
        very_shy: 'shy',
        shy2: 'shy',
        active: 'normal',
        flushed: 'shy',
        climax: available.includes('flushed') ? 'flushed' : 'shy',
        ahegao: available.includes('climax') ? 'climax' : available.includes('flushed') ? 'flushed' : 'shy',
        exhausted: available.includes('tired') ? 'tired' : available.includes('sweat') ? 'sweat' : 'sad',
        bikini: 'shy',
        back: 'normal'
    };
    const chosen = available.includes(expression) ? expression
        : available.includes(alternatives[expression]) ? alternatives[expression] : 'normal';
    return `assets/images/characters/${charId}_${outfitKey}_${chosen}.webp`;
};
const outfitLabels = {
    ko: { date: '데이트 복장', home: '사복' },
    en: { date: 'Date outfit', home: 'Casual outfit' },
    ja: { date: 'デート服', home: '私服' },
    es: { date: 'Ropa de cita', home: 'Ropa informal' },
    fr: { date: 'Tenue de sortie', home: 'Tenue décontractée' },
    de: { date: 'Date-Outfit', home: 'Freizeit' },
    pt: { date: 'Roupa de encontro', home: 'Roupa casual' },
    zh: { date: '约会装', home: '便服' }
,
    'zh-tw': { date: '約會裝', home: '便服' }
};
for (const [lang, label] of Object.entries(outfitLabels)) {
    for (const [charId, outfits] of Object.entries(GalleryData.OUTFIT_EXPRESSIONS)) {
        for (const [outfit, expressions] of Object.entries(outfits)) {
            for (const expression of expressions) {
                const id = `${outfit}_${expression}`;
                if (!GalleryData.characters[lang][charId].expressions.includes(id)) GalleryData.characters[lang][charId].expressions.push(id);
                GalleryData.expressions[lang][id] = `${label[outfit]} · ${GalleryData.getExpressionName(lang, expression)}`;
            }
        }
    }
    for (const [charId, variantGroups] of Object.entries(GalleryData.EXPRESSION_VARIANTS)) {
        const charEntry = (((__oc14 = GalleryData.characters[lang]) === null || __oc14 === void 0 ? void 0 : __oc14[charId]));
        if (!charEntry || !Array.isArray(charEntry.expressions)) continue;
        for (const [baseExpr, suffixList] of Object.entries(variantGroups)) {
            const baseLabel = GalleryData.getExpressionName(lang, baseExpr);
            let insertAfter = charEntry.expressions.indexOf(baseExpr);
            for (const suffix of suffixList) {
                const variantExpr = `${baseExpr}_${suffix}`;
                const num = Number.parseInt(suffix, 10);
                GalleryData.expressions[lang][variantExpr] = `${baseLabel} ${num}`;
                if (!charEntry.expressions.includes(variantExpr)) {
                    if (insertAfter >= 0) {
                        charEntry.expressions.splice(insertAfter + 1, 0, variantExpr);
                        insertAfter++;
                    } else {
                        charEntry.expressions.push(variantExpr);
                    }
                }
            }
        }
    }
}

const relationshipEventCGs = {
    event_seoyeon_succulent: {
        characterId: 'seyoun',
        file: 'assets/images/background/event_seoyeon_succulent.png',
        thumbnail: 'assets/images/background/event_seoyeon_succulent.webp',
        copy: {
            ko: ['작은 화분 하나', '꽃집에서 다육이 화분을 선물하는 서연', '4일차 서연과의 데이트에서 꽃집 선물 장면 보기'],
            en: ['A Little Potted Plant', 'Seoyeon offers a potted succulent in the flower shop', 'See the flower-shop gift scene on your Day 4 date with Seoyeon'],
            ja: ['小さな鉢植え', '花屋で多肉植物の鉢を贈るソヨン', '四日目のソヨンとのデートで、花屋の贈り物の場面を見る'],
            es: ['Una pequeña maceta', 'Seoyeon regala una suculenta en la floristería', 'Ve la escena del regalo en la floristería durante la cita con Seoyeon del día 4'],
            fr: ['Un petit pot de verdure', 'Seoyeon offre une plante grasse chez le fleuriste', 'Voir la scène du cadeau chez le fleuriste pendant le rendez-vous avec Seoyeon au jour 4'],
            de: ['Eine kleine Topfpflanze', 'Seoyeon verschenkt eine Sukkulente im Blumenladen', 'Erlebe die Geschenkszene im Blumenladen beim Date mit Seoyeon an Tag 4'],
            pt: ['Um pequeno vaso', 'Seoyeon oferece uma suculenta na floricultura', 'Veja a cena do presente na floricultura durante o encontro com Seoyeon no dia 4'],
            zh: ['一盆小小的绿意', '书妍在花店送出一盆多肉植物', '第四天与书妍约会时，看到花店赠礼的场景']
        ,
            'zh-tw': ['一盆小小的綠意', '書妍在花店送出一盆多肉植物', '第四天與書妍約會時，看到花店贈禮的場景']
        }
    },
    event_yuna_reading: {
        characterId: 'yuna',
        file: 'assets/images/background/event_yuna_reading.png',
        thumbnail: 'assets/images/background/event_yuna_reading.webp',
        copy: {
            ko: ['나란히 펼친 첫 장', '점심시간 도서관에서 함께 책을 펼치는 유나', '1일차 점심에 유나와 나란히 책을 읽는 장면 보기'],
            en: ['The First Page Together', 'Yuna opens her book beside you in the library at lunch', 'Read beside Yuna in the library at lunch on Day 1'],
            ja: ['並んで開く最初のページ', '昼休みの図書館で隣り合って本を開くユナ', '一日目の昼休みに、図書館でユナと並んで本を読む'],
            es: ['La primera página juntos', 'Yuna abre su libro a tu lado en la biblioteca durante el almuerzo', 'Lee junto a Yuna en la biblioteca durante el almuerzo del día 1'],
            fr: ['La première page ensemble', 'Yuna ouvre son livre à vos côtés à la bibliothèque à midi', 'Lire aux côtés de Yuna à la bibliothèque au déjeuner du jour 1'],
            de: ['Die erste Seite zusammen', 'Yuna schlägt mittags neben dir in der Bibliothek ihr Buch auf', 'Lies an Tag 1 in der Mittagspause neben Yuna in der Bibliothek'],
            pt: ['A primeira página juntos', 'Yuna abre o livro ao seu lado na biblioteca durante o almoço', 'Leia ao lado de Yuna na biblioteca durante o almoço do dia 1'],
            zh: ['并肩翻开的第一页', '午休时，优娜在图书馆与你并肩翻开书本', '第一天午休时，在图书馆与优娜并肩读书']
        ,
            'zh-tw': ['並肩翻開的第一頁', '午休時，優娜在圖書館與你並肩翻開書本', '第一天午休時，在圖書館與優娜並肩讀書']
        }
    }
};
for (const [id, event] of Object.entries(relationshipEventCGs)) {
    for (const [lang, [name, description, unlockHint]] of Object.entries(event.copy)) {
        GalleryData.cg[lang].push({
            id, name, description, unlockHint,
            character: GalleryData.getCharacter(lang, event.characterId).name,
            file: event.file, thumbnail: event.thumbnail
        });
    }
}
