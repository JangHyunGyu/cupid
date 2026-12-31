/**
 * ============================================================================
 * CharacterRenderer - 캐릭터 갤러리 렌더러
 * ============================================================================
 * 
 * 캐릭터 그리드 렌더링 및 캐릭터 상세 모달 기능을 담당합니다.
 * GalleryUI에서 Composition으로 주입받아 사용합니다.
 * 
 * 의존성:
 *   - GalleryData: 캐릭터 데이터 조회
 *   - GalleryProgress: 해금 상태 확인
 *   - GalleryUI (parent): 팝업 표시 기능
 */
class CharacterRenderer {
    /**
     * CharacterRenderer 생성자
     * 
     * @param {GalleryUI} ui - 부모 GalleryUI 인스턴스
     */
    constructor(ui) {
        /** @type {GalleryUI} 부모 UI 인스턴스 */
        this.ui = ui;

        /** @type {HTMLElement|null} 캐릭터 그리드 컨테이너 */
        this.gridEl = null;

        /** @type {HTMLElement|null} 캐릭터 모달 요소 */
        this.modalEl = null;

        /** @type {string|null} 현재 선택된 캐릭터 ID */
        this.currentCharacter = null;

        /** @type {string} 현재 선택된 표정 */
        this.currentExpression = 'normal';
    }

    /**
     * 초기화 - DOM 요소 캐싱 및 이벤트 위임 설정
     */
    init() {
        this.gridEl = document.getElementById('character-grid');
        this.modalEl = document.getElementById('character-modal');

        // 그리드 이벤트 위임
        if (this.gridEl) {
            this.gridEl.addEventListener('click', (e) => this._handleGridClick(e));
        }

        // 모달 내부 이벤트 위임
        if (this.modalEl) {
            this.modalEl.addEventListener('click', (e) => this._handleModalClick(e));
        }

        if (!this._adultListenerBound) {
            this._adultListenerBound = true;
            const refreshForAdult = async () => {
                if (this._isAdultVerified() && window.archerlabAccount && window.archerlabAccount.syncAdultMediaSession) {
                    try { await window.archerlabAccount.syncAdultMediaSession(); } catch (_) {}
                }
                if (this.gridEl) this.render();
                if (this.currentCharacter && this.modalEl && this.modalEl.classList.contains('active')) {
                    this.openModal(this.currentCharacter);
                }
            };
            window.addEventListener('archerlab:adult', refreshForAdult);
        }
    }

    _isAdultVerified() {
        return Boolean(window.archerlabAccount && window.archerlabAccount.adultVerified === true);
    }

    _visibleExpressions(char) {
        const list = char && Array.isArray(char.expressions) ? char.expressions : [];
        if (this._isAdultVerified()) return list;
        return list.filter(expr => String(expr || '').toLowerCase() !== 'bikini');
    }

    /**
     * 그리드 클릭 이벤트 핸들러
     * @private
     */
    _handleGridClick(e) {
        const card = e.target.closest('.character-card');
        if (!card) return;

        const charId = card.dataset.charId;
        if (!charId) return;

        this._handleCharacterClick(charId);
    }

    /**
     * 모달 내부 클릭 이벤트 핸들러
     * @private
     */
    _handleModalClick(e) {
        const target = e.target;

        // 표정 버튼 클릭
        const exprBtn = target.closest('.expression-btn');
        if (exprBtn) {
            const expr = exprBtn.dataset.expr;
            const isLocked = exprBtn.classList.contains('locked');

            if (isLocked) {
                const isBikini = exprBtn.classList.contains('special');
                const charName = exprBtn.dataset.charName;
                const exprName = exprBtn.dataset.exprName;
                const requiredAffinity = parseInt(exprBtn.dataset.requiredAffinity) || 0;

                if (isBikini) {
                    this.ui.showBikiniLockPopup(charName);
                } else {
                    this.ui.showExpressionLockPopup(charName, exprName, requiredAffinity);
                }
            } else if (expr) {
                this.changeExpression(expr);
            }
            return;
        }

        // 프리토킹 버튼 클릭
        const ftBtn = target.closest('.freetalk-btn');
        if (ftBtn) {
            const charId = ftBtn.dataset.charId;
            if (ftBtn.classList.contains('locked')) {
                const charName = ftBtn.dataset.charName;
                this._showFreeTalkLockPopup(charId, charName);
            } else if (charId && window.galleryFreeTalk) {
                this.closeModal();
                this._showOutingPicker(charId);
            }
            return;
        }

        // 더보기 버튼 클릭
        const descBtn = target.closest('.desc-more-btn');
        if (descBtn) {
            const charId = descBtn.dataset.charId;
            if (charId) this.ui.showDescriptionLockPopup(charId);
            return;
        }

        // 잠긴 스탯 클릭
        const lockedStat = target.closest('.locked-stat');
        if (lockedStat) {
            const statType = lockedStat.dataset.statType;
            const charName = lockedStat.dataset.charName;
            if (statType && charName) this.ui.showStatLockPopup(statType, charName);
            return;
        }

        // 닫기 버튼 클릭
        if (target.closest('.modal-close')) {
            this.closeModal();
            return;
        }

        // 모달 배경 클릭 시 닫기
        if (target === this.modalEl) {
            this.closeModal();
        }
    }

