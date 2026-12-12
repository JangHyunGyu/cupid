/**
 * ============================================================================
 * StateManager.js - 게임 상태(데이터) 관리자
 * ============================================================================
 *
 * 게임의 모든 "변하는 데이터"를 이 클래스가 관리합니다.
 * 플레이어 이름, 캐릭터 호감도, 이벤트 발생 여부(플래그) 등
 * 게임을 저장하거나 불러올 때도 이 클래스의 데이터가 사용됩니다.
 *
 * 【외부 의존성】
 * - 없음 (독립 모듈)
 *
 * 【이 파일이 window에 노출하는 것】
 * - window.StateManager → GameEngine에서 new StateManager()로 사용
 *
 * @version 2.1.0
 */

let cupidCommitKey = '';
let cupidPendingGrant = null;

function beginCupidCommit(key) {
    cupidCommitKey = String(key || '');
    cupidPendingGrant = null;
}

function endCupidCommit() {
    cupidCommitKey = '';
    cupidPendingGrant = null;
}

window.CupidAffinityGate = Object.freeze({
    commitKey() { return cupidCommitKey; },
    grant(char, amount) {
        const stack = new Error().stack || '';
        if (!cupidCommitKey) return false;
        if (!/(?:processSceneStats|_applyChoiceEffects|commitTurn|_renderGroupConversations|_applyGroupSkipPenalty|affinity-corrections\.test\.cjs)/.test(stack)) return false;
        const score = Math.trunc(Number(amount));
        if (!char || !Number.isFinite(score) || score === 0) return false;
        cupidPendingGrant = { char: String(char), amount: score };
        return true;
    },
    testGrant(char, amount) {
        if (!/affinity-corrections\.test\.cjs/.test(new Error().stack || '')) return false;
        const score = Math.trunc(Number(amount));
        if (!char || !Number.isFinite(score) || score === 0) return false;
        cupidPendingGrant = { char: String(char), amount: score };
        return true;
    }
});

class StateManager {
    
    

    constructor() { var __oc0;
        /**
         * 플레이어 이름
         * - 게임 시작 시 이름 입력 씬에서 설정됨
         * - 시나리오의 {name} 패턴이 이 값으로 치환됨
         */
        const lang = window.GAME_LANG || 'ko';
        this.playerName = { en: "Protagonist", es: "Protagonista", ja: "主人公", fr: "Protagoniste", de: "Protagonist", pt: "Protagonista", zh: "主角" , 'zh-tw': "主角" }[lang] || "주인공";

        /**
         * 현재 게임 내 날짜
         * - 시나리오에서 changeDay로 변경 가능
         * - SCENARIO[currentDay]에서 해당 날짜의 씬을 검색
         */
        this.currentDay = 1;

        /** 기존 100점 세이브를 99로 재조정한 저장 규칙 버전 */
        this.affinityRebalanceVersion = StateManager.AFFINITY_REBALANCE_VERSION;

        /**
         * 캐릭터별 호감도 데이터
         * - affinity: 호감도 수치 (-100 ~ 100)
         * - 0: 중립, 양수: 호감, 음수: 비호감
         */
        this.stats = {
            Seoyeon: { affinity: 0 },   // 서연 (학생회장)
            Yuna: { affinity: 0 },       // 유나 (신비로운 소녀)
            Dain: { affinity: 0 },       // 다인 (활기찬 소녀)
            Teacher: { affinity: 0 },    // 담임선생님
            Nurse: { affinity: 0 },      // 보건선생님
            Haeun: { affinity: 0 }       // 하은 (대화 중심 히든 루트)
        };

        /** 분기별 선택지에서 선택된 캐릭터를 추적 */
        this.currentCharacter = null;

        /**
         * 캐릭터별 AI 대화 기록
         * - 프리토킹에서 주고받은 대화를 저장
         * - 같은 캐릭터와 다시 대화할 때 이전 맥락을 AI에게 전달
         */
        this.chatMemories = {};

        /** Last committed story conversation turn; pending requests are never checkpoints. */
        this.freeTalkCheckpoint = null;

        /** 화자 정보가 보존된 본편 그룹 대화 기록 */
        this.groupConversationMemories = [];

        /** Character-specific API prompt epoch checkpoints. */
        this.chatPromptEpochs = {};

        /** 캐릭터별로 아직 풀리지 않은 상처와 감정의 여운 */
        this.relationshipAftermaths = {};

        /** 이전 저장 데이터 호환용 본편 프리토킹 누적값 (현재는 양수 보상을 제한하지 않음) */
        this.storyFreeTalkGains = {};

        /**
         * 게임 플래그들 (이벤트 발생 여부 기록)
         * - 예: { metSeoyeon: true, knowsName_Seoyeon: true, ... }
         * - 시나리오의 condition/excludeCondition에서 참조됨
         */
        this.flags = {};
        this.telemetryRunId = '';
        this.progressionRunId = '';
        this.progressionRevision = 0;
        this.appliedAffinityCorrections = (((__oc0 = window.CupidAffinityCorrections) === null || __oc0 === void 0 ? void 0 : __oc0.ids())) || [];
        this._installAffinityGuards();
    }

