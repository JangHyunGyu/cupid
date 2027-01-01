var __oc2, __oc3, __oc48;
/**
 * ============================================================================
 * config.js - 게임 전역 설정 상수 및 유틸리티 함수
 * ============================================================================
 *
 * 이 파일은 게임 전체에서 공통으로 사용하는 설정값과 유틸리티 함수를 정의합니다.
 * 모든 모듈이 이 파일에 정의된 상수들을 참조하므로, 가장 먼저 로드되어야 합니다.
 *
 * 【포함 내용】
 * - API_ENDPOINT              : 서비스 API 서버 주소
 * - AI_API_ENDPOINT           : AI 채팅 서버 주소
 * - ASSET_VERSION             : 에셋 캐시 버스팅용 버전 번호
 * - DEFAULT_MAX_FREE_TALK_TURNS : 프리토킹 기본 최대 턴 수
 * - SEND_ICON                 : 채팅 전송 버튼 SVG 아이콘
 * - REGISTERED_CG_IDS         : 갤러리에 등록된 CG ID 목록
 * - CHAR_NAME_MAP             : 캐릭터 표시 이름 → 내부 키 매핑
 * - getAssetUrl()             : URL에 버전 쿼리 파라미터를 추가하는 함수
 *
 * 【다른 모듈과의 관계】
 * - 모든 모듈보다 먼저 로드되어야 합니다
 * - GalleryManager, UIManager, DialogueSystem, FreeTalkSystem, SceneRenderer에서 참조
 *
 * 【window 전역 노출】
 * const로 선언된 변수는 window 속성이 되지 않으므로,
 * 다른 파일에서 window.XXX 형태로 접근할 수 있도록 명시적으로 할당합니다.
 * (같은 전역 렉시컬 환경에서는 bare name 접근도 가능합니다)
 *
 * @version 2.1.0
 */

// ============================================================================
// 전역 설정 상수
// ============================================================================

/**
 * 서비스 API 엔드포인트
 * - 이미지 업로드, 로그 저장 등 서비스성 요청에 사용합니다
 */
const API_ENDPOINT = "https://chatbot-api.archerlab.dev/";

/**
 * AI 채팅 API 엔드포인트
 * - FreeTalkSystem에서 이 주소로 HTTP POST 요청을 보내 AI 응답을 받아옵니다
 */
const AI_API_ENDPOINT = "/api/ai";

/**
 * 에셋 버전 번호
 * - 이미지, 오디오 등 에셋 파일 URL 뒤에 "?v=2.2.3" 형태로 붙습니다
 * - 버전을 바꾸면 브라우저가 캐시를 무시하고 새 파일을 다운로드합니다
 * - 이미지나 오디오를 수정했는데 반영이 안 될 때 이 숫자를 올리세요
 */
const ASSET_VERSION = "2.9.431";

const CUPID_PROMPT_EPOCH_VERSION = 1;

function _getCupidPromptEpochMessageText(message) {
    const content = ((message === null || message === void 0 ? void 0 : message.content));
    if (typeof content === 'string') return content;
    if (!Array.isArray(content)) return String(content || '');

    return content.map(part => {
        if (typeof part === 'string') return part;
        if (((part === null || part === void 0 ? void 0 : part.type)) === 'text') return part.text || '';
        if (((part === null || part === void 0 ? void 0 : part.type)) === 'image_url' || ((part === null || part === void 0 ? void 0 : part.image_url))) return '[image attachment]';
        return '';
    }).filter(Boolean).join(' ');
}

function _getCupidPromptEpochMessageKey(message) {
    const text = _getCupidPromptEpochMessageText(message);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return [
        ((message === null || message === void 0 ? void 0 : message.role)) || '',
        ((message === null || message === void 0 ? void 0 : message.speakerId)) || ((message === null || message === void 0 ? void 0 : message.speakerName)) || '',
        Number(((message === null || message === void 0 ? void 0 : message.timestamp)) || ((message === null || message === void 0 ? void 0 : message.ts)) || 0) || '',
        (hash >>> 0).toString(36)
    ].join('|');
}

function _compactCupidPromptEpochMessages(messages = []) {
    return (Array.isArray(messages) ? messages : []).map(message => {
        const rawText = _getCupidPromptEpochMessageText(message)
            .replace(/data:image\/[^;]+;base64,[a-zA-Z0-9+/=\s]+/g, '[image attachment]')
            .replace(/===CACHE_BOUNDARY===/g, '')
            .replace(/\r\n?/g, '\n')
            .replace(/[ \t]+/g, ' ')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
        if (!rawText) return '';

        const text = rawText.length > 420 ? `${rawText.slice(0, 417).trim()}...` : rawText;
        const label = ((message === null || message === void 0 ? void 0 : message.speakerName)) || (((message === null || message === void 0 ? void 0 : message.role)) === 'assistant' ? 'Character' : 'User');
        return `${label}: ${text}`;
    }).filter(Boolean).join('\n');
}

function _mergeCupidPromptEpochCarryover(previousCarryover, droppedMessages, maxChars) {
    const nextBlock = _compactCupidPromptEpochMessages(droppedMessages);
    let merged = [String(previousCarryover || '').trim(), nextBlock].filter(Boolean).join('\n');
    if (merged.length <= maxChars) return merged;

    merged = merged.slice(-maxChars);
    const firstLineBreak = merged.indexOf('\n');
    if (firstLineBreak >= 0 && firstLineBreak < 420) merged = merged.slice(firstLineBreak + 1);
    return `...\n${merged}`;
}

/**
 * Keeps request history append-only inside an epoch. Once the epoch exceeds its
 * cap, older turns become a frozen checkpoint and only a small verbatim tail is
 * carried into the next epoch.
 */
function buildCupidPromptEpoch(history, options = {}) { var __oc0, __oc1;
    if (!Array.isArray(history) || history.length === 0) {
        return { messages: [], state: null };
    }

    const systemMessage = (((__oc0 = history[0]) === null || __oc0 === void 0 ? void 0 : __oc0.role)) === 'system' ? history[0] : null;
    const source = (systemMessage ? history.slice(1) : history).filter(Boolean);
    if (source.length === 0) {
        return { messages: systemMessage ? [systemMessage] : [], state: null };
    }

    const maxMessages = Math.max(4, Number(options.maxMessages) || 5);
    const retainMessages = Math.max(2, Math.min(maxMessages - 1, Number(options.retainMessages) || 3));
    const carryoverChars = Math.max(800, Number(options.carryoverChars) || 2400);
    const savedState = (((__oc1 = options.state) === null || __oc1 === void 0 ? void 0 : __oc1.version)) === CUPID_PROMPT_EPOCH_VERSION ? options.state : {};
    const state = {
        version: CUPID_PROMPT_EPOCH_VERSION,
        anchorKeys: Array.isArray(savedState.anchorKeys) ? savedState.anchorKeys : [],
        carryover: String(savedState.carryover || '')
    };

    let anchorIndex = 0;
    if (state.anchorKeys.length > 0) {
        anchorIndex = -1;
        for (let i = 0; i <= source.length - state.anchorKeys.length; i++) {
            const matches = state.anchorKeys.every((key, offset) =>
                _getCupidPromptEpochMessageKey(source[i + offset]) === key
            );
            if (matches) {
                anchorIndex = i;
                break;
            }
        }
        if (anchorIndex < 0) anchorIndex = 0;
    }

    let epochMessages = source.slice(anchorIndex);
    if (epochMessages.length > maxMessages) {
        const droppedMessages = epochMessages.slice(0, -retainMessages);
        epochMessages = epochMessages.slice(-retainMessages);
        state.carryover = _mergeCupidPromptEpochCarryover(
            state.carryover,
            droppedMessages,
            carryoverChars
        );
    }

    state.anchorKeys = epochMessages
        .slice(0, Math.min(2, epochMessages.length))
        .map(_getCupidPromptEpochMessageKey);
    state.updatedAt = Date.now();

    const carryover = state.carryover.trim();
    const checkpointMessage = carryover ? {
        role: 'system',
        content: `[Earlier conversation checkpoint]\nThis is a frozen compact handoff from completed earlier turns. If it conflicts with newer verbatim messages, prefer the newer messages.\n${carryover}`
    } : null;

    return {
        messages: [
            ...(systemMessage ? [systemMessage] : []),
            ...(checkpointMessage ? [checkpointMessage] : []),
            ...epochMessages
        ],
        state
    };
}

/**
 * 프리토킹(자유 대화) 기본 최대 턴 수
 * - AI 캐릭터와 주고받을 수 있는 대화 횟수의 기본값
 * - 시나리오에서 scene.maxTurns로 개별 설정 가능
 * - 5로 설정하면 플레이어가 5번 말할 수 있음
 */
const DEFAULT_MAX_FREE_TALK_TURNS = 5;

/**
 * 채팅 전송 버튼의 SVG 아이콘 (종이비행기 모양)
 * - 프리토킹 UI의 전송 버튼에 표시됩니다
 */
const SEND_ICON = `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>`;

const CUPID_IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || '')
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let cupidKeyboardBaselineWidth = window.innerWidth || 0;
let cupidKeyboardBaselineHeight = Math.max(
    window.innerHeight || 0,
    (((__oc2 = document.documentElement) === null || __oc2 === void 0 ? void 0 : __oc2.clientHeight)) || 0,
    (((__oc3 = window.visualViewport) === null || __oc3 === void 0 ? void 0 : __oc3.height)) || 0
);

function isCupidDesktopPointer() { var __oc4, __oc5;
    return (((__oc5 = (__oc4 = window.matchMedia) === null || __oc4 === void 0 ? void 0 : __oc4.call(window, '(hover: hover) and (pointer: fine)').matches) !== null && __oc5 !== void 0 ? __oc5 : false));
}

function isCupidEditableElement(element) { var __oc6, __oc7;
    if (!element || element === document.body) return false;
    return (((__oc7 = (__oc6 = element.matches) === null || __oc6 === void 0 ? void 0 : __oc6.call(element, 'input, textarea, [contenteditable="true"]')) !== null && __oc7 !== void 0 ? __oc7 : false));
}

function updateCupidKeyboardBaseline() { var __oc8;
    const viewport = window.visualViewport;
    const width = window.innerWidth || 0;
    const previousHeight = width === cupidKeyboardBaselineWidth ? cupidKeyboardBaselineHeight : 0;
    cupidKeyboardBaselineWidth = width;
    cupidKeyboardBaselineHeight = Math.max(
        previousHeight,
        window.innerHeight || 0,
        (((__oc8 = document.documentElement) === null || __oc8 === void 0 ? void 0 : __oc8.clientHeight)) || 0,
        ((viewport === null || viewport === void 0 ? void 0 : viewport.height)) || 0
    );
}

function getCupidKeyboardOffset(focusedElement = document.activeElement) { var __oc9, __oc10, __oc11, __oc12;
    updateCupidKeyboardBaseline();
    const viewport = window.visualViewport;
    if (window.innerWidth > 768 || !isCupidEditableElement(focusedElement)) {
        return 0;
    }

    const fullscreen = Boolean(
        document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement
    );
    const virtualKeyboardHeight = Math.round((((__oc11 = (__oc10 = (__oc9 = window.navigator) === null || __oc9 === void 0 ? void 0 : __oc9.virtualKeyboard) === null || __oc10 === void 0 ? void 0 : __oc10.boundingRect) === null || __oc11 === void 0 ? void 0 : __oc11.height)) || 0);
    const viewportHeight = ((viewport === null || viewport === void 0 ? void 0 : viewport.height)) || window.innerHeight || 0;
    const viewportTop = ((viewport === null || viewport === void 0 ? void 0 : viewport.offsetTop)) || 0;
    const layoutHeight = Math.max(
        cupidKeyboardBaselineHeight,
        window.innerHeight || 0,
        (((__oc12 = document.documentElement) === null || __oc12 === void 0 ? void 0 : __oc12.clientHeight)) || 0,
        viewportHeight + viewportTop
    );
    const rawOffset = Math.max(
        layoutHeight - viewportHeight - viewportTop,
        fullscreen ? virtualKeyboardHeight : 0
    );
    const threshold = CUPID_IS_IOS ? 120 : 80;
    return rawOffset > threshold ? rawOffset : 0;
}

/**
 * 갤러리에 등록된 CG(이벤트 그림) ID 목록
 * - 여기에 등록된 CG만 갤러리에서 해금 및 표시됩니다
 * - 새로운 CG를 추가하면 이 Set에 ID를 추가해야 갤러리에 나타납니다
 * - 예: 'nurse_home_event1' → assets/images/cg/nurse_home_event1.webp
 */
const REGISTERED_CG_IDS = new Set([
    'event_seoyeon_succulent',
    'event_yuna_reading',
    'ending_perfect_haeun',
    'event_haeun_trust',
    'event_haeun_reputation',
    'dain_hurt_event1',
    'dain_depression_event1',
    'ending_perfect_seoyeon',
    'ending_perfect_yuna',
    'ending_perfect_dain',
    'ending_bittersweet',
    'ending_true_teacher',
    'ending_true_nurse',
    'ending_harem',
    'ending_alone',
    'ending_friend',
    'ending_good_seoyeon',
    'ending_good_yuna',
    'ending_good_dain',
    'ending_confess_fail_seoyeon',
    'ending_confess_fail_yuna',
    'ending_confess_fail_dain',
    'ending_mayhem',
    'event_temptation_seoyeon',
    'event_temptation_yuna',
    'event_temptation_dain',
    'ending_bittersweet_teacher',
    'ending_bittersweet_nurse',
    'ending_good_teacher',
    'ending_good_nurse',
    'ending_true_seoyeon',
    'ending_true_yuna',
    'ending_true_dain',
    'ending_perfect_teacher',
    'ending_perfect_nurse'
]);

/**
 * 캐릭터 표시 이름 → 내부 키 매핑 (공통 상수)
 * - 한국어/영어 이름 모두 내부 키로 변환
 * - UIManager, DialogueSystem, FreeTalkSystem, SceneRenderer 등에서 공유
 * - 캐릭터 추가/변경 시 여기만 수정하면 전체 반영
 */
