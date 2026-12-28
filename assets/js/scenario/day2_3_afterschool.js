/**
 * ============================================================================
 * CUPID - day2_3_afterschool
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[2]) SCENARIO[2] = {};

(() => {
    const scenes = {
    "after2_start": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "next": "after2_msg_dain"
    },
    "after2_msg_dain": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "next": "after2_msg_seo"
    },
    "after2_msg_seo": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        },
        "next": "after2_msg_yuna"
    },
    "after2_msg_yuna": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "branches": [
            {
                "condition": "nurse_day1 && day2_pe_done",
                "next": "after2_nurse_transition"
            },
            {
                "condition": "nurse_day1",
                "next": "after2_nurse_nope_transition"
            },
            {
                "next": "after2_choice"
            }
        ]
    },
    "after2_nurse_transition": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "hidden_nurse_d2_1"
    },
    "after2_nurse_nope_transition": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "hidden_nurse_d2_nope_1"
    },
    "hidden_nurse_d2_nope_1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "affinityGuard": {
            "character": "Nurse",
            "minAffinity": 0,
            "fallback": "hidden_nurse_d2_skip"
        },
        "next": "hidden_nurse_d2_nope_2"
    },
    "hidden_nurse_d2_nope_2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "hidden_nurse_d2_nope_3"
    },
    "hidden_nurse_d2_nope_3": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d2_nope_4"
    },
    "hidden_nurse_d2_nope_4": {
        "routeBeforeRender": true,
        "next": "hidden_nurse_d2_nope_5"
    },
    "hidden_nurse_d2_nope_5": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "hidden_nurse_d2_choice1"
    },
    "hidden_nurse_d2_1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "affinityGuard": {
            "character": "Nurse",
            "minAffinity": 0,
            "fallback": "hidden_nurse_d2_skip"
        },
        "next": "hidden_nurse_d2_2"
    },
    "hidden_nurse_d2_2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_surprised.png",
        "next": "hidden_nurse_d2_3"
    },
    "hidden_nurse_d2_3": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d2_4"
    },
    "hidden_nurse_d2_4": {
        "routeBeforeRender": true,
        "next": "hidden_nurse_d2_5"
    },
    "hidden_nurse_d2_5": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "hidden_nurse_d2_choice1"
    },
    "hidden_nurse_d2_choice1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "choices": [
            {
                "next": "hidden_nurse_d2_choice1_a",
                "stats": {
                    "Nurse": {
                        "affinity": 5
                    }
                }
            },
            {
                "next": "hidden_nurse_d2_choice1_b",
                "stats": {
                    "Nurse": {
                        "affinity": -2
                    }
                }
            },
            {
                "next": "hidden_nurse_d2_choice1_c",
                "stats": {
                    "Nurse": {
                        "affinity": -4
                    }
                }
            },
            {
                "next": "hidden_nurse_d2_choice1_d",
                "stats": {
                    "Nurse": {
                        "affinity": -6
                    }
                }
            }
        ]
    },
    "hidden_nurse_d2_choice1_a": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_proud.png",
        "branches": [
            {
                "condition": "day2_pe_done",
                "next": "hidden_nurse_d2_6"
            },
            {
                "next": "hidden_nurse_d2_nope_6"
            }
        ]
    },
    "hidden_nurse_d2_choice1_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_dry_smile.png",
        "branches": [
            {
                "condition": "day2_pe_done",
                "next": "hidden_nurse_d2_6"
            },
            {
                "next": "hidden_nurse_d2_nope_6"
            }
        ]
    },
    "hidden_nurse_d2_choice1_c": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "branches": [
            {
                "condition": "day2_pe_done",
                "next": "hidden_nurse_d2_6"
            },
            {
                "next": "hidden_nurse_d2_nope_6"
            }
        ]
    },
    "hidden_nurse_d2_choice1_d": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "branches": [
            {
                "condition": "day2_pe_done",
                "next": "hidden_nurse_d2_6"
            },
            {
                "next": "hidden_nurse_d2_nope_6"
            }
        ]
    },
    "hidden_nurse_d2_nope_6": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d2_nope_7"
    },
    "hidden_nurse_d2_nope_7": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "hidden_nurse_d2_choice2"
    },
    "hidden_nurse_d2_6": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d2_7"
    },
    "hidden_nurse_d2_7": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "hidden_nurse_d2_choice2"
    },
    "hidden_nurse_d2_choice2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "choices": [
            {
                "next": "hidden_nurse_d2_choice2_a",
                "stats": {
                    "Nurse": {
                        "affinity": 6
                    }
                }
            },
            {
                "next": "hidden_nurse_d2_choice2_evade",
                "stats": {
                    "Nurse": {
                        "affinity": -3
                    }
                }
            },
            {
                "next": "hidden_nurse_d2_choice2_b",
                "stats": {
                    "Nurse": {
                        "affinity": -4
                    }
                }
            },
            {
                "next": "hidden_nurse_d2_choice2_b",
                "stats": {
                    "Nurse": {
                        "affinity": -5
                    }
                }
            }
        ]
    },
    "hidden_nurse_d2_choice2_a": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day2_pe_done",
                "next": "hidden_nurse_d2_choice2_a_pe"
            },
            {
                "next": "hidden_nurse_d2_choice2_a_nope"
            }
        ]
    },
    "hidden_nurse_d2_choice2_a_pe": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_shy.png",
        "next": "hidden_nurse_d2_8"
    },
    "hidden_nurse_d2_choice2_a_nope": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_shy.png",
        "next": "hidden_nurse_d2_8"
    },
    "hidden_nurse_d2_choice2_evade": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_dry_smile.png",
        "next": "hidden_nurse_d2_8"
    },
    "hidden_nurse_d2_choice2_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "hidden_nurse_d2_8"
    },
    "hidden_nurse_d2_8": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d2_9"
    },
    "hidden_nurse_d2_9": {
        "setFlags": [
            "nurse_day2"
        ],
        "next": "hidden_nurse_d2_freetalk",
        "routeBeforeRender": true
    },
    "hidden_nurse_d2_freetalk": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "after2_choice",
        "isRemote": false
    },
    "hidden_nurse_d2_skip": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "affinityChar": "Nurse",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": -19,
                "next": "hidden_nurse_d2_low"
            },
            {
                "minAffinity": -100,
                "next": "hidden_nurse_d2_neg"
            }
        ],
        "next": "hidden_nurse_d2_neg"
    },
    "hidden_nurse_d2_low": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "after2_choice"
    },
    "hidden_nurse_d2_neg": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_cold.png",
        "next": "after2_choice"
    },
    "after2_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "choices": [
            {
                "next": "after2_dain_1"
            },
            {
                "next": "after2_seo_1"
            },
            {
                "next": "after2_yuna_1"
            }
        ]
    },
    "after2_dain_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_active.png",
        "bgm": "daily2.mp3",
        "stats": {
            "Dain": {
                "affinity": 3
            }
        },
        "next": "after2_dain_tone"
    },
    "after2_dain_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_laugh.png",
        "setFlags": [
            "chose_dain_after2"
        ],
        "next": "after2_dain_3"
    },
    "after2_dain_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after2_dain_4"
    },
    "after2_dain_4": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_dain_5"
    },
    "after2_dain_5": {
        "routeBeforeRender": true,
        "next": "after2_dain_6"
    },
    "after2_dain_6": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_active.png",
        "next": "after2_dain_7"
    },
    "after2_dain_7": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after2_dain_8"
    },
    "after2_dain_8": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_dain_9"
    },
    "after2_dain_9": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after2_dain_9_b"
    },
    "after2_dain_9_b": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "after2_dain_9_c"
    },
    "after2_dain_9_c": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_active.png",
        "next": "after2_dain_9_d"
    },
    "after2_dain_9_d": {
        "routeBeforeRender": true,
        "next": "after2_dain_9_e"
    },
    "after2_dain_9_e": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_active.png",
        "next": "after2_dain_9_f"
    },
    "after2_dain_9_f": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "after2_dain_12"
    },
    "after2_dain_12": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_laugh.png",
        "bgm": "daily.mp3",
        "next": "after2_dain_13"
    },
    "after2_dain_13": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_dain_14"
    },
    "after2_dain_14": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "after2_dain_15"
    },
    "after2_dain_15": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after2_dain_16"
    },
    "after2_dain_16": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_smile.png",
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_dain_skinship_1"
            },
            {
                "minAffinity": -100,
                "next": "after2_dain_freetalk"
            }
        ],
        "next": "after2_dain_freetalk"
    },
    "after2_dain_skinship_1": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_dain_skinship_2"
    },
    "after2_dain_skinship_2": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after2_dain_skinship_3"
    },
    "after2_dain_skinship_3": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after2_dain_freetalk"
    },
    "after2_dain_freetalk": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_normal.png",
        "branches": [
            {
                "condition": "chose_dain_lunch",
                "next": "after2_dain_end"
            },
            {
                "next": "after2_dain_end_b"
            }
        ]
    },
    "after2_dain_end": {
        "next": "after2_dain_end_b",
        "routeBeforeRender": true
    },
    "after2_dain_end_b": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_dain_end_2"
    },
    "after2_dain_end_2": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_smirk.png",
        "next": "after2_dain_end_2b"
    },
    "after2_dain_end_2b": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_dain_end_2c"
    },
    "after2_dain_end_2c": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_pout.png",
        "next": "after2_dain_end_2d"
    },
    "after2_dain_end_2d": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after2_dain_end_3"
    },
    "after2_dain_end_3": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "after2_dain_end_3b"
    },
    "after2_dain_end_3b": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "after2_dain_end_3c"
    },
    "after2_dain_end_3c": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_worried.png",
        "next": "after2_dain_end_3d"
    },
    "after2_dain_end_3d": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "after2_dain_end_3e"
    },
    "after2_dain_end_3e": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after2_dain_rival_seo_check"
    },
    "after2_dain_rival_seo_check": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_dain_rival_seo_high"
            },
            {
                "minAffinity": 10,
                "next": "after2_dain_rival_seo_mid"
            },
            {
                "minAffinity": 0,
                "next": "after2_dain_rival_seo_low"
            },
            {
                "minAffinity": -19,
                "next": "after2_dain_rival_seo_low"
            },
            {
                "minAffinity": -100,
                "next": "after2_dain_rival_seo_neg"
            }
        ],
        "next": "after2_dain_rival_seo_low",
        "routeBeforeRender": true
    },
    "after2_dain_rival_seo_high": {
        "background": "assets/images/background/snack_shop.webp",
        "character": null,
        "stats": {
            "Seoyeon": {
                "affinity": -5
            }
        },
        "next": "after2_dain_rival_yuna_check",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_sad.png",
                "opacity": 0.35
            }
        }
    },
    "after2_dain_rival_seo_mid": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/seyoun_normal.png",
        "stats": {
            "Seoyeon": {
                "affinity": -2
            }
        },
        "next": "after2_dain_rival_yuna_check"
    },
    "after2_dain_rival_seo_low": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_dain_rival_yuna_check"
    },
    "after2_dain_rival_yuna_check": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_dain_rival_yuna_high"
            },
            {
                "minAffinity": 10,
                "next": "after2_dain_rival_yuna_mid"
            },
            {
                "minAffinity": 0,
                "next": "after2_dain_rival_yuna_low"
            },
            {
                "minAffinity": -19,
                "next": "after2_dain_rival_yuna_low"
            },
            {
                "minAffinity": -100,
                "next": "after2_dain_rival_yuna_neg"
            }
        ],
        "next": "after2_dain_rival_yuna_low",
        "routeBeforeRender": true
    },
    "after2_dain_rival_yuna_high": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "stats": {
            "Yuna": {
                "affinity": -5
            }
        },
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_dain_companion"
            }
        ],
        "next": "after2_group_dain_companion"
    },
    "after2_dain_rival_yuna_mid": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": -2
            }
        },
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_dain_companion"
            }
        ],
        "next": "after2_group_dain_companion"
    },
    "after2_dain_rival_yuna_low": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_dain_companion"
            }
        ],
        "next": "after2_group_dain_companion"
    },
    "after2_group_dain_companion": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "type": "group_free_talk",
        "groupMode": "route_rivalry",
        "dynamicGroupName": true,
        "groupParticipants": {
            "strategy": "focus_with_highest_other_affinity",
            "focus": "Dain",
            "tiePriority": [
                "Yuna",
                "Seoyeon"
            ]
        },
        "maxTurns": 3,
        "next": "after2_group_return",
        "isRemote": false
    },
    "after2_seo_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_tired.png",
        "bgm": "sunset1.mp3",
        "setFlags": [],
        "stats": {
            "Seoyeon": {
                "affinity": 3
            }
        },
        "next": "after2_seo_tone"
    },
    "after2_seo_2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_relieved.png",
        "next": "after2_seo_3",
        "setFlags": [
            "chose_seo_after2"
        ]
    },
    "after2_seo_3": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "after2_seo_4"
    },
    "after2_seo_4": {
        "routeBeforeRender": true,
        "next": "after2_seo_4_b"
    },
    "after2_seo_4_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "after2_seo_5"
    },
    "after2_seo_5": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_6"
    },
    "after2_seo_6": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_6_b"
    },
    "after2_seo_6_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_7"
    },
    "after2_seo_7": {
        "next": "after2_seo_8",
        "routeBeforeRender": true
    },
    "after2_seo_8": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_8a2"
    },
    "after2_seo_8a2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_8a3"
    },
    "after2_seo_8a3": {
        "routeBeforeRender": true,
        "next": "after2_seo_8a4"
    },
    "after2_seo_8a4": {
        "routeBeforeRender": true,
        "next": "after2_seo_8b"
    },
    "after2_seo_8b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_8b2"
    },
    "after2_seo_8b2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_8b3"
    },
    "after2_seo_8b3": {
        "routeBeforeRender": true,
        "next": "after2_seo_8b4"
    },
    "after2_seo_8b4": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_8b4_b"
    },
    "after2_seo_8b4_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_choice1"
    },
    "after2_seo_choice1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_tired.png",
        "choices": [
            {
                "next": "after2_seo_sunset_joke",
                "stats": {
                    "Seoyeon": {
                        "affinity": 4
                    }
                }
            },
            {
                "next": "after2_seo_neck_worry",
                "stats": {
                    "Seoyeon": {
                        "affinity": -3
                    }
                }
            },
            {
                "next": "after2_seo_neck_takeover",
                "stats": {
                    "Seoyeon": {
                        "affinity": -4
                    }
                }
            },
            {
                "next": "after2_seo_neck_tomorrow",
                "stats": {
                    "Seoyeon": {
                        "affinity": -5
                    }
                }
            }
        ]
    },
    "after2_seo_neck_takeover": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "next": "after2_seo_9"
    },
    "after2_seo_neck_tomorrow": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "next": "after2_seo_9"
    },
    "after2_seo_sunset_joke": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_very_shy.png",
        "next": "after2_seo_sunset_joke_b"
    },
    "after2_seo_sunset_joke_b": {
        "next": "after2_seo_sunset_react",
        "routeBeforeRender": true
    },
    "after2_seo_sunset_react": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_very_shy.png",
        "next": "after2_seo_sunset_react_b"
    },
    "after2_seo_sunset_react_b": {
        "next": "after2_seo_9",
        "routeBeforeRender": true
    },
    "after2_seo_neck_worry": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_tired.png",
        "next": "after2_seo_neck_react"
    },
    "after2_seo_neck_react": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_tired.png",
        "next": "after2_seo_neck_react_b"
    },
    "after2_seo_neck_react_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_neck_react_c"
    },
    "after2_seo_neck_react_c": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_neck_touch"
    },
    "after2_seo_neck_touch": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 30,
                "next": "after2_seo_neck_high"
            },
            {
                "minAffinity": 0,
                "next": "after2_seo_neck_low"
            },
            {
                "minAffinity": -19,
                "next": "after2_seo_neck_low"
            },
            {
                "minAffinity": -100,
                "next": "after2_seo_neck_neg"
            }
        ],
        "next": "after2_seo_neck_low"
    },
    "after2_seo_neck_high": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_neck_high_b"
    },
    "after2_seo_neck_high_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "after2_seo_neck_high_c"
    },
    "after2_seo_neck_high_c": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_neck_high_2"
    },
    "after2_seo_neck_high_2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_neck_high_2_b"
    },
    "after2_seo_neck_high_2_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_9"
    },
    "after2_seo_neck_low": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_neck_low_b"
    },
    "after2_seo_neck_low_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_neck_low_c"
    },
    "after2_seo_neck_low_c": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_worried.png",
        "next": "after2_seo_neck_low_2"
    },
    "after2_seo_neck_low_2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_9"
    },
    "after2_seo_9": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 20,
                "next": "after2_seo_choice2"
            },
            {
                "minAffinity": 0,
                "next": "after2_seo_leave"
            },
            {
                "minAffinity": -19,
                "next": "after2_seo_leave"
            },
            {
                "minAffinity": -100,
                "next": "after2_seo_leave"
            }
        ],
        "next": "after2_seo_leave"
    },
    "after2_seo_choice2": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "choices": [
            {
                "next": "after2_seo_stay",
                "stats": {
                    "Seoyeon": {
                        "affinity": 4
                    }
                }
            },
            {
                "next": "after2_seo_leave",
                "stats": {
                    "Seoyeon": {
                        "affinity": 0
                    }
                }
            },
            {
                "next": "after2_seo_choice2_trap",
                "stats": {
                    "Seoyeon": {
                        "affinity": -3
                    }
                }
            }
        ]
    },
    "after2_seo_choice2_trap": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "next": "after2_seo_leave"
    },
    "after2_seo_stay": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_stay_2"
    },
    "after2_seo_stay_2": {
        "routeBeforeRender": true,
        "next": "after2_seo_stay_3"
    },
    "after2_seo_stay_3": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_dry_smile.png",
        "next": "after2_seo_stay_3b"
    },
    "after2_seo_stay_3b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_stay_3c"
    },
    "after2_seo_stay_3c": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "after2_seo_end"
    },
    "after2_seo_leave": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_seo_end"
            }
        ]
    },
    "after2_seo_end": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_seo_skinship_1"
            },
            {
                "minAffinity": -100,
                "next": "after2_seo_rival_dain_check"
            }
        ],
        "next": "after2_seo_rival_dain_check",
        "routeBeforeRender": true
    },
    "after2_seo_skinship_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_skinship_2"
    },
    "after2_seo_skinship_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_skinship_3"
    },
    "after2_seo_skinship_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after2_seo_rival_dain_check"
    },
    "after2_seo_rival_dain_check": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_seo_rival_dain_high"
            },
            {
                "minAffinity": 10,
                "next": "after2_seo_rival_dain_mid"
            },
            {
                "minAffinity": 0,
                "next": "after2_seo_rival_dain_low"
            },
            {
                "minAffinity": -19,
                "next": "after2_seo_rival_dain_low"
            },
            {
                "minAffinity": -100,
                "next": "after2_seo_rival_dain_neg"
            }
        ],
        "next": "after2_seo_rival_dain_low",
        "routeBeforeRender": true
    },
    "after2_seo_rival_dain_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_sad.png",
        "stats": {
            "Dain": {
                "affinity": -5
            }
        },
        "next": "after2_seo_rival_yuna_check"
    },
    "after2_seo_rival_dain_mid": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_normal.png",
        "stats": {
            "Dain": {
                "affinity": -2
            }
        },
        "next": "after2_seo_rival_yuna_check"
    },
    "after2_seo_rival_dain_low": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_seo_rival_yuna_check"
    },
    "after2_seo_rival_yuna_check": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_seo_rival_yuna_high"
            },
            {
                "minAffinity": 10,
                "next": "after2_seo_rival_yuna_mid"
            },
            {
                "minAffinity": 0,
                "next": "after2_seo_rival_yuna_low"
            },
            {
                "minAffinity": -19,
                "next": "after2_seo_rival_yuna_low"
            },
            {
                "minAffinity": -100,
                "next": "after2_seo_rival_yuna_neg"
            }
        ],
        "next": "after2_seo_rival_yuna_low",
        "routeBeforeRender": true
    },
    "after2_seo_rival_yuna_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/yuna_sad.png",
        "stats": {
            "Yuna": {
                "affinity": -5
            }
        },
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_seoyeon_companion"
            }
        ],
        "next": "after2_group_seoyeon_companion"
    },
    "after2_seo_rival_yuna_mid": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": -2
            }
        },
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_seoyeon_companion"
            }
        ],
        "next": "after2_group_seoyeon_companion"
    },
    "after2_seo_rival_yuna_low": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_seoyeon_companion"
            }
        ],
        "next": "after2_group_seoyeon_companion"
    },
    "after2_group_seoyeon_companion": {
        "background": "assets/images/background/student_room.png",
        "character": null,
        "type": "group_free_talk",
        "groupMode": "route_rivalry",
        "dynamicGroupName": true,
        "groupParticipants": {
            "strategy": "focus_with_highest_other_affinity",
            "focus": "Seoyeon",
            "tiePriority": [
                "Dain",
                "Yuna"
            ]
        },
        "maxTurns": 3,
        "next": "after2_group_return",
        "isRemote": false
    },
    "after2_yuna_1": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": null,
        "bgm": "night1.mp3",
        "next": "after2_yuna_1_b"
    },
    "after2_yuna_1_b": {
        "routeBeforeRender": true,
        "next": "after2_yuna_2"
    },
    "after2_yuna_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": 3
            }
        },
        "next": "after2_yuna_tone",
        "setFlags": [
            "visited_yuna_hideout"
        ]
    },
    "after2_yuna_2_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "setFlags": [
            "chose_yuna_after2"
        ],
        "next": "after2_yuna_3"
    },
    "after2_yuna_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_surprised.png",
        "next": "after2_yuna_4"
    },
    "after2_yuna_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after2_yuna_5"
    },
    "after2_yuna_5": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_pout.png",
        "next": "after2_yuna_6"
    },
    "after2_yuna_6": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after2_yuna_7"
    },
    "after2_yuna_7": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after2_yuna_8"
    },
    "after2_yuna_8": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_8b"
    },
    "after2_yuna_8b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_8c"
    },
    "after2_yuna_8c": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "after2_yuna_8d"
    },
    "after2_yuna_8d": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after2_yuna_choice_pre1"
    },
    "after2_yuna_choice_pre1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after2_yuna_choice_pre2"
    },
    "after2_yuna_choice_pre2": {
        "routeBeforeRender": true,
        "next": "after2_yuna_choice_pre3"
    },
    "after2_yuna_choice_pre3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after2_yuna_choice_pre3_b"
    },
    "after2_yuna_choice_pre3_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_choice"
    },
    "after2_yuna_choice": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "choices": [
            {
                "next": "after2_yuna_everyday",
                "stats": {
                    "Yuna": {
                        "affinity": 6
                    }
                }
            },
            {
                "next": "after2_yuna_quiet",
                "stats": {
                    "Yuna": {
                        "affinity": 4
                    }
                }
            },
            {
                "next": "after2_yuna_trap",
                "stats": {
                    "Yuna": {
                        "affinity": -3
                    }
                }
            }
        ]
    },
    "after2_yuna_everyday": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_everyday_b"
    },
    "after2_yuna_everyday_b": {
        "routeBeforeRender": true,
        "next": "after2_yuna_everyday_react"
    },
    "after2_yuna_everyday_react": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_everyday_react_b"
    },
    "after2_yuna_everyday_react_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_end"
    },
    "after2_yuna_quiet": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "after2_yuna_quiet_react"
    },
    "after2_yuna_quiet_react": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "after2_yuna_end"
    },
    "after2_yuna_trap": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after2_yuna_trap_react"
    },
    "after2_yuna_trap_react": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after2_yuna_rival_dain_check"
    },
    "after2_yuna_end": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_yuna_skinship_1"
            },
            {
                "minAffinity": -100,
                "next": "after2_yuna_rival_dain_check"
            }
        ],
        "next": "after2_yuna_rival_dain_check"
    },
    "after2_yuna_skinship_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_skinship_2"
    },
    "after2_yuna_skinship_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after2_yuna_skinship_3"
    },
    "after2_yuna_skinship_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after2_yuna_rival_dain_check"
    },
    "after2_yuna_rival_dain_check": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_yuna_rival_dain_high"
            },
            {
                "minAffinity": 10,
                "next": "after2_yuna_rival_dain_mid"
            },
            {
                "minAffinity": 0,
                "next": "after2_yuna_rival_dain_low"
            },
            {
                "minAffinity": -19,
                "next": "after2_yuna_rival_dain_low"
            },
            {
                "minAffinity": -100,
                "next": "after2_yuna_rival_dain_neg"
            }
        ],
        "next": "after2_yuna_rival_dain_low",
        "routeBeforeRender": true
    },
    "after2_yuna_rival_dain_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_sad.png",
        "stats": {
            "Dain": {
                "affinity": -5
            }
        },
        "next": "after2_yuna_rival_seo_check"
    },
    "after2_yuna_rival_dain_mid": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_normal.png",
        "stats": {
            "Dain": {
                "affinity": -2
            }
        },
        "next": "after2_yuna_rival_seo_check"
    },
    "after2_yuna_rival_dain_low": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after2_yuna_rival_seo_check"
    },
    "after2_yuna_rival_seo_check": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 25,
                "next": "after2_yuna_rival_seo_high"
            },
            {
                "minAffinity": 10,
                "next": "after2_yuna_rival_seo_mid"
            },
            {
                "minAffinity": 0,
                "next": "after2_yuna_rival_seo_low"
            },
            {
                "minAffinity": -19,
                "next": "after2_yuna_rival_seo_low"
            },
            {
                "minAffinity": -100,
                "next": "after2_yuna_rival_seo_neg"
            }
        ],
        "next": "after2_yuna_rival_seo_low",
        "routeBeforeRender": true
    },
    "after2_yuna_rival_seo_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "stats": {
            "Seoyeon": {
                "affinity": -5
            }
        },
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_yuna_companion"
            }
        ],
        "next": "after2_group_yuna_companion"
    },
    "after2_yuna_rival_seo_mid": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "stats": {
            "Seoyeon": {
                "affinity": -2
            }
        },
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_yuna_companion"
            }
        ],
        "next": "after2_group_yuna_companion"
    },
    "after2_yuna_rival_seo_low": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_yuna_companion"
            }
        ],
        "next": "after2_group_yuna_companion"
    },
    "after2_group_yuna_companion": {
        "background": "assets/images/background/library_old.png",
        "character": null,
        "type": "group_free_talk",
        "groupMode": "route_rivalry",
        "dynamicGroupName": true,
        "groupParticipants": {
            "strategy": "focus_with_highest_other_affinity",
            "focus": "Yuna",
            "tiePriority": [
                "Seoyeon",
                "Dain"
            ]
        },
        "maxTurns": 3,
        "next": "after2_group_return",
        "isRemote": false
    },
    "after2_group_return": {
        "background": "assets/images/background/school.png",
        "character": null,
        "next": "minsu_warn_gate"
    },
    "minsu_warn_gate": {
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "night2_start"
            },
            {
                "condition": "chose_seoyeon_lunch2 && chose_seo_after2",
                "next": "night2_start"
            },
            {
                "condition": "chose_dain_lunch2 && chose_dain_after2",
                "next": "night2_start"
            },
            {
                "condition": "chose_yuna_lunch2 && chose_yuna_after2",
                "next": "night2_start"
            },
            {
                "next": "minsu_warn_1"
            }
        ],
        "routeBeforeRender": true
    },
    "minsu_warn_1": {
        "background": "assets/images/background/school.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "next": "minsu_warn_1_b"
    },
    "minsu_warn_1_b": {
        "routeBeforeRender": true,
        "next": "minsu_warn_2"
    },
    "minsu_warn_2": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "minsu_warn_3"
    },
    "minsu_warn_3": {
        "routeBeforeRender": true,
        "next": "minsu_warn_4"
    },
    "minsu_warn_4": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_smirk.png",
        "next": "minsu_warn_4_b"
    },
    "minsu_warn_4_b": {
        "routeBeforeRender": true,
        "next": "minsu_warn_5"
    },
    "minsu_warn_5": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "minsu_warn_6"
    },
    "minsu_warn_6": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "night2_start"
    },
    "after2_seo_tone": {
        "background": "assets/images/background/student_room.png",
        "character": null,
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 20,
                "next": "after2_seo_2"
            },
            {
                "minAffinity": 0,
                "next": "after2_seo_cool_1"
            },
            {
                "minAffinity": -19,
                "next": "after2_seo_cool_1"
            },
            {
                "minAffinity": -100,
                "next": "after2_seo_neg_1"
            }
        ],
        "next": "after2_seo_neg_1"
    },
    "after2_seo_cool_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_cool_work"
    },
    "after2_seo_cool_work": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after2_seo_9",
        "setFlags": [
            "after2_left_alone"
        ]
    },
    "after2_seo_neg_1": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after2_seo_neg_leave"
    },
    "after2_dain_tone": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 20,
                "next": "after2_dain_2"
            },
            {
                "minAffinity": 0,
                "next": "after2_dain_cool_1"
            },
            {
                "minAffinity": -19,
                "next": "after2_dain_cool_1"
            },
            {
                "minAffinity": -100,
                "next": "after2_dain_neg_1"
            }
        ],
        "next": "after2_dain_neg_1"
    },
    "after2_dain_cool_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_bored.png",
        "next": "after2_dain_cool_cont"
    },
    "after2_dain_cool_cont": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_bored.png",
        "next": "after2_dain_neg_leave"
    },
    "after2_dain_neg_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after2_dain_neg_leave"
    },
    "after2_yuna_tone": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 20,
                "next": "after2_yuna_2_b"
            },
            {
                "minAffinity": 0,
                "next": "after2_yuna_cool_1"
            },
            {
                "minAffinity": -19,
                "next": "after2_yuna_cool_1"
            },
            {
                "minAffinity": -100,
                "next": "after2_yuna_neg_1"
            }
        ],
        "next": "after2_yuna_neg_1"
    },
    "after2_yuna_cool_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "after2_yuna_cool_cont"
    },
    "after2_yuna_cool_cont": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_bored.png",
        "setFlags": [
            "after2_left_alone"
        ],
        "next": "minsu_warn_gate"
    },
    "after2_yuna_neg_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "after2_yuna_neg_leave"
    },
    "after2_dain_rival_seo_neg": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after2_dain_rival_yuna_check"
    },
    "after2_dain_rival_yuna_neg": {
        "background": "assets/images/background/snack_shop.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_dain_companion"
            }
        ],
        "next": "after2_group_dain_companion"
    },
    "after2_seo_rival_dain_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_cold.png",
        "next": "after2_seo_rival_yuna_check"
    },
    "after2_seo_rival_yuna_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/yuna_cold.png",
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_seoyeon_companion"
            }
        ],
        "next": "after2_group_seoyeon_companion"
    },
    "after2_yuna_rival_dain_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_cold.png",
        "next": "after2_yuna_rival_seo_check"
    },
    "after2_yuna_rival_seo_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "branches": [
            {
                "condition": "after2_left_alone",
                "next": "minsu_warn_gate"
            },
            {
                "next": "after2_group_yuna_companion"
            }
        ],
        "next": "after2_group_yuna_companion"
    },
    "after2_seo_neck_neg": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "next": "after2_seo_neck_neg_b"
    },
    "after2_seo_neck_neg_b": {
        "background": "assets/images/background/student_room.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after2_seo_9"
    },
    "after2_seo_neg_leave": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "setFlags": [
            "after2_left_alone"
        ],
        "next": "minsu_warn_gate"
    },
    "after2_dain_neg_leave": {
        "background": "assets/images/background/street.png",
        "character": null,
        "setFlags": [
            "after2_left_alone"
        ],
        "next": "minsu_warn_gate"
    },
    "after2_yuna_neg_leave": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "setFlags": [
            "after2_left_alone"
        ],
        "next": "minsu_warn_gate"
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day2_3_afterschool",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[2], scenes);
})();
