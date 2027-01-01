// ============================================================================================
// 📁 DialogueSystem.js
// ============================================================================================
// 📌 대화(타이핑) 시스템 모듈
//    대사를 한 글자씩 타이핑하는 효과, 플레이스홀더 치환, 말하기 애니메이션 등을 담당합니다.
//
// 📦 의존성:
//    - config.js        → CHAR_NAME_MAP (캐릭터 표시 이름 ↔ 내부 키 매핑 상수)
//    - KoreanProcessor.js → KoreanProcessor (한국어 조사 "은/는", "이/가" 등 자동 처리)
//
// 🌐 외부 노출:
//    - window.DialogueSystem
// ============================================================================================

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

// ============================================================================================
// 💬 DialogueSystem 클래스 - 대화 시스템
// ============================================================================================
// 📌 대사를 한 글자씩 타이핑하는 효과와 관련 기능을 담당합니다.
//    클릭하면 타이핑을 스킵하고 전체 텍스트를 바로 표시합니다.

/**
 * 대화 시스템 클래스
 *
 * ▶ 주요 기능:
 *   - 타이핑 효과: 대사를 한 글자씩 출력
 *   - 이름 치환: {name}을 플레이어 이름으로 교체
 *   - 조사 처리: 한국어 "은/는" 등 자동 교정
 *   - 캐릭터 애니메이션: 말하는 캐릭터에 효과 적용
 *
 * ▶ 타이핑 스킵:
 *   타이핑 중 화면을 클릭하면 즉시 전체 텍스트 표시
 */
class DialogueSystem {
    /**
     * @param {StateManager} stateManager - 게임 상태 관리자
     * @param {UIManager} uiManager - UI 관리자
     */
    constructor(stateManager, uiManager) {
        this.stateManager = stateManager;
        this.uiManager = uiManager;
        this.koreanProcessor = new KoreanProcessor();  // 조사 처리기

        /** 현재 타이핑 진행 중 여부 */
        this.isTyping = false;

        /** 타이핑 스킵 요청 플래그 */
        this.skipTyping = false;
        this._advanceBlockedUntil = 0;

        /** 이전 requestAnimationFrame이 새 타이핑 상태를 해제하지 못하게 하는 렌더 소유권 */
        this._renderGeneration = 0;
        this._activeRenderOwner = null;
        this._streamingCharName = '';

        /**
         * 타이핑 속도 (밀리초 단위)
         * - 50 = 한 글자당 50ms = 초당 약 20글자
         * - 숫자가 작을수록 빠름
         */
        this.typingSpeed = 50;

        /** 엔딩 모드 — 느린 타이핑 + 스킵 불가 */
        this._endingMode = false;
        this._endingTypingSpeed = 50;  // 엔딩: 한 글자당 50ms (약 1.7배 느림)

        /** 캐릭터 표시 이름 → 내부 키 매핑 (공통 상수 참조) */
        this.charNameMap = CHAR_NAME_MAP;

        /** 캐릭터 이름 → 이미지 파일명 매핑 (말하기 애니메이션용) */
        this.charFileMap = {
            // Korean
            "서연": "seyoun", "유나": "yuna", "다인": "dain", "하은": "haeun",
            "담임선생님": "teacher", "담임": "teacher", "서혜란": "teacher",
            "보건선생님": "nurse", "이주원": "nurse",
            "書妍": "seyoun", "由娜": "yuna", "多因": "dain", "夏恩": "haeun",
            "班主任": "teacher", "保健老師": "nurse",
            // English
            "Seoyeon": "seyoun", "Yuna": "yuna", "Dain": "dain", "Haeun": "haeun",
            "Teacher": "teacher", "Nurse": "nurse",
            "Homeroom Teacher": "teacher", "School Nurse": "nurse",
            "Seo Hyeran": "teacher", "Lee Juwon": "nurse",
            // Spanish
            "Profesora": "teacher", "Enfermera": "nurse",
            // Portuguese
            "Professora": "teacher", "Enfermeira": "nurse",
            // Japanese
            "ソヨン": "seyoun", "ユナ": "yuna", "ダイン": "dain", "ハウン": "haeun",
            "担任先生": "teacher", "担任の先生": "teacher", "ソ・ヘラン": "teacher",
            "保健先生": "nurse", "保健室の先生": "nurse", "イ・ジュウォン": "nurse",
            // French
            "Professeur Principal": "teacher", "Professeure principale": "teacher", "Professeure": "teacher",
            "Infirmière Scolaire": "nurse", "Infirmière scolaire": "nurse", "Infirmière": "nurse",
            // German
            "Klassenlehrerin": "teacher", "Lehrerin": "teacher", "Schulkrankenschwester": "nurse",
            // Chinese (Simplified)
            "书妍": "seyoun", "由娜": "yuna", "多因": "dain", "夏恩": "haeun", "荷恩": "haeun",
            "班主任": "teacher", "徐慧兰": "teacher", "徐慧蘭": "teacher",
            "保健老师": "nurse", "李朱媛": "nurse",
            // Unknown
            "???": "seyoun"
        };
    }