const CHAR_NAME_MAP = Object.freeze({
    // Korean
    "서연": "Seoyeon", "유나": "Yuna", "다인": "Dain", "하은": "Haeun",
    "담임선생님": "Teacher", "담임": "Teacher", "서혜란": "Teacher", "혜란": "Teacher",
    "보건선생님": "Nurse", "보건": "Nurse", "이주원": "Nurse", "주원": "Nurse",
    // English
    "Seoyeon": "Seoyeon", "Yuna": "Yuna", "Dain": "Dain", "Haeun": "Haeun",
    "Teacher": "Teacher", "Nurse": "Nurse",
    "Homeroom Teacher": "Teacher", "School Nurse": "Nurse",
    "Seo Hyeran": "Teacher", "Hyeran": "Teacher", "Lee Juwon": "Nurse", "Juwon": "Nurse",
    // Spanish
    "Profesora": "Teacher", "Profesora titular": "Teacher", "Docente de la clase": "Teacher", "Enfermera": "Nurse", "Enfermera escolar": "Nurse",
    // Portuguese (PT-BR)
    "Professora": "Teacher", "Professor titular": "Teacher", "Professora responsável pela turma": "Teacher", "Enfermeira": "Nurse", "Enfermeira escolar": "Nurse",
    // Japanese
    "ソヨン": "Seoyeon", "ユナ": "Yuna", "ダイン": "Dain", "ハウン": "Haeun",
    "担任先生": "Teacher", "担任の先生": "Teacher", "ソ・ヘラン": "Teacher", "ヘラン": "Teacher", "保健先生": "Nurse", "保健室の先生": "Nurse", "保健の先生": "Nurse", "イ・ジュウォン": "Nurse", "ジュウォン": "Nurse",
    // French
    "Professeur Principal": "Teacher", "Professeure principale": "Teacher", "Professeure": "Teacher", "Infirmière Scolaire": "Nurse", "Infirmière scolaire": "Nurse", "Infirmière": "Nurse",
    // German
    "Klassenlehrerin": "Teacher", "Klassenlehrer": "Teacher", "Lehrerin": "Teacher", "Schulkrankenschwester": "Nurse",
    // Chinese (Simplified & Traditional)
    "书妍": "Seoyeon", "書妍": "Seoyeon", "李书妍": "Seoyeon", "李書妍": "Seoyeon", "瑞妍": "Seoyeon", "李瑞妍": "Seoyeon", "由娜": "Yuna", "申由娜": "Yuna", "宥娜": "Yuna", "申宥娜": "Yuna", "多因": "Dain", "姜多因": "Dain", "多仁": "Dain", "姜多仁": "Dain", "夏恩": "Haeun", "柳夏恩": "Haeun", "荷恩": "Haeun", "尹荷恩": "Haeun",
    "班主任": "Teacher", "班導": "Teacher", "班導師": "Teacher", "導師": "Teacher", "徐慧兰": "Teacher", "徐慧蘭": "Teacher", "慧兰": "Teacher", "慧蘭": "Teacher", "保健老师": "Nurse", "保健老師": "Nurse", "校護": "Nurse", "護理師": "Nurse", "李朱媛": "Nurse", "朱媛": "Nurse"
});


// ============================================================================
// 유틸리티 함수
// ============================================================================

/**
 * 에셋 URL에 버전 쿼리 파라미터를 추가하는 함수
 *
 * 브라우저는 같은 URL의 파일을 캐시해서 재사용합니다.
 * 이미지를 수정해도 URL이 같으면 예전 이미지가 보일 수 있습니다.
 * URL 뒤에 ?v=버전 을 붙이면 브라우저가 새 파일로 인식합니다.
 *
 * 사용 예시:
 *   getAssetUrl("images/char.png")  → "images/char.png?v=2.2.3"
 *
 * @param {string} url - 원본 URL (예: "assets/images/bg.webp")
 * @returns {string} 버전이 추가된 URL (예: "assets/images/bg.webp?v=2.2.3")
 */
