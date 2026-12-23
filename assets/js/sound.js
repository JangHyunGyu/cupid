/**
 * Cupid Sound Manager (사운드 관리자)
 *
 * 오디오 노이즈 완전 제거 설계:
 *   1. fetch()로 오디오 파일 전체를 ArrayBuffer로 다운로드
 *   2. decodeAudioData()로 메모리에 디코딩
 *   3. AudioBufferSourceNode로 메모리에서 직접 재생
 *   → 네트워크 스트리밍 제로. 인터넷 속도와 무관하게 노이즈 없음.
 *
 * GainNode + linearRampToValueAtTime으로 볼륨 전환도 노이즈 없음.
 */
const SOUND_SCAPE_PRESETS = Object.freeze({"page_turn":0.32,"door":0.45,"notification":0.38,"volleyball":0.65,"heartbeat":1.1,"library":4,"gym":6,"rain":5});

class SoundManager {
    constructor() {
        this.audioContext = null;

        // 현재 재생 중인 BGM
        this.bgmSourceNode = null;   // AudioBufferSourceNode
        this.bgmGain = null;         // GainNode
        this.bgmBuffer = null;       // 현재 재생 중인 AudioBuffer
        this.ambientSource = null;
        this.ambientGain = null;
        this.ambientKind = '';

        // 디코딩된 오디오 버퍼 캐시 (같은 파일 재다운로드 방지)
        this._bufferCache = {};
        // 진행 중인 로딩 Promise 캐시 (중복 fetch 방지)
        this._loadingPromises = {};

        // 볼륨 설정 로드 (시크릿 모드 등 localStorage 차단 환경 대응)
        try {
            const savedSfx = window.CupidStorage.getItem('sfxVolume');
            const savedBgm = window.CupidStorage.getItem('bgmVolume');
            this.sfxVolume = savedSfx !== null ? parseFloat(savedSfx) : 0.5;
            this.bgmVolume = savedBgm !== null ? parseFloat(savedBgm) : 0.5;
            this.muted = window.CupidStorage.getItem('soundMuted') === 'true';
        } catch (e) {
            this.sfxVolume = 0.5;
            this.bgmVolume = 0.5;
            this.muted = false;
        }

        this.isInitialized = false;
        this.currentBgmPath = '';
        this._bgmLoop = true;

        // 페이드 설정 (초 단위)
        this.fadeInDuration = 2;
        this.fadeOutDuration = 2;

        // 사용자 상호작용으로 AudioContext 활성화 여부
        this._unlocked = false;
        this._audioUnavailable = false;
        // 잠금 해제 대기 중인 재생 요청
        this._pendingPlay = null;
        // 일시적인 네트워크 단절 뒤 현재 BGM을 자동 복구하기 위한 상태
        this._bgmRecoveryTimer = null;
        this._bgmRecoveryAttempts = 0;
        this._bgmRecoveryExhaustedPath = '';
        this._reportedBgmFailurePath = '';
        this._networkWasOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        this._networkRecoveryPending = false;
        this._availabilityListenersInstalled = false;
    }

    /**
     * AudioContext 생성/resume
     */
    _ensureAudioContext() { var __oc0, __oc1;
        if (this._audioUnavailable) return null;
        if (!this.audioContext) {
            const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
            if (typeof AudioContextCtor !== 'function') {
                this._audioUnavailable = true;
                console.warn("SoundManager: Web Audio API is unavailable in this browser context.");
                return null;
            }
            try {
                this.audioContext = new AudioContextCtor();
            } catch (e) {
                this._audioUnavailable = true;
                console.warn("SoundManager: AudioContext initialization failed.", e);
                return null;
            }
        }
        if (this.audioContext.state === 'suspended') {
            (((__oc1 = (__oc0 = this.audioContext).resume) === null || __oc1 === void 0 ? void 0 : __oc1.call(__oc0).catch(() => { })));
        }
        return this.audioContext;
    }

