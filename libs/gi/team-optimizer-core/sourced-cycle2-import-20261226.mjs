// Exact KQM guide action facts, with paired native-verified terminal settlement.
export const cycle2ImportRows=Object.freeze([
  {
    "id": "cycle2-shenhe-ganyu-escoffier-furina",
    "carry": "Shenhe",
    "members": [
      "Shenhe",
      "Ganyu",
      "Escoffier",
      "Furina"
    ],
    "active": "furina",
    "role": "driver",
    "link": "https://keqingmains.com/q/shenhe-quickguide/",
    "author": "KQM Guide",
    "title": "Шэнь Хэ: Гань Юй, Эскофье и Фурина",
    "body": "furina skill,dash,burst; escoffier skill,burst; shenhe burst,skill; ganyu aim,skill,burst,aim:3; shenhe skill; ganyu skill;",
    "moves": [
      [
        "Furina",
        "E D Q"
      ],
      [
        "Escoffier",
        "E Q"
      ],
      [
        "Shenhe",
        "Q E"
      ],
      [
        "Ganyu",
        "C E Q 3×C"
      ],
      [
        "Shenhe",
        "E"
      ],
      [
        "Ganyu",
        "E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 0,
    "requiredBursts": {
      "Shenhe": 1,
      "Ganyu": 1,
      "Escoffier": 1,
      "Furina": 1
    },
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "description": "Последовательность действий из указанного KQM; проверена на контрольном C0 (гипотетический персонаж), 2 и 4 круга. Основной урон могут наносить союзники. Не замер в игре."
  },
  {
    "id": "cycle2-sige-furina-yelan-xingqiu",
    "carry": "Sigewinne",
    "members": [
      "Sigewinne",
      "Furina",
      "Yelan",
      "Xingqiu"
    ],
    "active": "furina",
    "role": "driver",
    "link": "https://keqingmains.com/q/sigewinne-quickguide/",
    "author": "KQM Guide",
    "title": "Сиджвин: Фурина, Е Лань и Син Цю",
    "body": "furina skill,dash,burst; sigewinne skill; yelan burst,attack,skill,attack; xingqiu burst,attack,skill,attack; yelan attack:8,skill,attack:3;",
    "moves": [
      [
        "Furina",
        "E D Q"
      ],
      [
        "Sigewinne",
        "E без Q (опциональная Q пропущена)"
      ],
      [
        "Yelan",
        "Q N1 E N1"
      ],
      [
        "Xingqiu",
        "Q N1 E N1"
      ],
      [
        "Yelan",
        "2×N4 E N3"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 45,
    "requiredBursts": {
      "Furina": 1,
      "Yelan": 1,
      "Xingqiu": 1
    },
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "description": "Последовательность действий из указанного KQM; проверена на контрольном C0 (гипотетический персонаж), 2 и 4 круга. Основной урон могут наносить союзники. Не замер в игре."
  },
  {
    "id": "cycle2-sige-furina-xl-bennett",
    "carry": "Sigewinne",
    "members": [
      "Sigewinne",
      "Furina",
      "Xiangling",
      "Bennett"
    ],
    "active": "furina",
    "role": "driver",
    "link": "https://keqingmains.com/q/sigewinne-quickguide/",
    "author": "KQM Guide",
    "title": "Сиджвин: Фурина, Сян Лин и Беннет",
    "body": "furina skill,dash; bennett burst,skill; xiangling burst,skill; sigewinne skill; furina burst; bennett skill; xiangling attack:2; bennett skill; xiangling skill; sigewinne burst;",
    "moves": [
      [
        "Furina",
        "E D"
      ],
      [
        "Bennett",
        "Q E"
      ],
      [
        "Xiangling",
        "Q E"
      ],
      [
        "Sigewinne",
        "E"
      ],
      [
        "Furina",
        "Q"
      ],
      [
        "Bennett",
        "E"
      ],
      [
        "Xiangling",
        "N2"
      ],
      [
        "Bennett",
        "E"
      ],
      [
        "Xiangling",
        "E"
      ],
      [
        "Sigewinne",
        "полная Q"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 130,
    "requiredBursts": {
      "Furina": 1,
      "Xiangling": 1,
      "Bennett": 1,
      "Sigewinne": 1
    },
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "terminalBurstConstellation": true,
    "description": "Последовательность действий из указанного KQM; проверена на контрольном C0 (гипотетический персонаж), 2 и 4 круга. Основной урон могут наносить союзники. Не замер в игре."
  },
  {
    "id": "cycle2-nilou-kokomi-lauma-nahida-2e",
    "carry": "Nilou",
    "members": [
      "Nilou",
      "SangonomiyaKokomi",
      "Lauma",
      "Nahida"
    ],
    "active": "nahida",
    "role": "driver",
    "link": "https://keqingmains.com/q/nilou-quickguide/",
    "author": "KQM Guide",
    "title": "Нилу: Кокоми, Лаума и Нахида (2 E Лаумы)",
    "body": "nahida skill; sangonomiyakokomi attack,skill; nilou skill,attack:2,skill; nahida burst; lauma attack,skill[hold=1],burst; sangonomiyakokomi burst,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash; lauma attack,skill[hold=1]; nahida skill,charge; sangonomiyakokomi attack:2,charge; sangonomiyakokomi attack:3,charge;",
    "moves": [
      [
        "Nahida",
        "E"
      ],
      [
        "SangonomiyaKokomi",
        "N1 E"
      ],
      [
        "Nilou",
        "E N2 E"
      ],
      [
        "Nahida",
        "Q"
      ],
      [
        "Lauma",
        "N1 hE Q"
      ],
      [
        "SangonomiyaKokomi",
        "Q 5×N3D"
      ],
      [
        "Lauma",
        "N1 hE"
      ],
      [
        "Nahida",
        "E C"
      ],
      [
        "SangonomiyaKokomi",
        "N2C N3C (ветка без Q Нилу)"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Lauma": 1,
      "Nahida": 1,
      "SangonomiyaKokomi": 1
    },
    "chooserSourceOnly": true,
    "requiresConstellations": {},
    "description": "Последовательность действий из указанного KQM; проверена на контрольном C0 (гипотетический персонаж), 2 и 4 круга. Основной урон могут наносить союзники. Не замер в игре."
  }
]);
