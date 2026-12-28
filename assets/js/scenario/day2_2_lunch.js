/**
 * ============================================================================
 * CUPID - day2_2_lunch
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[2]) SCENARIO[2] = {};

(() => {
    const scenes = {
    "lunch2_start": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "daily.mp3",
        "next": "lunch2_choice"
    },
    "lunch2_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "choices": [
            {
                "next": "lunch2_yuna_1",
                "setFlags": [
                    "chose_yuna_lunch2"
                ]
            },
            {
                "next": "lunch2_seo_1_check",
                "setFlags": [
                    "chose_seoyeon_lunch2"
                ]
            },
            {
                "next": "lunch2_dain_1_check",
                "setFlags": [
                    "chose_dain_lunch2"
                ]
            }
        ]
    },
    "lunch2_seo_1_check": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "branches": [
            {
                "condition": "chose_seoyeon_lunch",
                "next": "lunch2_seo_1"
            },
            {
                "next": "lunch2_seo_1b"
            }
        ]
    },
    "lunch2_seo_1b": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "bgm": "daily.mp3",
        "next": "lunch2_seo_2b_check"
    },
    "lunch2_seo_2b_check": {
        "branches": [
            {
                "condition": "chose_dain_lunch",
                "next": "lunch2_seo_2b_dain_aff"
            },
            {
                "condition": "chose_yuna_lunch",
                "next": "lunch2_seo_2b_yuna_aff"
            },
            {
                "next": "lunch2_seo_2b"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch2_seo_2b": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_seo_2b_warm"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_seo_2b_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_seo_2b_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_seo_2_neg"
            }
        ]
    },
    "lunch2_seo_2b_dain_aff": {
        "background": "assets/images/background/top_school.png",
        "character": null,
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_seo_2b_dain"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_seo_2b_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_seo_2b_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_seo_2_neg"
            }
        ],
        "next": "lunch2_seo_2_neg"
    },
    "lunch2_seo_2b_dain": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_pout.png",
        "next": "lunch2_seo_3b_dain",
        "stats": {
            "Seoyeon": {
                "affinity": 6
            }
        }
    },
    "lunch2_seo_3b_dain": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "lunch2_seo_4b_dain"
    },
    "lunch2_seo_4b_dain": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "lunch2_seo_5b_dain"
    },
    "lunch2_seo_5b_dain": {
        "routeBeforeRender": true,
        "next": "lunch2_seo_6b_dain"
    },
    "lunch2_seo_6b_dain": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "lunch2_seo_7"
    },
    "lunch2_seo_2b_yuna_aff": {
        "background": "assets/images/background/top_school.png",
        "character": null,
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_seo_2b_yuna"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_seo_2b_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_seo_2b_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_seo_2_neg"
            }
        ],
        "next": "lunch2_seo_2_neg"
    },
    "lunch2_seo_2b_yuna": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_suspicious.png",
        "next": "lunch2_seo_3b_yuna",
        "stats": {
            "Seoyeon": {
                "affinity": 6
            }
        }
    },
    "lunch2_seo_3b_yuna": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "lunch2_seo_4b_yuna"
    },
    "lunch2_seo_4b_yuna": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_surprised.png",
        "next": "lunch2_seo_5b_yuna"
    },
    "lunch2_seo_5b_yuna": {
        "routeBeforeRender": true,
        "next": "lunch2_seo_6b_yuna"
    },
    "lunch2_seo_6b_yuna": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_smile.png",
        "next": "lunch2_seo_7"
    },
    "lunch2_seo_1": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "bgm": "daily.mp3",
        "next": "lunch2_seo_2"
    },
    "lunch2_seo_2": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_seo_2_warm"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_seo_2_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_seo_2_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_seo_2_neg"
            }
        ]
    },
    "lunch2_seo_3": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "lunch2_seo_4"
    },
    "lunch2_seo_4": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "lunch2_seo_5"
    },
    "lunch2_seo_5": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "lunch2_seo_6"
    },
    "lunch2_seo_6": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "lunch2_seo_7"
    },
    "lunch2_seo_7": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "lunch2_seo_9"
    },
    "lunch2_seo_9": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_laugh.png"
        },
        "next": "lunch2_seo_10"
    },
    "lunch2_seo_10": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_11"
    },
    "lunch2_seo_11": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_laugh.png"
        },
        "next": "lunch2_seo_12"
    },
    "lunch2_seo_12": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "branches": [
            {
                "condition": "chose_dain_lunch",
                "next": "lunch2_seo_13"
            },
            {
                "next": "lunch2_seo_13b"
            }
        ]
    },
    "lunch2_seo_13": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "next": "lunch2_seo_14"
    },
    "lunch2_seo_13b": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_13b_b"
    },
    "lunch2_seo_13b_b": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_14"
    },
    "lunch2_seo_14": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_smirk.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "next": "lunch2_seo_15"
    },
    "lunch2_seo_15": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "next": "lunch2_seo_16"
    },
    "lunch2_seo_16": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "next": "lunch2_seo_17"
    },
    "lunch2_seo_17": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_pout.png"
        },
        "next": "lunch2_seo_19"
    },
    "lunch2_seo_19": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_20"
    },
    "lunch2_seo_20": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_normal.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_choice"
    },
    "lunch2_seo_choice": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_shy.png",
            "right": "assets/images/characters/dain_surprised.png"
        },
        "choices": [
            {
                "next": "lunch2_seo_c1_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": 4
                    }
                }
            },
            {
                "next": "lunch2_seo_c2_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": 2
                    }
                }
            },
            {
                "next": "lunch2_seo_trap_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": -2
                    }
                }
            }
        ]
    },
    "lunch2_seo_c1_1": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_shy.png",
            "right": "assets/images/characters/dain_surprised.png"
        },
        "next": "lunch2_seo_c1_2"
    },
    "lunch2_seo_c1_2": {
        "routeBeforeRender": true,
        "next": "lunch2_seo_c1_2_b"
    },
    "lunch2_seo_c1_2_b": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_shy.png",
            "right": "assets/images/characters/dain_surprised.png"
        },
        "next": "lunch2_seo_c1_3"
    },
    "lunch2_seo_c1_3": {
        "routeBeforeRender": true,
        "next": "lunch2_seo_c1_3_b"
    },
    "lunch2_seo_c1_3_b": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_shy.png",
            "right": "assets/images/characters/dain_surprised.png"
        },
        "next": "lunch2_seo_c1_4"
    },
    "lunch2_seo_c1_4": {
        "routeBeforeRender": true,
        "next": "lunch2_seo_c1_5"
    },
    "lunch2_seo_c1_5": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_shy.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_end_c1"
    },
    "lunch2_seo_end_c1": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_end_b",
        "characters": {
            "left": "assets/images/characters/seyoun_shy.png",
            "right": "assets/images/characters/dain_awkward.png"
        }
    },
    "lunch2_seo_c2_1": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_c2_2"
    },
    "lunch2_seo_trap_1": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_end_c3"
    },
    "lunch2_seo_end_c3": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_cold.png",
            "right": "assets/images/characters/dain_awkward.png"
        },
        "next": "lunch2_dain_end_b"
    },
    "lunch2_seo_c2_2": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_soft_smile.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_seo_c2_3"
    },
    "lunch2_seo_c2_3": {
        "next": "lunch2_seo_end_c2",
        "routeBeforeRender": true
    },
    "lunch2_seo_end_c2": {
        "background": "assets/images/background/top_school.png",
        "characters": {
            "left": "assets/images/characters/seyoun_pout.png",
            "right": "assets/images/characters/dain_normal.png"
        },
        "next": "lunch2_dain_end_b"
    },
    "lunch2_dain_1_check": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "branches": [
            {
                "condition": "chose_seoyeon_lunch",
                "next": "lunch2_dain_1b_seo"
            },
            {
                "condition": "chose_dain_lunch",
                "next": "lunch2_dain_1"
            },
            {
                "condition": "chose_yuna_lunch",
                "next": "lunch2_dain_1b_yuna"
            },
            {
                "next": "lunch2_dain_1b"
            }
        ]
    },
    "lunch2_dain_1b": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "bgm": "daily2.mp3",
        "next": "lunch2_dain_tone"
    },
    "lunch2_dain_1b_seo": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "bgm": "daily2.mp3",
        "next": "lunch2_dain_1b_seo_aff"
    },
    "lunch2_dain_1b_seo_aff": {
        "background": "assets/images/background/store.png",
        "character": null,
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_dain_2b_seo"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_dain_2_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_dain_2_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_dain_2_neg"
            }
        ],
        "next": "lunch2_dain_2_neg"
    },
    "lunch2_dain_2b_seo": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day1_lied_to_dain",
                "next": "lunch2_dain_2b_seo_lied"
            },
            {
                "next": "lunch2_dain_2b_seo_honest"
            }
        ]
    },
    "lunch2_dain_2b_seo_honest": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_smirk.png",
        "stats": {
            "Dain": {
                "affinity": 6
            }
        },
        "next": "lunch2_dain_3b_seo"
    },
    "lunch2_dain_2b_seo_lied": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "stats": {
            "Dain": {
                "affinity": 6
            }
        },
        "next": "lunch2_dain_3b_seo_lied"
    },
    "lunch2_dain_3b_seo_lied": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "lunch2_dain_4b_seo"
    },
    "lunch2_dain_3b_seo": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_4b_seo"
    },
    "lunch2_dain_4b_seo": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "lunch2_dain_5b"
    },
    "lunch2_dain_1b_yuna": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "bgm": "daily2.mp3",
        "next": "lunch2_dain_1b_yuna_aff"
    },
    "lunch2_dain_1b_yuna_aff": {
        "background": "assets/images/background/store.png",
        "character": null,
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_dain_2b_yuna"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_dain_2_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_dain_2_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_dain_2_neg"
            }
        ],
        "next": "lunch2_dain_2_neg"
    },
    "lunch2_dain_2b_yuna": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "stats": {
            "Dain": {
                "affinity": 6
            }
        },
        "next": "lunch2_dain_3b_yuna"
    },
    "lunch2_dain_3b_yuna": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_4b_yuna"
    },
    "lunch2_dain_4b_yuna": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "lunch2_dain_5b"
    },
    "lunch2_dain_1": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "bgm": "daily2.mp3",
        "next": "lunch2_dain_tone"
    },
    "lunch2_dain_2": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_proud.png",
        "stats": {
            "Dain": {
                "affinity": 6
            }
        },
        "branches": [
            {
                "condition": "chose_dain_lunch",
                "next": "lunch2_dain_3"
            },
            {
                "next": "lunch2_dain_3b"
            }
        ]
    },
    "lunch2_dain_3": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_4"
    },
    "lunch2_dain_4": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "lunch2_dain_5"
    },
    "lunch2_dain_5": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "lunch2_dain_6"
    },
    "lunch2_dain_3b": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_4b"
    },
    "lunch2_dain_4b": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_5b"
    },
    "lunch2_dain_5b": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "lunch2_dain_6"
    },
    "lunch2_dain_6": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "lunch2_dain_7"
    },
    "lunch2_dain_7": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "lunch2_dain_8"
    },
    "lunch2_dain_8": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "lunch2_dain_9"
    },
    "lunch2_dain_9": {
        "background": "assets/images/background/school_hallway.png",
        "next": "lunch2_dain_11",
        "characters": {
            "left": "assets/images/characters/dain_normal.png",
            "right": {
                "src": "assets/images/characters/seyoun_normal.png",
                "framing": "far"
            }
        }
    },
    "lunch2_dain_11": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_confused.png",
        "next": "lunch2_dain_12"
    },
    "lunch2_dain_12": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_13"
    },
    "lunch2_dain_13": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_suspicious.png",
        "next": "lunch2_dain_choice"
    },
    "lunch2_dain_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_pout.png",
        "choices": [
            {
                "next": "lunch2_dain_c1_1",
                "stats": {
                    "Dain": {
                        "affinity": -3
                    }
                }
            },
            {
                "next": "lunch2_dain_c2_1",
                "stats": {
                    "Dain": {
                        "affinity": 0
                    }
                }
            },
            {
                "next": "lunch2_dain_c3_1",
                "stats": {
                    "Dain": {
                        "affinity": 4
                    }
                }
            }
        ]
    },
    "lunch2_dain_c1_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "lunch2_dain_end"
    },
    "lunch2_dain_c2_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_suspicious.png",
        "next": "lunch2_dain_end"
    },
    "lunch2_dain_c3_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "lunch2_dain_c3_2"
    },
    "lunch2_dain_c3_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "lunch2_dain_end"
    },
    "lunch2_dain_end": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "lunch2_dain_end_b"
    },
    "lunch2_dain_end_b": {
        "background": "assets/images/background/playground.png",
        "character": null,
        "setFlags": [
            "day2_pe_done"
        ],
        "next": "lunch2_dain_end_c"
    },
    "lunch2_dain_end_c": {
        "background": "assets/images/background/playground.png",
        "character": null,
        "branches": [
            {
                "condition": "nurse_day1",
                "next": "lunch2_dain_end_d"
            },
            {
                "next": "lunch2_dain_end_ins4_first"
            }
        ]
    },
    "lunch2_dain_end_d": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "next": "lunch2_dain_end_e"
    },
    "lunch2_dain_end_e": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "lunch2_dain_end_f"
    },
    "lunch2_dain_end_ins4_first": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "next": "lunch2_dain_end_ins5_first"
    },
    "lunch2_dain_end_ins5_first": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "lunch2_dain_end_f"
    },
    "lunch2_dain_end_f": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "branches": [
            {
                "condition": "nurse_day1",
                "next": "lunch2_dain_end_g"
            },
            {
                "next": "lunch2_dain_end_ins7_first"
            }
        ]
    },
    "lunch2_dain_end_g": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smirk.png",
        "next": "lunch2_dain_end_i"
    },
    "lunch2_dain_end_ins7_first": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "lunch2_dain_end_i"
    },
    "lunch2_dain_end_i": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "lunch2_dain_end_j"
    },
    "lunch2_dain_end_j": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "lunch2_dain_end_l"
    },
    "lunch2_dain_end_l": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "lunch2_dain_end_m"
    },
    "lunch2_dain_end_m": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "lunch2_dain_end_n"
    },
    "lunch2_dain_end_n": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "lunch2_dain_end_o",
        "routeBeforeRender": true
    },
    "lunch2_dain_end_o": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "lunch2_dain_end_p",
        "routeBeforeRender": true
    },
    "lunch2_dain_end_p": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_proud.png",
        "next": "lunch2_dain_end_q"
    },
    "lunch2_dain_end_q": {
        "next": "lunch2_dain_end_r",
        "routeBeforeRender": true
    },
    "lunch2_dain_end_r": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "nurse_day1",
                "next": "lunch2_dain_end_r_known"
            },
            {
                "next": "lunch2_dain_end_r_first"
            }
        ]
    },
    "lunch2_dain_end_r_first": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_surprised.png",
        "next": "lunch2_dain_end_s"
    },
    "lunch2_dain_end_r_known": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_surprised.png",
        "next": "lunch2_dain_end_s"
    },
    "lunch2_dain_end_s": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_awkward.png",
        "next": "lunch2_dain_end_t"
    },
    "lunch2_dain_end_t": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "lunch2_dain_end_u"
    },
    "lunch2_dain_end_u": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "lunch2_dain_end_v"
    },
    "lunch2_dain_end_v": {
        "next": "lunch2_dain_end_w",
        "routeBeforeRender": true
    },
    "lunch2_dain_end_w": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "lunch2_dain_end_x"
    },
    "lunch2_dain_end_x": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "lunch2_dain_end_y"
    },
    "lunch2_dain_end_y": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "lunch2_dain_end_z"
    },
    "lunch2_dain_end_z": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "lunch2_dain_end_c2",
        "routeBeforeRender": true
    },
    "lunch2_dain_end_c2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "branches": [
            {
                "condition": "nurse_day1",
                "next": "lunch2_dain_end_nurse_short1"
            },
            {
                "next": "after2_start"
            }
        ]
    },
    "lunch2_dain_end_nurse_short1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "after2_start",
        "routeBeforeRender": true
    },
    "lunch2_yuna_1": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "bgm": "night1.mp3",
        "next": "lunch2_yuna_intro_check"
    },
    "lunch2_yuna_intro_check": {
        "branches": [
            {
                "condition": "chose_seoyeon_lunch",
                "next": "lunch2_yuna_3_seo_aff"
            },
            {
                "condition": "chose_yuna_lunch",
                "next": "lunch2_yuna_3_yuna_aff"
            },
            {
                "next": "lunch2_yuna_3"
            }
        ],
        "routeBeforeRender": true
    },
    "lunch2_yuna_3": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_yuna_3_warm"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_yuna_3_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_yuna_3_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_yuna_3_neg"
            }
        ]
    },
    "lunch2_yuna_4": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_5"
    },
    "lunch2_yuna_5": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_6"
    },
    "lunch2_yuna_6": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_7"
    },
    "lunch2_yuna_7": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "lunch2_yuna_8"
    },
    "lunch2_yuna_8": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_9"
    },
    "lunch2_yuna_3_seo_aff": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": null,
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_yuna_3_seo"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_yuna_3_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_yuna_3_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_yuna_3_neg"
            }
        ],
        "next": "lunch2_yuna_3_neg"
    },
    "lunch2_yuna_3_seo": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_surprised.png",
        "stats": {
            "Yuna": {
                "affinity": 6
            }
        },
        "next": "lunch2_yuna_4_seo"
    },
    "lunch2_yuna_4_seo": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_5_seo"
    },
    "lunch2_yuna_5_seo": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_6_seo"
    },
    "lunch2_yuna_6_seo": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_7_seo"
    },
    "lunch2_yuna_7_seo": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_8_seo",
        "routeBeforeRender": true
    },
    "lunch2_yuna_8_seo": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_9",
        "routeBeforeRender": true
    },
    "lunch2_yuna_3_yuna_aff": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": null,
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_yuna_3_yuna"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_yuna_3_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_yuna_3_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_yuna_3_neg"
            }
        ],
        "next": "lunch2_yuna_3_neg"
    },
    "lunch2_yuna_3_yuna": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "stats": {
            "Yuna": {
                "affinity": 6
            }
        },
        "next": "lunch2_yuna_4_yuna"
    },
    "lunch2_yuna_4_yuna": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_5_yuna"
    },
    "lunch2_yuna_5_yuna": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_6_yuna"
    },
    "lunch2_yuna_6_yuna": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_7_yuna"
    },
    "lunch2_yuna_7_yuna": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "lunch2_yuna_8_yuna"
    },
    "lunch2_yuna_8_yuna": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_9"
    },
    "lunch2_yuna_9": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "lunch2_yuna_10"
    },
    "lunch2_yuna_10": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_11"
    },
    "lunch2_yuna_11": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_13",
        "setFlags": [
            "visited_yuna_hideout"
        ]
    },
    "lunch2_yuna_13": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_14"
    },
    "lunch2_yuna_14": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_15"
    },
    "lunch2_yuna_15": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_16"
    },
    "lunch2_yuna_16": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_17"
    },
    "lunch2_yuna_17": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_17_b",
        "routeBeforeRender": true
    },
    "lunch2_yuna_17_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_choice"
    },
    "lunch2_yuna_choice": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "choices": [
            {
                "next": "lunch2_yuna_c1_1",
                "stats": {
                    "Yuna": {
                        "affinity": -3
                    }
                }
            },
            {
                "next": "lunch2_yuna_c2_1",
                "stats": {
                    "Yuna": {
                        "affinity": 4
                    }
                }
            },
            {
                "next": "lunch2_yuna_trap_compare",
                "stats": {
                    "Yuna": {
                        "affinity": -4
                    }
                }
            },
            {
                "next": "lunch2_yuna_trap_exclusive",
                "stats": {
                    "Yuna": {
                        "affinity": -5
                    }
                }
            }
        ]
    },
    "lunch2_yuna_trap_compare": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_trap_bridge"
    },
    "lunch2_yuna_trap_exclusive": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_trap_bridge"
    },
    "lunch2_yuna_trap_bridge": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "lunch2_yuna_end"
    },
    "lunch2_yuna_c1_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_c1_2"
    },
    "lunch2_yuna_c1_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_c1_3",
        "routeBeforeRender": true
    },
    "lunch2_yuna_c1_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_c1_4"
    },
    "lunch2_yuna_c1_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_c1_5"
    },
    "lunch2_yuna_c1_5": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_c1_6"
    },
    "lunch2_yuna_c1_6": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_worried.png",
        "next": "lunch2_yuna_c1_7"
    },
    "lunch2_yuna_c1_7": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_worried.png",
        "next": "lunch2_yuna_c1_9"
    },
    "lunch2_yuna_c1_9": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_c1_9_b"
    },
    "lunch2_yuna_c1_9_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_angry.png",
        "next": "lunch2_yuna_c1_10"
    },
    "lunch2_yuna_c1_10": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_c1_11"
    },
    "lunch2_yuna_c1_11": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_c1_12"
    },
    "lunch2_yuna_c1_12": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "lunch2_yuna_end"
    },
    "lunch2_yuna_c2_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_c2_3"
    },
    "lunch2_yuna_c2_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "lunch2_yuna_c2_4"
    },
    "lunch2_yuna_c2_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_c2_6"
    },
    "lunch2_yuna_c2_6": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_c2_7"
    },
    "lunch2_yuna_c2_7": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_yuna_c2_8",
        "routeBeforeRender": true
    },
    "lunch2_yuna_c2_8": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "lunch2_yuna_c2_9"
    },
    "lunch2_yuna_c2_9": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "lunch2_yuna_end"
    },
    "lunch2_yuna_end": {
        "character": "assets/images/characters/yuna_normal.png",
        "next": "lunch2_dain_end_b",
        "inheritVisualContext": true
    },
    "lunch2_seo_2_warm": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "stats": {
            "Seoyeon": {
                "affinity": 6
            }
        },
        "next": "lunch2_seo_3"
    },
    "lunch2_seo_2_cool": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "stats": {
            "Seoyeon": {
                "affinity": 6
            }
        },
        "next": "lunch2_seo_cool_cont"
    },
    "lunch2_seo_2_neg": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "lunch2_seo_neg_leave"
    },
    "lunch2_seo_2b_warm": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "stats": {
            "Seoyeon": {
                "affinity": 6
            }
        },
        "next": "lunch2_seo_7"
    },
    "lunch2_seo_2b_cool": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "stats": {
            "Seoyeon": {
                "affinity": 6
            }
        },
        "next": "lunch2_seo_cool_cont"
    },
    "lunch2_dain_tone": {
        "background": "assets/images/background/store.png",
        "character": null,
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 10,
                "next": "lunch2_dain_2"
            },
            {
                "minAffinity": 0,
                "next": "lunch2_dain_2_cool"
            },
            {
                "minAffinity": -19,
                "next": "lunch2_dain_2_cool"
            },
            {
                "minAffinity": -100,
                "next": "lunch2_dain_2_neg"
            }
        ],
        "next": "lunch2_dain_2_neg"
    },
    "lunch2_dain_2_cool": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_bored.png",
        "stats": {
            "Dain": {
                "affinity": 6
            }
        },
        "next": "lunch2_dain_cool_cont"
    },
    "lunch2_dain_2_neg": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "lunch2_dain_neg_leave"
    },
    "lunch2_dain_cool_cont": {
        "background": "assets/images/background/store.png",
        "character": "assets/images/characters/dain_bored.png",
        "next": "lunch2_dain_cool_leave"
    },
    "lunch2_dain_cool_leave": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "lunch2_dain_end_b"
    },
    "lunch2_yuna_3_warm": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_surprised.png",
        "stats": {
            "Yuna": {
                "affinity": 6
            }
        },
        "next": "lunch2_yuna_4"
    },
    "lunch2_yuna_3_cool": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_bored.png",
        "stats": {
            "Yuna": {
                "affinity": 6
            }
        },
        "next": "lunch2_yuna_cool_cont"
    },
    "lunch2_yuna_cool_cont": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "lunch2_yuna_end"
    },
    "lunch2_yuna_3_neg": {
        "background": "assets/images/background/annex_exhibit_hallway.png",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "lunch2_yuna_neg_leave"
    },
    "lunch2_seo_cool_cont": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "lunch2_seo_cool_leave"
    },
    "lunch2_seo_cool_leave": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after2_start"
    },
    "lunch2_seo_neg_leave": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after2_start"
    },
    "lunch2_dain_neg_leave": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "lunch2_dain_end_b"
    },
    "lunch2_yuna_neg_leave": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after2_start"
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day2_2_lunch",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[2], scenes);
})();