function getAssetUrl(url) {
    // URL이 없으면 그대로 반환
    if (!url) return url;

    // URL에 이미 ?가 있으면 &로 연결, 없으면 ?로 연결
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}v=${ASSET_VERSION}`;
}


// ============================================================================
// 디바이스 ID (chat-logs / R2 업로드 / error-logs 공용)
// ============================================================================
// 유저 식별을 위한 영구 디바이스 ID. localStorage에 저장.
// harem/chatbot의 user_id와 동일한 역할.
function getCupidDeviceId() {
    try {
        let id = window.CupidStorage.getItem('cupid_device_id');
        if (!id) {
            id = 'cupid_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
            window.CupidStorage.setItem('cupid_device_id', id);
        }
        return id;
    } catch (_) {
        return 'cupid_anon';
    }
}

const CUPID_SUPPORTED_LANGS = new Set(['ko', 'en', 'es', 'ja', 'fr', 'de', 'pt', 'zh', 'zh-tw']);

function getCupidLanguage() {
    const raw = String(window.GAME_LANG || document.documentElement.lang || 'ko')
        .toLowerCase()
        .replace(/_/g, '-');
    const lang = /^zh-(?:tw|hk|mo|hant)\b/.test(raw) ? 'zh-tw' : raw.split('-')[0];
    return CUPID_SUPPORTED_LANGS.has(lang) ? lang : 'ko';
}

function getCupidAppId() {
    const lang = getCupidLanguage();
    return lang === 'ko' ? 'cupid' : `cupid-${lang}`;
}

function normalizeCupidConversationDay(value) {
    if (value === undefined || value === null || value === '') return null;
    const day = Number(value);
    return Number.isInteger(day) && day >= 1 && day <= 5 ? day : null;
}

function inferCupidConversationDay(sessionId) {
    const id = String(sessionId || '').trim().toLowerCase();
    if (!id || id === 'gallery-freetalk' || id === 'migrated-gallery' || id === 'migrated-main') return null;
    if (/^(?:day5_|morning5_|tour_)/.test(id) || /(?:^|_)d5(?:_|$)/.test(id)) return 5;
    if (/^(?:day4_|wall_)/.test(id) || /(?:^|_)d4(?:_|$)/.test(id)) return 4;
    if (/^after3_/.test(id) || /(?:^|_)d3(?:_|$)/.test(id)) return 3;
    if (/^(?:night2_|after2_)/.test(id) || /(?:^|_)d2(?:_|$)/.test(id)) return 2;
    if (/^lunch_/.test(id) || /^(?:after_homeroom|after_nurse)_freetalk$/.test(id)
        || /(?:^|_)d1(?:_|$)/.test(id)) return 1;
    return null;
}

function resolveCupidConversationDay(value, sessionId) { var __oc13;
    return (((__oc13 = inferCupidConversationDay(sessionId)) !== null && __oc13 !== void 0 ? __oc13 : normalizeCupidConversationDay(value)));
}

function getCurrentCupidConversationDay() { var __oc14, __oc15;
    return normalizeCupidConversationDay((((__oc15 = (__oc14 = window.gameEngine) === null || __oc14 === void 0 ? void 0 : __oc14.stateManager) === null || __oc15 === void 0 ? void 0 : __oc15.currentDay)));
}

async function resolveCupidRt1Token() {
    try {
        if (typeof window !== 'undefined' && window.HaremLogIdentity && typeof window.HaremLogIdentity.resolveProofFor === 'function') {
            return (await window.HaremLogIdentity.resolveProofFor()) || '';
        }
    } catch (_) {}
    return '';
}

async function prepareCupidPromptMemoryRecall({ charId = '', value = '', messages = [] } = {}) {
    const core = window.CupidFreeTalkCore;
    if (!charId || typeof fetch !== 'function' || !((core === null || core === void 0 ? void 0 : core.getPromptMemoryRetrievalDecision))) return [];
    const decision = core.getPromptMemoryRetrievalDecision(value, messages);
    if (!decision.retrieve) return [];
    const query = core.buildPromptMemoryQuery(value, messages);
    if (!query) return [];

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timer = null;
    try {
        const rt1 = await resolveCupidRt1Token();
        const request = fetch(`${API_ENDPOINT}search-memory`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-app-id': getCupidAppId(),
                ...(rt1 ? { Authorization: 'Bearer ' + rt1 } : {})
            },
            body: JSON.stringify({
                userId: getCupidDeviceId(),
                charId,
                query,
                topK: 6
            }),
            ...(controller ? { signal: controller.signal } : {})
        }).then(async response => response.ok ? response.json() : null);
        const timeout = new Promise(resolve => {
            timer = setTimeout(() => {
                ((controller === null || controller === void 0 ? void 0 : controller.abort()));
                resolve(null);
            }, 4500);
        });
        const data = await Promise.race([request, timeout]);
        return core.filterPromptMemoryHits(((data === null || data === void 0 ? void 0 : data.hits)), query, messages);
    } catch (_) {
        return [];
    } finally {
        if (timer) clearTimeout(timer);
    }
}

const CUPID_MAIN_MEMORY_EPOCH_KEY = 'cupid:mainMemoryEpoch';
const CUPID_GALLERY_MEMORY_EPOCH = 'gallery01';
const CUPID_DURABLE_MEMORY_TIMEOUT_MS = 2000;

function createCupidMemoryEpoch() {
    return `run${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function getCupidMainMemoryEpoch() {
    try {
        const current = localStorage.getItem(CUPID_MAIN_MEMORY_EPOCH_KEY) || '';
        if (/^[a-zA-Z0-9_-]{8,64}$/.test(current)) return current;
        const created = createCupidMemoryEpoch();
        localStorage.setItem(CUPID_MAIN_MEMORY_EPOCH_KEY, created);
        return created;
    } catch (_) {
        return 'runinitial';
    }
}

function rotateCupidMainMemoryEpoch() {
    const created = createCupidMemoryEpoch();
    try { localStorage.setItem(CUPID_MAIN_MEMORY_EPOCH_KEY, created); } catch (_) {}
    return created;
}

function cupidMemoryEpochFor(gallery) {
    return gallery ? CUPID_GALLERY_MEMORY_EPOCH : getCupidMainMemoryEpoch();
}

async function postCupidDurable(path, charId, payload, { gallery = false, timeoutMs = CUPID_DURABLE_MEMORY_TIMEOUT_MS } = {}) {
    if (!charId || typeof fetch !== 'function') return null;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
        const rt1 = await resolveCupidRt1Token();
        const response = await fetch(`${API_ENDPOINT}${path}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-app-id': getCupidAppId(),
                ...(rt1 ? { Authorization: 'Bearer ' + rt1 } : {})
            },
            body: JSON.stringify({
                userId: getCupidDeviceId(),
                charId,
                memoryEpoch: cupidMemoryEpochFor(gallery),
                ...payload,
            }),
            ...(controller ? { signal: controller.signal } : {}),
        });
        if (!response.ok) return null;
        return await response.json();
    } catch (_) {
        return null;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

async function prepareCupidDurableFacts(charId, { gallery = false } = {}) {
    const data = await postCupidDurable('memory-facts/query', charId, {}, { gallery });
    return (Array.isArray(((data === null || data === void 0 ? void 0 : data.facts))) ? data.facts : []).filter(fact => { return (
((fact === null || fact === void 0 ? void 0 : fact.status)) !== 'resolved'
); });
}

function saveCupidDurableFacts({ charId = '', facts = [], userText = '', assistantText = '', gallery = false } = {}) {
    const core = window.CupidFreeTalkCore;
    const accepted = typeof ((core === null || core === void 0 ? void 0 : core.acceptCupidDurableFacts)) === 'function'
        ? core.acceptCupidDurableFacts(facts, userText, assistantText)
        : [];
    if (!charId || !accepted.length) return;
    postCupidDurable('memory-facts', charId, { facts: accepted, userText, assistantText }, { gallery });
}

// ============================================================================
// R2 이미지 업로드 (harem 패턴과 동일)
// ============================================================================
async function uploadImageToR2(base64Image, subPath = 'upload_image', retries = 2) {
    const endpoint = API_ENDPOINT;
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            if (attempt > 0) await new Promise(r => setTimeout(r, 1000 * attempt));
            const rt1 = await resolveCupidRt1Token();
            const res = await fetch(endpoint + 'upload-image', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(rt1 ? { Authorization: 'Bearer ' + rt1 } : {})
                },
                body: JSON.stringify({ image: base64Image, path: 'cupid_image/' + subPath })
            });
            const data = await res.json();
            if (!data.ok) throw new Error(data.error || 'Image upload failed');
            return data.url;
        } catch (e) {
            lastError = e;
            console.warn(`[R2] cupid 이미지 업로드 시도 ${attempt + 1}/${retries + 1} 실패:`, e.message);
        }
    }
    throw lastError;
}

function makeCupidMigratedClientMsgId(parts) {
    return `cupid-migrated-${hashCupidLogText(parts.join('|')).replace(':', '-')}`;
}

function makeCupidGroupChatLogClientId({ turnId, role, speakerId = '', messageIndex = -1, content }) {
    const normalizedTurnId = String(turnId || '').trim();
    const normalizedRole = String(role || '').trim();
    if (!normalizedTurnId || !['user', 'assistant'].includes(normalizedRole)) return '';
    const parts = ['group', normalizedTurnId, normalizedRole];
    if (normalizedRole === 'assistant') parts.push(String(speakerId || ''), String(messageIndex));
    parts.push(hashCupidLogText(content));
    return makeCupidMigratedClientMsgId(parts);
}

// 서버 입력 해석 JSON 래퍼([Player input interpretation; ...])가 섞인 사용자 로그에서 원문 발화만 복원
function unwrapCupidInputInterpretation(content, role) {
    if (role !== 'user' || typeof content !== 'string') return content;
    const trimmed = content.trim();
    if (trimmed.indexOf('[Player input interpretation;') !== 0) return content;
    const start = trimmed.indexOf('{');
    if (start < 0) return content;
    try {
        const parsed = JSON.parse(trimmed.slice(start));
        if (parsed && typeof parsed.quoted_player_input === 'string') {
            return parsed.quoted_player_input;
        }
    } catch (_err) {}
    return content;
}
if (typeof window !== 'undefined') {
    window.unwrapCupidInputInterpretation = unwrapCupidInputInterpretation;
}

// ============================================================================
// 기존 localStorage 대화 → D1 일괄 마이그레이션 (소급 적용)
// ============================================================================
// 디바이스 ID 첫 생성 시 1회 실행. 기존 base64 이미지는 R2로 변환 후 URL로 교체.
// 본편: cupid_save → gameState.chatMemories[charName] = [...]
// Gallery: cupid_freetalk_memory = { [charId]: [...] }
async function migrateCupidChatHistoryToD1() { var __oc16, __oc17;
    const FLAG = 'cupid_chat_migrated_v1';
    const userId = getCupidDeviceId();
    const language = getCupidLanguage();
    const appId = getCupidAppId();
    let totalSaved = 0;

    async function postOne({
        charId,
        role,
        content,
        sessionId,
        context,
        conversationDay = null,
        speakerId = null,
        playerName = '',
        groupParticipants = null,
        groupJoinIndices = null,
        groupPairId = '',
        affinityChange = null,
        affinityCurrent = null,
        clientMsgId,
        recoveryOccurrence = null,
        expression = '',
        expressionVariant = '',
        avatarAsset = ''
    }) {
        try {
            const entry = makeCupidChatLogEntry({
                userId,
                charId,
                sessionId,
                role,
                content,
                context,
                conversationDay,
                playerName,
                language,
                appId,
                speakerId,
                groupParticipants,
                groupJoinIndices,
                groupPairId,
                affinityChange,
                affinityCurrent,
                clientMsgId,
                recoveryOccurrence, outputLanguage: language,
                expression,
                expressionVariant,
                avatarAsset
            });
            entry.logSource = 'local-recovery';
            await persistCupidChatLogEntries([entry], {
                source: 'cupid-migration',
                errorType: 'migration_chat_log_post_failed'
            });
            totalSaved++;
        } catch (e) {
            console.warn('[Migrate] post 실패:', e.message);
            reportCupidCaughtError(e, {
                source: 'cupid-migration',
                errorType: 'migration_chat_log_post_failed',
                sessionId,
                context: { charId, role, logContext: context },
                extra: {
                    contentLength: String(content || '').length,
                    contentHash: hashCupidLogText(content)
                }
            });
            throw e;
        }
    }

    // base64 이미지가 포함된 content를 R2로 변환
    async function convertBase64ToR2(content) {
        if (!content || typeof content !== 'string') return content;
        const dataImageRegex = /(data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+)/g;
        const matches = content.match(dataImageRegex);
        if (!matches) return content;

        let result = content;
        for (const b64 of matches) {
            try {
                const url = await uploadImageToR2(b64, 'migrated');
                if (url) result = result.replace(b64, url);
            } catch (e) {
                console.warn('[Migrate] base64 → R2 변환 실패:', e.message);
                reportCupidCaughtError(e, {
                    source: 'cupid-migration',
                    errorType: 'migration_image_upload_failed',
                    context: { imageLength: b64.length, imageHash: hashCupidLogText(b64) }
                });
            }
        }
        return result;
    }

    // 마이그레이션 시 charId 정규화: 다국어 표시 이름 / lowercase 키 → 표준 대문자 영문 키
    // 예: '보건선생님' / 'Infirmière' / 'nurse' → 'Nurse'
    const GALLERY_LOWERCASE_MAP = { seyoun: 'Seoyeon', yuna: 'Yuna', dain: 'Dain', haeun: 'Haeun', teacher: 'Teacher', nurse: 'Nurse' };
    function _normalizeCharId(raw) {
        if (!raw) return raw;
        if (CHAR_NAME_MAP[raw]) return CHAR_NAME_MAP[raw];
        if (GALLERY_LOWERCASE_MAP[raw]) return GALLERY_LOWERCASE_MAP[raw];
        return raw;
    }

    // gallery-freetalk 레거시: assistant content가 원본 JSON 문자열인 경우 .text만 추출
    function _unwrapAssistantJson(content, role) {
        if (role !== 'assistant' || typeof content !== 'string') return content;
        const trimmed = content.trim();
        if (!trimmed.startsWith('{') && !trimmed.startsWith('```')) return content;
        try {
            let s = trimmed;
            const m = s.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
            if (m) s = m[1].trim();
            const obj = JSON.parse(s);
            if (obj && typeof obj.text === 'string') return obj.text;
        } catch (_err) {}
        return content;
    }

    // Saved history keeps the expression either as fields or inside the original JSON reply.
    function _recoveredExpressionFields(msg) {
        if (((msg === null || msg === void 0 ? void 0 : msg.role)) !== 'assistant') return {};
        let expression = typeof msg.expression === 'string' ? msg.expression : '';
        if (!expression && typeof msg.content === 'string') {
            const trimmed = msg.content.trim();
            if (trimmed.startsWith('{') || trimmed.startsWith('```')) {
                try {
                    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
                    const obj = JSON.parse(fenced ? fenced[1].trim() : trimmed);
                    if (typeof ((obj === null || obj === void 0 ? void 0 : obj.expression)) === 'string') expression = obj.expression;
                } catch (_) { /* Plain text replies carry no expression. */ }
            }
        }
        return {
            expression,
            expressionVariant: typeof msg.expressionVariant === 'string' ? msg.expressionVariant : '',
            avatarAsset: typeof msg.avatarAsset === 'string' ? msg.avatarAsset : ''
        };
    }

    async function migrateChatArray(charId, history, sessionId, context) {
        if (!Array.isArray(history)) return;
        const normalizedCharId = _normalizeCharId(charId);
        for (let index = 0; index < history.length; index++) {
            const msg = history[index];
            if (!msg || msg.role === 'system' || !msg.content) continue;
            let content = unwrapCupidInputInterpretation(_unwrapAssistantJson(msg.content, msg.role), msg.role);
            content = await convertBase64ToR2(content);
            await postOne({
                charId: normalizedCharId,
                role: msg.role,
                content,
                sessionId,
                context,
                ..._recoveredExpressionFields(msg),
                clientMsgId: makeCupidMigratedClientMsgId([
                    'legacy', normalizedCharId, sessionId, context, msg.role, String(index), hashCupidLogText(content)
                ])
            });
        }
    }

    let parsedSave = null;
    const saveRaw = window.CupidStorage.getItem('cupid_save');
    if (saveRaw) {
        try {
            parsedSave = JSON.parse(saveRaw);
        } catch (e) {
            console.warn('[Migrate] cupid_save 파싱 실패:', e.message);
            reportCupidCaughtError(e, {
                source: 'cupid-migration',
                errorType: 'migration_save_parse_failed',
                context: { storageKey: 'cupid_save', savedLength: saveRaw.length }
            });
        }
    }

    // v1 플래그가 이미 있어도 그룹 턴은 매 로드마다 결정적 clientMsgId로 재확인한다.
    // D1에는 upsert되므로 중복되지 않으며, 과거 배포에서 빠진 그룹 로그도 복구된다.
    try {
        const groupMemories = (((__oc16 = parsedSave === null || parsedSave === void 0 ? void 0 : parsedSave.gameState) === null || __oc16 === void 0 ? void 0 : __oc16.groupConversationMemories));
        if (Array.isArray(groupMemories)) {
            const recoveryOccurrences = new Map();
            const nextRecoveryOccurrence = ({ sessionId, role, speakerId, content }) => {
                const key = JSON.stringify([sessionId, role, speakerId || '', String(content || '')]);
                const occurrence = (recoveryOccurrences.get(key) || 0) + 1;
                recoveryOccurrences.set(key, occurrence);
                return occurrence;
            };
            for (let turnIndex = 0; turnIndex < groupMemories.length; turnIndex++) {
                const memory = groupMemories[turnIndex];
                if (!memory || typeof memory !== 'object') continue;
                const participants = Array.isArray(memory.participants)
                    ? memory.participants.map(item => { return (
String(((item === null || item === void 0 ? void 0 : item.id)) || item || '')
); }).filter(Boolean)
                    : [];
                if (participants.length < 2) continue;
                const sessionId = String(memory.sessionId || 'migrated-group');
                const turnId = String(memory.turnId || `${sessionId}-${turnIndex}`);
                const conversationDay = resolveCupidConversationDay(memory.day, sessionId);
                const groupJoinIndices = Object.fromEntries(participants.map((id, index) => [id, index]));
                const groupPairId = `cupid:${participants.join(':')}`;
                const shared = {
                    charId: 'group',
                    sessionId,
                    context: 'group',
                    conversationDay,
                    playerName: String(memory.playerName || ''),
                    groupParticipants: participants,
                    groupJoinIndices,
                    groupPairId
                };
                const rawUserSource = String(memory.displayUserContent || '').trim()
                    ? memory.displayUserContent
                    : memory.userContent;
                const recoveredUserContent = unwrapCupidInputInterpretation(rawUserSource, 'user');
                if (String(recoveredUserContent || '').trim()) {
                    await postOne({
                        ...shared,
                        role: 'user',
                        content: recoveredUserContent,
                        speakerId: '__player__',
                        clientMsgId: makeCupidGroupChatLogClientId({
                            turnId,
                            role: 'user',
                            content: recoveredUserContent
                        }),
                        recoveryOccurrence: nextRecoveryOccurrence({
                            sessionId,
                            role: 'user',
                            speakerId: '__player__',
                            content: recoveredUserContent
                        })
                    });
                }
                const assistantMessages = Array.isArray(memory.assistantMessages) ? memory.assistantMessages : [];
                for (let messageIndex = 0; messageIndex < assistantMessages.length; messageIndex++) {
                    const message = assistantMessages[messageIndex];
                    const speakerId = String(((message === null || message === void 0 ? void 0 : message.speakerId)) || '');
                    if (!participants.includes(speakerId) || !String(((message === null || message === void 0 ? void 0 : message.content)) || '').trim()) continue;
                    await postOne({
                        ...shared,
                        role: 'assistant',
                        content: message.content,
                        speakerId,
                        ..._recoveredExpressionFields({ ...message, role: 'assistant' }),
                        affinityChange: message.affinityChange,
                        affinityCurrent: message.affinityCurrent,
                        clientMsgId: makeCupidGroupChatLogClientId({
                            turnId,
                            role: 'assistant',
                            speakerId,
                            messageIndex,
                            content: message.content
                        }),
                        recoveryOccurrence: nextRecoveryOccurrence({
                            sessionId,
                            role: 'assistant',
                            speakerId,
                            content: message.content
                        })
                    });
                }
            }
        }
    } catch (e) {
        console.warn('[Migrate] 그룹 대화 복구 오류:', e.message);
        reportCupidCaughtError(e, {
            source: 'cupid-migration',
            errorType: 'migration_group_recovery_failed'
        });
    }

    if (window.CupidStorage.getItem(FLAG)) {
        if (totalSaved > 0) console.info(`[Migrate] cupid 그룹 대화 ${totalSaved}건 D1 복구 확인 완료`);
        return;
    }

    try {
        // 1. 본편 cupid_save
        if (parsedSave) {
            const memories = (((__oc17 = parsedSave === null || parsedSave === void 0 ? void 0 : parsedSave.gameState) === null || __oc17 === void 0 ? void 0 : __oc17.chatMemories)) || {};
            for (const charName of Object.keys(memories)) {
                await migrateChatArray(charName, memories[charName], 'migrated-main', '1:1');
            }
        }

        // 2. Gallery cupid_freetalk_memory
        const gftRaw = window.CupidStorage.getItem('cupid_freetalk_memory');
        if (gftRaw) {
            const gft = JSON.parse(gftRaw);
            for (const charId of Object.keys(gft)) {
                await migrateChatArray(charId, gft[charId], 'migrated-gallery', '1:1');
            }
        }

        window.CupidStorage.setItem(FLAG, new Date().toISOString());
        if (totalSaved > 0) {
            console.info(`[Migrate] cupid 기존 대화 ${totalSaved}건 D1 마이그레이션 완료`);
        }
    } catch (e) {
        console.warn('[Migrate] 마이그레이션 오류:', e.message);
        reportCupidCaughtError(e, {
            source: 'cupid-migration',
            errorType: 'migration_failed'
        });
    }
}

const CUPID_CHAT_LOG_QUEUE_KEY = 'cupid_pending_chat_logs_v1';
const CUPID_RENDER_ACK_QUEUE_KEY = 'cupid_pending_render_acks_v1';
let cupidChatLogFlushPromise = null;
let cupidRenderAckFlushPromise = null;

// Individual message journals prevent one tab's queue snapshot from erasing another tab's pending rows.
class ChatLogOutbox {
    constructor(storage) { this.storage = storage; this.snapshots = new Map(); this.memory = new Map(); this.knownKeys = new Set(); }
    get(key) {
        if (this.memory.has(key)) {
            const value = this.memory.get(key);
            this.put(key, value);
            return value;
        }
        try { return this.storage().getItem(key); } catch (_) { return null; }
    }
    put(key, value) {
        this.knownKeys.add(key);
        try {
            if (value === null) this.storage().removeItem(key); else this.storage().setItem(key, value);
            this.memory.delete(key);
        } catch (_) {
            this.memory.set(key, value);
            if (!this.warned) { this.warned = true; console.warn('[Chat log outbox] Storage unavailable; retaining pending messages in memory until delivery'); }
        }
    }
    itemKey(key, id) { return key + ':item:' + encodeURIComponent(id); }
    read(key) {
        let legacy = [];
        try { legacy = JSON.parse(this.get(key) || '[]'); } catch (_) {}
        const entries = new Map((Array.isArray(legacy) ? legacy : []).filter(x => { return (
(x === null || x === void 0 ? void 0 : x.clientMsgId)
); }).map(x => [x.clientMsgId, x]));
        const keys = new Set(this.knownKeys);
        try { const storage = this.storage(); for (let i = 0; i < storage.length; i++) keys.add(storage.key(i)); } catch (_) {}
        const prefix = key + ':item:';
        for (const itemKey of keys) {
            if (!((itemKey === null || itemKey === void 0 ? void 0 : itemKey.startsWith(prefix)))) continue;
            try {
                const journal = JSON.parse(this.get(itemKey) || 'null');
                if (!journal) continue;
                const id = decodeURIComponent(itemKey.slice(prefix.length));
                if (journal.entry) entries.set(id, journal.entry); else entries.delete(id);
                // Acknowledgement markers outlive simultaneous writes, then expire.
                if (!journal.entry && Date.now() - journal.at > 86400000) this.put(itemKey, null);
            } catch (_) {}
        }
        const result = [...entries.values()];
        this.snapshots.set(key, new Map(result.map(x => [x.clientMsgId, JSON.stringify(x)])));
        return result;
    }
    write(key, entries) {
        if (!this.snapshots.has(key)) this.read(key);
        const previous = this.snapshots.get(key);
        const next = new Map(entries.map(x => [x.clientMsgId, JSON.stringify(x)]));
        for (const id of new Set([...previous.keys(), ...next.keys()])) {
            if (previous.get(id) === next.get(id)) continue;
            const itemKey = this.itemKey(key, id);
            let current;
            try { current = JSON.parse(this.get(itemKey) || 'null'); } catch (_) {}
            // Do not acknowledge or replace a newer revision written by another tab.
            if (current && JSON.stringify(current.entry || undefined) !== previous.get(id)) continue;
            this.put(itemKey, JSON.stringify({ entry: next.has(id) ? JSON.parse(next.get(id)) : null, at: Date.now() }));
        }
        this.put(key, entries.length ? JSON.stringify(entries) : null);
        this.read(key);
        return true;
    }
}

const chatLogOutbox = new ChatLogOutbox(() => window.CupidStorage);

function readCupidChatLogQueue() {
    return chatLogOutbox.read(CUPID_CHAT_LOG_QUEUE_KEY);
}

function writeCupidChatLogQueue(queue) {
    return chatLogOutbox.write(CUPID_CHAT_LOG_QUEUE_KEY, queue);
}

function currentCupidViewerIdentitySubject() { var __oc18, __oc19;
    const helper = typeof window !== 'undefined' ? window.HaremLogIdentity : null;
    if (typeof ((helper === null || helper === void 0 ? void 0 : helper.capture)) === 'function') return helper.capture();
    const id = String((typeof window !== 'undefined' && (((__oc19 = (__oc18 = window.archerlabAccount) === null || __oc18 === void 0 ? void 0 : __oc18.user) === null || __oc19 === void 0 ? void 0 : __oc19.id))) || '').trim().replace(/^al:/, '');
    return id ? `al:${id}` : 'guest';
}

function enqueueCupidChatLog(entry) {
    return enqueueCupidChatLogs([entry]);
}

function enqueueCupidChatLogs(entries = []) {
    const queue = readCupidChatLogQueue();
    entries.filter(entry => { return (
(entry === null || entry === void 0 ? void 0 : entry.clientMsgId)
); }).forEach(rawEntry => {
        const index = queue.findIndex(item => item.clientMsgId === rawEntry.clientMsgId);
        const existing = index >= 0 ? queue[index] : null;
        const hasIdentityRuntime = Boolean(typeof window !== 'undefined' && (window.HaremLogIdentity || window.archerlabAccount || ((existing === null || existing === void 0 ? void 0 : existing.viewerIdentitySubject)) || rawEntry.viewerIdentitySubject));
        const entry = ['user', 'assistant', 'system'].includes(rawEntry.role) && hasIdentityRuntime ? {
            ...rawEntry,
            viewerIdentitySubject: String(((existing === null || existing === void 0 ? void 0 : existing.viewerIdentitySubject)) || rawEntry.viewerIdentitySubject || currentCupidViewerIdentitySubject())
        } : rawEntry;
        if (index < 0) queue.push(entry);
        else { const upgraded = (entry.content && entry.content !== existing.content) || (entry.logSource && entry.logSource !== existing.logSource); queue[index] = { ...existing, ...entry, ...(upgraded ? { attempts: 0, lastError: '', ...(entry.nextAttemptAt === undefined ? { nextAttemptAt: 0 } : {}) } : {}) }; }
    });
    return writeCupidChatLogQueue(queue);
}

function normalizeCupidChatLogAffinity(value) {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(-100, Math.min(100, Math.round(number))) : null;
}

function getCupidResponseLogMetadata(payload = {}, fallbackOutputLanguage = '') {
    const source = payload && typeof payload === 'object' ? payload : {};
    return {
        requestId: String(source.turnId || source.requestId || source.request_id || '').substring(0, 128),
        model: String(source.model || '').substring(0, 160),
        providerRoute: String(source.providerRoute || source.provider || '').substring(0, 200),
        outputLanguage: String(source.outputLanguage || fallbackOutputLanguage || '').substring(0, 35)
    };
}


// D1 expression_variant is the shuffle-bag image id (01, 02, ...), not a full path.
function getCupidExpressionVariantId(assetPath, expression = '') {
    const file = String(assetPath || '').split('?')[0].split('/').pop() || '';
    const match = file.match(/^[a-z0-9]+_([a-z0-9_]+?)(?:_(\d{2}))?\.(?:webp|png)$/i);
    if (!match) return '';
    const exprBody = match[1].toLowerCase();
    const suffix = match[2] || '';
    const expr = String(expression || '').trim().toLowerCase();
    if (expr) {
        if (exprBody === expr) return suffix || '01';
        return '';
    }
    return suffix || '';
}

function normalizeCupidExpressionVariant(value) {
    const id = String(value || '').trim();
    return /^[a-z0-9][a-z0-9_-]{0,31}$/i.test(id) ? id.slice(0, 32) : '';
}

const CUPID_SPEAKER_AVATAR_PREFIXES = Object.freeze({
    seoyeon: 'seyoun',
    seyoun: 'seyoun',
    '서연': 'seyoun',
    yuna: 'yuna',
    '유나': 'yuna',
    dain: 'dain',
    '다인': 'dain',
    teacher: 'teacher',
    'homeroom teacher': 'teacher',
    '담임선생님': 'teacher',
    '담임': 'teacher',
    '서혜란': 'teacher',
    'seo hyeran': 'teacher',
    'ソ・ヘラン': 'teacher',
    '徐慧兰': 'teacher',
    '徐慧蘭': 'teacher',
    nurse: 'nurse',
    'school nurse': 'nurse',
    'health teacher': 'nurse',
    '보건선생님': 'nurse',
    '보건': 'nurse',
    '이주원': 'nurse',
    'lee juwon': 'nurse',
    'イ・ジュウォン': 'nurse',
    '李朱媛': 'nurse',
    haeun: 'haeun',
    '하은': 'haeun',
    minsu: 'minsu',
    '민수': 'minsu',
    junho: 'junho',
    '준호': 'junho', 'ソヨン': 'seyoun', 'ユナ': 'yuna', 'ダイン': 'dain', 'ハウン': 'haeun', '担任の先生': 'teacher', '担任先生': 'teacher', '保健室の先生': 'nurse', '保健先生': 'nurse', '保健の先生': 'nurse', 'profesora': 'teacher', 'profesora titular': 'teacher', 'docente de la clase': 'teacher', 'enfermera': 'nurse', 'enfermera escolar': 'nurse', 'professora': 'teacher', 'professor titular': 'teacher', 'enfermeira': 'nurse', 'enfermeira escolar': 'nurse', 'professeure': 'teacher', 'professeure principale': 'teacher', 'professeur principal': 'teacher', 'infirmière': 'nurse', 'infirmière scolaire': 'nurse', 'klassenlehrerin': 'teacher', 'klassenlehrer': 'teacher', 'lehrerin': 'teacher', 'schulkrankenschwester': 'nurse', '书妍': 'seyoun', '李书妍': 'seyoun', '瑞妍': 'seyoun', '由娜': 'yuna', '申由娜': 'yuna', '宥娜': 'yuna', '多因': 'dain', '姜多因': 'dain', '多仁': 'dain', '夏恩': 'haeun', '荷恩': 'haeun', '書妍': 'seyoun', '李書妍': 'seyoun', '姜多因': 'dain', '多仁': 'dain', '荷恩': 'haeun', '班導': 'teacher', '班導師': 'teacher', '導師': 'teacher', '班主任': 'teacher', '保健老师': 'nurse', '保健老師': 'nurse', '校護': 'nurse', '護理師': 'nurse'
});

function canonicalCharacterPathToLogicalId(raw) {
    const clean = String(raw || '').split('?')[0].replace(/^\/+/, '').replace(/\\/g, '/').replace(/\.(?:png|webp|jpe?g)$/i, '');
    const match = clean.match(/^assets\/characters\/([a-z0-9_]+)\/(?:(?:outfits\/([a-z0-9_]+)\/)?expressions\/([a-z0-9_]+)|(?:poses|special)\/([a-z0-9_]+))\/(\d{2})\/sprite$/i);
    if (!match) return '';
    const folder = match[1].toLowerCase();
    const prefix = folder === 'seoyeon' ? 'seyoun' : folder;
    const outfit = match[2] ? `${match[2].toLowerCase()}_` : '';
    const expr = (match[3] || match[4] || '').toLowerCase();
    const variant = match[5] && match[5] !== '01' ? `_${match[5]}` : '';
    return expr ? `characters/${prefix}_${outfit}${expr}${variant}` : '';
}

// A portrait belongs to a speaker when its file name starts with that speaker's prefix (seyoun_, dain_ ...).
// Unknown or custom speakers have no prefix to compare, so their portrait is accepted as is.
function getCupidAvatarAssetPrefix(speaker) { var __oc20, __oc21;
    const rawSpeaker = String(speaker || '').trim();
    const wanted = rawSpeaker.toLowerCase();
    if (!wanted) return '';
    const mappedKey = String((((__oc20 = window.CHAR_NAME_MAP) === null || __oc20 === void 0 ? void 0 : __oc20[rawSpeaker])) || '').trim().toLowerCase();
    const map = window.CHARACTER_EXPRESSIONS || {};
    const key = Object.keys(map).find(name => {
        const lower = name.toLowerCase();
        return lower === wanted || (mappedKey && lower === mappedKey);
    });
    const normalCandidate = key && (((__oc21 = map[key]) === null || __oc21 === void 0 ? void 0 : __oc21.normal));
    const normalizedNormal = normalCandidate ? getCupidChatAvatarAssetFromPath(normalCandidate) : '';
    const match = String(normalizedNormal || normalCandidate || '').match(/characters\/([a-z0-9]+)_normal\.(?:webp|png)$/i);
    if (match) return match[1].toLowerCase();
    return CUPID_SPEAKER_AVATAR_PREFIXES[wanted] || (mappedKey ? CUPID_SPEAKER_AVATAR_PREFIXES[mappedKey] || '' : '');
}

function isCupidAvatarAssetOwnedBy(asset, speaker) {
    const prefix = getCupidAvatarAssetPrefix(speaker);
    if (!prefix) return true;
    return (String(asset || '').split('?')[0].split('/').pop() || '').toLowerCase().startsWith(prefix + '_');
}

// First candidate portrait that belongs to the speaker. Another character's portrait is never logged for them.
function pickCupidSpeakerAvatarAsset(speaker, ...candidates) {
    for (const candidate of candidates) {
        const asset = getCupidChatAvatarAssetFromPath(candidate);
        if (asset && isCupidAvatarAssetOwnedBy(asset, speaker)) return asset;
    }
    return '';
}

// Expression code and image id of a portrait already on screen (opening lines have no model expression).
function getCupidPortraitLogFields(img, speaker, ...fallbackCandidates) {
    const avatarAsset = pickCupidSpeakerAvatarAsset(speaker, getCupidChatAvatarAsset(img), ...fallbackCandidates);
    const file = avatarAsset.split('/').pop() || '';
    const match = file.match(/^[a-z0-9]+_([a-z0-9_]+?)(?:_(\d{2}))?\.webp$/i);
    if (!match) return { expression: '', expressionVariant: '', avatarAsset: '' };
    const expression = match[1].toLowerCase().replace(/^(?:date|home)_/, '');
    return { expression, expressionVariant: match[2] || '01', avatarAsset };
}

const CUPID_CANONICAL_LOG_CHAR_IDS = Object.freeze({
    seyoun: 'Seoyeon',
    seoyeon: 'Seoyeon',
    yuna: 'Yuna',
    dain: 'Dain',
    teacher: 'Teacher',
    nurse: 'Nurse',
    haeun: 'Haeun',
    minsu: 'Minsu',
    junho: 'Junho'
});

function normalizeCupidLogCharId(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    return CUPID_CANONICAL_LOG_CHAR_IDS[raw.toLowerCase()] || raw;
}

function makeCupidChatLogEntry({
    userId,
    charId,
    sessionId,
    role,
    content,
    context,
    playerName,
    language,
    appId,
    speakerId = null,
    groupParticipants = null,
    groupJoinIndices = null,
    groupPairId = '',
    conversationDay = null,
    affinityChange = null,
    affinityCurrent = null,
    affinityCorrectionIds = [],
    clientMsgId = '',
    recoveryOccurrence = null,
    requestId = '',
    model = '',
    providerRoute = '',
    outputLanguage = '',
    logSource = '',
    expression = '',
    expressionVariant = '',
    avatarAsset = ''
}) {
    const canonicalCharId = normalizeCupidLogCharId(charId);
    const canonicalSpeakerId = speakerId ? normalizeCupidLogCharId(speakerId) : '';
    const createdAt = new Date().toISOString();
    const entry = {
        userId,
        charId: canonicalCharId,
        sessionId,
        role,
        content,
        context,
        playerName,
        language,
        appId,
        createdAt,
        clientMsgId: String(clientMsgId || '').trim()
            || `cupid-${Date.now().toString(36)}-${role.charAt(0)}-${Math.random().toString(36).slice(2, 10)}`
    };
    if (canonicalSpeakerId) entry.speakerId = canonicalSpeakerId;
    if (Array.isArray(groupParticipants) && groupParticipants.length > 0) {
        entry.groupParticipants = groupParticipants.map(value => String(value)).filter(Boolean);
    }
    if (groupJoinIndices && typeof groupJoinIndices === 'object') entry.groupJoinIndices = groupJoinIndices;
    if (groupPairId) entry.groupPairId = String(groupPairId);
    const normalizedConversationDay = normalizeCupidConversationDay(conversationDay);
    if (normalizedConversationDay !== null) entry.conversationDay = normalizedConversationDay;
    const normalizedAffinityChange = normalizeCupidChatLogAffinity(affinityChange);
    const normalizedAffinityCurrent = normalizeCupidChatLogAffinity(affinityCurrent);
    if (normalizedAffinityChange !== null) entry.affinityChange = normalizedAffinityChange;
    if (normalizedAffinityCurrent !== null) entry.affinityCurrent = normalizedAffinityCurrent;
    if (Array.isArray(affinityCorrectionIds) && affinityCorrectionIds.length) {
        entry.affinityCorrectionIds = affinityCorrectionIds.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,100}$/.test(id)).slice(0, 4);
    }
    if (requestId) entry.requestId = String(requestId).substring(0, 128);
    if (model) entry.model = String(model).substring(0, 160);
    if (providerRoute) entry.providerRoute = String(providerRoute).substring(0, 200);
    if (outputLanguage) entry.outputLanguage = String(outputLanguage).substring(0, 35);
    if (logSource) entry.logSource = String(logSource).substring(0, 32);
    if (role === 'assistant') {
        const rawCode = String(expression || '').trim().toLowerCase();
        const code = rawCode === 'shy2' ? 'very_shy' : (rawCode === 'neutral' ? 'normal' : rawCode);
        entry.expression = /^[a-z][a-z0-9_-]{0,63}$/.test(code) ? code : '';
        if (/^assets\/images\/characters\/[a-z0-9_-]+\.(?:webp|png)$/.test(avatarAsset)
            && isCupidAvatarAssetOwnedBy(avatarAsset, canonicalSpeakerId || canonicalCharId)) entry.avatarAsset = avatarAsset;
        const droppedForeignAvatar = Boolean(avatarAsset) && !entry.avatarAsset;
        const variant = droppedForeignAvatar
            ? ''
            : (normalizeCupidExpressionVariant(expressionVariant)
                || (entry.expression && entry.avatarAsset ? getCupidExpressionVariantId(entry.avatarAsset, entry.expression) : ''));
        if (entry.expression && variant) entry.expressionVariant = variant;
    }
    const normalizedRecoveryOccurrence = Number(recoveryOccurrence);
    if (Number.isInteger(normalizedRecoveryOccurrence) && normalizedRecoveryOccurrence > 0) {
        entry.recoveryOccurrence = normalizedRecoveryOccurrence;
    }
    return entry;
}