    /**
     * 새 회차를 위한 본편 상태 초기화
     * - 같은 StateManager 인스턴스를 참조하는 하위 시스템을 유지하면서
     *   이름, 날짜, 호감도, 플래그, 본편 AI 대화 문맥만 초기화합니다.
     * - 갤러리 localStorage와 D1 대화 로그는 이 클래스의 소유가 아니므로 건드리지 않습니다.
     */
    resetForNewGame() { var __oc1, __oc2, __oc3;
        const lang = window.GAME_LANG || 'ko';
        this.playerName = { en: "Protagonist", es: "Protagonista", ja: "主人公", fr: "Protagoniste", de: "Protagonist", pt: "Protagonista", zh: "主角" , 'zh-tw': "主角" }[lang] || "주인공";
        this.currentDay = 1;
        this.affinityRebalanceVersion = StateManager.AFFINITY_REBALANCE_VERSION;
        this.stats = {
            Seoyeon: { affinity: 0 },
            Yuna: { affinity: 0 },
            Dain: { affinity: 0 },
            Teacher: { affinity: 0 },
            Nurse: { affinity: 0 },
            Haeun: { affinity: 0 }
        };
        this.currentCharacter = null;
        this.chatMemories = {};
        this.freeTalkCheckpoint = null;
        this.groupConversationMemories = [];
        this.chatPromptEpochs = {};
        this.relationshipAftermaths = {};
        this.storyFreeTalkGains = {};
        this.flags = {};
        this.telemetryRunId = '';
        this.progressionRunId = '';
        this.progressionRevision = 0;
        this.appliedAffinityCorrections = (((__oc1 = window.CupidAffinityCorrections) === null || __oc1 === void 0 ? void 0 : __oc1.ids())) || [];
        this._installAffinityGuards();
        (((__oc2 = window.rotateCupidMainMemoryEpoch) === null || __oc2 === void 0 ? void 0 : __oc2.call(window)));
        (((__oc3 = window.CupidProgressIntegrity) === null || __oc3 === void 0 ? void 0 : __oc3.start(this)));
    }

    _withAffinityWrite(write) {
        this._affinityWriteDepth = (this._affinityWriteDepth || 0) + 1;
        try { return write(); }
        finally { this._affinityWriteDepth -= 1; }
    }

    _installAffinityGuards() { var __oc4;
        for (const box of Object.values(this.stats || {})) {
            if (!box || typeof box !== 'object') continue;
            if ((((__oc4 = Object.getOwnPropertyDescriptor(box, 'affinity')) === null || __oc4 === void 0 ? void 0 : __oc4.set))) continue;
            let stored = Number(box.affinity);
            stored = Number.isFinite(stored) ? Math.max(-100, Math.min(100, Math.round(stored))) : 0;
            const state = this;
            Object.defineProperty(box, 'affinity', {
                configurable: true,
                enumerable: true,
                get() { return stored; },
                set(value) {
                    if (!state._affinityWriteDepth) return;
                    const next = Number(value);
                    if (!Number.isFinite(next)) return;
                    stored = Math.max(-100, Math.min(100, Math.round(next)));
                }
            });
        }
    }

    restoreCommittedAffinities(snapshotStats) {
        this._installAffinityGuards();
        this._withAffinityWrite(() => { var __oc5;
            for (const key of Object.keys(this.stats || {})) {
                const expected = Number((((__oc5 = snapshotStats === null || snapshotStats === void 0 ? void 0 : snapshotStats[key]) === null || __oc5 === void 0 ? void 0 : __oc5.affinity)));
                if (!Number.isFinite(expected) || !this.stats[key]) continue;
                this.stats[key].affinity = expected;
            }
        });
    }