    /**
     * 말하는 캐릭터에 애니메이션 효과 적용
     * - 대사 시작 시 캐릭터 이미지에 'char-talking' 클래스 추가
     * - 대사 완료 시 클래스 제거
     *
     * @param {string} charName - 말하는 캐릭터 이름
     * @param {boolean} isStarting - true: 대사 시작, false: 대사 끝
     */
    updateTalkingAnimation(charName, isStarting) { var __oc0, __oc1, __oc3;
        const charSlots = this.uiManager.charSlots;
        const activeImages = Object.values(charSlots).filter(Boolean).map(slot => slot.querySelector('img')).filter(Boolean);
        const canonical = this.charNameMap[charName] || charName;
        const portraitKeys = { Seoyeon: 'seyoun', Yuna: 'yuna', Dain: 'dain', Teacher: 'teacher', Nurse: 'nurse', Haeun: 'haeun' };
        const focusKey = this.charFileMap[charName] || portraitKeys[canonical];
        const groupMode = (((__oc1 = (__oc0 = document.getElementById) === null || __oc0 === void 0 ? void 0 : __oc0.call(document, 'character-layer')) === null || __oc1 === void 0 ? void 0 : __oc1.classList.contains('group-freetalk-mode')));
        const focusEnabled = !groupMode && activeImages.length > 1 && !!focusKey
            && activeImages.some(img => { var __oc2; return (
String((((__oc2 = img.dataset) === null || __oc2 === void 0 ? void 0 : __oc2.rawSrc)) || img.src).toLowerCase().includes(focusKey)
); });
        for (const slot of Object.values(charSlots)) {
            if (!slot) continue;
            const img = slot.querySelector('img');
            const focused = focusEnabled && !!img && String((((__oc3 = img.dataset) === null || __oc3 === void 0 ? void 0 : __oc3.rawSrc)) || img.src).toLowerCase().includes(focusKey);
            slot.classList.toggle('char-dimmed', focusEnabled && !!img && !focused);
            slot.classList.toggle('char-focused', focused);
            ((img === null || img === void 0 ? void 0 : img.classList.toggle('char-focused', focused)));
        }

        // 주인공이나 시스템 메시지는 애니메이션 없음
        const nonCharacterNames = new Set([
            "나", "Me", "Yo", "Moi", "Ich", "Eu", "我", "俺", "僕", "私",
            "시스템", "System", "Sistema", "Système", "システム", "系统", "系統"
        ]);
        if (!charName || nonCharacterNames.has(charName)) {
            // 모든 캐릭터의 말하기 애니메이션 제거
            Object.values(charSlots).forEach(slot => {
                if (!slot) return;
                slot.querySelectorAll('img').forEach(img => img.classList.remove('char-talking'));
            });
            return;
        }

        // 캐릭터 이름으로 이미지 파일명 키 찾기
        const targetKey = this.charFileMap[charName] || charName.toLowerCase();

        // 해당 캐릭터의 이미지에만 애니메이션 적용
        Object.values(charSlots).forEach(slot => {
            if (!slot) return;
            slot.querySelectorAll('img').forEach(img => { var __oc4;
                const src = String((((__oc4 = img.dataset) === null || __oc4 === void 0 ? void 0 : __oc4.rawSrc)) || img.src).toLowerCase();
                if (src.includes(targetKey)) {
                    // 이 캐릭터가 말하는 중
                    if (isStarting) img.classList.add('char-talking');
                    else img.classList.remove('char-talking');
                } else {
                    // 다른 캐릭터는 말하기 애니메이션 끄기
                    img.classList.remove('char-talking');
                }
            });
        });
    }