// ============================================================================
// chatbot-api 기록 전송 (대화 로그·표시 영수증·장면 기록 공통)
// ============================================================================
// 평소에는 keepalive 없이 일반 요청(60초 시간 제한)으로 보냅니다. 브라우저의 keepalive 전송 한도(64KB)가 차면
// 네트워크가 멀쩡해도 'Failed to fetch'로 거절되고, 그동안 이 기록들이 통째로 막히기 때문입니다.
// keepalive는 페이지를 떠날 때(pagehide)만, error-reporter.js가 관리하는 한도 안에서 씁니다.
// CUPID_LOG_TRANSPORT_START (tests/route-telemetry.test.cjs가 이 구간을 그대로 불러 씁니다)
const CUPID_LOG_REQUEST_TIMEOUT_MS = 60000;
const CUPID_LOG_MAX_ATTEMPTS = 6;
const CUPID_LOG_RETRY_BASE_MS = 15000;
const CUPID_LOG_RETRY_MAX_MS = 120000;
let cupidLogRetryTimer = null;

function getCupidLogByteLength(text) {
    try {
        return new Blob([String(text || '')]).size;
    } catch (_) {
        return String(text || '').length * 3;
    }
}

function getCupidKeepaliveBudget() {
    const budget = typeof window !== 'undefined' ? window.__cupidKeepaliveBudget : null;
    return budget && typeof budget.reserve === 'function' && typeof budget.release === 'function' ? budget : null;
}

