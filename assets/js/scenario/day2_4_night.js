/**
 * ============================================================================
 * CUPID - day2_4_night
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[2]) SCENARIO[2] = {};

(() => {
    const scenes = {
    "night2_start": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "bgm": "night1.mp3",
        "next": "night2_msg_1",
        "timeOfDay": "night"
    },
    "night2_msg_1": {
        "branches": [
            {
                "condition": "chose_dain_after2",
                "next": "night2_msg_dain_specific"
            },
            {
                "condition": "chose_seo_after2",
                "next": "night2_msg_seo_specific"
            },
            {
                "condition": "chose_yuna_after2",
                "next": "night2_msg_yuna_specific"
            },
            {
                "next": "night2_msg_generic"
            }
        ],
        "routeBeforeRender": true
    },
    "night2_msg_dain_specific": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": -19,
            "fallback": "night2_msg_seo_general"
        },
        "next": "night2_msg_dain_specific_2",
        "timeOfDay": "night"
    },
    "night2_msg_dain_specific_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_smirk.png",
                "opacity": 0.35
            }
        },
        "next": "night2_msg_seo_general",
        "timeOfDay": "night"
    },
    "night2_msg_seo_general": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": -19,
            "fallback": "night2_msg_yuna_general"
        },
        "next": "night2_msg_yuna_general",
        "timeOfDay": "night"
    },
    "night2_msg_seo_specific": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": -19,
            "fallback": "night2_msg_dain_general"
        },
        "next": "night2_msg_seo_specific_2",
        "timeOfDay": "night"
    },
    "night2_msg_seo_specific_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_smirk.png",
                "opacity": 0.35
            }
        },
        "next": "night2_msg_dain_general",
        "timeOfDay": "night"
    },
    "night2_msg_yuna_specific": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": -19,
            "fallback": "night2_msg_dain_general"
        },
        "next": "night2_msg_yuna_specific_2",
        "timeOfDay": "night"
    },
    "night2_msg_yuna_specific_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_shy.png",
                "opacity": 0.35
            }
        },
        "next": "night2_msg_dain_general",
        "timeOfDay": "night"
    },
    "night2_msg_dain_general": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": -19,
            "fallback": "night2_msg_seo_general_route"
        },
        "next": "night2_msg_seo_general_route",
        "timeOfDay": "night"
    },
    "night2_msg_seo_general_route": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_seo_after2",
                "next": "night2_msg_yuna_general"
            },
            {
                "next": "night2_msg_dain_general_merge"
            }
        ]
    },
    "night2_msg_dain_general_merge": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": -19,
            "fallback": "night2_msg_seo_general_alt_gate"
        },
        "branches": [
            {
                "condition": "chose_seo_after2",
                "next": "night2_msg_yuna_general"
            },
            {
                "next": "night2_msg_seo_general_alt"
            }
        ],
        "timeOfDay": "night"
    },
    "night2_msg_seo_general_alt": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": -19,
            "fallback": "night2_msg_seo_general_alt_gate"
        },
        "next": "night2_msg_seo_general_alt_gate",
        "timeOfDay": "night"
    },
    "night2_msg_seo_general_alt_gate": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_yuna_after2",
                "next": "night2_msg_7"
            },
            {
                "next": "night2_msg_yuna_general"
            }
        ]
    },
    "night2_msg_yuna_general": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": -19,
            "fallback": "night2_msg_7"
        },
        "next": "night2_msg_7",
        "timeOfDay": "night"
    },
    "night2_msg_generic": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": -19,
            "fallback": "night2_msg_generic_2"
        },
        "next": "night2_msg_generic_2",
        "timeOfDay": "night"
    },
    "night2_msg_generic_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": -19,
            "fallback": "night2_msg_generic_3"
        },
        "next": "night2_msg_generic_3",
        "timeOfDay": "night"
    },
    "night2_msg_generic_3": {
        "routeBeforeRender": true,
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": -19,
            "fallback": "night2_msg_7"
        },
        "branches": [
            {
                "condition": "chose_yuna_lunch",
                "next": "night2_msg_generic_3_established"
            },
            {
                "next": "night2_msg_generic_3_first"
            }
        ]
    },
    "night2_msg_generic_3_established": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_msg_7",
        "timeOfDay": "night"
    },
    "night2_msg_generic_3_first": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_msg_7",
        "timeOfDay": "night"
    },
    "night2_msg_7": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "messenger": false,
        "next": "night2_choice",
        "timeOfDay": "night"
    },
    "night2_choice": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "choices": [
            {
                "next": "night2_reply_dain_1"
            },
            {
                "next": "night2_reply_seo_1"
            },
            {
                "next": "night2_reply_yuna_1"
            }
        ],
        "timeOfDay": "night"
    },
    "night2_reply_dain_1": {
        "routeBeforeRender": true,
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": -19,
            "fallback": "night2_reply_dain_react_neg"
        },
        "branches": [
            {
                "condition": "chose_dain_after2",
                "next": "night2_reply_dain_1_visit"
            },
            {
                "next": "night2_reply_dain_1_first"
            }
        ]
    },
    "night2_reply_dain_1_visit": {
        "routeBeforeRender": true,
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": -19,
                "next": "night2_reply_dain_1_established"
            },
            {
                "minAffinity": -100,
                "next": "night2_reply_dain_react_neg"
            }
        ],
        "next": "night2_reply_dain_react_neg"
    },
    "night2_reply_dain_1_established": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "stats": {
            "Dain": {
                "affinity": 4
            }
        },
        "next": "night2_reply_dain_2",
        "timeOfDay": "night"
    },
    "night2_reply_dain_1_first": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "stats": {
            "Dain": {
                "affinity": 4
            }
        },
        "next": "night2_reply_dain_2",
        "timeOfDay": "night"
    },
    "night2_reply_dain_2": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_dain_after2",
                "next": "night2_reply_dain_2_established"
            },
            {
                "next": "night2_reply_dain_2_first"
            }
        ]
    },
    "night2_reply_dain_2_established": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_surprised.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_dain_3",
        "timeOfDay": "night"
    },
    "night2_reply_dain_2_first": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_dain_3",
        "timeOfDay": "night"
    },
    "night2_reply_dain_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_dain_4",
        "timeOfDay": "night"
    },
    "night2_reply_dain_4": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_pout.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_dain_5",
        "timeOfDay": "night"
    },
    "night2_reply_dain_5": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 30,
                "next": "night2_reply_dain_react_high"
            },
            {
                "minAffinity": 0,
                "next": "night2_reply_dain_react_default"
            },
            {
                "minAffinity": -19,
                "next": "night2_reply_dain_react_default"
            },
            {
                "minAffinity": -100,
                "next": "night2_reply_dain_react_neg"
            }
        ],
        "next": "night2_reply_dain_react_default",
        "timeOfDay": "night"
    },
    "night2_reply_dain_react_high": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_smile.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_dain"
        ],
        "stats": {
            "Dain": {
                "affinity": 2
            }
        },
        "next": "night2_dain_freetalk",
        "timeOfDay": "night"
    },
    "night2_reply_dain_react_default": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_dain"
        ],
        "next": "night2_dain_freetalk",
        "timeOfDay": "night"
    },
    "night2_dain_freetalk": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_smile.png",
                "opacity": 0.35
            }
        },
        "type": "free_talk",
        "isRemote": true,
        "maxTurns": 3,
        "next": "night2_hidden_check",
        "timeOfDay": "night"
    },
    "night2_reply_seo_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "stats": {
            "Seoyeon": {
                "affinity": 2
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": -19,
            "fallback": "night2_reply_seo_react_neg"
        },
        "next": "night2_reply_seo_2",
        "timeOfDay": "night"
    },
    "night2_reply_seo_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_smirk.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_seo_3",
        "timeOfDay": "night"
    },
    "night2_reply_seo_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_seo_4",
        "timeOfDay": "night"
    },
    "night2_reply_seo_4": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_seo_5",
        "timeOfDay": "night"
    },
    "night2_reply_seo_5": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 30,
                "next": "night2_reply_seo_react_high"
            },
            {
                "minAffinity": 0,
                "next": "night2_reply_seo_react_default"
            },
            {
                "minAffinity": -19,
                "next": "night2_reply_seo_react_default"
            },
            {
                "minAffinity": -100,
                "next": "night2_reply_seo_react_neg"
            }
        ],
        "next": "night2_reply_seo_react_default",
        "timeOfDay": "night"
    },
    "night2_reply_seo_react_high": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_shy.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_seo"
        ],
        "stats": {
            "Seoyeon": {
                "affinity": 1
            }
        },
        "next": "night2_seo_freetalk",
        "timeOfDay": "night"
    },
    "night2_reply_seo_react_default": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_seo"
        ],
        "next": "night2_seo_freetalk",
        "timeOfDay": "night"
    },
    "night2_seo_freetalk": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "type": "free_talk",
        "isRemote": true,
        "maxTurns": 3,
        "next": "night2_hidden_check",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_1": {
        "routeBeforeRender": true,
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": -19,
            "fallback": "night2_reply_yuna_react_neg"
        },
        "branches": [
            {
                "condition": "chose_yuna_lunch || chose_yuna_after2",
                "next": "night2_reply_yuna_1_established"
            },
            {
                "next": "night2_reply_yuna_1_first"
            }
        ]
    },
    "night2_reply_yuna_1_established": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "stats": {
            "Yuna": {
                "affinity": 4
            }
        },
        "next": "night2_reply_yuna_1_music_check",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_1_first": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "stats": {
            "Yuna": {
                "affinity": 4
            }
        },
        "next": "night2_reply_yuna_1_music_check",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_1_music_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_yuna_after2",
                "next": "night2_reply_yuna_1_music"
            },
            {
                "next": "night2_reply_yuna_2"
            }
        ]
    },
    "night2_reply_yuna_1_music": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_2",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_2": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_yuna_after2",
                "next": "night2_reply_yuna_2_music"
            },
            {
                "next": "night2_reply_yuna_2_plain"
            }
        ]
    },
    "night2_reply_yuna_2_music": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night",
        "next": "night2_reply_yuna_3"
    },
    "night2_reply_yuna_2_plain": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night",
        "next": "night2_reply_yuna_3"
    },
    "night2_reply_yuna_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_4",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_4": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_yuna_after2",
                "next": "night2_reply_yuna_4_visit"
            },
            {
                "next": "night2_reply_yuna_4_first"
            }
        ]
    },
    "night2_reply_yuna_4_visit": {
        "routeBeforeRender": true,
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": -19,
                "next": "night2_reply_yuna_4_established"
            },
            {
                "minAffinity": -100,
                "next": "night2_reply_yuna_react_neg"
            }
        ],
        "next": "night2_reply_yuna_react_neg"
    },
    "night2_reply_yuna_4_established": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_5",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_4_first": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_5",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_5": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_6",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_6": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_6_b",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_6_b": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_6_c",
        "timeOfDay": "night",
        "setFlags": [
            "heard_yuna_third_song"
        ]
    },
    "night2_reply_yuna_6_c": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_reply_yuna_7",
        "setFlags": [
            "heard_yuna_third_song"
        ],
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night2_reply_yuna_7": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 30,
                "next": "night2_reply_yuna_react_high"
            },
            {
                "minAffinity": 0,
                "next": "night2_reply_yuna_react_default"
            },
            {
                "minAffinity": -19,
                "next": "night2_reply_yuna_react_default"
            },
            {
                "minAffinity": -100,
                "next": "night2_reply_yuna_react_neg"
            }
        ],
        "next": "night2_reply_yuna_react_default",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_react_high": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_shy.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_yuna"
        ],
        "stats": {
            "Yuna": {
                "affinity": 1
            }
        },
        "next": "night2_yuna_freetalk",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_react_default": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_yuna"
        ],
        "next": "night2_yuna_freetalk",
        "timeOfDay": "night"
    },
    "night2_yuna_freetalk": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "type": "free_talk",
        "isRemote": true,
        "maxTurns": 3,
        "next": "night2_hidden_check",
        "timeOfDay": "night"
    },
    "night2_hidden_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "homeroom_day2",
                "next": "night2_hidden_homeroom_1"
            },
            {
                "condition": "nurse_day2",
                "next": "night2_hidden_nurse_1"
            },
            {
                "next": "night2_end_1"
            }
        ]
    },
    "night2_hidden_homeroom_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_hidden_homeroom_2",
        "timeOfDay": "night",
        "messenger": false
    },
    "night2_hidden_homeroom_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_hidden_homeroom_3",
        "timeOfDay": "night",
        "messenger": false,
        "routeBeforeRender": true
    },
    "night2_hidden_homeroom_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_normal.png",
                "opacity": 0.35
            }
        },
        "branches": [
            {
                "condition": "nurse_day2",
                "next": "night2_hidden_nurse_1"
            },
            {
                "next": "night2_end_1"
            }
        ],
        "timeOfDay": "night",
        "messenger": false
    },
    "night2_hidden_nurse_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_hidden_nurse_2",
        "timeOfDay": "night",
        "messenger": false
    },
    "night2_hidden_nurse_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night2_end_1",
        "timeOfDay": "night",
        "messenger": false
    },
    "night2_end_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_flashback_1",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night2_flashback_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_flashback_2",
        "timeOfDay": "night"
    },
    "night2_flashback_2": {
        "background": "assets/images/background/sojeong_flashback.png",
        "character": null,
        "next": "night2_flashback_3",
        "timeOfDay": "day"
    },
    "night2_flashback_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_flashback_5",
        "timeOfDay": "night"
    },
    "night2_flashback_5": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_flashback_7",
        "timeOfDay": "night"
    },
    "night2_flashback_7": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_flashback_8",
        "timeOfDay": "night"
    },
    "night2_flashback_8": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_flashback_9",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night2_flashback_9": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_flashback_10",
        "timeOfDay": "night"
    },
    "night2_flashback_10": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_end_2",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night2_end_2": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_end_2_b",
        "timeOfDay": "night"
    },
    "night2_end_2_b": {
        "next": "night2_end_3_b",
        "routeBeforeRender": true
    },
    "night2_end_3_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_end_4_b",
        "timeOfDay": "night"
    },
    "night2_end_4_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night2_end_4_c",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "night2_end_4_c": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "morning3_start",
        "timeOfDay": "night",
        "backgroundVariant": "warm",
        "routeBeforeRender": true
    },
    "forced_violation_day2_after_seoyeon": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day2_seoyeon_apologize"
            },
            {
                "next": "forced_violation_day2_seoyeon_excuse"
            }
        ],
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_cold.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_seoyeon_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_cold.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_seoyeon_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_angry.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_after_yuna": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day2_yuna_apologize"
            },
            {
                "next": "forced_violation_day2_yuna_excuse"
            }
        ],
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_cold.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_yuna_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_cold.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_yuna_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_angry.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_after_dain": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day2_dain_apologize"
            },
            {
                "next": "forced_violation_day2_dain_excuse"
            }
        ],
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_betrayed.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_dain_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_betrayed.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_dain_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": null,
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_angry.png",
                "opacity": 0.35
            }
        }
    },
    "forced_violation_day2_after_teacher": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day2_teacher_apologize"
            },
            {
                "next": "forced_violation_day2_teacher_excuse"
            }
        ],
        "character": "assets/images/characters/teacher_firm.png"
    },
    "forced_violation_day2_teacher_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": "assets/images/characters/teacher_firm.png"
    },
    "forced_violation_day2_teacher_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": "assets/images/characters/teacher_angry.png"
    },
    "forced_violation_day2_after_nurse": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day2_nurse_apologize"
            },
            {
                "next": "forced_violation_day2_nurse_excuse"
            }
        ],
        "character": "assets/images/characters/nurse_firm.png"
    },
    "forced_violation_day2_nurse_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": "assets/images/characters/nurse_firm.png"
    },
    "forced_violation_day2_nurse_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day2_resume",
        "character": "assets/images/characters/nurse_angry.png"
    },
    "forced_violation_day2_resume": {
        "routeBeforeRender": true,
        "forcedSexualViolationResume": true
    },
    "night2_reply_dain_react_neg": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_cold.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_dain"
        ],
        "next": "night2_hidden_check",
        "timeOfDay": "night"
    },
    "night2_reply_seo_react_neg": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_cold.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_seo"
        ],
        "next": "night2_hidden_check",
        "timeOfDay": "night"
    },
    "night2_reply_yuna_react_neg": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_cold.png",
                "opacity": 0.35
            }
        },
        "setFlags": [
            "night2_replied_yuna"
        ],
        "next": "night2_hidden_check",
        "timeOfDay": "night"
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day2_4_night",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[2], scenes);
})();