    /**
     * 초기화: 사용자 상호작용 감지하여 AudioContext 잠금 해제
     */
    init() {
        if (this.isInitialized) return;
        console.log("SoundManager: 시스템 초기화 중...");
        this.isInitialized = true;
        this._installAvailabilityRecovery();

        const unlock = () => { var __oc2;
            console.log("SoundManager: 사용자 상호작용 감지");
            const ctx = this._ensureAudioContext();
            if (!ctx) {
                window.removeEventListener('click', unlock);
                window.removeEventListener('touchstart', unlock);
                return;
            }

            if (ctx.state === 'running') {
                this._unlocked = true;
                this._startAmbience();
                window.removeEventListener('click', unlock);
                window.removeEventListener('touchstart', unlock);
                console.log("SoundManager: AudioContext 잠금 해제 완료");

                // 대기 중인 재생 요청 처리
                if (this._pendingPlay) {
                    const { path, loop } = this._pendingPlay;
                    this._pendingPlay = null;
                    this._startPlayback(path, loop);
                }
            }

            // suspended → running 전환 대기
            (((__oc2 = ctx.resume) === null || __oc2 === void 0 ? void 0 : __oc2.call(ctx).then(() => {
        if (!this._unlocked && ctx.state === 'running') {
            this._unlocked = true;
            this._startAmbience();
            window.removeEventListener('click', unlock);
            window.removeEventListener('touchstart', unlock);
            if (this._pendingPlay) {
                const { path, loop } = this._pendingPlay;
                this._pendingPlay = null;
                this._startPlayback(path, loop);
            }
        }
    })));
        };

        window.addEventListener('click', unlock);
        window.addEventListener('touchstart', unlock);
    }

