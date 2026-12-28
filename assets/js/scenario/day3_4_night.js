/**
 * ============================================================================
 * CUPID - day3_4_night
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[3]) SCENARIO[3] = {};

(() => {
    const scenes = {
    "night3_start": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "bgm": "night1.mp3",
        "next": "night3_start_2",
        "timeOfDay": "night"
    },
    "night3_start_2": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "harem_seed",
                "next": "night3_faithful_check"
            },
            {
                "condition": "day3_has_multiple_dates",
                "next": "night3_cheat_start_check"
            },
            {
                "next": "night3_faithful_check"
            }
        ]
    },
    "night3_cheat_start_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "accepted_seoyeon_date && accepted_dain_date",
                "next": "night3_cheat_msg_2"
            },
            {
                "condition": "accepted_seoyeon_date && accepted_yuna_date",
                "next": "night3_cheat_msg_2"
            },
            {
                "condition": "accepted_dain_date && accepted_yuna_date",
                "next": "night3_cheat_msg_4"
            },
            {
                "next": "night3_cheat_insufficient_dates"
            }
        ]
    },
    "night3_cheat_insufficient_dates": {
        "routeBeforeRender": true,
        "clearFlags": [
            "day3_has_multiple_dates"
        ],
        "next": "night3_faithful_check"
    },
    "night3_faithful_check": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "branches": [
            {
                "condition": "seo_trust_deep",
                "next": "night3_faithful_msg_seo_1"
            },
            {
                "condition": "yuna_trust_deep",
                "next": "night3_faithful_msg_yuna_1"
            },
            {
                "condition": "dain_trust_deep",
                "next": "night3_faithful_msg_dain_1"
            },
            {
                "condition": "seo_pity_broken",
                "next": "night3_heavy_1"
            },
            {
                "condition": "yuna_safe_zone_broken",
                "next": "night3_heavy_1"
            },
            {
                "condition": "dain_pity_broken",
                "next": "night3_heavy_1"
            },
            {
                "condition": "told_about_dain_knee",
                "next": "night3_heavy_1"
            },
            {
                "condition": "day3_kept_distance",
                "next": "night3_heavy_1"
            },
            {
                "condition": "seoyeon_day3_partial",
                "next": "night3_heavy_1"
            },
            {
                "condition": "yuna_day3_partial",
                "next": "night3_heavy_1"
            },
            {
                "condition": "dain_day3_partial",
                "next": "night3_heavy_1"
            },
            {
                "next": "night3_dream_1"
            }
        ],
        "timeOfDay": "night"
    },
    "night3_heavy_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_heavy_2",
        "timeOfDay": "night"
    },
    "night3_heavy_2": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_1",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_seo_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_shy.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 20,
            "fallback": "night3_dream_1"
        },
        "next": "night3_faithful_msg_seo_2",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_seo_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night3_faithful_msg_seo_3",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_seo_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night3_dream_1",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_yuna_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_shy.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": 20,
            "fallback": "night3_dream_1"
        },
        "next": "night3_faithful_msg_yuna_2",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_yuna_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night3_faithful_msg_yuna_2_b",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_yuna_2_b": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night3_dream_1",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_dain_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_smirk.png",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": 20,
            "fallback": "night3_dream_1"
        },
        "next": "night3_faithful_msg_dain_2",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_dain_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_shy.png",
                "opacity": 0.35
            }
        },
        "next": "night3_faithful_msg_dain_3",
        "timeOfDay": "night"
    },
    "night3_faithful_msg_dain_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_shy.png",
                "opacity": 0.35
            }
        },
        "next": "night3_dream_1",
        "timeOfDay": "night"
    },
    "night3_dream_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_dream_2_b",
        "timeOfDay": "night"
    },
    "night3_dream_2_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_1",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night3_faithful_reflect_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_2_b",
        "timeOfDay": "night"
    },
    "night3_faithful_reflect_2_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_2_c",
        "timeOfDay": "night"
    },
    "night3_faithful_reflect_2_c": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_2_d",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night3_faithful_reflect_2_d": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_3",
        "timeOfDay": "night"
    },
    "night3_faithful_reflect_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_3_b",
        "timeOfDay": "night"
    },
    "night3_faithful_reflect_3_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_4",
        "timeOfDay": "night"
    },
    "night3_faithful_reflect_4": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_faithful_reflect_4_b",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night3_faithful_reflect_4_b": {
        "next": "night3_faithful_reflect_4_c",
        "routeBeforeRender": true
    },
    "night3_faithful_reflect_4_c": {
        "next": "night3_reflect_end_check",
        "routeBeforeRender": true
    },
    "night3_reflect_end_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "seo_trust_deep",
                "next": "night3_dream_3"
            },
            {
                "condition": "yuna_trust_deep",
                "next": "night3_dream_3"
            },
            {
                "condition": "dain_trust_deep",
                "next": "night3_dream_3"
            },
            {
                "condition": "seo_pity_broken",
                "next": "night3_heavy_end"
            },
            {
                "condition": "yuna_safe_zone_broken",
                "next": "night3_heavy_end"
            },
            {
                "condition": "dain_pity_broken",
                "next": "night3_heavy_end"
            },
            {
                "condition": "told_about_dain_knee",
                "next": "night3_heavy_end"
            },
            {
                "condition": "day3_kept_distance",
                "next": "night3_heavy_end"
            },
            {
                "condition": "seoyeon_day3_partial",
                "next": "night3_heavy_end"
            },
            {
                "condition": "yuna_day3_partial",
                "next": "night3_heavy_end"
            },
            {
                "condition": "dain_day3_partial",
                "next": "night3_heavy_end"
            },
            {
                "next": "night3_dream_3"
            }
        ]
    },
    "night3_heavy_end": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_end",
        "timeOfDay": "night"
    },
    "night3_dream_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "branches": [
            {
                "condition": "seo_trust_deep",
                "next": "night3_dream_seo_bonus"
            },
            {
                "condition": "yuna_trust_deep",
                "next": "night3_dream_yuna_bonus"
            },
            {
                "condition": "dain_trust_deep",
                "next": "night3_dream_dain_bonus"
            },
            {
                "next": "night3_end"
            }
        ],
        "timeOfDay": "night"
    },
    "night3_dream_seo_bonus": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "stats": {
            "Seoyeon": {
                "affinity": 1
            }
        },
        "next": "night3_end",
        "timeOfDay": "night"
    },
    "night3_dream_yuna_bonus": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "stats": {
            "Yuna": {
                "affinity": 4
            }
        },
        "next": "night3_end",
        "timeOfDay": "night"
    },
    "night3_dream_dain_bonus": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "stats": {
            "Dain": {
                "affinity": 2
            }
        },
        "next": "night3_end",
        "timeOfDay": "night"
    },
    "night3_cheat_msg_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_sad.png",
                "opacity": 0.35
            }
        },
        "next": "night3_cheat_msg_3",
        "timeOfDay": "night"
    },
    "night3_cheat_msg_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_pleading.png",
                "opacity": 0.35
            }
        },
        "next": "night3_cheat_msg_3_b",
        "timeOfDay": "night"
    },
    "night3_cheat_msg_3_b": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_sad.png",
                "opacity": 0.35
            }
        },
        "branches": [
            {
                "condition": "accepted_yuna_date",
                "next": "night3_cheat_msg_4"
            },
            {
                "condition": "accepted_dain_date",
                "next": "night3_cheat_msg_dain_1"
            },
            {
                "next": "night3_nightmare_1"
            }
        ],
        "timeOfDay": "night"
    },
    "night3_cheat_msg_4": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_cold.png",
                "opacity": 0.35
            }
        },
        "next": "night3_cheat_msg_4_b",
        "timeOfDay": "night"
    },
    "night3_cheat_msg_4_b": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_betrayed.png",
                "opacity": 0.35
            }
        },
        "next": "night3_cheat_msg_5",
        "timeOfDay": "night"
    },
    "night3_cheat_msg_5": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_firm.png",
                "opacity": 0.35
            }
        },
        "next": "night3_cheat_msg_6",
        "timeOfDay": "night"
    },
    "night3_cheat_msg_6": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_sad.png",
                "opacity": 0.35
            }
        },
        "next": "night3_cheat_msg_7",
        "timeOfDay": "night"
    },
    "night3_cheat_msg_7": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_cold.png",
                "opacity": 0.35
            }
        },
        "branches": [
            {
                "condition": "accepted_dain_date",
                "next": "night3_cheat_msg_dain_1"
            },
            {
                "next": "night3_nightmare_1"
            }
        ],
        "timeOfDay": "night"
    },
    "night3_cheat_msg_dain_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_dry_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night3_nightmare_1",
        "timeOfDay": "night"
    },
    "night3_nightmare_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "bgm": "night2.mp3",
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "night3_nightmare_2_b"
            },
            {
                "next": "night3_nightmare_3_b"
            }
        ],
        "timeOfDay": "night"
    },
    "night3_nightmare_2_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "messenger": false,
        "next": "night3_nightmare_3",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_sad.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night"
    },
    "night3_nightmare_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "branches": [
            {
                "condition": "accepted_yuna_date",
                "next": "night3_nightmare_3_b"
            },
            {
                "next": "night3_nightmare_4_b"
            }
        ],
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_sad.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night",
        "messenger": false
    },
    "night3_nightmare_3_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "messenger": false,
        "next": "night3_nightmare_4",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_sad.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night"
    },
    "night3_nightmare_4": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "messenger": false,
        "branches": [
            {
                "condition": "accepted_dain_date",
                "next": "night3_nightmare_4_b"
            },
            {
                "next": "night3_nightmare_6"
            }
        ],
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_sad.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night"
    },
    "night3_nightmare_4_b": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "messenger": false,
        "next": "night3_nightmare_5",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_sad.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night"
    },
    "night3_nightmare_5": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "messenger": false,
        "next": "night3_nightmare_6",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_sad.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "night"
    },
    "night3_nightmare_6": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_nightmare_choice",
        "timeOfDay": "night"
    },
    "night3_nightmare_choice": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "choices": [
            {
                "next": "night3_nightmare_seo",
                "setFlags": [
                    "nightmare_chose_seoyeon"
                ]
            },
            {
                "next": "night3_nightmare_yuna",
                "setFlags": [
                    "nightmare_chose_yuna"
                ]
            },
            {
                "next": "night3_nightmare_dain",
                "setFlags": [
                    "nightmare_chose_dain"
                ]
            }
        ],
        "timeOfDay": "night"
    },
    "night3_nightmare_seo": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "night3_nightmare_seo_promised"
            },
            {
                "next": "night3_nightmare_seo_unpromised"
            }
        ]
    },
    "night3_nightmare_seo_promised": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "timeOfDay": "night",
        "next": "night3_nightmare_end"
    },
    "night3_nightmare_seo_unpromised": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "timeOfDay": "night",
        "next": "night3_nightmare_end"
    },
    "night3_nightmare_yuna": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "accepted_yuna_date",
                "next": "night3_nightmare_yuna_promised"
            },
            {
                "next": "night3_nightmare_yuna_unpromised"
            }
        ]
    },
    "night3_nightmare_yuna_promised": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "timeOfDay": "night",
        "next": "night3_nightmare_end"
    },
    "night3_nightmare_yuna_unpromised": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "timeOfDay": "night",
        "next": "night3_nightmare_end"
    },
    "night3_nightmare_dain": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "accepted_dain_date",
                "next": "night3_nightmare_dain_promised"
            },
            {
                "next": "night3_nightmare_dain_unpromised"
            }
        ]
    },
    "night3_nightmare_dain_promised": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "timeOfDay": "night",
        "next": "night3_nightmare_end"
    },
    "night3_nightmare_dain_unpromised": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "timeOfDay": "night",
        "next": "night3_nightmare_end"
    },
    "night3_nightmare_end": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_nightmare_end_3",
        "timeOfDay": "night"
    },
    "night3_nightmare_end_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_cheat_reflect_2",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night3_cheat_reflect_2": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_cheat_reflect_3_c",
        "timeOfDay": "night"
    },
    "night3_cheat_reflect_3_c": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_cheat_reflect_3_d",
        "timeOfDay": "night"
    },
    "night3_cheat_reflect_3_d": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_cheat_reflect_3_e",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/minsu_normal.png",
                "opacity": 0.35
            }
        }
    },
    "night3_cheat_reflect_3_e": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_cheat_reflect_5",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "night3_cheat_reflect_5": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_nightmare_end_4",
        "timeOfDay": "night"
    },
    "night3_nightmare_end_4": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night3_end",
        "timeOfDay": "night"
    },
    "night3_end": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "morning4_start",
        "timeOfDay": "night"
    },
    "forced_violation_day3_after_seoyeon": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day3_seoyeon_apologize"
            },
            {
                "next": "forced_violation_day3_seoyeon_excuse"
            }
        ],
        "character": "assets/images/characters/seyoun_cold.png"
    },
    "forced_violation_day3_seoyeon_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/seyoun_cold.png"
    },
    "forced_violation_day3_seoyeon_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/seyoun_angry.png"
    },
    "forced_violation_day3_after_yuna": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day3_yuna_apologize"
            },
            {
                "next": "forced_violation_day3_yuna_excuse"
            }
        ],
        "character": "assets/images/characters/yuna_cold.png"
    },
    "forced_violation_day3_yuna_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/yuna_cold.png"
    },
    "forced_violation_day3_yuna_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/yuna_angry.png"
    },
    "forced_violation_day3_after_dain": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day3_dain_apologize"
            },
            {
                "next": "forced_violation_day3_dain_excuse"
            }
        ],
        "character": "assets/images/characters/dain_betrayed.png"
    },
    "forced_violation_day3_dain_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/dain_betrayed.png"
    },
    "forced_violation_day3_dain_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/dain_angry.png"
    },
    "forced_violation_day3_after_teacher": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day3_teacher_apologize"
            },
            {
                "next": "forced_violation_day3_teacher_excuse"
            }
        ],
        "character": "assets/images/characters/teacher_firm.png"
    },
    "forced_violation_day3_teacher_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/teacher_firm.png"
    },
    "forced_violation_day3_teacher_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/teacher_angry.png"
    },
    "forced_violation_day3_after_nurse": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day3_nurse_apologize"
            },
            {
                "next": "forced_violation_day3_nurse_excuse"
            }
        ],
        "character": "assets/images/characters/nurse_firm.png"
    },
    "forced_violation_day3_nurse_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/nurse_firm.png"
    },
    "forced_violation_day3_nurse_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/nurse_angry.png"
    },
    "forced_violation_day3_after_haeun": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day3_haeun_apologize"
            },
            {
                "next": "forced_violation_day3_haeun_excuse"
            }
        ],
        "character": "assets/images/characters/haeun_cold.png"
    },
    "forced_violation_day3_haeun_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/haeun_firm.png"
    },
    "forced_violation_day3_haeun_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day3_resume",
        "character": "assets/images/characters/haeun_angry.png"
    },
    "forced_violation_day3_resume": {
        "routeBeforeRender": true,
        "forcedSexualViolationResume": true
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day3_4_night",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[3], scenes);
})();