// 일시적인 실패는 오프라인, 시간 초과, 일반 요청이 TypeError로 거절된 경우뿐입니다.
// HTTP 오류와 코드 예외는 모두 첫 발생 때 D1 오류 로그로 남깁니다.
function isCupidLogTransientError(error) {
    if (!error || error.cupidClientException) return false;
    if (Number(error.cupidStatus || 0)) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
    if (error.cupidFetchTimeout) return true;
    return Boolean(error.cupidTransport) && error.name === 'TypeError';
}

function isCupidLogRetryableHttpStatus(status) {
    const code = Number(status || 0);
    return code === 408 || code === 425 || code === 429 || code >= 500;
}

function markCupidLogTransportError(error) {
    // 다른 realm(iframe 등)에서 온 오류도 이름(TypeError)을 그대로 지키도록 instanceof 대신 모양으로 봅니다.
    const transportError = error && typeof error === 'object' && 'message' in error
        ? error
        : new Error(String(error || 'Network Error'));
    if (!transportError.cupidFetchTimeout) transportError.cupidTransport = true;
    transportError.cupidStatus = 0;
    return transportError;
}

// 요청 하나를 보내고 응답 본문까지 읽습니다. 본문을 읽지 않고 두면 연결이 붙잡혀 다음 전송이 밀립니다.
async function fetchCupidLogOnce(url, init, timeoutMs = CUPID_LOG_REQUEST_TIMEOUT_MS) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timer = null;
    let timedOut = false;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
            timedOut = true;
            try { ((controller === null || controller === void 0 ? void 0 : controller.abort())); } catch (_) {}
            const error = new Error(`fetch timeout after ${timeoutMs}ms`);
            error.name = 'TimeoutError';
            error.cupidFetchTimeout = true;
            reject(error);
        }, timeoutMs);
    });
    timeout.catch(() => {});
    let response = null;
    try {
        response = await Promise.race([
            fetch(url, controller ? { ...init, signal: controller.signal } : init),
            timeout
        ]);
        const text = await Promise.race([response.text(), timeout]);
        return { ok: response.ok, status: response.status, text: String(text || '') };
    } catch (error) {
        if (timedOut) {
            // text()가 읽는 중이면 본문이 잠겨 있어 cancel()이 거부됩니다. 잠긴 본문은 abort()가 이미 끊었으니
            // 잠기지 않았을 때만 취소하고, 거부된 프라미스도 받아 둡니다(받지 않으면 UnhandledRejection으로 남습니다).
            try {
                const body = ((response === null || response === void 0 ? void 0 : response.body));
                if (body && !body.locked && typeof body.cancel === 'function') Promise.resolve(body.cancel()).catch(() => {});
            } catch (_) {}
            const timeoutError = new Error(`fetch timeout after ${timeoutMs}ms`);
            timeoutError.name = 'TimeoutError';
            timeoutError.cupidFetchTimeout = true;
            timeoutError.cupidStatus = 0;
            throw timeoutError;
        }
        throw markCupidLogTransportError(error);
    } finally {
        clearTimeout(timer);
    }
}

function assertCupidLogResponse(result, label) {
    if (result.ok) return result;
    const detail = String(result.text || '').replace(/\s+/g, ' ').trim().substring(0, 300);
    const error = new Error(`${label} HTTP ${result.status}${detail ? `: ${detail}` : ''}`);
    error.cupidStatus = result.status;
    throw error;
}

// keepalive: true는 pagehide에서만 넘깁니다. 한도를 확보하지 못하면 keepaliveOnly일 때 보내지 않고,
// 아니면 일반 요청으로 보냅니다. keepalive 요청이 거절되면(한도 초과 등) 일반 요청으로 한 번 더 보냅니다.
async function sendCupidLogRequest(url, {
    body,
    headers = {},
    label = 'log',
    keepalive = false,
    keepaliveOnly = false,
    timeoutMs = CUPID_LOG_REQUEST_TIMEOUT_MS
} = {}) {
    const reqHeaders = { ...headers };
    if (String(url || '').includes('/cupid-route-events') && !reqHeaders.Authorization && !reqHeaders.authorization
        && typeof window !== 'undefined' && window.HaremLogIdentity && typeof window.HaremLogIdentity.proofFor === 'function') {
        try {
            const proof = await window.HaremLogIdentity.proofFor();
            if (proof) reqHeaders.Authorization = 'Bearer ' + proof;
        } catch (_) {}
    }
    const init = { method: 'POST', headers: reqHeaders, body, credentials: 'omit', cache: 'no-store' };
    if (keepalive) {
        const budget = getCupidKeepaliveBudget();
        const bytes = getCupidLogByteLength(body);
        if (budget && budget.reserve(bytes)) {
            try {
                return assertCupidLogResponse(await fetchCupidLogOnce(url, { ...init, keepalive: true }, timeoutMs), label);
            } catch (error) {
                if (Number(((error === null || error === void 0 ? void 0 : error.cupidStatus)) || 0) || ((error === null || error === void 0 ? void 0 : error.cupidFetchTimeout))) throw error;
                console.warn(`[ChatLog] ${label} keepalive 요청이 거절되어 일반 요청으로 다시 보냅니다:`, ((error === null || error === void 0 ? void 0 : error.message)) || error);
            } finally {
                budget.release(bytes);
            }
        } else if (keepaliveOnly) {
            const skipped = new Error(`${label} keepalive budget unavailable`);
            skipped.cupidKeepaliveSkipped = true;
            throw skipped;
        }
    }
    return assertCupidLogResponse(await fetchCupidLogOnce(url, init, timeoutMs), label);
}

// CUPID_LOG_TRANSPORT_END

function scheduleCupidLogRetry(attempts = 1) {
    if (cupidLogRetryTimer || typeof setTimeout !== 'function') return;
    const delayMs = Math.min(CUPID_LOG_RETRY_BASE_MS * Math.max(1, Number(attempts) || 1), CUPID_LOG_RETRY_MAX_MS);
    cupidLogRetryTimer = setTimeout(() => {
        cupidLogRetryTimer = null;
        Promise.resolve(flushCupidChatLogQueue())
            .then(() => flushCupidChatRenderAckQueue())
            .catch(error => reportCupidLogFailure(error, {}, 'chat_log_client_exception', { stage: 'retry_timer' }));
    }, delayMs);
}

function reportCupidLogFailure(error, item = {}, errorType, extra = {}) { var __oc22;
    try {
        const reportError = error instanceof Error ? error : new Error(String(error || errorType));
        logCupidError(reportError, {
            source: 'cupid-chat-log',
            errorType,
            errorClass: reportError.cupidStatus
                ? 'http'
                : (reportError.cupidClientException ? 'client' : (reportError.name || 'chat-log')),
            sessionId: item.sessionId || '',
            context: {
                charId: item.charId || '',
                role: item.role || '',
                logContext: item.context || '',
                conversationDay: (((__oc22 = item.conversationDay) !== null && __oc22 !== void 0 ? __oc22 : null))
            },
            extra: {
                clientMsgId: item.clientMsgId || '',
                httpStatus: Number(reportError.cupidStatus || 0),
                attempts: Number(item.attempts || 0),
                contentLength: String(item.content || item.expectedContent || '').length,
                ...extra
            }
        });
    } catch (reportError) {
        console.warn('[ChatLog] 대화 로그 오류를 보고하지 못했습니다:', ((reportError === null || reportError === void 0 ? void 0 : reportError.message)) || reportError);
    }
}

// 실패 항목과 저장 함수를 받아 재전송 가능 여부 확인 후 큐 갱신
// 일시 오류는 대기 시간을 늘려 보존하고 retry 반환, 복구 불가 오류만 보고 후 dropped 반환
function handleCupidLogQueueFailure(error, item, { kind, readQueue, writeQueue, getId }) {
    const attempts = Number(((item === null || item === void 0 ? void 0 : item.attempts)) || 0) + 1;
    const transient = isCupidLogTransientError(error);
    const retryableHttp = isCupidLogRetryableHttpStatus(((error === null || error === void 0 ? void 0 : error.cupidStatus)));
    const itemWithAttempts = { ...item, attempts };
    if (!transient && attempts === 1) {
        reportCupidLogFailure(error, itemWithAttempts, ((error === null || error === void 0 ? void 0 : error.cupidClientException))
            ? `${kind}_client_exception`
            : `${kind}_send_failed`);
    }
    const id = getId(item);
    if (transient || retryableHttp) {
        const lastError = String(((error === null || error === void 0 ? void 0 : error.message)) || error).substring(0, 200);
        const nextAttemptAt = Date.now() + Math.min(CUPID_LOG_RETRY_BASE_MS * attempts, CUPID_LOG_RETRY_MAX_MS);
        writeQueue(readQueue().map(queued => getId(queued) === id ? { ...queued, attempts, lastError, nextAttemptAt } : queued));
        // A dropped connection or our own fetch timeout is a network failure: the entry stays queued and keeps
        // retrying, so only retryable HTTP failures (the server answered with 408/429/5xx) are reported here.
        if (attempts === CUPID_LOG_MAX_ATTEMPTS && !transient) {
            reportCupidLogFailure(error, itemWithAttempts, `${kind}_delivery_delayed`, { nextAttemptAt });
        }
        console.warn(`[대화 로그 재전송 대기] kind=${kind} attempts=${attempts}`, ((error === null || error === void 0 ? void 0 : error.message)) || error);
        scheduleCupidLogRetry(attempts);
        return 'retry';
    }
    writeQueue(readQueue().filter(queued => getId(queued) !== id));
    reportCupidLogFailure(error, itemWithAttempts, `${kind}_queue_dropped`, {
        reason: 'non_retryable',
        maxAttempts: CUPID_LOG_MAX_ATTEMPTS,
        firstError: ((item === null || item === void 0 ? void 0 : item.lastError)) || ''
    });
    return 'dropped';
}

function stripCupidLogQueueFields(item = {}) {
    const { attempts, lastError, nextAttemptAt, viewerIdentitySubject, ...payload } = item || {};
    return payload;
}

// 전송 가능한 항목을 찾아 반환하고 모두 대기 중이면 가장 이른 재시도 예약
function findCupidReadyLogEntry(queue) {
    const now = Date.now();
    const entry = queue.find(item => !(Number(item.nextAttemptAt) > now));
    if (!entry && queue.length) {
        const nextAttemptAt = queue.reduce((earliest, item) => Math.min(earliest, Number(item.nextAttemptAt)), Infinity);
        scheduleCupidLogRetry((nextAttemptAt - now) / CUPID_LOG_RETRY_BASE_MS);
    }
    return entry;
}

