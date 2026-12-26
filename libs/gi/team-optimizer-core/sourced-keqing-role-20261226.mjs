// Source-derived native-proven rotation profiles. Trusted server-owned DSL, not user input.
export const keqingRoleRows=Object.freeze([
  {
    "id": "guide-keqing-lauma-columbina-fischl",
    "carry": "Keqing",
    "role": "main",
    "members": [
      "Keqing",
      "Lauma",
      "Columbina",
      "Fischl"
    ],
    "active": "lauma",
    "link": "https://keqingmains.com/keqing/",
    "author": "KQM Guide",
    "title": "Кэ Цин: Лаума, Коломбина и Фишль",
    "body": "if i==0 {lauma skill;} columbina skill; if i>0 {lauma skill[hold=1];} fischl skill; keqing burst,skill:2,attack,charge,attack,charge,attack,charge,attack,charge; if .lauma.burst.ready { lauma burst; } lauma skill[hold=1]; if .fischl.burst.ready { fischl burst; } keqing skill,burst,skill,attack,charge,attack,charge,attack,charge,attack,charge,attack,charge; ",
    "moves": [
      [
        "Lauma",
        "E в первом круге; hE после Коломбины в остальных"
      ],
      [
        "Columbina",
        "E"
      ],
      [
        "Fischl",
        "E"
      ],
      [
        "Keqing",
        "Q EE 4N1C"
      ],
      [
        "Lauma",
        "Q hE"
      ],
      [
        "Fischl",
        "Q"
      ],
      [
        "Keqing",
        "EQE 5N1C"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Keqing": 2,
      "Lauma": 1,
      "Fischl": 1
    },
    "description": "Сценарий из указанного источника, проверен двумя независимыми сериями по 96 попыток. Кто наносит больше всего личного урона, определяется текущим расчётом."
  },
  {
    "id": "guide-keqing-kirara-sucrose-fischl",
    "carry": "Keqing",
    "role": "main",
    "members": [
      "Keqing",
      "Fischl",
      "Kirara",
      "Sucrose"
    ],
    "active": "fischl",
    "link": "https://keqingmains.com/keqing/",
    "author": "KQM Guide",
    "title": "Кэ Цин: Фишль, Кирара и Сахароза",
    "body": "fischl skill; kirara skill[short_hold=1]; sucrose skill; keqing skill,burst,skill,attack,charge,attack,charge,attack,charge,attack,charge,attack,charge; if .fischl.burst.ready { fischl burst; } kirara skill[short_hold=1]; sucrose skill; keqing skill,burst,skill,attack,charge,attack,charge,attack,charge,attack,charge,attack,charge; ",
    "moves": [
      [
        "Fischl",
        "E"
      ],
      [
        "Kirara",
        "короткое hE"
      ],
      [
        "Sucrose",
        "E"
      ],
      [
        "Keqing",
        "EQE 5N1C"
      ],
      [
        "Fischl",
        "Q"
      ],
      [
        "Kirara",
        "короткое hE"
      ],
      [
        "Sucrose",
        "E"
      ],
      [
        "Keqing",
        "EQE 5N1C"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Keqing": 2,
      "Fischl": 1
    },
    "description": "Сценарий из указанного источника, проверен двумя независимыми сериями по 96 попыток. Кто наносит больше всего личного урона, определяется текущим расчётом."
  },
  {
    "id": "guide-keqing-sara-chev-xiangling",
    "carry": "Keqing",
    "role": "main",
    "members": [
      "Keqing",
      "KujouSara",
      "Chevreuse",
      "Xiangling"
    ],
    "active": "keqing",
    "link": "https://keqingmains.com/keqing/",
    "author": "KQM Guide",
    "title": "Кэ Цин: Сара C6, Шеврёз C4+, Сян Лин",
    "body": "if i==0 {keqing skill;} if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]; xiangling skill; kujousara skill,aim; keqing burst,skill:2,attack,charge,attack,charge,attack,charge,attack,charge,attack,charge; chevreuse skill[hold=1]; if .kujousara.burst.ready { kujousara burst; } if .xiangling.burst.ready { xiangling burst; } xiangling skill; kujousara skill,aim; keqing skill,burst,skill,attack,charge,attack,charge,attack,charge,attack,charge,attack,charge; keqing skill,attack,charge; ",
    "moves": [
      [
        "Keqing",
        "E в первом круге"
      ],
      [
        "Chevreuse",
        "Q hE"
      ],
      [
        "Xiangling",
        "E"
      ],
      [
        "KujouSara",
        "E A"
      ],
      [
        "Keqing",
        "Q EE 5N1C"
      ],
      [
        "Chevreuse",
        "hE"
      ],
      [
        "KujouSara",
        "Q"
      ],
      [
        "Xiangling",
        "Q E"
      ],
      [
        "KujouSara",
        "E A"
      ],
      [
        "Keqing",
        "EQE 5N1C E N1C"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Keqing": 2,
      "Chevreuse": 1,
      "KujouSara": 1,
      "Xiangling": 1
    },
    "description": "Сценарий из указанного источника, проверен двумя независимыми сериями по 96 попыток. Кто наносит больше всего личного урона, определяется текущим расчётом.",
    "requiresConstellations": {
      "KujouSara": 6,
      "Chevreuse": 4
    }
  }
]);
