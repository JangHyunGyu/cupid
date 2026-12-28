/**
 * ============================================================================
 * CUPID - day5_3_afterschool
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[5]) SCENARIO[5] = {};

(() => {
    const scenes = {
    "after5_start": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_penalty_deferred",
                "next": "after5_co_start"
            },
            {
                "next": "after5_normal_start"
            }
        ]
    },
    "after5_normal_start": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_confession_accepted",
                "next": "after5_normal_start_committed"
            },
            {
                "next": "after5_sunset_1"
            }
        ]
    },
    "after5_co_start": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "next": "after5_co_abandoned_branch",
        "timeOfDay": "sunset"
    },
    "after5_co_abandoned_branch": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "after5_co_teacher_1"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "after5_co_nurse_1"
            },
            {
                "condition": "route_seoyeon",
                "next": "after5_co_seo_1"
            },
            {
                "condition": "route_yuna",
                "next": "after5_co_yuna_1"
            },
            {
                "condition": "route_dain",
                "next": "after5_co_dain_1"
            },
            {
                "next": "after5_co_tempter_branch"
            }
        ]
    },
    "after5_co_seo_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_co_seo_2",
        "timeOfDay": "sunset"
    },
    "after5_co_seo_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after5_co_tempter_branch",
        "timeOfDay": "sunset"
    },
    "after5_co_yuna_1": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_co_yuna_2",
        "timeOfDay": "sunset"
    },
    "after5_co_yuna_2": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_angry.png",
        "next": "after5_co_tempter_branch",
        "timeOfDay": "sunset"
    },
    "after5_co_dain_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_co_dain_2",
        "timeOfDay": "sunset"
    },
    "after5_co_dain_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after5_co_tempter_branch",
        "timeOfDay": "sunset"
    },
    "after5_co_teacher_1": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "after5_co_teacher_2",
        "timeOfDay": "sunset"
    },
    "after5_co_teacher_2": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_firm.png",
        "next": "after5_co_tempter_branch",
        "timeOfDay": "sunset"
    },
    "after5_co_nurse_1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "after5_co_nurse_2",
        "timeOfDay": "sunset"
    },
    "after5_co_nurse_2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "after5_co_tempter_branch",
        "timeOfDay": "sunset"
    },
    "after5_co_tempter_branch": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_took_seoyeon_counteroffer",
                "next": "after5_co_tempter_seo_1"
            },
            {
                "condition": "day4_took_yuna_counteroffer",
                "next": "after5_co_tempter_yuna_1"
            },
            {
                "condition": "day4_took_dain_counteroffer",
                "next": "after5_co_tempter_dain_1"
            },
            {
                "next": "after5_sunset_1"
            }
        ]
    },
    "after5_co_tempter_seo_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_co_tempter_seo_2",
        "timeOfDay": "sunset"
    },
    "after5_co_tempter_seo_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_dry_smile.png",
        "next": "after5_sunset_1",
        "timeOfDay": "sunset"
    },
    "after5_co_tempter_yuna_1": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_co_tempter_yuna_2",
        "timeOfDay": "sunset"
    },
    "after5_co_tempter_yuna_2": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_sunset_1",
        "timeOfDay": "sunset"
    },
    "after5_co_tempter_dain_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_co_tempter_dain_2",
        "timeOfDay": "sunset"
    },
    "after5_co_tempter_dain_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "after5_sunset_1",
        "timeOfDay": "sunset"
    },
    "after5_waited_start_branch": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after5_farewell_yuna_check"
            },
            {
                "condition": "day4_took_seoyeon_counteroffer",
                "next": "after5_farewell_yuna_check"
            },
            {
                "next": "after5_farewell_seo_1"
            }
        ]
    },
    "after5_farewell_seo_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 40,
            "fallback": "after5_farewell_seo_skip"
        },
        "next": "after5_farewell_seo_affinity_check",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_affinity_check": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 80,
                "next": "after5_farewell_seo_high_1"
            },
            {
                "minAffinity": -100,
                "next": "after5_farewell_seo_2"
            }
        ],
        "next": "after5_farewell_seo_2",
        "routeBeforeRender": true
    },
    "after5_farewell_seo_high_1": {
        "next": "after5_farewell_seo_high_2",
        "routeBeforeRender": true
    },
    "after5_farewell_seo_high_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_farewell_seo_6_b",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_dry_smile.png",
        "excludeCondition": "route_seoyeon",
        "next": "after5_farewell_seo_3",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_firm.png",
        "excludeCondition": "route_seoyeon",
        "next": "after5_farewell_seo_4",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "excludeCondition": "route_seoyeon",
        "next": "after5_farewell_seo_5",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_5": {
        "next": "after5_farewell_seo_6",
        "routeBeforeRender": true
    },
    "after5_farewell_seo_6": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "excludeCondition": "route_seoyeon",
        "next": "after5_farewell_seo_6_b",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_6_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_back.png",
        "next": "after5_farewell_seo_7",
        "framing": "far",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_7": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after5_farewell_yuna_check",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_check": {
        "background": "assets/images/background/school_hallway.png",
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "route_yuna",
                "next": "after5_farewell_dain_check"
            },
            {
                "condition": "day4_took_yuna_counteroffer",
                "next": "after5_farewell_dain_check"
            },
            {
                "next": "after5_farewell_yuna_1"
            }
        ]
    },
    "after5_farewell_yuna_1": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_normal.png",
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": 40,
            "fallback": "after5_farewell_yuna_skip"
        },
        "next": "after5_farewell_yuna_affinity_check",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_affinity_check": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 80,
                "next": "after5_farewell_yuna_high_1"
            },
            {
                "minAffinity": -100,
                "next": "after5_farewell_yuna_2"
            }
        ],
        "next": "after5_farewell_yuna_2",
        "routeBeforeRender": true
    },
    "after5_farewell_yuna_high_1": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "after5_farewell_yuna_high_2",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_high_2": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_farewell_yuna_5b",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_2": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_normal.png",
        "excludeCondition": "route_yuna",
        "next": "after5_farewell_yuna_3",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_3": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_smile.png",
        "excludeCondition": "route_yuna",
        "next": "after5_farewell_yuna_4",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_4": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_sad.png",
        "excludeCondition": "route_yuna",
        "next": "after5_farewell_yuna_5",
        "framing": "far",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_5": {
        "background": "assets/images/background/library_old.png",
        "character": null,
        "next": "after5_farewell_yuna_5b",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_smile.png",
                "opacity": 0.35
            }
        },
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_5b": {
        "next": "after5_farewell_dain_check",
        "routeBeforeRender": true
    },
    "after5_farewell_dain_check": {
        "background": "assets/images/background/school_hallway.png",
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "route_dain",
                "next": "after5_sunset_1"
            },
            {
                "condition": "day4_took_dain_counteroffer",
                "next": "after5_sunset_1"
            },
            {
                "next": "after5_farewell_dain_1"
            }
        ]
    },
    "after5_farewell_dain_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_normal.png",
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": 40,
            "fallback": "after5_farewell_dain_skip"
        },
        "next": "after5_farewell_dain_affinity_check",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_affinity_check": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 80,
                "next": "after5_farewell_dain_high_1"
            },
            {
                "minAffinity": -100,
                "next": "after5_farewell_dain_2"
            }
        ],
        "next": "after5_farewell_dain_2",
        "routeBeforeRender": true
    },
    "after5_farewell_dain_high_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "after5_farewell_dain_high_2",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_high_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_farewell_dain_4_d",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_pout.png",
        "excludeCondition": "route_dain",
        "next": "after5_farewell_dain_3",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_3": {
        "next": "after5_farewell_dain_4",
        "routeBeforeRender": true
    },
    "after5_farewell_dain_4": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_soft_smile.png",
        "excludeCondition": "route_dain",
        "next": "after5_farewell_dain_4_b",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_4_b": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_soft_smile.png",
        "next": "after5_farewell_dain_4_c",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_4_c": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_firm.png",
        "next": "after5_farewell_dain_4_d",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_4_d": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "after5_farewell_dain_5",
        "framing": "far",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_5": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "excludeCondition": "route_dain",
        "next": "after5_farewell_dain_5b",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_5b": {
        "next": "after5_sunset_1",
        "routeBeforeRender": true
    },
    "after5_sunset_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "bgm": "confession.mp3",
        "next": "after5_ending_check",
        "timeOfDay": "sunset"
    },
    "after5_ending_check": {
        "branches": [
            {
                "condition": "day4_counteroffer_penalty_deferred",
                "next": "ending_start"
            },
            {
                "condition": "day3_caught_multiple_dates",
                "next": "ending_start"
            },
            {
                "condition": "harem_seed",
                "next": "after5_set_harem"
            },
            {
                "condition": "homeroom_day5",
                "next": "after5_hidden_route_choice_check"
            },
            {
                "condition": "nurse_day5",
                "next": "after5_hidden_route_choice_check"
            },
            {
                "condition": "day4_waited",
                "next": "after5_last_chance_1"
            },
            {
                "condition": "day4_confession_accepted",
                "next": "ending_start"
            },
            {
                "next": "ending_start"
            }
        ],
        "routeBeforeRender": true
    },
    "after5_hidden_route_choice_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_confession_accepted",
                "next": "ending_start"
            },
            {
                "condition": "day4_waited",
                "next": "after5_hidden_route_choice"
            },
            {
                "condition": "both_hidden_day5",
                "next": "ending_start"
            },
            {
                "condition": "homeroom_day5",
                "next": "after5_hidden_teacher_affinity_check"
            },
            {
                "condition": "nurse_day5",
                "next": "after5_hidden_nurse_affinity_check"
            },
            {
                "next": "after5_hidden_route_choice"
            }
        ]
    },
    "after5_hidden_route_choice": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "choices": [
            {
                "next": "after5_last_chance_1",
                "clearFlags": [
                    "hidden_route_chosen_teacher",
                    "hidden_route_chosen_nurse"
                ]
            },
            {
                "condition": "homeroom_day5",
                "next": "after5_hidden_teacher_affinity_check",
                "setFlags": [
                    "hidden_route_chosen_teacher"
                ],
                "clearFlags": [
                    "hidden_route_chosen_nurse"
                ]
            },
            {
                "condition": "nurse_day5",
                "next": "after5_hidden_nurse_affinity_check",
                "setFlags": [
                    "hidden_route_chosen_nurse"
                ],
                "clearFlags": [
                    "hidden_route_chosen_teacher"
                ]
            }
        ]
    },
    "after5_hidden_teacher_affinity_check": {
        "affinityChar": "Teacher",
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "after5_hidden_teacher_high"
            },
            {
                "minAffinity": 40,
                "next": "after5_hidden_teacher_mid"
            },
            {
                "minAffinity": 0,
                "next": "after5_hidden_teacher_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_hidden_teacher_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_hidden_teacher_neg"
            }
        ],
        "next": "after5_hidden_teacher_low",
        "routeBeforeRender": true
    },
    "after5_hidden_teacher_high": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_hidden_teacher_mid": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_hidden_teacher_low": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_firm.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_hidden_nurse_affinity_check": {
        "affinityChar": "Nurse",
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "after5_hidden_nurse_high"
            },
            {
                "minAffinity": 40,
                "next": "after5_hidden_nurse_mid"
            },
            {
                "minAffinity": 0,
                "next": "after5_hidden_nurse_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_hidden_nurse_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_hidden_nurse_neg"
            }
        ],
        "next": "after5_hidden_nurse_low",
        "routeBeforeRender": true
    },
    "after5_hidden_nurse_high": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_hidden_nurse_mid": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_hidden_nurse_low": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_hidden_return_to_park": {
        "background": "assets/images/background/school.png",
        "character": null,
        "locationTransition": true,
        "next": "ending_start"
    },
    "after5_last_chance_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "setFlags": [
            "day5_last_chance_path"
        ],
        "next": "after5_last_chance_2",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_last_chance_route_check",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_route_check": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after5_last_chance_seo_aff_check"
            },
            {
                "condition": "route_dain",
                "next": "after5_last_chance_dain_aff_check"
            },
            {
                "condition": "route_yuna",
                "next": "after5_last_chance_yuna_aff_check"
            },
            {
                "next": "after5_last_chance_no_route"
            }
        ],
        "routeBeforeRender": true
    },
    "after5_last_chance_no_route": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "ending_start",
        "timeOfDay": "sunset",
        "clearFlags": [
            "day5_last_chance_path"
        ]
    },
    "after5_last_chance_seo_history_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "postponed_seoyeon",
                "next": "after5_last_chance_seo_postponed"
            },
            {
                "condition": "day4_tentative_seoyeon",
                "next": "after5_last_chance_seo_tentative"
            },
            {
                "condition": "day4_distance_seoyeon",
                "next": "after5_last_chance_seo_distance"
            },
            {
                "next": "after5_last_chance_2_b"
            }
        ]
    },
    "after5_last_chance_seo_postponed": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after5_last_chance_2_b",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_seo_tentative": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after5_last_chance_2_b",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_seo_distance": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_last_chance_2_b",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_seo_aff_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "after5_last_chance_seo_history_check"
            },
            {
                "minAffinity": 0,
                "next": "after5_last_chance_seo_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after5_last_chance_seo_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after5_last_chance_seo_neg"
            }
        ],
        "next": "after5_last_chance_seo_neg"
    },
    "after5_last_chance_2_b": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_last_chance_2_c",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_c": {
        "next": "after5_last_chance_2_d",
        "routeBeforeRender": true
    },
    "after5_last_chance_2_d": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "after5_last_chance_2_e",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_e": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_dry_smile.png",
        "next": "after5_last_chance_2_f",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_f": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_worried.png",
        "next": "after5_last_chance_2_g",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_g": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_firm.png",
        "next": "after5_last_chance_2_h",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_h": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after5_last_chance_2_i",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_i": {
        "next": "after5_last_chance_2_j",
        "routeBeforeRender": true
    },
    "after5_last_chance_2_j": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_very_shy.png",
        "next": "after5_last_chance_choice",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_seo_low_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_last_chance_seo_low_2",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_seo_low_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_last_chance_choice",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_dain_history_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "postponed_dain",
                "next": "after5_last_chance_dain_postponed"
            },
            {
                "condition": "day4_tentative_dain",
                "next": "after5_last_chance_dain_tentative"
            },
            {
                "condition": "day4_distance_dain",
                "next": "after5_last_chance_dain_distance"
            },
            {
                "next": "after5_last_chance_2_k"
            }
        ]
    },
    "after5_last_chance_dain_postponed": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after5_last_chance_2_k",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_dain_tentative": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after5_last_chance_2_k",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_dain_distance": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_last_chance_2_k",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_dain_aff_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "after5_last_chance_dain_history_check"
            },
            {
                "minAffinity": 0,
                "next": "after5_last_chance_dain_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after5_last_chance_dain_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after5_last_chance_dain_neg"
            }
        ],
        "next": "after5_last_chance_dain_neg"
    },
    "after5_last_chance_2_k": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_last_chance_2_l",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_l": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "after5_last_chance_2_m",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_m": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "after5_last_chance_2_n",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_n": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_worried.png",
        "next": "after5_last_chance_2_o",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_o": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after5_last_chance_2_p",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_p": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_last_chance_2_q",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_q": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_last_chance_2_r",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_r": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_last_chance_2_s",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_2_s": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_soft_smile.png",
        "next": "after5_last_chance_choice",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_dain_low_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_last_chance_dain_low_2",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_dain_low_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_last_chance_choice",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_history_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "postponed_yuna",
                "next": "after5_last_chance_yuna_postponed"
            },
            {
                "condition": "day4_tentative_yuna",
                "next": "after5_last_chance_yuna_tentative"
            },
            {
                "condition": "day4_distance_yuna",
                "next": "after5_last_chance_yuna_distance"
            },
            {
                "next": "after5_last_chance_yuna_1"
            }
        ]
    },
    "after5_last_chance_yuna_postponed": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after5_last_chance_yuna_1",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_tentative": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after5_last_chance_yuna_1",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_distance": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_last_chance_yuna_1",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_aff_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "after5_last_chance_yuna_history_check"
            },
            {
                "minAffinity": 0,
                "next": "after5_last_chance_yuna_low_1"
            },
            {
                "minAffinity": -19,
                "next": "after5_last_chance_yuna_low_1"
            },
            {
                "minAffinity": -100,
                "next": "after5_last_chance_yuna_neg"
            }
        ],
        "next": "after5_last_chance_yuna_neg"
    },
    "after5_last_chance_yuna_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_last_chance_yuna_2",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_surprised.png",
        "next": "after5_last_chance_yuna_3",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_3": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "after5_last_chance_yuna_4",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_4": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after5_last_chance_yuna_5",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_5": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after5_last_chance_yuna_6",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_6": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after5_last_chance_yuna_7",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_7": {
        "next": "after5_last_chance_choice",
        "routeBeforeRender": true
    },
    "after5_last_chance_yuna_low_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_last_chance_yuna_low_2",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_low_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_cold.png",
        "next": "after5_last_chance_choice",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_choice": {
        "background": "assets/images/background/school_back.png",
        "choices": [
            {
                "next": "after5_confess_yes",
                "setFlags": [
                    "day5_confessed"
                ]
            },
            {
                "next": "after5_confess_no"
            },
            {
                "next": "after5_defer_route_check",
                "stats": {
                    "#{current_character}": {
                        "affinity": -4
                    }
                }
            }
        ],
        "timeOfDay": "sunset"
    },
    "after5_defer_route_check": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after5_defer_seo"
            },
            {
                "condition": "route_dain",
                "next": "after5_defer_dain"
            },
            {
                "condition": "route_yuna",
                "next": "after5_defer_yuna"
            },
            {
                "next": "after5_confess_no"
            }
        ],
        "routeBeforeRender": true
    },
    "after5_defer_seo": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_confess_no_2",
        "timeOfDay": "sunset"
    },
    "after5_defer_dain": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_confess_no_2",
        "timeOfDay": "sunset"
    },
    "after5_defer_yuna": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_confess_no_2",
        "timeOfDay": "sunset"
    },
    "after5_confess_yes": {
        "next": "after5_confess_yes_2",
        "routeBeforeRender": true
    },
    "after5_confess_yes_2": {
        "background": "assets/images/background/school_back.png",
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after5_confess_aff_seo"
            },
            {
                "condition": "route_dain",
                "next": "after5_confess_aff_dain"
            },
            {
                "condition": "route_yuna",
                "next": "after5_confess_aff_yuna"
            },
            {
                "next": "ending_start"
            }
        ],
        "timeOfDay": "sunset"
    },
    "after5_confess_aff_seo": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "after5_confess_react_seo"
            },
            {
                "minAffinity": 0,
                "next": "after5_confess_react_seo_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_confess_react_seo_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_confess_react_seo_neg"
            }
        ],
        "next": "after5_confess_react_seo_neg",
        "routeBeforeRender": true
    },
    "after5_confess_react_seo": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "after5_confess_react_seo_b",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_seo_b": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_very_shy.png",
        "next": "after5_confess_react_seo_c",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_seo_c": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "after5_confess_react_seo_d",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_seo_d": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "ending_start",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_seo_low": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_confess_aff_dain": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "after5_confess_react_dain"
            },
            {
                "minAffinity": 0,
                "next": "after5_confess_react_dain_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_confess_react_dain_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_confess_react_dain_neg"
            }
        ],
        "next": "after5_confess_react_dain_neg",
        "routeBeforeRender": true
    },
    "after5_confess_react_dain": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after5_confess_react_dain_b",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_dain_b": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "after5_confess_react_dain_c",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_dain_c": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "after5_confess_react_dain_d",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_dain_d": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_soft_smile.png",
        "next": "ending_start",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_dain_low": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_confess_aff_yuna": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "after5_confess_react_yuna"
            },
            {
                "minAffinity": 0,
                "next": "after5_confess_react_yuna_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_confess_react_yuna_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_confess_react_yuna_neg"
            }
        ],
        "next": "after5_confess_react_yuna_neg",
        "routeBeforeRender": true
    },
    "after5_confess_react_yuna": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after5_confess_react_yuna_call",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_call": {
        "next": "after5_confess_react_yuna_b",
        "routeBeforeRender": true
    },
    "after5_confess_react_yuna_b": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after5_confess_react_yuna_c",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_c": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_touched.png",
        "next": "after5_confess_react_yuna_d",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_d": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "after5_confess_react_yuna_e",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_e": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after5_confess_react_yuna_f",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_f": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after5_confess_react_yuna_g",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_g": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "after5_confess_react_yuna_h",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_h": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "after5_confess_react_yuna_i",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_i": {
        "next": "ending_start",
        "routeBeforeRender": true
    },
    "after5_confess_react_yuna_low": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_confess_fail_walk_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_confess_fail_walk_2",
        "timeOfDay": "sunset"
    },
    "after5_confess_fail_walk_2": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "ending_start",
        "timeOfDay": "sunset"
    },
    "after5_confess_no": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_confess_no_react_check",
        "timeOfDay": "sunset"
    },
    "after5_confess_no_2": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_confess_no_2b",
        "timeOfDay": "sunset"
    },
    "after5_confess_no_2b": {
        "background": "assets/images/background/street.png",
        "character": null,
        "next": "ending_start",
        "timeOfDay": "sunset"
    },
    "after5_set_harem": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_harem_commit",
        "timeOfDay": "sunset",
        "bgm": "sunset2.mp3"
    },
    "after5_harem_commit": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "setFlags": [
            "ending_harem"
        ],
        "next": "after5_harem_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_harem_walk_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "after5_harem_walk_2",
        "timeOfDay": "sunset"
    },
    "after5_harem_walk_2": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "ending_start",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_low": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "after5_farewell_yuna_check",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_low": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "after5_farewell_dain_check",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_low": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "after5_sunset_1",
        "timeOfDay": "sunset"
    },
    "after5_farewell_seo_skip": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "after5_farewell_seo_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_farewell_seo_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_farewell_seo_neg"
            }
        ],
        "next": "after5_farewell_seo_neg",
        "routeBeforeRender": true
    },
    "after5_farewell_yuna_skip": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "after5_farewell_yuna_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_farewell_yuna_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_farewell_yuna_neg"
            }
        ],
        "next": "after5_farewell_yuna_neg",
        "routeBeforeRender": true
    },
    "after5_farewell_dain_skip": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "after5_farewell_dain_low"
            },
            {
                "minAffinity": -19,
                "next": "after5_farewell_dain_low"
            },
            {
                "minAffinity": -100,
                "next": "after5_farewell_dain_neg"
            }
        ],
        "next": "after5_farewell_dain_neg",
        "routeBeforeRender": true
    },
    "after5_farewell_seo_neg": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after5_farewell_yuna_check",
        "timeOfDay": "sunset"
    },
    "after5_farewell_yuna_neg": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "after5_farewell_dain_check",
        "framing": "far",
        "timeOfDay": "sunset"
    },
    "after5_farewell_dain_neg": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after5_sunset_1",
        "timeOfDay": "sunset"
    },
    "after5_hidden_teacher_neg": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_cold.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_hidden_nurse_neg": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_cold.png",
        "next": "after5_hidden_return_to_park"
    },
    "after5_last_chance_seo_neg": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_dain_neg": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_last_chance_yuna_neg": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_seo_neg": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_cold.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_dain_neg": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_confess_react_yuna_neg": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_bored.png",
        "next": "after5_confess_fail_walk_1",
        "timeOfDay": "sunset"
    },
    "after5_normal_start_committed": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "sunset1.mp3",
        "timeOfDay": "sunset",
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after5_farewell_yuna_check"
            },
            {
                "condition": "route_yuna",
                "next": "after5_farewell_seo_1"
            },
            {
                "condition": "route_dain",
                "next": "after5_farewell_seo_1"
            },
            {
                "next": "after5_sunset_1"
            }
        ]
    },
    "after5_confess_no_react_check": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "timeOfDay": "sunset",
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "after5_confess_no_react_seo"
            },
            {
                "condition": "route_dain",
                "next": "after5_confess_no_react_dain"
            },
            {
                "condition": "route_yuna",
                "next": "after5_confess_no_react_yuna"
            },
            {
                "next": "after5_confess_no_2"
            }
        ]
    },
    "after5_confess_no_react_seo": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "timeOfDay": "sunset",
        "next": "after5_confess_no_2"
    },
    "after5_confess_no_react_dain": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "timeOfDay": "sunset",
        "next": "after5_confess_no_2"
    },
    "after5_confess_no_react_yuna": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_sad.png",
        "timeOfDay": "sunset",
        "next": "after5_confess_no_2"
    }
};
    Object.assign(scenes, {
    "day5_haeun_route_gate": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_penalty_deferred",
                "next": "after5_original_start"
            },
            {
                "condition": "day5_haeun_route_offered",
                "next": "after5_original_start"
            },
            {
                "condition": "messaged_day5_haeun_personal",
                "next": "day5_haeun_route_affinity"
            },
            {
                "next": "after5_original_start"
            }
        ]
    },
    "day5_haeun_route_affinity": {
        "routeBeforeRender": true,
        "affinityChar": "Haeun",
        "affinityBranches": [
            {
                "minAffinity": 45,
                "next": "day5_haeun_route_rival"
            },
            {
                "minAffinity": -100,
                "next": "after5_original_start"
            }
        ]
    },
    "day5_haeun_route_rival": {
        "routeBeforeRender": true,
        "randomTieFlag": "day5_haeun_route_rival",
        "rankedRivalBranches": [
            {
                "character": "Seoyeon",
                "next": "day5_haeun_offer_seoyeon"
            },
            {
                "character": "Yuna",
                "next": "day5_haeun_offer_yuna"
            },
            {
                "character": "Dain",
                "next": "day5_haeun_offer_dain"
            },
            {
                "character": "Teacher",
                "next": "day5_haeun_offer_teacher"
            },
            {
                "character": "Nurse",
                "next": "day5_haeun_offer_nurse"
            }
        ]
    },
    "day5_haeun_route_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "day5_haeun_private_1",
        "setFlags": [
            "day5_haeun_route_offered"
        ],
        "choices": [
            {
                "next": "day5_haeun_choose_rival",
                "setFlags": [
                    "haeun_route_selected"
                ]
            },
            {
                "next": "after5_original_start"
            }
        ]
    },
    "day5_haeun_choose_rival": {
        "routeBeforeRender": true,
        "randomTieFlag": "day5_haeun_route_rival",
        "rankedRivalBranches": [
            {
                "character": "Seoyeon",
                "next": "day5_haeun_leave_seoyeon"
            },
            {
                "character": "Yuna",
                "next": "day5_haeun_leave_yuna"
            },
            {
                "character": "Dain",
                "next": "day5_haeun_leave_dain"
            },
            {
                "character": "Teacher",
                "next": "day5_haeun_leave_teacher"
            },
            {
                "character": "Nurse",
                "next": "day5_haeun_leave_nurse"
            }
        ]
    },
    "day5_haeun_private_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_shy.png",
        "next": "day5_haeun_walk",
        "type": "free_talk",
        "maxTurns": 5,
        "isRemote": false,
        "haeunRomance": true,
        "legacyHaeunMaxTurns": 10
    },
    "day5_haeun_walk": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_soft_smile.png",
        "next": "day5_haeun_private_2",
        "timeOfDay": "sunset"
    },
    "day5_haeun_private_2": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_shy.png",
        "next": "day5_haeun_romance_check",
        "type": "free_talk",
        "maxTurns": 5,
        "isRemote": false,
        "haeunRomance": true,
        "legacyHaeunMaxTurns": 10,
        "timeOfDay": "sunset"
    },
    "day5_haeun_guilt_gate": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day5_haeun_guilt_done",
                "next": "day5_haeun_route_gate"
            },
            {
                "condition": "haeun_cheer_seen",
                "next": "day5_haeun_guilt_check"
            },
            {
                "next": "day5_haeun_route_gate"
            }
        ]
    },
    "day5_haeun_guilt_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "messaged_day5_haeun_personal",
                "next": "day5_haeun_guilt_affinity"
            },
            {
                "next": "day5_haeun_route_gate"
            }
        ]
    },
    "day5_haeun_guilt_affinity": {
        "routeBeforeRender": true,
        "affinityChar": "Haeun",
        "affinityBranches": [
            {
                "minAffinity": 8,
                "next": "day5_haeun_guilt_1"
            },
            {
                "minAffinity": -100,
                "next": "day5_haeun_route_gate"
            }
        ],
        "next": "day5_haeun_route_gate"
    },
    "day5_haeun_guilt_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_sad.png",
        "next": "day5_haeun_guilt_choice"
    },
    "day5_haeun_guilt_choice": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_sad.png",
        "choices": [
            {
                "next": "day5_haeun_guilt_down",
                "stats": {
                    "Haeun": {
                        "affinity": -2
                    }
                }
            },
            {
                "next": "day5_haeun_guilt_up",
                "stats": {
                    "Haeun": {
                        "affinity": 3
                    }
                }
            },
            {
                "next": "day5_haeun_guilt_up",
                "stats": {
                    "Haeun": {
                        "affinity": 2
                    }
                }
            },
            {
                "next": "day5_haeun_guilt_down",
                "stats": {
                    "Haeun": {
                        "affinity": -3
                    }
                }
            }
        ]
    },
    "day5_haeun_guilt_up": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_relieved.png",
        "next": "day5_haeun_route_gate",
        "setFlags": [
            "day5_haeun_guilt_done"
        ]
    },
    "day5_haeun_guilt_down": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "day5_haeun_route_gate",
        "setFlags": [
            "day5_haeun_guilt_done"
        ]
    },
    "day5_haeun_apology_gate": {
        "routeBeforeRender": true,
        "affinityChar": "Haeun",
        "affinityBranches": [
            {
                "minAffinity": 100,
                "next": "day5_haeun_apology_router"
            },
            {
                "minAffinity": -100,
                "next": "day5_haeun_romance_check"
            }
        ],
        "next": "day5_haeun_romance_check"
    },
    "day5_haeun_apology_router": {
        "routeBeforeRender": true,
        "randomTieFlag": "day5_haeun_route_rival",
        "rankedRivalFallback": "day5_haeun_romance_check",
        "rankedRivalBranches": [
            {
                "character": "Seoyeon",
                "next": "day5_ending_haeun_apology_seoyeon"
            },
            {
                "character": "Yuna",
                "next": "day5_ending_haeun_apology_yuna"
            },
            {
                "character": "Dain",
                "next": "day5_ending_haeun_apology_dain"
            },
            {
                "character": "Teacher",
                "next": "day5_ending_haeun_apology_teacher"
            },
            {
                "character": "Nurse",
                "next": "day5_ending_haeun_apology_nurse"
            }
        ]
    },
    "day5_ending_haeun_apology_seoyeon": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_smile.png",
        "next": "day5_haeun_romance_check",
        "timeOfDay": "sunset"
    },
    "day5_ending_haeun_apology_yuna": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_smile.png",
        "next": "day5_haeun_romance_check",
        "timeOfDay": "sunset"
    },
    "day5_ending_haeun_apology_dain": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_smile.png",
        "next": "day5_haeun_romance_check",
        "timeOfDay": "sunset"
    },
    "day5_ending_haeun_apology_teacher": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_smile.png",
        "next": "day5_haeun_romance_check",
        "timeOfDay": "sunset"
    },
    "day5_ending_haeun_apology_nurse": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_smile.png",
        "next": "day5_haeun_romance_check",
        "timeOfDay": "sunset"
    },
    "day5_haeun_romance_check": {
        "routeBeforeRender": true,
        "affinityChar": "Haeun",
        "affinityBranches": [
            {
                "minAffinity": 100,
                "next": "day5_ending_haeun"
            },
            {
                "minAffinity": -100,
                "next": "day5_haeun_fallback"
            }
        ]
    },
    "day5_haeun_fallback": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/haeun_sad.png",
        "next": "day5_haeun_fallback_after",
        "clearFlags": [
            "haeun_route_selected"
        ],
        "timeOfDay": "sunset"
    },
    "day5_haeun_fallback_after": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "haeun_switch_declared",
                "next": "day5_haeun_fallback_solo"
            },
            {
                "next": "day5_haeun_fallback_return"
            }
        ]
    },
    "day5_haeun_fallback_solo": {
        "background": "assets/images/background/park.png",
        "character": null,
        "clearFlags": [
            "isDating_Seoyeon",
            "isDating_Yuna",
            "isDating_Dain",
            "isDating_Teacher",
            "isDating_Nurse",
            "day4_confession_accepted",
            "day4_waited",
            "day5_last_chance_path",
            "hidden_route_chosen_teacher",
            "hidden_route_chosen_nurse",
            "both_hidden_day5",
            "homeroom_day5",
            "nurse_day5"
        ],
        "next": "ending_start",
        "timeOfDay": "sunset"
    },
    "day5_haeun_fallback_return": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "after5_original_start",
        "timeOfDay": "sunset"
    },
    "day5_ending_haeun": {
        "background": "assets/images/background/ending_perfect_haeun.png",
        "character": null,
        "bgm": "ending.mp3",
        "timeOfDay": "sunset",
        "next": "day5_ending_haeun_epilogue",
        "setFlags": [
            "route_haeun",
            "isDating_Haeun",
            "ending_perfect"
        ],
        "clearFlags": [
            "isDating_Seoyeon",
            "isDating_Yuna",
            "isDating_Dain",
            "isDating_Teacher",
            "isDating_Nurse"
        ]
    },
    "day5_ending_haeun_epilogue": {
        "background": "assets/images/background/ending_epilogue_haeun.webp",
        "character": null,
        "next": "day5_credits",
        "timeOfDay": "day"
    },
    "day5_haeun_offer_seoyeon": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "day5_haeun_route_choice"
    },
    "day5_haeun_leave_seoyeon": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_switch_seoyeon_entry",
        "stats": {
            "Haeun": {
                "affinity": 20
            },
            "Seoyeon": {
                "affinity": -30
            }
        },
        "setFlags": [
            "haeun_switch_declared"
        ],
        "rivalry": {
            "chosen": "Haeun",
            "displaced": "Seoyeon"
        },
        "characters": {
            "left": "assets/images/characters/seyoun_worried.png",
            "right": "assets/images/characters/haeun_firm.png"
        }
    },
    "day5_haeun_offer_yuna": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "day5_haeun_route_choice"
    },
    "day5_haeun_leave_yuna": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_switch_yuna_entry",
        "stats": {
            "Haeun": {
                "affinity": 20
            },
            "Yuna": {
                "affinity": -30
            }
        },
        "setFlags": [
            "haeun_switch_declared"
        ],
        "rivalry": {
            "chosen": "Haeun",
            "displaced": "Yuna"
        },
        "characters": {
            "left": "assets/images/characters/yuna_sad.png",
            "right": "assets/images/characters/haeun_firm.png"
        }
    },
    "day5_haeun_offer_dain": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "day5_haeun_route_choice"
    },
    "day5_haeun_leave_dain": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_switch_dain_entry",
        "stats": {
            "Haeun": {
                "affinity": 20
            },
            "Dain": {
                "affinity": -30
            }
        },
        "setFlags": [
            "haeun_switch_declared"
        ],
        "rivalry": {
            "chosen": "Haeun",
            "displaced": "Dain"
        },
        "characters": {
            "left": "assets/images/characters/dain_angry.png",
            "right": "assets/images/characters/haeun_firm.png"
        }
    },
    "day5_haeun_offer_teacher": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "day5_haeun_route_choice"
    },
    "day5_haeun_leave_teacher": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_switch_teacher_entry",
        "stats": {
            "Haeun": {
                "affinity": 20
            },
            "Teacher": {
                "affinity": -30
            }
        },
        "setFlags": [
            "haeun_switch_declared"
        ],
        "rivalry": {
            "chosen": "Haeun",
            "displaced": "Teacher"
        },
        "characters": {
            "left": "assets/images/characters/teacher_worried.png",
            "right": "assets/images/characters/haeun_firm.png"
        }
    },
    "day5_haeun_offer_nurse": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_worried.png",
        "next": "day5_haeun_route_choice"
    },
    "day5_haeun_leave_nurse": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "next": "day5_haeun_switch_nurse_entry",
        "stats": {
            "Haeun": {
                "affinity": 20
            },
            "Nurse": {
                "affinity": -30
            }
        },
        "setFlags": [
            "haeun_switch_declared"
        ],
        "rivalry": {
            "chosen": "Haeun",
            "displaced": "Nurse"
        },
        "characters": {
            "left": "assets/images/characters/nurse_worried.png",
            "right": "assets/images/characters/haeun_firm.png"
        }
    },
    "day5_haeun_switch_seoyeon_response": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/seyoun_worried.png",
        "next": "day5_haeun_switch_seoyeon_haeun"
    },
    "day5_haeun_switch_seoyeon_haeun": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "day5_haeun_switch_seoyeon_group_talk"
    },
    "day5_haeun_switch_seoyeon_group_talk": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_private_1",
        "type": "group_free_talk",
        "groupMode": "haeun_switch",
        "haeunRomance": true,
        "isRemote": false,
        "maxTurns": 3,
        "dynamicGroupName": true,
        "groupParticipants": [
            {
                "id": "Seoyeon",
                "role": "focus",
                "side": "left",
                "initialExpression": "worried"
            },
            {
                "id": "Haeun",
                "role": "companion",
                "side": "right",
                "initialExpression": "firm"
            }
        ]
    },
    "day5_haeun_switch_yuna_response": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/yuna_worried.png",
        "next": "day5_haeun_switch_yuna_haeun"
    },
    "day5_haeun_switch_yuna_haeun": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "day5_haeun_switch_yuna_group_talk"
    },
    "day5_haeun_switch_yuna_group_talk": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_private_1",
        "type": "group_free_talk",
        "groupMode": "haeun_switch",
        "haeunRomance": true,
        "isRemote": false,
        "maxTurns": 3,
        "dynamicGroupName": true,
        "groupParticipants": [
            {
                "id": "Yuna",
                "role": "focus",
                "side": "left",
                "initialExpression": "worried"
            },
            {
                "id": "Haeun",
                "role": "companion",
                "side": "right",
                "initialExpression": "firm"
            }
        ]
    },
    "day5_haeun_switch_dain_response": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "day5_haeun_switch_dain_haeun"
    },
    "day5_haeun_switch_dain_haeun": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "day5_haeun_switch_dain_group_talk"
    },
    "day5_haeun_switch_dain_group_talk": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_private_1",
        "type": "group_free_talk",
        "groupMode": "haeun_switch",
        "haeunRomance": true,
        "isRemote": false,
        "maxTurns": 3,
        "dynamicGroupName": true,
        "groupParticipants": [
            {
                "id": "Dain",
                "role": "focus",
                "side": "left",
                "initialExpression": "angry"
            },
            {
                "id": "Haeun",
                "role": "companion",
                "side": "right",
                "initialExpression": "firm"
            }
        ]
    },
    "day5_haeun_switch_teacher_response": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "day5_haeun_switch_teacher_haeun"
    },
    "day5_haeun_switch_teacher_haeun": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "day5_haeun_switch_teacher_group_talk"
    },
    "day5_haeun_switch_teacher_group_talk": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "day5_haeun_private_1",
        "type": "group_free_talk",
        "groupMode": "haeun_switch",
        "haeunRomance": true,
        "isRemote": false,
        "maxTurns": 3,
        "dynamicGroupName": true,
        "groupParticipants": [
            {
                "id": "Teacher",
                "role": "focus",
                "side": "left",
                "initialExpression": "worried"
            },
            {
                "id": "Haeun",
                "role": "companion",
                "side": "right",
                "initialExpression": "firm"
            }
        ]
    },
    "day5_haeun_switch_nurse_response": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "day5_haeun_switch_nurse_haeun"
    },
    "day5_haeun_switch_nurse_haeun": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/haeun_firm.png",
        "next": "day5_haeun_switch_nurse_group_talk"
    },
    "day5_haeun_switch_nurse_group_talk": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "next": "day5_haeun_private_1",
        "type": "group_free_talk",
        "groupMode": "haeun_switch",
        "haeunRomance": true,
        "isRemote": false,
        "maxTurns": 3,
        "dynamicGroupName": true,
        "groupParticipants": [
            {
                "id": "Nurse",
                "role": "focus",
                "side": "left",
                "initialExpression": "worried"
            },
            {
                "id": "Haeun",
                "role": "companion",
                "side": "right",
                "initialExpression": "firm"
            }
        ]
    },
    "day5_haeun_switch_seoyeon_entry": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "haeun_switch_declared",
                "next": "day5_haeun_switch_seoyeon_response"
            },
            {
                "next": "day5_haeun_private_1"
            }
        ]
    },
    "day5_haeun_switch_yuna_entry": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "haeun_switch_declared",
                "next": "day5_haeun_switch_yuna_response"
            },
            {
                "next": "day5_haeun_private_1"
            }
        ]
    },
    "day5_haeun_switch_dain_entry": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "haeun_switch_declared",
                "next": "day5_haeun_switch_dain_response"
            },
            {
                "next": "day5_haeun_private_1"
            }
        ]
    },
    "day5_haeun_switch_teacher_entry": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "haeun_switch_declared",
                "next": "day5_haeun_switch_teacher_response"
            },
            {
                "next": "day5_haeun_private_1"
            }
        ]
    },
    "day5_haeun_switch_nurse_entry": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "haeun_switch_declared",
                "next": "day5_haeun_switch_nurse_response"
            },
            {
                "next": "day5_haeun_private_1"
            }
        ]
    }
});
    scenes.after5_original_start = scenes.after5_start;
    scenes.after5_start = { routeBeforeRender: true, next: 'day5_haeun_guilt_gate' };
    scenes.day5_haeun_private_2.next = 'day5_haeun_apology_gate';
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day5_3_afterschool",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[5], scenes);
})();