function assertCupidLogAcknowledged(response) {
    let data;
    try { data = JSON.parse(response.text); } catch (_) {}
    if (((data === null || data === void 0 ? void 0 : data.ok)) !== true) {
        const error = new Error('D1 delivery acknowledgement missing');
        error.cupidStatus = 502;
        throw error;
    }
    return response;
}

async function postCupidChatLogEntry(entry, options = {}) { var __oc23;
    const payload = stripCupidLogQueueFields(entry);
    if (['user', 'assistant', 'system'].includes(payload.role) && !payload.viewerIdentityProof && typeof window !== 'undefined' && typeof (((__oc23 = window.HaremLogIdentity) === null || __oc23 === void 0 ? void 0 : __oc23.proofFor)) === 'function') {
        const subject = String(((entry === null || entry === void 0 ? void 0 : entry.viewerIdentitySubject)) || currentCupidViewerIdentitySubject());
        const proof = await window.HaremLogIdentity.proofFor(subject);
        if (proof) payload.viewerIdentityProof = proof;
    }
    return assertCupidLogAcknowledged(await sendCupidLogRequest(API_ENDPOINT + 'chat-logs', {
        label: 'chat-logs',
        headers: { 'Content-Type': 'application/json', 'x-app-id': payload.appId || getCupidAppId() },
        body: JSON.stringify(payload),
        keepalive: options.keepalive === true,
        keepaliveOnly: options.keepaliveOnly === true
    }));
}

function isTransientCupidChatLogError(error) {
    return isCupidLogTransientError(error);
}

async function flushCupidChatLogQueue() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    if (cupidChatLogFlushPromise) return cupidChatLogFlushPromise;

    cupidChatLogFlushPromise = (async () => {
        let sent = 0;
        const visited = new Set();
        while (typeof navigator === 'undefined' || navigator.onLine !== false) {
            const queue = readCupidChatLogQueue();
            const entry = findCupidReadyLogEntry(queue.filter(item => !visited.has(JSON.stringify(item))));
            if (!entry) break;
            visited.add(JSON.stringify(entry));
            try {
                await postCupidChatLogEntry(entry);
                const latestQueue = readCupidChatLogQueue();
                writeCupidChatLogQueue(latestQueue.filter(item => item.clientMsgId !== entry.clientMsgId || JSON.stringify(item) !== JSON.stringify(entry)));
                sent++;
            } catch (error) {
                handleCupidLogQueueFailure(error, entry, {
                    kind: 'chat_log',
                    readQueue: readCupidChatLogQueue,
                    writeQueue: writeCupidChatLogQueue,
                    getId: item => { return (
(item === null || item === void 0 ? void 0 : item.clientMsgId)
); }
                });
            }
        }
        return sent;
    })().then(value => {
        cupidChatLogFlushPromise = null;
        return value;
    }, err => {
        cupidChatLogFlushPromise = null;
        throw err;
    });
    return cupidChatLogFlushPromise;
}

async function persistCupidChatLogEntries(entries = [], {
    source = 'persistCupidChatLogEntries',
    errorType = 'chat_log_direct_rejected'
} = {}) {
    const pendingEntries = entries.filter(entry => { return (
((entry === null || entry === void 0 ? void 0 : entry.clientMsgId)) && String(entry.content || '').trim()
); });
    if (pendingEntries.length === 0) return [];

    // Persist the complete turn before the first network await. If the page is
    // suspended after the user row reaches D1, every assistant row is still in
    // localStorage and the normal queue flush can resume it on the next visit.
    if (enqueueCupidChatLogs(pendingEntries)) {
        await flushCupidChatLogQueue();
        return pendingEntries;
    }

    // 큐에 넣지 못했으면(저장 공간 부족 등) 그 사실을 남기고 바로 보냅니다.
    reportCupidLogFailure(new Error('chat log queue write failed'), pendingEntries[0], 'chat_log_queue_write_failed', {
        source,
        entryCount: pendingEntries.length
    });
    for (const entry of pendingEntries) {
        try {
            await postCupidChatLogEntry(entry);
        } catch (error) {
            // 큐가 없으니 다시 보낼 수 없습니다. 일시 실패여도 기록이 사라지므로 남깁니다.
            reportCupidLogFailure(error, entry, isCupidLogTransientError(error)
                ? 'chat_log_queue_dropped'
                : errorType, { source, stage: 'direct' });
        }
    }
    return pendingEntries;
}

function normalizeCupidRenderedText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
}

function getCupidRenderAckQueueId(payload = {}) {
    return `${payload.appId || ''}|${payload.userId || ''}|${payload.clientMsgId || ''}`;
}

function readCupidRenderAckQueue() {
    return chatLogOutbox.read(CUPID_RENDER_ACK_QUEUE_KEY);
}

function writeCupidRenderAckQueue(queue) {
    return chatLogOutbox.write(CUPID_RENDER_ACK_QUEUE_KEY, queue);
}

function enqueueCupidRenderAck(payload) {
    const queue = readCupidRenderAckQueue();
    const queueId = getCupidRenderAckQueueId(payload);
    if (!queue.some(item => getCupidRenderAckQueueId(item) === queueId)) queue.push(payload);
    return writeCupidRenderAckQueue(queue);
}

function makeCupidChatRenderAckPayload(entry, receipt = {}) {
    const expectedContent = String(receipt.expectedContent || '');
    const renderedContent = String(receipt.renderedContent || '');
    const expectedComparable = normalizeCupidRenderedText(expectedContent);
    const renderedComparable = normalizeCupidRenderedText(renderedContent);
    const requestedStatus = String(receipt.status || '').toLowerCase();
    const status = ['rendered', 'mismatch', 'failed'].includes(requestedStatus)
        ? requestedStatus
        : (!renderedComparable
            ? 'failed'
            : (expectedComparable === renderedComparable ? 'rendered' : 'mismatch'));
    // 화면 글과 기대 글이 같으면 같은 글을 두 번 보내지 않습니다. 서버가 renderedContent를 expectedContent로 채웁니다.
    const renderedMatchesExpected = status === 'rendered' && expectedComparable === renderedComparable;
    return {
        appId: entry.appId || getCupidAppId(),
        userId: entry.userId,
        clientMsgId: entry.clientMsgId,
        charId: entry.charId,
        sessionId: entry.sessionId,
        speakerId: entry.speakerId || entry.charId,
        context: entry.context || '1:1',
        expectedContent,
        ...(renderedMatchesExpected ? { renderedMatchesExpected: true } : { renderedContent }),
        status,
        renderedAt: receipt.renderedAt || Date.now()
    };
}

async function postCupidChatRenderAckPayload(payload, options = {}) {
    const body = stripCupidLogQueueFields(payload);
    return assertCupidLogAcknowledged(await sendCupidLogRequest(API_ENDPOINT + 'chat-logs/render-ack', {
        label: 'chat-logs/render-ack',
        headers: { 'Content-Type': 'application/json', 'x-app-id': body.appId || getCupidAppId() },
        body: JSON.stringify(body),
        keepalive: options.keepalive === true,
        keepaliveOnly: options.keepaliveOnly === true
    }));
}

async function flushCupidChatRenderAckQueue() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    if (cupidRenderAckFlushPromise) return cupidRenderAckFlushPromise;

    cupidRenderAckFlushPromise = (async () => {
        let sent = 0;
        const visited = new Set();
        while (typeof navigator === 'undefined' || navigator.onLine !== false) {
            const queue = readCupidRenderAckQueue();
            const pendingLogIds = new Set(readCupidChatLogQueue().map(entry => entry.clientMsgId));
            const payload = findCupidReadyLogEntry(queue.filter(item => !pendingLogIds.has(item.clientMsgId)
                && !visited.has(getCupidRenderAckQueueId(item))));
            if (!payload) break;
            const queueId = getCupidRenderAckQueueId(payload);
            visited.add(queueId);
            try {
                await postCupidChatRenderAckPayload(payload);
                const latestQueue = readCupidRenderAckQueue();
                writeCupidRenderAckQueue(latestQueue.filter(item => getCupidRenderAckQueueId(item) !== queueId));
                sent += 1;
            } catch (error) {
                handleCupidLogQueueFailure(error, { ...payload, role: 'assistant' }, {
                    kind: 'chat_render_ack',
                    readQueue: readCupidRenderAckQueue,
                    writeQueue: writeCupidRenderAckQueue,
                    getId: getCupidRenderAckQueueId
                });
            }
        }
        return sent;
    })().then(value => {
        cupidRenderAckFlushPromise = null;
        return value;
    }, err => {
        cupidRenderAckFlushPromise = null;
        throw err;
    });
    return cupidRenderAckFlushPromise;
}

async function postCupidChatRenderAck(entry, receipt = {}) {
    if (!((entry === null || entry === void 0 ? void 0 : entry.clientMsgId)) || entry.role !== 'assistant') return false;
    const payload = makeCupidChatRenderAckPayload(entry, receipt);
    if (enqueueCupidRenderAck(payload)) {
        await flushCupidChatRenderAckQueue();
        return true;
    }
    try {
        await postCupidChatRenderAckPayload(payload);
        return true;
    } catch (error) {
        console.warn('[ChatLog] cupid render acknowledgement could not be persisted:', ((error === null || error === void 0 ? void 0 : error.message)) || error);
        reportCupidLogFailure(error, { ...entry, attempts: 1 }, isCupidLogTransientError(error)
            ? 'chat_render_ack_queue_dropped'
            : 'chat_render_ack_send_failed', { stage: 'direct' });
        return false;
    }
}

// 페이지를 떠날 때만 keepalive로 남은 대화 로그와 표시 영수증을 보냅니다. 한도를 넘는 항목은
// 큐에 그대로 두고 다음 방문 때 일반 요청으로 보냅니다. 응답을 받은 항목만 큐에서 뺍니다.
function sendCupidPendingLogsOnPageHide() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 0;
    if (!getCupidKeepaliveBudget()) return 0;
    let started = 0;
    const sendItem = (item, post, readQueue, writeQueue, getId) => {
        const id = getId(item);
        const snapshot = JSON.stringify(item);
        post(item, { keepalive: true, keepaliveOnly: true })
            .then(() => writeQueue(readQueue().filter(queued => getId(queued) !== id || JSON.stringify(queued) !== snapshot)))
            .catch(() => { /* 큐에 남겨 다음 방문 때 보냅니다. */ });
        started += 1;
    };
    for (const entry of readCupidChatLogQueue().slice(0, 12)) {
        sendItem(entry, postCupidChatLogEntry, readCupidChatLogQueue, writeCupidChatLogQueue, item => { return (
(item === null || item === void 0 ? void 0 : item.clientMsgId)
); });
    }
    for (const payload of readCupidRenderAckQueue().slice(0, 12)) {
        sendItem(payload, postCupidChatRenderAckPayload, readCupidRenderAckQueue, writeCupidRenderAckQueue, getCupidRenderAckQueueId);
    }
    return started;
}

// Queue before rendering or awaiting AI. The server archive uses these same IDs.
function recordCupidVisibleChat({ charId, role, content, sessionId = '', turnId = '',
    speakerId = null, participants = [], conversationDay = null, playerName = '',
    clientMsgId = '', responseMetadata = null, logSource = 'client-reply', expression = '',
    expressionVariant = '', avatarAsset = '' } = {}) { var __oc24, __oc25;
    if (!charId || !String(content || '').trim()) return null;
    const group = charId === 'group';
    const entry = makeCupidChatLogEntry({
        userId: getCupidDeviceId(), charId, role, content, sessionId,
        context: group ? 'group' : '1:1', speakerId,
        playerName: playerName || (((__oc25 = (__oc24 = window.gameEngine) === null || __oc24 === void 0 ? void 0 : __oc24.stateManager) === null || __oc25 === void 0 ? void 0 : __oc25.playerName)) || '',
        language: getCupidLanguage(), appId: getCupidAppId(),
        conversationDay: resolveCupidConversationDay(conversationDay, sessionId),
        groupParticipants: participants.map(item => { return (
String(((item === null || item === void 0 ? void 0 : item.id)) || item)
); }),
        ...getCupidResponseLogMetadata(responseMetadata || { turnId }, getCupidLanguage()),
        logSource, expression, expressionVariant, avatarAsset, clientMsgId: clientMsgId || (turnId
            ? `cupid-api:${turnId}:${role}${role === 'assistant' ? ':' + (speakerId || charId) : ''}` : '')
    });
    if (logSource === 'stream-preview' && enqueueCupidChatLog(entry)) scheduleCupidLogRetry(1);
    else void persistCupidChatLogEntries([entry]).catch(error =>
        reportCupidLogFailure(error, entry, 'chat_log_client_exception'));
    return entry;
}
window.recordCupidVisibleChat = recordCupidVisibleChat;

