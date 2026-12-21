(function (root, createCorrections) {
    'use strict';
    if (typeof module !== 'undefined' && module.exports) module.exports = createCorrections;
    if (root) root.CupidAffinityCorrections = createCorrections({
        storage: root.CupidStorage, crypto: root.crypto, TextEncoder: root.TextEncoder
    });
})(typeof window !== 'undefined' ? window : null, function (options) {
    'use strict';
    const { storage, crypto, TextEncoder, corrections } = options;
    const manifest = corrections || [
    {
        "id": "main-route-seoyeon-20260909",
        "deviceSha256": "9fe6b2e83ad606ac68ff1832e42a7f1fd6d2f076a73ea469dec209639eefe2fb",
        "character": "Seoyeon",
        "galleryCharacter": "seyoun",
        "perfectCG": "ending_perfect_seoyeon",
        "perfectEnding": "perfect_seoyeon"
    },
    {
        "id": "gallery-unlock-20260922-dain",
        "deviceSha256": "ede48cab5f4481ebb12140e4739e67a2a078acd29afee3c96b620014f654ef1a",
        "character": "Dain",
        "galleryCharacter": "dain",
        "perfectCG": "ending_perfect_dain",
        "perfectEnding": "perfect_dain"
    },
    {
        "id": "gallery-unlock-20260922-seoyeon",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Seoyeon",
        "galleryCharacter": "seyoun",
        "perfectCG": "ending_perfect_seoyeon",
        "perfectEnding": "perfect_seoyeon"
    },
    {
        "id": "gallery-unlock-20260922-yuna",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Yuna",
        "galleryCharacter": "yuna",
        "perfectCG": "ending_perfect_yuna",
        "perfectEnding": "perfect_yuna"
    },
    {
        "id": "gallery-unlock-20260922-dain",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Dain",
        "galleryCharacter": "dain",
        "perfectCG": "ending_perfect_dain",
        "perfectEnding": "perfect_dain"
    },
    {
        "id": "gallery-unlock-20260922-teacher",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Teacher",
        "galleryCharacter": "teacher",
        "perfectCG": "ending_perfect_teacher",
        "perfectEnding": "perfect_teacher"
    },
    {
        "id": "gallery-unlock-20260922-nurse",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Nurse",
        "galleryCharacter": "nurse",
        "perfectCG": "ending_perfect_nurse",
        "perfectEnding": "perfect_nurse"
    },
    {
        "id": "gallery-baseline-20260922-dain",
        "deviceSha256": "ede48cab5f4481ebb12140e4739e67a2a078acd29afee3c96b620014f654ef1a",
        "character": "Dain",
        "galleryCharacter": "dain",
        "perfectCG": "ending_perfect_dain",
        "perfectEnding": "perfect_dain",
        "correctedPeak": 10,
        "correctedCurrent": -2,
        "restoreFrom99": true
    },
    {
        "id": "gallery-baseline-20260922-dain",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Dain",
        "galleryCharacter": "dain",
        "perfectCG": "ending_perfect_dain",
        "perfectEnding": "perfect_dain",
        "correctedPeak": 45,
        "correctedCurrent": -4,
        "restoreFrom99": true
    },
    {
        "id": "gallery-baseline-20260922-nurse",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Nurse",
        "galleryCharacter": "nurse",
        "perfectCG": "ending_perfect_nurse",
        "perfectEnding": "perfect_nurse",
        "correctedPeak": 11,
        "correctedCurrent": 11,
        "restoreFrom99": true
    },
    {
        "id": "gallery-baseline-20260922-seoyeon",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Seoyeon",
        "galleryCharacter": "seyoun",
        "perfectCG": "ending_perfect_seoyeon",
        "perfectEnding": "perfect_seoyeon",
        "correctedPeak": 97,
        "correctedCurrent": 97,
        "restoreFrom99": true
    },
    {
        "id": "gallery-baseline-20260922-teacher",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Teacher",
        "galleryCharacter": "teacher",
        "perfectCG": "ending_perfect_teacher",
        "perfectEnding": "perfect_teacher",
        "correctedPeak": 19,
        "correctedCurrent": 8,
        "restoreFrom99": true
    },
    {
        "id": "gallery-baseline-20260922-yuna",
        "deviceSha256": "62a80221a16c1d396077ecf9f929b59242c3c26f23983c1c3ccf4339aa84daa2",
        "character": "Yuna",
        "galleryCharacter": "yuna",
        "perfectCG": "ending_perfect_yuna",
        "perfectEnding": "perfect_yuna",
        "correctedPeak": 92,
        "correctedCurrent": 5,
        "restoreFrom99": true
    },
    {
        "id": "cheat-rollback-20260926-dain",
        "deviceSha256": "c338c2a08207737e9d4b3102065819ef7a588976b5536725b19f7920cec9c86f",
        "character": "Dain",
        "galleryCharacter": "dain",
        "perfectCG": "ending_perfect_dain",
        "perfectEnding": "perfect_dain",
        "correctedPeak": 9,
        "correctedCurrent": 9
    },
    {
        "id": "cheat-rollback-20260926-yuna",
        "deviceSha256": "c338c2a08207737e9d4b3102065819ef7a588976b5536725b19f7920cec9c86f",
        "character": "Yuna",
        "galleryCharacter": "yuna",
        "perfectCG": "ending_perfect_yuna",
        "perfectEnding": "perfect_yuna",
        "correctedPeak": 9,
        "correctedCurrent": 9
    },
    {
        "id": "cheat-rollback-20260926-teacher",
        "deviceSha256": "c338c2a08207737e9d4b3102065819ef7a588976b5536725b19f7920cec9c86f",
        "character": "Teacher",
        "galleryCharacter": "teacher",
        "perfectCG": "ending_perfect_teacher",
        "perfectEnding": "perfect_teacher",
        "correctedPeak": 0,
        "correctedCurrent": 0
    },
    {
        "id": "cheat-rollback-20260926-haeun",
        "deviceSha256": "c338c2a08207737e9d4b3102065819ef7a588976b5536725b19f7920cec9c86f",
        "character": "Haeun",
        "galleryCharacter": "haeun",
        "perfectCG": "ending_perfect_haeun",
        "perfectEnding": "perfect_haeun",
        "correctedPeak": 0,
        "correctedCurrent": 0
    },
    {
        "id": "cheat-rollback-20260926-seoyeon",
        "deviceSha256": "c338c2a08207737e9d4b3102065819ef7a588976b5536725b19f7920cec9c86f",
        "character": "Seoyeon",
        "galleryCharacter": "seyoun",
        "perfectCG": "ending_perfect_seoyeon",
        "perfectEnding": "perfect_seoyeon",
        "correctedPeak": 0,
        "correctedCurrent": 0
    }
];
    let matchedDevice = '';
    let matches = [];
    const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
    const active = () => { return (
((storage === null || storage === void 0 ? void 0 : storage.getItem('cupid_device_id'))) === matchedDevice ? matches : []
); };
    const marked = (data, id) => { return (
Array.isArray(((data === null || data === void 0 ? void 0 : data.appliedAffinityCorrections))) && data.appliedAffinityCorrections.includes(id)
); };
    function mark(data, id) {
        data.appliedAffinityCorrections = [...new Set([
            ...(Array.isArray(data.appliedAffinityCorrections) ? data.appliedAffinityCorrections : []), id
        ])];
    }
    function cap(value, correction, kind) {
        const target = kind === 'peak' ? correction.correctedPeak : correction.correctedCurrent;
        const baseline = Number.isInteger(target) ? Math.max(-100, Math.min(99, target)) : 99;
        return Number(value) >= (correction.restoreFrom99 ? 99 : 100) ? baseline : value;
    }
    function correctGallery(data) { var __oc0;
        if (!isObject(data)) return false;
        let changed = false;
        for (const correction of active()) {
            if (marked(data, correction.id)) continue;
            const character = (((__oc0 = data.characters) === null || __oc0 === void 0 ? void 0 : __oc0[correction.galleryCharacter]));
            let stripped = false;
            if (isObject(character)) {
                for (const [field, kind] of [['maxAffinity', 'peak'], ['currentAffinity', 'current']]) {
                    if (!(field in character)) continue;
                    const next = cap(character[field], correction, kind);
                    if (Number(character[field]) !== Number(next)) stripped = true;
                    character[field] = next;
                }
                if (stripped) for (const key of ['unlocked', 'unlockedAt', 'perfectEndingCleared', 'trueEndingCleared']) delete character[key];
            }
            if (stripped && isObject(data.cg)) delete data.cg[correction.perfectCG];
            if (stripped && isObject(data.endings)) delete data.endings[correction.perfectEnding];
            mark(data, correction.id);
            changed = true;
        }
        return changed;
    }
    function correctState(data) { var __oc1;
        if (!isObject(data)) return false;
        let changed = false;
        for (const correction of active()) {
            if (marked(data, correction.id)) continue;
            const stat = (((__oc1 = data.stats) === null || __oc1 === void 0 ? void 0 : __oc1[correction.character]));
            if (isObject(stat) && 'affinity' in stat) stat.affinity = cap(stat.affinity, correction, 'current');
            mark(data, correction.id);
            changed = true;
        }
        return changed;
    }
    function correctSave(data) {
        if (!isObject(((data === null || data === void 0 ? void 0 : data.gameState)))) return false;
        const pending = active().filter(item => !marked(data.gameState, item.id));
        const changed = correctState(data.gameState);
        const checks = {
            Seoyeon: ['seo', 'ending_aff_check_seo'], Yuna: ['yuna', 'ending_aff_check_yuna'],
            Dain: ['dain', 'ending_aff_check_dain'], Teacher: ['teacher', 'hidden_perfect_homeroom_check'],
            Nurse: ['nurse', 'hidden_perfect_nurse_check']
        };
        const affected = pending.find(item => { var __oc2, __oc3;
            const [suffix] = checks[item.character] || [];
            if (!suffix) return false;
            const pattern = new RegExp(`^(perfect_${suffix}_|perfect_epilogue_.*_${suffix}$|date_choice_perfect_${suffix}$|day5_${suffix}_ending_freetalk_perfect$|hidden_perfect_${item.character === 'Teacher' ? 'homeroom' : suffix}_)`);
            return pattern.test(data.currentSceneId || '') || ((((__oc2 = data.gameState.flags) === null || __oc2 === void 0 ? void 0 : __oc2.ending_perfect)) && (((__oc3 = data.gameState.flags) === null || __oc3 === void 0 ? void 0 : __oc3[`isDating_${item.character}`])));
        });
        if (changed && affected) {
            data.currentSceneId = checks[affected.character][1];
            data.pendingEntryEffects = true;
            data.lastBgUrl = '';
            data.currentCharacters = {};
            data.gameState.freeTalkCheckpoint = null;
            if (isObject(data.gameState.flags)) data.gameState.flags.ending_perfect = false;
        }
        return changed;
    }
    function reconcileStorage() {
        for (const [key, correct] of [['cupid_gallery', correctGallery], ['cupid_save', correctSave]]) {
            const raw = ((storage === null || storage === void 0 ? void 0 : storage.getItem(key)));
            if (!raw) continue;
            let data;
            try { data = JSON.parse(raw); } catch (_) { continue; }
            if (correct(data)) storage.setItem(key, JSON.stringify(data));
        }
    }
    async function initialize() {
        const device = ((storage === null || storage === void 0 ? void 0 : storage.getItem('cupid_device_id')));
        if (!device || !crypto || !crypto.subtle || typeof TextEncoder !== 'function') return;
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(device));
        const fingerprint = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
        matches = manifest.filter(item => item.deviceSha256 === fingerprint);
        matchedDevice = device;
        reconcileStorage();
    }
    const api = {
        correctGallery, correctState, correctSave, reconcileStorage,
        ids: character => active().filter(item => !character || item.character === character).map(item => item.id)
    };
    api.ready = initialize();
    return Object.freeze(api);
});