    unlock() {
        return this._ensureAudioContext();
    }

    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    _installAvailabilityRecovery() {
        if (this._availabilityListenersInstalled) return;
        this._availabilityListenersInstalled = true;

        const resumeCurrentBgm = (resetAttempts = false) => {
            if (navigator.onLine === false || document.visibilityState === 'hidden') return;
            if (!this.currentBgmPath || this.bgmSourceNode) return;
            this._scheduleBgmRecovery(this.currentBgmPath, this._bgmLoop, {
                immediate: true,
                resetAttempts
            });
        };

        const handleOffline = () => {
            this._networkWasOffline = true;
            this._cancelBgmRecovery(false);
        };
        const handleOnline = () => {
            // Only a real offline -> online transition opens one new bounded
            // recovery budget. Duplicate online/visibility events cannot keep
            // resetting an exhausted retry loop.
            const recoveredFromOffline = this._networkWasOffline;
            this._networkWasOffline = false;
            this._networkRecoveryPending = this._networkRecoveryPending || recoveredFromOffline;
            if (document.visibilityState === 'hidden') return;
            const resetAttempts = this._networkRecoveryPending;
            this._networkRecoveryPending = false;
            resumeCurrentBgm(resetAttempts);
        };
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                this._cancelBgmRecovery(false);
                return;
            }
            // Returning to a visible tab resumes a paused timer without
            // replenishing attempts, unless an actual offline -> online signal
            // arrived while the tab was hidden.
            const resetAttempts = this._networkRecoveryPending;
            this._networkRecoveryPending = false;
            resumeCurrentBgm(resetAttempts);
        };

        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);
        document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    _isRetryableAudioError(error) {
        if (this._isAudioDecodeError(error)) return true;
        if (this._isTransientAudioTransportError(error)) return true;
        const message = String(((error === null || error === void 0 ? void 0 : error.message)) || error || '');
        const httpMatch = message.match(/^HTTP\s+(\d{3})$/i);
        if (!httpMatch) return false;
        const status = Number(httpMatch[1]);
        return status === 408 || status === 425 || status === 429 || status >= 500;
    }

    _isTransientAudioTransportError(error) {
        const name = String(((error === null || error === void 0 ? void 0 : error.name)) || '');
        const message = String(((error === null || error === void 0 ? void 0 : error.message)) || error || '');
        if (name === 'AbortError' || name === 'NetworkError') return true;
        return name === 'TypeError'
            && /load failed|failed to fetch|network request failed|fetch failed/i.test(message);
    }

    _isAudioDecodeError(error) {
        const name = String(((error === null || error === void 0 ? void 0 : error.name)) || '');
        const message = String(((error === null || error === void 0 ? void 0 : error.message)) || error || '');
        return name === 'EncodingError'
            || /unable to decode audio data|decode audio data|audio.*decod/i.test(message);
    }

    _cancelBgmRecovery(resetAttempts = true) {
        if (this._bgmRecoveryTimer !== null) {
            clearTimeout(this._bgmRecoveryTimer);
            this._bgmRecoveryTimer = null;
        }
        if (resetAttempts) this._bgmRecoveryAttempts = 0;
    }

    _resetBgmRecoveryEpisode() {
        this._cancelBgmRecovery();
        this._bgmRecoveryExhaustedPath = '';
        this._reportedBgmFailurePath = '';
        this._networkRecoveryPending = false;
    }

    _reportSoundLoadError(error, path, oncePerBgmEpisode = false) {
        if (oncePerBgmEpisode) {
            if (this._reportedBgmFailurePath === path) return;
            this._reportedBgmFailurePath = path;
        }
        const reportExtra = oncePerBgmEpisode
            ? {
                audioRecoveryExhausted: true,
                recoveryAttempts: this._bgmRecoveryAttempts
            }
            : {};
        if (typeof window.__cupidReportCaughtError === 'function') {
            window.__cupidReportCaughtError(error, {
                errorType: 'SoundLoadError',
                source: path || 'sound-manager',
                extra: reportExtra
            });
        } else if (typeof window.__cupidLogRuntimeError === 'function') {
            window.__cupidLogRuntimeError(
                'SoundLoadError',
                ((error === null || error === void 0 ? void 0 : error.message)),
                ((error === null || error === void 0 ? void 0 : error.stack)) || '',
                path || 'sound-manager',
                reportExtra
            );
        }
    }

    _scheduleBgmRecovery(path, loop, options = {}) {
        if (!path || this.currentBgmPath !== path || this.bgmSourceNode) return 'inactive';
        if (navigator.onLine === false || document.visibilityState === 'hidden') return 'paused';
        if (options.resetAttempts) {
            this._bgmRecoveryAttempts = 0;
            this._bgmRecoveryExhaustedPath = '';
        }
        if (this._bgmRecoveryTimer !== null) return 'scheduled';
        if (this._bgmRecoveryAttempts >= 3) {
            this._bgmRecoveryExhaustedPath = path;
            return 'exhausted';
        }

        const delays = [2000, 5000, 12000];
        const attempt = this._bgmRecoveryAttempts;
        const delay = options.immediate ? 0 : delays[attempt];
        this._bgmRecoveryTimer = setTimeout(() => {
            this._bgmRecoveryTimer = null;
            if (this.currentBgmPath !== path || this.bgmSourceNode) return;
            if (navigator.onLine === false || document.visibilityState === 'hidden') return;
            this._bgmRecoveryAttempts = attempt + 1;
            this.playBgm(path, loop, true).catch(error => {
                console.error("SoundManager: BGM 복구 실패 ->", path, error);
                this._bgmRecoveryExhaustedPath = path;
                this._reportSoundLoadError(error, path, true);
            });
        }, delay);
        return 'scheduled';
    }

    /**
     * Normalize scene audio cues before they reach fetch().
     * - "synth:*" stays a runtime soundscape even when a caller prefixed it
     *   with an asset folder (assets/audio/sfx/synth:page_turn).
     * - "none"/"null"/empty means "no file" and returns ''.
     */
    _normalizeCuePath(path) {
        const value = typeof path === 'string' ? path.trim() : '';
        if (!value) return '';
        const synth = value.match(/(?:^|\/)(synth:[a-z_]+)$/i);
        if (synth) return synth[1];
        const name = value.split(/[?#]/)[0].split('/').pop().toLowerCase();
        if (name === '' || name === 'none' || name === 'null' || name === 'undefined') return '';
        return value;
    }

    async _fetchAudioArrayBuffer(path, options = {}) {
        let lastError = null;
        const bypassCache = options.bypassCache === true;
        for (let attempt = 0; attempt < 3; attempt++) {
            const separator = path.includes('?') ? '&' : '?';
            const shouldRefresh = bypassCache || attempt > 0;
            const url = shouldRefresh
                ? `${path}${separator}audio-recovery=${Date.now()}-${attempt}`
                : path;
            try {
                if (attempt > 0) await this._sleep(350 * attempt);
                const response = await fetch(url, {
                    cache: shouldRefresh ? 'reload' : 'default'
                });
                if (!response.ok) {
                    let isSwOffline = false;
                    if (response.status === 503) {
                        const offlineHeader = response.headers && typeof response.headers.get === 'function'
                            ? response.headers.get('x-cupid-offline')
                            : '';
                        if (offlineHeader === '1') {
                            isSwOffline = true;
                        } else if (typeof response.text === 'function') {
                            try {
                                isSwOffline = (await response.text()).trim() === 'Offline';
                            } catch (_) { /* ignore */ }
                        }
                    }
                    if (isSwOffline) {
                        const offlineError = new Error('Offline (service worker)');
                        offlineError.name = 'NetworkError';
                        lastError = offlineError;
                    } else {
                        lastError = new Error(`HTTP ${response.status}`);
                    }
                    continue;
                }
                // fetch() resolves after headers arrive. Consume the full body
                // inside the retry loop so Safari stream interruptions are
                // retried instead of surfacing as a terminal "Load failed".
                const arrayBuffer = await response.arrayBuffer();
                if (!arrayBuffer.byteLength) throw new Error('Empty audio response');
                return arrayBuffer;
            } catch (error) {
                lastError = error;
            }
        }
        throw lastError || new Error('Audio load failed');
    }

    /**
     * 오디오 파일을 완전히 다운로드 + 디코딩하여 AudioBuffer로 변환.
     * 캐시하여 같은 파일은 재다운로드하지 않음.
     */
    async _loadBuffer(path, isBgm = false) {
        if (typeof path === 'string' && path.startsWith('synth:')) return this._createSoundscapeBuffer(path.slice(6));
        // 이미 캐시에 있으면 즉시 반환
        if (this._bufferCache[path]) {
            return this._bufferCache[path];
        }

        // 이미 로딩 중이면 기존 Promise 반환 (중복 fetch 방지)
        if (this._loadingPromises[path]) {
            return this._loadingPromises[path];
        }

        const ctx = this._ensureAudioContext();
        if (!ctx) return null;

        this._loadingPromises[path] = (async () => {
            try {
                console.log("SoundManager: 오디오 다운로드 시작 ->", path);
                let arrayBuffer = await this._fetchAudioArrayBuffer(path);
                console.log("SoundManager: 다운로드 완료, 디코딩 중 ->", path);

                let audioBuffer;
                try {
                    audioBuffer = await ctx.decodeAudioData(arrayBuffer);
                } catch (decodeError) {
                    if (!this._isAudioDecodeError(decodeError)) throw decodeError;
                    console.warn("SoundManager: 캐시 오디오 디코딩 실패, 원본을 다시 받습니다 ->", path);
                    arrayBuffer = await this._fetchAudioArrayBuffer(path, { bypassCache: true });
                    audioBuffer = await ctx.decodeAudioData(arrayBuffer);
                }
                console.log("SoundManager: 디코딩 완료 ->", path,
                    `(${audioBuffer.duration.toFixed(1)}초)`);

                // 캐시에 저장
                this._bufferCache[path] = audioBuffer;
                if (this.currentBgmPath === path) this._resetBgmRecoveryEpisode();
                return audioBuffer;
            } catch (e) {
                if (!isBgm && /^HTTP (404|410)$/.test(String(((e === null || e === void 0 ? void 0 : e.message)) || ''))) return null;
                if (this._isRetryableAudioError(e)) {
                    console.warn("SoundManager: 일시적인 오디오 네트워크 오류, 복구 대기 ->", path, ((e === null || e === void 0 ? void 0 : e.message)) || e);
                    if (isBgm && this.currentBgmPath === path) {
                        const recoveryStatus = this._scheduleBgmRecovery(path, this._bgmLoop);
                        if (recoveryStatus === 'exhausted') {
                            if (this._isTransientAudioTransportError(e)) {
                                console.warn("SoundManager: BGM 네트워크 복구 한도 도달, 온라인/가시성 전환 대기 ->", path);
                            } else {
                                this._reportSoundLoadError(e, path, true);
                            }
                        }
                    } else if (!isBgm) {
                        // One-shot SFX is optional. After the bounded retry
                        // budget, fail silently instead of persisting a
                        // transient CDN/offline interruption as an app error.
                        console.warn("SoundManager: optional SFX skipped ->", path);
                    }
                    return null;
                }
                console.error("SoundManager: 오디오 로드 실패 ->", path, e);
                if (isBgm && this.currentBgmPath === path) {
                    this._bgmRecoveryExhaustedPath = path;
                    this._reportSoundLoadError(e, path, true);
                } else if (!isBgm) {
                    this._reportSoundLoadError(e, path);
                }
                return null;
            } finally {
                delete this._loadingPromises[path];
            }
        })();

        return this._loadingPromises[path];
    }

    /**
     * 현재 곡·재생 대기 곡·keepPath를 뺀 BGM 디코딩 버퍼 해제
     * 곡당 수십 MB라 계속 쌓이면 메모리 부족, 페이드 아웃 중인 노드는 자체 참조로 재생 유지
     */
    _releaseUnusedBgmBuffers(keepPath = '') {
        const keep = [this.currentBgmPath, this._pendingPlay && this._pendingPlay.path, keepPath];
        for (const key of Object.keys(this._bufferCache)) {
            if (key.includes('/audio/bgm/') && !keep.includes(key)) delete this._bufferCache[key];
        }
    }

    /**
     * BGM 재생 요청
     */
    async playBgm(path, loop = true, force = false) { var __oc3;
        // A stop cue ("none"/empty) must never become a file request such as
        // assets/audio/bgm/none, even if a caller prefixed the BGM folder.
        const cue = this._normalizeCuePath(path);
        if (!cue) {
            this.stopBgm();
            return;
        }
        path = cue;
        if (!force && this.currentBgmPath === path) {
            if (this.bgmSourceNode
                || this._loadingPromises[path]
                || this._bgmRecoveryTimer !== null
                || this._bgmRecoveryExhaustedPath === path) {
                return;
            }
        }

        console.log("SoundManager: BGM 재생 요청 ->", path);

        // BGM 갤러리 해금
        const bgmId = path.split('/').pop().replace('.mp3', '').replace('.ogg', '');
        if ((((__oc3 = window.gameEngine) === null || __oc3 === void 0 ? void 0 : __oc3.galleryManager))) {
            window.gameEngine.galleryManager.unlockBGM(bgmId);
        }

        // 기존 BGM 페이드 아웃
        if (this.currentBgmPath !== path) this._resetBgmRecoveryEpisode();
        this._fadeOutAndCleanup();

        this.currentBgmPath = path;
        this._bgmLoop = loop;

        // 파일 다운로드 + 디코딩 (완료될 때까지 대기)
        const buffer = await this._loadBuffer(path, true);
        if (!buffer) return;

        // 다운로드 중 다른 곡으로 전환된 경우 무시
        if (this.currentBgmPath !== path) {
            this._releaseUnusedBgmBuffers();
            return;
        }

        // AudioContext가 잠금 상태면 대기
        if (!this._unlocked) {
            console.log("SoundManager: AudioContext 잠금 상태, 사용자 상호작용 대기 중");
            this._pendingPlay = { path, loop };
            return;
        }

        this._startPlayback(path, loop);
    }

    /**
     * 실제 재생 시작 (버퍼 준비 + AudioContext 활성 상태에서만 호출)
     */
    _startPlayback(path, loop) {
        const buffer = this._bufferCache[path];
        if (!buffer) return;

        // 다른 곡으로 전환된 경우 무시
        if (this.currentBgmPath !== path) return;

        const ctx = this._ensureAudioContext();
        if (!ctx) return;

        // AudioBufferSourceNode 생성 (메모리에서 직접 재생)
        const sourceNode = ctx.createBufferSource();
        sourceNode.buffer = buffer;
        sourceNode.loop = loop;

        // GainNode 생성
        const gainNode = ctx.createGain();
        gainNode.gain.value = 0; // 0에서 시작 → 페이드 인

        // 연결: SourceNode → GainNode → Destination
        sourceNode.connect(gainNode);
        gainNode.connect(ctx.destination);

        // 이전 노드 정리
        this._stopCurrentBgm();

        this.bgmSourceNode = sourceNode;
        this.bgmGain = gainNode;
        this.bgmBuffer = buffer;
        this._resetBgmRecoveryEpisode();

        // 재생 시작
        sourceNode.start(0);
        console.log("SoundManager: BGM 재생 시작 (메모리 버퍼) ->", path);

        // 페이드 인
        const targetVol = this.muted ? 0 : this.bgmVolume;
        const now = ctx.currentTime;
        gainNode.gain.setValueAtTime(0, now);
        if (targetVol > 0) {
            gainNode.gain.linearRampToValueAtTime(targetVol, now + this.fadeInDuration);
        }

        // 비루프 모드에서 곡 끝나면 이벤트
        if (!loop) {
            sourceNode.onended = () => {
                if (this.bgmSourceNode === sourceNode) {
                    this.bgmSourceNode = null;
                    this.bgmGain = null;
                }
            };
        }
        this._releaseUnusedBgmBuffers();
    }

    /**
     * 현재 재생 중인 BGM을 즉시 정지 (페이드 없이)
     */
    _stopCurrentBgm() {
        if (this.bgmSourceNode) {
            try {
                this.bgmSourceNode.onended = null;
                this.bgmSourceNode.stop();
                this.bgmSourceNode.disconnect();
            } catch (e) { /* 이미 정지됨 */ }
        }
        if (this.bgmGain) {
            try { this.bgmGain.disconnect(); } catch (e) {}
        }
        this.bgmSourceNode = null;
        this.bgmGain = null;
    }

    /**
     * BGM 페이드 아웃 후 정지
     */
    stopBgm(duration = this.fadeOutDuration) {
        if (this.bgmSourceNode || this._pendingPlay || this._bgmRecoveryTimer !== null || this.currentBgmPath) {
            console.log("SoundManager: BGM 페이드 아웃 정지");
            this._fadeOutAndCleanup(duration);
            this.currentBgmPath = '';
            this._pendingPlay = null;
            this._resetBgmRecoveryEpisode();
        }
    }

    /**
     * 현재 BGM을 페이드 아웃시키고 정리
     */
    _fadeOutAndCleanup(duration = this.fadeOutDuration) {
        duration = Number.isFinite(duration) ? Math.max(0, Math.min(30, duration)) : this.fadeOutDuration;
        if (duration === 0) { this._stopCurrentBgm(); return; }
        if (!this.bgmSourceNode || !this.bgmGain || !this.audioContext) {
            this._stopCurrentBgm();
            return;
        }

        const sourceNode = this.bgmSourceNode;
        const gainNode = this.bgmGain;
        const ctx = this.audioContext;
        const now = ctx.currentTime;

        // 현재 참조 해제 (새 BGM이 즉시 설정 가능하도록)
        this.bgmSourceNode = null;
        this.bgmGain = null;

        // 페이드 아웃
        sourceNode.onended = null;
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.linearRampToValueAtTime(0, now + duration);

        // 페이드 완료 후 정리
        setTimeout(() => {
            try {
                sourceNode.stop();
                sourceNode.disconnect();
                gainNode.disconnect();
            } catch (e) {}
        }, (duration + 0.1) * 1000);
    }

    _createSoundscapeBuffer(kind) {
        const durations = SOUND_SCAPE_PRESETS;
        if (!Object.prototype.hasOwnProperty.call(durations, kind)) return null;
        const key = `synth:${kind}`;
        if (this._bufferCache[key]) return this._bufferCache[key];
        const ctx = this._ensureAudioContext();
        if (!ctx) return null;
        const duration = durations[kind];
        const rate = ctx.sampleRate;
        const buffer = ctx.createBuffer(1, Math.ceil(rate * duration), rate);
        const data = buffer.getChannelData(0);
        let seed = 0x51a7;
        let smooth = 0;
        for (let i = 0; i < data.length; i++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const noise = seed / 2147483648 - 1;
            smooth = smooth * 0.96 + noise * 0.04;
            const t = i / rate;
            let sample = 0;
            if (kind === 'page_turn') sample = (noise * 0.12 + smooth * 0.3) * Math.sin(Math.PI * t / duration) ** 2;
            if (kind === 'door') sample = (smooth * 0.7 + Math.sin(2 * Math.PI * 68 * t) * 0.16) * Math.exp(-t * 16);
            if (kind === 'notification') sample = (Math.sin(2 * Math.PI * 880 * t) + Math.sin(2 * Math.PI * 1320 * t) * 0.35) * Math.sin(Math.PI * t / duration) ** 2 * 0.11;
            if (kind === 'volleyball') {
                const pulse = t < 0.35 ? t : t - 0.35;
                sample = (Math.sin(2 * Math.PI * (92 - pulse * 65) * pulse) * 0.24 + smooth * 0.12) * Math.exp(-pulse * 23);
            }
            if (kind === 'heartbeat') {
                const pulse = t % 0.55;
                sample = Math.sin(2 * Math.PI * 58 * pulse) * (Math.exp(-pulse * 36) + (pulse > 0.16 ? Math.exp(-(pulse - 0.16) * 48) * 0.55 : 0)) * 0.16;
            }
            if (kind === 'library') {
                const tick = t % 1;
                sample = smooth * 0.025 + Math.sin(2 * Math.PI * 1800 * tick) * Math.exp(-tick * 130) * 0.08;
            }
            if (kind === 'gym') {
                const pulse = t % 1.8;
                sample = smooth * 0.045 + Math.sin(2 * Math.PI * 85 * pulse) * Math.exp(-pulse * 22) * 0.1;
            }
            if (kind === 'rain') sample = noise * 0.11 + smooth * 0.3;
            const oneShot = duration < 2;
            const envelope = oneShot ? Math.min(1, t / 0.008, Math.max(0, (duration - t) / 0.025)) : 1;
            data[i] = sample * envelope;
        }
        this._bufferCache[key] = buffer;
        return buffer;
    }

    setAmbience(kind) {
        const next = ['library', 'gym', 'rain'].includes(kind) ? kind : '';
        if (next === this.ambientKind && this.ambientSource) return;
        const source = this.ambientSource;
        const gain = this.ambientGain;
        this.ambientSource = null;
        this.ambientGain = null;
        if (source && gain && this.audioContext) {
            const now = this.audioContext.currentTime;
            try {
                gain.gain.cancelScheduledValues(now);
                gain.gain.setValueAtTime(gain.gain.value, now);
                gain.gain.linearRampToValueAtTime(0, now + 0.18);
                source.onended = () => { try { source.disconnect(); gain.disconnect(); } catch (_) {} };
                source.stop(now + 0.2);
            } catch (_) {}
        }
        this.ambientKind = next;
        this._startAmbience();
    }

    _startAmbience() {
        if (!this.ambientKind || this.ambientSource || !this._unlocked) return;
        const ctx = this._ensureAudioContext();
        if (!ctx) return;
        const buffer = this._createSoundscapeBuffer(this.ambientKind);
        if (!buffer) return;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(this.muted ? 0 : this.sfxVolume * 0.15, ctx.currentTime + 0.35);
        this.ambientSource = source;
        this.ambientGain = gain;
        source.start();
    }

    /**
     * 효과음 재생 (메모리 버퍼 방식)
     */
    async playSfx(path) {
        if (this.muted) return;
        path = this._normalizeCuePath(path);
        if (!path) return;

        const buffer = await this._loadBuffer(path);
        if (!buffer || !this._unlocked) return;

        const ctx = this._ensureAudioContext();
        if (!ctx) return;
        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const gainNode = ctx.createGain();
        gainNode.gain.value = this.sfxVolume;

        source.connect(gainNode);
        gainNode.connect(ctx.destination);
        source.start(0);

        // 재생 완료 후 자동 정리
        source.onended = () => {
            try {
                source.disconnect();
                gainNode.disconnect();
            } catch (e) {}
        };
    }

    playStaticCrackle() {
        if (this.muted) return;
        const ctx = this._ensureAudioContext();
        if (!ctx) return;
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        if (!this._unlocked && ctx.state !== 'running') return;
        this._unlocked = true;
        const duration = 0.72;
        const rate = ctx.sampleRate;
        const buffer = ctx.createBuffer(1, Math.floor(rate * duration), rate);
        const data = buffer.getChannelData(0);
        const bursts = [[0.00, 0.045], [0.08, 0.12], [0.15, 0.26], [0.40, 0.445], [0.48, 0.52], [0.55, 0.66]];
        bursts.forEach(([from, to]) => {
            const start = Math.floor(from * rate);
            const end = Math.min(data.length, Math.floor(to * rate));
            for (let i = start; i < end; i++) {
                const env = Math.sin(Math.PI * (i - start) / Math.max(1, end - start));
                data[i] = (Math.random() * 2 - 1) * env;
            }
        });
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1200;
        const gainNode = ctx.createGain();
        gainNode.gain.value = Math.max(0.05, this.sfxVolume) * 0.55;
        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);
        source.start();
    }

    /**
     * BGM 볼륨 조절
     */
    setBgmVolume(volume) {
        this.bgmVolume = volume;
        try { window.CupidStorage.setItem('bgmVolume', volume); } catch (e) {}
        if (this.bgmGain && this.audioContext) {
            const now = this.audioContext.currentTime;
            const targetVol = this.muted ? 0 : volume;
            this.bgmGain.gain.cancelScheduledValues(now);
            this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
            this.bgmGain.gain.linearRampToValueAtTime(targetVol, now + 0.05);
        }
    }

    /**
     * SFX 볼륨 설정
     */
    setSfxVolume(volume) {
        this.sfxVolume = volume;
        try { window.CupidStorage.setItem('sfxVolume', volume); } catch (e) {}
        this._updateAmbienceVolume();
    }

    /**
     * 음소거 토글
     */
    setMuted(muted) {
        this.muted = muted;
        this._updateAmbienceVolume();
        try { window.CupidStorage.setItem('soundMuted', muted); } catch (e) {}
        if (this.bgmGain && this.audioContext) {
            const now = this.audioContext.currentTime;
            const targetVol = muted ? 0 : this.bgmVolume;
            this.bgmGain.gain.cancelScheduledValues(now);
            this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
            this.bgmGain.gain.linearRampToValueAtTime(targetVol, now + 0.05);
        }
    }

    _updateAmbienceVolume() {
        if (!this.ambientGain || !this.audioContext) return;
        const now = this.audioContext.currentTime;
        this.ambientGain.gain.cancelScheduledValues(now);
        this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
        this.ambientGain.gain.linearRampToValueAtTime(this.muted ? 0 : this.sfxVolume * 0.15, now + 0.05);
    }
}

let soundManager;
try {
    soundManager = new SoundManager();
} catch (e) {
    console.warn('[SoundManager] 초기화 실패, 더미 매니저 사용:', e);
    if (typeof window.__cupidLogRuntimeError === 'function') {
        window.__cupidLogRuntimeError(
            'SoundInitError',
            ((e === null || e === void 0 ? void 0 : e.message)) || String(e || 'SoundManager init failed'),
            ((e === null || e === void 0 ? void 0 : e.stack)) || '',
            'sound-manager'
        );
    }
    soundManager = { init() {}, playBgm() {}, stopBgm() {}, playSfx() {}, setBgmVolume() {}, setSfxVolume() {}, setMuted() {}, muted: false, bgmVolume: 0.5, sfxVolume: 0.5, isInitialized: false };
}
window.soundManager = soundManager;
