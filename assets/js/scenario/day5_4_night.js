/**
 * ============================================================================
 * CUPID - day5_4_night
 * ============================================================================
 */

if (typeof SCENARIO === 'undefined') var SCENARIO = {};
if (!SCENARIO[5]) SCENARIO[5] = {};

(() => {
    const scenes = {
    "ending_start": {
        "branches": [
            {
                "condition": "day4_counteroffer_penalty_deferred",
                "next": "ending_counteroffer_bitter"
            },
            {
                "condition": "day3_caught_multiple_dates",
                "next": "day5_ending_mayhem"
            },
            {
                "condition": "ending_harem",
                "next": "day5_ending_harem"
            },
            {
                "condition": "day5_last_chance_path",
                "next": "ending_last_chance_resolve"
            },
            {
                "condition": "hidden_route_chosen_teacher",
                "next": "hidden_perfect_homeroom_check"
            },
            {
                "condition": "hidden_route_chosen_nurse",
                "next": "hidden_perfect_nurse_check"
            },
            {
                "condition": "day4_confession_accepted",
                "next": "ending_affinity_check"
            },
            {
                "condition": "day5_confessed",
                "next": "ending_confessed_aff_check"
            },
            {
                "condition": "day4_waited",
                "next": "day5_ending_friend"
            },
            {
                "condition": "both_hidden_day5",
                "next": "hidden_dual_route_1"
            },
            {
                "condition": "homeroom_day5",
                "next": "hidden_perfect_homeroom_check"
            },
            {
                "condition": "nurse_day5",
                "next": "hidden_perfect_nurse_check"
            },
            {
                "next": "day5_ending_alone"
            }
        ],
        "routeBeforeRender": true
    },
    "ending_counteroffer_bitter": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "setFlags": [
            "ending_bittersweet"
        ],
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day5_counteroffer_choice_lead",
                "next": "ending_counteroffer_choice_lead"
            },
            {
                "condition": "day5_counteroffer_choice_tempter",
                "next": "ending_counteroffer_choice_tempter"
            },
            {
                "condition": "day5_counteroffer_choice_neither",
                "next": "ending_counteroffer_choice_neither"
            },
            {
                "next": "ending_counteroffer_bitter_route"
            }
        ]
    },
    "ending_counteroffer_choice_lead": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "next": "ending_counteroffer_bitter_route",
        "timeOfDay": "sunset"
    },
    "ending_counteroffer_choice_tempter": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "next": "ending_counteroffer_bitter_route",
        "timeOfDay": "sunset"
    },
    "ending_counteroffer_choice_neither": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "next": "ending_counteroffer_bitter_route",
        "timeOfDay": "sunset"
    },
    "ending_counteroffer_bitter_route": {
        "background": "assets/images/background/park.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "day4_counteroffer_target_teacher",
                "next": "co_bitter_teacher_1"
            },
            {
                "condition": "day4_counteroffer_target_nurse",
                "next": "co_bitter_nurse_1"
            },
            {
                "condition": "route_seoyeon",
                "next": "co_bitter_seo_1"
            },
            {
                "condition": "route_yuna",
                "next": "co_bitter_yuna_1"
            },
            {
                "condition": "route_dain",
                "next": "co_bitter_dain_1"
            },
            {
                "next": "co_bitter_seo_1"
            }
        ]
    },
    "co_bitter_seo_1": {
        "background": "assets/images/background/cafe.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "co_bitter_seo_2",
        "timeOfDay": "day"
    },
    "co_bitter_seo_2": {
        "background": "assets/images/background/cafe.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "co_bitter_seo_3",
        "timeOfDay": "day"
    },
    "co_bitter_seo_3": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_epilogue_1"
    },
    "co_bitter_yuna_1": {
        "background": "assets/images/background/bookstore.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "co_bitter_yuna_2",
        "timeOfDay": "day"
    },
    "co_bitter_yuna_2": {
        "background": "assets/images/background/bookstore.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "co_bitter_yuna_3",
        "timeOfDay": "day"
    },
    "co_bitter_yuna_3": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_epilogue_1"
    },
    "co_bitter_dain_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/dain_sad.png",
        "next": "co_bitter_dain_2",
        "timeOfDay": "day"
    },
    "co_bitter_dain_2": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/dain_sad.png",
        "next": "co_bitter_dain_3",
        "timeOfDay": "day"
    },
    "co_bitter_dain_3": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_epilogue_1"
    },
    "co_bitter_teacher_1": {
        "background": "assets/images/background/school_hallway.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "co_bitter_teacher_2",
        "timeOfDay": "day"
    },
    "co_bitter_teacher_2": {
        "background": "assets/images/background/school_hallway.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "co_bitter_teacher_3",
        "timeOfDay": "day"
    },
    "co_bitter_teacher_3": {
        "background": "assets/images/background/ending_bittersweet_teacher.png",
        "character": null,
        "next": "hidden_bitter_homeroom_ending_title",
        "timeOfDay": "day"
    },
    "co_bitter_nurse_1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "co_bitter_nurse_2",
        "timeOfDay": "day"
    },
    "co_bitter_nurse_2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_worried.png",
        "next": "co_bitter_nurse_3",
        "timeOfDay": "day"
    },
    "co_bitter_nurse_3": {
        "background": "assets/images/background/ending_bittersweet_nurse.png",
        "character": null,
        "next": "hidden_bitter_nurse_ending_title",
        "timeOfDay": "day"
    },
    "ending_last_chance_resolve": {
        "branches": [
            {
                "condition": "day5_confessed",
                "next": "ending_confessed_aff_check"
            },
            {
                "condition": "route_seoyeon",
                "next": "ending_last_chance_friend_seo"
            },
            {
                "condition": "route_yuna",
                "next": "ending_last_chance_friend_yuna"
            },
            {
                "condition": "route_dain",
                "next": "ending_last_chance_friend_dain"
            },
            {
                "next": "day5_ending_alone"
            }
        ],
        "routeBeforeRender": true
    },
    "ending_last_chance_friend_seo": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "day5_ending_friend"
            }
        ],
        "next": "day5_ending_alone",
        "routeBeforeRender": true
    },
    "ending_last_chance_friend_yuna": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "day5_ending_friend"
            }
        ],
        "next": "day5_ending_alone",
        "routeBeforeRender": true
    },
    "ending_last_chance_friend_dain": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 0,
                "next": "day5_ending_friend"
            }
        ],
        "next": "day5_ending_alone",
        "routeBeforeRender": true
    },
    "ending_confessed_aff_check": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "ending_confessed_aff_seo"
            },
            {
                "condition": "route_yuna",
                "next": "ending_confessed_aff_yuna"
            },
            {
                "condition": "route_dain",
                "next": "ending_confessed_aff_dain"
            },
            {
                "next": "day5_ending_friend"
            }
        ],
        "routeBeforeRender": true
    },
    "ending_confessed_aff_seo": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "day5_ending_good"
            }
        ],
        "next": "day5_ending_confess_fail",
        "routeBeforeRender": true
    },
    "ending_confessed_aff_yuna": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "day5_ending_good"
            }
        ],
        "next": "day5_ending_confess_fail",
        "routeBeforeRender": true
    },
    "ending_confessed_aff_dain": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 50,
                "next": "day5_ending_good"
            }
        ],
        "next": "day5_ending_confess_fail",
        "routeBeforeRender": true
    },
    "day5_ending_confess_fail": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "confess_fail_cg_seo"
            },
            {
                "condition": "route_yuna",
                "next": "confess_fail_cg_yuna"
            },
            {
                "condition": "route_dain",
                "next": "confess_fail_cg_dain"
            },
            {
                "next": "confess_fail_cg_seo"
            }
        ],
        "timeOfDay": "sunset"
    },
    "confess_fail_cg_seo": {
        "background": "assets/images/background/ending_confess_fail_seoyeon.png",
        "character": null,
        "next": "confess_fail_1"
    },
    "confess_fail_cg_yuna": {
        "background": "assets/images/background/ending_confess_fail_yuna.png",
        "character": null,
        "next": "confess_fail_1"
    },
    "confess_fail_cg_dain": {
        "background": "assets/images/background/ending_confess_fail_dain.png",
        "character": null,
        "next": "confess_fail_1"
    },
    "confess_fail_1": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "confess_fail_2"
    },
    "confess_fail_2": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "confess_fail_3",
        "timeOfDay": "night"
    },
    "confess_fail_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "confess_fail_4",
        "timeOfDay": "night"
    },
    "confess_fail_4": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "confess_fail_5",
        "timeOfDay": "night"
    },
    "confess_fail_5": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day5_credits",
        "timeOfDay": "night"
    },
    "day5_ending_friend": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "next": "friend_1",
        "timeOfDay": "sunset"
    },
    "friend_1": {
        "next": "friend_2",
        "routeBeforeRender": true
    },
    "friend_2": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "friend_3",
        "timeOfDay": "sunset"
    },
    "friend_3": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "friend_route_check",
        "timeOfDay": "sunset"
    },
    "friend_route_check": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "friend_4_seo"
            },
            {
                "condition": "route_yuna",
                "next": "friend_4_yuna"
            },
            {
                "condition": "route_dain",
                "next": "friend_4_dain"
            },
            {
                "next": "friend_4"
            }
        ],
        "routeBeforeRender": true
    },
    "friend_4": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "friend_5",
        "timeOfDay": "sunset"
    },
    "friend_4_seo": {
        "background": "assets/images/background/park.png",
        "next": "friend_5",
        "timeOfDay": "sunset",
        "characters": {
            "center": {
                "src": "assets/images/characters/seyoun_soft_smile.png",
                "opacity": 0.35
            }
        },
        "character": null
    },
    "friend_4_yuna": {
        "background": "assets/images/background/park.png",
        "next": "friend_5",
        "timeOfDay": "sunset",
        "characters": {
            "center": {
                "src": "assets/images/characters/yuna_soft_smile.png",
                "opacity": 0.35
            }
        },
        "character": null
    },
    "friend_4_dain": {
        "background": "assets/images/background/park.png",
        "next": "friend_5",
        "timeOfDay": "sunset",
        "characters": {
            "center": {
                "src": "assets/images/characters/dain_smile.png",
                "opacity": 0.35
            }
        },
        "character": null
    },
    "friend_5": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "friend_7",
        "timeOfDay": "sunset"
    },
    "friend_7": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "friend_8",
        "timeOfDay": "night"
    },
    "friend_8": {
        "next": "friend_9",
        "routeBeforeRender": true
    },
    "friend_9": {
        "background": "assets/images/background/ending_friend.png",
        "character": null,
        "next": "friend_10",
        "timeOfDay": "sunset"
    },
    "friend_10": {
        "background": "assets/images/background/ending_friend.png",
        "character": null,
        "next": "friend_12",
        "timeOfDay": "sunset"
    },
    "friend_12": {
        "background": "assets/images/background/ending_friend.png",
        "character": null,
        "next": "day5_credits",
        "timeOfDay": "sunset"
    },
    "day5_ending_mayhem": {
        "background": "assets/images/background/ending_mayhem.png",
        "character": null,
        "bgm": "night1.mp3",
        "next": "mayhem_1"
    },
    "mayhem_1": {
        "background": "assets/images/background/ending_mayhem.png",
        "character": null,
        "next": "mayhem_2"
    },
    "mayhem_2": {
        "background": "assets/images/background/ending_mayhem.png",
        "character": null,
        "next": "mayhem_3"
    },
    "mayhem_3": {
        "background": "assets/images/background/ending_mayhem.png",
        "character": null,
        "next": "mayhem_4"
    },
    "mayhem_4": {
        "next": "mayhem_5",
        "routeBeforeRender": true
    },
    "mayhem_5": {
        "background": "assets/images/background/ending_mayhem.png",
        "character": null,
        "next": "mayhem_6"
    },
    "mayhem_6": {
        "next": "mayhem_7",
        "routeBeforeRender": true
    },
    "mayhem_7": {
        "background": "assets/images/background/ending_mayhem.png",
        "character": null,
        "next": "mayhem_8"
    },
    "mayhem_8": {
        "background": "assets/images/background/ending_mayhem.png",
        "character": null,
        "next": "day5_credits"
    },
    "day5_ending_harem": {
        "background": "assets/images/background/ending_harem.png",
        "character": null,
        "bgm": "night1.mp3",
        "next": "harem_1"
    },
    "harem_1": {
        "background": "assets/images/background/ending_harem.png",
        "character": null,
        "next": "harem_1_b"
    },
    "harem_1_b": {
        "background": "assets/images/background/ending_harem.png",
        "character": null,
        "next": "harem_2"
    },
    "harem_2": {
        "background": "assets/images/background/ending_harem.png",
        "character": null,
        "next": "harem_3"
    },
    "harem_3": {
        "background": "assets/images/background/ending_harem.png",
        "character": null,
        "next": "harem_4"
    },
    "harem_4": {
        "background": "assets/images/background/ending_harem.png",
        "character": null,
        "next": "harem_5"
    },
    "harem_5": {
        "background": "assets/images/background/ending_harem.png",
        "character": null,
        "next": "harem_6"
    },
    "harem_6": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "harem_7",
        "timeOfDay": "sunset"
    },
    "harem_7": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "harem_8",
        "timeOfDay": "night"
    },
    "harem_8": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "day5_credits",
        "timeOfDay": "night"
    },
    "hidden_dual_route_1": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "hidden_dual_route_choice",
        "timeOfDay": "sunset"
    },
    "hidden_dual_route_choice": {
        "background": "assets/images/background/park.png",
        "character": null,
        "choices": [
            {
                "next": "hidden_perfect_homeroom_check"
            },
            {
                "next": "hidden_perfect_nurse_check"
            }
        ],
        "timeOfDay": "sunset"
    },
    "hidden_perfect_homeroom_check": {
        "affinityChar": "Teacher",
        "affinityBranches": [
            {
                "minAffinity": 100,
                "next": "hidden_perfect_homeroom_1"
            },
            {
                "minAffinity": 60,
                "next": "hidden_true_homeroom_1"
            },
            {
                "minAffinity": 40,
                "next": "hidden_good_homeroom_1"
            },
            {
                "minAffinity": -100,
                "next": "hidden_bitter_homeroom_1"
            }
        ],
        "next": "hidden_bitter_homeroom_1",
        "routeBeforeRender": true
    },
    "hidden_perfect_homeroom_1": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_perfect"
        ],
        "next": "hidden_perfect_homeroom_1b",
        "timeOfDay": "day"
    },
    "hidden_perfect_homeroom_1b": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_perfect_homeroom_2",
        "timeOfDay": "day"
    },
    "hidden_perfect_homeroom_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_perfect_homeroom_2b",
        "timeOfDay": "day"
    },
    "hidden_perfect_homeroom_2b": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_perfect_homeroom_2c",
        "timeOfDay": "day"
    },
    "hidden_perfect_homeroom_2c": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_perfect_homeroom_3",
        "timeOfDay": "day"
    },
    "hidden_perfect_homeroom_3": {
        "background": "assets/images/background/street.png",
        "character": null,
        "next": "hidden_perfect_homeroom_3b",
        "timeOfDay": "sunset"
    },
    "hidden_perfect_homeroom_3b": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_perfect_homeroom_3c",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_perfect_homeroom_3c": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_laugh.png",
        "next": "hidden_perfect_homeroom_3e",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_perfect_homeroom_3e": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_proud.png",
        "next": "hidden_perfect_homeroom_3f",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_perfect_homeroom_3f": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_perfect_homeroom_3g",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_perfect_homeroom_3g": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_perfect_homeroom_4b",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_perfect_homeroom_4b": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_perfect_homeroom_4c",
        "timeOfDay": "day"
    },
    "hidden_perfect_homeroom_4c": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "hidden_perfect_homeroom_4d",
        "timeOfDay": "night"
    },
    "hidden_perfect_homeroom_4d": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_perfect_homeroom_4e",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_perfect_homeroom_4e": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_perfect_homeroom_4f",
        "timeOfDay": "day",
        "backgroundVariant": "warm"
    },
    "hidden_perfect_homeroom_4f": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "next": "hidden_perfect_homeroom_4g"
    },
    "hidden_perfect_homeroom_4g": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "setFlags": [
            "isDating_Teacher"
        ],
        "next": "hidden_perfect_homeroom_5"
    },
    "hidden_perfect_homeroom_5": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "next": "hidden_perfect_homeroom_ending_title"
    },
    "hidden_perfect_homeroom_ending_title": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "next": "hidden_perfect_homeroom_ep1"
    },
    "hidden_perfect_homeroom_ep1": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "next": "hidden_perfect_homeroom_ep2"
    },
    "hidden_perfect_homeroom_ep2": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "next": "hidden_perfect_homeroom_ep3"
    },
    "hidden_perfect_homeroom_ep3": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "next": "date_choice_perfect_teacher"
    },
    "hidden_perfect_homeroom_ep4": {
        "background": "assets/images/background/ending_perfect_teacher.png",
        "character": null,
        "next": "day5_teacher_ending_freetalk_intro"
    },
    "hidden_true_homeroom_1": {
        "background": "assets/images/background/bookstore.png",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_true_love"
        ],
        "next": "hidden_true_homeroom_2",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_2": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_surprised.png",
        "next": "hidden_true_homeroom_2_b",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_2_b": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_touched.png",
        "next": "hidden_true_homeroom_3",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_3": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_true_homeroom_3_b",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_3_b": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_true_homeroom_3_c",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_3_c": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_true_homeroom_4",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_true_homeroom_4_b",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4_b": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_true_homeroom_4_c",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4_c": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_true_homeroom_4_d",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4_d": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_touched.png",
        "next": "hidden_true_homeroom_4_e",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4_e": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_true_homeroom_4_f",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4_f": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_smirk.png",
        "next": "hidden_true_homeroom_4_g",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4_g": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_true_homeroom_4_h",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_4_h": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_true_homeroom_5",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_5": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_true_homeroom_5_b",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_5_b": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_worried.png",
        "next": "hidden_true_homeroom_5_c",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_5_c": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_true_homeroom_6",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_6": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_true_homeroom_6_b",
        "timeOfDay": "sunset",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_6_b": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_true_homeroom_7",
        "timeOfDay": "night"
    },
    "hidden_true_homeroom_7": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_true_homeroom_7_b",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_7_b": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_true_homeroom_7_c",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_7_c": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_true_homeroom_7_d",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_7_d": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "hidden_true_homeroom_8",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_homeroom_8": {
        "background": "assets/images/background/ending_true_teacher.png",
        "character": null,
        "next": "date_choice_true_teacher"
    },
    "hidden_true_homeroom_ending_title": {
        "background": "assets/images/background/ending_true_teacher.png",
        "character": null,
        "next": "day5_teacher_ending_freetalk_intro"
    },
    "hidden_good_homeroom_1": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "bgm": "night2.mp3",
        "next": "hidden_good_homeroom_2",
        "timeOfDay": "day"
    },
    "hidden_good_homeroom_2": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_normal.png",
        "next": "hidden_good_homeroom_3",
        "timeOfDay": "day"
    },
    "hidden_good_homeroom_3": {
        "background": "assets/images/background/school_hallway.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_good_homeroom_4",
        "timeOfDay": "day"
    },
    "hidden_good_homeroom_4": {
        "background": "assets/images/background/ending_good_teacher.png",
        "character": null,
        "next": "hidden_good_homeroom_ending_title",
        "timeOfDay": "day"
    },
    "hidden_good_homeroom_ending_title": {
        "background": "assets/images/background/ending_good_teacher.png",
        "character": null,
        "next": "day5_teacher_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "hidden_bitter_homeroom_1": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_worried.png",
        "bgm": "night2.mp3",
        "setFlags": [
            "ending_bittersweet"
        ],
        "next": "hidden_bitter_homeroom_2",
        "timeOfDay": "day"
    },
    "hidden_bitter_homeroom_2": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_bitter_homeroom_3",
        "timeOfDay": "day"
    },
    "hidden_bitter_homeroom_3": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_bitter_homeroom_4",
        "timeOfDay": "day"
    },
    "hidden_bitter_homeroom_4": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_firm.png",
        "next": "hidden_bitter_homeroom_5",
        "timeOfDay": "day"
    },
    "hidden_bitter_homeroom_5": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_sad.png",
        "next": "hidden_bitter_homeroom_6",
        "timeOfDay": "day"
    },
    "hidden_bitter_homeroom_6": {
        "background": "assets/images/background/ending_bittersweet_teacher.png",
        "character": null,
        "next": "hidden_bitter_homeroom_ending_title",
        "timeOfDay": "day"
    },
    "hidden_bitter_homeroom_ending_title": {
        "background": "assets/images/background/ending_bittersweet_teacher.png",
        "character": null,
        "next": "day5_teacher_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_check": {
        "affinityChar": "Nurse",
        "affinityBranches": [
            {
                "minAffinity": 100,
                "next": "hidden_perfect_nurse_1"
            },
            {
                "minAffinity": 60,
                "next": "hidden_true_nurse_1"
            },
            {
                "minAffinity": 40,
                "next": "hidden_good_nurse_1"
            },
            {
                "minAffinity": -100,
                "next": "hidden_bitter_nurse_1"
            }
        ],
        "next": "hidden_bitter_nurse_1",
        "routeBeforeRender": true
    },
    "hidden_perfect_nurse_1": {
        "background": "assets/images/background/street.png",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_perfect"
        ],
        "next": "hidden_perfect_nurse_2",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_2": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/nurse_home_surprised.webp",
        "next": "hidden_perfect_nurse_3",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_3": {
        "background": "assets/images/background/cafe.png",
        "character": null,
        "next": "hidden_perfect_nurse_3b",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_3b": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_perfect_nurse_4",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_4": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_worried.webp",
        "next": "hidden_perfect_nurse_4b",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_4b": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_perfect_nurse_5",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_5": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_perfect_nurse_5b",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_5b": {
        "background": "assets/images/background/cafe.png",
        "character": null,
        "setFlags": [
            "isDating_Nurse"
        ],
        "next": "hidden_perfect_nurse_ep1",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_ep1": {
        "background": "assets/images/background/ending_perfect_nurse.png",
        "character": null,
        "next": "nurse_perfect_pills_0"
    },
    "hidden_perfect_nurse_ending_title": {
        "background": "assets/images/background/ending_perfect_nurse.png",
        "character": null,
        "next": "hidden_perfect_nurse_ep2"
    },
    "hidden_perfect_nurse_ep2": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": null,
        "next": "hidden_perfect_nurse_ep3",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_ep3": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": null,
        "next": "date_choice_perfect_nurse",
        "timeOfDay": "day"
    },
    "hidden_perfect_nurse_ep4": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": null,
        "next": "day5_nurse_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_0": {
        "background": "assets/images/background/ending_perfect_nurse.png",
        "character": null,
        "next": "nurse_perfect_pills_1",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_1": {
        "background": "assets/images/background/nurse_bedroom_pills.jpg",
        "character": null,
        "next": "nurse_perfect_pills_ask",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_ask": {
        "background": "assets/images/background/nurse_bedroom_pills.jpg",
        "character": null,
        "next": "nurse_perfect_pills_2",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_2": {
        "background": "assets/images/background/nurse_bedroom_pills.jpg",
        "character": null,
        "choices": [
            {
                "next": "nurse_perfect_pills_pink"
            },
            {
                "next": "nurse_perfect_pills_black_1",
                "redirectNevergrad": true,
                "immediateCross": true
            }
        ],
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_pink": {
        "background": "assets/images/background/nurse_bedroom_pills.jpg",
        "character": null,
        "next": "nurse_perfect_pills_pink_2",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_pink_2": {
        "background": "assets/images/background/ending_perfect_nurse.png",
        "character": null,
        "next": "nurse_perfect_pills_pink_3",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_pink_3": {
        "background": "assets/images/background/ending_perfect_nurse.png",
        "character": null,
        "next": "hidden_perfect_nurse_ending_title",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_black_1": {
        "background": "assets/images/background/nurse_bedroom_pills.jpg",
        "character": null,
        "next": "nurse_perfect_pills_black_ask",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_black_ask": {
        "background": "assets/images/background/nurse_bedroom_pills.jpg",
        "character": null,
        "next": "nurse_perfect_pills_black_2",
        "timeOfDay": "day"
    },
    "nurse_perfect_pills_black_2": {
        "background": "assets/images/background/nurse_bedroom_pills.jpg",
        "character": null,
        "bgm": null,
        "labGlitch": "lab-flicker",
        "next": "nurse_perfect_pills_black_3",
        "timeOfDay": "night"
    },
    "nurse_perfect_pills_black_3": {
        "background": "assets/images/background/riin_lab_pills.jpg",
        "character": null,
        "labGlitch": "lab-dark",
        "next": "nurse_perfect_pills_black_4",
        "timeOfDay": "night"
    },
    "nurse_perfect_pills_black_4": {
        "background": "assets/images/background/riin_lab_pills.jpg",
        "character": null,
        "labGlitch": "lab-dark",
        "redirectNevergrad": true,
        "timeOfDay": "night"
    },
    "hidden_true_nurse_1": {
        "background": "assets/images/background/street.png",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_true_love"
        ],
        "next": "hidden_true_nurse_2",
        "timeOfDay": "sunset"
    },
    "hidden_true_nurse_2": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_normal.webp",
        "next": "hidden_true_nurse_2_b",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_2_b": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_normal.webp",
        "next": "hidden_true_nurse_2_c",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_2_c": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "next": "hidden_true_nurse_2_d",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_2_d": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_normal.webp",
        "next": "hidden_true_nurse_3",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_3": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_true_nurse_3_b",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_3_b": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_normal.webp",
        "next": "hidden_true_nurse_4",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_4": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_true_nurse_5",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_5": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_firm.webp",
        "next": "hidden_true_nurse_5_b",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_5_b": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_normal.webp",
        "next": "hidden_true_nurse_5_c",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_5_c": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_shy.webp",
        "next": "hidden_true_nurse_5_d",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_5_d": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_shy.webp",
        "next": "hidden_true_nurse_5_e",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_5_e": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_normal.webp",
        "next": "hidden_true_nurse_5_f",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_5_f": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_shy.webp",
        "next": "hidden_true_nurse_6",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_6": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/nurse_home_worried.webp",
        "next": "hidden_true_nurse_7",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_7": {
        "background": "assets/images/background/street.png",
        "character": null,
        "next": "hidden_true_nurse_7_b",
        "timeOfDay": "night"
    },
    "hidden_true_nurse_7_b": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_true_nurse_7_c",
        "timeOfDay": "night"
    },
    "hidden_true_nurse_7_c": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/nurse_home_normal.webp",
        "next": "hidden_true_nurse_7_d",
        "timeOfDay": "night"
    },
    "hidden_true_nurse_7_d": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/nurse_home_shy.webp",
        "next": "hidden_true_nurse_8",
        "timeOfDay": "night"
    },
    "hidden_true_nurse_8": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "next": "hidden_true_nurse_8_b",
        "timeOfDay": "night"
    },
    "hidden_true_nurse_8_b": {
        "background": "assets/images/background/nurse_house.png",
        "character": null,
        "next": "hidden_true_nurse_8_c",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_8_c": {
        "background": "assets/images/background/nurse_house.png",
        "character": null,
        "next": "hidden_true_nurse_8_d",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_8_d": {
        "background": "assets/images/background/nurse_house.png",
        "character": null,
        "next": "hidden_true_nurse_8_e",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_8_e": {
        "background": "assets/images/background/nurse_house.png",
        "character": "assets/images/characters/nurse_home_sad.webp",
        "next": "hidden_true_nurse_8_f",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_8_f": {
        "background": "assets/images/background/nurse_house.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_true_nurse_8_g",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_8_g": {
        "background": "assets/images/background/nurse_house.png",
        "character": "assets/images/characters/nurse_home_firm.webp",
        "next": "hidden_true_nurse_8_h",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "hidden_true_nurse_8_h": {
        "background": "assets/images/background/ending_true_nurse.png",
        "character": null,
        "next": "date_choice_true_nurse"
    },
    "hidden_true_nurse_ending_title": {
        "background": "assets/images/background/ending_true_nurse.png",
        "character": null,
        "next": "day5_nurse_ending_freetalk_intro"
    },
    "hidden_good_nurse_1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_surprised.png",
        "bgm": "night2.mp3",
        "next": "hidden_good_nurse_2",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "hidden_good_nurse_2_b",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_2_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_good_nurse_2_c",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_2_c": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "next": "hidden_good_nurse_2_d",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_2_d": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_good_nurse_3",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_3": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_good_nurse_3_b",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_3_b": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_smile.png",
        "next": "hidden_good_nurse_4",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_4": {
        "background": "assets/images/background/ending_good_nurse.png",
        "character": null,
        "next": "hidden_good_nurse_ending_title",
        "timeOfDay": "day"
    },
    "hidden_good_nurse_ending_title": {
        "background": "assets/images/background/ending_good_nurse.png",
        "character": null,
        "next": "day5_nurse_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_1": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "bgm": "night2.mp3",
        "setFlags": [
            "ending_bittersweet"
        ],
        "next": "hidden_bitter_nurse_2",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_2": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_sad.png",
        "next": "hidden_bitter_nurse_3",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_3": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_normal.png",
        "next": "hidden_bitter_nurse_4",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_4": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_firm.png",
        "next": "hidden_bitter_nurse_5",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_5": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_sad.png",
        "next": "hidden_bitter_nurse_6",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_6": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_dry_smile.png",
        "next": "hidden_bitter_nurse_7",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_7": {
        "background": "assets/images/background/ending_bittersweet_nurse.png",
        "character": null,
        "next": "hidden_bitter_nurse_ending_title",
        "timeOfDay": "day"
    },
    "hidden_bitter_nurse_ending_title": {
        "background": "assets/images/background/ending_bittersweet_nurse.png",
        "character": null,
        "next": "day5_nurse_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "ending_affinity_check": {
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "ending_aff_check_seo"
            },
            {
                "condition": "route_yuna",
                "next": "ending_aff_check_yuna"
            },
            {
                "condition": "route_dain",
                "next": "ending_aff_check_dain"
            },
            {
                "next": "day5_ending_alone"
            }
        ],
        "routeBeforeRender": true
    },
    "ending_aff_check_seo": {
        "affinityChar": "Seoyeon",
        "affinityBranches": [
            {
                "minAffinity": 100,
                "next": "perfect_seo_1"
            },
            {
                "minAffinity": 60,
                "next": "true_seo_1"
            },
            {
                "minAffinity": 40,
                "next": "day5_ending_good"
            },
            {
                "minAffinity": -100,
                "next": "bitter_seo_1"
            }
        ],
        "next": "bitter_seo_1",
        "routeBeforeRender": true
    },
    "perfect_seo_1": {
        "background": "assets/images/background/top_school.png",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_perfect"
        ],
        "next": "perfect_seo_1_b",
        "timeOfDay": "sunset"
    },
    "perfect_seo_1_b": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_cry.png",
        "next": "perfect_seo_2",
        "timeOfDay": "sunset"
    },
    "perfect_seo_2": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_cry.png",
        "next": "perfect_seo_3",
        "timeOfDay": "sunset"
    },
    "perfect_seo_3": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_cry.png",
        "next": "perfect_seo_4",
        "timeOfDay": "sunset"
    },
    "perfect_seo_4": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "perfect_seo_5",
        "timeOfDay": "sunset"
    },
    "perfect_seo_5": {
        "background": "assets/images/background/ending_perfect_seoyeon.png",
        "character": null,
        "next": "perfect_seo_5_b",
        "timeOfDay": "sunset"
    },
    "perfect_seo_5_b": {
        "background": "assets/images/background/ending_perfect_seoyeon.png",
        "character": null,
        "next": "perfect_epilogue_1_seo",
        "timeOfDay": "sunset"
    },
    "perfect_epilogue_1_seo": {
        "background": "assets/images/background/ending_perfect_seoyeon.png",
        "character": null,
        "next": "perfect_epilogue_bridge_seo"
    },
    "perfect_epilogue_bridge_seo": {
        "background": "assets/images/background/ending_perfect_seoyeon.png",
        "character": null,
        "next": "perfect_epilogue_2_seo"
    },
    "perfect_epilogue_2_seo": {
        "background": "assets/images/background/ending_epilogue_seoyeon.webp",
        "character": null,
        "next": "perfect_epilogue_3_seo",
        "timeOfDay": "day"
    },
    "perfect_epilogue_3_seo": {
        "background": "assets/images/background/ending_epilogue_seoyeon.webp",
        "character": null,
        "next": "perfect_seo_coda_1",
        "timeOfDay": "day"
    },
    "perfect_seo_coda_1": {
        "background": "assets/images/background/ending_epilogue_seoyeon.webp",
        "character": null,
        "next": "perfect_seo_coda_2",
        "timeOfDay": "day"
    },
    "perfect_seo_coda_2": {
        "background": "assets/images/background/ending_epilogue_seoyeon.webp",
        "character": null,
        "next": "perfect_seo_coda_3",
        "timeOfDay": "day"
    },
    "perfect_seo_coda_3": {
        "background": "assets/images/background/ending_epilogue_seoyeon.webp",
        "character": null,
        "next": "date_choice_perfect_seo",
        "timeOfDay": "day"
    },
    "perfect_epilogue_4_seo": {
        "background": "assets/images/background/ending_epilogue_seoyeon.webp",
        "character": null,
        "next": "day5_seo_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "bitter_seo_1": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "setFlags": [
            "ending_bittersweet"
        ],
        "next": "bitter_seo_2",
        "timeOfDay": "day"
    },
    "bitter_seo_2": {
        "background": "assets/images/background/cafe.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "bitter_seo_2_b",
        "timeOfDay": "day"
    },
    "bitter_seo_2_b": {
        "background": "assets/images/background/cafe.png",
        "backgroundVariant": "rain",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "bitter_seo_3",
        "timeOfDay": "day"
    },
    "bitter_seo_3": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_epilogue_1"
    },
    "true_seo_1": {
        "background": "assets/images/background/seyoun_room.png",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_true_love"
        ],
        "next": "true_seo_2",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_2": {
        "background": "assets/images/background/seyoun_room.png",
        "character": null,
        "next": "true_seo_3",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_3": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "true_seo_4",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_4": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_normal.png",
        "next": "true_seo_5",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_5": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "next": "true_seo_6",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_6": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "true_seo_6b",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_6b": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_very_shy.png",
        "next": "true_seo_7",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_7": {
        "next": "true_seo_7_b",
        "routeBeforeRender": true
    },
    "true_seo_7_b": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "true_seo_7b",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_7b": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "true_seo_8",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_8": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "true_seo_bridge",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "true_seo_bridge": {
        "background": "assets/images/background/ending_true_seoyeon.png",
        "character": null,
        "next": "true_epilogue_1_seo"
    },
    "true_epilogue_1_seo": {
        "background": "assets/images/background/ending_true_seoyeon.png",
        "character": null,
        "next": "date_choice_true_seo"
    },
    "ending_aff_check_yuna": {
        "affinityChar": "Yuna",
        "affinityBranches": [
            {
                "minAffinity": 100,
                "next": "perfect_yuna_1"
            },
            {
                "minAffinity": 60,
                "next": "true_yuna_1"
            },
            {
                "minAffinity": 40,
                "next": "day5_ending_good"
            },
            {
                "minAffinity": -100,
                "next": "bitter_yuna_1"
            }
        ],
        "next": "bitter_yuna_1",
        "routeBeforeRender": true
    },
    "perfect_yuna_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_perfect"
        ],
        "next": "perfect_yuna_2",
        "timeOfDay": "sunset"
    },
    "perfect_yuna_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "perfect_yuna_3",
        "timeOfDay": "sunset"
    },
    "perfect_yuna_3": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "perfect_yuna_4",
        "timeOfDay": "sunset"
    },
    "perfect_yuna_4": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "perfect_yuna_5",
        "timeOfDay": "sunset"
    },
    "perfect_yuna_5": {
        "background": "assets/images/background/ending_perfect_yuna.png",
        "character": null,
        "next": "perfect_epilogue_1_yuna",
        "timeOfDay": "sunset"
    },
    "perfect_epilogue_1_yuna": {
        "background": "assets/images/background/ending_perfect_yuna.png",
        "character": null,
        "next": "perfect_epilogue_bridge_yuna"
    },
    "perfect_epilogue_bridge_yuna": {
        "background": "assets/images/background/ending_perfect_yuna.png",
        "character": null,
        "next": "perfect_epilogue_2_yuna"
    },
    "perfect_epilogue_2_yuna": {
        "background": "assets/images/background/ending_epilogue_yuna.webp",
        "character": null,
        "next": "perfect_epilogue_3_yuna",
        "timeOfDay": "day"
    },
    "perfect_epilogue_3_yuna": {
        "background": "assets/images/background/ending_epilogue_yuna.webp",
        "character": null,
        "next": "perfect_yuna_coda_1",
        "timeOfDay": "day"
    },
    "perfect_yuna_coda_1": {
        "background": "assets/images/background/ending_epilogue_yuna.webp",
        "character": null,
        "next": "perfect_yuna_coda_2",
        "timeOfDay": "day"
    },
    "perfect_yuna_coda_2": {
        "background": "assets/images/background/ending_epilogue_yuna.webp",
        "character": null,
        "next": "perfect_yuna_coda_3",
        "timeOfDay": "day"
    },
    "perfect_yuna_coda_3": {
        "background": "assets/images/background/ending_epilogue_yuna.webp",
        "character": null,
        "next": "date_choice_perfect_yuna",
        "timeOfDay": "day"
    },
    "perfect_epilogue_4_yuna": {
        "background": "assets/images/background/ending_epilogue_yuna.webp",
        "character": null,
        "next": "day5_yuna_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "bitter_yuna_1": {
        "background": "assets/images/background/school_hallway.png",
        "character": null,
        "bgm": "night2.mp3",
        "setFlags": [
            "ending_bittersweet"
        ],
        "next": "bitter_yuna_2",
        "timeOfDay": "day"
    },
    "bitter_yuna_2": {
        "branches": [
            {
                "condition": "chose_yuna_lunch",
                "next": "bitter_yuna_2_library"
            },
            {
                "next": "bitter_yuna_2_book"
            }
        ],
        "routeBeforeRender": true
    },
    "bitter_yuna_2_library": {
        "background": "assets/images/background/library_old.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "bitter_yuna_3",
        "timeOfDay": "day",
        "backgroundVariant": "rain"
    },
    "bitter_yuna_2_book": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/yuna_sad.png",
        "next": "bitter_yuna_3",
        "timeOfDay": "day"
    },
    "bitter_yuna_3": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_epilogue_1"
    },
    "true_yuna_1": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_true_love"
        ],
        "next": "true_yuna_2",
        "timeOfDay": "sunset"
    },
    "true_yuna_2": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "true_yuna_2_b",
        "timeOfDay": "sunset"
    },
    "true_yuna_2_b": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "true_yuna_2_c",
        "timeOfDay": "sunset"
    },
    "true_yuna_2_c": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "true_yuna_2_d",
        "timeOfDay": "sunset"
    },
    "true_yuna_2_d": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "true_yuna_3",
        "timeOfDay": "sunset"
    },
    "true_yuna_3": {
        "next": "true_yuna_4",
        "routeBeforeRender": true
    },
    "true_yuna_4": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "true_yuna_5",
        "timeOfDay": "sunset"
    },
    "true_yuna_5": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "heard_yuna_third_song",
                "next": "true_yuna_5_established"
            },
            {
                "next": "true_yuna_5_first"
            }
        ],
        "timeOfDay": "sunset"
    },
    "true_yuna_5_established": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "true_yuna_5_b",
        "timeOfDay": "sunset"
    },
    "true_yuna_5_first": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "true_yuna_5_b",
        "timeOfDay": "sunset"
    },
    "true_yuna_5_b": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "true_yuna_6",
        "timeOfDay": "sunset"
    },
    "true_yuna_6": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "heard_yuna_third_song",
                "next": "true_yuna_6_established"
            },
            {
                "next": "true_yuna_6_first"
            }
        ],
        "timeOfDay": "sunset"
    },
    "true_yuna_6_established": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "true_yuna_6b",
        "timeOfDay": "sunset"
    },
    "true_yuna_6_first": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "true_yuna_6b",
        "timeOfDay": "sunset"
    },
    "true_yuna_6b": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "true_yuna_7",
        "timeOfDay": "sunset"
    },
    "true_yuna_7": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "true_yuna_bridge",
        "timeOfDay": "night"
    },
    "true_yuna_bridge": {
        "background": "assets/images/background/ending_true_yuna.png",
        "character": null,
        "next": "true_epilogue_1_yuna"
    },
    "true_epilogue_1_yuna": {
        "background": "assets/images/background/ending_true_yuna.png",
        "character": null,
        "next": "date_choice_true_yuna"
    },
    "ending_aff_check_dain": {
        "affinityChar": "Dain",
        "affinityBranches": [
            {
                "minAffinity": 100,
                "next": "perfect_dain_1"
            },
            {
                "minAffinity": 60,
                "next": "true_dain_1"
            },
            {
                "minAffinity": 40,
                "next": "day5_ending_good"
            },
            {
                "minAffinity": -100,
                "next": "bitter_dain_1"
            }
        ],
        "next": "bitter_dain_1",
        "routeBeforeRender": true
    },
    "perfect_dain_1": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_perfect"
        ],
        "next": "perfect_dain_2",
        "timeOfDay": "sunset"
    },
    "perfect_dain_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_smile.png",
        "next": "perfect_dain_2b",
        "timeOfDay": "sunset"
    },
    "perfect_dain_2b": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_proud.png",
        "next": "perfect_dain_3",
        "timeOfDay": "sunset"
    },
    "perfect_dain_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_firm.png",
        "next": "perfect_dain_3b",
        "timeOfDay": "sunset"
    },
    "perfect_dain_3b": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "perfect_dain_4",
        "timeOfDay": "sunset"
    },
    "perfect_dain_4": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "perfect_dain_5",
        "timeOfDay": "sunset"
    },
    "perfect_dain_5": {
        "background": "assets/images/background/ending_perfect_dain.png",
        "character": null,
        "next": "perfect_epilogue_1_dain",
        "timeOfDay": "sunset"
    },
    "perfect_epilogue_1_dain": {
        "background": "assets/images/background/ending_perfect_dain.png",
        "character": null,
        "next": "perfect_epilogue_1b_dain"
    },
    "perfect_epilogue_1b_dain": {
        "next": "perfect_epilogue_1c_dain",
        "routeBeforeRender": true
    },
    "perfect_epilogue_1c_dain": {
        "background": "assets/images/background/ending_perfect_dain.png",
        "character": null,
        "next": "perfect_epilogue_bridge_dain"
    },
    "perfect_epilogue_bridge_dain": {
        "background": "assets/images/background/ending_perfect_dain.png",
        "character": null,
        "next": "perfect_epilogue_2_dain"
    },
    "perfect_epilogue_2_dain": {
        "background": "assets/images/background/ending_epilogue_dain.webp",
        "character": null,
        "next": "perfect_epilogue_3_dain",
        "timeOfDay": "day"
    },
    "perfect_epilogue_3_dain": {
        "background": "assets/images/background/ending_epilogue_dain.webp",
        "character": null,
        "next": "perfect_dain_coda_1",
        "timeOfDay": "day"
    },
    "perfect_dain_coda_1": {
        "background": "assets/images/background/ending_epilogue_dain.webp",
        "character": null,
        "next": "perfect_dain_coda_2",
        "timeOfDay": "day"
    },
    "perfect_dain_coda_2": {
        "background": "assets/images/background/ending_epilogue_dain.webp",
        "character": null,
        "next": "perfect_dain_coda_3",
        "timeOfDay": "day"
    },
    "perfect_dain_coda_3": {
        "background": "assets/images/background/ending_epilogue_dain.webp",
        "character": null,
        "next": "date_choice_perfect_dain",
        "timeOfDay": "day"
    },
    "perfect_epilogue_4_dain": {
        "background": "assets/images/background/ending_epilogue_dain.webp",
        "character": null,
        "next": "day5_dain_ending_freetalk_intro",
        "timeOfDay": "day"
    },
    "bitter_dain_1": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "setFlags": [
            "ending_bittersweet"
        ],
        "next": "bitter_dain_2",
        "timeOfDay": "day"
    },
    "bitter_dain_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "next": "bitter_dain_3",
        "timeOfDay": "day"
    },
    "bitter_dain_3": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_dain_3_b"
    },
    "bitter_dain_3_b": {
        "background": "assets/images/background/school.png",
        "character": null,
        "next": "bitter_epilogue_1",
        "backgroundVariant": "rain",
        "timeOfDay": "day"
    },
    "bitter_epilogue_1": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_epilogue_2"
    },
    "bitter_epilogue_2": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "bitter_epilogue_3"
    },
    "bitter_epilogue_3": {
        "background": "assets/images/background/ending_bittersweet.png",
        "character": null,
        "next": "day5_main_ending_freetalk_router"
    },
    "true_dain_1": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_normal.png",
        "bgm": "ending.mp3",
        "setFlags": [
            "ending_true_love"
        ],
        "next": "true_dain_2",
        "timeOfDay": "sunset"
    },
    "true_dain_2": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_shy.png",
        "next": "true_dain_2b",
        "timeOfDay": "sunset"
    },
    "true_dain_2b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_shy.png",
        "next": "true_dain_3",
        "timeOfDay": "sunset"
    },
    "true_dain_3": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_relieved.png",
        "next": "true_dain_4",
        "timeOfDay": "sunset"
    },
    "true_dain_4": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_normal.png",
        "next": "true_dain_5",
        "timeOfDay": "sunset"
    },
    "true_dain_5": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_shy.png",
        "next": "true_dain_6",
        "timeOfDay": "sunset"
    },
    "true_dain_6": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_shy.png",
        "next": "true_dain_7",
        "timeOfDay": "sunset"
    },
    "true_dain_7": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "true_dain_8",
        "timeOfDay": "sunset"
    },
    "true_dain_8": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "true_dain_8b",
        "timeOfDay": "sunset"
    },
    "true_dain_8b": {
        "background": "assets/images/background/gym.png",
        "backgroundVariant": "lights-off",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "true_dain_bridge",
        "timeOfDay": "sunset"
    },
    "true_dain_bridge": {
        "background": "assets/images/background/ending_true_dain.png",
        "character": null,
        "next": "true_epilogue_1_dain",
        "timeOfDay": "sunset"
    },
    "true_epilogue_1_dain": {
        "background": "assets/images/background/ending_true_dain.png",
        "character": null,
        "next": "date_choice_true_dain"
    },
    "true_epilogue_2": {
        "background": "assets/images/background/school.png",
        "character": null,
        "next": "true_epilogue_3",
        "timeOfDay": "night"
    },
    "true_epilogue_3": {
        "background": "assets/images/background/room_my.png",
        "character": null,
        "next": "true_epilogue_4",
        "timeOfDay": "night"
    },
    "true_epilogue_4": {
        "branches": [
            {
                "condition": "route_dain",
                "next": "true_epilogue_4_dain"
            },
            {
                "condition": "route_yuna",
                "next": "true_epilogue_4_yuna"
            },
            {
                "condition": "route_seoyeon",
                "next": "true_epilogue_4_seo"
            },
            {
                "next": "true_epilogue_4_seo"
            }
        ],
        "routeBeforeRender": true
    },
    "true_epilogue_4_seo": {
        "background": "assets/images/background/ending_true_seoyeon.png",
        "character": null,
        "next": "true_epilogue_7"
    },
    "true_epilogue_4_yuna": {
        "background": "assets/images/background/ending_true_yuna.png",
        "character": null,
        "next": "true_epilogue_7"
    },
    "true_epilogue_4_dain": {
        "background": "assets/images/background/ending_true_dain.png",
        "character": null,
        "next": "true_epilogue_7"
    },
    "true_epilogue_7": {
        "character": null,
        "next": "day5_main_ending_freetalk_router",
        "inheritVisualContext": true,
        "background": "assets/images/background/room_my.png",
        "timeOfDay": "night"
    },
    "day5_ending_good": {
        "background": "assets/images/background/park.png",
        "character": null,
        "bgm": "night2.mp3",
        "next": "good_1",
        "timeOfDay": "sunset"
    },
    "good_1": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "good_1b",
        "timeOfDay": "sunset"
    },
    "good_1b": {
        "background": "assets/images/background/park.png",
        "character": null,
        "next": "good_1c",
        "timeOfDay": "sunset"
    },
    "good_1c": {
        "background": "assets/images/background/park.png",
        "character": null,
        "branches": [
            {
                "condition": "route_dain",
                "next": "good_1_dain"
            },
            {
                "condition": "route_yuna",
                "next": "good_1_yuna"
            },
            {
                "condition": "route_seoyeon",
                "next": "good_1_seo"
            },
            {
                "next": "good_1_seo"
            }
        ],
        "timeOfDay": "sunset"
    },
    "good_1_seo": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "good_1_seo_b",
        "timeOfDay": "sunset"
    },
    "good_1_seo_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "good_1_seo_c",
        "timeOfDay": "sunset"
    },
    "good_1_seo_c": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "good_1_seo_d",
        "timeOfDay": "sunset"
    },
    "good_1_seo_d": {
        "next": "good_2_seo",
        "routeBeforeRender": true
    },
    "good_2_seo": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "next": "good_3_seo",
        "timeOfDay": "sunset"
    },
    "good_3_seo": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "good_4_seo",
        "timeOfDay": "sunset"
    },
    "good_4_seo": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "good_5_seo",
        "timeOfDay": "sunset"
    },
    "good_5_seo": {
        "background": "assets/images/background/ending_good_seoyeon.png",
        "character": null,
        "next": "good_epilogue_1"
    },
    "good_epilogue_1": {
        "background": "assets/images/background/ending_good_seoyeon.png",
        "character": null,
        "next": "good_epilogue_2"
    },
    "good_epilogue_2": {
        "background": "assets/images/background/ending_good_seoyeon.png",
        "character": null,
        "next": "good_epilogue_3"
    },
    "good_epilogue_3": {
        "background": "assets/images/background/ending_good_seoyeon.png",
        "character": null,
        "next": "good_5_cg_seo"
    },
    "good_5_cg_seo": {
        "background": "assets/images/background/ending_good_seoyeon.png",
        "character": null,
        "next": "day5_seo_ending_freetalk_intro"
    },
    "good_1_yuna": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "good_1_yuna_b",
        "timeOfDay": "sunset"
    },
    "good_1_yuna_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "good_1_yuna_b_b",
        "timeOfDay": "sunset"
    },
    "good_1_yuna_b_b": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "good_2_yuna",
        "timeOfDay": "sunset"
    },
    "good_2_yuna": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/yuna_normal.png",
        "next": "good_3_yuna",
        "timeOfDay": "sunset"
    },
    "good_3_yuna": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "good_4_yuna",
        "timeOfDay": "sunset"
    },
    "good_4_yuna": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/yuna_smile.png",
        "next": "good_5_yuna",
        "timeOfDay": "sunset"
    },
    "good_5_yuna": {
        "background": "assets/images/background/ending_good_yuna.png",
        "character": null,
        "next": "good_epilogue_1_yuna"
    },
    "good_epilogue_1_yuna": {
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "chose_yuna_lunch",
                "next": "good_epilogue_1_yuna_established"
            },
            {
                "next": "good_epilogue_1_yuna_first"
            }
        ]
    },
    "good_epilogue_1_yuna_established": {
        "background": "assets/images/background/ending_good_yuna.png",
        "character": null,
        "next": "good_epilogue_2_yuna"
    },
    "good_epilogue_1_yuna_first": {
        "background": "assets/images/background/ending_good_yuna.png",
        "character": null,
        "next": "good_epilogue_2_yuna"
    },
    "good_epilogue_2_yuna": {
        "background": "assets/images/background/ending_good_yuna.png",
        "character": null,
        "next": "good_epilogue_3_yuna"
    },
    "good_epilogue_3_yuna": {
        "background": "assets/images/background/ending_good_yuna.png",
        "character": null,
        "next": "good_5_cg_yuna"
    },
    "good_5_cg_yuna": {
        "background": "assets/images/background/ending_good_yuna.png",
        "character": null,
        "next": "day5_yuna_ending_freetalk_intro"
    },
    "good_1_dain": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "good_2_dain",
        "timeOfDay": "sunset"
    },
    "good_2_dain": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/dain_pout.png",
        "next": "good_3_dain",
        "timeOfDay": "sunset"
    },
    "good_3_dain": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "good_4_dain",
        "timeOfDay": "sunset"
    },
    "good_4_dain": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/dain_soft_smile.png",
        "next": "good_5_dain",
        "timeOfDay": "sunset"
    },
    "good_5_dain": {
        "background": "assets/images/background/ending_good_dain.png",
        "character": null,
        "next": "good_epilogue_1_dain"
    },
    "good_epilogue_1_dain": {
        "background": "assets/images/background/ending_good_dain.png",
        "character": null,
        "next": "good_epilogue_2_dain"
    },
    "good_epilogue_2_dain": {
        "background": "assets/images/background/ending_good_dain.png",
        "character": null,
        "next": "good_epilogue_3_dain"
    },
    "good_epilogue_3_dain": {
        "background": "assets/images/background/ending_good_dain.png",
        "character": null,
        "next": "good_5_cg_dain"
    },
    "good_5_cg_dain": {
        "background": "assets/images/background/ending_good_dain.png",
        "character": null,
        "next": "day5_dain_ending_freetalk_intro"
    },
    "day5_ending_alone": {
        "background": "assets/images/background/school_festival.webp",
        "character": null,
        "bgm": "night2.mp3",
        "next": "alone_1",
        "timeOfDay": "night"
    },
    "alone_1": {
        "background": "assets/images/background/ending_alone.png",
        "character": null,
        "next": "alone_2"
    },
    "alone_2": {
        "background": "assets/images/background/ending_alone.png",
        "character": null,
        "next": "alone_2_b"
    },
    "alone_2_b": {
        "next": "alone_4",
        "routeBeforeRender": true
    },
    "alone_4": {
        "background": "assets/images/background/ending_alone.png",
        "character": null,
        "next": "alone_5"
    },
    "alone_5": {
        "background": "assets/images/background/ending_alone.png",
        "character": null,
        "next": "day5_credits"
    },
    "date_choice_perfect_seo": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_date_laugh.webp",
        "choices": [
            {
                "next": "date_perfect_seo_roof_1"
            },
            {
                "next": "date_perfect_seo_cafe_1"
            }
        ],
        "timeOfDay": "day"
    },
    "date_perfect_seo_roof_1": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_date_shy.webp",
        "next": "date_perfect_seo_roof_2",
        "timeOfDay": "day"
    },
    "date_perfect_seo_roof_2": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_date_smile.webp",
        "next": "date_perfect_seo_roof_3",
        "timeOfDay": "day"
    },
    "date_perfect_seo_roof_3": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_date_soft_smile.webp",
        "next": "perfect_epilogue_4_seo",
        "timeOfDay": "day"
    },
    "date_perfect_seo_cafe_1": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/seyoun_date_soft_smile.webp",
        "next": "date_perfect_seo_cafe_2",
        "timeOfDay": "day"
    },
    "date_perfect_seo_cafe_2": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/seyoun_date_smile.webp",
        "next": "date_perfect_seo_cafe_3",
        "timeOfDay": "day"
    },
    "date_perfect_seo_cafe_3": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/seyoun_date_laugh.webp",
        "next": "perfect_epilogue_4_seo",
        "timeOfDay": "day"
    },
    "date_choice_perfect_yuna": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/yuna_date_smile.webp",
        "choices": [
            {
                "next": "date_perfect_yuna_book_1"
            },
            {
                "next": "date_perfect_yuna_roof_1"
            }
        ],
        "timeOfDay": "day"
    },
    "date_perfect_yuna_book_1": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/yuna_date_smile.webp",
        "next": "date_perfect_yuna_book_2",
        "timeOfDay": "day"
    },
    "date_perfect_yuna_book_2": {
        "background": "assets/images/background/bookstore.png",
        "character": null,
        "next": "date_perfect_yuna_book_3",
        "timeOfDay": "day",
        "characters": {
            "left": "assets/images/characters/yuna_date_normal.webp",
            "right": "assets/images/characters/junho_normal.png"
        }
    },
    "date_perfect_yuna_book_3": {
        "background": "assets/images/background/bookstore.png",
        "character": null,
        "next": "date_perfect_yuna_book_4",
        "timeOfDay": "day",
        "characters": {
            "left": "assets/images/characters/yuna_date_normal.webp",
            "right": "assets/images/characters/junho_awkward.png"
        }
    },
    "date_perfect_yuna_book_4": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/yuna_date_smile.webp",
        "next": "perfect_epilogue_4_yuna",
        "timeOfDay": "day"
    },
    "date_perfect_yuna_roof_1": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_date_smile.webp",
        "next": "date_perfect_yuna_roof_2",
        "timeOfDay": "sunset"
    },
    "date_perfect_yuna_roof_2": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_date_smile.webp",
        "next": "date_perfect_yuna_roof_3",
        "timeOfDay": "sunset"
    },
    "date_perfect_yuna_roof_3": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_date_shy.webp",
        "next": "perfect_epilogue_4_yuna",
        "timeOfDay": "sunset"
    },
    "date_choice_perfect_dain": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_date_laugh.webp",
        "choices": [
            {
                "next": "date_perfect_dain_gym_1"
            },
            {
                "next": "date_perfect_dain_booth_1"
            }
        ],
        "timeOfDay": "day"
    },
    "date_perfect_dain_gym_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_date_laugh.webp",
        "next": "date_perfect_dain_gym_2",
        "timeOfDay": "day"
    },
    "date_perfect_dain_gym_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_date_soft_smile.webp",
        "next": "date_perfect_dain_gym_3",
        "timeOfDay": "day"
    },
    "date_perfect_dain_gym_3": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_date_shy.webp",
        "next": "perfect_epilogue_4_dain",
        "timeOfDay": "day"
    },
    "date_perfect_dain_booth_1": {
        "background": "assets/images/background/dain_broadcast_booth.png",
        "character": "assets/images/characters/dain_date_smile.webp",
        "next": "date_perfect_dain_booth_2",
        "timeOfDay": "day"
    },
    "date_perfect_dain_booth_2": {
        "background": "assets/images/background/dain_broadcast_booth.png",
        "character": "assets/images/characters/dain_date_laugh.webp",
        "next": "date_perfect_dain_booth_3",
        "timeOfDay": "day"
    },
    "date_perfect_dain_booth_3": {
        "background": "assets/images/background/dain_broadcast_booth.png",
        "character": "assets/images/characters/dain_date_soft_smile.webp",
        "next": "perfect_epilogue_4_dain",
        "timeOfDay": "day"
    },
    "date_choice_perfect_teacher": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "choices": [
            {
                "next": "date_perfect_teacher_cafe_1"
            },
            {
                "next": "date_perfect_teacher_museum_1"
            }
        ],
        "timeOfDay": "day"
    },
    "date_perfect_teacher_cafe_1": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "date_perfect_teacher_cafe_2",
        "timeOfDay": "day"
    },
    "date_perfect_teacher_cafe_2": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "date_perfect_teacher_cafe_3",
        "timeOfDay": "day"
    },
    "date_perfect_teacher_cafe_3": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_touched.png",
        "next": "hidden_perfect_homeroom_ep4",
        "timeOfDay": "day"
    },
    "date_perfect_teacher_museum_1": {
        "background": "assets/images/background/museum.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "date_perfect_teacher_museum_2",
        "timeOfDay": "day"
    },
    "date_perfect_teacher_museum_2": {
        "background": "assets/images/background/museum.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "date_perfect_teacher_museum_3",
        "timeOfDay": "day"
    },
    "date_perfect_teacher_museum_3": {
        "background": "assets/images/background/museum.png",
        "character": "assets/images/characters/teacher_touched.png",
        "next": "hidden_perfect_homeroom_ep4",
        "timeOfDay": "day"
    },
    "date_choice_perfect_nurse": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "choices": [
            {
                "next": "date_perfect_nurse_home_1"
            },
            {
                "next": "date_perfect_nurse_park_1"
            }
        ],
        "timeOfDay": "day"
    },
    "date_perfect_nurse_home_1": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": "assets/images/characters/nurse_home_relieved.webp",
        "next": "date_perfect_nurse_home_2",
        "timeOfDay": "day"
    },
    "date_perfect_nurse_home_2": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "next": "date_perfect_nurse_home_3",
        "timeOfDay": "day"
    },
    "date_perfect_nurse_home_3": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "hidden_perfect_nurse_ep4",
        "timeOfDay": "day"
    },
    "date_perfect_nurse_park_1": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "next": "date_perfect_nurse_park_2",
        "timeOfDay": "day"
    },
    "date_perfect_nurse_park_2": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/nurse_home_shy.webp",
        "next": "date_perfect_nurse_park_3",
        "timeOfDay": "day"
    },
    "date_perfect_nurse_park_3": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/nurse_home_touched.webp",
        "next": "hidden_perfect_nurse_ep4",
        "timeOfDay": "day"
    },
    "date_choice_true_seo": {
        "background": "assets/images/background/school.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "choices": [
            {
                "next": "date_true_seo_1"
            },
            {
                "next": "date_true_seo_alt_1"
            }
        ],
        "timeOfDay": "sunset"
    },
    "date_true_seo_1": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "next": "date_true_seo_2",
        "timeOfDay": "sunset"
    },
    "date_true_seo_2": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "true_epilogue_2",
        "timeOfDay": "sunset"
    },
    "date_true_seo_alt_1": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "date_true_seo_alt_2",
        "timeOfDay": "sunset"
    },
    "date_true_seo_alt_2": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_laugh.png",
        "next": "true_epilogue_2",
        "timeOfDay": "sunset"
    },
    "date_choice_true_yuna": {
        "background": "assets/images/background/street.png",
        "character": "assets/images/characters/yuna_smile.png",
        "choices": [
            {
                "next": "date_true_yuna_book_1"
            },
            {
                "next": "date_true_yuna_roof_1"
            }
        ],
        "timeOfDay": "day"
    },
    "date_true_yuna_book_1": {
        "background": "assets/images/background/bookstore.png",
        "character": null,
        "next": "date_true_yuna_book_2",
        "timeOfDay": "day",
        "characters": {
            "left": "assets/images/characters/yuna_normal.png",
            "right": "assets/images/characters/junho_normal.png"
        }
    },
    "date_true_yuna_book_2": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "true_epilogue_2",
        "timeOfDay": "day"
    },
    "date_true_yuna_roof_1": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "next": "date_true_yuna_roof_2",
        "timeOfDay": "night"
    },
    "date_true_yuna_roof_2": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_shy.png",
        "next": "true_epilogue_2",
        "timeOfDay": "night"
    },
    "date_choice_true_dain": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_laugh.png",
        "choices": [
            {
                "next": "date_true_dain_1"
            },
            {
                "next": "date_true_dain_alt_1"
            }
        ],
        "timeOfDay": "sunset"
    },
    "date_true_dain_1": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_laugh.png",
        "next": "date_true_dain_2",
        "timeOfDay": "sunset"
    },
    "date_true_dain_2": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "true_epilogue_2",
        "timeOfDay": "sunset"
    },
    "date_true_dain_alt_1": {
        "background": "assets/images/background/dain_broadcast_booth.png",
        "character": "assets/images/characters/dain_smile.png",
        "next": "date_true_dain_alt_2",
        "timeOfDay": "sunset"
    },
    "date_true_dain_alt_2": {
        "background": "assets/images/background/dain_broadcast_booth.png",
        "character": "assets/images/characters/dain_shy.png",
        "next": "true_epilogue_2",
        "timeOfDay": "sunset"
    },
    "date_choice_true_teacher": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "choices": [
            {
                "next": "date_true_teacher_1"
            },
            {
                "next": "date_true_teacher_alt_1"
            }
        ],
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_true_teacher_1": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "date_true_teacher_2",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_true_teacher_2": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "next": "hidden_true_homeroom_ending_title",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_true_teacher_alt_1": {
        "background": "assets/images/background/museum.png",
        "character": "assets/images/characters/teacher_shy.png",
        "next": "date_true_teacher_alt_2",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_true_teacher_alt_2": {
        "background": "assets/images/background/museum.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "next": "hidden_true_homeroom_ending_title",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_choice_true_nurse": {
        "background": "assets/images/background/nurse_house.png",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "choices": [
            {
                "next": "date_true_nurse_1"
            },
            {
                "next": "date_true_nurse_alt_1"
            }
        ],
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_true_nurse_1": {
        "background": "assets/images/background/nurse_house.png",
        "character": "assets/images/characters/nurse_home_soft_smile.webp",
        "next": "date_true_nurse_2",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_true_nurse_2": {
        "background": "assets/images/background/nurse_house.png",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "next": "hidden_true_nurse_ending_title",
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "date_true_nurse_alt_1": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "next": "date_true_nurse_alt_2",
        "timeOfDay": "night"
    },
    "date_true_nurse_alt_2": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/nurse_home_shy.webp",
        "next": "hidden_true_nurse_ending_title",
        "timeOfDay": "night"
    },
    "day5_main_ending_freetalk_router": {
        "background": "assets/images/background/park.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "route_seoyeon",
                "next": "day5_seo_ending_freetalk_intro"
            },
            {
                "condition": "route_yuna",
                "next": "day5_yuna_ending_freetalk_intro"
            },
            {
                "condition": "route_dain",
                "next": "day5_dain_ending_freetalk_intro"
            },
            {
                "next": "day5_credits"
            }
        ]
    },
    "day5_seo_ending_freetalk_intro": {
        "routeBeforeRender": true,
        "next": "day5_seo_ending_freetalk_router"
    },
    "day5_seo_ending_freetalk_router": {
        "background": "assets/images/background/top_school.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "ending_perfect",
                "next": "day5_seo_ending_freetalk_perfect"
            },
            {
                "condition": "ending_true_love",
                "next": "day5_seo_ending_freetalk_true_love"
            },
            {
                "condition": "ending_bittersweet",
                "next": "day5_seo_ending_freetalk_bittersweet"
            },
            {
                "condition": "day5_confessed",
                "next": "day5_seo_ending_freetalk_late_good"
            },
            {
                "next": "day5_seo_ending_freetalk_good"
            }
        ]
    },
    "day5_seo_ending_freetalk_perfect": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_date_smile.webp",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_seo_ending_freetalk_true_love": {
        "background": "assets/images/background/seyoun_room.png",
        "character": "assets/images/characters/seyoun_shy.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "day5_seo_ending_freetalk_good": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_seo_ending_freetalk_bittersweet": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/seyoun_sad.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_seo_ending_freetalk_late_good": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/seyoun_soft_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "sunset"
    },
    "day5_yuna_ending_freetalk_intro": {
        "routeBeforeRender": true,
        "next": "day5_yuna_ending_freetalk_router"
    },
    "day5_yuna_ending_freetalk_router": {
        "background": "assets/images/background/yuna_hideout.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "ending_perfect",
                "next": "day5_yuna_ending_freetalk_perfect"
            },
            {
                "condition": "ending_true_love",
                "next": "day5_yuna_ending_freetalk_true_love"
            },
            {
                "condition": "ending_bittersweet",
                "next": "day5_yuna_ending_freetalk_bittersweet"
            },
            {
                "condition": "day5_confessed",
                "next": "day5_yuna_ending_freetalk_late_good"
            },
            {
                "next": "day5_yuna_ending_freetalk_good"
            }
        ]
    },
    "day5_yuna_ending_freetalk_perfect": {
        "background": "assets/images/background/yuna_hideout_day.webp",
        "character": "assets/images/characters/yuna_date_smile.webp",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_yuna_ending_freetalk_true_love": {
        "background": "assets/images/background/yuna_secret_rooftop.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "night"
    },
    "day5_yuna_ending_freetalk_good": {
        "background": "assets/images/background/top_school.png",
        "character": "assets/images/characters/yuna_soft_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_yuna_ending_freetalk_bittersweet": {
        "background": "assets/images/background/bookstore.png",
        "character": "assets/images/characters/yuna_sad.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_yuna_ending_freetalk_late_good": {
        "background": "assets/images/background/school_back.png",
        "character": "assets/images/characters/yuna_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "sunset"
    },
    "day5_dain_ending_freetalk_intro": {
        "routeBeforeRender": true,
        "next": "day5_dain_ending_freetalk_router"
    },
    "day5_dain_ending_freetalk_router": {
        "background": "assets/images/background/gym.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "ending_perfect",
                "next": "day5_dain_ending_freetalk_perfect"
            },
            {
                "condition": "ending_true_love",
                "next": "day5_dain_ending_freetalk_true_love"
            },
            {
                "condition": "ending_bittersweet",
                "next": "day5_dain_ending_freetalk_bittersweet"
            },
            {
                "condition": "day5_confessed",
                "next": "day5_dain_ending_freetalk_late_good"
            },
            {
                "next": "day5_dain_ending_freetalk_good"
            }
        ]
    },
    "day5_dain_ending_freetalk_perfect": {
        "background": "assets/images/background/dain_broadcast_booth.png",
        "character": "assets/images/characters/dain_date_laugh.webp",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_dain_ending_freetalk_true_love": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "sunset"
    },
    "day5_dain_ending_freetalk_good": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/dain_soft_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_dain_ending_freetalk_bittersweet": {
        "background": "assets/images/background/gym.png",
        "character": "assets/images/characters/dain_sad.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_dain_ending_freetalk_late_good": {
        "background": "assets/images/background/park.png",
        "character": "assets/images/characters/dain_laugh.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "sunset"
    },
    "day5_teacher_ending_freetalk_intro": {
        "routeBeforeRender": true,
        "next": "day5_teacher_ending_freetalk_router"
    },
    "day5_teacher_ending_freetalk_router": {
        "background": "assets/images/background/cafe.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "ending_perfect",
                "next": "day5_teacher_ending_freetalk_perfect"
            },
            {
                "condition": "ending_true_love",
                "next": "day5_teacher_ending_freetalk_true_love"
            },
            {
                "condition": "ending_bittersweet",
                "next": "day5_teacher_ending_freetalk_bittersweet"
            },
            {
                "next": "day5_teacher_ending_freetalk_good"
            }
        ]
    },
    "day5_teacher_ending_freetalk_perfect": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_teacher_ending_freetalk_true_love": {
        "background": "assets/images/background/cafe.png",
        "character": "assets/images/characters/teacher_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "day5_teacher_ending_freetalk_good": {
        "background": "assets/images/background/room_school.png",
        "character": "assets/images/characters/teacher_soft_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_teacher_ending_freetalk_bittersweet": {
        "background": "assets/images/background/room_school.png",
        "backgroundVariant": "empty",
        "character": "assets/images/characters/teacher_sad.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_nurse_ending_freetalk_intro": {
        "routeBeforeRender": true,
        "next": "day5_nurse_ending_freetalk_router"
    },
    "day5_nurse_ending_freetalk_router": {
        "background": "assets/images/background/nurse_house.png",
        "character": null,
        "routeBeforeRender": true,
        "branches": [
            {
                "condition": "ending_perfect",
                "next": "day5_nurse_ending_freetalk_perfect"
            },
            {
                "condition": "ending_true_love",
                "next": "day5_nurse_ending_freetalk_true_love"
            },
            {
                "condition": "ending_bittersweet",
                "next": "day5_nurse_ending_freetalk_bittersweet"
            },
            {
                "next": "day5_nurse_ending_freetalk_good"
            }
        ]
    },
    "day5_nurse_ending_freetalk_perfect": {
        "background": "assets/images/background/nurse_house_day.webp",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_nurse_ending_freetalk_true_love": {
        "background": "assets/images/background/nurse_house.png",
        "character": "assets/images/characters/nurse_home_smile.webp",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "night",
        "backgroundVariant": "warm"
    },
    "day5_nurse_ending_freetalk_good": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_soft_smile.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "day5_nurse_ending_freetalk_bittersweet": {
        "background": "assets/images/background/nurse_room.png",
        "character": "assets/images/characters/nurse_sad.png",
        "type": "free_talk",
        "affinityLocked": true,
        "maxTurns": 5,
        "next": "day5_credits",
        "isRemote": false,
        "timeOfDay": "day"
    },
    "forced_violation_day5_after_seoyeon": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day5_seoyeon_apologize"
            },
            {
                "next": "forced_violation_day5_seoyeon_excuse"
            }
        ]
    },
    "forced_violation_day5_seoyeon_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_seoyeon_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_after_yuna": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day5_yuna_apologize"
            },
            {
                "next": "forced_violation_day5_yuna_excuse"
            }
        ]
    },
    "forced_violation_day5_yuna_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_yuna_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_after_dain": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day5_dain_apologize"
            },
            {
                "next": "forced_violation_day5_dain_excuse"
            }
        ]
    },
    "forced_violation_day5_dain_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_dain_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_after_teacher": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day5_teacher_apologize"
            },
            {
                "next": "forced_violation_day5_teacher_excuse"
            }
        ]
    },
    "forced_violation_day5_teacher_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_teacher_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_after_nurse": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day5_nurse_apologize"
            },
            {
                "next": "forced_violation_day5_nurse_excuse"
            }
        ]
    },
    "forced_violation_day5_nurse_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_nurse_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_resume": {
        "routeBeforeRender": true,
        "forcedSexualViolationResume": true
    },
    "day5_credits": {
        "background": "assets/images/background/school_festival.webp",
        "character": null,
        "type": "credits",
        "next": "day5_ending_restart",
        "timeOfDay": "day"
    },
    "day5_ending_restart": {
        "background": "assets/images/background/school_festival.webp",
        "character": null,
        "choices": [
            {
                "next": "index.html"
            }
        ],
        "timeOfDay": "day"
    }
};
    Object.assign(scenes, {
    "forced_violation_day5_after_haeun": {
        "runtimeEntrypoint": true,
        "inheritVisualContext": true,
        "choices": [
            {
                "next": "forced_violation_day5_haeun_apologize"
            },
            {
                "next": "forced_violation_day5_haeun_excuse"
            }
        ]
    },
    "forced_violation_day5_haeun_apologize": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    },
    "forced_violation_day5_haeun_excuse": {
        "inheritVisualContext": true,
        "next": "forced_violation_day5_resume"
    }
});
    for (const scene of Object.values(scenes)) {
        if (scene && typeof scene === 'object') {
            Object.defineProperty(scene, "__sourceFile", {
                value: "day5_4_night",
                enumerable: false
            });
        }
    }
    Object.assign(SCENARIO[5], scenes);
})();