    /**
     * 캐릭터 그리드 렌더링
     */
    render() {
        if (!this.gridEl) {
            this.gridEl = document.getElementById('character-grid');
            if (!this.gridEl) return;
            this.gridEl.addEventListener('click', (e) => this._handleGridClick(e));
        }

        const characters = GalleryData.getAllCharacters(this.ui.lang);
        let html = '';

        Object.values(characters).forEach(char => {
            const met = this.ui.progress.isMet(char.id);
            const expressionCount = this._visibleExpressions(char).length;

            // data 속성으로 ID 전달 (인라인 onclick 제거)
            html += `
                <div class="character-card ${met ? '' : 'not-met'}" data-char-id="${char.id}">
                    <div class="card-image">
                        <img src="${met ? '' : (window.CupidMedia ? window.CupidMedia.placeholderUrl() : 'assets/images/ui/character-silhouette.svg')}"
                             ${met ? `data-cupid-asset="assets/images/characters/${char.id}_normal.webp"` : ''}
                             alt="${met ? char.name : '???'}" 
                             class="${met ? '' : 'silhouette'}">
                    </div>
                    <div class="card-info">
                        <h3>${met ? char.name : '???'}</h3>
                        <p>${met ? char.title : ({ ko: '아직 만나지 못함', en: 'Not yet met', es: 'Aún no la conoces', ja: 'まだ出会っていません', fr: 'Pas encore rencontrée', de: 'Noch nicht kennengelernt', pt: 'Você ainda não a conhece', zh: '还没有遇见', 'zh-tw': '尚未遇見' }[this.ui.lang] || 'Not yet met')}</p>
                        ${met ? `<span class="expression-count">${{ ko: '표정', en: 'Expressions', es: 'Expresiones', ja: '表情', fr: 'Expressions', de: 'Ausdrücke', pt: 'Expressões', zh: '表情', 'zh-tw': '表情' }[this.ui.lang] || 'Expressions'} ${expressionCount}</span>` : ''}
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
        this.gridEl.querySelectorAll('img[data-cupid-asset]').forEach((img) => {
            const asset = img.getAttribute('data-cupid-asset');
            if (!asset) return;
            window.CupidMedia.loadImageWithMediaFallback(img, asset);
        });
    }

    /**
     * 캐릭터 카드 클릭 핸들러
     * @private
     * @param {string} charId - 캐릭터 ID
     */
    _handleCharacterClick(charId) {
        const met = this.ui.progress.isMet(charId);

        if (!met) {
            const L = (ko, en, es, ja, fr, de, pt, zh, zhTw) => ({ ko, en, es, ja, fr, de, pt, zh, 'zh-tw': zhTw })[this.ui.lang] || en;
            this.ui.showUnlockPopup({
                title: L('캐릭터 미발견', 'Character Not Yet Met', 'Personaje aún no conocido', '未登場のキャラクター', 'Personnage encore inconnu', 'Figur noch unbekannt', 'Personagem ainda desconhecida', '尚未遇见的角色', '尚未遇見的角色'),
                message: L(
                    '아직 이 캐릭터는 안 나왔어요.<br>이야기를 더 진행하면 만나요.',
                    'You haven\'t met this character yet.<br>Play the game to meet them!',
                    'Aún no conoces a este personaje.<br>¡Sigue jugando para conocerla!',
                    'このキャラクターにはまだ出会っていません。<br>ゲームを進めて、まずは出会いましょう！',
                    'Vous ne l\'avez pas encore rencontrée.<br>Continuez à jouer pour faire sa connaissance !',
                    'Diese Figur ist dir noch unbekannt.<br>Spiele weiter, um sie kennenzulernen!',
                    'Você ainda não conhece esta personagem.<br>Continue jogando para conhecê-la!',
                    '你还没有遇见这个角色。<br>继续游戏，去和她相遇吧！',
                    '你還沒有遇見這個角色。<br>繼續遊戲，去和她相遇吧！'
                ),
                icon: '❓'
            });
        } else {
            this.openModal(charId);
        }
    }

    /**
     * 캐릭터 상세 모달 열기
     * @param {string} charId - 캐릭터 ID
     */
    openModal(charId) {
        this.currentCharacter = charId;
        this.currentExpression = 'normal';

        if (!this.modalEl) {
            this.modalEl = document.getElementById('character-modal');
            if (this.modalEl) {
                this.modalEl.addEventListener('click', (e) => this._handleModalClick(e));
            }
        }

        const char = GalleryData.getCharacter(this.ui.lang, charId);
        if (!char || !this.modalEl) return;

        const previewEl = this.modalEl.querySelector('.character-preview');
        if (previewEl) previewEl.dataset.charId = charId;

        const affinity = this.ui.progress.getAffinity(charId);

        document.getElementById('modal-char-name').textContent = char.name;
        document.getElementById('modal-char-title').textContent = char.title;

        // 소개 표시
        const descContainer = document.getElementById('modal-char-desc');
        if (affinity >= 80) {
            descContainer.innerHTML = char.description;
        } else {
            const moreBtn = { ko: '소개 더 보기', en: 'Read More', es: 'Leer más', ja: '続きを読む', fr: 'En savoir plus', de: 'Mehr lesen', pt: 'Ler mais', zh: '查看更多介绍' , 'zh-tw': '檢視更多介紹' }[this.ui.lang] || 'Read More';
            descContainer.innerHTML = `${char.shortDescription} <button class="desc-more-btn" data-char-id="${charId}">${moreBtn}</button>`;
        }

        this._updateImage();
        this._renderExpressionButtons(char);
        this._renderStats(char);
        this._renderFreeTalkButton(charId, char.name);

        this.modalEl.classList.add('active');
    }

    /**
     * 캐릭터 모달 닫기
     */
    closeModal() { var __oc0;
        if (this.modalEl) {
            this.modalEl.classList.remove('active');
            (((__oc0 = this.modalEl.querySelector('.character-preview')) === null || __oc0 === void 0 ? void 0 : __oc0.removeAttribute('data-char-id')));
        }
        this.currentCharacter = null;
    }

    /**
     * 캐릭터 이미지 업데이트
     * @private
     */
    _updateImage() {
        const img = document.getElementById('modal-char-image');
        if (img && this.currentCharacter) {
            const path = `assets/images/characters/${this.currentCharacter}_${this.currentExpression}.png`;
            if (window.CupidMedia) {
                window.CupidMedia.unlockExpression(this.currentCharacter, this.currentExpression);
                window.CupidMedia.loadImageWithMediaFallback(img, path, null, null, { preservePrevious: true });
            } else {
                img.src = `${path}?v=${window.ASSET_VERSION || ''}`;
            }
        }
    }

    /**
     * 표정 변경
     * @param {string} expr - 표정 코드
     */
    changeExpression(expr) {
        this.currentExpression = expr;
        this._updateImage();

        // 활성 버튼 업데이트
        if (this.modalEl) {
            this.modalEl.querySelectorAll('.expression-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.expr === expr);
            });
        }
    }

    /**
     * 표정 버튼 렌더링
     * @private
     * @param {Object} char - 캐릭터 데이터
     */
    _renderExpressionButtons(char) {
        const container = document.getElementById('expression-buttons');
        if (!container) return;

        const visibleExprs = this._visibleExpressions(char);
        const totalExpressions = visibleExprs.length;
        let html = '';

        visibleExprs.forEach((expr, index) => { var __oc1, __oc2;
            const unlocked = this.ui.progress.isExpressionUnlocked(char.id, index, totalExpressions, expr);
            const exprName = GalleryData.getExpressionName(this.ui.lang, expr);

            if (unlocked) {
                html += `
                    <button class="expression-btn ${expr === this.currentExpression ? 'active' : ''}"
                            data-expr="${expr}">
                        ${exprName}
                    </button>
                `;
            } else {
                const isBikini = expr === 'bikini';
                const requiredAffinity = (((__oc2 = (__oc1 = GalleryData.getExpressionRequirement) === null || __oc1 === void 0 ? void 0 : __oc1.call(GalleryData, char.id, expr)) !== null && __oc2 !== void 0 ? __oc2 : this.ui.progress.getExpressionRequirement(index, totalExpressions)));

                html += `
                    <button class="expression-btn locked ${isBikini ? 'special' : ''}"
                            data-char-name="${char.name}"
                            data-expr-name="${exprName}"
                            data-required-affinity="${requiredAffinity}">
                        ${isBikini ? '💎' : '🔒'} ${exprName}
                    </button>
                `;
            }
        });

        container.innerHTML = html;
    }

    /**
     * 캐릭터 프로필 정보 렌더링
     * @private
     * @param {Object} char - 캐릭터 데이터
     */
    _renderStats(char) {
        const container = document.getElementById('char-stats');
        if (!container) return;

        const affinity = this.ui.progress.getAffinity(char.id);

        const labels = {
            ko: { age: '나이', birthday: '생일', height: '키', weight: '몸무게', bust: '신체 사이즈', hobby: '취미' },
            en: { age: 'Age', birthday: 'Birthday', height: 'Height', weight: 'Weight', bust: 'Measurements', hobby: 'Hobbies' },
            es: { age: 'Edad', birthday: 'Cumpleaños', height: 'Altura', weight: 'Peso', bust: 'Medidas', hobby: 'Pasatiempos' },
            ja: { age: '年齢', birthday: '誕生日', height: '身長', weight: '体重', bust: 'スリーサイズ', hobby: '趣味' },
            fr: { age: 'Âge', birthday: 'Anniversaire', height: 'Taille', weight: 'Poids', bust: 'Mensurations', hobby: 'Loisirs' },
            de: { age: 'Alter', birthday: 'Geburtstag', height: 'Größe', weight: 'Gewicht', bust: 'Körpermaße', hobby: 'Hobbys' },
            pt: { age: 'Idade', birthday: 'Aniversário', height: 'Altura', weight: 'Peso', bust: 'Medidas', hobby: 'Hobbies' },
            zh: { age: '年龄', birthday: '生日', height: '身高', weight: '体重', bust: '三围', hobby: '兴趣爱好' }
        ,
            'zh-tw': { age: '年齡', birthday: '生日', height: '身高', weight: '體重', bust: '三圍', hobby: '興趣愛好' }
        }[this.ui.lang] || { age: 'Age', birthday: 'Birthday', height: 'Height', weight: 'Weight', bust: 'Measurements', hobby: 'Hobbies' };

        const lockText = '🔒';

        const weightValue = affinity >= 80 ? char.weight :
            `<span class="locked-stat" data-stat-type="weight" data-char-name="${char.name}">${lockText}</span>`;

        const bustValue = affinity >= 100 ? char.bust :
            `<span class="locked-stat" data-stat-type="bust" data-char-name="${char.name}">${lockText}</span>`;

        const bustItem = this._isAdultVerified()
            ? `<div class="stat-item">
                <div class="stat-label">${labels.bust}</div>
                <div class="stat-value">${bustValue}</div>
            </div>`
            : '';

        container.innerHTML = `
            <div class="stat-item">
                <div class="stat-label">${labels.age}</div>
                <div class="stat-value">${char.age}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">${labels.birthday}</div>
                <div class="stat-value">${char.birthday}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">${labels.height}</div>
                <div class="stat-value">${char.height}</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">${labels.weight}</div>
                <div class="stat-value">${weightValue}</div>
            </div>
            ${bustItem}
            <div class="stat-item">
                <div class="stat-label">${labels.hobby}</div>
                <div class="stat-value">${char.hobby}</div>
            </div>
        `;
    }
    /**
     * 프리토킹 버튼 렌더링
     * @private
     * @param {string} charId - 캐릭터 ID
     * @param {string} charName - 캐릭터 표시 이름
     */
    _renderFreeTalkButton(charId, charName) {
        const container = document.getElementById('freetalk-button-container');
        if (!container) return;

        const unlocked = this.ui.progress.isFreeTalkUnlocked(charId);
        const L = (ko, en, es, ja, fr, de, pt, zh, zhTw) => ({ ko, en, es, ja, fr, de, pt, zh, 'zh-tw': zhTw })[this.ui.lang] || en;

        if (unlocked) {
            container.innerHTML = `
                <button class="freetalk-btn" data-char-id="${charId}">
                    💕 ${L('연인모드 비밀대화', 'Secret Love Chat', 'Chat secreto de pareja', '恋人モードの秘密トーク', 'Discussion secrète en couple', 'Geheimer Liebes-Chat', 'Conversa secreta de casal', '恋人模式悄悄话', '戀人模式悄悄話')}
                </button>
            `;
        } else {
            container.innerHTML = `
                <button class="freetalk-btn locked" data-char-id="${charId}" data-char-name="${charName}">
                    🔒 ${L('연인모드 비밀대화', 'Secret Love Chat', 'Chat secreto de pareja', '恋人モードの秘密トーク', 'Discussion secrète en couple', 'Geheimer Liebes-Chat', 'Conversa secreta de casal', '恋人模式悄悄话', '戀人模式悄悄話')}
                </button>
            `;
        }
    }

    /**
     * 프리토킹 잠금 팝업 표시
     * @private
     * @param {string} charId - 캐릭터 ID
     * @param {string} charName - 캐릭터 이름
     */
    _showOutingPicker(charId) { var __oc3, __oc4, __oc5;
        const outings = window.CupidGalleryOutings;
        const talk = window.galleryFreeTalk;
        if (!outings || !talk) {
            (((__oc3 = window.galleryFreeTalk) === null || __oc3 === void 0 ? void 0 : __oc3.open(charId)));
            return;
        }
        const places = outings.getPlaces(charId, this.ui.lang);
        if (!places.length) {
            talk.open(charId);
            return;
        }
        const lang = this.ui.lang;
        const lastId = (((__oc5 = (__oc4 = this.ui.progress).getLastOuting) === null || __oc5 === void 0 ? void 0 : __oc5.call(__oc4, charId))) || places[0].id;
        const birthday = outings.isBirthday(charId);
        const overlay = document.createElement('div');
        overlay.className = 'gft-outing-overlay';
        overlay.innerHTML = `
            <div class="gft-outing-card" role="dialog" aria-modal="true">
                <h3>${outings.t(outings.pickerCopy.title, lang)}</h3>
                ${birthday ? `<p class="gft-outing-birthday">${outings.t(outings.pickerCopy.birthday, lang)}</p>` : ''}
                <div class="gft-outing-grid">
                    ${places.map(place => `
                        <button type="button" class="gft-outing-place${place.id === lastId ? ' selected' : ''}" data-place-id="${place.id}">
                            <span class="gft-outing-name">${outings.t(place.names, lang)}</span>
                            <span class="gft-outing-hint">${outings.t(place.hints, lang)}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
        const start = (placeId) => {
            overlay.remove();
            talk.open(charId, placeId);
        };
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) overlay.remove();
            const btn = event.target.closest('.gft-outing-place');
            if (btn) start(btn.dataset.placeId);
        });
        document.body.appendChild(overlay);
    }

    _showFreeTalkLockPopup(charId, charName) { var __oc6, __oc7;
        const L = (ko, en, es, ja, fr, de, pt, zh, zhTw) => ({ ko, en, es, ja, fr, de, pt, zh, 'zh-tw': zhTw })[this.ui.lang] || en;

        const perfectEnding = (((__oc7 = (__oc6 = this.ui.progress.data.characters) === null || __oc6 === void 0 ? void 0 : __oc6[charId]) === null || __oc7 === void 0 ? void 0 : __oc7.perfectEndingCleared)) || false;
        const currentAffinity = this.ui.progress.getAffinity(charId);
        const freeTalkCount = this.ui.progress.getFreeTalkCount(charId);

        if (charId === 'haeun') {
            this.ui.showUnlockPopup({
                title: L('대화 미해금', 'Chat Locked', 'Chat bloqueado', 'トーク未解放', 'Discussion verrouillée', 'Chat gesperrt', 'Chat bloqueado', '对话未解锁', '對話未解鎖'),
                message: L('하은을 선택하고 호감도 100으로 하은 엔딩을 보면 대화가 열려요.',
                    'Choose Haeun and reach her ending with 100 affinity to unlock this chat.',
                    'Elige a Haeun y alcanza su final con 100 de afinidad para desbloquear este chat.',
                    'ハウンを選び、好感度100でエンディングを迎えると会話が解放されます。',
                    'Choisissez Haeun et atteignez sa fin avec 100 d’affinité pour débloquer cette discussion.',
                    'Wähle Haeun und erreiche ihr Ende mit 100 Zuneigung, um diesen Chat freizuschalten.',
                    'Escolha Haeun e alcance o final dela com 100 de afinidade para liberar esta conversa.',
                    '选择夏恩，并以好感度100达成夏恩的结局，即可开启这段对话。',
                    '選擇夏恩，並以好感度100達成夏恩的結局，即可開啟這段對話。'),
                icon: '🔒'
            });
            return;
        }

        const hiddenChars = ['teacher', 'nurse'];
        const affinityMax = hiddenChars.includes(charId) ? 80 : 100;
        const endingStatus = perfectEnding ? '✅' : '❌';
        const affinityStatus = currentAffinity >= affinityMax ? '✅' : '❌';
        const talkStatus = freeTalkCount >= 30 ? '✅' : '❌';

        this.ui.showUnlockPopup({
            title: L('대화 미해금', 'Chat Locked', 'Chat bloqueado', '秘密トークは未解放です', 'Discussion verrouillée', 'Chat gesperrt', 'Chat bloqueado', '对话未解锁', '對話未解鎖'),
            message: L(
                `${charName}의 비밀대화를 열려면<br>세 가지를 모두 채워야 해요.<br><br><span class="condition-line">💘 PERFECT 엔딩 클리어 ${endingStatus}</span><span class="condition-line">💕 최대 호감도: ${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 프리토킹: ${freeTalkCount}/30회 ${talkStatus}</span>`,
                `To unlock ${charName}'s secret chat,<br>complete all three requirements.<br><br><span class="condition-line">💘 Complete a PERFECT ending ${endingStatus}</span><span class="condition-line">💕 Highest Affinity: ${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 Free-talk sessions: ${freeTalkCount}/30 ${talkStatus}</span>`,
                `Para desbloquear el chat secreto de ${charName},<br>¡debes cumplir las tres condiciones!<br><br><span class="condition-line">💘 Completar un final PERFECT ${endingStatus}</span><span class="condition-line">💕 Afinidad máxima: ${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 Charlas libres: ${freeTalkCount}/30 ${talkStatus}</span>`,
                `${charName}の秘密トークを解放するには、<br>次の3つの条件をすべて達成してください。<br><br><span class="condition-line">💘 パーフェクトエンドをクリア ${endingStatus}</span><span class="condition-line">💕 最大好感度：${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 フリートーク：${freeTalkCount}/30回 ${talkStatus}</span>`,
                `Pour débloquer la discussion secrète avec ${charName},<br>remplissez les trois conditions.<br><br><span class="condition-line">💘 Obtenir la fin PERFECT ${endingStatus}</span><span class="condition-line">💕 Affinité maximale : ${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 Discussions libres : ${freeTalkCount}/30 ${talkStatus}</span>`,
                `Um den geheimen Chat mit ${charName} freizuschalten,<br>musst du alle drei Bedingungen erfüllen.<br><br><span class="condition-line">💘 Ein PERFECT-Ende abschließen ${endingStatus}</span><span class="condition-line">💕 Höchste Zuneigung: ${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 Freie Gespräche: ${freeTalkCount}/30 ${talkStatus}</span>`,
                `Para desbloquear a conversa secreta com ${charName},<br>você precisa cumprir as três condições.<br><br><span class="condition-line">💘 Concluir um final PERFECT ${endingStatus}</span><span class="condition-line">💕 Afinidade máxima: ${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 Conversas livres: ${freeTalkCount}/30 ${talkStatus}</span>`,
                `要开启${charName}的悄悄话，<br>需要同时满足三个条件！<br><br><span class="condition-line">💘 通关PERFECT结局 ${endingStatus}</span><span class="condition-line">💕 最高好感度：${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 自由对话：${freeTalkCount}/30次 ${talkStatus}</span>`,
                `要開啟${charName}的悄悄話，<br>需要同時滿足三個條件！<br><br><span class="condition-line">💘 通關PERFECT結局 ${endingStatus}</span><span class="condition-line">💕 最高好感度：${currentAffinity}/${affinityMax} ${affinityStatus}</span><span class="condition-line">💬 自由對話：${freeTalkCount}/30次 ${talkStatus}</span>`
            ),
            icon: '🔒'
        });
    }
}

// 전역 접근을 위해 window에 노출
window.CharacterRenderer = CharacterRenderer;