    /**
     * 대사 텍스트의 플레이스홀더를 실제 값으로 치환
     *
     * ▶ 처리하는 패턴:
     *   - {name}: 플레이어 이름으로 치환
     *   - {name?}: 캐릭터가 이름을 알면 이름, 모르면 "전학생"
     *   - {affinity_list}: 전체 캐릭터 호감도 현황표
     *
     * @param {string} text - 원본 텍스트
     * @param {string} charName - 말하는 캐릭터 이름
     * @returns {string} 처리된 텍스트
     */
    processPlaceholders(text, charName) {
        const lang = window.GAME_LANG || document.documentElement.lang || 'ko';
        const isEn = lang === 'en';

        // 주인공/시스템 메시지인지 확인
        const isPlayer = new Set([
            "나", "Me", "Yo", "Moi", "Ich", "Eu", "我", "俺", "僕", "私",
            "시스템", "System", "Sistema", "Système", "システム", "系统", "系統"
        ]).has(charName);
        const charKey = charName && (this.charNameMap[charName] || charName);

        // 이 캐릭터가 플레이어 이름을 알고 있는지 확인
        const nameKnown = charKey && this.stateManager.getFlag(`knows_name_${charKey.toLowerCase()}`);
        const defaultTitle = { es: "alumno nuevo", ja: "転校生", en: "transfer student", fr: "nouvel élève", de: "neuer Schüler", pt: "aluno novo", zh: "转学生" , 'zh-tw': "轉學生" }[lang] || "전학생";

        let processedText = text;

        // 한국어: 조사 처리 포함
        if (lang === 'ko' && !isPlayer) {
            // {name?}: 이름을 아는지에 따라 다르게 표시
            const nameForQuestion = nameKnown ? this.stateManager.playerName : defaultTitle;
            processedText = this.koreanProcessor.processName(text, nameForQuestion, "{name\\?}");
            // {name}: 항상 플레이어 이름으로
            processedText = this.koreanProcessor.processName(processedText, this.stateManager.playerName, "{name}");
        } else {
            // 영어/스페인어/일본어: 단순 치환
            const nameToUse = nameKnown ? this.stateManager.playerName : defaultTitle;
            processedText = text.replace(/{name\?}/g, nameToUse).replace(/{name}/g, this.stateManager.playerName);
        }

        // {affinity_list}: 호감도 현황표 생성
        if (processedText.includes("{affinity_list}")) {
            processedText = processedText.replace(/{affinity_list}/g, this.generateAffinityList(isEn));
        }

        return processedText;
    }

