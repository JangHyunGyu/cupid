/**
 * ============================================================================
 * CUPID - day4_4_night
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[4]) SCENARIO[4] = {};

(() => {
    const scenes = {
    "day4_night_start": {
        "background": "assets/images/background/school.png",
        "character": null,
        "bgm": "night2.mp3",
        "next": "day4_night_branch"
    },
    "day4_night_branch": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "day4_student_visit_branch"
            },
            {
                "condition": "route_yuna",
                "next": "day4_student_visit_branch"
            },
            {
                "condition": "route_dain",
                "next": "day4_student_visit_branch"
            },
            {
                "condition": "homeroom_day4",
                "next": "day4_teacher_checkin"
            },
            {
                "condition": "nurse_day4",
                "next": "day4_nurse_checkin"
            },
            {
                "next": "day4_student_night_branch"
            }
        ],
        "routeBeforeRender": true
    },
    "day4_student_visit_branch": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "homeroom_day4",
                "next": "day4_student_visit_teacher_branch"
            },
            {
                "condition": "nurse_day4",
                "next": "day4_student_nurse_checkin"
            },
            {
                "next": "day4_student_night_branch"
            }
        ]
    },
    "day4_student_visit_teacher_branch": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "nurse_day4",
                "next": "day4_student_both_checkin"
            },
            {
                "next": "day4_student_teacher_checkin"
            }
        ]
    },
    "day4_student_teacher_checkin": {
        "background": "assets/images/background/school.png",
        "character": null,
        "setFlags": [
            "day4_staff_checkin_teacher"
        ],
        "next": "day4_student_checkin_return_home"
    },
    "day4_student_nurse_checkin": {
        "background": "assets/images/background/school.png",
        "character": null,
        "setFlags": [
            "day4_staff_checkin_nurse"
        ],
        "next": "day4_student_checkin_return_home"
    },
    "day4_student_both_checkin": {
        "background": "assets/images/background/school.png",
        "character": null,
        "setFlags": [
            "day4_staff_checkin_teacher",
            "day4_staff_checkin_nurse"
        ],
        "next": "day4_student_checkin_return_home"
    },
    "day4_student_checkin_return_home": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "setFlags": [
            "day4_staff_checkin_completed"
        ],
        "branches": [
            {
                "condition": "day4_distance_seoyeon",
                "next": "day4_night_regret"
            },
            {
                "condition": "day4_distance_dain",
                "next": "day4_night_regret"
            },
            {
                "condition": "day4_distance_yuna",
                "next": "day4_night_regret"
            },
            {
                "condition": "day4_waited",
                "next": "day4_waited_night_branch"
            },
            {
                "condition": "route_seoyeon",
                "next": "wall_seo_1"
            },
            {
                "condition": "route_dain",
                "next": "wall_dain_1"
            },
            {
                "condition": "route_yuna",
                "next": "wall_yuna_1"
            },
            {
                "next": "day4_night_reflect"
            }
        ],
        "timeOfDay": "night"
    },
    "day4_adult_return_home": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_hidden_msg_branch",
        "timeOfDay": "night"
    },
    "day4_nurse_checkin": {
        "background": "assets/images/background/school.png",
        "character": null,
        "next": "day4_adult_nurse_student_rank"
    },
    "day4_teacher_checkin": {
        "background": "assets/images/background/school.png",
        "character": null,
        "next": "day4_adult_teacher_student_rank"
    },
    "day4_adult_teacher_student_rank": {
        "rankedRivalBranches": [
            {
                "character": "Seoyeon",
                "next": "day4_teacher_seoyeon_counteroffer"
            },
            {
                "character": "Dain",
                "next": "day4_teacher_dain_counteroffer"
            },
            {
                "character": "Yuna",
                "next": "day4_teacher_yuna_counteroffer"
            }
        ],
        "rankedRivalFallback": "day4_student_night_branch",
        "routeBeforeRender": true
    },
    "day4_adult_nurse_student_rank": {
        "rankedRivalBranches": [
            {
                "character": "Seoyeon",
                "next": "day4_nurse_seoyeon_counteroffer"
            },
            {
                "character": "Dain",
                "next": "day4_nurse_dain_counteroffer"
            },
            {
                "character": "Yuna",
                "next": "day4_nurse_yuna_counteroffer"
            }
        ],
        "rankedRivalFallback": "day4_student_night_branch",
        "routeBeforeRender": true
    },
    "day4_teacher_seoyeon_counteroffer": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": 4
                    },
                    "Seoyeon": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            },
            {
                "next": "day4_adult_counteroffer_accept_seoyeon",
                "stats": {
                    "Seoyeon": {
                        "affinity": 8
                    },
                    "Teacher": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_seoyeon_counteroffer",
                    "day4_counteroffer_target_teacher",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": -8
                    },
                    "Seoyeon": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": -5
                    },
                    "Seoyeon": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            }
        ]
    },
    "day4_teacher_dain_counteroffer": {
        "background": "assets/images/background/school_back.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sweat.png",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": 4
                    },
                    "Dain": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            },
            {
                "next": "day4_adult_counteroffer_accept_dain",
                "stats": {
                    "Dain": {
                        "affinity": 8
                    },
                    "Teacher": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_dain_counteroffer",
                    "day4_counteroffer_target_teacher",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": -8
                    },
                    "Dain": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": -5
                    },
                    "Dain": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            }
        ]
    },
    "day4_teacher_yuna_counteroffer": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": 4
                    },
                    "Yuna": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            },
            {
                "next": "day4_adult_counteroffer_accept_yuna",
                "stats": {
                    "Yuna": {
                        "affinity": 8
                    },
                    "Teacher": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_yuna_counteroffer",
                    "day4_counteroffer_target_teacher",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": -8
                    },
                    "Yuna": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Teacher": {
                        "affinity": -5
                    },
                    "Yuna": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_teacher"
                ]
            }
        ],
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_sad.webp",
                "opacity": 0.35
            }
        }
    },
    "day4_nurse_seoyeon_counteroffer": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": 4
                    },
                    "Seoyeon": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            },
            {
                "next": "day4_adult_counteroffer_accept_seoyeon",
                "stats": {
                    "Seoyeon": {
                        "affinity": 8
                    },
                    "Nurse": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_seoyeon_counteroffer",
                    "day4_counteroffer_target_nurse",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": -8
                    },
                    "Seoyeon": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": -5
                    },
                    "Seoyeon": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            }
        ]
    },
    "day4_nurse_dain_counteroffer": {
        "background": "assets/images/background/school_back.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sweat.png",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": 4
                    },
                    "Dain": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            },
            {
                "next": "day4_adult_counteroffer_accept_dain",
                "stats": {
                    "Dain": {
                        "affinity": 8
                    },
                    "Nurse": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_dain_counteroffer",
                    "day4_counteroffer_target_nurse",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": -8
                    },
                    "Dain": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": -5
                    },
                    "Dain": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            }
        ]
    },
    "day4_nurse_yuna_counteroffer": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": 4
                    },
                    "Yuna": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            },
            {
                "next": "day4_adult_counteroffer_accept_yuna",
                "stats": {
                    "Yuna": {
                        "affinity": 8
                    },
                    "Nurse": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_yuna_counteroffer",
                    "day4_counteroffer_target_nurse",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": -8
                    },
                    "Yuna": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            },
            {
                "next": "day4_adult_return_home",
                "stats": {
                    "Nurse": {
                        "affinity": -5
                    },
                    "Yuna": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_nurse"
                ]
            }
        ],
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_sad.webp",
                "opacity": 0.35
            }
        }
    },
    "day4_adult_counteroffer_accept_seoyeon": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_flushed.png",
        "next": "day4_temptation_seoyeon_freetalk"
    },
    "day4_adult_counteroffer_accept_dain": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_flushed.png",
        "next": "day4_temptation_dain_freetalk"
    },
    "day4_adult_counteroffer_accept_yuna": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_flushed.png",
        "next": "day4_temptation_yuna_freetalk"
    },
    "day4_adult_night_regret_target_branch": {
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "day4_adult_night_regret_teacher"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "day4_adult_night_regret_nurse"
            },
            {
                "next": "day4_temptation_night_regret"
            }
        ],
        "routeBeforeRender": true
    },
    "day4_adult_night_regret_teacher": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_sad.png",
                "opacity": 0.35
            }
        },
        "next": "day4_hidden_msg_branch",
        "timeOfDay": "night"
    },
    "day4_adult_night_regret_nurse": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_worried.png",
                "opacity": 0.35
            }
        },
        "next": "day4_hidden_msg_branch",
        "timeOfDay": "night"
    },
    "day4_waited_night_branch": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "day4_waited_seoyeon_invite"
            },
            {
                "condition": "route_dain",
                "next": "day4_waited_dain_invite"
            },
            {
                "condition": "route_yuna",
                "next": "day4_waited_yuna_invite"
            },
            {
                "next": "day4_night_regret"
            }
        ],
        "routeBeforeRender": true
    },
    "day4_waited_seoyeon_invite": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_normal.webp",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Seoyeon",
            "minAffinity": 40,
            "fallback": "wall_seo_skip"
        },
        "next": "day4_waited_seoyeon_promise",
        "timeOfDay": "night"
    },
    "day4_waited_seoyeon_promise": {
        "messenger": true,
        "messengerContact": "Seoyeon",
        "background": "assets/images/background/room_my.png",
        "character": null,
        "setFlags": [
            "day4_night_promised_seoyeon"
        ],
        "next": "wall_seo_rival_rank",
        "timeOfDay": "night"
    },
    "day4_waited_dain_invite": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_date_normal.webp",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Dain",
            "minAffinity": 40,
            "fallback": "wall_dain_skip"
        },
        "next": "day4_waited_dain_promise",
        "timeOfDay": "night"
    },
    "day4_waited_dain_promise": {
        "messenger": true,
        "messengerContact": "Dain",
        "background": "assets/images/background/room_my.png",
        "character": null,
        "setFlags": [
            "day4_night_promised_dain"
        ],
        "next": "wall_dain_rival_rank",
        "timeOfDay": "night"
    },
    "day4_waited_yuna_invite": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_normal.webp",
                "opacity": 0.35
            }
        },
        "affinityGuard": {
            "character": "Yuna",
            "minAffinity": 40,
            "fallback": "wall_yuna_skip"
        },
        "next": "day4_waited_yuna_promise",
        "timeOfDay": "night"
    },
    "day4_waited_yuna_promise": {
        "messenger": true,
        "messengerContact": "Yuna",
        "background": "assets/images/background/room_my.png",
        "character": null,
        "setFlags": [
            "day4_night_promised_yuna"
        ],
        "next": "wall_yuna_rival_rank",
        "timeOfDay": "night"
    },
    "day4_student_night_branch": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "branches": [
            {
                "condition": "day4_distance_seoyeon",
                "next": "day4_night_regret"
            },
            {
                "condition": "day4_distance_dain",
                "next": "day4_night_regret"
            },
            {
                "condition": "day4_distance_yuna",
                "next": "day4_night_regret"
            },
            {
                "condition": "day4_waited",
                "next": "day4_waited_night_branch"
            },
            {
                "condition": "route_seoyeon",
                "next": "wall_seo_1"
            },
            {
                "condition": "route_dain",
                "next": "wall_dain_1"
            },
            {
                "condition": "route_yuna",
                "next": "wall_yuna_1"
            },
            {
                "next": "day4_night_reflect"
            }
        ],
        "timeOfDay": "night"
    },
    "wall_seo_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "bgm": "night2.mp3",
        "affinityChar": "Seoyeon",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "wall_seo_pre_high_1"
            },
            {
                "minAffinity": 0,
                "next": "wall_seo_pre_low_1"
            },
            {
                "minAffinity": -19,
                "next": "wall_seo_skip"
            },
            {
                "minAffinity": -100,
                "next": "wall_seo_skip"
            }
        ],
        "timeOfDay": "night"
    },
    "wall_seo_pre_high_1": {
        "messenger": false,
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_seo_pre_high_2",
        "timeOfDay": "night"
    },
    "wall_seo_pre_high_2": {
        "messenger": false,
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_seo_rival_rank",
        "timeOfDay": "night"
    },
    "wall_seo_pre_low_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_worried.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_seo_pre_low_1b",
        "timeOfDay": "night"
    },
    "wall_seo_pre_low_1b": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_worried.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_seo_pre_low_2",
        "timeOfDay": "night"
    },
    "wall_seo_pre_low_2": {
        "messenger": false,
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_seo_2",
        "timeOfDay": "night"
    },
    "wall_seo_2": {
        "messenger": false,
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_seo_rival_rank",
        "timeOfDay": "night"
    },
    "wall_seo_to_park": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "wall_seo_3"
    },
    "wall_seo_3": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_4"
    },
    "wall_seo_4": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_5"
    },
    "wall_seo_5": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_6"
    },
    "wall_seo_6": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_7"
    },
    "wall_seo_7": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_tired.webp",
        "next": "wall_seo_7_b"
    },
    "wall_seo_7_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_8"
    },
    "wall_seo_8": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_pain.webp",
        "next": "wall_seo_9"
    },
    "wall_seo_9": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_9_b",
        "routeBeforeRender": true
    },
    "wall_seo_9_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_dry_smile.webp",
        "next": "wall_seo_9_c"
    },
    "wall_seo_9_c": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_9_d"
    },
    "wall_seo_9_d": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_10"
    },
    "wall_seo_10": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_11"
    },
    "wall_seo_11": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_11_b"
    },
    "wall_seo_11_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_12"
    },
    "wall_seo_12": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_13"
    },
    "wall_seo_13": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_pain.webp",
        "next": "wall_seo_14"
    },
    "wall_seo_14": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_pain.webp",
        "next": "wall_seo_14_b"
    },
    "wall_seo_14_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_14_c",
        "routeBeforeRender": true
    },
    "wall_seo_14_c": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_14_d"
    },
    "wall_seo_14_d": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sob.webp",
        "next": "wall_seo_hug_choice"
    },
    "wall_seo_hug_choice": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "choices": [
            {
                "next": "wall_seo_hug_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": 3
                    }
                }
            },
            {
                "next": "wall_seo_pinky_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": 3
                    }
                }
            },
            {
                "next": "wall_seo_overpromise_react",
                "stats": {
                    "Seoyeon": {
                        "affinity": -4
                    }
                }
            },
            {
                "next": "wall_seo_overpromise_react",
                "stats": {
                    "Seoyeon": {
                        "affinity": -5
                    }
                }
            }
        ],
        "framing": "intimate"
    },
    "wall_seo_hug_1": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sob.webp",
        "next": "wall_seo_hug_2_b",
        "framing": "intimate"
    },
    "wall_seo_hug_2_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_hug_2_c",
        "framing": "intimate"
    },
    "wall_seo_hug_2_c": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_hug_3",
        "framing": "intimate"
    },
    "wall_seo_hug_3": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_relieved.webp",
        "next": "wall_seo_line_choice",
        "framing": "intimate"
    },
    "wall_seo_pinky_1": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_surprised.webp",
        "next": "wall_seo_pinky_2",
        "framing": "intimate"
    },
    "wall_seo_pinky_2": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_pinky_3",
        "framing": "intimate"
    },
    "wall_seo_pinky_3": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_pleading.webp",
        "next": "wall_seo_pinky_4",
        "framing": "intimate"
    },
    "wall_seo_pinky_4": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_pinky_5",
        "framing": "intimate",
        "routeBeforeRender": true
    },
    "wall_seo_pinky_5": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_touched.webp",
        "next": "wall_seo_pinky_5_b",
        "framing": "intimate"
    },
    "wall_seo_pinky_5_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_touched.webp",
        "next": "wall_seo_line_choice",
        "framing": "intimate"
    },
    "wall_seo_line_choice": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "choices": [
            {
                "next": "wall_seo_line_react_1",
                "stats": {
                    "Seoyeon": {
                        "affinity": 6
                    }
                }
            },
            {
                "next": "wall_seo_line_react_2",
                "stats": {
                    "Seoyeon": {
                        "affinity": 6
                    }
                }
            },
            {
                "next": "wall_seo_line_react_3",
                "stats": {
                    "Seoyeon": {
                        "affinity": -4
                    }
                }
            }
        ]
    },
    "wall_seo_line_react_1": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_surprised.webp",
        "next": "wall_seo_after_line"
    },
    "wall_seo_line_react_2": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_relieved.webp",
        "next": "wall_seo_after_line"
    },
    "wall_seo_line_react_3": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_angry.webp",
        "next": "wall_seo_line_react_3_b"
    },
    "wall_seo_overpromise_react": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_worried.webp",
        "next": "wall_seo_line_choice"
    },
    "wall_seo_line_react_3_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "next": "wall_seo_after_line"
    },
    "wall_seo_after_line": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_after_line_2"
    },
    "wall_seo_after_line_2": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_after_line_3"
    },
    "wall_seo_after_line_3": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "wall_seo_after_line_4"
    },
    "wall_seo_after_line_4": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_touched.webp",
        "next": "wall_seo_after_line_4_b"
    },
    "wall_seo_after_line_4_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "next": "wall_seo_after_line_5",
        "routeBeforeRender": true
    },
    "wall_seo_after_line_5": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_relieved.webp",
        "setFlags": [
            "day4_seoyeon_wall_broken"
        ],
        "next": "wall_seo_skin_check"
    },
    "wall_seo_skin_check": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 70,
                "next": "wall_seo_skin70_1"
            },
            {
                "minAffinity": 60,
                "next": "wall_seo_skin60_1"
            },
            {
                "minAffinity": -100,
                "next": "wall_seo_freetalk"
            }
        ],
        "routeBeforeRender": true
    },
    "wall_seo_skin70_1": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "wall_seo_skin70_3",
        "framing": "intimate"
    },
    "wall_seo_skin70_3": {
        "setFlags": [
            "day4_skinship_seoyeon_70"
        ],
        "next": "wall_seo_freetalk",
        "routeBeforeRender": true
    },
    "wall_seo_skin60_1": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "wall_seo_skin60_2",
        "framing": "intimate"
    },
    "wall_seo_skin60_2": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "setFlags": [
            "day4_skinship_seoyeon_60"
        ],
        "next": "wall_seo_freetalk",
        "framing": "intimate"
    },
    "wall_seo_freetalk": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_date_cry.webp",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "day4_student_return_home",
        "isRemote": false
    },
    "wall_seo_rival_rank": {
        "background": "assets/images/background/park.png",
        "character": null,
        "rankedRivalBranches": [
            {
                "character": "Dain",
                "next": "wall_seo_glimpse_1"
            },
            {
                "character": "Yuna",
                "next": "wall_seo_yuna_tempt_1"
            }
        ],
        "rankedRivalFallback": "wall_seo_to_park",
        "routeBeforeRender": true
    },
    "wall_seo_glimpse_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "wall_seo_glimpse_2"
    },
    "wall_seo_glimpse_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sweat.png",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "wall_seo_to_park",
                "stats": {
                    "Seoyeon": {
                        "affinity": 3
                    },
                    "Dain": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_seoyeon"
                ]
            },
            {
                "next": "wall_seo_glimpse_4",
                "stats": {
                    "Dain": {
                        "affinity": 8
                    },
                    "Seoyeon": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_dain_counteroffer",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "wall_seo_to_park",
                "stats": {
                    "Seoyeon": {
                        "affinity": -8
                    },
                    "Dain": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_seoyeon"
                ]
            },
            {
                "next": "wall_seo_to_park",
                "stats": {
                    "Seoyeon": {
                        "affinity": -5
                    },
                    "Dain": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_seoyeon"
                ]
            }
        ]
    },
    "wall_seo_glimpse_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_flushed.png",
        "next": "day4_temptation_dain_freetalk"
    },
    "wall_seo_yuna_tempt_1": {
        "background": "assets/images/background/street.png",
        "character": null,
        "next": "wall_seo_yuna_tempt_2",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_sad.webp",
                "opacity": 0.35
            }
        }
    },
    "wall_seo_yuna_tempt_2": {
        "background": "assets/images/background/street.png",
        "character": null,
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "wall_seo_to_park",
                "stats": {
                    "Seoyeon": {
                        "affinity": 4
                    },
                    "Yuna": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_seoyeon"
                ]
            },
            {
                "next": "wall_seo_yuna_tempt_accept",
                "stats": {
                    "Yuna": {
                        "affinity": 8
                    },
                    "Seoyeon": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_yuna_counteroffer",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "wall_seo_to_park",
                "stats": {
                    "Seoyeon": {
                        "affinity": -8
                    },
                    "Yuna": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_seoyeon"
                ]
            },
            {
                "next": "wall_seo_to_park",
                "stats": {
                    "Seoyeon": {
                        "affinity": -5
                    },
                    "Yuna": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_seoyeon"
                ]
            }
        ],
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_sad.webp",
                "opacity": 0.35
            }
        }
    },
    "wall_seo_yuna_tempt_accept": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_flushed.png",
        "next": "day4_temptation_yuna_freetalk"
    },
    "wall_dain_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "bgm": "night2.mp3",
        "affinityChar": "Dain",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "wall_dain_pre_high_1"
            },
            {
                "minAffinity": 0,
                "next": "wall_dain_pre_low_1"
            },
            {
                "minAffinity": -19,
                "next": "wall_dain_skip"
            },
            {
                "minAffinity": -100,
                "next": "wall_dain_skip"
            }
        ],
        "timeOfDay": "night"
    },
    "wall_dain_pre_high_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "next": "wall_dain_pre_high_2",
        "timeOfDay": "night"
    },
    "wall_dain_pre_high_2": {
        "next": "wall_dain_3",
        "routeBeforeRender": true
    },
    "wall_dain_pre_low_1": {
        "next": "wall_dain_pre_low_2",
        "routeBeforeRender": true
    },
    "wall_dain_pre_low_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "next": "wall_dain_2",
        "timeOfDay": "night"
    },
    "wall_dain_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "next": "wall_dain_2_b",
        "timeOfDay": "night"
    },
    "wall_dain_2_b": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "next": "wall_dain_3",
        "timeOfDay": "night",
        "routeBeforeRender": true
    },
    "wall_dain_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_normal.png",
                "opacity": 0.35
            }
        },
        "next": "wall_dain_rival_rank",
        "timeOfDay": "night"
    },
    "wall_dain_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_soft_smile.png",
        "next": "wall_dain_5"
    },
    "wall_dain_5": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "wall_dain_6"
    },
    "wall_dain_6": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_soft_smile.png",
        "next": "wall_dain_7"
    },
    "wall_dain_7": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "wall_dain_7_b"
    },
    "wall_dain_7_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "wall_dain_8"
    },
    "wall_dain_8": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_pleading.png",
        "next": "wall_dain_8_b"
    },
    "wall_dain_8_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_pain.png",
        "next": "wall_dain_9"
    },
    "wall_dain_9": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_10"
    },
    "wall_dain_10": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_11"
    },
    "wall_dain_11": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_pain.png",
        "next": "wall_dain_12"
    },
    "wall_dain_12": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_12_b"
    },
    "wall_dain_12_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_12_c"
    },
    "wall_dain_12_c": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_pain.png",
        "next": "wall_dain_13",
        "sfx": "synth:volleyball"
    },
    "wall_dain_13": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_14"
    },
    "wall_dain_14": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_pain.png",
        "next": "wall_dain_14_b"
    },
    "wall_dain_14_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_15",
        "routeBeforeRender": true
    },
    "wall_dain_15": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_16"
    },
    "wall_dain_16": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_16_b"
    },
    "wall_dain_16_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_17"
    },
    "wall_dain_17": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_tired.png",
        "next": "wall_dain_18"
    },
    "wall_dain_18": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_18_b"
    },
    "wall_dain_18_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_18_c"
    },
    "wall_dain_18_c": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_scared.png",
        "next": "wall_dain_18_d"
    },
    "wall_dain_18_d": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_scared.png",
        "next": "wall_dain_19"
    },
    "wall_dain_19": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "wall_dain_19_b"
    },
    "wall_dain_19_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_20",
        "routeBeforeRender": true
    },
    "wall_dain_20": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_20_b",
        "routeBeforeRender": true
    },
    "wall_dain_20_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "wall_dain_21"
    },
    "wall_dain_21": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_pain.png",
        "next": "wall_dain_22"
    },
    "wall_dain_22": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_cry.png",
        "next": "wall_dain_22_b"
    },
    "wall_dain_22_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_cry.png",
        "next": "wall_dain_choice"
    },
    "wall_dain_choice": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_cry.png",
        "choices": [
            {
                "next": "wall_dain_newdream_1",
                "stats": {
                    "Dain": {
                        "affinity": 2
                    }
                }
            },
            {
                "next": "wall_dain_cry_1",
                "stats": {
                    "Dain": {
                        "affinity": 5
                    }
                }
            },
            {
                "next": "wall_dain_lastspike_1",
                "stats": {
                    "Dain": {
                        "affinity": -4
                    }
                }
            }
        ]
    },
    "wall_dain_newdream_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_newdream_2_b"
    },
    "wall_dain_newdream_2_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_newdream_3"
    },
    "wall_dain_newdream_3": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_newdream_4"
    },
    "wall_dain_newdream_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_surprised.png",
        "next": "wall_dain_newdream_5"
    },
    "wall_dain_newdream_5": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_relieved.png",
        "next": "wall_dain_newdream_6"
    },
    "wall_dain_newdream_6": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_newdream_7"
    },
    "wall_dain_newdream_7": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_shy.png",
        "next": "wall_dain_newdream_8"
    },
    "wall_dain_newdream_8": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_shy.png",
        "next": "wall_dain_farewell_1"
    },
    "wall_dain_cry_1": {
        "background": "assets/images/background/dain_depression_event1.png",
        "character": null,
        "next": "wall_dain_cry_2"
    },
    "wall_dain_cry_2": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_cry.png",
        "next": "wall_dain_cry_3"
    },
    "wall_dain_cry_3": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_cry.png",
        "next": "wall_dain_cry_4"
    },
    "wall_dain_cry_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_cry.png",
        "next": "wall_dain_cry_5"
    },
    "wall_dain_cry_5": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_cry.png",
        "next": "wall_dain_cry_6"
    },
    "wall_dain_cry_6": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_relieved.png",
        "next": "wall_dain_farewell_1"
    },
    "wall_dain_lastspike_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_lastspike_2"
    },
    "wall_dain_lastspike_2": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_angry.png",
        "next": "wall_dain_lastspike_3"
    },
    "wall_dain_lastspike_3": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_lastspike_3_b"
    },
    "wall_dain_lastspike_3_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "wall_dain_lastspike_3_c"
    },
    "wall_dain_lastspike_3_c": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "wall_dain_lastspike_4"
    },
    "wall_dain_lastspike_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_lastspike_4_b"
    },
    "wall_dain_lastspike_4_b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_lastspike_5"
    },
    "wall_dain_lastspike_5": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_lastspike_6",
        "routeBeforeRender": true
    },
    "wall_dain_lastspike_6": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_farewell_1"
    },
    "wall_dain_farewell_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sad.png",
        "setFlags": [
            "day4_dain_wall_broken"
        ],
        "next": "wall_dain_farewell_2"
    },
    "wall_dain_farewell_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_tired.png",
        "next": "wall_dain_mention_1"
    },
    "wall_dain_mention_1": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_mention_2"
    },
    "wall_dain_mention_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "wall_dain_mention_3"
    },
    "wall_dain_mention_3": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_dry_smile.png",
        "next": "wall_dain_skin_check"
    },
    "wall_dain_skin_check": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 70,
                "next": "wall_dain_skin70_1"
            },
            {
                "minAffinity": 60,
                "next": "wall_dain_skin60_1"
            },
            {
                "minAffinity": -100,
                "next": "wall_dain_freetalk"
            }
        ],
        "routeBeforeRender": true
    },
    "wall_dain_skin70_1": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_pleading.png",
        "next": "wall_dain_skin70_2",
        "framing": "intimate"
    },
    "wall_dain_skin70_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "wall_dain_skin70_3",
        "framing": "intimate"
    },
    "wall_dain_skin70_3": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_flushed.png",
        "setFlags": [
            "day4_skinship_dain_70"
        ],
        "next": "wall_dain_freetalk",
        "framing": "intimate"
    },
    "wall_dain_skin60_1": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "wall_dain_skin60_2",
        "framing": "intimate"
    },
    "wall_dain_skin60_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_shy.png",
        "setFlags": [
            "day4_skinship_dain_60"
        ],
        "next": "wall_dain_freetalk",
        "framing": "intimate"
    },
    "wall_dain_freetalk": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/dain_relieved.png",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "day4_student_return_home",
        "isRemote": false
    },
    "wall_dain_rival_rank": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "rankedRivalBranches": [
            {
                "character": "Seoyeon",
                "next": "wall_dain_seo_tempt_1"
            },
            {
                "character": "Yuna",
                "next": "wall_dain_glimpse_1"
            }
        ],
        "rankedRivalFallback": "wall_dain_4",
        "routeBeforeRender": true
    },
    "wall_dain_glimpse_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "wall_dain_glimpse_2"
    },
    "wall_dain_glimpse_2": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_dain_glimpse_4_b"
    },
    "wall_dain_glimpse_4": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_flushed.png",
        "next": "day4_temptation_yuna_freetalk"
    },
    "wall_dain_glimpse_4_b": {
        "background": "assets/images/background/school_back.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_dain_glimpse_4_c"
    },
    "wall_dain_glimpse_4_c": {
        "background": "assets/images/background/school_back.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_sad.webp",
                "opacity": 0.35
            }
        },
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "wall_dain_4",
                "stats": {
                    "Dain": {
                        "affinity": 5
                    },
                    "Yuna": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_dain"
                ]
            },
            {
                "next": "wall_dain_glimpse_4",
                "stats": {
                    "Yuna": {
                        "affinity": 8
                    },
                    "Dain": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_yuna_counteroffer",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "wall_dain_4",
                "stats": {
                    "Dain": {
                        "affinity": -8
                    },
                    "Yuna": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_dain"
                ]
            },
            {
                "next": "wall_dain_4",
                "stats": {
                    "Dain": {
                        "affinity": -5
                    },
                    "Yuna": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_dain"
                ]
            }
        ]
    },
    "wall_dain_seo_tempt_1": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_date_worried.webp",
        "next": "wall_dain_seo_tempt_2"
    },
    "wall_dain_seo_tempt_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_date_sad.webp",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "wall_dain_4",
                "stats": {
                    "Dain": {
                        "affinity": 5
                    },
                    "Seoyeon": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_dain"
                ]
            },
            {
                "next": "wall_dain_seo_tempt_accept",
                "stats": {
                    "Seoyeon": {
                        "affinity": 8
                    },
                    "Dain": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_seoyeon_counteroffer",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "wall_dain_4",
                "stats": {
                    "Dain": {
                        "affinity": -8
                    },
                    "Seoyeon": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_dain"
                ]
            },
            {
                "next": "wall_dain_4",
                "stats": {
                    "Dain": {
                        "affinity": -5
                    },
                    "Seoyeon": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_dain"
                ]
            }
        ]
    },
    "wall_dain_seo_tempt_accept": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_flushed.png",
        "next": "day4_temptation_seoyeon_freetalk"
    },
    "wall_yuna_1": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "bgm": "night2.mp3",
        "affinityChar": "Yuna",
        "routeBeforeRender": true,
        "affinityBranches": [
            {
                "minAffinity": 60,
                "next": "wall_yuna_pre_high_1"
            },
            {
                "minAffinity": 0,
                "next": "wall_yuna_pre_low_1"
            },
            {
                "minAffinity": -19,
                "next": "wall_yuna_skip"
            },
            {
                "minAffinity": -100,
                "next": "wall_yuna_skip"
            }
        ],
        "timeOfDay": "night"
    },
    "wall_yuna_pre_high_1": {
        "background": "assets/images/background/room_my.png",
        "bgm": "night2.mp3",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_firm.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_yuna_pre_high_2",
        "timeOfDay": "night"
    },
    "wall_yuna_pre_high_2": {
        "next": "wall_yuna_rival_rank",
        "routeBeforeRender": true
    },
    "wall_yuna_pre_low_1": {
        "background": "assets/images/background/room_my.png",
        "bgm": "night2.mp3",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_worried.webp",
                "opacity": 0.35
            }
        },
        "next": "wall_yuna_pre_low_2",
        "timeOfDay": "night"
    },
    "wall_yuna_pre_low_2": {
        "next": "wall_yuna_rival_rank",
        "routeBeforeRender": true
    },
    "wall_yuna_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "wall_yuna_3"
    },
    "wall_yuna_3": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "wall_yuna_4"
    },
    "wall_yuna_4": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_normal.webp",
        "next": "wall_yuna_6"
    },
    "wall_yuna_6": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_7"
    },
    "wall_yuna_7": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_8"
    },
    "wall_yuna_8": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_9"
    },
    "wall_yuna_9": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_9_b"
    },
    "wall_yuna_9_b": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_10",
        "routeBeforeRender": true
    },
    "wall_yuna_10": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_tired.webp",
        "next": "wall_yuna_11"
    },
    "wall_yuna_11": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_tired.webp",
        "next": "wall_yuna_12"
    },
    "wall_yuna_12": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_13",
        "routeBeforeRender": true
    },
    "wall_yuna_13": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_cold.webp",
        "next": "wall_yuna_14"
    },
    "wall_yuna_14": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_14_b"
    },
    "wall_yuna_14_b": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_14_c"
    },
    "wall_yuna_14_c": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_14_d"
    },
    "wall_yuna_14_d": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_cry.webp",
        "next": "wall_yuna_14_e"
    },
    "wall_yuna_14_e": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_14_f",
        "routeBeforeRender": true
    },
    "wall_yuna_14_f": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_scared.webp",
        "next": "wall_yuna_14_g"
    },
    "wall_yuna_14_g": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_worried.webp",
        "next": "wall_yuna_14_h"
    },
    "wall_yuna_14_h": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_15"
    },
    "wall_yuna_15": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "wall_yuna_16"
    },
    "wall_yuna_16": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_touched.webp",
        "next": "wall_yuna_16_b"
    },
    "wall_yuna_16_b": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_pleading.webp",
        "next": "wall_yuna_choice"
    },
    "wall_yuna_choice": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_worried.webp",
        "choices": [
            {
                "next": "wall_yuna_moved_1",
                "stats": {
                    "Yuna": {
                        "affinity": 4
                    }
                }
            },
            {
                "next": "wall_yuna_sub_1",
                "stats": {
                    "Yuna": {
                        "affinity": 2
                    }
                }
            },
            {
                "next": "wall_yuna_reject_1",
                "stats": {
                    "Yuna": {
                        "affinity": -10
                    }
                }
            }
        ]
    },
    "wall_yuna_moved_1": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_firm.webp",
        "next": "wall_yuna_moved_2"
    },
    "wall_yuna_moved_2": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_firm.webp",
        "next": "wall_yuna_moved_3"
    },
    "wall_yuna_moved_3": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_relieved.webp",
        "next": "wall_yuna_moved_4",
        "framing": "intimate"
    },
    "wall_yuna_moved_4": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_soft_smile.webp",
        "next": "wall_yuna_moved_5"
    },
    "wall_yuna_moved_5": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "setFlags": [
            "day4_yuna_wall_broken"
        ],
        "next": "wall_yuna_moved_5_b"
    },
    "wall_yuna_moved_5_b": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "wall_yuna_skin_check",
        "framing": "intimate"
    },
    "wall_yuna_skin_check": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 70,
                "next": "wall_yuna_skin70_1"
            },
            {
                "minAffinity": 60,
                "next": "wall_yuna_skin60_1"
            },
            {
                "minAffinity": -100,
                "next": "wall_yuna_freetalk"
            }
        ],
        "routeBeforeRender": true
    },
    "wall_yuna_skin70_1": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "wall_yuna_skin70_2",
        "framing": "intimate"
    },
    "wall_yuna_skin70_2": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_flushed.webp",
        "next": "wall_yuna_skin70_3",
        "framing": "intimate"
    },
    "wall_yuna_skin70_3": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_very_shy.webp",
        "setFlags": [
            "day4_skinship_yuna_70"
        ],
        "next": "wall_yuna_freetalk",
        "framing": "intimate"
    },
    "wall_yuna_skin60_1": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "wall_yuna_skin60_2",
        "framing": "intimate"
    },
    "wall_yuna_skin60_2": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_soft_smile.webp",
        "setFlags": [
            "day4_skinship_yuna_60"
        ],
        "next": "wall_yuna_freetalk",
        "framing": "intimate"
    },
    "wall_yuna_sub_1": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_soft_smile.webp",
        "next": "wall_yuna_sub_2"
    },
    "wall_yuna_sub_2": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_soft_smile.webp",
        "setFlags": [
            "day4_yuna_wall_broken"
        ],
        "next": "wall_yuna_freetalk"
    },
    "wall_yuna_reject_1": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_betrayed.webp",
        "next": "wall_yuna_reject_1_b"
    },
    "wall_yuna_reject_1_b": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_betrayed.webp",
        "next": "wall_yuna_reject_2"
    },
    "wall_yuna_reject_2": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_cold.webp",
        "next": "wall_yuna_reject_3"
    },
    "wall_yuna_reject_3": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_sad.webp",
        "next": "wall_yuna_freetalk"
    },
    "wall_yuna_freetalk": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": "assets/images/characters/yuna_date_soft_smile.webp",
        "type": "free_talk",
        "maxTurns": 3,
        "next": "day4_student_return_home",
        "isRemote": false
    },
    "wall_yuna_rival_rank": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": null,
        "rankedRivalBranches": [
            {
                "character": "Seoyeon",
                "next": "wall_yuna_glimpse_1"
            },
            {
                "character": "Dain",
                "next": "wall_yuna_dain_tempt_1"
            }
        ],
        "rankedRivalFallback": "wall_yuna_2",
        "routeBeforeRender": true
    },
    "wall_yuna_glimpse_1": {
        "background": "assets/images/background/school_back.png",
        "character": null,
        "next": "wall_yuna_glimpse_2"
    },
    "wall_yuna_glimpse_2": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_date_worried.webp",
        "next": "wall_yuna_glimpse_3_b"
    },
    "wall_yuna_glimpse_3_b": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/seyoun_date_pleading.webp",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "wall_yuna_2",
                "stats": {
                    "Yuna": {
                        "affinity": 4
                    },
                    "Seoyeon": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_yuna"
                ]
            },
            {
                "next": "wall_yuna_glimpse_4",
                "stats": {
                    "Seoyeon": {
                        "affinity": 8
                    },
                    "Yuna": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_seoyeon_counteroffer",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "wall_yuna_2",
                "stats": {
                    "Yuna": {
                        "affinity": -8
                    },
                    "Seoyeon": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_yuna"
                ]
            },
            {
                "next": "wall_yuna_2",
                "stats": {
                    "Yuna": {
                        "affinity": -5
                    },
                    "Seoyeon": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_yuna"
                ]
            }
        ]
    },
    "wall_yuna_glimpse_4": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_flushed.png",
        "next": "day4_temptation_seoyeon_freetalk"
    },
    "wall_yuna_dain_tempt_1": {
        "background": "assets/images/background/school_back.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sweat.png",
        "next": "wall_yuna_dain_tempt_2"
    },
    "wall_yuna_dain_tempt_2": {
        "background": "assets/images/background/school_back.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_sweat.png",
        "competitiveAffinity": true,
        "choices": [
            {
                "next": "wall_yuna_2",
                "stats": {
                    "Yuna": {
                        "affinity": 4
                    },
                    "Dain": {
                        "affinity": -6
                    }
                },
                "setFlags": [
                    "day4_held_route_yuna"
                ]
            },
            {
                "next": "wall_yuna_dain_tempt_accept",
                "stats": {
                    "Dain": {
                        "affinity": 8
                    },
                    "Yuna": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_took_dain_counteroffer",
                    "day4_counteroffer_penalty_deferred"
                ]
            },
            {
                "next": "wall_yuna_2",
                "stats": {
                    "Yuna": {
                        "affinity": -8
                    },
                    "Dain": {
                        "affinity": -8
                    }
                },
                "setFlags": [
                    "day4_held_route_yuna"
                ]
            },
            {
                "next": "wall_yuna_2",
                "stats": {
                    "Yuna": {
                        "affinity": -5
                    },
                    "Dain": {
                        "affinity": -10
                    }
                },
                "setFlags": [
                    "day4_held_route_yuna"
                ]
            }
        ]
    },
    "wall_yuna_dain_tempt_accept": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_flushed.png",
        "next": "day4_temptation_dain_freetalk"
    },
    "day4_temptation_seoyeon_freetalk": {
        "background": "assets/images/background/top_school.png",
        "name": "Seoyeon",
        "character": "assets/images/characters/seyoun_flushed.png",
        "type": "free_talk",
        "maxTurns": 5,
        "isRemote": false,
        "romanticInterlude": true,
        "affinityLocked": false,
        "locationKey": "top_school",
        "next": "day4_temptation_return_home"
    },
    "day4_temptation_yuna_freetalk": {
        "background": "assets/images/background/yuna_hideout.png",
        "name": "Yuna",
        "character": "assets/images/characters/yuna_flushed.png",
        "type": "free_talk",
        "maxTurns": 5,
        "isRemote": false,
        "romanticInterlude": true,
        "affinityLocked": false,
        "locationKey": "yuna_hideout",
        "next": "day4_temptation_return_home"
    },
    "day4_temptation_dain_freetalk": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "name": "Dain",
        "character": "assets/images/characters/dain_flushed.png",
        "type": "free_talk",
        "maxTurns": 5,
        "isRemote": false,
        "romanticInterlude": true,
        "affinityLocked": false,
        "locationKey": "gym",
        "next": "day4_temptation_return_home"
    },
    "day4_temptation_return_home": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_adult_night_regret_target_branch",
        "timeOfDay": "night"
    },
    "day4_night_regret": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_night_regret_msg_branch",
        "timeOfDay": "night"
    },
    "day4_temptation_night_regret": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_night_regret_msg_branch",
        "timeOfDay": "night"
    },
    "day4_student_return_home": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_hidden_msg_branch",
        "timeOfDay": "night"
    },
    "day4_night_regret_msg_branch": {
        "branches": [
            {
                "condition": "day4_distance_seoyeon",
                "next": "day4_night_regret_msg"
            },
            {
                "condition": "day4_distance_dain",
                "next": "day4_night_regret_msg"
            },
            {
                "condition": "day4_distance_yuna",
                "next": "day4_night_regret_msg"
            },
            {
                "condition": "route_seoyeon",
                "next": "day4_night_regret_msg_seo"
            },
            {
                "condition": "route_dain",
                "next": "day4_night_regret_msg_dain"
            },
            {
                "condition": "route_yuna",
                "next": "day4_night_regret_msg_yuna"
            },
            {
                "next": "day4_night_regret_msg"
            }
        ],
        "routeBeforeRender": true
    },
    "day4_night_regret_msg_seo": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "day4_night_regret_reply",
        "timeOfDay": "night"
    },
    "day4_night_regret_msg_dain": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "day4_night_regret_reply",
        "timeOfDay": "night"
    },
    "day4_night_regret_msg_yuna": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_date_sad.webp",
                "opacity": 0.35
            }
        },
        "next": "day4_night_regret_reply",
        "timeOfDay": "night"
    },
    "day4_night_regret_msg": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_night_regret_reply",
        "timeOfDay": "night"
    },
    "day4_night_regret_reply": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_hidden_msg_branch",
        "timeOfDay": "night"
    },
    "day4_night_reflect": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_hidden_msg_branch",
        "timeOfDay": "night"
    },
    "day4_hidden_msg_branch": {
        "branches": [
            {
                "condition": "homeroom_day4",
                "next": "night_homeroom_msg_1"
            },
            {
                "condition": "nurse_day4",
                "next": "night_nurse_msg_1"
            },
            {
                "next": "day4_night_sleep"
            }
        ],
        "routeBeforeRender": true
    },
    "night_homeroom_msg_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_soft_smile.png",
                "opacity": 0.35
            }
        },
        "next": "night_homeroom_msg_2",
        "timeOfDay": "night"
    },
    "night_homeroom_msg_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_homeroom_msg_3",
        "timeOfDay": "night"
    },
    "night_homeroom_msg_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/teacher_normal.png",
                "opacity": 0.35
            }
        },
        "next": "day4_hidden_msg_after_homeroom",
        "timeOfDay": "night"
    },
    "day4_hidden_msg_after_homeroom": {
        "branches": [
            {
                "condition": "nurse_day4",
                "next": "night_nurse_msg_1"
            },
            {
                "next": "day4_night_sleep"
            }
        ],
        "routeBeforeRender": true
    },
    "night_nurse_msg_1": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_nurse_msg_2",
        "timeOfDay": "night"
    },
    "night_nurse_msg_2": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_nurse_msg_3",
        "timeOfDay": "night"
    },
    "night_nurse_msg_3": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_normal.png",
                "opacity": 0.35
            }
        },
        "next": "night_nurse_msg_4",
        "timeOfDay": "night"
    },
    "night_nurse_msg_4": {
        "background": "assets/images/background/room_my.png",
        "characters": {
            "center": {
                "src": "assets/images/characters/nurse_normal.png",
                "opacity": 0.35
            }
        },
        "next": "day4_night_sleep",
        "timeOfDay": "night"
    },
    "day4_night_sleep": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_final",
        "timeOfDay": "night"
    },
    "day4_final": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "morning5_start",
        "routeBeforeRender": true
    },
    "forced_violation_day4_after_seoyeon": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day4_seoyeon_apologize"
            },
            {
                "next": "forced_violation_day4_seoyeon_excuse"
            }
        ],
        "character": "assets/images/characters/seyoun_date_cold.webp"
    },
    "forced_violation_day4_seoyeon_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/seyoun_date_cold.webp"
    },
    "forced_violation_day4_seoyeon_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/seyoun_date_cold.webp"
    },
    "forced_violation_day4_after_yuna": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day4_yuna_apologize"
            },
            {
                "next": "forced_violation_day4_yuna_excuse"
            }
        ],
        "character": "assets/images/characters/yuna_date_cold.webp"
    },
    "forced_violation_day4_yuna_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/yuna_date_cold.webp"
    },
    "forced_violation_day4_yuna_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/yuna_date_angry.webp"
    },
    "forced_violation_day4_after_dain": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day4_dain_apologize"
            },
            {
                "next": "forced_violation_day4_dain_excuse"
            }
        ],
        "character": "assets/images/characters/dain_betrayed.png"
    },
    "forced_violation_day4_dain_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/dain_betrayed.png"
    },
    "forced_violation_day4_dain_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/dain_angry.png"
    },
    "forced_violation_day4_after_teacher": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day4_teacher_apologize"
            },
            {
                "next": "forced_violation_day4_teacher_excuse"
            }
        ],
        "character": "assets/images/characters/teacher_firm.png"
    },
    "forced_violation_day4_teacher_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/teacher_firm.png"
    },
    "forced_violation_day4_teacher_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/teacher_angry.png"
    },
    "forced_violation_day4_after_nurse": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day4_nurse_apologize"
            },
            {
                "next": "forced_violation_day4_nurse_excuse"
            }
        ],
        "character": "assets/images/characters/nurse_firm.png"
    },
    "forced_violation_day4_nurse_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/nurse_firm.png"
    },
    "forced_violation_day4_nurse_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/nurse_angry.png"
    },
    "forced_violation_day4_resume": {
        "routeBeforeRender": true,
        "forcedSexualViolationResume": true
    },
    "wall_seo_skip": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_night_reflect",
        "timeOfDay": "night"
    },
    "wall_dain_skip": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_night_reflect",
        "timeOfDay": "night"
    },
    "wall_yuna_skip": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day4_night_reflect",
        "timeOfDay": "night"
    }
};
    scenes.day4_student_checkin_return_home.branches = scenes.day4_student_night_branch.branches;
    Object.assign(scenes, {
    "forced_violation_day4_after_haeun": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day4_haeun_apologize"
            },
            {
                "next": "forced_violation_day4_haeun_excuse"
            }
        ],
        "character": "assets/images/characters/haeun_cold.png"
    },
    "forced_violation_day4_haeun_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/haeun_firm.png"
    },
    "forced_violation_day4_haeun_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day4_resume",
        "character": "assets/images/characters/haeun_angry.png"
    }
});
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day4_4_night",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[4], scenes);
})();
