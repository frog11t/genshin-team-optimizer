// Source-derived; native strict verification; no user gear data.
export const raidenQaRows=Object.freeze([
  {
    "members": [
      "RaidenShogun",
      "Durin",
      "Nicole",
      "Chevreuse"
    ],
    "active": "raidenshogun",
    "body": "raidenshogun skill; nicole skill; if .nicole.burst.ready { nicole burst; } durin skill:2; if .durin.burst.ready { durin burst; } chevreuse skill[hold=1]; if .chevreuse.burst.ready { chevreuse burst; } if .raidenshogun.burst.ready { raidenshogun burst; } raidenshogun attack:3,charge,attack:3,charge,attack:3,charge,attack,charge;",
    "requiredBursts": {
      "RaidenShogun": 1,
      "Durin": 1,
      "Nicole": 1,
      "Chevreuse": 1
    },
    "id": "qa26-raiden-durin-nicole-chevreuse",
    "carry": "RaidenShogun",
    "role": "main",
    "link": "https://www.prydwen.gg/genshin-impact/characters/raiden-shogun",
    "author": "Prydwen — адаптация",
    "distance": 2.4,
    "settleFrames": 30,
    "description": "Проверено по 96 испытаний с двумя независимыми seed, 2 и 4 круга. Райдэн и Дурин — синтетические модели C0.",
    "chooserSourceOnly": true,
    "requiresConstellations": {
      "Chevreuse": 6
    },
    "title": "Райдэн: Дурин, Николь, Шеврёз",
    "moves": [
      [
        "RaidenShogun",
        "E"
      ],
      [
        "Nicole",
        "E → Q"
      ],
      [
        "Durin",
        "E × 2 → Q"
      ],
      [
        "Chevreuse",
        "hE → Q"
      ],
      [
        "RaidenShogun",
        "Q → 3×N3C → N1C"
      ]
    ]
  },
  {
    "members": [
      "RaidenShogun",
      "Xingqiu",
      "Xiangling",
      "Bennett"
    ],
    "active": "raidenshogun",
    "body": "if i==0 { raidenshogun skill; } xingqiu skill,dash; if .xingqiu.burst.ready { xingqiu burst; } xingqiu attack; if .bennett.burst.ready { bennett burst; } bennett attack,skill; if .xiangling.burst.ready { xiangling burst; } xiangling attack,skill,dash; if .raidenshogun.burst.ready { raidenshogun burst; } raidenshogun attack:4,skill,attack:4,dash,attack:4,dash,attack:4;bennett skill;",
    "requiredBursts": {
      "RaidenShogun": 1,
      "Xingqiu": 1,
      "Xiangling": 1,
      "Bennett": 1
    },
    "id": "qa26-raiden-xingqiu-xiangling-bennett",
    "carry": "RaidenShogun",
    "role": "driver",
    "link": "https://keqingmains.com/q/xingqiu-quickguide/",
    "author": "KQM — адаптация",
    "distance": 2.4,
    "settleFrames": 30,
    "description": "Проверено по 96 испытаний с двумя независимыми seed, 2 и 4 круга. Райдэн — синтетическая модель C0.",
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "title": "Райдэн: Син Цю, Сян Лин, Беннет",
    "moves": [
      [
        "RaidenShogun",
        "E (первый круг)"
      ],
      [
        "Xingqiu",
        "E → рывок → Q → N1"
      ],
      [
        "Bennett",
        "Q → N1 → E"
      ],
      [
        "Xiangling",
        "Q → N1 → E → рывок"
      ],
      [
        "RaidenShogun",
        "Q → N4E → N4D × 2 → N4"
      ],
      [
        "Bennett",
        "E"
      ]
    ]
  }
])