    /**
     * 호감도 현황표 생성 (텍스트 형태)
     * - 만난 적 있는 캐릭터만 표시
     * - 하트 이모지로 게이지 표현
     *
     * @param {boolean} isEn - 영어 버전 여부
     * @returns {string} 호감도 현황 텍스트
     */
    generateAffinityList(isEn) {
        const lang = window.GAME_LANG || document.documentElement.lang || 'ko';
        const charNamesByLang = {
            en: { Seoyeon: "Seoyeon", Yuna: "Yuna", Dain: "Dain", Teacher: "Homeroom Teacher", Nurse: "School Nurse" },
            es: { Seoyeon: "Seoyeon", Yuna: "Yuna", Dain: "Dain", Teacher: "Profesora tutora", Nurse: "Enfermera escolar" },
            ja: { Seoyeon: "ソヨン", Yuna: "ユナ", Dain: "ダイン", Teacher: "担任の先生", Nurse: "保健室の先生" },
            fr: { Seoyeon: "Seoyeon", Yuna: "Yuna", Dain: "Dain", Teacher: "Professeure principale", Nurse: "Infirmière scolaire" },
            de: { Seoyeon: "Seoyeon", Yuna: "Yuna", Dain: "Dain", Teacher: "Klassenlehrerin", Nurse: "Schulkrankenschwester" },
            pt: { Seoyeon: "Seoyeon", Yuna: "Yuna", Dain: "Dain", Teacher: "Professora da turma", Nurse: "Enfermeira escolar" },
            zh: { Seoyeon: "书妍", Yuna: "由娜", Dain: "多因", Teacher: "班主任", Nurse: "保健老师" },
            'zh-tw': { Seoyeon: "書妍", Yuna: "由娜", Dain: "多因", Teacher: "班主任", Nurse: "保健老師" },
            ko: { Seoyeon: "서연", Yuna: "유나", Dain: "다인", Teacher: "담임선생님", Nurse: "보건선생님" }
        };
        const charNames = charNamesByLang[lang] || charNamesByLang.ko;

        let listStr = { es: "\n\n[Estado de Afinidad]\n", ja: "\n\n[好感度状況]\n", en: "\n\n[Affinity Status]\n", fr: "\n\n[État de l’affinité]\n", de: "\n\n[Zuneigungsstatus]\n", pt: "\n\n[Status de Afinidade]\n", zh: "\n\n[好感度状况]\n" , 'zh-tw': "\n\n[好感度狀況]\n" }[lang] || "\n\n[호감도 현황]\n";

        for (const [key, name] of Object.entries(charNames)) {
            // 만난 적 없는 캐릭터는 건너뛰기
            if (!this.stateManager.getFlag("met_" + key.toLowerCase())) continue;

            const affinity = this.stateManager.getAffinity(key);
            let bar = "";

            // 호감도에 따라 하트 게이지 생성
            if (affinity >= 0) {
                const filled = Math.min(10, Math.floor(affinity / 10));
                bar = "❤️".repeat(filled) + "🤍".repeat(10 - filled);
            } else {
                const broken = Math.min(10, Math.floor(Math.abs(affinity) / 10));
                bar = "💔".repeat(broken) + "🤍".repeat(10 - broken);
            }

            listStr += `${name}: ${bar} (${affinity}%)\n`;
        }

        return listStr;
    }

    /**
     * 텍스트 파싱 헬퍼 함수: *지문*은 별도 블록, **강조**는 인라인 강조로 변환
     * @param {string} text
     * @returns {string}
     */
    parseNarration(text) {
        return this._parseNarrationSegments(text).map(seg => {
            const formatted = this._zetaFormatText(seg.content, seg.type === 'action');
            const escaped = this._escapeHtml(formatted).replace(/\n/g, '<br>');
            if (seg.type === 'action') {
                return `<div style="background: rgba(0, 0, 0, 0.4); padding: 12px 16px; border-radius: 8px; margin: 0.75rem 0; font-size: 0.95em; color: rgba(255, 255, 255, 0.85); line-height: 1.85; font-style: italic; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">${escaped}</div>`;
            }
            if (seg.type === 'emphasis') {
                return `<strong>${escaped}</strong>`;
            }
            return escaped;
        }).join('');
    }

