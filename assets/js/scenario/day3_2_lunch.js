/**
 * ============================================================================
 * CUPID - day3_2_lunch
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[3]) SCENARIO[3] = {};

(() => {
    const scenes = {
    "lunch3_start": {
        "background": "assets/images/background/room_school.png",
        "bgm": "daily.mp3",
        "next": "lunch3_start_2_b",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_start_2_b": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_1",
        "characters": {
            "left": "assets/images/characters/seyoun_suspicious.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_smile.png"
        }
    },
    "lunch3_meal_1": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_2",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        }
    },
    "lunch3_meal_2": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_3",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        }
    },
    "lunch3_meal_3": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_4",
        "characters": {
            "left": "assets/images/characters/seyoun_smirk.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_meal_4": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_5",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_meal_5": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_6",
        "characters": {
            "left": "assets/images/characters/seyoun_smirk.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_meal_6": {
        "routeBeforeRender": true,
        "next": "lunch3_meal_7"
    },
    "lunch3_meal_7": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_7_b",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_meal_7_b": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_10",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_smirk.png",
            "right": "assets/images/characters/dain_surprised.png"
        }
    },
    "lunch3_meal_10": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_meal_10_b",
        "characters": {
            "left": "assets/images/characters/seyoun_firm.png",
            "center": "assets/images/characters/yuna_firm.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "lunch3_meal_10_b": {
        "background": "assets/images/background/room_school.png",
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "lunch3_meal_10_c"
            },
            {
                "condition": "accepted_dain_date",
                "next": "lunch3_meal_10_d"
            },
            {
                "condition": "accepted_yuna_date",
                "next": "lunch3_meal_10_e"
            },
            {
                "next": "lunch3_choice"
            }
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_firm.png",
            "center": "assets/images/characters/yuna_firm.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "lunch3_meal_10_c": {
        "next": "lunch3_choice",
        "routeBeforeRender": true
    },
    "lunch3_meal_10_d": {
        "next": "lunch3_choice",
        "routeBeforeRender": true
    },
    "lunch3_meal_10_e": {
        "next": "lunch3_choice",
        "routeBeforeRender": true
    },
    "lunch3_choice": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_firm.png",
            "center": "assets/images/characters/yuna_firm.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "choices": [
            {
                "next": "lunch3_give_seo_aff"
            },
            {
                "next": "lunch3_give_dain_aff"
            },
            {
                "next": "lunch3_give_yuna_aff"
            },
            {
                "next": "lunch3_share_tone"
            }
        ]
    },
    "lunch3_give_seo_aff": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch3_give_seo_1"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_seo_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_seo_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_seo_neg"
            }
        ],
        "next": "lunch3_give_seo_neg"
    },
    "lunch3_give_seo_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "setFlags": [
            "lunch3_gave_seoyeon"
        ],
        "stats": {
            "Seoyeon": {
                "affinity": 4
            }
        },
        "next": "lunch3_seo_skin_check"
    },
    "lunch3_give_seo_cool": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "setFlags": [
            "lunch3_gave_seoyeon"
        ],
        "stats": {
            "Seoyeon": {
                "affinity": 4
            }
        },
        "next": "lunch3_seo_skin_check"
    },
    "lunch3_give_seo_neg": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "stats": {
            "Seoyeon": {
                "affinity": 0
            }
        },
        "next": "lunch3_give_neg_multi_check"
    },
    "lunch3_give_neg_multi_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_expose_1"
            },
            {
                "next": "lunch3_end"
            }
        ]
    },
    "lunch3_seo_skin_check": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 40,
                "next": "lunch3_seo_skin_1"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_seo_2_check"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_seo_skin_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "lunch3_seo_skin_2"
    },
    "lunch3_seo_skin_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "lunch3_seo_skin_3"
    },
    "lunch3_seo_skin_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "setFlags": [
            "day3_skinship_seoyeon"
        ],
        "next": "lunch3_give_seo_2_check"
    },
    "lunch3_give_seo_2_check": {
        "branches": [
            {
                "condition": "accepted_dain_date",
                "next": "lunch3_give_seo_2"
            },
            {
                "next": "lunch3_give_seo_dain_affinity"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_seo_dain_affinity": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "lunch3_give_seo_2"
            },
            {
                "minAffinity": 15,
                "next": "lunch3_give_seo_dain_mid"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_seo_dain_low"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_seo_dain_low"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_seo_dain_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_seo_dain_mid": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_pout.png",
        "stats": {
            "Dain": {
                "affinity": -2
            }
        },
        "next": "lunch3_give_seo_3_check"
    },
    "lunch3_give_seo_dain_low": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_normal.png",
        "stats": {
            "Dain": {
                "affinity": -1
            }
        },
        "next": "lunch3_give_seo_3_check"
    },
    "lunch3_give_seo_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_pout.png",
        "stats": {
            "Dain": {
                "affinity": -3
            }
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_give_seo_3"
            },
            {
                "next": "lunch3_seo_witness_1"
            }
        ]
    },
    "lunch3_seo_witness_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "lunch3_seo_witness_choice"
    },
    "lunch3_seo_witness_choice": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "choices": [
            {
                "next": "lunch3_seo_chase_dain_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -3
                    },
                    "Dain": {
                        "affinity": 2
                    }
                }
            },
            {
                "next": "lunch3_seo_focus_2",
                "stats": {
                    "Dain": {
                        "affinity": -5
                    }
                }
            },
            {
                "next": "lunch3_seo_chase_dain_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -4
                    }
                }
            },
            {
                "next": "lunch3_seo_chase_dain_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -6
                    }
                }
            }
        ]
    },
    "lunch3_seo_chase_dain_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "lunch3_seo_chase_dain_2"
    },
    "lunch3_seo_chase_dain_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "lunch3_seo_chase_dain_2b"
    },
    "lunch3_seo_chase_dain_2b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_relieved.png",
        "next": "lunch3_give_seo_3_check"
    },
    "lunch3_seo_focus_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_suspicious.png",
        "next": "lunch3_give_seo_3_check"
    },
    "lunch3_give_seo_3_check": {
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_give_seo_3"
            },
            {
                "next": "lunch3_give_seo_yuna_affinity"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_seo_yuna_affinity": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "lunch3_give_seo_3"
            },
            {
                "minAffinity": 15,
                "next": "lunch3_give_seo_yuna_mid"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_seo_yuna_low"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_seo_yuna_low"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_seo_yuna_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_seo_yuna_mid": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": -2
            }
        },
        "next": "lunch3_end"
    },
    "lunch3_give_seo_yuna_low": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": -1
            }
        },
        "next": "lunch3_end"
    },
    "lunch3_give_seo_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_sad.png",
        "stats": {
            "Yuna": {
                "affinity": -3
            }
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_expose_1"
            },
            {
                "next": "lunch3_end"
            }
        ]
    },
    "lunch3_give_dain_aff": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch3_give_dain_1"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_dain_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_dain_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_dain_neg"
            }
        ],
        "next": "lunch3_give_dain_neg"
    },
    "lunch3_give_dain_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_laugh.png",
        "setFlags": [
            "lunch3_gave_dain"
        ],
        "stats": {
            "Dain": {
                "affinity": 5
            }
        },
        "next": "lunch3_dain_skin_check"
    },
    "lunch3_give_dain_cool": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_normal.png",
        "setFlags": [
            "lunch3_gave_dain"
        ],
        "stats": {
            "Dain": {
                "affinity": 5
            }
        },
        "next": "lunch3_dain_skin_check"
    },
    "lunch3_give_dain_neg": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_pout.png",
        "stats": {
            "Dain": {
                "affinity": 0
            }
        },
        "next": "lunch3_give_neg_multi_check"
    },
    "lunch3_dain_skin_check": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 40,
                "next": "lunch3_dain_skin_1"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_dain_2_check"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_dain_skin_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "lunch3_dain_skin_3"
    },
    "lunch3_dain_skin_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_shy.png",
        "setFlags": [
            "day3_skinship_dain"
        ],
        "next": "lunch3_give_dain_2_check"
    },
    "lunch3_give_dain_2_check": {
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "lunch3_give_dain_2"
            },
            {
                "next": "lunch3_give_dain_seo_affinity"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_dain_seo_affinity": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "lunch3_give_dain_2"
            },
            {
                "minAffinity": 15,
                "next": "lunch3_give_dain_seo_mid"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_dain_seo_low"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_dain_seo_low"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_dain_seo_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_dain_seo_mid": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "stats": {
            "Seoyeon": {
                "affinity": -2
            }
        },
        "next": "lunch3_give_dain_3_check"
    },
    "lunch3_give_dain_seo_low": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "stats": {
            "Seoyeon": {
                "affinity": -1
            }
        },
        "next": "lunch3_give_dain_3_check"
    },
    "lunch3_give_dain_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "stats": {
            "Seoyeon": {
                "affinity": -3
            }
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_dain_witness_1"
            },
            {
                "next": "lunch3_give_dain_3_check"
            }
        ]
    },
    "lunch3_dain_witness_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch3_dain_witness_2b"
    },
    "lunch3_dain_witness_2b": {
        "next": "lunch3_give_dain_3",
        "routeBeforeRender": true
    },
    "lunch3_give_dain_3_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "accepted_dain_date && accepted_yuna_date",
                "next": "lunch3_dain_witness_1"
            },
            {
                "next": "lunch3_give_dain_3_aff_check"
            }
        ]
    },
    "lunch3_give_dain_yuna_mid": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": -2
            }
        },
        "next": "lunch3_end"
    },
    "lunch3_give_dain_yuna_low": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": -1
            }
        },
        "next": "lunch3_end"
    },
    "lunch3_give_dain_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_sad.png",
        "stats": {
            "Yuna": {
                "affinity": -3
            }
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_expose_1"
            },
            {
                "next": "lunch3_end"
            }
        ]
    },
    "lunch3_give_yuna_aff": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch3_give_yuna_1"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_yuna_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_yuna_neg"
            }
        ],
        "next": "lunch3_give_yuna_neg"
    },
    "lunch3_give_yuna_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "setFlags": [
            "lunch3_gave_yuna"
        ],
        "stats": {
            "Yuna": {
                "affinity": 5
            }
        },
        "next": "lunch3_yuna_skin_check"
    },
    "lunch3_give_yuna_cool": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_normal.png",
        "setFlags": [
            "lunch3_gave_yuna"
        ],
        "stats": {
            "Yuna": {
                "affinity": 5
            }
        },
        "next": "lunch3_give_yuna_2_check"
    },
    "lunch3_give_yuna_neg": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_bored.png",
        "stats": {
            "Yuna": {
                "affinity": 0
            }
        },
        "next": "lunch3_give_neg_multi_check"
    },
    "lunch3_yuna_skin_check": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 40,
                "next": "lunch3_yuna_skin_1"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_yuna_2_check"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_yuna_skin_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "lunch3_yuna_skin_2"
    },
    "lunch3_yuna_skin_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "lunch3_yuna_skin_3"
    },
    "lunch3_yuna_skin_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_shy.png",
        "setFlags": [
            "day3_skinship_yuna"
        ],
        "next": "lunch3_give_yuna_2_check"
    },
    "lunch3_give_yuna_2_check": {
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "lunch3_give_yuna_2"
            },
            {
                "next": "lunch3_give_yuna_seo_affinity"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_yuna_seo_affinity": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "lunch3_give_yuna_2"
            },
            {
                "minAffinity": 15,
                "next": "lunch3_give_yuna_seo_mid"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_yuna_seo_low"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_yuna_seo_low"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_yuna_seo_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_yuna_seo_mid": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "stats": {
            "Seoyeon": {
                "affinity": -2
            }
        },
        "next": "lunch3_give_yuna_3_check"
    },
    "lunch3_give_yuna_seo_low": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "stats": {
            "Seoyeon": {
                "affinity": -1
            }
        },
        "next": "lunch3_give_yuna_3_check"
    },
    "lunch3_give_yuna_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "stats": {
            "Seoyeon": {
                "affinity": -3
            }
        },
        "next": "lunch3_yuna_witness_1"
    },
    "lunch3_yuna_witness_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "lunch3_yuna_witness_2"
    },
    "lunch3_yuna_witness_2": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "center": "assets/images/characters/yuna_firm.png"
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_give_yuna_3"
            },
            {
                "next": "lunch3_give_yuna_3_check"
            }
        ]
    },
    "lunch3_give_yuna_3_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "accepted_dain_date && accepted_yuna_date",
                "next": "lunch3_give_yuna_3"
            },
            {
                "next": "lunch3_give_yuna_3_aff_check"
            }
        ]
    },
    "lunch3_give_yuna_dain_mid": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_pout.png",
        "stats": {
            "Dain": {
                "affinity": -2
            }
        },
        "next": "lunch3_end"
    },
    "lunch3_give_yuna_dain_low": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_normal.png",
        "stats": {
            "Dain": {
                "affinity": -1
            }
        },
        "next": "lunch3_end"
    },
    "lunch3_give_yuna_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_pout.png",
        "stats": {
            "Dain": {
                "affinity": -3
            }
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_expose_1"
            },
            {
                "next": "lunch3_end"
            }
        ]
    },
    "lunch3_expose_1": {
        "background": "assets/images/background/room_school.png",
        "setFlags": [
            "day3_caught_multiple_dates"
        ],
        "branches": [
            {
                "condition": "accepted_dain_date",
                "next": "lunch3_expose_2"
            },
            {
                "next": "lunch3_expose_2_seo"
            }
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "bgm": "none",
        "bgmFadeOut": 1,
        "ambient": "none"
    },
    "lunch3_expose_2": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_3",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        }
    },
    "lunch3_expose_2_seo": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_3_seo",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_expose_3": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_4",
        "characters": {
            "left": "assets/images/characters/seyoun_suspicious.png",
            "center": "assets/images/characters/yuna_suspicious.png",
            "right": "assets/images/characters/dain_confused.png"
        }
    },
    "lunch3_expose_3_seo": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_4_seo",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_expose_4": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_5",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_confused.png"
        },
        "bgm": "mystery.mp3"
    },
    "lunch3_expose_4_seo": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_6_sy",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_bored.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "bgm": "mystery.mp3"
    },
    "lunch3_expose_5": {
        "next": "lunch3_expose_6",
        "routeBeforeRender": true
    },
    "lunch3_expose_6": {
        "background": "assets/images/background/room_school.png",
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "lunch3_expose_7"
            },
            {
                "next": "lunch3_expose_6_yuna"
            }
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_confused.png"
        }
    },
    "lunch3_expose_6_yuna": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_7_dy",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_betrayed.png",
            "right": "assets/images/characters/dain_confused.png"
        }
    },
    "lunch3_expose_6_sy": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_7_sy",
        "characters": {
            "left": "assets/images/characters/seyoun_surprised.png",
            "center": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_expose_7": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_7_b",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "center": "assets/images/characters/yuna_bored.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "lunch3_expose_7_b": {
        "background": "assets/images/background/room_school.png",
        "branches": [
            {
                "condition": "accepted_yuna_date",
                "next": "lunch3_expose_9"
            },
            {
                "next": "lunch3_expose_9_witness"
            }
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_bored.png",
            "right": "assets/images/characters/dain_surprised.png"
        }
    },
    "lunch3_expose_7_dy": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_10_dy",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_surprised.png"
        }
    },
    "lunch3_expose_7_sy": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_10_sy",
        "characters": {
            "left": "assets/images/characters/seyoun_betrayed.png",
            "center": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_normal.png"
        }
    },
    "lunch3_expose_9": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_10",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "lunch3_expose_9_witness": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_10",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "lunch3_expose_10": {
        "background": "assets/images/background/room_school.png",
        "branches": [
            {
                "condition": "accepted_yuna_date",
                "next": "lunch3_expose_11"
            },
            {
                "next": "lunch3_expose_11_witness"
            }
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_betrayed.png"
        }
    },
    "lunch3_expose_10_dy": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_11_dy",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "lunch3_expose_10_sy": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_11_sy",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_confused.png"
        }
    },
    "lunch3_expose_11": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_12",
        "characters": {
            "left": "assets/images/characters/seyoun_betrayed.png",
            "center": "assets/images/characters/yuna_betrayed.png",
            "right": "assets/images/characters/dain_betrayed.png"
        }
    },
    "lunch3_expose_11_witness": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_12",
        "characters": {
            "left": "assets/images/characters/seyoun_betrayed.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_betrayed.png"
        }
    },
    "lunch3_expose_11_dy": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_12",
        "characters": {
            "left": "assets/images/characters/seyoun_betrayed.png",
            "center": "assets/images/characters/yuna_betrayed.png",
            "right": "assets/images/characters/dain_betrayed.png"
        }
    },
    "lunch3_expose_11_sy": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_12",
        "characters": {
            "left": "assets/images/characters/seyoun_betrayed.png",
            "center": "assets/images/characters/yuna_betrayed.png",
            "right": "assets/images/characters/dain_betrayed.png"
        }
    },
    "lunch3_expose_12": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_14",
        "characters": {
            "center": "assets/images/characters/minsu_normal.png"
        }
    },
    "lunch3_expose_14": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_choice",
        "characters": {
            "center": "assets/images/characters/minsu_worried.png"
        }
    },
    "lunch3_expose_choice": {
        "background": "assets/images/background/room_school.png",
        "choices": [
            {
                "next": "lunch3_expose_honest_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -5
                    },
                    "Yuna": {
                        "affinity": -5
                    },
                    "Dain": {
                        "affinity": -5
                    }
                }
            },
            {
                "next": "lunch3_expose_excuse_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -8
                    },
                    "Yuna": {
                        "affinity": -8
                    },
                    "Dain": {
                        "affinity": -8
                    }
                }
            },
            {
                "next": "lunch3_expose_run_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -10
                    },
                    "Yuna": {
                        "affinity": -10
                    },
                    "Dain": {
                        "affinity": -10
                    }
                }
            }
        ],
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        }
    },
    "lunch3_expose_honest_1": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        },
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "lunch3_expose_honest_2"
            },
            {
                "next": "lunch3_expose_honest_dy_2"
            }
        ]
    },
    "lunch3_expose_honest_2": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_honest_3",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "lunch3_expose_honest_3": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_honest_4",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "lunch3_expose_honest_4": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_honest_4_b",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_bored.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "routeBeforeRender": true
    },
    "lunch3_expose_honest_4_b": {
        "next": "lunch3_expose_honest_5",
        "routeBeforeRender": true
    },
    "lunch3_expose_honest_5": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_honest_6",
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "lunch3_expose_honest_6": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_honest_7",
        "characters": {
            "left": "assets/images/characters/seyoun_back.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_pout.png"
        }
    },
    "lunch3_expose_honest_7": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_honest_8",
        "characters": {
            "center": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "lunch3_expose_honest_8": {
        "background": "assets/images/background/room_school.png",
        "setFlags": [
            "day3_dain_no_exclamation"
        ],
        "next": "lunch3_end",
        "characters": {
            "center": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/dain_sad.png"
        }
    },
    "lunch3_expose_honest_dy_2": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        },
        "next": "lunch3_expose_honest_dy_3"
    },
    "lunch3_expose_honest_dy_3": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_betrayed.png"
        },
        "setFlags": [
            "day3_dain_no_exclamation"
        ],
        "next": "lunch3_end"
    },
    "lunch3_expose_excuse_1": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        },
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "lunch3_expose_excuse_2"
            },
            {
                "next": "lunch3_expose_excuse_2_dy"
            }
        ]
    },
    "lunch3_expose_excuse_2": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        },
        "branches": [
            {
                "condition": "accepted_dain_date",
                "next": "lunch3_expose_excuse_2_b"
            },
            {
                "next": "lunch3_expose_excuse_5"
            }
        ]
    },
    "lunch3_expose_excuse_2_dy": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_betrayed.png",
            "right": "assets/images/characters/dain_angry.png"
        },
        "next": "lunch3_expose_excuse_2_b"
    },
    "lunch3_expose_excuse_2_b": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_excuse_3",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        }
    },
    "lunch3_expose_excuse_3": {
        "background": "assets/images/background/room_school.png",
        "next": "lunch3_expose_excuse_4",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        }
    },
    "lunch3_expose_excuse_4": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_cold.png"
        },
        "branches": [
            {
                "condition": "accepted_seoyeon_date",
                "next": "lunch3_expose_excuse_5"
            },
            {
                "next": "lunch3_expose_excuse_5_dy"
            }
        ]
    },
    "lunch3_expose_excuse_5": {
        "background": "assets/images/background/room_school.png",
        "setFlags": [
            "day3_dain_no_exclamation"
        ],
        "next": "lunch3_end",
        "characters": {
            "left": "assets/images/characters/seyoun_sad.png",
            "center": "assets/images/characters/yuna_sad.png"
        }
    },
    "lunch3_expose_excuse_5_dy": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "center": "assets/images/characters/yuna_betrayed.png"
        },
        "setFlags": [
            "day3_dain_no_exclamation"
        ],
        "next": "lunch3_end"
    },
    "lunch3_expose_run_1": {
        "background": "assets/images/background/room_school.png",
        "setFlags": [
            "day3_lunch_escaped"
        ],
        "next": "lunch3_expose_run_2",
        "characters": {
            "left": "assets/images/characters/seyoun_angry.png",
            "center": "assets/images/characters/yuna_cold.png",
            "right": "assets/images/characters/dain_angry.png"
        }
    },
    "lunch3_expose_run_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after3_start"
    },
    "lunch3_share_tone": {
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
                "minAffinity": 10,
                "next": "lunch3_share_1"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_share_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_share_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_share_neg"
            }
        ],
        "next": "lunch3_share_neg"
    },
    "lunch3_share_1": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_soft_smile.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_harem_1"
            },
            {
                "next": "lunch3_share_solo"
            }
        ]
    },
    "lunch3_share_cool": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_expose_1"
            },
            {
                "next": "lunch3_end"
            }
        ]
    },
    "lunch3_share_neg": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "center": "assets/images/characters/yuna_bored.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "branches": [
            {
                "condition": "day3_has_multiple_dates",
                "next": "lunch3_expose_1"
            },
            {
                "next": "lunch3_end"
            }
        ]
    },
    "lunch3_share_solo": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_soft_smile.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        },
        "next": "lunch3_end"
    },
    "lunch3_harem_1": {
        "background": "assets/images/background/room_school.png",
        "setFlags": [
            "harem_seed"
        ],
        "next": "lunch3_end",
        "characters": {
            "left": "assets/images/characters/seyoun_smile.png",
            "center": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/dain_laugh.png"
        }
    },
    "lunch3_end": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "after3_start"
    },
    "lunch3_give_seo_dain_neg": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "lunch3_give_seo_3_check"
    },
    "lunch3_give_seo_yuna_neg": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "lunch3_end"
    },
    "lunch3_give_dain_seo_neg": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "lunch3_give_dain_3_check"
    },
    "lunch3_give_dain_yuna_neg": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "lunch3_end"
    },
    "lunch3_give_yuna_seo_neg": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "lunch3_give_yuna_3_check"
    },
    "lunch3_give_yuna_dain_neg": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "lunch3_end"
    },
    "lunch3_give_dain_3_aff_check": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "lunch3_dain_witness_1"
            },
            {
                "minAffinity": 15,
                "next": "lunch3_give_dain_yuna_mid"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_dain_yuna_low"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_dain_yuna_low"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_dain_yuna_neg"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch3_give_yuna_3_aff_check": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 35,
                "next": "lunch3_give_yuna_3"
            },
            {
                "minAffinity": 15,
                "next": "lunch3_give_yuna_dain_mid"
            },
            {
                "minAffinity": 0,
                "next": "lunch3_give_yuna_dain_low"
            },
            {
                "minAffinity": -19,
                "next": "lunch3_give_yuna_dain_low"
            },
            {
                "minAffinity": -100,
                "next": "lunch3_give_yuna_dain_neg"
            }
        ],
        "routeBeforeRender": true
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day3_2_lunch",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[3], scenes);
})();