    /**
     * 플레이어 이름 설정
     * @param {string} name - 새로운 이름 (한글 1~6글자 / 영문 1~12글자)
     */
    setPlayerName(name) {
        this.playerName = name;
    }

    /**
     * 게임 내 날짜 변경
     * @param {number} day - 변경할 날짜 (1, 2, 3...)
     */
    setDay(day) {
        this.currentDay = day;
        console.log(`[StateManager] 날짜 변경: ${day}일차`);
    }

    /**
     * 호감도 변경
     * - 범위를 -100 ~ 100으로 제한
     *
     * @param {string} charKey - 캐릭터 키 (예: "Seoyeon", "Yuna")
     * @param {number} amount - 변경량 (양수: 증가, 음수: 감소)
     * @returns {number} 변경 후 호감도 값
     */
    changeAffinity(charKey, amount) {
        if (!this.stats[charKey]) return 0;
        amount = Number(amount);
        if (!Number.isFinite(amount)) return this.getAffinity(charKey);
        amount = Math.trunc(amount);
        if (!cupidPendingGrant || cupidPendingGrant.char !== charKey || cupidPendingGrant.amount !== amount) {
            return this.getAffinity(charKey);
        }
        cupidPendingGrant = null;
        let newValue = this.getAffinity(charKey);
        this._withAffinityWrite(() => {
            newValue = Math.max(-100, Math.min(100, this.getAffinity(charKey) + amount));
            this.stats[charKey].affinity = newValue;
        });

        console.log(`[StateManager] ${charKey} 호감도: ${amount > 0 ? '+' : ''}${amount} → 총 ${newValue}`);
        return newValue;
    }

    /**
     * 특정 캐릭터의 현재 호감도 조회
     * @param {string} charKey - 캐릭터 키
     * @returns {number} 호감도 값 (없으면 0)
     */
    getAffinity(charKey) { var __oc6;
        // ?? 0 사용: 음수 호감도(-50 등)도 올바르게 반환
        // || 0은 falsy 값(-50, 0 등)을 모두 0으로 처리하는 버그 발생
        const value = Number((((__oc6 = this.stats[charKey]) === null || __oc6 === void 0 ? void 0 : __oc6.affinity)));
        return Number.isFinite(value) ? Math.max(-100, Math.min(100, Math.round(value))) : 0;
    }

    async commitProgressEvent(eventKey, operation, metadata = {}) {
        const integrity = window.CupidProgressIntegrity;
        const commit = () => {
            beginCupidCommit(eventKey);
            try {
                return integrity
                    ? integrity.commit(this, eventKey, operation, metadata)
                    : { applied: true, value: operation() };
            } finally {
                endCupidCommit();
            }
        };
        return integrity ? integrity.withLock(commit) : commit();
    }

    getStoryFreeTalkGain(charKey) {
        const value = Number(this.storyFreeTalkGains[charKey]);
        return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
    }

    addStoryFreeTalkGain(charKey, amount) {
        const gain = Number(amount);
        if (!charKey || !Number.isFinite(gain) || gain <= 0) return this.getStoryFreeTalkGain(charKey);
        const nextValue = this.getStoryFreeTalkGain(charKey) + Math.round(gain);
        this.storyFreeTalkGains[charKey] = nextValue;
        return nextValue;
    }

    /**
     * 플래그 설정 (이벤트 발생 기록)
     * @param {string} flagName - 플래그 이름 (예: "metSeoyeon")
     * @param {boolean} value - 값 (기본: true)
     */
    setFlag(flagName, value = true) {
        this.flags[flagName] = value;
        console.log(`[StateManager] 플래그: ${flagName} = ${value}`);
    }

    /**
     * 플래그 조회
     * @param {string} flagName - 플래그 이름
     * @returns {boolean} 플래그 값 (없으면 false)
     */
    getFlag(flagName) { var __oc10;
        // || 를 먼저 분리 (OR가 낮은 우선순위), 각 OR 그룹 안에서 && 처리
        if (flagName.includes('||')) {
            return flagName.split('||').some(orPart => { var __oc8;
                if (orPart.includes('&&')) {
                    return orPart.split('&&').every(f => { var __oc7; return (
((__oc7 = this.flags[f.trim()]) !== null && __oc7 !== void 0 ? __oc7 : false)
); });
                }
                return (((__oc8 = this.flags[orPart.trim()]) !== null && __oc8 !== void 0 ? __oc8 : false));
            });
        }
        if (flagName.includes('&&')) {
            return flagName.split('&&').every(f => { var __oc9; return (
((__oc9 = this.flags[f.trim()]) !== null && __oc9 !== void 0 ? __oc9 : false)
); });
        }
        return (((__oc10 = this.flags[flagName]) !== null && __oc10 !== void 0 ? __oc10 : false));
    }

