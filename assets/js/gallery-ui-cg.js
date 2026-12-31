/**
 * ============================================================================
 * CGRenderer - CG 갤러리 렌더러
 * ============================================================================
 * 
 * CG 그리드 렌더링, 모달 및 특수 효과를 담당합니다.
 * GalleryUI에서 Composition으로 주입받아 사용합니다.
 * 
 * 의존성:
 *   - GalleryData: CG 데이터 조회
 *   - GalleryProgress: 해금 상태 확인
 *   - GalleryUI (parent): 팝업 표시 기능
 */
const ADULT_ONLY_CG_IDS = new Set(['nurse_home_event1', 'ending_perfect_nurse']);

class CGRenderer {
    /**
     * CGRenderer 생성자
     * 
     * @param {GalleryUI} ui - 부모 GalleryUI 인스턴스
     */
    constructor(ui) {
        /** @type {GalleryUI} 부모 UI 인스턴스 (팝업 등 공통 기능 사용) */
        this.ui = ui;

        /** @type {HTMLElement|null} CG 그리드 컨테이너 */
        this.gridEl = null;

        /** @type {HTMLElement|null} CG 모달 요소 */
        this.modalEl = null;
    }

    /**
     * 초기화 - DOM 요소 캐싱 및 이벤트 위임 설정
     */
    init() {
        this.gridEl = document.getElementById('cg-grid');

        // 이벤트 위임: 그리드 전체에 한 번만 이벤트 등록
        if (this.gridEl) {
            this.gridEl.addEventListener('click', (e) => this._handleGridClick(e));
        }

        if (!this._adultListenerBound) {
            this._adultListenerBound = true;
            window.addEventListener('archerlab:adult', async () => {
                if (this._isAdultVerified() && window.archerlabAccount && window.archerlabAccount.syncAdultMediaSession) {
                    try { await window.archerlabAccount.syncAdultMediaSession(); } catch (_) {}
                }
                if (this.gridEl) this.render();
            });
        }
    }

    _isAdultVerified() {
        return Boolean(window.archerlabAccount && window.archerlabAccount.adultVerified === true);
    }

    _isAdultOnlyCG(cgId) {
        return ADULT_ONLY_CG_IDS.has(String(cgId || '').trim().toLowerCase());
    }

    /**
     * 그리드 클릭 이벤트 핸들러 (이벤트 위임)
     * @private
     * @param {Event} e - 클릭 이벤트
     */
    _handleGridClick(e) {
        const card = e.target.closest('.cg-card');
        if (!card) return;

        const cgId = card.dataset.cgId;
        if (!cgId) return;
        if (this._isAdultOnlyCG(cgId) && !this._isAdultVerified()) return;

        const isLocked = card.classList.contains('locked');

        if (isLocked) {
            this.showLockPopup(cgId);
        } else {
            this.openModal(cgId);
        }
    }