    _escapeHtml(text) {
        return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    _parseNarrationSegments(text) {
        const segments = [];
        const regex = /\*\*([^*]+)(?:\*\*)?|\*([^*]+)(?:\*)?/g;
        // 짝이 맞지 않아 남은 '*'는 화면에 별도 줄로 찍히지 않도록 일반 텍스트에서 걷어낸다.
        const pushTextPiece = (piece) => {
            const cleaned = piece.replace(/\*/g, '');
            if (cleaned !== piece && !cleaned.trim()) return;
            segments.push({ type: 'text', content: cleaned });
        };
        let lastIndex = 0;
        let match;
        while ((match = regex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                pushTextPiece(text.substring(lastIndex, match.index));
            }
            segments.push({ type: match[1] ? 'emphasis' : 'action', content: match[1] || match[2] });
            lastIndex = regex.lastIndex;
        }
        if (lastIndex < text.length) {
            pushTextPiece(text.substring(lastIndex));
        }
        return segments.length ? segments : [{ type: 'text', content: text }];
    }

    /**
     * 제타식 호흡: 문장 종결 뒤를 빈 줄로 분리합니다.
     * @private
     */
    _rewriteSpokenLexicon(text) {
        const source = String(((text !== null && text !== void 0 ? text : '')));
        if (!source.includes('씨물')) return source;
        // 씨물 ends in ㄹ, so 로; 정액 ends in ㄱ, so 으로.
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
     * 구조화된 narration/dialogue/scene segments를 기존 대사창 렌더러가 이해하는 형태로 변환합니다.
     * @private
     */
    _segmentsToInlineText(segments, charName) {
        if (!Array.isArray(segments) || segments.length === 0) return '';
        return segments.map(seg => {
            if (!seg || !seg.text) return '';
            // 모델이 지문 안에 섞어 보낸 '*'가 바깥 *...* 표시와 엉키지 않게 걷어낸다.
            const isProse = seg.type === 'narration' || seg.type === 'scene';
            const text = this._zetaFormatText(this.processPlaceholders(String(seg.text).replace(/\*/g, ''), charName), isProse);
            if (!text) return '';
            return isProse ? `*${text}*` : text;
        }).filter(Boolean).join('\n');
    }

    _normalizeRenderedText(value) {
        return String(value || '').replace(/\s+/g, ' ').trim();
    }

    getRenderedMessageText() { var __oc5;
        return this._normalizeRenderedText((((__oc5 = this.uiManager.messageEl) === null || __oc5 === void 0 ? void 0 : __oc5.textContent)) || '');
    }

    getExpectedRenderedMessageText(text, charName, structuredSegments = null) {
        const processedText = Array.isArray(structuredSegments) && structuredSegments.length > 0
            ? this._segmentsToInlineText(structuredSegments, charName)
            : this.processPlaceholders(text || '', charName);
        const textPart = processedText.includes('\n\ndata:image/')
            ? processedText.split('\n\ndata:image/')[0]
            : (processedText.startsWith('data:image/') ? '' : processedText);
        const preview = document.createElement('div');
        preview.innerHTML = this.parseNarration(textPart);
        return this._normalizeRenderedText(preview.textContent || '');
    }

    getChatRenderReceipt(text, charName, structuredSegments = null) {
        const expectedContent = this.getExpectedRenderedMessageText(text, charName, structuredSegments);
        const renderedContent = this.getRenderedMessageText();
        return {
            expectedContent,
            renderedContent,
            status: !renderedContent
                ? 'failed'
                : (expectedContent === renderedContent ? 'rendered' : 'mismatch'),
            renderedAt: Date.now()
        };
    }

    beginStreamingText(charName, isStillCurrent = null) {
        if (typeof isStillCurrent === 'function' && !isStillCurrent()) return false;
        this._renderGeneration += 1;
        this._activeRenderOwner = null;
        this._streamingCharName = String(charName || '');
        this.isTyping = true;
        this.skipTyping = false;
        this.uiManager.messageEl.innerHTML = '';
        delete this.uiManager.messageEl._streamHtml;
        this.updateTalkingAnimation(charName, true);
        return true;
    }

    renderStreamingText(text, charName, structuredSegments = null, isStillCurrent = null) {
        if (typeof isStillCurrent === 'function' && !isStillCurrent()) {
            this.finishStreamingText(charName);
            return false;
        }
        if (!this.isTyping || this._streamingCharName !== String(charName || '')) {
            if (!this.beginStreamingText(charName, isStillCurrent)) return false;
        }
        const processedText = Array.isArray(structuredSegments) && structuredSegments.length > 0
            ? this._segmentsToInlineText(structuredSegments, charName)
            : this.processPlaceholders(String(text || ''), charName);
        const msgEl = this.uiManager.messageEl;
        const pinned = !msgEl || (msgEl.scrollHeight - msgEl.scrollTop - msgEl.clientHeight) < 160;
        paintGrowingHtml(msgEl, this.parseNarration(processedText));
        if (pinned && msgEl) {
            const now = Date.now();
            if (now - (this._streamScrollAt || 0) >= 48) {
                this._streamScrollAt = now;
                msgEl.scrollTop = msgEl.scrollHeight;
            }
        }
        return true;
    }

    resetStreamingText(charName = this._streamingCharName) {
        this.uiManager.messageEl.innerHTML = '';
        delete this.uiManager.messageEl._streamHtml;
        this.skipTyping = false;
        if (charName) this.updateTalkingAnimation(charName, true);
    }

    finishStreamingText(charName = this._streamingCharName) {
        const activeName = charName || this._streamingCharName;
        this.isTyping = false;
        this.skipTyping = false;
        this._streamingCharName = '';
        if (activeName) this.updateTalkingAnimation(activeName, false);
        if (this.uiManager.chatSkipBtn) this.uiManager.chatSkipBtn.disabled = false;
    }

    /**
     * 텍스트 타이핑 효과 (한 글자씩 출력)
     *
     * ▶ 작동 방식:
     *   requestAnimationFrame을 사용해 부드러운 타이핑 효과 구현
     *   typingSpeed 간격으로 한 글자씩 추가
     *
     * ▶ 스킵:
     *   타이핑 중 클릭하면 skipTyping = true가 되어 즉시 완료
     *
     * @param {string} text - 출력할 텍스트
     * @param {string} charName - 말하는 캐릭터 이름
     * @param {Array|null} structuredSegments - 구조화된 narration/dialogue 배열
     * @param {Function|null} isStillCurrent - 장면 전환 시 오래된 렌더를 중단하는 소유권 검사
     * @returns {Promise} 타이핑 완료 시 resolve
     */
    typeText(text, charName, structuredSegments = null, isStillCurrent = null) {
        // 텍스트가 없으면 바로 완료
        if (text === undefined || text === null) {
            console.warn("[DialogueSystem] typeText: 텍스트 없음");
            return Promise.resolve();
        }

        // 플레이스홀더 처리
        const processedText = Array.isArray(structuredSegments) && structuredSegments.length > 0
            ? this._segmentsToInlineText(structuredSegments, charName)
            : this.processPlaceholders(text, charName);

        const renderOwner = { generation: ++this._renderGeneration };
        this._activeRenderOwner = renderOwner;
        const ownsRender = () => this._activeRenderOwner === renderOwner;
        const finishOwnedRender = () => {
            if (!ownsRender()) return false;
            this.isTyping = false;
            this.skipTyping = false;
            this._activeRenderOwner = null;
            this.updateTalkingAnimation(charName, false);
            return true;
        };

        // 말하기 애니메이션 시작
        this.updateTalkingAnimation(charName, true);

        return new Promise((resolve) => {
            this.isTyping = true;
            this.skipTyping = false;

            // 스킵 버튼은 타이핑/AI 응답 대기 중에도 활성 유지

            // 대사창 초기화
            this.uiManager.messageEl.innerHTML = "";
            delete this.uiManager.messageEl._streamHtml;

            // 이미지 포함 여부 확인 (Base64 데이터가 있으면 이미지)
            const hasImage = processedText.includes('data:image/');
            let textPart = processedText;
            let imagePart = "";

            if (hasImage) {
                if (processedText.includes('\n\ndata:image/')) {
                    const parts = processedText.split('\n\ndata:image/');
                    textPart = parts[0];
                    imagePart = 'data:image/' + parts[1];
                } else if (processedText.startsWith('data:image/')) {
                    textPart = "";
                    imagePart = processedText;
                }
            }

            let shown = 0;
            let carry = 0;
            let revealAt = null;
            let lastScrollAt = 0;

            // 애니메이션 프레임 함수
            const typeFrame = (timestamp) => {
                if (!ownsRender()) {
                    resolve();
                    return;
                }
                if (typeof isStillCurrent === 'function' && !isStillCurrent()) {
                    finishOwnedRender();
                    resolve();
                    return;
                }

                // 스킵 요청이 들어오면 즉시 전체 텍스트 표시
                if (this.skipTyping) {
                    const html = this.parseNarration(textPart);
                    this.uiManager.messageEl.innerHTML = html;
                    this.uiManager.messageEl._streamHtml = html;
                    this.armAdvanceCooldown();
                    if (this.uiManager.chatSkipBtn) this.uiManager.chatSkipBtn.disabled = false;
                    const msgEl = this.uiManager.messageEl;
                    if (msgEl) msgEl.scrollTop = msgEl.scrollHeight;
                    finishOwnedRender();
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
                const speed = this._endingMode ? this._endingTypingSpeed : this.typingSpeed;
                const advanced = advanceSteadyReveal(shown, textPart.length, elapsed, carry, speed, 1, 0);
                carry = advanced.carry;
                if (advanced.shown !== shown) {
                    shown = advanced.shown;
                    const msgEl = this.uiManager.messageEl;
                    const pinned = !msgEl || (msgEl.scrollHeight - msgEl.scrollTop - msgEl.clientHeight) < 160;
                    paintGrowingHtml(msgEl, this.parseNarration(textPart.substring(0, shown)));
                    if (pinned && msgEl && (timestamp - lastScrollAt > 48 || shown >= textPart.length)) {
                        lastScrollAt = timestamp;
                        msgEl.scrollTop = msgEl.scrollHeight;
                    }
                }

                if (shown < textPart.length) {
                    requestAnimationFrame(typeFrame);
                } else {
                    if (this.uiManager.chatSkipBtn) this.uiManager.chatSkipBtn.disabled = false;

                    // 이미지가 있으면 추가
                    if (imagePart) {
                        const img = document.createElement('img');
                        img.src = imagePart;
                        img.className = 'chat-image';
                        const imageLang = (/^zh-(?:tw|hk|mo|hant)\b/.test(String(window.GAME_LANG || document.documentElement.lang || 'ko').toLowerCase().replace(/_/g, '-')) ? 'zh-tw' : String(window.GAME_LANG || document.documentElement.lang || 'ko').toLowerCase().split('-')[0]);
                        img.alt = {
                            ko: '첨부 이미지',
                            en: 'Attached image',
                            es: 'Imagen adjunta',
                            ja: '添付画像',
                            fr: 'Image jointe',
                            de: 'Angehängtes Bild',
                            pt: 'Imagem anexada',
                            zh: '附带图片'
                        ,
                            'zh-tw': '附帶圖片'
                        }[imageLang] || 'Attached image';
                        img.onclick = () => {
                            if (window.openImageModal) window.openImageModal(imagePart);
                        };
                        this.uiManager.messageEl.appendChild(img);
                    }

                    // 타이핑 완료 후 최신 내용으로 스크롤
                    const msgEl = this.uiManager.messageEl;
                    if (msgEl) msgEl.scrollTop = msgEl.scrollHeight;

                    finishOwnedRender();
                    resolve();
                }
            };

            requestAnimationFrame(typeFrame);
        });
    }

    /**
     * 타이핑 스킵 요청
     * - 대화창 클릭 시 호출됨
     * - 타이핑 중이면 즉시 완료 플래그 설정
     */
    requestSkip() {
        if (this.isTyping) this.skipTyping = true;
    }

    armAdvanceCooldown() {
        const now = typeof performance === 'undefined' ? Date.now() : performance.now();
        this._advanceBlockedUntil = now + 250;
    }

    isAdvanceCoolingDown() {
        const now = typeof performance === 'undefined' ? Date.now() : performance.now();
        return now < this._advanceBlockedUntil;
    }

    resetAdvanceCooldown() {
        this._advanceBlockedUntil = 0;
    }

    /**
     * 현재 타이핑 중인지 확인
     * @returns {boolean} 타이핑 중이면 true
     */
    isCurrentlyTyping() {
        return this.isTyping;
    }
}

window.DialogueSystem = DialogueSystem;
