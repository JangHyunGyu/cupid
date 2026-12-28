/**
 * ============================================================================
 * CUPID - day3_3_afterschool
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[3]) SCENARIO[3] = {};

(() => {
    const scenes = {
    "after3_start": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "next": "after3_route_check"
    },
    "after3_route_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "after3_multi_choice"
            },
            {
                "condition": "accepted_dain_date",
                "next": "after3_auto_dain"
            },
            {
                "condition": "accepted_yuna_date",
                "next": "after3_auto_yuna"
            },
            {
                "condition": "accepted_seoyeon_date",
                "next": "after3_auto_seo"
            },
            {
                "next": "after3_choice"
            }
        ]
    },
    "after3_auto_dain": {
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": 30,
            "fallback": "after3_dain_skip"
        },
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "setFlags": [
            "route_dain"
        ],
        "next": "after3_rivals_for_dain_start"
    },
    "after3_auto_yuna": {
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": 30,
            "fallback": "after3_yuna_skip"
        },
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "setFlags": [
            "route_yuna"
        ],
        "next": "after3_rivals_for_yuna_start"
    },
    "after3_auto_seo": {
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 30,
            "fallback": "after3_seo_skip"
        },
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "setFlags": [
            "route_seoyeon"
        ],
        "next": "after3_rivals_for_seo_start"
    },
    "after3_multi_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "choices": [
            {
                "next": "after3_rivals_for_seo_start",
                "setFlags": [
                    "route_seoyeon"
                ]
            },
            {
                "next": "after3_rivals_for_yuna_start",
                "setFlags": [
                    "route_yuna"
                ]
            },
            {
                "next": "after3_rivals_for_dain_start",
                "setFlags": [
                    "route_dain"
                ]
            },
            {
                "next": "after3_choice"
            }
        ]
    },
    "after3_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "choices": [
            {
                "next": "after3_rivals_for_seo_start",
                "setFlags": [
                    "route_seoyeon"
                ]
            },
            {
                "next": "after3_rivals_for_yuna_start",
                "setFlags": [
                    "route_yuna"
                ]
            },
            {
                "next": "after3_rivals_for_dain_start",
                "setFlags": [
                    "route_dain"
                ]
            },
            {
                "next": "after3_walk_home",
                "setFlags": [
                    "day3_kept_distance"
                ]
            }
        ]
    },
    "after3_walk_home": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after3_final"
    },
    "after3_rivals_for_seo_start": {
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 30,
            "fallback": "after3_seo_skip"
        },
        "next": "after3_rival_dain_check",
        "routeBeforeRender": true
    },
    "after3_rivals_for_yuna_start": {
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": 30,
            "fallback": "after3_yuna_skip"
        },
        "next": "after3_rival_seo_check",
        "routeBeforeRender": true
    },
    "after3_rivals_for_dain_start": {
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": 30,
            "fallback": "after3_dain_skip"
        },
        "next": "after3_rival_seo_check",
        "routeBeforeRender": true
    },
    "after3_rival_seo_check": {
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "after3_rival_seo_promised_dispatch"
            },
            {
                "next": "after3_rival_seo_affinity"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_seo_promised_dispatch": {
        "branches": [
            {
                "condition": "route_yuna",
                "next": "after3_reject_for_yuna_1"
            },
            {
                "condition": "route_dain",
                "next": "after3_reject_for_dain_1"
            },
            {
                "next": "after3_rival_seo_done"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_seo_affinity": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "after3_rival_seo_high"
            },
            {
                "minAffinity": 15,
                "next": "after3_rival_seo_mid"
            },
            {
                "minAffinity": 0,
                "next": "after3_rival_seo_cool"
            },
            {
                "minAffinity": -19,
                "next": "after3_rival_seo_cool"
            },
            {
                "minAffinity": -100,
                "next": "after3_rival_seo_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_seo_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_rival_seo_done"
    },
    "after3_rival_seo_mid": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after3_rival_seo_done"
    },
    "after3_rival_seo_done": {
        "branches": [
            {
                "condition": "route_yuna",
                "next": "after3_rival_dain_check"
            },
            {
                "condition": "route_dain",
                "next": "after3_rival_yuna_check"
            },
            {
                "next": "after3_seo_affinity_check"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_dain_check": {
        "branches": [
            {
                "condition": "accepted_dain_date",
                "next": "after3_rival_dain_promised_dispatch"
            },
            {
                "next": "after3_rival_dain_affinity"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_dain_promised_dispatch": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after3_reject_for_seo_1"
            },
            {
                "condition": "route_yuna",
                "next": "after3_reject_for_yuna_3"
            },
            {
                "next": "after3_rival_dain_done"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_dain_affinity": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "after3_rival_dain_high"
            },
            {
                "minAffinity": 15,
                "next": "after3_rival_dain_mid"
            },
            {
                "minAffinity": 0,
                "next": "after3_rival_dain_cool"
            },
            {
                "minAffinity": -19,
                "next": "after3_rival_dain_cool"
            },
            {
                "minAffinity": -100,
                "next": "after3_rival_dain_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_dain_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_rival_dain_done"
    },
    "after3_rival_dain_mid": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after3_rival_dain_done"
    },
    "after3_rival_dain_done": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after3_rival_yuna_check"
            },
            {
                "condition": "route_yuna",
                "next": "after3_yuna_affinity_check"
            },
            {
                "next": "after3_dain_affinity_check"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_yuna_check": {
        "branches": [
            {
                "condition": "accepted_yuna_date",
                "next": "after3_rival_yuna_promised_dispatch"
            },
            {
                "next": "after3_rival_yuna_affinity"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_yuna_promised_dispatch": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after3_reject_for_seo_3"
            },
            {
                "condition": "route_dain",
                "next": "after3_reject_for_dain_3"
            },
            {
                "next": "after3_rival_yuna_done"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_yuna_affinity": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "after3_rival_yuna_high"
            },
            {
                "minAffinity": 15,
                "next": "after3_rival_yuna_mid"
            },
            {
                "minAffinity": 0,
                "next": "after3_rival_yuna_cool"
            },
            {
                "minAffinity": -19,
                "next": "after3_rival_yuna_cool"
            },
            {
                "minAffinity": -100,
                "next": "after3_rival_yuna_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_rival_yuna_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after3_rival_yuna_done"
    },
    "after3_rival_yuna_mid": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after3_rival_yuna_done"
    },
    "after3_rival_yuna_done": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after3_seo_affinity_check"
            },
            {
                "condition": "route_dain",
                "next": "after3_dain_affinity_check"
            },
            {
                "next": "after3_yuna_affinity_check"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_seo_affinity_check": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 40,
                "next": "after3_seo_1"
            },
            {
                "minAffinity": 30,
                "next": "after3_seo_partial_1"
            },
            {
                "minAffinity": 0,
                "next": "after3_seo_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after3_seo_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after3_seo_neg_1"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_seo_partial_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_worried.png",
        "next": "after3_seo_partial_2",
        "timeOfDay": "sunset"
    },
    "after3_seo_partial_2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "setFlags": [
            "seoyeon_day3_partial"
        ],
        "next": "after3_seo_end",
        "timeOfDay": "sunset"
    },
    "after3_seo_low_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "clearFlags": [
            "route_seoyeon",
            "accepted_seoyeon_date"
        ],
        "setFlags": [
            "day3_kept_distance"
        ],
        "next": "after3_final",
        "timeOfDay": "sunset"
    },
    "after3_yuna_affinity_check": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 40,
                "next": "after3_yuna_1"
            },
            {
                "minAffinity": 30,
                "next": "after3_yuna_partial_1"
            },
            {
                "minAffinity": 0,
                "next": "after3_yuna_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after3_yuna_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after3_yuna_neg_1"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_yuna_partial_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after3_yuna_partial_2"
    },
    "after3_yuna_partial_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "setFlags": [
            "yuna_day3_partial"
        ],
        "next": "after3_yuna_end"
    },
    "after3_yuna_low_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_awkward.png",
        "clearFlags": [
            "route_yuna",
            "accepted_yuna_date"
        ],
        "setFlags": [
            "day3_kept_distance"
        ],
        "next": "after3_final"
    },
    "after3_dain_affinity_check": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 40,
                "next": "after3_dain_1"
            },
            {
                "minAffinity": 30,
                "next": "after3_dain_partial_1"
            },
            {
                "minAffinity": 0,
                "next": "after3_dain_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after3_dain_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after3_dain_neg_1"
            }
        ],
        "routeBeforeRender": true
    },
    "after3_dain_partial_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "after3_dain_partial_2",
        "timeOfDay": "day"
    },
    "after3_dain_partial_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_normal.png",
        "setFlags": [
            "dain_day3_partial"
        ],
        "next": "after3_dain_departed_end",
        "timeOfDay": "day"
    },
    "after3_dain_low_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_awkward.png",
        "clearFlags": [
            "route_dain",
            "accepted_dain_date"
        ],
        "setFlags": [
            "day3_kept_distance"
        ],
        "next": "after3_final",
        "timeOfDay": "day"
    },
    "after3_reject_for_seo_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_reject_for_seo_2"
    },
    "after3_reject_for_seo_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_rival_dain_done"
    },
    "after3_reject_for_seo_3": {
        "background": "assets/images/background/library_old.png",
        "backgroundVariant": "empty",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_sad.png",
                "opacity": 0.35
            }
        },
        "next": "after3_reject_for_seo_3b"
    },
    "after3_reject_for_seo_3b": {
        "next": "after3_reject_for_seo_3c",
        "routeBeforeRender": true
    },
    "after3_reject_for_seo_3c": {
        "setFlags": [
            "yuna_trust_broken"
        ],
        "next": "after3_reject_for_seo_4",
        "routeBeforeRender": true
    },
    "after3_reject_for_seo_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after3_rival_yuna_done"
    },
    "after3_seo_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "bgm": "sunset1.mp3",
        "next": "after3_seo_3"
    },
    "after3_seo_3": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cry.png",
        "next": "after3_seo_4"
    },
    "after3_seo_4": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cry.png",
        "next": "after3_seo_5"
    },
    "after3_seo_5": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_seo_5_b"
    },
    "after3_seo_5_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cry.png",
        "next": "after3_seo_6"
    },
    "after3_seo_6": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_seo_7"
    },
    "after3_seo_7": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_seo_7_b"
    },
    "after3_seo_7_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_seo_8"
    },
    "after3_seo_8": {
        "routeBeforeRender": true,
        "next": "after3_seo_9"
    },
    "after3_seo_9": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_seo_choice"
    },
    "after3_seo_choice": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "choices": [
            {
                "next": "after3_seo_pity_trap_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -18
                    }
                },
                "setFlags": [
                    "seo_pity_broken"
                ]
            },
            {
                "next": "after3_seo_correct_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": 9
                    }
                }
            },
            {
                "next": "after3_seo_overcare_react",
                "stats": {
                    "Seoyeon": {
                        "affinity": -14
                    }
                }
            },
            {
                "next": "after3_seo_overcare_react",
                "stats": {
                    "Seoyeon": {
                        "affinity": -16
                    }
                }
            }
        ]
    },
    "after3_seo_pity_trap_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cry.png",
        "next": "after3_seo_pity_trap_2"
    },
    "after3_seo_pity_trap_2": {
        "routeBeforeRender": true,
        "next": "after3_seo_pity_trap_3"
    },
    "after3_seo_overcare_react": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_seo_pity_trap_7"
    },
    "after3_seo_pity_trap_3": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_betrayed.png",
        "next": "after3_seo_pity_trap_4"
    },
    "after3_seo_pity_trap_4": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_seo_pity_trap_5"
    },
    "after3_seo_pity_trap_5": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_seo_pity_trap_6"
    },
    "after3_seo_pity_trap_6": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_seo_pity_trap_7"
    },
    "after3_seo_pity_trap_7": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_seo_pity_trap_8"
    },
    "after3_seo_pity_trap_8": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_seo_pity_trap_9"
    },
    "after3_seo_pity_trap_9": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_angry.png",
        "next": "after3_seo_pity_trap_10"
    },
    "after3_seo_pity_trap_10": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "setFlags": [
            "seoyeon_day3_event",
            "seo_pity_broken"
        ],
        "next": "after3_seo_end"
    },
    "after3_seo_correct_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_seo_correct_2"
    },
    "after3_seo_correct_2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_worried.png",
        "next": "after3_seo_correct_3"
    },
    "after3_seo_correct_3": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after3_seo_correct_4"
    },
    "after3_seo_correct_4": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_worried.png",
        "next": "after3_seo_correct_5"
    },
    "after3_seo_correct_5": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after3_seo_correct_6"
    },
    "after3_seo_correct_6": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after3_seo_correct_7"
    },
    "after3_seo_correct_7": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_smile.png",
        "next": "after3_seo_correct_8"
    },
    "after3_seo_correct_8": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "after3_seo_correct_9"
    },
    "after3_seo_correct_9": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "after3_seo_correct_10"
    },
    "after3_seo_correct_10": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "after3_seo_correct_11"
    },
    "after3_seo_correct_11": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after3_seo_correct_12"
    },
    "after3_seo_correct_12": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "setFlags": [
            "seoyeon_day3_event",
            "seo_trust_deep"
        ],
        "next": "after3_seo_freetalk"
    },
    "after3_seo_freetalk": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "after3_seo_end",
        "isRemote": false
    },
    "after3_seo_end": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "harem_seed",
                "next": "after3_final"
            },
            {
                "condition": "day3_has_multiple_dates && seo_trust_deep && accepted_seoyeon_date && accepted_dain_date",
                "next": "after3_confront_from_seo"
            },
            {
                "condition": "day3_has_multiple_dates && seo_pity_broken && accepted_seoyeon_date && accepted_dain_date",
                "next": "after3_confront_from_seo_pity"
            },
            {
                "condition": "day3_has_multiple_dates",
                "next": "after3_confront_dispatch"
            },
            {
                "next": "after3_final"
            }
        ]
    },
    "after3_reject_for_yuna_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_reject_for_yuna_2"
    },
    "after3_reject_for_yuna_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_rival_seo_done"
    },
    "after3_reject_for_yuna_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_reject_for_yuna_3_dain",
        "timeOfDay": "day"
    },
    "after3_reject_for_yuna_3_dain": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_awkward.png",
        "next": "after3_reject_for_yuna_3_react",
        "timeOfDay": "day"
    },
    "after3_reject_for_yuna_3_react": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_reject_for_yuna_4",
        "timeOfDay": "day"
    },
    "after3_reject_for_yuna_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after3_rival_dain_done"
    },
    "after3_yuna_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "bgm": "night1.mp3",
        "next": "after3_yuna_2"
    },
    "after3_yuna_2": {
        "routeBeforeRender": true,
        "next": "after3_yuna_4"
    },
    "after3_yuna_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "next": "after3_yuna_5_b"
    },
    "after3_yuna_5_b": {
        "routeBeforeRender": true,
        "next": "after3_yuna_6"
    },
    "after3_yuna_6": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after3_yuna_7"
    },
    "after3_yuna_7": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_surprised.png",
        "next": "after3_yuna_8"
    },
    "after3_yuna_8": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_very_shy.png",
        "next": "after3_yuna_8b"
    },
    "after3_yuna_8b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_very_shy.png",
        "next": "after3_yuna_9"
    },
    "after3_yuna_9": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after3_yuna_choice"
    },
    "after3_yuna_choice": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "choices": [
            {
                "next": "after3_yuna_decode_trap_1",
                "stats": {
                    "Yuna": {
                        "affinity": -22
                    }
                },
                "setFlags": [
                    "yuna_safe_zone_broken"
                ]
            },
            {
                "next": "after3_yuna_correct_1",
                "stats": {
                    "Yuna": {
                        "affinity": 10
                    }
                }
            },
            {
                "next": "after3_yuna_control_react",
                "stats": {
                    "Yuna": {
                        "affinity": -15
                    }
                }
            },
            {
                "next": "after3_yuna_control_react",
                "stats": {
                    "Yuna": {
                        "affinity": -18
                    }
                }
            }
        ]
    },
    "after3_yuna_decode_trap_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after3_yuna_decode_trap_2"
    },
    "after3_yuna_decode_trap_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after3_yuna_decode_trap_3"
    },
    "after3_yuna_control_react": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_firm.png",
        "next": "after3_yuna_control_end"
    },
    "after3_yuna_control_end": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "setFlags": [
            "yuna_day3_event",
            "yuna_safe_zone_broken"
        ],
        "next": "after3_yuna_end"
    },
    "after3_yuna_decode_trap_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after3_yuna_decode_trap_4"
    },
    "after3_yuna_decode_trap_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_angry.png",
        "next": "after3_yuna_decode_trap_5"
    },
    "after3_yuna_decode_trap_5": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after3_yuna_decode_trap_6"
    },
    "after3_yuna_decode_trap_6": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_betrayed.png",
        "next": "after3_yuna_decode_trap_7"
    },
    "after3_yuna_decode_trap_7": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after3_yuna_decode_trap_8"
    },
    "after3_yuna_decode_trap_8": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_betrayed.png",
        "next": "after3_yuna_decode_trap_9"
    },
    "after3_yuna_decode_trap_9": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after3_yuna_decode_trap_10"
    },
    "after3_yuna_decode_trap_10": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after3_yuna_decode_trap_11"
    },
    "after3_yuna_decode_trap_11": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "setFlags": [
            "yuna_day3_event",
            "yuna_safe_zone_broken"
        ],
        "next": "after3_yuna_end"
    },
    "after3_yuna_correct_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_relieved.png",
        "next": "after3_yuna_correct_2"
    },
    "after3_yuna_correct_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_surprised.png",
        "next": "after3_yuna_correct_3"
    },
    "after3_yuna_correct_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after3_yuna_correct_4"
    },
    "after3_yuna_correct_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after3_yuna_correct_5"
    },
    "after3_yuna_correct_5": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after3_yuna_correct_6"
    },
    "after3_yuna_correct_6": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after3_yuna_correct_7"
    },
    "after3_yuna_correct_7": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after3_yuna_correct_8"
    },
    "after3_yuna_correct_8": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after3_yuna_correct_9"
    },
    "after3_yuna_correct_9": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "after3_yuna_correct_10"
    },
    "after3_yuna_correct_10": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "after3_yuna_correct_11"
    },
    "after3_yuna_correct_11": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_very_shy.png",
        "next": "after3_yuna_correct_12"
    },
    "after3_yuna_correct_12": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_smile.png",
        "setFlags": [
            "yuna_day3_event",
            "yuna_trust_deep"
        ],
        "next": "after3_yuna_freetalk"
    },
    "after3_yuna_freetalk": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "after3_yuna_end",
        "isRemote": false
    },
    "after3_yuna_end": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "harem_seed",
                "next": "after3_final"
            },
            {
                "condition": "day3_has_multiple_dates",
                "next": "after3_confront_dispatch"
            },
            {
                "next": "after3_final"
            }
        ]
    },
    "after3_reject_for_dain_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_dry_smile.png",
        "next": "after3_reject_for_dain_2"
    },
    "after3_reject_for_dain_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_rival_seo_done"
    },
    "after3_reject_for_dain_3": {
        "background": "assets/images/background/library_old.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "after3_rival_yuna_done",
        "backgroundVariant": "empty",
        "setFlags": [
            "yuna_trust_broken"
        ]
    },
    "after3_dain_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_active.png",
        "bgm": "daily2.mp3",
        "next": "after3_dain_3",
        "timeOfDay": "day"
    },
    "after3_dain_3": {
        "background": "assets/images/background/dain_hurt_event1.png",
        "character": null,
        "bgm": "none",
        "bgmFadeOut": 1,
        "next": "after3_dain_4"
    },
    "after3_dain_4": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "after3_dain_5",
        "timeOfDay": "day"
    },
    "after3_dain_5": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "after3_dain_5_b",
        "timeOfDay": "day"
    },
    "after3_dain_5_b": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "after3_dain_6",
        "timeOfDay": "day"
    },
    "after3_dain_6": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "after3_dain_choice",
        "timeOfDay": "day"
    },
    "after3_dain_choice": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "bgm": "sunset2.mp3",
        "choices": [
            {
                "next": "after3_dain_pity_trap_1",
                "stats": {
                    "Dain": {
                        "affinity": -20
                    }
                },
                "setFlags": [
                    "pitied_dain"
                ]
            },
            {
                "next": "after3_dain_correct_1",
                "stats": {
                    "Dain": {
                        "affinity": 10
                    }
                }
            },
            {
                "next": "after3_dain_control_react",
                "stats": {
                    "Dain": {
                        "affinity": -15
                    }
                }
            },
            {
                "next": "after3_dain_control_react",
                "stats": {
                    "Dain": {
                        "affinity": -17
                    }
                }
            }
        ],
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_cold.png",
        "next": "after3_dain_pity_trap_2",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_cold.png",
        "next": "after3_dain_pity_trap_3",
        "timeOfDay": "day"
    },
    "after3_dain_control_react": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after3_dain_control_end",
        "timeOfDay": "day"
    },
    "after3_dain_control_end": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "setFlags": [
            "dain_day3_event",
            "dain_pity_broken"
        ],
        "next": "after3_dain_departed_end",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after3_dain_pity_trap_4",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_4": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after3_dain_pity_trap_5",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_5": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_betrayed.png",
        "next": "after3_dain_pity_trap_6",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_6": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_pity_trap_7",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_7": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_pity_trap_8",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_8": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_pity_trap_9",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_9": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_cry.png",
        "next": "after3_dain_pity_trap_10",
        "timeOfDay": "day"
    },
    "after3_dain_pity_trap_10": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "setFlags": [
            "dain_day3_event",
            "dain_pity_broken"
        ],
        "next": "after3_dain_departed_end",
        "timeOfDay": "day"
    },
    "after3_dain_correct_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "after3_dain_correct_2",
        "timeOfDay": "day"
    },
    "after3_dain_correct_2": {
        "routeBeforeRender": true,
        "next": "after3_dain_correct_3"
    },
    "after3_dain_correct_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_awkward.png",
        "next": "after3_dain_correct_4",
        "timeOfDay": "day"
    },
    "after3_dain_correct_4": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after3_dain_correct_5",
        "timeOfDay": "day"
    },
    "after3_dain_correct_5": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after3_dain_correct_6",
        "timeOfDay": "day"
    },
    "after3_dain_correct_6": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after3_dain_correct_7",
        "timeOfDay": "day"
    },
    "after3_dain_correct_7": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_correct_8",
        "timeOfDay": "day"
    },
    "after3_dain_correct_8": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after3_dain_correct_9",
        "timeOfDay": "day"
    },
    "after3_dain_correct_9": {
        "next": "after3_dain_correct_10",
        "routeBeforeRender": true
    },
    "after3_dain_correct_10": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_worried.png",
        "next": "after3_dain_correct_11",
        "timeOfDay": "day"
    },
    "after3_dain_correct_11": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_pain.png",
        "next": "after3_dain_correct_12",
        "timeOfDay": "day"
    },
    "after3_dain_correct_12": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_dilemma_tell",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "after3_dain_dilemma_tell_2",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_dilemma_tell_3",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_dilemma_tell_4",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell_4": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_dilemma_tell_5",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell_5": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_dilemma_tell_6",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell_6": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after3_dain_dilemma_tell_7",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell_7": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after3_dain_dilemma_tell_8",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_tell_8": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_pleading.png",
        "next": "after3_dain_dilemma_final",
        "timeOfDay": "day"
    },
    "after3_dain_dilemma_final": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_cry.png",
        "choices": [
            {
                "next": "after3_dain_tell_confirm",
                "stats": {
                    "Dain": {
                        "affinity": -20
                    }
                },
                "setFlags": [
                    "told_about_dain_knee"
                ]
            },
            {
                "next": "after3_dain_tell_retreat",
                "stats": {
                    "Dain": {
                        "affinity": 4
                    }
                },
                "setFlags": [
                    "dain_planned_nurse_visit"
                ]
            },
            {
                "next": "after3_dain_tell_confirm",
                "stats": {
                    "Dain": {
                        "affinity": -12
                    }
                },
                "setFlags": [
                    "told_about_dain_knee"
                ]
            },
            {
                "next": "after3_dain_tell_confirm",
                "stats": {
                    "Dain": {
                        "affinity": -15
                    }
                },
                "setFlags": [
                    "told_about_dain_knee"
                ]
            }
        ],
        "timeOfDay": "day"
    },
    "after3_dain_tell_confirm": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_betrayed.png",
        "next": "after3_dain_tell_confirm_2",
        "timeOfDay": "day"
    },
    "after3_dain_tell_confirm_2": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "next": "after3_dain_tell_confirm_3",
        "timeOfDay": "day"
    },
    "after3_dain_tell_confirm_3": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "setFlags": [
            "dain_day3_event"
        ],
        "next": "after3_dain_departed_end",
        "timeOfDay": "day"
    },
    "after3_dain_tell_retreat": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_choice1",
        "timeOfDay": "day"
    },
    "after3_dain_choice1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after3_dain_choice1_2",
        "timeOfDay": "day"
    },
    "after3_dain_choice1_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_confused.png",
        "next": "after3_dain_choice1_3",
        "timeOfDay": "day"
    },
    "after3_dain_choice1_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after3_dain_choice1_react",
        "timeOfDay": "day"
    },
    "after3_dain_choice1_react": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_relieved.png",
        "next": "after3_dain_choice1_react2",
        "timeOfDay": "day"
    },
    "after3_dain_choice1_react2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_relieved.png",
        "next": "after3_dain_choice1_react3",
        "timeOfDay": "day"
    },
    "after3_dain_choice1_react3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "setFlags": [
            "dain_day3_event",
            "dain_trust_deep"
        ],
        "next": "after3_dain_freetalk",
        "timeOfDay": "day"
    },
    "after3_dain_freetalk": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_relieved.png",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "after3_dain_end_check",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "after3_dain_end_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_dain_after2",
                "next": "after3_dain_end"
            },
            {
                "next": "after3_dain_end_first"
            }
        ]
    },
    "after3_dain_end": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "branches": [
            {
                "condition": "harem_seed",
                "next": "after3_final"
            },
            {
                "condition": "day3_has_multiple_dates",
                "next": "after3_confront_dispatch"
            },
            {
                "next": "after3_final"
            }
        ],
        "timeOfDay": "day"
    },
    "after3_dain_departed_end": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "harem_seed",
                "next": "after3_final"
            },
            {
                "condition": "day3_has_multiple_dates",
                "next": "after3_confront_dispatch"
            },
            {
                "next": "after3_final"
            }
        ]
    },
    "after3_dain_end_first": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "branches": [
            {
                "condition": "harem_seed",
                "next": "after3_final"
            },
            {
                "condition": "day3_has_multiple_dates",
                "next": "after3_confront_dispatch"
            },
            {
                "next": "after3_final"
            }
        ],
        "timeOfDay": "day"
    },
    "after3_confront_dispatch": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "accepted_seoyeon_date && accepted_dain_date",
                "next": "after3_confront_1"
            },
            {
                "condition": "accepted_seoyeon_date",
                "next": "after3_confront_sy_1"
            },
            {
                "next": "after3_confront_dy_1"
            }
        ]
    },
    "after3_confront_from_seo": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "bgm": "none",
        "setFlags": [
            "day3_caught_multiple_dates"
        ],
        "next": "after3_confront_2",
        "bgmFadeOut": 1,
        "ambient": "none"
    },
    "after3_confront_from_seo_pity": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "bgm": "none",
        "setFlags": [
            "day3_caught_multiple_dates"
        ],
        "next": "after3_confront_2",
        "bgmFadeOut": 1,
        "ambient": "none"
    },
    "after3_confront_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "bgm": "none",
        "setFlags": [
            "day3_caught_multiple_dates"
        ],
        "next": "after3_confront_2",
        "bgmFadeOut": 1,
        "ambient": "none"
    },
    "after3_confront_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_confront_3"
    },
    "after3_confront_3": {
        "background": "assets/images/background/school_stairwell.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after3_confront_4",
        "sfx": "synth:door"
    },
    "after3_confront_4": {
        "background": "assets/images/background/school_stairwell.png",
        "character": "assets/images/characters/seyoun_angry.png",
        "next": "after3_confront_5"
    },
    "after3_confront_5": {
        "background": "assets/images/background/school_stairwell.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "branches": [
            {
                "condition": "dain_day3_event",
                "next": "after3_confront_5_b_knee"
            },
            {
                "next": "after3_confront_5_b"
            }
        ]
    },
    "after3_confront_5_b_knee": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_5_c",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "right": "assets/images/characters/dain_pain.png"
        },
        "bgm": "mystery.mp3"
    },
    "after3_confront_5_b": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_5_c",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "right": "assets/images/characters/dain_firm.png"
        },
        "bgm": "mystery.mp3"
    },
    "after3_confront_5_c": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_6",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "right": "assets/images/characters/dain_firm.png"
        }
    },
    "after3_confront_6": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_choice",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "right": "assets/images/characters/dain_firm.png"
        }
    },
    "after3_confront_choice": {
        "background": "assets/images/background/school_stairwell.png",
        "choices": [
            {
                "next": "after3_confront_admit",
                "stats": {
                    "Seoyeon": {
                        "affinity": -5
                    }
                }
            },
            {
                "next": "after3_confront_excuse",
                "stats": {
                    "Seoyeon": {
                        "affinity": -8
                    }
                }
            },
            {
                "next": "after3_confront_lie_b",
                "stats": {
                    "Seoyeon": {
                        "affinity": -3
                    },
                    "Dain": {
                        "affinity": -15
                    }
                },
                "setFlags": [
                    "conscience_minus"
                ]
            }
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "right": "assets/images/characters/dain_firm.png"
        }
    },
    "after3_confront_admit": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_admit_b",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "after3_confront_admit_b": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_admit_2",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "after3_confront_admit_2": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_admit_3",
        "characters": {
            "left": "assets/images/characters/seyoun_cry.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "after3_confront_admit_3": {
        "routeBeforeRender": true,
        "next": "after3_confront_admit_4"
    },
    "after3_confront_admit_4": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_admit_4_b",
        "characters": {
            "left": "assets/images/characters/seyoun_betrayed.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "after3_confront_admit_4_b": {
        "background": "assets/images/background/school_hallway.png",
        "next": "after3_confront_admit_5",
        "character": "assets/images/characters/seyoun_sad.png"
    },
    "after3_confront_admit_5": {
        "background": "assets/images/background/school_hallway.png",
        "next": "after3_confront_admit_6",
        "character": "assets/images/characters/seyoun_sad.png"
    },
    "after3_confront_admit_6": {
        "next": "after3_confront_end",
        "routeBeforeRender": true
    },
    "after3_confront_excuse": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_excuse_b",
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "after3_confront_excuse_b": {
        "next": "after3_confront_excuse_2",
        "routeBeforeRender": true
    },
    "after3_confront_excuse_2": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_excuse_2_b",
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "after3_confront_excuse_2_b": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_end",
        "characters": {
            "center": "assets/images/characters/seyoun_angry.png"
        }
    },
    "after3_confront_lie_b": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_lie",
        "characters": {
            "left": "assets/images/characters/seyoun_firm.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "after3_confront_lie": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_lie_dain_leave",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "right": "assets/images/characters/dain_betrayed.png"
        }
    },
    "after3_confront_lie_dain_leave": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_lie_2",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png"
        }
    },
    "after3_confront_lie_2": {
        "background": "assets/images/background/school_stairwell.png",
        "next": "after3_confront_lie_2_b",
        "character": "assets/images/characters/seyoun_cold.png"
    },
    "after3_confront_lie_2_b": {
        "next": "after3_confront_end",
        "routeBeforeRender": true
    },
    "after3_confront_end": {
        "background": "assets/images/background/school_hallway.png",
        "next": "after3_final",
        "character": "assets/images/characters/seyoun_back.png"
    },
    "after3_confront_sy_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "bgm": "none",
        "bgmFadeOut": 1,
        "ambient": "none",
        "setFlags": [
            "day3_caught_multiple_dates"
        ],
        "next": "after3_confront_sy_2"
    },
    "after3_confront_sy_2": {
        "background": "assets/images/background/school_stairwell.png",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "right": "assets/images/characters/yuna_cold.png"
        },
        "bgm": "mystery.mp3",
        "sfx": "synth:door",
        "next": "after3_confront_sy_3"
    },
    "after3_confront_sy_3": {
        "background": "assets/images/background/school_stairwell.png",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "right": "assets/images/characters/yuna_betrayed.png"
        },
        "next": "after3_confront_sy_4"
    },
    "after3_confront_sy_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after3_final"
    },
    "after3_confront_dy_1": {
        "background": "assets/images/background/school_hallway.png",
        "characters": {
            "left": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_firm.png"
        },
        "bgm": "none",
        "bgmFadeOut": 1,
        "ambient": "none",
        "setFlags": [
            "day3_caught_multiple_dates"
        ],
        "branches": [
            {
                "condition": "dain_trust_deep",
                "next": "after3_confront_dy_2_knee"
            },
            {
                "condition": "dain_pity_broken || told_about_dain_knee",
                "next": "after3_confront_dy_2_broken"
            },
            {
                "next": "after3_confront_dy_2"
            }
        ]
    },
    "after3_confront_dy_2_knee": {
        "background": "assets/images/background/school_stairwell.png",
        "characters": {
            "left": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_pain.png"
        },
        "bgm": "mystery.mp3",
        "sfx": "synth:door",
        "next": "after3_confront_dy_3"
    },
    "after3_confront_dy_2_broken": {
        "background": "assets/images/background/school_stairwell.png",
        "characters": {
            "left": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_betrayed.png"
        },
        "bgm": "mystery.mp3",
        "sfx": "synth:door",
        "next": "after3_confront_dy_3"
    },
    "after3_confront_dy_2": {
        "background": "assets/images/background/school_stairwell.png",
        "characters": {
            "left": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_sad.png"
        },
        "bgm": "mystery.mp3",
        "sfx": "synth:door",
        "next": "after3_confront_dy_3"
    },
    "after3_confront_dy_3": {
        "background": "assets/images/background/school_stairwell.png",
        "characters": {
            "left": "assets/images/characters/yuna_betrayed.png",
            "right": "assets/images/characters/dain_firm.png"
        },
        "next": "after3_confront_dy_4"
    },
    "after3_confront_dy_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after3_final"
    },
    "after3_final": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after3_group_route_check"
    },
    "after3_group_route_check": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "homeroom_route_unlocked",
                "next": "after3_group_teacher_companion"
            },
            {
                "condition": "nurse_route_unlocked",
                "next": "after3_group_nurse_companion"
            },
            {
                "next": "haeun_check"
            }
        ]
    },
    "after3_group_teacher_companion": {
        "background": "assets/images/background/school_event_classroom.png",
        "character": null,
        "type": "group_free_talk",
        "groupMode": "route_social",
        "dynamicGroupName": true,
        "groupParticipants": {
            "strategy": "focus_with_highest_other_affinity",
            "focus": "Teacher",
            "tiePriority": [
                "Seoyeon",
                "Yuna",
                "Dain",
                "Nurse"
            ]
        },
        "maxTurns": 3,
        "next": "after3_group_return",
        "isRemote": false
    },
    "after3_group_nurse_companion": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "type": "group_free_talk",
        "groupMode": "route_social",
        "dynamicGroupName": true,
        "groupParticipants": {
            "strategy": "focus_with_highest_other_affinity",
            "focus": "Nurse",
            "tiePriority": [
                "Dain",
                "Seoyeon",
                "Yuna",
                "Teacher"
            ]
        },
        "maxTurns": 3,
        "next": "after3_group_return",
        "isRemote": false
    },
    "after3_group_return": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "backgroundVariant": "lights-off",
        "next": "haeun_check"
    },
    "haeun_check": {
        "branches": [
            {
                "condition": "seoyeon_day3_event",
                "next": "haeun_warn_1"
            },
            {
                "next": "minsu_d3_check"
            }
        ],
        "routeBeforeRender": true
    },
    "minsu_d3_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "harem_seed",
                "next": "night3_start"
            },
            {
                "condition": "day3_has_multiple_dates",
                "next": "minsu_d3_1"
            },
            {
                "next": "night3_start"
            }
        ]
    },
    "minsu_d3_1": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "minsu_d3_2"
    },
    "minsu_d3_2": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_worried.png",
        "next": "minsu_d3_3"
    },
    "minsu_d3_3": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_worried.png",
        "next": "minsu_d3_4"
    },
    "minsu_d3_4": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_d3_4_first"
            },
            {
                "condition": "chose_seoyeon_lunch2 && chose_seo_after2",
                "next": "minsu_d3_4_first"
            },
            {
                "condition": "chose_dain_lunch2 && chose_dain_after2",
                "next": "minsu_d3_4_first"
            },
            {
                "condition": "chose_yuna_lunch2 && chose_yuna_after2",
                "next": "minsu_d3_4_first"
            },
            {
                "next": "minsu_d3_4_established"
            }
        ]
    },
    "minsu_d3_4_established": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_thinking.png",
        "next": "minsu_d3_5"
    },
    "minsu_d3_4_first": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_thinking.png",
        "next": "minsu_d3_5"
    },
    "minsu_d3_5": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_worried.png",
        "next": "minsu_d3_5b"
    },
    "minsu_d3_5b": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "minsu_d3_6",
        "routeBeforeRender": true
    },
    "minsu_d3_6": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "minsu_d3_6b"
    },
    "minsu_d3_6b": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_firm.png",
        "next": "minsu_d3_7"
    },
    "minsu_d3_7": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_firm.png",
        "next": "minsu_d3_8"
    },
    "minsu_d3_8": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_sad.png",
        "next": "minsu_d3_9"
    },
    "minsu_d3_9": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "minsu_d3_10",
        "routeBeforeRender": true
    },
    "minsu_d3_10": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_soft_smile.png",
        "next": "night3_start"
    },
    "haeun_warn_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "haeun_warn_1_b",
        "routeBeforeRender": true
    },
    "haeun_warn_1_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_normal.png",
        "next": "haeun_warn_2"
    },
    "haeun_warn_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_normal.png",
        "next": "haeun_warn_2_b"
    },
    "haeun_warn_2_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_normal.png",
        "next": "haeun_warn_3"
    },
    "haeun_warn_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_awkward.png",
        "next": "haeun_warn_3_b"
    },
    "haeun_warn_3_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_3_c"
    },
    "haeun_warn_3_c": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_4"
    },
    "haeun_warn_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_sad.png",
        "next": "haeun_warn_4b"
    },
    "haeun_warn_4b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_5"
    },
    "haeun_warn_5": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_5b",
        "routeBeforeRender": true
    },
    "haeun_warn_5b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_5c"
    },
    "haeun_warn_5c": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_5c_b",
        "routeBeforeRender": true
    },
    "haeun_warn_5c_b": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "seo_pity_broken",
                "next": "haeun_warn_5d_broken"
            },
            {
                "condition": "day3_caught_multiple_dates",
                "next": "haeun_warn_5d_broken"
            },
            {
                "next": "haeun_warn_6"
            }
        ]
    },
    "haeun_warn_5d_broken": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_6"
    },
    "haeun_warn_6": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "haeun_warn_6_b"
    },
    "haeun_warn_6_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "haeun_cheer_1",
        "routeBeforeRender": true
    },
    "haeun_cheer_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_normal.png",
        "next": "haeun_cheer_choice"
    },
    "haeun_cheer_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_soft_smile.png",
        "choices": [
            {
                "next": "haeun_cheer_up",
                "stats": {
                    "Haeun": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "haeun_cheer_down",
                "stats": {
                    "Haeun": {
                        "affinity": -1
                    }
                }
            },
            {
                "next": "haeun_cheer_up",
                "stats": {
                    "Haeun": {
                        "affinity": 1
                    }
                }
            },
            {
                "next": "haeun_cheer_down",
                "stats": {
                    "Haeun": {
                        "affinity": -1
                    }
                }
            }
        ]
    },
    "haeun_cheer_up": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_relieved.png",
        "next": "haeun_warn_7",
        "setFlags": [
            "haeun_cheer_seen"
        ]
    },
    "haeun_cheer_down": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_7",
        "setFlags": [
            "haeun_cheer_seen"
        ]
    },
    "haeun_warn_7": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_7_c"
    },
    "haeun_warn_7_c": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "haeun_freetalk"
    },
    "haeun_freetalk": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "type": "free_talk",
        "maxTurns": 5,
        "next": "haeun_affinity_check",
        "forcedSexualViolationNext": "haeun_warn_8b",
        "isRemote": false
    },
    "haeun_affinity_check": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "routeBeforeRender": true,
        "affinityChar": "Haeun",
        "affinityBranches": [
            {
                "minAffinity": 8,
                "next": "haeun_affinity_high_1"
            },
            {
                "minAffinity": 0,
                "next": "haeun_affinity_neutral_1"
            },
            {
                "minAffinity": -100,
                "next": "haeun_affinity_low_1"
            }
        ],
        "next": "haeun_affinity_low_1"
    },
    "haeun_affinity_high_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_relieved.png",
        "next": "haeun_affinity_high_2"
    },
    "haeun_affinity_high_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_relieved.png",
        "next": "haeun_warn_7_d"
    },
    "haeun_affinity_neutral_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_affinity_neutral_2"
    },
    "haeun_affinity_neutral_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "haeun_warn_7_d"
    },
    "haeun_affinity_low_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_cold.png",
        "next": "haeun_affinity_low_2"
    },
    "haeun_affinity_low_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "haeun_warn_7_d"
    },
    "haeun_warn_7_d": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "seo_pity_broken",
                "next": "haeun_warn_8_broken"
            },
            {
                "condition": "day3_caught_multiple_dates",
                "next": "haeun_warn_8_broken"
            },
            {
                "next": "haeun_warn_8"
            }
        ]
    },
    "haeun_warn_8_broken": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "haeun_warn_8b"
    },
    "haeun_warn_8": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "haeun_warn_8b"
    },
    "haeun_warn_8b": {
        "background": "assets/images/background/school.png",
        "character": null,
        "next": "minsu_d3_check"
    },
    "after3_rival_seo_cool": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after3_rival_seo_done"
    },
    "after3_rival_seo_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after3_rival_seo_done"
    },
    "after3_rival_dain_cool": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after3_rival_dain_done"
    },
    "after3_rival_dain_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after3_rival_dain_done"
    },
    "after3_rival_yuna_cool": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "after3_rival_yuna_done"
    },
    "after3_rival_yuna_neg": {
        "background": "assets/images/background/library_old.png",
        "character": null,
        "next": "after3_rival_yuna_done"
    },
    "after3_seo_neg_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_angry.png",
        "clearFlags": [
            "route_seoyeon",
            "accepted_seoyeon_date"
        ],
        "setFlags": [
            "day3_kept_distance"
        ],
        "next": "after3_final",
        "timeOfDay": "sunset"
    },
    "after3_yuna_neg_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_bored.png",
        "clearFlags": [
            "route_yuna",
            "accepted_yuna_date"
        ],
        "setFlags": [
            "day3_kept_distance"
        ],
        "next": "after3_final",
        "backgroundVariant": "lights-off"
    },
    "after3_dain_neg_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "clearFlags": [
            "route_dain",
            "accepted_dain_date"
        ],
        "setFlags": [
            "day3_kept_distance"
        ],
        "next": "after3_final",
        "timeOfDay": "day"
    },
    "after3_seo_skip": {
        "background": "assets/images/background/student_room.png",
        "character": null,
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "after3_seo_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after3_seo_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after3_seo_neg_1"
            }
        ],
        "next": "after3_seo_neg_1",
        "timeOfDay": "sunset"
    },
    "after3_yuna_skip": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "after3_yuna_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after3_yuna_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after3_yuna_neg_1"
            }
        ],
        "next": "after3_yuna_neg_1"
    },
    "after3_dain_skip": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "after3_dain_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after3_dain_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after3_dain_neg_1"
            }
        ],
        "next": "after3_dain_neg_1",
        "timeOfDay": "day"
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day3_3_afterschool",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[3], scenes);
})();