    /**
     * CG 그리드 렌더링
     */
    render() {
        if (!this.gridEl) {
            this.gridEl = document.getElementById('cg-grid');
            if (!this.gridEl) return;

            // 첫 렌더링 시 이벤트 위임 설정
            this.gridEl.addEventListener('click', (e) => this._handleGridClick(e));
        }

        const rawCgList = GalleryData.getCGList(this.ui.lang);
        const cgList = this._isAdultVerified()
            ? rawCgList
            : rawCgList.filter(cg => !this._isAdultOnlyCG(cg.id));

        // CG가 없는 경우 빈 상태 표시
        if (cgList.length === 0) {
            const emptyMsg = {
                ko: { title: '아직 이벤트 CG가 없어요', desc: '플레이하면서 특별한 장면을 모으세요.' },
                en: { title: 'No event CGs yet', desc: 'Collect special moments as you play!' },
                es: { title: 'Aún no hay CG de eventos', desc: '¡Colecciona momentos especiales mientras juegas!' },
                ja: { title: '登録されているCGはまだありません', desc: 'ゲームを進めて、特別なシーンを集めましょう！' },
                fr: { title: "Aucun CG d'événement pour le moment", desc: 'Collectionnez les scènes marquantes au fil de votre partie !' },
                de: { title: 'Noch keine Event-CGs', desc: 'Sammle besondere Momente beim Spielen!' },
                pt: { title: 'Ainda não há CGs de eventos', desc: 'Colecione momentos especiais enquanto joga!' },
                zh: { title: '还没有活动CG', desc: '边玩边收集特别的瞬间吧！' }
            ,
                'zh-tw': { title: '還沒有活動CG', desc: '邊玩邊收集特別的瞬間吧！' }
            }[this.ui.lang] || { title: 'No event CGs yet', desc: 'Collect special moments as you play!' };

            this.gridEl.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1;">
                    <div class="icon">🖼️</div>
                    <h3>${emptyMsg.title}</h3>
                    <p>${emptyMsg.desc}</p>
                </div>
            `;
            return;
        }

        // CG 카드 렌더링 - data 속성으로 ID 전달 (인라인 onclick 제거)
        let html = '';
        cgList.forEach(cg => {
            const unlocked = this.ui.progress.isUnlocked('cg', cg.id);

            html += `
                <div class="cg-card ${unlocked ? '' : 'locked'}" data-cg-id="${cg.id}">
                    <div class="card-image">
                        ${unlocked ?
                    `<img src="" data-cupid-asset="${cg.thumbnail || cg.file}" alt="${cg.name}">` :
                    `<div class="lock-overlay">🔒</div>`
                }
                    </div>
                    <div class="card-info">
                        <h4>${cg.name}</h4>
                        <p>${unlocked ? (cg.character || '') : ({ ko: '미해금', en: 'Locked', es: 'Bloqueado', ja: '未解放', fr: 'Verrouillé', de: 'Gesperrt', pt: 'Bloqueado', zh: '未解锁', 'zh-tw': '未解鎖' }[this.ui.lang] || 'Locked')}</p>
                    </div>
                </div>
            `;
        });

        this.gridEl.innerHTML = html;
        this._hydrateProtectedImages();
    }

    /** @private */
    _hydrateProtectedImages() {
        if (!this.gridEl || !window.CupidMedia) return;
        this.gridEl.querySelectorAll('img[data-cupid-asset]').forEach((img) => { var __oc0, __oc1;
            const asset = img.getAttribute('data-cupid-asset');
            if (!asset) return;
            (((__oc1 = (__oc0 = window.CupidMedia).unlockCG) === null || __oc1 === void 0 ? void 0 : __oc1.call(__oc0, (window.CupidMedia.toLogicalAssetId(asset) || '').replace(/^background\//, ''))));
            window.CupidMedia.loadImageWithMediaFallback(img, asset);
        });
    }

    /**
     * CG 잠금 팝업 표시
     * @param {string} cgId - CG ID
     */
    showLockPopup(cgId) { var __oc2;
        const L = (ko, en, es, ja, fr, de, pt, zh, zhTw) => ({ ko, en, es, ja, fr, de, pt, zh, 'zh-tw': zhTw })[this.ui.lang] || en;

        // CG별 해금 힌트 가져오기
        const rawCgList = GalleryData.getCGList(this.ui.lang);
        const cgList = this._isAdultVerified()
            ? rawCgList
            : rawCgList.filter(cg => !this._isAdultOnlyCG(cg.id));
        const cgData = cgList.find(c => c.id === cgId);
        const hint = (((__oc2 = cgData === null || cgData === void 0 ? void 0 : cgData.unlockHint) !== null && __oc2 !== void 0 ? __oc2 : L('게임에서 그 장면을 보면 열려요.', 'Experience this event in the game!', '¡Experimenta este evento en el juego!', 'ゲーム本編でこのイベントを迎えると解放されます。', 'Vivez cet événement dans le jeu !', 'Erlebe dieses Event im Spiel!', 'Experimente este evento no jogo!', '请在游戏中亲身体验这个事件！', '請在遊戲中親身體驗這個事件！')));

        this.ui.showUnlockPopup({
            title: L('CG 미해금', 'CG Locked', 'CG bloqueado', '未解放のCG', 'CG verrouillé', 'CG gesperrt', 'CG bloqueado', 'CG未解锁', 'CG未解鎖'),
            message: L(
                `이 이벤트 CG는 아직 안 열렸어요.<br><br><span class="condition-line">💕 해금 조건: ${hint}</span>`,
                `This event CG is not yet unlocked.<br><br><span class="condition-line">💕 Condition: ${hint}</span>`,
                `Este CG de evento aún no está desbloqueado.<br><br><span class="condition-line">💕 Condición: ${hint}</span>`,
                `このイベントCGはまだ解放されていません。<br><br><span class="condition-line">💕 解放条件：${hint}</span>`,
                `Ce CG d'événement n'est pas encore débloqué.<br><br><span class="condition-line">💕 Condition : ${hint}</span>`,
                `Dieses Event-CG ist noch nicht freigeschaltet.<br><br><span class="condition-line">💕 Bedingung: ${hint}</span>`,
                `Este CG de evento ainda não foi desbloqueado.<br><br><span class="condition-line">💕 Condição: ${hint}</span>`,
                `这张活动CG尚未解锁。<br><br><span class="condition-line">💕 解锁条件：${hint}</span>`,
                `這張活動CG尚未解鎖。<br><br><span class="condition-line">💕 解鎖條件：${hint}</span>`
            ),
            icon: '🖼️'
        });
    }

    /**
     * CG 모달 열기
     * @param {string} cgId - 표시할 CG ID
     */
    openModal(cgId) { var __oc3, __oc4;
        if (this._isAdultOnlyCG(cgId) && !this._isAdultVerified()) return;
        const cg = GalleryData.getCG(this.ui.lang, cgId);
        if (!cg) return;
        if (!(((__oc4 = (__oc3 = this.ui.progress) === null || __oc3 === void 0 ? void 0 : __oc3.isUnlocked) === null || __oc4 === void 0 ? void 0 : __oc4.call(__oc3, 'cg', cgId)))) {
            this.showLockPopup(cgId);
            return;
        }

        const modal = this.modalEl || this._createModal();

        const cgImage = document.getElementById('cg-modal-image');
        const requestId = this._imageRequestId = (this._imageRequestId || 0) + 1;
        const isCurrent = () => this._imageRequestId === requestId && modal.classList.contains('active');
        const errorPanel = modal.querySelector('#cg-load-error');
        errorPanel.hidden = true;
        const showLoaded = () => requestAnimationFrame(() => {
            if (isCurrent()) cgImage.classList.add('cg-image-loaded');
        });
        const showError = () => { if (isCurrent()) errorPanel.hidden = false; };
        this._retryCG = () => this.openModal(cgId);
        cgImage.classList.remove('cg-image-loaded');
        modal.classList.add('active');
        if (window.CupidMedia) {
            window.CupidMedia.unlockCG(cg.id);
            window.CupidMedia.loadImageWithMediaFallback(cgImage, cg.file, showLoaded, showError);
        } else {
            cgImage.onload = showLoaded;
            cgImage.onerror = showError;
            cgImage.src = `${cg.file}?v=${window.ASSET_VERSION || ''}`;
        }

        document.getElementById('cg-modal-title').textContent = cg.name;
        document.getElementById('cg-modal-desc').textContent = cg.description;

    }

    /**
     * CG 모달 닫기
     */
    closeModal() {
        this._imageRequestId = (this._imageRequestId || 0) + 1;
        if (this.modalEl) {
            this.modalEl.classList.remove('active');
        }
    }

    /**
     * CG 모달 동적 생성
     * @private
     * @returns {HTMLElement} 생성된 모달 요소
     */
    _createModal() {
        const modal = document.createElement('div');
        modal.id = 'cg-modal';
        modal.className = 'modal-overlay cg-modal-overlay';
        const closeText = {
            ko: '닫기',
            en: 'Close',
            es: 'Cerrar',
            ja: '閉じる',
            fr: 'Fermer',
            de: 'Schließen',
            pt: 'Fechar',
            zh: '关闭'
        ,
            'zh-tw': '關閉'
        }[this.ui.lang] || 'Close';
        const loadText = {
            ko: ['이미지를 불러오지 못했어요.', '다시 시도'],
            en: ['Could not load the image.', 'Try again'],
            ja: ['画像を読み込めませんでした。', '再試行'],
            es: ['No se pudo cargar la imagen.', 'Reintentar'],
            fr: ['Impossible de charger l’image.', 'Réessayer'],
            de: ['Das Bild konnte nicht geladen werden.', 'Erneut versuchen'],
            pt: ['Não foi possível carregar a imagem.', 'Tentar novamente'],
            zh: ['图片加载失败。', '重试']
        ,
            'zh-tw': ['圖片載入失敗。', '重試']
        }[this.ui.lang] || ['Could not load the image.', 'Try again'];

        // 모달 외부 클릭 시 닫기
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });

        modal.innerHTML = `
            <div class="cg-particles"></div>
            <div class="cg-glow-effect"></div>
            <div class="modal-content cg-modal-content">
                <button class="modal-close cg-close-btn" id="cg-close-btn" aria-label="${closeText}" title="${closeText}">×</button>
                <div class="cg-viewer">
                    <img id="cg-modal-image" src="" alt="CG">
                </div>
                <div class="cg-info">
                    <div id="cg-load-error" hidden role="status">
                        <p>${loadText[0]}</p>
                        <button type="button" class="modal-btn" id="cg-retry-btn">${loadText[1]}</button>
                    </div>
                    <h3 id="cg-modal-title"></h3>
                    <p id="cg-modal-desc"></p>
                </div>
            </div>
        `;

        // 닫기 버튼 이벤트
        modal.querySelector('#cg-close-btn').addEventListener('click', () => this.closeModal());
        modal.querySelector('#cg-retry-btn').addEventListener('click', () => { var __oc5; return (
((__oc5 = this._retryCG) === null || __oc5 === void 0 ? void 0 : __oc5.call(this))
); });

        document.body.appendChild(modal);
        this._createParticles(modal.querySelector('.cg-particles'));

        this.modalEl = modal;
        return modal;
    }

    /**
     * CG 모달 파티클 생성
     * @private
     * @param {HTMLElement} container - 파티클을 넣을 컨테이너
     */
    _createParticles(container) {
        if (!container) return;

        const particles = ['✨', '💕', '💖', '⭐', '🌟', '💗'];
        const particleCount = 15;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('span');
            particle.className = 'cg-particle';
            particle.textContent = particles[Math.floor(Math.random() * particles.length)];
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 8 + 's';
            particle.style.animationDuration = (10 + Math.random() * 8) + 's';
            particle.style.fontSize = (0.8 + Math.random() * 1.2) + 'rem';
            container.appendChild(particle);
        }
    }
}

// 전역 접근을 위해 window에 노출
window.CGRenderer = CGRenderer;
