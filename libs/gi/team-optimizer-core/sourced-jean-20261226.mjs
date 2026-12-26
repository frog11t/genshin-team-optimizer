// Source action facts from credited community scenarios; no source gear/stat data.
export const jean20261226Rows=Object.freeze([
  {
    "id": "jean-qBGGBtCJTQgM",
    "carry": "Jean",
    "members": [
      "Jean",
      "Furina",
      "Yelan",
      "Fischl"
    ],
    "active": "furina",
    "role": "driver",
    "link": "https://gscouter.net/teams/jean-furina-yelan-fischl",
    "author": "KQM Sim DB — через Gscouter",
    "title": "Джинн: Фурина, Е Лань и Фишль",
    "body": "furina skill,dash,burst; fischl attack:2,burst; jean skill,burst; yelan burst,attack,skill,attack:12; fischl attack,skill; jean skill,attack:3; yelan skill,attack:10;",
    "moves": [
      [
        "Furina",
        "E D Q"
      ],
      [
        "Fischl",
        "N2 Q"
      ],
      [
        "Jean",
        "E Q"
      ],
      [
        "Yelan",
        "Q N1 E N12"
      ],
      [
        "Fischl",
        "N1 E"
      ],
      [
        "Jean",
        "E N3"
      ],
      [
        "Yelan",
        "E N10"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 30,
    "requiredBursts": {
      "Furina": 1,
      "Fischl": 1,
      "Jean": 1,
      "Yelan": 1
    },
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "description": "Нормализованная последовательность действий из источника KQM Sim DB qBGGBtCJTQgM, доступного в указанном зеркале Gscouter. Проверены 2 и 4 круга; ведущий по урону зависит от экипировки, в контрольном расчёте это Е Лань. Не замер в игре."
  },
  {
    "id": "jean-MCTT6CcddmzT",
    "carry": "Jean",
    "members": [
      "Jean",
      "Furina",
      "Yelan",
      "Bennett"
    ],
    "active": "furina",
    "role": "driver",
    "link": "https://gscouter.net/teams/bennett-furina-jean-yelan",
    "author": "KQM Sim DB — через Gscouter",
    "title": "Джинн: Фурина, Е Лань и Беннет (Sunfire)",
    "body": "furina skill,dash,burst; bennett burst; jean skill,burst; wait(9); yelan burst,attack,skill; bennett attack:3,skill,attack:3,skill,attack:3,skill,attack:3,skill; jean attack,skill; yelan attack,skill,attack; bennett attack,skill,attack;",
    "moves": [
      [
        "Furina",
        "E D Q"
      ],
      [
        "Bennett",
        "Q"
      ],
      [
        "Jean",
        "E Q"
      ],
      [
        "Yelan",
        "Q N1 E после 9 кадров"
      ],
      [
        "Bennett",
        "4×N3 E"
      ],
      [
        "Jean",
        "N1 E"
      ],
      [
        "Yelan",
        "N1 E N1"
      ],
      [
        "Bennett",
        "N1 E N1"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 30,
    "requiredBursts": {
      "Furina": 1,
      "Bennett": 1,
      "Jean": 1,
      "Yelan": 1
    },
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "description": "Нормализованная последовательность действий из источника KQM Sim DB MCTT6CcddmzT, доступного в указанном зеркале Gscouter. Проверены 2 и 4 круга; ведущий по урону зависит от экипировки, в контрольном расчёте это Е Лань. Не замер в игре."
  },
  {
    "id": "jean-WdPBwrDcbBqz",
    "carry": "Jean",
    "members": [
      "Jean",
      "Furina",
      "Yelan",
      "Candace"
    ],
    "active": "furina",
    "role": "driver",
    "link": "https://gscouter.net/teams/jean-furina-yelan-candace",
    "author": "KQM Sim DB — через Gscouter",
    "title": "Джинн: Фурина, Е Лань и Кандакия",
    "body": "furina skill,dash,burst; jean skill,burst; yelan skill,burst,attack; candace skill,burst,attack; while !.yelan.skill.ready { if .jean.skill.ready { jean skill; } else { if .jean.normal > 3 { jean dash; } else { jean attack; } } } yelan skill,attack; jean skill; jean attack:3,dash; jean attack:3,dash; jean attack:1; candace attack,skill;",
    "moves": [
      [
        "Furina",
        "E D Q"
      ],
      [
        "Jean",
        "E Q"
      ],
      [
        "Yelan",
        "E Q N1"
      ],
      [
        "Candace",
        "E Q N1"
      ],
      [
        "Jean",
        "E по готовности; N3–4 с рывками до E Е Лань"
      ],
      [
        "Yelan",
        "E N1"
      ],
      [
        "Jean",
        "E 2×N3D N1"
      ],
      [
        "Candace",
        "N1 E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 0,
    "requiredBursts": {
      "Furina": 1,
      "Jean": 1,
      "Yelan": 1,
      "Candace": 1
    },
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "description": "Нормализованная последовательность действий из источника KQM Sim DB WdPBwrDcbBqz, доступного в указанном зеркале Gscouter. Проверены 2 и 4 круга; ведущий по урону зависит от экипировки, в контрольном расчёте это Е Лань. Не замер в игре."
  }
]);
