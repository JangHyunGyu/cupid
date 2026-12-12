/**
 * ============================================================================
 * CUPID - day2_1_morning
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[2]) SCENARIO[2] = {};

(() => {
    const scenes = {
    "morning2_start": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "bgm": "daily.mp3",
        "next": "morning2_start_2"
    },
    "morning2_start_2": {
        "affinityBranches": [
            {
                "char": "Seoyeon",
                "minAffinity": 10,
                "next": "morning2_greet_seo_1"
            },
            {
                "char": "Dain",
                "minAffinity": 10,
                "next": "morning2_greet_dain_1"
            },
            {
                "char": "Yuna",
                "minAffinity": 10,
                "next": "morning2_greet_yuna_1"
            }
        ],
        "next": "morning2_greet_none_tone",
        "routeBeforeRender": true
    },
    "morning2_greet_seo_1": {
        "branches": [
            {
                "condition": "chose_seoyeon_lunch",
                "next": "morning2_greet_seo_1_roof"
            },
            {
                "next": "morning2_greet_seo_1_gate"
            }
        ],
        "routeBeforeRender": true
    },
    "morning2_greet_seo_1_roof": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_seo_2",
        "characters": {
            "left": "assets/images/characters/seyoun_soft_smile.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_seo_1_gate": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_seo_2",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_seo_2": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_seo_others_2",
        "characters": {
            "left": "assets/images/characters/seyoun_soft_smile.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_seo_others_2": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_yuna_seen",
        "characters": {
            "left": "assets/images/characters/seyoun_smile.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "setFlags": [
            "morning2_greet_seo_done"
        ]
    },
    "morning2_greet_dain_1": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_dain_lunch",
                "next": "morning2_greet_dain_1_fun"
            },
            {
                "next": "morning2_greet_dain_1_plain"
            }
        ]
    },
    "morning2_greet_dain_1_fun": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_dain_2",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        }
    },
    "morning2_greet_dain_1_plain": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_dain_2",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        }
    },
    "morning2_greet_dain_2": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_dain_others",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        }
    },
    "morning2_greet_dain_others": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_dain_others_seo",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_dain_others_seo": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_dain_others_yuna",
        "characters": {
            "left": "assets/images/characters/seyoun_dry_smile.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_dain_others_yuna": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_yuna_seen",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_bored.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_yuna_1": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_yuna_lunch",
                "next": "morning2_greet_yuna_1_thanks"
            },
            {
                "next": "morning2_greet_yuna_2"
            }
        ]
    },
    "morning2_greet_yuna_1_thanks": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_soft_smile.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "morning2_greet_yuna_2"
    },
    "morning2_greet_yuna_2": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "morning2_greet_yuna_others"
    },
    "morning2_greet_yuna_others": {
        "routeBeforeRender": true,
        "next": "morning2_greet_yuna_others_seo"
    },
    "morning2_greet_yuna_others_seo": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_yuna_others_dain",
        "characters": {
            "left": "assets/images/characters/seyoun_suspicious.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_yuna_others_dain": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_greet_yuna_others_2",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_surprised.png"
        }
    },
    "morning2_greet_yuna_others_2": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_yuna_seen",
        "setFlags": [
            "morning2_yuna_note_seen",
            "morning2_greet_seo_done"
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_suspicious.png",
            "center": "assets/images/characters/yuna_shy.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "morning2_yuna_seen": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_thinking.png",
        "branches": [
            {
                "condition": "morning2_yuna_note_seen",
                "next": "morning2_seo_1"
            },
            {
                "next": "morning2_note_1"
            }
        ]
    },
    "morning2_note_1": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "morning2_note_2"
    },
    "morning2_note_2": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        },
        "next": "morning2_seo_1",
        "sfx": "synth:page_turn"
    },
    "morning2_seo_1": {
        "routeBeforeRender": true,
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 0,
            "fallback": "morning2_minsu_1"
        },
        "branches": [
            {
                "condition": "morning2_greet_seo_done",
                "next": "morning2_seo_1_again"
            },
            {
                "next": "morning2_seo_1_fresh"
            }
        ]
    },
    "morning2_seo_1_fresh": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "morning2_seo_4"
    },
    "morning2_seo_1_again": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "morning2_seo_4"
    },
    "morning2_seo_4": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "morning2_seo_5"
    },
    "morning2_seo_5": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "morning2_minsu_1"
    },
    "morning2_minsu_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "morning2_minsu_1b"
    },
    "morning2_minsu_1b": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "morning2_minsu_3"
    },
    "morning2_minsu_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/minsu_smirk.png",
        "next": "morning2_dain_claim_1"
    },
    "morning2_dain_claim_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/minsu_smirk.png",
        "next": "morning2_dain_claim_2"
    },
    "morning2_dain_claim_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/minsu_normal.png",
        "next": "morning2_dain_claim_3"
    },
    "morning2_dain_claim_3": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_dain_claim_4",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_shy.png",
                "framing": "far"
            }
        }
    },
    "morning2_dain_claim_4": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_smirk.png",
        "next": "morning2_dain_claim_5",
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": -10,
            "fallback": "morning2_break_transition"
        }
    },
    "morning2_dain_claim_5": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "morning2_dain_claim_6"
    },
    "morning2_dain_claim_6": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "morning2_break_transition"
    },
    "morning2_break_transition": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "branches": [
            {
                "condition": "homeroom_day1",
                "next": "morning2_break_transition_b"
            },
            {
                "next": "morning2_seo_dust_1"
            }
        ]
    },
    "morning2_break_transition_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_1"
    },
    "hidden_homeroom_d2_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_normal.png",
        "affinityGuard": {
            "character": "Teacher",
            "minAffinity": 0,
            "fallback": "hidden_homeroom_d2_skip"
        },
        "next": "hidden_homeroom_d2_1_b"
    },
    "hidden_homeroom_d2_1_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_1_c"
    },
    "hidden_homeroom_d2_1_c": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_homeroom_d2_2"
    },
    "hidden_homeroom_d2_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_2_b"
    },
    "hidden_homeroom_d2_2_b": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_3"
    },
    "hidden_homeroom_d2_3": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_thinking.png",
        "next": "hidden_homeroom_d2_3_b"
    },
    "hidden_homeroom_d2_3_b": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_3_c"
    },
    "hidden_homeroom_d2_3_c": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_surprised.png",
        "next": "hidden_homeroom_d2_3_d"
    },
    "hidden_homeroom_d2_3_d": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_awkward.png",
        "next": "hidden_homeroom_d2_3_e"
    },
    "hidden_homeroom_d2_3_e": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_3_f"
    },
    "hidden_homeroom_d2_3_f": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_3_g"
    },
    "hidden_homeroom_d2_3_g": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_homeroom_d2_choice1"
    },
    "hidden_homeroom_d2_choice1": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "choices": [
            {
                "next": "hidden_homeroom_d2_choice1_a",
                "stats": {
                    "Teacher": {
                        "affinity": 5
                    }
                }
            },
            {
                "next": "hidden_homeroom_d2_choice1_b",
                "stats": {
                    "Teacher": {
                        "affinity": 2
                    }
                }
            },
            {
                "next": "hidden_homeroom_d2_choice1_trap",
                "stats": {
                    "Teacher": {
                        "affinity": -3
                    }
                }
            }
        ]
    },
    "hidden_homeroom_d2_choice1_a": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_homeroom_d2_5"
    },
    "hidden_homeroom_d2_choice1_b": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_5"
    },
    "hidden_homeroom_d2_choice1_trap": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_firm.png",
        "next": "hidden_homeroom_d2_5"
    },
    "hidden_homeroom_d2_5": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_6"
    },
    "hidden_homeroom_d2_6": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_awkward.png",
        "next": "hidden_homeroom_d2_7"
    },
    "hidden_homeroom_d2_7": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_homeroom_d2_7_b"
    },
    "hidden_homeroom_d2_7_b": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_8"
    },
    "hidden_homeroom_d2_8": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_dry_smile.png",
        "next": "hidden_homeroom_d2_8_b"
    },
    "hidden_homeroom_d2_8_b": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_8_c"
    },
    "hidden_homeroom_d2_8_c": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_worried.png",
        "next": "hidden_homeroom_d2_8_d"
    },
    "hidden_homeroom_d2_8_d": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_worried.png",
        "next": "hidden_homeroom_d2_8_e"
    },
    "hidden_homeroom_d2_8_e": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_8_f"
    },
    "hidden_homeroom_d2_8_f": {
        "next": "hidden_homeroom_d2_9",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d2_9": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_10"
    },
    "hidden_homeroom_d2_10": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_homeroom_d2_choice2"
    },
    "hidden_homeroom_d2_choice2": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "choices": [
            {
                "next": "hidden_homeroom_d2_choice2_a",
                "stats": {
                    "Teacher": {
                        "affinity": 6
                    }
                }
            },
            {
                "next": "hidden_homeroom_d2_choice2_b",
                "stats": {
                    "Teacher": {
                        "affinity": 0
                    }
                }
            },
            {
                "next": "hidden_homeroom_d2_choice2_trap",
                "stats": {
                    "Teacher": {
                        "affinity": -3
                    }
                }
            }
        ]
    },
    "hidden_homeroom_d2_choice2_trap": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_angry.png",
        "next": "hidden_homeroom_d2_11_cool"
    },
    "hidden_homeroom_d2_11_cool": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_firm.png",
        "next": "hidden_homeroom_d2_freetalk"
    },
    "hidden_homeroom_d2_choice2_a": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_homeroom_d2_11"
    },
    "hidden_homeroom_d2_choice2_b": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_homeroom_d2_11"
    },
    "hidden_homeroom_d2_11": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d2_11_b"
    },
    "hidden_homeroom_d2_11_b": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_homeroom_d2_12"
    },
    "hidden_homeroom_d2_12": {
        "setFlags": [
            "homeroom_day2",
            "noticed_manuscript"
        ],
        "next": "hidden_homeroom_d2_freetalk",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d2_freetalk": {
        "background": "assets/images/background/teacher_office.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "morning2_seo_dust_1",
        "isRemote": false
    },
    "hidden_homeroom_d2_skip": {
        "background": "assets/images/background/teacher_office.png",
        "character": null,
        "affinityChar": "Teacher",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": -19,
                "next": "hidden_homeroom_d2_low"
            },
            {
                "minAffinity": -100,
                "next": "hidden_homeroom_d2_neg"
            }
        ],
        "next": "hidden_homeroom_d2_neg"
    },
    "hidden_homeroom_d2_low": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "morning2_seo_dust_1"
    },
    "hidden_homeroom_d2_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_cold.png",
        "next": "morning2_seo_dust_1"
    },
    "morning2_seo_dust_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_suspicious.png",
        "next": "morning2_seo_dust_2",
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 0,
            "fallback": "lunch2_start"
        }
    },
    "morning2_seo_dust_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "morning2_seo_dust_3",
        "framing": "close"
    },
    "morning2_seo_dust_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "morning2_seo_dust_4",
        "framing": "close"
    },
    "morning2_seo_dust_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "morning2_seo_dust_5",
        "framing": "close"
    },
    "morning2_seo_dust_5": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_surprised.png",
        "next": "morning2_seo_dust_6",
        "framing": "close"
    },
    "morning2_seo_dust_6": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "morning2_dain_react_1"
    },
    "morning2_dain_react_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "morning2_dain_react_3"
    },
    "morning2_dain_react_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "morning2_dain_react_4"
    },
    "morning2_dain_react_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_suspicious.png",
        "next": "morning2_dain_react_5"
    },
    "morning2_dain_react_5": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_suspicious.png",
        "next": "morning2_dain_react_6"
    },
    "morning2_dain_react_6": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_suspicious.png",
        "next": "lunch2_start"
    },
    "morning2_greet_none_1": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning2_greet_none_2"
    },
    "morning2_greet_none_2": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_yuna_seen",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "morning2_greet_none_tone": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "affinityChar": "selectByHighestAffinity",
        "affinityCandidates": [
            "Seoyeon",
            "Yuna",
            "Dain"
        ],
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "morning2_greet_none_1"
            },
            {
                "minAffinity": -19,
                "next": "morning2_greet_none_1"
            },
            {
                "minAffinity": -100,
                "next": "morning2_greet_none_neg_1"
            }
        ],
        "next": "morning2_greet_none_neg_1"
    },
    "morning2_greet_none_neg_1": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning2_greet_none_neg_2"
    },
    "morning2_greet_none_neg_2": {
        "background": "assets/images/background/room_school.png",
        "next": "morning2_yuna_seen",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "center": "assets/images/characters/yuna_bored.png",
            "right": "assets/images/characters/dain_cold.png"
        }
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day2_1_morning",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[2], scenes);
})();