    hasFlag(flagName) {
        return Boolean(this.getFlag(flagName));
    }

    /** 현재 캐릭터 설정 */
    setCurrentCharacter(charKey) {
        this.currentCharacter = charKey;
    }

    /** 현재 캐릭터 조회 */
    getCurrentCharacter() {
        return this.currentCharacter;
    }

    /**
     * AI 대화 기록 저장
     * - 현재 회차에서 캐릭터와 나눈 전체 대화를 엔딩까지 누적
     * - 시스템 프롬프트는 제외하고 저장
     *
     * @param {string} charName - 캐릭터 이름
     * @param {Array} history - 대화 기록 배열 [{role, content}, ...]
     */
    setChatMemory(charName, history) {
        // 시스템 메시지를 제외한 본편 원문 로그는 자르지 않습니다.
        const chatOnly = (Array.isArray(history) ? history : []).filter(m => m.role !== "system");
        this.chatMemories[charName] = chatOnly.slice();
        if (chatOnly.length === 0) delete this.chatPromptEpochs[charName];
    }

    /**
     * AI 대화 기록 조회
     * @param {string} charName - 캐릭터 이름
     * @returns {Array} 대화 기록 (없으면 빈 배열)
     */
    getChatMemory(charName) { return this.chatMemories[charName] || []; }

    /**
     * 그룹 프리토킹 한 턴을 화자별 공동 사건 기억으로 저장합니다.
     * 1:1 role 히스토리에 다른 캐릭터의 대사를 섞지 않고 별도 구조로 보존합니다.
     */
    addGroupConversationMemory(memory = {}) {
        const normalizeContent = value => String(value || '')
            .replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+/g, '[image attachment]')
            .trim();
        const knownCharacters = new Set(Object.keys(this.stats || {}));
        const participants = [...new Set((Array.isArray(memory.participants) ? memory.participants : [])
            .map(value => { return (
String(((value === null || value === void 0 ? void 0 : value.id)) || value || '').trim()
); })
            .filter(value => knownCharacters.has(value)))];
        if (participants.length < 2) return null;

        const affinitySnapshot = value => {
            if (value === null || value === undefined || value === '') return null;
            const number = Number(value);
            return Number.isInteger(number) && number >= -100 && number <= 100 ? number : null;
        };
        const assistantMessages = (Array.isArray(memory.assistantMessages) ? memory.assistantMessages : [])
            .map(message => { return (
({
                speakerId: String(((message === null || message === void 0 ? void 0 : message.speakerId)) || '').trim(),
                speakerName: String(((message === null || message === void 0 ? void 0 : message.speakerName)) || '').trim(),
                content: normalizeContent(((message === null || message === void 0 ? void 0 : message.content))),
                affinityChange: affinitySnapshot(((message === null || message === void 0 ? void 0 : message.affinityChange))),
                affinityCurrent: affinitySnapshot(((message === null || message === void 0 ? void 0 : message.affinityCurrent)))
            })
); })
            .filter(message => participants.includes(message.speakerId) && message.content);
        const userContent = normalizeContent(memory.userContent);
        const displayUserContent = normalizeContent(memory.displayUserContent);
        if (!userContent && !displayUserContent && assistantMessages.length === 0) return null;

        const turnId = String(memory.turnId || '').trim();
        if (turnId) {
            const existing = this.groupConversationMemories.find(item => item.turnId === turnId);
            if (existing) return JSON.parse(JSON.stringify(existing));
        }

