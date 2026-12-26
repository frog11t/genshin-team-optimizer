// QA-verified normalized scenarios, no inventory or build data.
// Sources and limitations stated per profile.
export const qaEarlySourceRows=Object.freeze([
  {
    "id": "qa26-ganyu-freeze-mona",
    "carry": "Ganyu",
    "role": "main",
    "members": [
      "Ganyu",
      "Furina",
      "Escoffier",
      "Mona"
    ],
    "active": "ganyu",
    "link": "https://db.kqm.gg/db/WmrMtNmbhKmH",
    "author": "KQM Sim DB — адаптация",
    "title": "Гань Юй: Фурина, Эскофье, Мона",
    "body": "ganyu skill; furina skill,dash,attack; if .furina.burst.ready { furina burst; } escoffier skill,attack; if .escoffier.burst.ready { escoffier burst; } mona skill; if .mona.burst.ready { mona burst; } ganyu aim,skill; if .ganyu.burst.ready { ganyu burst; } ganyu aim:4;",
    "moves": [
      [
        "Ganyu",
        "E"
      ],
      [
        "Furina",
        "E, рывок, N1, Q по готовности"
      ],
      [
        "Escoffier",
        "E, N1, Q"
      ],
      [
        "Mona",
        "E и Q"
      ],
      [
        "Ganyu",
        "C, E, Q, 4C"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 90,
    "requiredBursts": {
      "Ganyu": 1,
      "Furina": 1,
      "Escoffier": 1,
      "Mona": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-wrio-stellar-esco",
    "carry": "Wriothesley",
    "role": "main",
    "members": [
      "Wriothesley",
      "YaeMiko",
      "Odette",
      "Escoffier"
    ],
    "active": "yaemiko",
    "link": "https://keqingmains.com/q/wriothesley-quickguide/",
    "author": "KQM — адаптация",
    "title": "Ризли: Яэ, Одетта, Эскофье",
    "body": "if !i { yaemiko skill:3; odette skill:2; escoffier skill; wriothesley skill,attack:5,attack:5,charge,dash,attack:5,charge,dash; } else { odette skill:2; yaemiko skill:3; escoffier skill; wriothesley skill,attack:5,charge,dash,attack:5,charge,dash,attack:5,charge,dash,attack:2; }",
    "moves": [
      [
        "YaeMiko",
        "3E"
      ],
      [
        "Odette",
        "2E (поменять порядок с Яэ после первого круга)"
      ],
      [
        "Escoffier",
        "E"
      ],
      [
        "Wriothesley",
        "E, первый круг N5 и 2×N5C с рывком; следующие 3×N5C с рывком и N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {},
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Ротация C0 без принудительной ульты Ризли."
  },
  {
    "id": "qa26-wrio-stellar-nicole",
    "carry": "Wriothesley",
    "role": "main",
    "members": [
      "Wriothesley",
      "YaeMiko",
      "Odette",
      "Nicole"
    ],
    "active": "yaemiko",
    "link": "https://keqingmains.com/q/wriothesley-quickguide/",
    "author": "KQM — адаптация",
    "title": "Ризли: Яэ, Одетта, Николь",
    "body": "if !i { yaemiko skill:3; odette skill:2; nicole skill; wriothesley skill,attack:5,attack:5,charge,dash,attack:5,charge,dash; } else { yaemiko skill:3; odette skill:2; nicole skill; wriothesley skill,attack:5,charge,dash,attack:5,charge,dash,attack:5,charge,dash,attack:2; }",
    "moves": [
      [
        "YaeMiko",
        "3E"
      ],
      [
        "Odette",
        "2E"
      ],
      [
        "Nicole",
        "E"
      ],
      [
        "Wriothesley",
        "E, первый круг N5 и 2×N5C с рывком; следующие 3×N5C с рывком и N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {},
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Ротация C0 без принудительной ульты Ризли."
  },
  {
    "id": "qa26-wrio-stellar-sucrose",
    "carry": "Wriothesley",
    "role": "main",
    "members": [
      "Wriothesley",
      "Sucrose",
      "YaeMiko",
      "Odette"
    ],
    "active": "yaemiko",
    "link": "https://keqingmains.com/q/wriothesley-quickguide/",
    "author": "KQM — адаптация",
    "title": "Ризли: Яэ, Одетта, Сахароза",
    "body": "yaemiko skill:3;odette skill,skill;sucrose attack,skill,dash; if .sucrose.burst.ready { sucrose burst; } if !i { wriothesley skill,attack:5,attack:5,charge,dash,attack:5,charge,dash;} else { wriothesley skill,attack:5,charge,dash,attack:5,charge,dash,attack:5,charge,dash,attack:2; }",
    "moves": [
      [
        "YaeMiko",
        "3E"
      ],
      [
        "Odette",
        "2E"
      ],
      [
        "Sucrose",
        "N1, E, рывок, Q по готовности"
      ],
      [
        "Wriothesley",
        "E, первый круг N5 и 2×N5C с рывком; следующие 3×N5C с рывком и N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {},
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Ротация C0 без принудительной ульты Ризли."
  },
  {
    "id": "qa26-wrio-stellar-lanyan",
    "carry": "Wriothesley",
    "role": "main",
    "members": [
      "Wriothesley",
      "YaeMiko",
      "Odette",
      "LanYan"
    ],
    "active": "yaemiko",
    "link": "https://keqingmains.com/q/wriothesley-quickguide/",
    "author": "KQM — адаптация",
    "title": "Ризли: Яэ, Одетта, Лань Янь",
    "body": "if !i { yaemiko skill:3; odette skill:2; lanyan attack,skill:2; wriothesley skill,attack:5,attack:5,charge,dash,attack:5,charge,dash; } else { yaemiko skill:3; odette skill:2; lanyan attack,skill:2; wriothesley skill,attack:5,charge,dash,attack:5,charge,dash,attack:5,charge,dash,attack:2; }",
    "moves": [
      [
        "YaeMiko",
        "3E"
      ],
      [
        "Odette",
        "2E"
      ],
      [
        "LanYan",
        "N1, 2E"
      ],
      [
        "Wriothesley",
        "E, первый круг N5 и 2×N5C с рывком; следующие 3×N5C с рывком и N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {},
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Ротация C0 без принудительной ульты Ризли."
  },
  {
    "id": "qa26-wrio-freeze-citlali",
    "carry": "Wriothesley",
    "role": "main",
    "members": [
      "Wriothesley",
      "Furina",
      "Escoffier",
      "Citlali"
    ],
    "active": "furina",
    "link": "https://gscouter.net/teams/wriothesley-furina-escoffier-citlali",
    "author": "GSCouter — адаптация",
    "title": "Ризли: Фурина, Эскофье, Ситлали",
    "body": "furina attack,skill,burst; citlali skill,attack; escoffier skill,attack,burst; wriothesley skill,attack:3,charge,jump,attack:3,charge,jump,attack:3,charge,jump,attack:3,charge,jump,attack:3,charge,jump,attack:4; if !i { wriothesley burst; } else { wriothesley charge,jump,attack; }",
    "moves": [
      [
        "Furina",
        "N1, E, Q"
      ],
      [
        "Citlali",
        "E, N1"
      ],
      [
        "Escoffier",
        "E, N1, Q"
      ],
      [
        "Wriothesley",
        "E; 5×N3C с прыжком, N4; Q в первом круге, затем C, прыжок, N1"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Furina": 1,
      "Escoffier": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-eula-db-furina-esco-mika",
    "carry": "Eula",
    "role": "main",
    "members": [
      "Eula",
      "Furina",
      "Escoffier",
      "Mika"
    ],
    "active": "furina",
    "link": "https://db.kqm.gg/db/QPLWPf6cQKBB",
    "author": "KQM Sim DB — адаптация",
    "title": "Эола: Фурина, Эскофье, Мика",
    "body": "furina skill,dash; if .furina.weapon == .keys.weapon.favsword && (!.furina.mods.favonius-cd || !.furina.burst.ready) { furina attack; } furina burst; escoffier skill; if i { escoffier burst; } if !i { mika burst; } mika skill[hold=1]; eula skill; if !.eula.burst.ready { eula attack; } eula burst,attack:4,skill[hold=1],walk[f=11],attack:4,dash,attack:2; for let feed=0; feed<8; feed=feed+1 { if (.mika.weapon == .keys.weapon.favlance && !.mika.mods.favonius-cd) || .eula.swap.cd { mika attack; } } eula attack:2;",
    "moves": [
      [
        "Furina",
        "E, рывок, N1 при необходимости, Q"
      ],
      [
        "Escoffier",
        "E, Q в последующих кругах"
      ],
      [
        "Mika",
        "Q в первом круге, hE"
      ],
      [
        "Eula",
        "E, Q, N4, hE, пауза, N4, рывок, N2"
      ],
      [
        "Mika",
        "N1 для частиц Фавония при необходимости"
      ],
      [
        "Eula",
        "N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "maxRounds": 2,
    "requiredBursts": {
      "Eula": 1,
      "Furina": 1,
      "Escoffier": 0.5,
      "Mika": 0.5
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Контроль добора частиц оружия Фавония ограничен восемью попытками; при другом оружии частицы не ожидаются. Исходная последовательность использует Q Мики только в первом круге, Q Эскофье — начиная со второго; рассчитана только на 2 круга."
  },
  {
    "id": "qa26-eula-db-furina-ororon-mika",
    "carry": "Eula",
    "role": "main",
    "members": [
      "Eula",
      "Furina",
      "Ororon",
      "Mika"
    ],
    "active": "furina",
    "link": "https://db.kqm.gg/db/GwjcrpD7Wbqp",
    "author": "KQM Sim DB — адаптация",
    "title": "Эола: Фурина, Оророн, Мика",
    "body": "furina skill,dash,attack,burst; if !.furina.mods.favonius-cd { furina attack; } ororon burst,skill; mika burst,skill; if !.mika.mods.favonius-cd { mika attack; } eula skill; if !.eula.burst.ready { eula attack; } eula burst,walk,attack:4,skill[hold=1],walk[f=11],attack:4,dash,attack:2; for let feed=0; feed<8; feed=feed+1 { if (.mika.weapon == .keys.weapon.favlance && !.mika.mods.favonius-cd) || .eula.swap.cd { mika attack; } } eula attack:2;",
    "moves": [
      [
        "Furina",
        "E, рывок, N1, Q"
      ],
      [
        "Ororon",
        "Q, E"
      ],
      [
        "Mika",
        "Q, E, N1 при необходимости"
      ],
      [
        "Eula",
        "E, Q, N4, hE, пауза, N4, рывок, N2"
      ],
      [
        "Mika",
        "N1 для частиц Фавония при необходимости"
      ],
      [
        "Eula",
        "N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Eula": 1,
      "Furina": 1,
      "Mika": 1,
      "Ororon": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Контроль добора частиц оружия Фавония ограничен восемью попытками; при другом оружии частицы не ожидаются."
  },
  {
    "id": "qa26-eula-db-furina-rosaria-mika",
    "carry": "Eula",
    "role": "main",
    "members": [
      "Eula",
      "Furina",
      "Rosaria",
      "Mika"
    ],
    "active": "furina",
    "link": "https://db.kqm.gg/db/kFWGQWhqkKdk",
    "author": "KQM Sim DB — адаптация",
    "title": "Эола: Фурина, Розария, Мика",
    "body": "furina skill,dash,burst; rosaria skill; for let feedr0=0; feedr0<8; feedr0=feedr0+1 { if .rosaria.weapon == .keys.weapon.favlance && !.rosaria.mods.favonius-cd { rosaria attack; } } eula skill,attack; mika burst; rosaria burst; mika skill,attack; eula attack,burst,walk,attack:4,skill[hold=1],walk[f=11],attack:4,dash,attack:2; rosaria skill; for let feedr1=0; feedr1<8; feedr1=feedr1+1 { if .rosaria.weapon == .keys.weapon.favlance && !.rosaria.mods.favonius-cd { rosaria attack; } } eula attack:2,dash,attack:2;",
    "moves": [
      [
        "Furina",
        "E, рывок, Q"
      ],
      [
        "Rosaria",
        "E и N для частиц Фавония"
      ],
      [
        "Eula",
        "E, N1"
      ],
      [
        "Mika",
        "Q"
      ],
      [
        "Rosaria",
        "Q"
      ],
      [
        "Mika",
        "E, N1"
      ],
      [
        "Eula",
        "N1, Q, N4 hE N4, рывок N2"
      ],
      [
        "Rosaria",
        "E и N для частиц"
      ],
      [
        "Eula",
        "N2, рывок N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Eula": 1,
      "Furina": 1,
      "Mika": 1,
      "Rosaria": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Контроль добора частиц оружия Фавония ограничен восемью попытками; при другом оружии частицы не ожидаются."
  },
  {
    "id": "qa26-eula-layla-kqm",
    "carry": "Eula",
    "role": "main",
    "members": [
      "Eula",
      "Fischl",
      "Rosaria",
      "Layla"
    ],
    "active": "fischl",
    "link": "https://keqingmains.com/q/layla-quickguide/",
    "author": "KQM — адаптация",
    "title": "Эола: Фишль, Розария, Лайла",
    "body": "if !i { fischl skill; } else { if .fischl.burst.ready { fischl burst; } } rosaria skill; eula skill,attack; layla attack; if .layla.burst.ready { layla burst; } layla skill; if .rosaria.burst.ready { rosaria burst; } if .eula.burst.ready { eula burst; } eula attack:4,skill[hold=1],attack:4; rosaria skill; eula attack:4;",
    "moves": [
      [
        "Fischl",
        "E в первом круге, Q далее по готовности"
      ],
      [
        "Rosaria",
        "E"
      ],
      [
        "Eula",
        "E, N1"
      ],
      [
        "Layla",
        "N1, Q, E"
      ],
      [
        "Rosaria",
        "Q"
      ],
      [
        "Eula",
        "Q, N4, hE, N4"
      ],
      [
        "Rosaria",
        "E"
      ],
      [
        "Eula",
        "N4"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Eula": 1,
      "Rosaria": 1,
      "Layla": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-itto-xilo-yelan-xq",
    "carry": "AratakiItto",
    "role": "main",
    "members": [
      "AratakiItto",
      "Xilonen",
      "Yelan",
      "Xingqiu"
    ],
    "active": "xilonen",
    "link": "https://keqingmains.com/q/itto-quickguide/",
    "author": "KQM — адаптация",
    "title": "Итто: Шилонен, Е Лань, Син Цю",
    "body": "xilonen skill,attack:2; if .xilonen.burst.ready { xilonen burst; } xingqiu skill,dash; if .xingqiu.burst.ready { xingqiu burst; } xingqiu attack; if .yelan.burst.ready { yelan burst; } yelan skill,attack; xilonen skill,attack:2;aratakiitto attack; if .aratakiitto.burst.ready { aratakiitto burst[prestack=1]; } aratakiitto attack,skill,attack:2,charge:5,attack:4,charge:5,skill[travel=0],charge;",
    "moves": [
      [
        "Xilonen",
        "E N2 Q"
      ],
      [
        "Xingqiu",
        "E рывок Q N1"
      ],
      [
        "Yelan",
        "Q E N1"
      ],
      [
        "Xilonen",
        "E N2"
      ],
      [
        "AratakiItto",
        "N1Q, N1 E N2, C4F, N4, C4F, E F"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "AratakiItto": 1,
      "Xilonen": 1,
      "Yelan": 1,
      "Xingqiu": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Вариант с двумя Гео, последовательность C0."
  },
  {
    "id": "qa26-itto-xilo-furina-xq",
    "carry": "AratakiItto",
    "role": "main",
    "members": [
      "AratakiItto",
      "Xilonen",
      "Furina",
      "Xingqiu"
    ],
    "active": "xilonen",
    "link": "https://keqingmains.com/q/itto-quickguide/",
    "author": "KQM — адаптация",
    "title": "Итто: Шилонен, Фурина, Син Цю",
    "body": "xilonen skill,attack:2; if .xilonen.burst.ready { xilonen burst; } furina skill,dash; if .furina.burst.ready { furina burst; } xingqiu skill,dash; if .xingqiu.burst.ready { xingqiu burst; } xilonen skill,attack:2;aratakiitto attack; if .aratakiitto.burst.ready { aratakiitto burst[prestack=1]; } aratakiitto attack,skill,attack:2,charge:5,attack:4,charge:5,skill[travel=0],charge;",
    "moves": [
      [
        "Xilonen",
        "E N2 Q"
      ],
      [
        "Furina",
        "E рывок Q"
      ],
      [
        "Xingqiu",
        "E рывок Q"
      ],
      [
        "Xilonen",
        "E N2"
      ],
      [
        "AratakiItto",
        "N1Q, N1 E N2, C4F, N4, C4F, E F"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "AratakiItto": 1,
      "Xilonen": 1,
      "Furina": 1,
      "Xingqiu": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Вариант с двумя Гео, последовательность C0."
  },
  {
    "id": "qa26-itto-xilo-furina-yelan-guarded",
    "carry": "AratakiItto",
    "role": "main",
    "members": [
      "AratakiItto",
      "Xilonen",
      "Furina",
      "Yelan"
    ],
    "active": "xilonen",
    "link": "https://keqingmains.com/q/itto-quickguide/",
    "author": "KQM — адаптация",
    "title": "Итто: Шилонен, Фурина, Е Лань",
    "body": "xilonen skill,attack:2; if .xilonen.burst.ready { xilonen burst; } furina skill,dash; if .furina.burst.ready { furina burst; } if .yelan.burst.ready { yelan burst; } yelan skill,attack;xilonen skill,attack:2;aratakiitto attack; if .aratakiitto.burst.ready { aratakiitto burst[prestack=1]; } aratakiitto attack,skill,attack:2,charge:5,attack:4,charge:5,skill[travel=0],charge;",
    "moves": [
      [
        "Xilonen",
        "E N2 Q"
      ],
      [
        "Furina",
        "E, рывок Q"
      ],
      [
        "Yelan",
        "Q E N1"
      ],
      [
        "Xilonen",
        "E N2"
      ],
      [
        "AratakiItto",
        "N1Q, N1 E N2, C4F, N4, C4F, E F"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 21,
    "requiredBursts": {
      "AratakiItto": 1,
      "Xilonen": 1,
      "Furina": 1,
      "Yelan": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Проверка всех необходимых ульт, без автоматического ожидания энергии."
  },
  {
    "id": "qa26-itto-xilo-furina-bennett-guarded",
    "carry": "AratakiItto",
    "role": "main",
    "members": [
      "AratakiItto",
      "Xilonen",
      "Furina",
      "Bennett"
    ],
    "active": "xilonen",
    "link": "https://keqingmains.com/q/itto-quickguide/",
    "author": "KQM — адаптация",
    "title": "Итто: Шилонен, Фурина, Беннет",
    "body": "xilonen skill,attack:2;bennett skill;if .xilonen.burst.ready { xilonen burst; } furina skill,dash;if .furina.burst.ready { furina burst; } bennett skill;if .bennett.burst.ready { bennett burst; } xilonen skill,attack:2;aratakiitto attack; if .aratakiitto.burst.ready { aratakiitto burst[prestack=1]; } aratakiitto attack,skill,attack:2,charge:5,attack:4,charge:5,skill[travel=0],charge;",
    "moves": [
      [
        "Xilonen",
        "E N2"
      ],
      [
        "Bennett",
        "E"
      ],
      [
        "Xilonen",
        "Q"
      ],
      [
        "Furina",
        "E, рывок Q"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Xilonen",
        "E N2"
      ],
      [
        "AratakiItto",
        "N1Q, N1 E N2, C4F, N4, C4F, E F"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 21,
    "requiredBursts": {
      "AratakiItto": 1,
      "Xilonen": 1,
      "Furina": 1,
      "Bennett": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-lyney-xilo-emilie-bennett",
    "carry": "Lyney",
    "role": "main",
    "members": [
      "Lyney",
      "Xilonen",
      "Emilie",
      "Bennett"
    ],
    "active": "lyney",
    "link": "https://db.kqm.gg/db/bKrrtbJLfL6k",
    "author": "KQM Sim DB — адаптация",
    "title": "Лини: Шилонен, Эмилия, Беннет",
    "body": "lyney aim; if i && .emilie.burst.ready { emilie burst; } else { emilie skill,attack;} xilonen skill,attack:2; bennett skill; if !.bennett.burst.ready { wait(45); } if .bennett.burst.ready { bennett burst; } lyney aim:4; if .lyney.burst.ready { lyney burst; delay(11); lyney skill; } else { lyney aim; } lyney skill;",
    "moves": [
      [
        "Lyney",
        "C"
      ],
      [
        "Emilie",
        "E N1 или Q по готовности после первого круга"
      ],
      [
        "Xilonen",
        "E N2"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Lyney",
        "4C; Q с ранней отменой или C; E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Bennett": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Обязательные Q проверяются в каждом круге. Частицы Беннета ожидаются не более 45 кадров, если Q ещё не готова."
  },
  {
    "id": "qa26-lyney-chev-fischl-nicole-final",
    "carry": "Lyney",
    "role": "main",
    "members": [
      "Lyney",
      "Chevreuse",
      "Fischl",
      "Nicole"
    ],
    "active": "fischl",
    "link": "https://db.kqm.gg/db/pQfTHHM8mTcr",
    "author": "KQM Sim DB — адаптация",
    "title": "Лини: Шеврёз, Фишль, Николь",
    "body": "if .fischl.skill.ready { fischl skill,attack;} else { fischl attack:2,burst;} if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1];nicole skill,attack;lyney aim:3;if .lyney.burst.ready { lyney burst;delay(11);lyney skill;} else { lyney aim;} lyney aim;if i < 1 { lyney skill,aim;} else { lyney aim,skill;}",
    "moves": [
      [
        "Fischl",
        "E N1 или N2 Q"
      ],
      [
        "Chevreuse",
        "Q, hE"
      ],
      [
        "Nicole",
        "E N1"
      ],
      [
        "Lyney",
        "3C, Q с отменой, C; финальный круг — C и E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 75,
    "requiredBursts": {
      "Lyney": 1,
      "Chevreuse": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-kinich-thoma-emilie-bennett-db",
    "carry": "Kinich",
    "role": "main",
    "members": [
      "Kinich",
      "Thoma",
      "Emilie",
      "Bennett"
    ],
    "active": "thoma",
    "link": "https://db.kqm.gg/db/HfjkKKz8zNHz",
    "author": "KQM Sim DB — адаптация",
    "title": "Кинич: Тома, Эмилия, Беннет",
    "body": "thoma skill,attack; if .thoma.burst.ready { thoma burst; } thoma attack; bennett skill; if .bennett.burst.ready { bennett burst; } if i && .emilie.burst.ready { emilie burst; } else { emilie skill,attack; } kinich skill[hold=1]; for let c=0; c<5; c=c+1 { if .kinich.nightsoul.state { kinich attack[direction=1]; if .kinich.nightsoul.state { kinich attack[direction=1]; } while .kinich.nightsoul.points <20 && .kinich.nightsoul.state { wait(1); } if .kinich.nightsoul.state { kinich skill[hold=1]; } } } if .kinich.burst.ready { kinich burst; } bennett skill,dash;",
    "moves": [
      [
        "Thoma",
        "E N1 Q N1"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Emilie",
        "E N1 или Q после первого круга"
      ],
      [
        "Kinich",
        "hE, до 5 пушек в стойке, Q по готовности"
      ],
      [
        "Bennett",
        "E, рывок"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Bennett": 1,
      "Thoma": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-kinich-lauma-emilie-bennett-guarded",
    "carry": "Kinich",
    "role": "main",
    "members": [
      "Kinich",
      "Lauma",
      "Emilie",
      "Bennett"
    ],
    "active": "kinich",
    "link": "https://db.kqm.gg/db/8WT6tcQzTkLQ",
    "author": "KQM Sim DB — адаптация",
    "title": "Кинич: Лаума, Эмилия, Беннет",
    "body": "if i > 0 && .emilie.burst.ready {emilie burst, skill;} else {emilie attack, skill;} bennett skill, dash; if .bennett.burst.ready {bennett burst;} lauma skill[hold=0]; kinich skill; while .kinich.nightsoul.state && .kinich.nightsoul.duration>90 {kinich attack[direction=1]:2; while .kinich.nightsoul.points < 20 && .kinich.nightsoul.state {wait(1);} if .kinich.nightsoul.state && .kinich.nightsoul.duration>33 {kinich skill[hold=1];}} if .kinich.burst.ready {kinich burst;} bennett skill,dash,attack:2;",
    "moves": [
      [
        "Emilie",
        "N1 E или Q E"
      ],
      [
        "Bennett",
        "E, рывок Q"
      ],
      [
        "Lauma",
        "Короткая E"
      ],
      [
        "Kinich",
        "E, N2 и пушка при 20 очках, только в стойке, Q по готовности"
      ],
      [
        "Bennett",
        "E, рывок N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Bennett": 1,
      "Kinich": 0.5
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-kinich-mav-emilie-bennett-guarded",
    "carry": "Kinich",
    "role": "main",
    "members": [
      "Kinich",
      "Emilie",
      "Mavuika",
      "Bennett"
    ],
    "active": "kinich",
    "link": "https://keqingmains.com/q/kinich-quickguide/",
    "author": "KQM — адаптация",
    "title": "Кинич: Мавуика, Эмилия, Беннет",
    "body": "if i && .emilie.burst.ready {emilie burst;} else {emilie skill;} if .mavuika.fightingspirit>=100 {mavuika burst;} mavuika skill,dash; if .bennett.burst.ready {bennett burst;} bennett skill;kinich skill[hold=1]; for let c=0;c<5;c=c+1 {if .kinich.nightsoul.state && .kinich.nightsoul.duration>90 {kinich attack[direction=1]:2; while .kinich.nightsoul.points <20 && .kinich.nightsoul.state {wait(1);} if .kinich.nightsoul.state && .kinich.nightsoul.duration>33 {kinich skill[hold=1]; if c==0 && .kinich.burst.ready {kinich burst;} } }}",
    "moves": [
      [
        "Emilie",
        "E/Q по готовности"
      ],
      [
        "Mavuika",
        "Q при ≥100 боевого духа, E, рывок"
      ],
      [
        "Bennett",
        "Q E"
      ],
      [
        "Kinich",
        "hE, N2 и пушка при 20 очках (в стойке); Q после первой пушки по готовности"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Kinich": 0.5,
      "Emilie": 0.5,
      "Mavuika": 1,
      "Bennett": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-chasca-furina-esco-bennett",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Furina",
      "Escoffier",
      "Bennett"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/chasca-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Фурина, Эскофье, Беннет",
    "body": "furina skill,dash; if .furina.burst.ready { furina burst; } escoffier skill; if .escoffier.burst.ready { escoffier burst; } bennett skill; if .bennett.burst.ready { bennett burst; } chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } bennett skill;",
    "moves": [
      [
        "Furina",
        "E рывок Q"
      ],
      [
        "Escoffier",
        "E Q по готовности"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Chasca",
        "E, 4 полных заряженных залпа; Q по готовности или короткий залп"
      ],
      [
        "Bennett",
        "E для частиц"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 82,
    "requiredBursts": {
      "Furina": 1,
      "Bennett": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Комбо C0: полный и короткий залп с проверкой Q."
  },
  {
    "id": "qa26-chasca-furina-esco-citlali",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Furina",
      "Escoffier",
      "Citlali"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/chasca-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Фурина, Эскофье, Ситлали",
    "body": "furina skill,dash; if .furina.burst.ready { furina burst; } citlali skill; escoffier skill; if .escoffier.burst.ready { escoffier burst; } chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } ",
    "moves": [
      [
        "Furina",
        "E рывок Q"
      ],
      [
        "Citlali",
        "E"
      ],
      [
        "Escoffier",
        "E Q"
      ],
      [
        "Chasca",
        "E, 4 полных заряженных залпа; Q по готовности или короткий залп"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 82,
    "requiredBursts": {
      "Furina": 1,
      "Escoffier": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Комбо C0: полный и короткий залп с проверкой Q."
  },
  {
    "id": "qa26-chasca-citlali-esco-bennett",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Citlali",
      "Escoffier",
      "Bennett"
    ],
    "active": "escoffier",
    "link": "https://keqingmains.com/q/chasca-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Ситлали, Эскофье, Беннет",
    "body": "escoffier skill; if .escoffier.burst.ready { escoffier burst; } bennett skill; if .bennett.burst.ready { bennett burst; } bennett attack; citlali skill; if .citlali.burst.ready { citlali burst; } chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } bennett skill;",
    "moves": [
      [
        "Escoffier",
        "E Q по готовности"
      ],
      [
        "Bennett",
        "E Q N1"
      ],
      [
        "Citlali",
        "E Q"
      ],
      [
        "Chasca",
        "E, 4 полных заряженных залпа; Q по готовности или короткий залп"
      ],
      [
        "Bennett",
        "E для частиц"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 82,
    "requiredBursts": {
      "Citlali": 1,
      "Bennett": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Комбо C0: полный и короткий залп с проверкой Q."
  },
  {
    "id": "qa26-chasca-mav-iansan-citlali-ecq",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Mavuika",
      "Iansan",
      "Citlali"
    ],
    "active": "mavuika",
    "link": "https://keqingmains.com/q/iansan-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Мавуика, Иансан, Ситлали",
    "body": "mavuika skill; iansan skill,charge; if .iansan.burst.ready { iansan burst; } citlali skill; if .citlali.burst.ready { citlali burst; } if .mavuika.fightingspirit>=100 && .mavuika.burst.ready { mavuika burst; } chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } ",
    "moves": [
      [
        "Mavuika",
        "E"
      ],
      [
        "Iansan",
        "E C Q"
      ],
      [
        "Citlali",
        "E Q"
      ],
      [
        "Mavuika",
        "Q при готовности"
      ],
      [
        "Chasca",
        "E, 4 полных заряженных залпа; Q по готовности или короткий залп"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 82,
    "requiredBursts": {
      "Iansan": 1,
      "Citlali": 1,
      "Mavuika": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Комбо C0: полный и короткий залп с проверкой Q. Состав из гайда Mobalytics Часки, последовательность E C Q Иансан адаптирована по KQM."
  },
  {
    "id": "qa26-chasca-furina-iansan-bennett",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Furina",
      "Iansan",
      "Bennett"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/iansan-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Фурина, Иансан, Беннет",
    "body": "furina skill,dash; if .furina.burst.ready { furina burst; } bennett skill; if .bennett.burst.ready { bennett burst; } bennett attack; iansan skill,charge; if .iansan.burst.ready { iansan burst; } chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } bennett skill;",
    "moves": [
      [
        "Furina",
        "E рывок Q"
      ],
      [
        "Bennett",
        "E Q N1"
      ],
      [
        "Iansan",
        "E C Q"
      ],
      [
        "Chasca",
        "E, 4 полных заряженных залпа; Q по готовности или короткий залп"
      ],
      [
        "Bennett",
        "E для частиц"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 82,
    "requiredBursts": {
      "Furina": 1,
      "Bennett": 1,
      "Iansan": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Комбо C0: полный и короткий залп с проверкой Q."
  },
  {
    "id": "qa26-chasca-furina-xilo-bennett",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Furina",
      "Xilonen",
      "Bennett"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/chasca-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Фурина, Шилонен, Беннет",
    "body": "if !i { furina skill; } xilonen skill,attack:2; if .xilonen.burst.ready { xilonen burst; }  if i { furina skill; } furina dash; if .furina.burst.ready { furina burst; } bennett skill; if .bennett.burst.ready { bennett burst; } bennett attack;xilonen attack,skill,attack:2; chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } ",
    "moves": [
      [
        "Furina",
        "E в первом круге"
      ],
      [
        "Xilonen",
        "E N2 Q"
      ],
      [
        "Furina",
        "E в следующих кругах, рывок Q"
      ],
      [
        "Bennett",
        "E Q N1"
      ],
      [
        "Xilonen",
        "N1 E N2"
      ],
      [
        "Chasca",
        "E, 4 полных заряженных залпа; Q по готовности или короткий залп"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 82,
    "requiredBursts": {
      "Furina": 1,
      "Bennett": 1,
      "Xilonen": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Комбо C0: полный и короткий залп с проверкой Q."
  },
  {
    "id": "qa26-chasca-citlali-rosaria-bennett",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Citlali",
      "Rosaria",
      "Bennett"
    ],
    "active": "rosaria",
    "link": "https://keqingmains.com/q/chasca-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Ситлали, Розария, Беннет",
    "body": "rosaria skill; if .rosaria.burst.ready { rosaria burst; } bennett skill; if .bennett.burst.ready { bennett burst; } bennett attack; citlali skill; if .citlali.burst.ready { citlali burst; } chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } bennett skill;",
    "moves": [
      [
        "Rosaria",
        "E Q"
      ],
      [
        "Bennett",
        "E Q N1"
      ],
      [
        "Citlali",
        "E Q"
      ],
      [
        "Chasca",
        "E, 4 полных заряженных залпа; Q по готовности или короткий залп"
      ],
      [
        "Bennett",
        "E для частиц"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 82,
    "requiredBursts": {
      "Rosaria": 1,
      "Bennett": 1,
      "Citlali": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре. Комбо C0: полный и короткий залп с проверкой Q."
  },
  {
    "id": "qa26-chasca-mona-mav-nicole-guarded",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Mona",
      "Mavuika",
      "Nicole"
    ],
    "active": "mavuika",
    "link": "https://db.kqm.gg/db/7z9tWWm7tD6p",
    "author": "KQM Sim DB — адаптация",
    "title": "Часка: Мона, Мавуика, Николь",
    "body": "if i == 0 || i == 2 { if .nicole.burst.ready {nicole burst;} nicole skill;} else {nicole attack,skill;} mona skill;if .mona.burst.ready {mona burst;} mona attack; mavuika skill;if .mavuika.burst.ready {mavuika burst;} mavuika charge; mona attack:3; chasca skill,aim:4; if .chasca.burst.ready {chasca burst;} else {chasca aim[bullets=4];}",
    "moves": [
      [
        "Nicole",
        "Q E в первом и третьем кругах, N E в других"
      ],
      [
        "Mona",
        "E Q N1"
      ],
      [
        "Mavuika",
        "E Q C"
      ],
      [
        "Mona",
        "N3"
      ],
      [
        "Chasca",
        "E, 4 полных залпа, Q по готовности либо короткий"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Chasca": 0.5,
      "Mona": 1,
      "Mavuika": 1,
      "Nicole": 0.5
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  },
  {
    "id": "qa26-chasca-mav-bennett-citlali-funnel",
    "carry": "Chasca",
    "role": "main",
    "members": [
      "Chasca",
      "Mavuika",
      "Bennett",
      "Citlali"
    ],
    "active": "mavuika",
    "link": "https://keqingmains.com/q/citlali-quickguide/",
    "author": "KQM — адаптация",
    "title": "Часка: Мавуика, Беннет, Ситлали",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } citlali skill; if .citlali.burst.ready { citlali burst; } if .mavuika.burst.ready { mavuika burst; } chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } bennett skill,attack:2;",
    "moves": [
      [
        "Mavuika",
        "E"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Citlali",
        "E Q"
      ],
      [
        "Mavuika",
        "Q"
      ],
      [
        "Chasca",
        "E, 4 полных залпа, Q либо короткий залп"
      ],
      [
        "Bennett",
        "E N2 для частиц"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Chasca": 0.5,
      "Bennett": 1,
      "Citlali": 1,
      "Mavuika": 1
    },
    "description": "Проверенная на двух независимых сериях по 96 симуляций адаптация открытого источника; C0 основного персонажа. Расчёт использует фактический инвентарь. Не замер в игре."
  }
])
