/**
 * ============================================================================
 * CUPID - day4_3_afterschool
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[4]) SCENARIO[4] = {};

(() => {
    const scenes = {
    "confess_seo_1": {
        "background": "assets/images/background/school.png",
        "backgroundVariant": "warm",
        "character": null,
        "bgm": "confession.mp3",
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "confess_seo_2"
            },
            {
                "condition": "route_yuna",
                "next": "confess_yuna_1"
            },
            {
                "condition": "route_dain",
                "next": "confess_dain_1"
            },
            {
                "next": "day4_night_start"
            }
        ]
    },
    "confess_seo_2": {
        "background": "assets/images/background/school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_normal.webp",
        "bgm": "confession.mp3",
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 0,
            "fallback": "confess_seo_low"
        },
        "branches": [
            {
                "condition": "chose_seoyeon_lunch",
                "next": "confess_seo_3"
            },
            {
                "next": "confess_seo_3b"
            }
        ]
    },
    "confess_seo_3": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_normal.webp",
        "next": "confess_seo_4"
    },
    "confess_seo_3b": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_normal.webp",
        "next": "confess_seo_4"
    },
    "confess_seo_4": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_soft_smile.webp",
        "next": "confess_seo_4_b"
    },
    "confess_seo_4_b": {
        "routeBeforeRender": true,
        "next": "confess_seo_5"
    },
    "confess_seo_5": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "confess_seo_choice"
    },
    "confess_seo_choice": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_very_shy.webp",
        "choices": [
            {
                "next": "confess_seo_yes_1",
                "setFlags": [
                    "confessed_seoyeon"
                ]
            },
            {
                "next": "confess_seo_no_1",
                "setFlags": [
                    "postponed_seoyeon"
                ]
            },
            {
                "next": "confess_seo_no_evade",
                "stats": {
                    "Seoyeon": {
                        "affinity": -4
                    }
                },
                "setFlags": [
                    "postponed_seoyeon"
                ]
            },
            {
                "next": "confess_seo_no_evade",
                "stats": {
                    "Seoyeon": {
                        "affinity": -5
                    }
                },
                "setFlags": [
                    "postponed_seoyeon"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 1.5,
        "ambient": "none"
    },
    "confess_seo_yes_1": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_surprised.webp",
        "next": "confess_seo_yes_2",
        "framing": "close",
        "ambient": "none"
    },
    "confess_seo_yes_2": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_surprised.webp",
        "next": "confess_seo_yes_3",
        "framing": "close",
        "ambient": "none"
    },
    "confess_seo_yes_3": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "confess_seo_yes_4",
        "framing": "close",
        "ambient": "none",
        "sfx": "synth:heartbeat"
    },
    "confess_seo_yes_4": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "confess_seo_yes_5",
        "framing": "close"
    },
    "confess_seo_yes_5": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_worried.webp",
        "framing": "close",
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "confess_seo_yes_6"
            },
            {
                "minAffinity": 40,
                "next": "confess_seo_yes_mid_1"
            },
            {
                "minAffinity": 0,
                "next": "confess_seo_yes_low_1"
            },
            {
                "minAffinity": -19,
                "next": "confess_seo_yes_low_1"
            },
            {
                "minAffinity": -100,
                "next": "confess_seo_yes_neg"
            }
        ]
    },
    "confess_seo_yes_6": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_soft_smile.webp",
        "next": "confess_seo_yes_7",
        "framing": "close"
    },
    "confess_seo_yes_7": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_very_shy.webp",
        "framing": "intimate",
        "next": "confess_seo_yes_8"
    },
    "confess_seo_yes_8": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_very_shy.webp",
        "next": "confess_seo_yes_9",
        "framing": "intimate",
        "bgm": "confession.mp3"
    },
    "confess_seo_yes_9": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "confess_seo_yes_10",
        "framing": "intimate"
    },
    "confess_seo_yes_10": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "confess_seo_yes_11",
        "framing": "intimate"
    },
    "confess_seo_yes_11": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "confess_seo_yes_11_b",
        "framing": "close"
    },
    "confess_seo_yes_11_b": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_soft_smile.webp",
        "next": "confess_seo_yes_12",
        "framing": "close"
    },
    "confess_seo_yes_12": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_flushed.webp",
        "setFlags": [
            "day4_confession_accepted",
            "isDating_Seoyeon"
        ],
        "next": "day4_night_start",
        "framing": "close"
    },
    "confess_seo_no_1": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_normal.webp",
        "next": "confess_seo_no_2"
    },
    "confess_seo_no_2": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_worried.webp",
        "next": "confess_seo_no_3"
    },
    "confess_seo_no_evade": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_pout.webp",
        "setFlags": [
            "day4_waited"
        ],
        "next": "day4_night_start"
    },
    "confess_seo_no_3": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_worried.webp",
        "next": "confess_seo_no_4"
    },
    "confess_seo_no_4": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "setFlags": [
            "day4_waited"
        ],
        "next": "confess_seo_no_4_b"
    },
    "confess_seo_no_4_b": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "day4_night_start"
    },
    "confess_yuna_1": {
        "background": "assets/images/background/street.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "bgm": "confession.mp3",
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": 0,
            "fallback": "confess_yuna_low"
        },
        "next": "confess_yuna_2"
    },
    "confess_yuna_2": {
        "background": "assets/images/background/street.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "branches": [
            {
                "condition": "chose_yuna_lunch",
                "next": "confess_yuna_3"
            },
            {
                "next": "confess_yuna_3b"
            }
        ]
    },
    "confess_yuna_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "confess_yuna_4"
    },
    "confess_yuna_3b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "confess_yuna_4"
    },
    "confess_yuna_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_soft_smile.webp",
        "next": "confess_yuna_5"
    },
    "confess_yuna_5": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "confess_yuna_choice"
    },
    "confess_yuna_choice": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "choices": [
            {
                "next": "confess_yuna_yes_1",
                "setFlags": [
                    "confessed_yuna"
                ]
            },
            {
                "next": "confess_yuna_no_1",
                "setFlags": [
                    "postponed_yuna"
                ]
            },
            {
                "next": "confess_yuna_no_evade",
                "stats": {
                    "Yuna": {
                        "affinity": -4
                    }
                },
                "setFlags": [
                    "postponed_yuna"
                ]
            },
            {
                "next": "confess_yuna_no_evade",
                "stats": {
                    "Yuna": {
                        "affinity": -5
                    }
                },
                "setFlags": [
                    "postponed_yuna"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 1.5,
        "ambient": "none"
    },
    "confess_yuna_yes_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "confess_yuna_yes_2",
        "framing": "close",
        "ambient": "none",
        "routeBeforeRender": true
    },
    "confess_yuna_yes_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_surprised.webp",
        "next": "confess_yuna_yes_3",
        "framing": "close",
        "ambient": "none"
    },
    "confess_yuna_yes_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_surprised.webp",
        "next": "confess_yuna_yes_3_b",
        "framing": "close",
        "ambient": "none",
        "sfx": "synth:heartbeat"
    },
    "confess_yuna_yes_3_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "confess_yuna_yes_4",
        "framing": "close",
        "routeBeforeRender": true
    },
    "confess_yuna_yes_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_flushed.webp",
        "next": "confess_yuna_yes_5",
        "framing": "close"
    },
    "confess_yuna_yes_5": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_touched.webp",
        "next": "confess_yuna_yes_6",
        "framing": "close"
    },
    "confess_yuna_yes_6": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "framing": "close",
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "confess_yuna_yes_6_b"
            },
            {
                "minAffinity": 40,
                "next": "confess_yuna_yes_mid_1"
            },
            {
                "minAffinity": 0,
                "next": "confess_yuna_yes_low_1"
            },
            {
                "minAffinity": -19,
                "next": "confess_yuna_yes_low_1"
            },
            {
                "minAffinity": -100,
                "next": "confess_yuna_yes_neg"
            }
        ]
    },
    "confess_yuna_yes_6_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "confess_yuna_yes_7",
        "framing": "intimate"
    },
    "confess_yuna_yes_7": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "framing": "intimate",
        "next": "confess_yuna_yes_8"
    },
    "confess_yuna_yes_8": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "confess_yuna_yes_8_b",
        "framing": "intimate"
    },
    "confess_yuna_yes_8_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "confess_yuna_yes_8_c",
        "framing": "intimate",
        "routeBeforeRender": true
    },
    "confess_yuna_yes_8_c": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "confess_yuna_yes_9",
        "framing": "intimate"
    },
    "confess_yuna_yes_9": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_touched.webp",
        "setFlags": [
            "day4_confession_accepted",
            "isDating_Yuna"
        ],
        "next": "confess_yuna_yes_9_b",
        "framing": "intimate",
        "bgm": "confession.mp3"
    },
    "confess_yuna_yes_9_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "day4_night_start",
        "framing": "intimate"
    },
    "confess_yuna_no_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "confess_yuna_no_2"
    },
    "confess_yuna_no_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "confess_yuna_no_3"
    },
    "confess_yuna_no_evade": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_cold.webp",
        "setFlags": [
            "day4_waited"
        ],
        "next": "day4_night_start"
    },
    "confess_yuna_no_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "confess_yuna_no_4"
    },
    "confess_yuna_no_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "setFlags": [
            "day4_waited"
        ],
        "next": "confess_yuna_no_4_b"
    },
    "confess_yuna_no_4_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "day4_night_start"
    },
    "confess_dain_1": {
        "background": "assets/images/background/school_back.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/dain_date_soft_smile.webp",
        "bgm": "confession.mp3",
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": 0,
            "fallback": "confess_dain_low"
        },
        "next": "confess_dain_2"
    },
    "confess_dain_2": {
        "background": "assets/images/background/school_back.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/dain_date_normal.webp",
        "branches": [
            {
                "condition": "chose_dain_lunch",
                "next": "confess_dain_3"
            },
            {
                "next": "confess_dain_3b"
            }
        ]
    },
    "confess_dain_3": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_4"
    },
    "confess_dain_3b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_4"
    },
    "confess_dain_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_sweat.webp",
        "next": "confess_dain_5"
    },
    "confess_dain_5": {
        "next": "confess_dain_choice",
        "routeBeforeRender": true
    },
    "confess_dain_choice": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_sweat.webp",
        "choices": [
            {
                "next": "confess_dain_yes_1",
                "setFlags": [
                    "confessed_dain"
                ]
            },
            {
                "next": "confess_dain_no_1",
                "setFlags": [
                    "postponed_dain"
                ]
            },
            {
                "next": "confess_dain_no_evade",
                "stats": {
                    "Dain": {
                        "affinity": -4
                    }
                },
                "setFlags": [
                    "postponed_dain"
                ]
            },
            {
                "next": "confess_dain_no_evade",
                "stats": {
                    "Dain": {
                        "affinity": -5
                    }
                },
                "setFlags": [
                    "postponed_dain"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 1.5,
        "ambient": "none"
    },
    "confess_dain_yes_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_yes_2",
        "framing": "close",
        "ambient": "none"
    },
    "confess_dain_yes_2": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_yes_3",
        "framing": "close",
        "ambient": "none",
        "routeBeforeRender": true
    },
    "confess_dain_yes_3": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_yes_3_b",
        "framing": "close",
        "ambient": "none",
        "sfx": "synth:heartbeat"
    },
    "confess_dain_yes_3_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_surprised.webp",
        "next": "confess_dain_yes_4",
        "framing": "close"
    },
    "confess_dain_yes_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_flushed.webp",
        "next": "confess_dain_yes_5",
        "framing": "close"
    },
    "confess_dain_yes_5": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_yes_6",
        "framing": "close",
        "routeBeforeRender": true
    },
    "confess_dain_yes_6": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_shy.webp",
        "framing": "close",
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "confess_dain_yes_7"
            },
            {
                "minAffinity": 40,
                "next": "confess_dain_yes_mid_1"
            },
            {
                "minAffinity": 0,
                "next": "confess_dain_yes_low_1"
            },
            {
                "minAffinity": -19,
                "next": "confess_dain_yes_low_1"
            },
            {
                "minAffinity": -100,
                "next": "confess_dain_yes_neg"
            }
        ]
    },
    "confess_dain_yes_7": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_shy.webp",
        "framing": "intimate",
        "next": "confess_dain_yes_8"
    },
    "confess_dain_yes_8": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_very_shy.webp",
        "next": "confess_dain_yes_8_b",
        "framing": "intimate"
    },
    "confess_dain_yes_8_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_shy.webp",
        "next": "confess_dain_yes_9",
        "framing": "intimate"
    },
    "confess_dain_yes_9": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_flushed.webp",
        "next": "confess_dain_yes_9_b",
        "framing": "intimate"
    },
    "confess_dain_yes_9_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_touched.webp",
        "next": "confess_dain_yes_10",
        "framing": "intimate",
        "bgm": "confession.mp3"
    },
    "confess_dain_yes_10": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_shy.webp",
        "setFlags": [
            "day4_confession_accepted",
            "isDating_Dain"
        ],
        "next": "confess_dain_yes_10_b",
        "framing": "intimate"
    },
    "confess_dain_yes_10_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_laugh.webp",
        "next": "day4_night_start",
        "framing": "intimate"
    },
    "confess_dain_no_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_no_2"
    },
    "confess_dain_no_2": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_normal.webp",
        "next": "confess_dain_no_3"
    },
    "confess_dain_no_evade": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_pout.webp",
        "setFlags": [
            "day4_waited"
        ],
        "next": "day4_night_start"
    },
    "confess_dain_no_3": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_sweat.webp",
        "sfx": "synth:volleyball",
        "next": "confess_dain_no_4"
    },
    "confess_dain_no_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_sad.webp",
        "setFlags": [
            "day4_waited"
        ],
        "next": "confess_dain_no_4_b"
    },
    "confess_dain_no_4_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_sad.webp",
        "next": "day4_night_start"
    },
    "confess_seo_low": {
        "background": "assets/images/background/school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "setFlags": [
            "day4_waited",
            "day4_distance_seoyeon"
        ],
        "next": "day4_night_start"
    },
    "confess_yuna_low": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "setFlags": [
            "day4_waited",
            "day4_distance_yuna"
        ],
        "next": "day4_night_start"
    },
    "confess_dain_low": {
        "background": "assets/images/background/school_back.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/dain_date_sad.webp",
        "setFlags": [
            "day4_waited",
            "day4_distance_dain"
        ],
        "next": "day4_night_start"
    },
    "confess_seo_yes_mid_1": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_worried.webp",
        "next": "confess_seo_yes_11",
        "bgm": "sunset2.mp3"
    },
    "confess_seo_yes_low_1": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_pout.webp",
        "setFlags": [
            "postponed_seoyeon",
            "day4_waited"
        ],
        "next": "day4_night_start",
        "bgm": "sunset2.mp3"
    },
    "confess_yuna_yes_mid_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "setFlags": [
            "day4_confession_accepted",
            "isDating_Yuna"
        ],
        "next": "confess_yuna_yes_9_b",
        "bgm": "sunset2.mp3"
    },
    "confess_yuna_yes_low_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_bored.webp",
        "setFlags": [
            "postponed_yuna",
            "day4_waited"
        ],
        "next": "day4_night_start",
        "bgm": "sunset2.mp3"
    },
    "confess_dain_yes_mid_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_shy.webp",
        "setFlags": [
            "day4_confession_accepted",
            "isDating_Dain"
        ],
        "next": "confess_dain_yes_10_b",
        "bgm": "sunset2.mp3"
    },
    "confess_dain_yes_low_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_sad.webp",
        "setFlags": [
            "postponed_dain",
            "day4_waited"
        ],
        "next": "day4_night_start",
        "bgm": "sunset2.mp3"
    },
    "confess_seo_yes_neg": {
        "background": "assets/images/background/top_school.png",
        "backgroundVariant": "warm",
        "character": "assets/images/characters/seyoun_date_cold.webp",
        "setFlags": [
            "postponed_seoyeon",
            "day4_waited"
        ],
        "next": "day4_night_start",
        "bgm": "sunset2.mp3"
    },
    "confess_yuna_yes_neg": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_bored.webp",
        "setFlags": [
            "postponed_yuna",
            "day4_waited"
        ],
        "next": "day4_night_start",
        "bgm": "sunset2.mp3"
    },
    "confess_dain_yes_neg": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_date_cold.webp",
        "setFlags": [
            "postponed_dain",
            "day4_waited"
        ],
        "next": "day4_night_start",
        "bgm": "sunset2.mp3"
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day4_3_afterschool",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[4], scenes);
})();