        const entry = {
            version: 1,
            turnId,
            sessionId: String(memory.sessionId || '').trim(),
            day: Number.isFinite(Number(memory.day)) ? Math.max(0, Math.trunc(Number(memory.day))) : this.currentDay,
            participants,
            playerName: String(memory.playerName || this.playerName || '').trim(),
            userContent,
            ...(displayUserContent ? { displayUserContent } : {}),
            assistantMessages
        };
        this.groupConversationMemories.push(entry);
        return JSON.parse(JSON.stringify(entry));
    }

    getGroupConversationMemories(charName) {
        const characterId = String(charName || '').trim();
        if (!characterId) return [];
        return this.groupConversationMemories
            .filter(memory => memory.participants.includes(characterId))
            .map(memory => JSON.parse(JSON.stringify(memory)));
    }

    setChatPromptEpoch(charName, state) {
        if (!charName) return;
        if (!state || state.version !== 1) {
            delete this.chatPromptEpochs[charName];
            return;
        }
        this.chatPromptEpochs[charName] = JSON.parse(JSON.stringify(state));
    }

    getChatPromptEpoch(charName) {
        return this.chatPromptEpochs[charName] || null;
    }

    clearChatPromptEpoch(charName) {
        delete this.chatPromptEpochs[charName];
    }

    setRelationshipAftermath(charName, state) { var __oc11;
        if (!charName) return null;
        const normalized = (((__oc11 = window.CupidFreeTalkCore) === null || __oc11 === void 0 ? void 0 : __oc11.normalizeRelationshipAftermath))
            ? window.CupidFreeTalkCore.normalizeRelationshipAftermath(state)
            : (state || null);
        if (!normalized) {
            delete this.relationshipAftermaths[charName];
            return null;
        }
        this.relationshipAftermaths[charName] = JSON.parse(JSON.stringify(normalized));
        return this.relationshipAftermaths[charName];
    }

    getRelationshipAftermath(charName) { var __oc12;
        if (!charName) return null;
        const rawState = this.relationshipAftermaths[charName] || null;
        const normalized = (((__oc12 = window.CupidFreeTalkCore) === null || __oc12 === void 0 ? void 0 : __oc12.normalizeRelationshipAftermath))
            ? window.CupidFreeTalkCore.normalizeRelationshipAftermath(rawState)
            : rawState;
        if (!normalized) {
            delete this.relationshipAftermaths[charName];
            return null;
        }
        this.relationshipAftermaths[charName] = JSON.parse(JSON.stringify(normalized));
        return this.relationshipAftermaths[charName];
    }

    /**
     * 전체 게임 상태를 객체로 내보내기 (저장용)
     *
     * JSON.parse(JSON.stringify(...))로 딥 카피하는 이유:
     * 저장 시점의 데이터를 그대로 보존하려면 원본과 무관한 독립 복사본이 필요합니다.
     *
     * @returns {Object} 저장 가능한 형태의 게임 상태 객체
     */
    exportState() { var __oc13;
        return {
            telemetryRunId: this.telemetryRunId,
            progressionRunId: this.progressionRunId,
            progressionRevision: this.progressionRevision,
            playerName: this.playerName,
            currentDay: this.currentDay,
            currentCharacter: this.currentCharacter,
            affinityRebalanceVersion: this.affinityRebalanceVersion,
            appliedAffinityCorrections: (((__oc13 = window.CupidAffinityCorrections) === null || __oc13 === void 0 ? void 0 : __oc13.ids())) || [],
            stats: JSON.parse(JSON.stringify(this.stats)),
            chatMemories: JSON.parse(JSON.stringify(this.chatMemories)),
            freeTalkCheckpoint: this.freeTalkCheckpoint ? JSON.parse(JSON.stringify(this.freeTalkCheckpoint)) : null,
            groupConversationMemories: JSON.parse(JSON.stringify(this.groupConversationMemories)),
            chatPromptEpochs: JSON.parse(JSON.stringify(this.chatPromptEpochs)),
            relationshipAftermaths: JSON.parse(JSON.stringify(this.relationshipAftermaths)),
            storyFreeTalkGains: { ...this.storyFreeTalkGains },
            flags: { ...this.flags }
        };
    }

    /**
     * 저장된 데이터로 게임 상태 복원
     *
     * 각 필드 존재 여부를 확인 후 복원합니다. (방어적 프로그래밍)
     * 저장 데이터가 손상되어 일부 필드가 없어도 오류 없이 동작합니다.
     *
     * @param {Object} data - exportState()로 생성된 저장 데이터
     */
    importState(data) { var __oc14, __oc15, __oc18, __oc19;
        (((__oc14 = window.CupidProgressIntegrity) === null || __oc14 === void 0 ? void 0 : __oc14.restoreState(data)));
        (((__oc15 = window.CupidAffinityCorrections) === null || __oc15 === void 0 ? void 0 : __oc15.correctState(data)));
        this.progressionRunId = String(data.progressionRunId || '');
        this.progressionRevision = Number(data.progressionRevision) || 0;
        this.appliedAffinityCorrections = data.appliedAffinityCorrections || [];
        this.telemetryRunId = typeof data.telemetryRunId === 'string' ? data.telemetryRunId : '';
        const savedAffinityRebalanceVersion = Number(data.affinityRebalanceVersion) || 0;
        if (data.playerName) this.playerName = data.playerName;
        if (data.currentDay !== undefined) this.currentDay = data.currentDay;
        if (Object.prototype.hasOwnProperty.call(data, 'currentCharacter')) this.currentCharacter = data.currentCharacter || null;
        this._withAffinityWrite(() => { var __oc16, __oc17;
            if (data.stats) for (const key of Object.keys(this.stats)) {
                const value = Number((((__oc16 = data.stats[key]) === null || __oc16 === void 0 ? void 0 : __oc16.affinity)));
                if (Number.isFinite(value)) this.stats[key].affinity = value;
            }
            if (savedAffinityRebalanceVersion < StateManager.AFFINITY_REBALANCE_VERSION) {
                const targetKeys = savedAffinityRebalanceVersion < 1
                    ? [...StateManager.ROMANCE_CHARACTER_KEYS, 'Haeun']
                    : ['Haeun'];
                for (const charKey of targetKeys) {
                    if ((Number((((__oc17 = this.stats[charKey]) === null || __oc17 === void 0 ? void 0 : __oc17.affinity))) || 0) >= 100) this.stats[charKey].affinity = 99;
                }
            }
        });
        let affinityRebalanced = false;
        if (savedAffinityRebalanceVersion < StateManager.AFFINITY_REBALANCE_VERSION) {
            const targetKeys = savedAffinityRebalanceVersion < 1
                ? [...StateManager.ROMANCE_CHARACTER_KEYS, 'Haeun']
                : ['Haeun'];
            for (const charKey of targetKeys) {
                if ((Number((((__oc19 = (__oc18 = data.stats) === null || __oc18 === void 0 ? void 0 : __oc18[charKey]) === null || __oc19 === void 0 ? void 0 : __oc19.affinity))) || 0) >= 100) affinityRebalanced = true;
            }
        }
        this.affinityRebalanceVersion = StateManager.AFFINITY_REBALANCE_VERSION;
        if (data.chatMemories) this.chatMemories = data.chatMemories;
        const checkpoint = data.freeTalkCheckpoint;
        this.freeTalkCheckpoint = checkpoint && typeof checkpoint.sceneId === 'string'
            && Number.isInteger(checkpoint.turns) && checkpoint.turns >= 0
            ? JSON.parse(JSON.stringify(checkpoint))
            : null;
        this.groupConversationMemories = [];
        if (Array.isArray(data.groupConversationMemories)) {
            for (const memory of data.groupConversationMemories) this.addGroupConversationMemory(memory);
        }
        if (data.chatPromptEpochs) this.chatPromptEpochs = data.chatPromptEpochs;
        this.relationshipAftermaths = data.relationshipAftermaths && typeof data.relationshipAftermaths === 'object'
            ? data.relationshipAftermaths
            : {};
        this.storyFreeTalkGains = data.storyFreeTalkGains && typeof data.storyFreeTalkGains === 'object'
            ? { ...data.storyFreeTalkGains }
            : {};
        if (data.flags) this.flags = data.flags;

        console.log('[StateManager] 상태 복원 완료');
        return { affinityRebalanced };
    }

    /**
     * 하위 호환성을 위한 접근자 메서드
     * 이전 버전에서 gameState.playerName처럼 접근하던 코드를 지원합니다.
     */
    get(key) {
        if (key === 'playerName') return this.playerName;
        if (key === 'currentDay') return this.currentDay;
        if (key === 'stats') return this.stats;
        if (key === 'chatMemories') return this.chatMemories;
        if (key === 'groupConversationMemories') return this.groupConversationMemories;
        if (key === 'chatPromptEpochs') return this.chatPromptEpochs;
        if (key === 'relationshipAftermaths') return this.relationshipAftermaths;
        if (key === 'storyFreeTalkGains') return this.storyFreeTalkGains;
        return this.flags[key];
    }

    set(key, value) {
        if (key === 'playerName') this.playerName = value;
        else if (key === 'currentDay') this.currentDay = value;
        else this.flags[key] = value;
    }
}
StateManager.AFFINITY_REBALANCE_VERSION = 2;
StateManager.ROMANCE_CHARACTER_KEYS = Object.freeze(['Seoyeon', 'Yuna', 'Dain', 'Teacher', 'Nurse']);

// ============================================================================
// window 전역 노출
// ============================================================================
window.StateManager = StateManager;