// Snapshot the selected logical portrait, never an expiring media URL or a blob URL.
function getCupidChatAvatarAsset(img) { var __oc26, __oc27, __oc28, __oc29, __oc30;
    let raw = (((__oc26 = img === null || img === void 0 ? void 0 : img.dataset) === null || __oc26 === void 0 ? void 0 : __oc26.cupidAvatarAsset)) || (((__oc27 = img === null || img === void 0 ? void 0 : img.dataset) === null || __oc27 === void 0 ? void 0 : __oc27.rawSrc)) || (((__oc28 = img === null || img === void 0 ? void 0 : img.getAttribute) === null || __oc28 === void 0 ? void 0 : __oc28.call(img, 'src'))) || '';
    if (raw.includes('/api/media?')) {
        try { raw = new URL(raw, 'https://cupid.archerlab.dev').searchParams.get('asset') || ''; } catch (_) { return ''; }
    }
    const logical = (((__oc30 = (__oc29 = window.CupidMedia) === null || __oc29 === void 0 ? void 0 : __oc29.toLogicalAssetId) === null || __oc30 === void 0 ? void 0 : __oc30.call(__oc29, raw)))
        || canonicalCharacterPathToLogicalId(raw)
        || String(raw).split('?')[0].replace(/^assets\/images\//, '').replace(/\.(png|webp)$/, '');
    return /^characters\/[a-z0-9_-]+$/.test(logical) ? `assets/images/${logical}.webp` : '';
}
window.getCupidChatAvatarAsset = getCupidChatAvatarAsset;

// Normalize a picked sprite path the same way as an <img> snapshot.
function getCupidChatAvatarAssetFromPath(rawPath) {
    return getCupidChatAvatarAsset({ dataset: { cupidAvatarAsset: String(rawPath || '') } });
}
window.getCupidChatAvatarAssetFromPath = getCupidChatAvatarAssetFromPath;
window.isCupidAvatarAssetOwnedBy = isCupidAvatarAssetOwnedBy;
window.pickCupidSpeakerAvatarAsset = pickCupidSpeakerAvatarAsset;
window.getCupidPortraitLogFields = getCupidPortraitLogFields;

window.getCupidExpressionVariantId = getCupidExpressionVariantId;
window.normalizeCupidExpressionVariant = normalizeCupidExpressionVariant;

// user/assistant 메시지 한 페어를 D1에 저장. 전송 실패 시 오프라인 큐에서 복구한다.
async function saveCupidChatLog({
    charId,
    userContent,
    assistantContent,
    sessionId = '',
    context = '1:1',
    playerName: _pn,
    assistantRenderReceipt = null,
    conversationDay = getCurrentCupidConversationDay(),
    affinityChange = null,
    affinityCurrent = null,
    responseMetadata = null,
    turnId = '',
    expression = '',
    expressionVariant = '',
    avatarAsset = ''
}) { var __oc31, __oc32, __oc33, __oc34, __oc35, __oc36, __oc37, __oc38;
    responseMetadata = { ...(responseMetadata || {}), turnId: ((responseMetadata === null || responseMetadata === void 0 ? void 0 : responseMetadata.turnId)) || turnId };
    if (!charId) {
        reportCupidLogFailure(new Error('chat log skipped: missing charId'), { sessionId, context, content: userContent }, 'chat_log_skipped', {
            reason: 'missing_char_id'
        });
        return;
    }
    const shared = {
        userId: getCupidDeviceId(),
        charId,
        sessionId,
        context,
        playerName: _pn || (((__oc32 = (__oc31 = window.gameEngine) === null || __oc31 === void 0 ? void 0 : __oc31.stateManager) === null || __oc32 === void 0 ? void 0 : __oc32.playerName)) || '',
        language: getCupidLanguage(),
        appId: getCupidAppId(),
        conversationDay: resolveCupidConversationDay(conversationDay, sessionId),
        ...getCupidResponseLogMetadata(responseMetadata, getCupidLanguage()),
        logSource: 'realtime'
    };
    const entries = [];
    if (userContent) entries.push(makeCupidChatLogEntry({ ...shared, role: 'user', content: userContent, clientMsgId: (((__oc33 = responseMetadata === null || responseMetadata === void 0 ? void 0 : responseMetadata.logIds) === null || __oc33 === void 0 ? void 0 : __oc33.user)) || (((responseMetadata === null || responseMetadata === void 0 ? void 0 : responseMetadata.turnId)) ? `cupid-api:${responseMetadata.turnId}:user` : '') }));
    const assistantLogContent = (((__oc36 = (__oc35 = (__oc34 = window.CupidFreeTalkCore) === null || __oc34 === void 0 ? void 0 : __oc34.resolveCupidAssistantLogContent) === null || __oc35 === void 0 ? void 0 : __oc35.call(__oc34, assistantContent, assistantRenderReceipt)) !== null && __oc36 !== void 0 ? __oc36 : String(assistantContent || '')));
    let assistantEntry = null;
    if (assistantLogContent) {
        assistantEntry = makeCupidChatLogEntry({
            ...shared,
            role: 'assistant',
            content: assistantLogContent,
            clientMsgId: (((__oc37 = responseMetadata === null || responseMetadata === void 0 ? void 0 : responseMetadata.logIds) === null || __oc37 === void 0 ? void 0 : __oc37.assistant)) || (((responseMetadata === null || responseMetadata === void 0 ? void 0 : responseMetadata.turnId)) ? `cupid-api:${responseMetadata.turnId}:assistant:${charId}` : ''),
            affinityChange,
            affinityCurrent,
            expression,
            expressionVariant,
            avatarAsset,
            affinityCorrectionIds: (((__oc38 = window.CupidAffinityCorrections) === null || __oc38 === void 0 ? void 0 : __oc38.ids(charId))) || []
        });
        entries.push(assistantEntry);
    } else {
        reportCupidLogFailure(new Error('chat log skipped: empty assistant content'), { ...shared, role: 'assistant' }, 'chat_log_skipped', {
            reason: 'empty_assistant_content',
            receiptStatus: ((assistantRenderReceipt === null || assistantRenderReceipt === void 0 ? void 0 : assistantRenderReceipt.status)) || ''
        });
    }

    const renderAckQueued = Boolean(assistantEntry && assistantRenderReceipt)
        && enqueueCupidRenderAck(makeCupidChatRenderAckPayload(assistantEntry, assistantRenderReceipt));
    await persistCupidChatLogEntries(entries, { source: 'saveCupidChatLog' });
    if (assistantEntry && assistantRenderReceipt) {
        if (renderAckQueued) await flushCupidChatRenderAckQueue();
        else await postCupidChatRenderAck(assistantEntry, assistantRenderReceipt);
    }
}

// 2인 대면 프리토킹을 Harem 백업 뷰어의 canonical group 형식으로 저장한다.
// user는 한 번, assistant는 실제 화자별로 분리해 같은 sessionId에 순서대로 기록한다.
async function saveCupidGroupChatLog({
    userContent,
    assistantMessages = [],
    participants = [],
    sessionId = '',
    turnId = '',
    playerName: _pn = '',
    conversationDay = getCurrentCupidConversationDay(),
    responseMetadata = null
}) { var __oc39, __oc40, __oc41, __oc42, __oc43, __oc44, __oc45, __oc46, __oc47;
    const participantIds = participants.map(item => { return (
String(((item === null || item === void 0 ? void 0 : item.id)) || item || '')
); }).filter(Boolean);
    if (participantIds.length < 2) {
        reportCupidLogFailure(new Error('group chat log skipped: fewer than two participants'), {
            charId: 'group',
            sessionId,
            context: 'group',
            content: userContent
        }, 'chat_log_skipped', { reason: 'missing_group_participants', participantCount: participantIds.length });
        return;
    }
    const groupJoinIndices = Object.fromEntries(participantIds.map((id, index) => [id, index]));
    const shared = {
        userId: getCupidDeviceId(),
        charId: 'group',
        sessionId,
        context: 'group',
        playerName: _pn || (((__oc40 = (__oc39 = window.gameEngine) === null || __oc39 === void 0 ? void 0 : __oc39.stateManager) === null || __oc40 === void 0 ? void 0 : __oc40.playerName)) || '',
        language: getCupidLanguage(),
        appId: getCupidAppId(),
        groupParticipants: participantIds,
        groupJoinIndices,
        groupPairId: `cupid:${participantIds.join(':')}`,
        conversationDay: resolveCupidConversationDay(conversationDay, sessionId),
        ...getCupidResponseLogMetadata(responseMetadata, getCupidLanguage()),
        logSource: 'realtime'
    };
    const entries = [];
    const renderAcks = [];
    if (userContent) {
        entries.push(makeCupidChatLogEntry({
            ...shared,
            role: 'user',
            content: userContent,
            speakerId: '__player__',
            clientMsgId: (((__oc41 = responseMetadata === null || responseMetadata === void 0 ? void 0 : responseMetadata.logIds) === null || __oc41 === void 0 ? void 0 : __oc41.user)) || (turnId ? `cupid-api:${turnId}:user` : '') || makeCupidGroupChatLogClientId({ turnId, role: 'user', content: userContent })
        }));
    }
    for (let messageIndex = 0; messageIndex < assistantMessages.length; messageIndex++) {
        const message = assistantMessages[messageIndex];
        const speakerId = String(((message === null || message === void 0 ? void 0 : message.speakerId)) || '');
        if (!participantIds.includes(speakerId)) continue;
        const assistantContent = (((__oc44 = (__oc43 = (__oc42 = window.CupidFreeTalkCore) === null || __oc42 === void 0 ? void 0 : __oc42.resolveCupidAssistantLogContent) === null || __oc43 === void 0 ? void 0 : __oc43.call(__oc42, message.content, message.renderReceipt)) !== null && __oc44 !== void 0 ? __oc44 : String(message.content || '')));
        if (!String(assistantContent || '').trim()) continue;
        const entry = makeCupidChatLogEntry({
            ...shared,
            role: 'assistant',
            content: assistantContent,
            speakerId,
            affinityChange: message.affinityChange,
            expression: message.expression || '',
            expressionVariant: message.expressionVariant || '',
            avatarAsset: message.avatarAsset || '',
            affinityCurrent: message.affinityCurrent,
            affinityCorrectionIds: (((__oc45 = window.CupidAffinityCorrections) === null || __oc45 === void 0 ? void 0 : __oc45.ids(speakerId))) || [],
            clientMsgId: (((__oc47 = (__oc46 = responseMetadata === null || responseMetadata === void 0 ? void 0 : responseMetadata.logIds) === null || __oc46 === void 0 ? void 0 : __oc46.assistants) === null || __oc47 === void 0 ? void 0 : __oc47[speakerId])) || (turnId ? `cupid-api:${turnId}:assistant:${speakerId}` : '') || makeCupidGroupChatLogClientId({
                turnId,
                role: 'assistant',
                speakerId,
                messageIndex,
                content: assistantContent
            })
        });
        entries.push(entry);
        if (message.renderReceipt) {
            renderAcks.push({
                entry,
                receipt: message.renderReceipt,
                queued: enqueueCupidRenderAck(makeCupidChatRenderAckPayload(entry, message.renderReceipt))
            });
        }
    }

    await persistCupidChatLogEntries(entries, {
        source: 'saveCupidGroupChatLog',
        errorType: 'group_chat_log_direct_rejected'
    });
    if (renderAcks.some(item => item.queued)) await flushCupidChatRenderAckQueue();
    for (const item of renderAcks.filter(item => !item.queued)) {
        await postCupidChatRenderAck(item.entry, item.receipt);
    }
}

// ============================================================================
// 대화 히스토리 이미지 최적화 (윈도우 가드)
// ============================================================================
// 현재 텍스트 모델이 이미지 파트를 받지 않으므로,
// 최근 이미지는 서버 Vision 분석용 참조로, 오래된 이미지는 텍스트 안내로 치환합니다.
// 실제 채팅 UI/저장 데이터의 이미지는 그대로 유지됩니다.
function limitCupidLogText(value, maxLength = 500) {
    if (value === undefined || value === null) return '';
    const text = String(value);
    return text.length > maxLength ? text.slice(0, maxLength) : text;
}

function hashCupidLogText(value) {
    const text = String(value || '');
    const sample = text.length > 8192 ? text.slice(0, 4096) + text.slice(-4096) : text;
    let hash = 2166136261;
    for (let i = 0; i < sample.length; i++) {
        hash ^= sample.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return `${(hash >>> 0).toString(36)}:${text.length}`;
}

function makeCupidLogSafe(value) {
    if (value === undefined || value === null) return value;
    if (typeof value !== 'object') return value;
    try {
        return JSON.parse(JSON.stringify(value));
    } catch (_) {
        return String(value);
    }
}

function logCupidError(error, options = {}) {
    try {
        const turnstileExtra = (error && typeof error === 'object') ? {
            ...(error.turnstileErrorCode !== undefined ? { turnstileErrorCode: String(error.turnstileErrorCode) } : {}),
            ...(Array.isArray(error.turnstileErrorCodes) ? { turnstileErrorCodes: error.turnstileErrorCodes.slice(0, 6).map(code => String(code)) } : {}),
            ...(error.turnstileWidgetLoaded !== undefined ? { turnstileWidgetLoaded: Boolean(error.turnstileWidgetLoaded) } : {}),
            ...(error.turnstileScriptLoaded !== undefined ? { turnstileScriptLoaded: Boolean(error.turnstileScriptLoaded) } : {}),
            ...(error.turnstileBotSuspected !== undefined ? { turnstileBotSuspected: Boolean(error.turnstileBotSuspected) } : {}),
            ...(error.turnstileStage !== undefined ? { turnstileStage: String(error.turnstileStage) } : {}),
            ...(error.turnstileAttempts !== undefined ? { turnstileAttempts: Number(error.turnstileAttempts) || 0 } : {}),
            ...(error.turnstileAppearance ? { turnstileAppearance: String(error.turnstileAppearance) } : {})
        } : {};
        const mergedExtra = Object.keys(turnstileExtra).length
            ? { ...turnstileExtra, ...(options.extra && typeof options.extra === 'object' ? options.extra : {}) }
            : (options.extra || null);
        const mergedOptions = mergedExtra ? { ...options, extra: mergedExtra } : options;
        if (typeof window !== 'undefined' && typeof window.__cupidReportCaughtError === 'function') {
            return window.__cupidReportCaughtError(error, mergedOptions);
        }
        const message = ((error === null || error === void 0 ? void 0 : error.message)) || String(error || 'Unknown Cupid error');
        const currentLocation = typeof location !== 'undefined' ? location : null;
        const payload = {
            appId: options.appId || getCupidAppId(),
            userId: options.userId || getCupidDeviceId(),
            message: limitCupidLogText(message, 500),
            stack: limitCupidLogText(((error === null || error === void 0 ? void 0 : error.stack)) || '', 4000),
            url: limitCupidLogText(((currentLocation === null || currentLocation === void 0 ? void 0 : currentLocation.href)) || '', 500),
            source: limitCupidLogText(options.source || 'cupid', 500),
            errorType: limitCupidLogText(options.errorType || 'runtime', 100),
            errorClass: limitCupidLogText(options.errorClass || ((error === null || error === void 0 ? void 0 : error.name)) || '', 50),
            sessionId: limitCupidLogText(options.sessionId || '', 64),
            context: makeCupidLogSafe({
                language: getCupidLanguage(),
                page: ((currentLocation === null || currentLocation === void 0 ? void 0 : currentLocation.pathname)) || '',
                ...(options.context || {})
            }),
            extra: makeCupidLogSafe(mergedExtra)
        };

        const body = JSON.stringify(payload);
        const endpoint = API_ENDPOINT + 'error-logs';
        // error-reporter.js가 없을 때만 쓰는 예비 경로입니다. keepalive·sendBeacon은 한도가 차면 거절되므로
        // 일반 요청으로 보냅니다. text/plain이면 사전 요청 없이 바로 전달됩니다.
        fetchCupidLogOnce(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body,
            credentials: 'omit',
            cache: 'no-store'
        }).then(result => {
            if (!result.ok) console.warn('[ErrorLog] cupid 저장 실패: HTTP', result.status);
        }).catch(err => { return (
console.warn('[ErrorLog] cupid 저장 실패:', ((err === null || err === void 0 ? void 0 : err.message)) || err)
); });
        return true;
    } catch (e) {
        console.warn('[ErrorLog] cupid logCupidError 오류:', e.message);
        return false;
    }
}

function reportCupidCaughtError(error, options = {}) {
    try {
        if (typeof logCupidError === 'function') {
            return logCupidError(error, options);
        }
        if (typeof window !== 'undefined' && typeof window.__cupidLogRuntimeError === 'function') {
            window.__cupidLogRuntimeError(
                options.errorType || ((error === null || error === void 0 ? void 0 : error.name)) || 'Error',
                ((error === null || error === void 0 ? void 0 : error.message)) || String(error || 'Unknown Cupid error'),
                ((error === null || error === void 0 ? void 0 : error.stack)) || '',
                options.source || 'cupid'
            );
            return true;
        }
    } catch (_) {}
    return false;
}

function optimizeImageHistory(messages, recentCount = 5) {
    const r2ImageRegex = /https?:\/\/[^\s]+\.(?:jpg|jpeg|png|gif|webp)(?:\?[^\s]*)?/i;
    const lang = window.GAME_LANG || document.documentElement.lang || 'ko';
    const placeholder = {
        ko: '[첨부 이미지: 현재 텍스트 모델은 이미지 픽셀을 직접 읽을 수 없습니다. 사용자의 텍스트와 대화 맥락만 보고 반응하세요.]',
        en: '[Image attachment: the current text model cannot inspect image pixels directly. Respond using only the user text and conversation context.]',
        es: '[Imagen adjunta: el modelo de texto actual no puede analizar directamente los píxeles de la imagen. Responde basándote únicamente en el texto del usuario y el contexto de la conversación.]',
        ja: '[画像添付：現在のテキストモデルは画像そのものを読み取れません。ユーザーの文章と会話の文脈だけをもとに返答してください。]',
        fr: '[Image jointe : le modèle texte actuel ne peut pas analyser directement l’image. Répondez uniquement à partir du texte de l’utilisateur et du contexte de la conversation.]',
        de: '[Bildanhang: Das aktuelle Textmodell kann den Bildinhalt nicht direkt auswerten. Antworte ausschließlich anhand des Benutzertexts und des Gesprächskontexts.]',
        pt: '[Imagem anexada: o modelo de texto atual não consegue analisar diretamente o conteúdo da imagem. Responda apenas com base no texto do usuário e no contexto da conversa.]',
        zh: '[图片附件：当前的文本模型无法直接读取图片的像素。请只根据用户的文字和对话上下文来回应。]'
    ,
        'zh-tw': '[圖片附件：當前的文本模型無法直接讀取圖片的畫素。請只根據使用者的文字和對話上下文來回應。]'
    }[(/^zh-(?:tw|hk|mo|hant)\b/.test(String(lang || '').toLowerCase().replace(/_/g, '-')) ? 'zh-tw' : String(lang || '').toLowerCase().split('-')[0])]
        || '[Image attachment: the current text model cannot inspect image pixels directly. Respond using only the user text and conversation context.]';

    return messages.map((msg, idx) => {
        const isRecent = idx >= messages.length - recentCount;
        const content = msg && msg.content;
        if (!content || typeof content !== 'string') return msg;

        const hasBase64 = content.startsWith('data:image/') || content.includes('\n\ndata:image/');
        const hasR2 = r2ImageRegex.test(content);
        if (!hasBase64 && !hasR2) return msg;

        let textOnly = content;
        let imageRef = '';
        if (content.includes('\n\ndata:image/')) {
            imageRef = `data:image/${content.split('\n\ndata:image/')[1] || ''}`.trim();
            textOnly = content.split('\n\ndata:image/')[0].trim();
        } else if (content.startsWith('data:image/')) {
            imageRef = content;
            textOnly = '';
        } else {
            textOnly = content.replace(r2ImageRegex, (match) => {
                imageRef = match;
                return '';
            }).replace(/\n{3,}/g, '\n\n').trim();
        }
        const imageNotice = isRecent && imageRef
            ? `[Image attachment for server vision: ${imageRef}]`
            : placeholder;
        return { ...msg, content: textOnly ? `${textOnly}\n\n${imageNotice}` : imageNotice };
    });
}

// ============================================================================
// window 전역 노출
// ============================================================================
// const로 선언된 변수는 window의 속성이 되지 않으므로,
// 다른 모듈 파일에서 window.XXX 형태로도 접근할 수 있도록 명시적으로 할당합니다.

window.API_ENDPOINT = API_ENDPOINT;
window.AI_API_ENDPOINT = AI_API_ENDPOINT;
window.ASSET_VERSION = ASSET_VERSION;
window.buildCupidPromptEpoch = buildCupidPromptEpoch;
window.DEFAULT_MAX_FREE_TALK_TURNS = DEFAULT_MAX_FREE_TALK_TURNS;
window.SEND_ICON = SEND_ICON;
window.REGISTERED_CG_IDS = REGISTERED_CG_IDS;
window.CHAR_NAME_MAP = CHAR_NAME_MAP;
window.CUPID_IS_IOS = CUPID_IS_IOS;
window.getAssetUrl = getAssetUrl;
window.isCupidDesktopPointer = isCupidDesktopPointer;
window.getCupidKeyboardOffset = getCupidKeyboardOffset;
window.updateCupidKeyboardBaseline = updateCupidKeyboardBaseline;
window.getCupidDeviceId = getCupidDeviceId;
window.getCupidLanguage = getCupidLanguage;
window.getCupidAppId = getCupidAppId;
window.inferCupidConversationDay = inferCupidConversationDay;
window.resolveCupidConversationDay = resolveCupidConversationDay;
window.getCupidResponseLogMetadata = getCupidResponseLogMetadata;
window.prepareCupidPromptMemoryRecall = prepareCupidPromptMemoryRecall;
window.prepareCupidDurableFacts = prepareCupidDurableFacts;
window.saveCupidDurableFacts = saveCupidDurableFacts;
window.rotateCupidMainMemoryEpoch = rotateCupidMainMemoryEpoch;
window.uploadImageToR2 = uploadImageToR2;
window.optimizeImageHistory = optimizeImageHistory;
window.saveCupidChatLog = saveCupidChatLog;
window.saveCupidGroupChatLog = saveCupidGroupChatLog;
window.flushCupidChatLogQueue = flushCupidChatLogQueue;
window.flushCupidChatRenderAckQueue = flushCupidChatRenderAckQueue;
window.sendCupidLogRequest = sendCupidLogRequest;
window.isCupidLogTransientError = isCupidLogTransientError;
window.isCupidLogRetryableHttpStatus = isCupidLogRetryableHttpStatus;
window.CUPID_LOG_MAX_ATTEMPTS = CUPID_LOG_MAX_ATTEMPTS;
window.logCupidError = logCupidError;
window.reportCupidCaughtError = reportCupidCaughtError;
window.hashCupidLogText = hashCupidLogText;
window.migrateCupidChatHistoryToD1 = migrateCupidChatHistoryToD1;

// 페이지 로드 후 백그라운드로 마이그레이션 1회 실행 (idle 시간에)
function _cupidMigrateOnLoad() {
    window.removeEventListener('load', _cupidMigrateOnLoad);
    setTimeout(() => {
        Promise.resolve(flushCupidChatLogQueue())
            .then(() => flushCupidChatRenderAckQueue())
            .catch(error => reportCupidLogFailure(error, {}, 'chat_log_client_exception', { stage: 'load_flush' }));
    }, 1000);
    setTimeout(() => {
        try {
            Promise.resolve(migrateCupidChatHistoryToD1()).catch(() => {});
        } catch (_) {}
    }, 3000);
}
function _cupidFlushChatLogsOnOnline() {
    try {
        Promise.resolve(flushCupidChatLogQueue())
            .then(() => flushCupidChatRenderAckQueue())
            .catch(error => reportCupidLogFailure(error, {}, 'chat_log_client_exception', { stage: 'online_flush' }));
    } catch (error) {
        reportCupidLogFailure(error, {}, 'chat_log_client_exception', { stage: 'online_flush' });
    }
}
function _cupidSendChatLogsOnPageHide() {
    try {
        sendCupidPendingLogsOnPageHide();
    } catch (error) {
        reportCupidLogFailure(error, {}, 'chat_log_client_exception', { stage: 'pagehide' });
    }
}
if (typeof window !== 'undefined' && typeof (((__oc48 = window.location) === null || __oc48 === void 0 ? void 0 : __oc48.hostname)) === 'string' && !window.HaremLogIdentity) {
    (function (root) { var __oc58;
        const base = 'https://avatar.archerlab.dev';
        let session = null, pending = null, epoch = 0;
        const account = () => { var __oc49, __oc50; return (
String((((__oc50 = (__oc49 = root.archerlabAccount) === null || __oc49 === void 0 ? void 0 : __oc49.user) === null || __oc50 === void 0 ? void 0 : __oc50.id)) || '').trim().replace(/^al:/, '')
); };
        let accountId = account();
        const subject = () => { var __oc51; return (
(((__oc51 = root.CupidGalleryCredits) === null || __oc51 === void 0 ? void 0 : __oc51.captureSubject)) ? root.CupidGalleryCredits.captureSubject() : (account() ? 'al:' + account() : 'guest')
); };
        async function post(url, body) { var __oc52, __oc53;
            const fp = await (((__oc53 = (__oc52 = root.AiBrowserProof) === null || __oc52 === void 0 ? void 0 : __oc52.fingerprint) === null || __oc53 === void 0 ? void 0 : __oc53.call(__oc52)));
            const headers = { 'Content-Type': 'application/json' };
            if (fp && url.startsWith(base)) headers['X-Device-Fp'] = fp;
            const response = await fetch(url, { method: 'POST', credentials: 'include', cache: 'no-store', headers, body: JSON.stringify(body), signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(15000) : undefined });
            if (!response.ok) throw new Error('IDENTITY_UNAVAILABLE');
            return response.json();
        }
        async function credentials() { var __oc54;
            await (((__oc54 = root.archerlabAccount) === null || __oc54 === void 0 ? void 0 : __oc54.ready));
            const who = account(), version = epoch;
            if (((session === null || session === void 0 ? void 0 : session.account)) === who && session.expires_at > Date.now() + 60000) return session;
            if (pending) return pending;
            pending = (async () => { var __oc55, __oc56;
                let value;
                if (who) {
                    const status = await post('https://account.archerlab.dev/api/status', {});
                    if (!status.user || String(status.user.id) !== who) throw new Error('IDENTITY_CHANGED');
                    const start = await post(base + '/api/session/start', {});
                    const ticket = await post('https://account.archerlab.dev/api/sso', { csrf: status.csrf, request: start.request });
                    value = await post(base + '/api/session', { state: start.state, code: ticket.code });
                } else {
                    value = await post(base + '/api/session', { guest: true });
                }
                if (epoch !== version || account() !== who || !((value === null || value === void 0 ? void 0 : value.token)) || !((value === null || value === void 0 ? void 0 : value.user_id)) || (who && value.user_id !== 'al:' + who)) throw new Error('IDENTITY_CHANGED');
                session = { ...value, account: who };
                const fp = await (((__oc56 = (__oc55 = root.AiBrowserProof) === null || __oc55 === void 0 ? void 0 : __oc55.fingerprint) === null || __oc56 === void 0 ? void 0 : __oc56.call(__oc55)));
                const headers = { Authorization: 'Bearer ' + value.token };
                if (fp) headers['X-Device-Fp'] = fp;
                await fetch(base + '/api/credits', { headers, credentials: 'include', cache: 'no-store', signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(15000) : undefined }).catch(() => {});
                return session;
            })().then(
                value => { if (version === epoch) pending = null; return value; },
                err => { if (version === epoch) pending = null; throw err; }
            );
            return pending;
        }
        async function proofFor(expectedSubject = '') { var __oc57;
            if ((((__oc57 = root.CupidGalleryCredits) === null || __oc57 === void 0 ? void 0 : __oc57.proofFor))) return root.CupidGalleryCredits.proofFor(expectedSubject);
            const target = String(expectedSubject || subject());
            if (target !== subject()) return '';
            try {
                const auth = await credentials();
                if (target !== subject()) return '';
                if (target === 'guest' && !String(((auth === null || auth === void 0 ? void 0 : auth.user_id)) || '').startsWith('gu:')) return '';
                if (target.startsWith('al:') && ((auth === null || auth === void 0 ? void 0 : auth.user_id)) !== target) return '';
                return String(((auth === null || auth === void 0 ? void 0 : auth.token)) || '');
            } catch (_err) {
                return '';
            }
        }
        (((__oc58 = root.addEventListener) === null || __oc58 === void 0 ? void 0 : __oc58.call(root, 'archerlab:session', () => {
        const next = account();
        if (next === accountId)
            return;
        accountId = next;
        epoch++;
        session = null;
        pending = null;
    })));
        root.HaremLogIdentity = Object.freeze({ capture: subject, proofFor, resolveProofFor: proofFor, prepare: () => { void proofFor().catch(() => {}); } });
    })(window);
}
if (typeof window !== 'undefined') {
    window.addEventListener('online', _cupidFlushChatLogsOnOnline);
    window.addEventListener('pageshow', _cupidFlushChatLogsOnOnline);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') _cupidFlushChatLogsOnOnline();
    });
    window.addEventListener('pagehide', _cupidSendChatLogsOnPageHide);
    if (document.readyState === 'complete') {
        _cupidMigrateOnLoad();
    } else {
        window.addEventListener('load', _cupidMigrateOnLoad);
    }
}
