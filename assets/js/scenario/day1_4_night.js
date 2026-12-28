/**
 * ============================================================================
 * CUPID - day1_4_night
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[1]) SCENARIO[1] = {};

(() => {
    const scenes = {
    "night_start": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "character": null,
        "bgm": "night1.mp3",
        "next": "night_start_3"
    },
    "night_start_3": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "character": null,
        "branches": [
            {
                "condition": "chose_seoyeon_lunch",
                "next": "night_msg_seo_route"
            },
            {
                "condition": "chose_yuna_lunch",
                "next": "night_msg_yuna_route"
            },
            {
                "condition": "chose_dain_lunch",
                "next": "night_msg_dain_route"
            },
            {
                "next": "night_hidden_check"
            }
        ]
    },
    "night_msg_seo_route": {
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "char": "Seoyeon",
                "minAffinity": 0,
                "next": "night_msg_seo_1"
            }
        ],
        "next": "night_msg_seo_cool"
    },
    "night_msg_seo_1": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_seo_2"
    },
    "night_msg_seo_2": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_seo_3"
    },
    "night_msg_seo_3": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_seo_4"
    },
    "night_msg_seo_4": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_seo_5"
    },
    "night_msg_seo_5": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_hidden_check"
    },
    "night_msg_seo_cool": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_cold.png",
                "opacity": 0.35
            }
        },
        "next": "night_hidden_check"
    },
    "night_msg_yuna_1": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_yuna_2"
    },
    "night_msg_yuna_2": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_shy.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_yuna_3"
    },
    "night_msg_yuna_3": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_shy.png",
                "opacity": 0.35
            }
        },
        "next": "night_hidden_check"
    },
    "night_msg_dain_1": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_pout.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_dain_2"
    },
    "night_msg_dain_2": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_dain_3"
    },
    "night_msg_dain_3": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_pout.png",
                "opacity": 0.35
            }
        },
        "next": "night_msg_dain_4"
    },
    "night_msg_dain_4": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "next": "night_hidden_check"
    },
    "night_hidden_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "homeroom_day1",
                "next": "night_hidden_homeroom_1"
            },
            {
                "condition": "nurse_day1",
                "next": "night_hidden_nurse_1"
            },
            {
                "next": "night_late_transition"
            }
        ]
    },
    "night_hidden_homeroom_1": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "messenger": false,
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_hidden_homeroom_2"
    },
    "night_hidden_homeroom_2": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "messenger": false,
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_soft_smile.png",
                "opacity": 0.35
            }
        },
        "branches": [
            {
                "condition": "nurse_day1",
                "next": "night_hidden_nurse_1"
            },
            {
                "next": "night_late_transition"
            }
        ]
    },
    "night_hidden_nurse_1": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "messenger": false,
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_hidden_nurse_2"
    },
    "night_hidden_nurse_2": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "messenger": false,
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_late_transition"
    },
    "night_late_transition": {
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "char": "Seoyeon",
                "minAffinity": 10,
                "next": "night_late_branch"
            },
            {
                "char": "Dain",
                "minAffinity": 10,
                "next": "night_late_branch"
            },
            {
                "char": "Yuna",
                "minAffinity": 8,
                "next": "night_late_branch"
            }
        ],
        "next": "night_end_1"
    },
    "night_late_branch": {
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night",
        "character": null,
        "affinityBranches": [
            {
                "char": "Seoyeon",
                "minAffinity": 10,
                "next": "night_seo_late_1"
            },
            {
                "char": "Dain",
                "minAffinity": 10,
                "next": "night_dain_late_1"
            },
            {
                "char": "Yuna",
                "minAffinity": 8,
                "next": "night_yuna_late_1"
            }
        ],
        "next": "night_end_1"
    },
    "night_seo_late_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_seo_late_2",
        "timeOfDay": "night"
    },
    "night_seo_late_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_smirk.png",
                "opacity": 0.35
            }
        },
        "next": "night_seo_late_3",
        "timeOfDay": "night"
    },
    "night_seo_late_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_end_1",
        "timeOfDay": "night"
    },
    "night_yuna_late_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_yuna_late_2",
        "timeOfDay": "night"
    },
    "night_yuna_late_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_awkward.png",
                "opacity": 0.35
            }
        },
        "next": "night_yuna_late_3",
        "timeOfDay": "night"
    },
    "night_yuna_late_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_shy.png",
                "opacity": 0.35
            }
        },
        "next": "night_yuna_late_4",
        "timeOfDay": "night"
    },
    "night_yuna_late_4": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_shy.png",
                "opacity": 0.35
            }
        },
        "next": "night_end_1",
        "timeOfDay": "night"
    },
    "night_dain_late_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_dain_late_2",
        "timeOfDay": "night"
    },
    "night_dain_late_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_dain_late_3",
        "timeOfDay": "night"
    },
    "night_dain_late_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "next": "night_dain_late_4",
        "timeOfDay": "night"
    },
    "night_dain_late_4": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "next": "night_dain_late_4_b",
        "timeOfDay": "night"
    },
    "night_dain_late_4_b": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_laugh.png",
                "opacity": 0.35
            }
        },
        "next": "night_end_1",
        "timeOfDay": "night"
    },
    "night_end_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "night_end_3",
        "timeOfDay": "night"
    },
    "night_end_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "morning2_start",
        "timeOfDay": "night"
    },
    "forced_violation_day1_after_seoyeon": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "character": "assets/images/characters/seyoun_angry.png",
        "choices": [
            {
                "next": "forced_violation_day1_seoyeon_apologize"
            },
            {
                "next": "forced_violation_day1_seoyeon_excuse"
            }
        ]
    },
    "forced_violation_day1_seoyeon_apologize": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_seoyeon_excuse": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/seyoun_angry.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_after_yuna": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "character": "assets/images/characters/yuna_angry.png",
        "choices": [
            {
                "next": "forced_violation_day1_yuna_apologize"
            },
            {
                "next": "forced_violation_day1_yuna_excuse"
            }
        ]
    },
    "forced_violation_day1_yuna_apologize": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/yuna_cold.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_yuna_excuse": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/yuna_angry.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_after_dain": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "character": "assets/images/characters/dain_angry.png",
        "choices": [
            {
                "next": "forced_violation_day1_dain_apologize"
            },
            {
                "next": "forced_violation_day1_dain_excuse"
            }
        ]
    },
    "forced_violation_day1_dain_apologize": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/dain_betrayed.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_dain_excuse": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/dain_angry.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_after_teacher": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "character": "assets/images/characters/teacher_angry.png",
        "choices": [
            {
                "next": "forced_violation_day1_teacher_apologize"
            },
            {
                "next": "forced_violation_day1_teacher_excuse"
            }
        ]
    },
    "forced_violation_day1_teacher_apologize": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/teacher_firm.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_teacher_excuse": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/teacher_angry.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_after_nurse": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "character": "assets/images/characters/nurse_angry.png",
        "choices": [
            {
                "next": "forced_violation_day1_nurse_apologize"
            },
            {
                "next": "forced_violation_day1_nurse_excuse"
            }
        ]
    },
    "forced_violation_day1_nurse_apologize": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/nurse_firm.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_nurse_excuse": {
        "inheritVisualContext": true,
        "character": "assets/images/characters/nurse_angry.png",
        "next": "forced_violation_day1_resume"
    },
    "forced_violation_day1_resume": {
        "routeBeforeRender": true,
        "forcedSexualViolationResume": true
    },
    "night_msg_yuna_route": {
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "char": "Yuna",
                "minAffinity": 0,
                "next": "night_msg_yuna_1"
            }
        ],
        "next": "night_hidden_check"
    },
    "night_msg_dain_route": {
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "char": "Dain",
                "minAffinity": 0,
                "next": "night_msg_dain_1"
            }
        ],
        "next": "night_hidden_check"
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day1_4_night",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[1], scenes);
})();
