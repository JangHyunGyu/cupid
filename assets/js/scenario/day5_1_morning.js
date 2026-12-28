/**
 * ============================================================================
 * CUPID - day5_1_morning
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[5]) SCENARIO[5] = {};

(() => {
    const scenes = {
    "morning5_counteroffer_gather": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "morning5_counteroffer_gather_staff"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "morning5_counteroffer_gather_staff"
            },
            {
                "next": "morning5_counteroffer_gather_student"
            }
        ]
    },
    "morning5_counteroffer_gather_staff": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_counteroffer_gather_join",
        "staging": "counteroffer"
    },
    "morning5_counteroffer_gather_student": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_counteroffer_gather_join",
        "staging": "counteroffer"
    },
    "morning5_counteroffer_gather_join": {
        "routeBeforeRender": true,
        "next": "morning5_counteroffer_group_talk"
    },
    "morning5_start": {
        "background": "assets/images/background/school_festival.webp",
        "character": null,
        "bgm": "morning.mp3",
        "changeDay": 5,
        "next": "morning5_start_branch"
    },
    "morning5_start_branch": {
        "branches": [
            {
                "condition": "day4_counteroffer_penalty_deferred",
                "next": "morning5_temptation_counteroffer_branch"
            },
            {
                "condition": "day3_caught_multiple_dates",
                "next": "morning5_caught_fallout_1"
            },
            {
                "condition": "harem_seed",
                "next": "morning5_harem_fallout_1"
            },
            {
                "condition": "day4_confession_accepted",
                "next": "morning5_temptation_discovery_branch"
            },
            {
                "next": "morning5_start_b"
            }
        ],
        "routeBeforeRender": true
    },
    "morning5_caught_fallout_1": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_caught_fallout_2"
    },
    "morning5_caught_fallout_2": {
        "background": "assets/images/background/room_school.png",
        "characters": {
            "left": {
                "src": "assets/images/characters/yuna_sad.png"
            },
            "right": {
                "src": "assets/images/characters/dain_angry.png"
            }
        },
        "next": "morning5_caught_fallout_3"
    },
    "morning5_caught_fallout_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "setFlags": [
            "day5_caught_fallout_seen"
        ],
        "next": "ending_start"
    },
    "morning5_harem_fallout_1": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_harem_fallout_2"
    },
    "morning5_harem_fallout_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/dain_angry.png",
        "next": "morning5_harem_fallout_3"
    },
    "morning5_harem_fallout_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "setFlags": [
            "morning5_harem_fallout_seen",
            "ending_harem"
        ],
        "next": "after5_set_harem"
    },
    "morning5_temptation_discovery_branch": {
        "branches": [
            {
                "condition": "day4_counteroffer_penalty_deferred",
                "next": "morning5_temptation_counteroffer_branch"
            },
            {
                "next": "morning5_committed_start"
            }
        ],
        "routeBeforeRender": true
    },
    "morning5_temptation_counteroffer_branch": {
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "morning5_caught_teacher_counteroffer"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "morning5_caught_nurse_counteroffer"
            },
            {
                "condition": "day4_took_seoyeon_counteroffer",
                "next": "morning5_caught_by_seoyeon_route"
            },
            {
                "condition": "day4_took_yuna_counteroffer",
                "next": "morning5_caught_by_yuna_route"
            },
            {
                "condition": "day4_took_dain_counteroffer",
                "next": "morning5_caught_by_dain_route"
            },
            {
                "next": "morning5_committed_start"
            }
        ],
        "routeBeforeRender": true
    },
    "morning5_caught_teacher_counteroffer": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification",
        "choices": [
            {
                "next": "morning5_caught_teacher_honest",
                "stats": {
                    "Teacher": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_teacher"
                ]
            },
            {
                "next": "morning5_caught_teacher_lie",
                "stats": {
                    "Teacher": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_teacher"
                ]
            },
            {
                "next": "morning5_caught_teacher_lie",
                "stats": {
                    "Teacher": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_teacher"
                ]
            },
            {
                "next": "morning5_caught_teacher_lie",
                "stats": {
                    "Teacher": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_teacher"
                ]
            }
        ]
    },
    "morning5_caught_nurse_counteroffer": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification",
        "choices": [
            {
                "next": "morning5_caught_nurse_honest",
                "stats": {
                    "Nurse": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_nurse"
                ]
            },
            {
                "next": "morning5_caught_nurse_lie",
                "stats": {
                    "Nurse": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_nurse"
                ]
            },
            {
                "next": "morning5_caught_nurse_lie",
                "stats": {
                    "Nurse": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_nurse"
                ]
            },
            {
                "next": "morning5_caught_nurse_lie",
                "stats": {
                    "Nurse": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_nurse"
                ]
            }
        ]
    },
    "morning5_caught_teacher_honest": {
        "setFlags": [
            "day5_confessed_counteroffer"
        ],
        "clearFlags": [
            "day5_lied_about_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_teacher_lie": {
        "setFlags": [
            "day5_lied_about_counteroffer"
        ],
        "clearFlags": [
            "day5_confessed_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_angry.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_nurse_honest": {
        "setFlags": [
            "day5_confessed_counteroffer"
        ],
        "clearFlags": [
            "day5_lied_about_counteroffer"
        ],
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_nurse_lie": {
        "setFlags": [
            "day5_lied_about_counteroffer"
        ],
        "clearFlags": [
            "day5_confessed_counteroffer"
        ],
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_angry.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_by_seoyeon_route": {
        "branches": [
            {
                "condition": "route_dain",
                "next": "morning5_caught_dain_by_seoyeon"
            },
            {
                "condition": "route_yuna",
                "next": "morning5_caught_yuna_by_seoyeon"
            },
            {
                "next": "morning5_committed_start"
            }
        ],
        "routeBeforeRender": true
    },
    "morning5_caught_by_yuna_route": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "morning5_caught_seoyeon_by_yuna"
            },
            {
                "condition": "route_dain",
                "next": "morning5_caught_dain_by_yuna"
            },
            {
                "next": "morning5_committed_start"
            }
        ],
        "routeBeforeRender": true
    },
    "morning5_caught_by_dain_route": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "morning5_caught_seoyeon_by_dain"
            },
            {
                "condition": "route_yuna",
                "next": "morning5_caught_yuna_by_dain"
            },
            {
                "next": "morning5_committed_start"
            }
        ],
        "routeBeforeRender": true
    },
    "morning5_caught_seoyeon_by_dain": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "choices": [
            {
                "next": "morning5_caught_seoyeon_honest",
                "stats": {
                    "Seoyeon": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_seoyeon"
                ]
            },
            {
                "next": "morning5_caught_seoyeon_lie",
                "stats": {
                    "Seoyeon": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_seoyeon"
                ]
            },
            {
                "next": "morning5_caught_seoyeon_lie",
                "stats": {
                    "Seoyeon": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_seoyeon"
                ]
            },
            {
                "next": "morning5_caught_seoyeon_lie",
                "stats": {
                    "Seoyeon": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_seoyeon"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification"
    },
    "morning5_caught_seoyeon_by_yuna": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "choices": [
            {
                "next": "morning5_caught_seoyeon_honest",
                "stats": {
                    "Seoyeon": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_seoyeon"
                ]
            },
            {
                "next": "morning5_caught_seoyeon_lie",
                "stats": {
                    "Seoyeon": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_seoyeon"
                ]
            },
            {
                "next": "morning5_caught_seoyeon_lie",
                "stats": {
                    "Seoyeon": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_seoyeon"
                ]
            },
            {
                "next": "morning5_caught_seoyeon_lie",
                "stats": {
                    "Seoyeon": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_seoyeon"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification"
    },
    "morning5_caught_dain_by_seoyeon": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_sad.png",
        "choices": [
            {
                "next": "morning5_caught_dain_honest",
                "stats": {
                    "Dain": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_dain"
                ]
            },
            {
                "next": "morning5_caught_dain_lie",
                "stats": {
                    "Dain": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_dain"
                ]
            },
            {
                "next": "morning5_caught_dain_lie",
                "stats": {
                    "Dain": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_dain"
                ]
            },
            {
                "next": "morning5_caught_dain_lie",
                "stats": {
                    "Dain": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_dain"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification"
    },
    "morning5_caught_dain_by_yuna": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_sad.png",
        "choices": [
            {
                "next": "morning5_caught_dain_honest",
                "stats": {
                    "Dain": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_dain"
                ]
            },
            {
                "next": "morning5_caught_dain_lie",
                "stats": {
                    "Dain": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_dain"
                ]
            },
            {
                "next": "morning5_caught_dain_lie",
                "stats": {
                    "Dain": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_dain"
                ]
            },
            {
                "next": "morning5_caught_dain_lie",
                "stats": {
                    "Dain": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_dain"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification"
    },
    "morning5_caught_yuna_by_seoyeon": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "cold",
        "character": "assets/images/characters/yuna_sad.png",
        "choices": [
            {
                "next": "morning5_caught_yuna_honest",
                "stats": {
                    "Yuna": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_yuna"
                ]
            },
            {
                "next": "morning5_caught_yuna_lie",
                "stats": {
                    "Yuna": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_yuna"
                ]
            },
            {
                "next": "morning5_caught_yuna_lie",
                "stats": {
                    "Yuna": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_yuna"
                ]
            },
            {
                "next": "morning5_caught_yuna_lie",
                "stats": {
                    "Yuna": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_yuna"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification"
    },
    "morning5_caught_yuna_by_dain": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "cold",
        "character": "assets/images/characters/yuna_sad.png",
        "choices": [
            {
                "next": "morning5_caught_yuna_honest",
                "stats": {
                    "Yuna": {
                        "affinity": -40
                    }
                },
                "setFlags": [
                    "day5_confessed_counteroffer",
                    "day5_abandoned_yuna"
                ]
            },
            {
                "next": "morning5_caught_yuna_lie",
                "stats": {
                    "Yuna": {
                        "affinity": -50
                    }
                },
                "setFlags": [
                    "day5_lied_about_counteroffer",
                    "day5_abandoned_yuna"
                ]
            },
            {
                "next": "morning5_caught_yuna_lie",
                "stats": {
                    "Yuna": {
                        "affinity": -45
                    }
                },
                "setFlags": [
                    "day5_abandoned_yuna"
                ]
            },
            {
                "next": "morning5_caught_yuna_lie",
                "stats": {
                    "Yuna": {
                        "affinity": -55
                    }
                },
                "setFlags": [
                    "day5_abandoned_yuna"
                ]
            }
        ],
        "bgm": "none",
        "bgmFadeOut": 0,
        "ambient": "none",
        "sfx": "synth:notification"
    },
    "morning5_caught_seoyeon_honest": {
        "setFlags": [
            "day5_confessed_counteroffer"
        ],
        "clearFlags": [
            "day5_lied_about_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_seoyeon_lie": {
        "setFlags": [
            "day5_lied_about_counteroffer"
        ],
        "clearFlags": [
            "day5_confessed_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_betrayed.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_dain_honest": {
        "setFlags": [
            "day5_confessed_counteroffer"
        ],
        "clearFlags": [
            "day5_lied_about_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_dain_lie": {
        "setFlags": [
            "day5_lied_about_counteroffer"
        ],
        "clearFlags": [
            "day5_confessed_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_betrayed.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_yuna_honest": {
        "setFlags": [
            "day5_confessed_counteroffer"
        ],
        "clearFlags": [
            "day5_lied_about_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "cold",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_caught_yuna_lie": {
        "setFlags": [
            "day5_lied_about_counteroffer"
        ],
        "clearFlags": [
            "day5_confessed_counteroffer"
        ],
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "cold",
        "character": "assets/images/characters/yuna_betrayed.png",
        "next": "morning5_counteroffer_gather"
    },
    "morning5_counteroffer_group_talk": {
        "background": "assets/images/background/room_school.png",
        "type": "group_free_talk",
        "groupParticipants": "counteroffer_confrontation",
        "maxTurns": 3,
        "next": "morning5_counteroffer_choice",
        "isRemote": false
    },
    "morning5_counteroffer_choice": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "choices": [
            {
                "next": "morning5_counteroffer_choice_lead",
                "setFlags": [
                    "day5_counteroffer_choice_lead"
                ]
            },
            {
                "next": "morning5_counteroffer_choice_tempter",
                "setFlags": [
                    "day5_counteroffer_choice_tempter"
                ]
            },
            {
                "next": "morning5_counteroffer_choice_neither",
                "setFlags": [
                    "day5_counteroffer_choice_neither"
                ]
            }
        ],
        "staging": "counteroffer"
    },
    "morning5_counteroffer_choice_lead": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "morning5_counteroffer_choice_lead_staff"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "morning5_counteroffer_choice_lead_staff"
            },
            {
                "next": "morning5_counteroffer_choice_lead_student"
            }
        ]
    },
    "morning5_counteroffer_choice_lead_staff": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_after_counteroffer",
        "staging": "counteroffer"
    },
    "morning5_counteroffer_choice_lead_student": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_after_counteroffer",
        "staging": "counteroffer"
    },
    "morning5_counteroffer_choice_tempter": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "morning5_counteroffer_choice_tempter_staff"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "morning5_counteroffer_choice_tempter_staff"
            },
            {
                "next": "morning5_counteroffer_choice_tempter_student"
            }
        ]
    },
    "morning5_counteroffer_choice_tempter_staff": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_after_counteroffer",
        "staging": "counteroffer"
    },
    "morning5_counteroffer_choice_tempter_student": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_after_counteroffer",
        "staging": "counteroffer"
    },
    "morning5_counteroffer_choice_neither": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "morning5_counteroffer_choice_neither_staff"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "morning5_counteroffer_choice_neither_staff"
            },
            {
                "next": "morning5_counteroffer_choice_neither_student"
            }
        ]
    },
    "morning5_counteroffer_choice_neither_staff": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_after_counteroffer",
        "staging": "counteroffer"
    },
    "morning5_counteroffer_choice_neither_student": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_after_counteroffer",
        "staging": "counteroffer"
    },
    "morning5_after_counteroffer": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_after_counteroffer_hidden_check"
    },
    "morning5_after_counteroffer_hidden_check": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "hidden_nurse_d5_after_co_check"
            },
            {
                "condition": "homeroom_day4",
                "next": "hidden_homeroom_d5_1"
            },
            {
                "next": "hidden_nurse_d5_after_co_check"
            }
        ]
    },
    "hidden_nurse_d5_after_co_check": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "morning5_end_branch"
            },
            {
                "condition": "nurse_day4",
                "next": "hidden_nurse_d5_1"
            },
            {
                "next": "morning5_end_branch"
            }
        ]
    },
    "morning5_start_b": {
        "next": "morning5_start_2_b",
        "routeBeforeRender": true
    },
    "morning5_start_2_b": {
        "next": "morning5_mood_check",
        "routeBeforeRender": true
    },
    "morning5_mood_check": {
        "affinityChar": "selectByHighestAffinity",
        "affinityCandidates": [
            "Seoyeon",
            "Yuna",
            "Dain",
            "Teacher",
            "Nurse"
        ],
        "affinityBranches": [
            {
                "minAffinity": 80,
                "next": "morning5_mood_high"
            },
            {
                "minAffinity": 50,
                "next": "morning5_mood_mid"
            },
            {
                "minAffinity": 0,
                "next": "morning5_mood_low"
            },
            {
                "minAffinity": -19,
                "next": "morning5_mood_low"
            },
            {
                "minAffinity": -100,
                "next": "morning5_mood_neg"
            }
        ],
        "next": "morning5_mood_low",
        "routeBeforeRender": true
    },
    "morning5_mood_high": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "morning5_gate"
    },
    "morning5_mood_mid": {
        "background": "assets/images/background/school_festival.webp",
        "character": null,
        "next": "morning5_gate"
    },
    "morning5_mood_low": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_gate"
    },
    "morning5_gate": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_distance_seoyeon",
                "next": "morning5_seo_note_1_b"
            },
            {
                "next": "morning5_seo_note_1"
            }
        ]
    },
    "morning5_seo_note_1": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 25,
            "fallback": "morning5_seo_note_1_b"
        },
        "next": "morning5_seo_note_1_b",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_normal.png",
                "opacity": 0.35
            }
        }
    },
    "morning5_seo_note_1_b": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "branches": [
            {
                "condition": "yuna_trust_broken",
                "next": "morning5_yuna_story_gone"
            },
            {
                "next": "morning5_seo_note_1_c"
            }
        ]
    },
    "morning5_yuna_story_gone": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "morning5_yuna_story_gone_2"
    },
    "morning5_yuna_story_gone_2": {
        "next": "morning5_dain_check",
        "routeBeforeRender": true
    },
    "morning5_seo_note_1_c": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": 20,
            "fallback": "morning5_dain_check"
        },
        "branches": [
            {
                "condition": "chose_yuna_lunch",
                "next": "morning5_yuna_story_1"
            },
            {
                "condition": "chose_yuna_lunch2",
                "next": "morning5_yuna_story_1"
            },
            {
                "condition": "chose_yuna_after2",
                "next": "morning5_yuna_story_1"
            },
            {
                "condition": "route_yuna",
                "next": "morning5_yuna_story_1"
            },
            {
                "next": "morning5_dain_check"
            }
        ]
    },
    "morning5_yuna_story_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "morning5_yuna_story_2",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        }
    },
    "morning5_yuna_story_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "morning5_yuna_story_4"
    },
    "morning5_yuna_story_4": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "next": "morning5_dain_check",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_normal.png",
                "opacity": 0.35
            }
        }
    },
    "morning5_dain_check": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_distance_dain",
                "next": "morning5_dain_skip"
            },
            {
                "next": "morning5_return_class"
            }
        ]
    },
    "morning5_dain_skip": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "hidden_homeroom_d5_check"
    },
    "morning5_return_class": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_smile.png",
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": 25,
            "fallback": "morning5_dain_skip"
        },
        "next": "morning5_dain_1"
    },
    "morning5_dain_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_smile.png",
        "next": "morning5_dain_1_b"
    },
    "morning5_dain_1_b": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_normal.png",
        "next": "morning5_dain_2"
    },
    "morning5_dain_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "hidden_homeroom_d5_check"
    },
    "morning5_committed_start": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "morning5_committed_seo"
            },
            {
                "condition": "route_yuna",
                "next": "morning5_committed_yuna"
            },
            {
                "condition": "route_dain",
                "next": "morning5_committed_dain"
            },
            {
                "next": "hidden_homeroom_d5_check"
            }
        ],
        "routeBeforeRender": true
    },
    "morning5_committed_seo": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "hidden_homeroom_d5_check"
    },
    "morning5_committed_yuna": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "hidden_homeroom_d5_check"
    },
    "morning5_committed_dain": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/dain_smile.png",
        "next": "hidden_homeroom_d5_check"
    },
    "hidden_homeroom_d5_check": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "hidden_nurse_d5_check"
            },
            {
                "condition": "homeroom_day4",
                "next": "hidden_homeroom_d5_1"
            },
            {
                "next": "hidden_nurse_d5_check"
            }
        ]
    },
    "hidden_homeroom_d5_1": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "affinityGuard": {
            "character": "Teacher",
            "minAffinity": 15,
            "fallback": "hidden_homeroom_d5_skip"
        },
        "next": "hidden_homeroom_d5_1_b"
    },
    "hidden_homeroom_d5_1_b": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_tired.png",
        "next": "hidden_homeroom_d5_1_c"
    },
    "hidden_homeroom_d5_1_c": {
        "next": "hidden_homeroom_d5_1_d",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_1_d": {
        "next": "hidden_homeroom_d5_1_e",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_1_e": {
        "next": "hidden_homeroom_d5_2",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_2": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_homeroom_d5_3"
    },
    "hidden_homeroom_d5_3": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_worried.png",
        "next": "hidden_homeroom_d5_4"
    },
    "hidden_homeroom_d5_4": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_homeroom_d5_5"
    },
    "hidden_homeroom_d5_5": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_homeroom_d5_choice"
    },
    "hidden_homeroom_d5_choice": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "choices": [
            {
                "next": "hidden_homeroom_d5_praise_trap_1",
                "stats": {
                    "Teacher": {
                        "affinity": -25
                    }
                },
                "setFlags": [
                    "teacher_praise_broken"
                ]
            },
            {
                "next": "hidden_homeroom_d5_correct_1",
                "stats": {
                    "Teacher": {
                        "affinity": 9
                    }
                }
            },
            {
                "next": "hidden_homeroom_d5_praise_trap_1",
                "stats": {
                    "Teacher": {
                        "affinity": -18
                    }
                }
            },
            {
                "next": "hidden_homeroom_d5_praise_trap_1",
                "stats": {
                    "Teacher": {
                        "affinity": -20
                    }
                }
            }
        ]
    },
    "hidden_homeroom_d5_praise_trap_1": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_worried.png",
        "next": "hidden_homeroom_d5_praise_trap_2"
    },
    "hidden_homeroom_d5_praise_trap_2": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_dry_smile.png",
        "next": "hidden_homeroom_d5_praise_trap_3"
    },
    "hidden_homeroom_d5_praise_trap_3": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_praise_trap_4"
    },
    "hidden_homeroom_d5_praise_trap_4": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_homeroom_d5_praise_trap_5"
    },
    "hidden_homeroom_d5_praise_trap_5": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_homeroom_d5_praise_trap_6"
    },
    "hidden_homeroom_d5_praise_trap_6": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_firm.png",
        "next": "hidden_homeroom_d5_praise_trap_7"
    },
    "hidden_homeroom_d5_praise_trap_7": {
        "next": "hidden_homeroom_d5_praise_trap_8",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_praise_trap_8": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_homeroom_d5_praise_trap_9"
    },
    "hidden_homeroom_d5_praise_trap_9": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_homeroom_d5_praise_trap_10"
    },
    "hidden_homeroom_d5_praise_trap_10": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_homeroom_d5_praise_trap_11"
    },
    "hidden_homeroom_d5_praise_trap_11": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_dry_smile.png",
        "next": "hidden_homeroom_d5_praise_trap_12"
    },
    "hidden_homeroom_d5_praise_trap_12": {
        "background": "assets/images/background/school_hallway.png",
        "backgroundVariant": "empty",
        "character": null,
        "setFlags": [
            "teacher_praise_broken"
        ],
        "next": "hidden_nurse_d5_check"
    },
    "hidden_homeroom_d5_correct_1": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_correct_2"
    },
    "hidden_homeroom_d5_correct_2": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_surprised.png",
        "next": "hidden_homeroom_d5_correct_3"
    },
    "hidden_homeroom_d5_correct_3": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_correct_4"
    },
    "hidden_homeroom_d5_correct_4": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_homeroom_d5_correct_5"
    },
    "hidden_homeroom_d5_correct_5": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_correct_6"
    },
    "hidden_homeroom_d5_correct_6": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_homeroom_d5_correct_7"
    },
    "hidden_homeroom_d5_correct_7": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_homeroom_d5_correct_8"
    },
    "hidden_homeroom_d5_correct_8": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_homeroom_d5_correct_9"
    },
    "hidden_homeroom_d5_correct_9": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_correct_10"
    },
    "hidden_homeroom_d5_correct_10": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_correct_11"
    },
    "hidden_homeroom_d5_correct_11": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_correct_12"
    },
    "hidden_homeroom_d5_correct_12": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_touched.png",
        "next": "hidden_homeroom_d5_correct_13"
    },
    "hidden_homeroom_d5_correct_13": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_correct_14"
    },
    "hidden_homeroom_d5_correct_14": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "setFlags": [
            "teacher_truth_seen"
        ],
        "next": "hidden_homeroom_d5_6"
    },
    "hidden_homeroom_d5_6": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_6_b"
    },
    "hidden_homeroom_d5_6_b": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_6_c"
    },
    "hidden_homeroom_d5_6_c": {
        "next": "hidden_homeroom_d5_6_d",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_6_d": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_6_e"
    },
    "hidden_homeroom_d5_6_e": {
        "next": "hidden_homeroom_d5_6_f",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_6_f": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_6_g"
    },
    "hidden_homeroom_d5_6_g": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_6_h"
    },
    "hidden_homeroom_d5_6_h": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_6_i"
    },
    "hidden_homeroom_d5_6_i": {
        "next": "hidden_homeroom_d5_6_j",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_6_j": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_homeroom_d5_6_k"
    },
    "hidden_homeroom_d5_6_k": {
        "next": "hidden_homeroom_d5_6_l",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_6_l": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_6_m"
    },
    "hidden_homeroom_d5_6_m": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_6_n"
    },
    "hidden_homeroom_d5_6_n": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_6_o"
    },
    "hidden_homeroom_d5_6_o": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_6_p"
    },
    "hidden_homeroom_d5_6_p": {
        "next": "hidden_homeroom_d5_6_q",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_6_q": {
        "next": "hidden_homeroom_d5_6_r",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_6_r": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_6_s"
    },
    "hidden_homeroom_d5_6_s": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_dry_smile.png",
        "next": "hidden_homeroom_d5_6_t"
    },
    "hidden_homeroom_d5_6_t": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_homeroom_d5_7"
    },
    "hidden_homeroom_d5_7": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_homeroom_d5_7_b"
    },
    "hidden_homeroom_d5_7_b": {
        "next": "hidden_homeroom_d5_7_c",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_7_c": {
        "next": "hidden_homeroom_d5_8",
        "routeBeforeRender": true
    },
    "hidden_homeroom_d5_8": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_normal.png",
        "setFlags": [
            "homeroom_day5"
        ],
        "stats": {
            "Teacher": {
                "affinity": 10
            }
        },
        "next": "hidden_homeroom_d5_freetalk"
    },
    "hidden_homeroom_d5_freetalk": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_nurse_d5_check"
    },
    "hidden_nurse_d5_check": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "morning5_end_branch"
            },
            {
                "condition": "nurse_day4",
                "next": "hidden_nurse_d5_1"
            },
            {
                "next": "morning5_end_branch"
            }
        ]
    },
    "hidden_nurse_d5_1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smirk.png",
        "affinityGuard": {
            "character": "Nurse",
            "minAffinity": 15,
            "fallback": "hidden_nurse_d5_skip"
        },
        "next": "hidden_nurse_d5_1_b"
    },
    "hidden_nurse_d5_1_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_1_c"
    },
    "hidden_nurse_d5_1_c": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "hidden_nurse_d5_1_d"
    },
    "hidden_nurse_d5_1_d": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_1_e"
    },
    "hidden_nurse_d5_1_e": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "hidden_nurse_d5_1_f"
    },
    "hidden_nurse_d5_1_f": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_2_b"
    },
    "hidden_nurse_d5_2_b": {
        "next": "hidden_nurse_d5_2_c",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_2_c": {
        "next": "hidden_nurse_d5_3",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_3": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_3_b"
    },
    "hidden_nurse_d5_3_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_3_c"
    },
    "hidden_nurse_d5_3_c": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "hidden_nurse_d5_3_d"
    },
    "hidden_nurse_d5_3_d": {
        "next": "hidden_nurse_d5_3_e",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_3_e": {
        "next": "hidden_nurse_d5_3_f",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_3_f": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_3_g"
    },
    "hidden_nurse_d5_3_g": {
        "next": "hidden_nurse_d5_3_h",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_3_h": {
        "next": "hidden_nurse_d5_3_i",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_3_i": {
        "next": "hidden_nurse_d5_4",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_4": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "hidden_nurse_d5_4_b"
    },
    "hidden_nurse_d5_4_b": {
        "next": "hidden_nurse_d5_4_c",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_4_c": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_4_d"
    },
    "hidden_nurse_d5_4_d": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_5"
    },
    "hidden_nurse_d5_5": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smirk.png",
        "next": "hidden_nurse_d5_choice"
    },
    "hidden_nurse_d5_choice": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "choices": [
            {
                "next": "hidden_nurse_d5_choice_a",
                "stats": {
                    "Nurse": {
                        "affinity": 5
                    }
                }
            },
            {
                "next": "hidden_nurse_d5_choice_b",
                "stats": {
                    "Nurse": {
                        "affinity": 4
                    }
                }
            },
            {
                "next": "hidden_nurse_d5_choice_trap",
                "stats": {
                    "Nurse": {
                        "affinity": -6
                    }
                }
            }
        ]
    },
    "hidden_nurse_d5_choice_a": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_choice_a_b"
    },
    "hidden_nurse_d5_choice_a_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "hidden_nurse_d5_6"
    },
    "hidden_nurse_d5_choice_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "hidden_nurse_d5_choice_b_b"
    },
    "hidden_nurse_d5_choice_trap": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "hidden_nurse_d5_choice_b_b"
    },
    "hidden_nurse_d5_choice_b_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_choice_b_c"
    },
    "hidden_nurse_d5_choice_b_c": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_choice_b_d"
    },
    "hidden_nurse_d5_choice_b_d": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_choice_b_e"
    },
    "hidden_nurse_d5_choice_b_e": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_choice_b_f"
    },
    "hidden_nurse_d5_choice_b_f": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "hidden_nurse_d5_choice_b_g"
    },
    "hidden_nurse_d5_choice_b_g": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_6"
    },
    "hidden_nurse_d5_6": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "hidden_nurse_d5_6_b"
    },
    "hidden_nurse_d5_6_b": {
        "next": "hidden_nurse_d5_6_c",
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_6_c": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_nurse_d5_flag_check"
    },
    "hidden_nurse_d5_flag_check": {
        "branches": [
            {
                "condition": "homeroom_day5",
                "next": "hidden_nurse_d5_7_both"
            },
            {
                "next": "hidden_nurse_d5_7"
            }
        ],
        "routeBeforeRender": true
    },
    "hidden_nurse_d5_7": {
        "background": "assets/images/background/nurse_room.png",
        "setFlags": [
            "nurse_day5"
        ],
        "stats": {
            "Nurse": {
                "affinity": 10
            }
        },
        "next": "hidden_nurse_d5_freetalk",
        "character": "assets/images/characters/nurse_soft_smile.png"
    },
    "hidden_nurse_d5_7_both": {
        "background": "assets/images/background/nurse_room.png",
        "setFlags": [
            "nurse_day5",
            "both_hidden_day5"
        ],
        "stats": {
            "Nurse": {
                "affinity": 10
            }
        },
        "next": "hidden_nurse_d5_freetalk",
        "character": "assets/images/characters/nurse_soft_smile.png"
    },
    "hidden_nurse_d5_freetalk": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "morning5_end_branch"
    },
    "morning5_end_branch": {
        "next": "morning5_sojeong_1",
        "routeBeforeRender": true
    },
    "morning5_sojeong_1": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": null,
        "next": "morning5_sojeong_2"
    },
    "morning5_sojeong_2": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": null,
        "next": "morning5_sojeong_3"
    },
    "morning5_sojeong_3": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": null,
        "next": "morning5_sojeong_4"
    },
    "morning5_sojeong_4": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": null,
        "setFlags": [
            "sojeong_apology_sent"
        ],
        "next": "morning5_sojeong_5"
    },
    "morning5_sojeong_5": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": null,
        "next": "morning5_route_branch"
    },
    "morning5_route_branch": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_penalty_deferred",
                "next": "morning5_co_haeun_check"
            },
            {
                "condition": "day4_confession_accepted",
                "next": "morning5_committed_end"
            },
            {
                "next": "morning5_end"
            }
        ]
    },
    "morning5_co_haeun_check": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "routeBeforeRender": true,
        "affinityChar": "Haeun",
        "affinityBranches": [
            {
                "minAffinity": 8,
                "next": "day5_haeun_gate"
            },
            {
                "minAffinity": -100,
                "next": "tour_co_branch"
            }
        ],
        "next": "tour_co_branch"
    },
    "morning5_end": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "day5_haeun_gate"
    },
    "morning5_committed_end": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "day5_haeun_gate"
    },
    "hidden_homeroom_d5_low": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_firm.png",
        "next": "hidden_nurse_d5_check"
    },
    "hidden_nurse_d5_low": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "morning5_end_branch"
    },
    "morning5_mood_neg": {
        "background": "assets/images/background/room_school.png",
        "character": null,
        "next": "morning5_gate"
    },
    "hidden_homeroom_d5_skip": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": null,
        "affinityChar": "Teacher",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "hidden_homeroom_d5_low"
            },
            {
                "minAffinity": -19,
                "next": "hidden_homeroom_d5_low"
            },
            {
                "minAffinity": -100,
                "next": "hidden_homeroom_d5_neg"
            }
        ],
        "next": "hidden_homeroom_d5_neg"
    },
    "hidden_nurse_d5_skip": {
        "background": "assets/images/background/nurse_room.png",
        "character": null,
        "affinityChar": "Nurse",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "hidden_nurse_d5_low"
            },
            {
                "minAffinity": -19,
                "next": "hidden_nurse_d5_low"
            },
            {
                "minAffinity": -100,
                "next": "hidden_nurse_d5_neg"
            }
        ],
        "next": "hidden_nurse_d5_neg"
    },
    "hidden_homeroom_d5_neg": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_cold.png",
        "next": "hidden_nurse_d5_check"
    },
    "hidden_nurse_d5_neg": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_cold.png",
        "next": "morning5_end_branch"
    }
};
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day5_1_morning",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[5], scenes);
})();
