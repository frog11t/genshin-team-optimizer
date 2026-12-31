// Verified source-derived actions; 26 Dec 2026 native paired audit. No account or gear data.
// Branches for alternating rounds repeat through the supported six-round UI.
export const qaLate20261226Rows=Object.freeze([
  {
    "id": "qa26-tartaglia-furina-xl-benn",
    "carry": "Tartaglia",
    "role": "main",
    "members": [
      "Tartaglia",
      "Furina",
      "Xiangling",
      "Bennett"
    ],
    "active": "furina",
    "link": "https://db.kqm.gg/db/qBtjhqhJzzkb",
    "author": "KQM Sim DB — адаптация",
    "title": "Тарталья: Фурина, Сян Лин, Беннет",
    "body": "furina skill,dash;if .furina.burst.ready { furina burst; } if .bennett.burst.ready { bennett burst; } bennett skill;if .xiangling.burst.ready { xiangling burst; } xiangling skill,dash; bennett skill;tartaglia attack;if .tartaglia.burst.ready { tartaglia burst; } tartaglia skill,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack,charge,dash;bennett skill;xiangling attack:2;tartaglia aim;bennett skill;",
    "moves": [
      [
        "Furina",
        "E → рывок → Q"
      ],
      [
        "Bennett",
        "Q → E"
      ],
      [
        "Xiangling",
        "Q → E → рывок"
      ],
      [
        "Bennett",
        "E"
      ],
      [
        "Tartaglia",
        "N1 → дальняя Q → E → 5×N2C с рывком → N1C с рывком"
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
        "Tartaglia",
        "Заряженный выстрел"
      ],
      [
        "Bennett",
        "E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Tartaglia": 1,
      "Furina": 1,
      "Xiangling": 1,
      "Bennett": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-tartaglia-citlali-xl-benn",
    "carry": "Tartaglia",
    "role": "driver",
    "members": [
      "Tartaglia",
      "Citlali",
      "Xiangling",
      "Bennett"
    ],
    "active": "tartaglia",
    "link": "https://db.kqm.gg/db/7cRNKMfrmWng",
    "author": "KQM Sim DB — адаптация",
    "title": "Тарталья: Ситлали, Сян Лин, Беннет",
    "body": "tartaglia aim;citlali attack,skill,attack;if .citlali.burst.ready { citlali burst; } if .bennett.burst.ready { bennett burst; } bennett skill;if .xiangling.burst.ready { xiangling burst; } xiangling skill,dash;tartaglia walk;if .tartaglia.burst.ready { tartaglia burst; } tartaglia walk[f=11],skill,attack:2,charge,jump,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge; bennett attack,skill;xiangling attack,skill,dash;tartaglia aim;bennett skill;",
    "moves": [
      [
        "Tartaglia",
        "Заряженный выстрел"
      ],
      [
        "Citlali",
        "N1 → E → N1 → Q"
      ],
      [
        "Bennett",
        "Q → E"
      ],
      [
        "Xiangling",
        "Q → E → рывок"
      ],
      [
        "Tartaglia",
        "Дальняя Q → E → 6×N2C с отменой"
      ],
      [
        "Bennett",
        "N1 → E"
      ],
      [
        "Xiangling",
        "N1 → E → рывок"
      ],
      [
        "Tartaglia",
        "Заряженный выстрел"
      ],
      [
        "Bennett",
        "E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Tartaglia": 1,
      "Citlali": 1,
      "Xiangling": 1,
      "Bennett": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. В контрольной экипировке основной урон наносила Сян Лин.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-tartaglia-fischl-xl-benn",
    "carry": "Tartaglia",
    "role": "driver",
    "members": [
      "Tartaglia",
      "Fischl",
      "Xiangling",
      "Bennett"
    ],
    "active": "bennett",
    "link": "https://db.kqm.gg/db/n6W8wpPKh9rG",
    "author": "KQM Sim DB — адаптация",
    "title": "Тарталья: Фишль, Сян Лин, Беннет",
    "body": "bennett skill;if .bennett.burst.ready { bennett burst; } fischl attack:2,skill;if .xiangling.burst.ready { xiangling burst; } xiangling skill;if .tartaglia.burst.ready { tartaglia burst; } tartaglia walk[f=6],skill,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack,charge,dash;fischl attack:2;if .fischl.burst.ready { fischl burst; } bennett attack,skill;xiangling attack:3,skill;tartaglia aim;bennett skill;xiangling attack:2;tartaglia aim:2;",
    "moves": [
      [
        "Bennett",
        "EQ"
      ],
      [
        "Fischl",
        "N2 → E"
      ],
      [
        "Xiangling",
        "QE"
      ],
      [
        "Tartaglia",
        "Дальняя Q → E → 4×N2C с рывком → N1C"
      ],
      [
        "Fischl",
        "N2 → Q"
      ],
      [
        "Bennett",
        "N1 → E"
      ],
      [
        "Xiangling",
        "N3 → E"
      ],
      [
        "Tartaglia",
        "Прицельные выстрелы между сбором энергии"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Tartaglia": 1,
      "Fischl": 1,
      "Xiangling": 1,
      "Bennett": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. В контрольной экипировке основной урон наносила Сян Лин.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-tartaglia-freeze-citlali-rq",
    "carry": "Tartaglia",
    "role": "main",
    "members": [
      "Tartaglia",
      "Furina",
      "Citlali",
      "Escoffier"
    ],
    "active": "furina",
    "link": "https://sites.google.com/view/childeguide/teams/freeze-furina/citlali",
    "author": "Childe Guide — адаптация",
    "title": "Тарталья: Фурина, Ситлали, Эскофье",
    "body": "if .furina.skill.ready { furina skill; } if .furina.burst.ready { furina burst; } if .citlali.skill.ready { citlali skill; } if .citlali.burst.ready { citlali burst; } if .escoffier.skill.ready { escoffier skill; } if .escoffier.burst.ready { escoffier burst; } if .tartaglia.skill.ready { tartaglia skill,attack:2,charge,jump,attack:2,charge,jump,attack:2,charge,jump,attack:2,charge,jump,skill;  } if .tartaglia.burst.ready { tartaglia burst; } wait(300);",
    "moves": [
      [
        "Furina",
        "EQ"
      ],
      [
        "Citlali",
        "EQ"
      ],
      [
        "Escoffier",
        "EQ"
      ],
      [
        "Tartaglia",
        "E → 4×N2C с прыжком → выход из стойки → дальняя Q"
      ],
      [
        "Tartaglia",
        "Пауза между стойками"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Tartaglia": 1,
      "Furina": 1,
      "Citlali": 1,
      "Escoffier": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-tartaglia-freeze-vody-rosa",
    "carry": "Tartaglia",
    "role": "main",
    "members": [
      "Tartaglia",
      "Escoffier",
      "Rosaria",
      "Vodyanitsa"
    ],
    "active": "escoffier",
    "link": "https://sites.google.com/view/childeguide/teams/freeze-vodyanitsa/rosaria",
    "author": "Childe Guide — адаптация",
    "title": "Тарталья: Эскофье, Розария, Водяница",
    "body": "if .escoffier.skill.ready { escoffier skill; } if .escoffier.burst.ready { escoffier burst; } if .rosaria.skill.ready { rosaria skill; } if .rosaria.burst.ready { rosaria burst; } if .vodyanitsa.skill.ready { vodyanitsa skill; } if .tartaglia.skill.ready { tartaglia skill,attack:2,charge,jump,attack:2,charge,jump,attack:2,charge,jump,attack:2,charge,jump,skill;  } if .tartaglia.burst.ready { tartaglia burst; } if .rosaria.skill.ready { rosaria skill; } rosaria attack;wait(300);",
    "moves": [
      [
        "Escoffier",
        "EQ"
      ],
      [
        "Rosaria",
        "EQ"
      ],
      [
        "Vodyanitsa",
        "E"
      ],
      [
        "Tartaglia",
        "E → 4×N2C с прыжком → выход из стойки → дальняя Q"
      ],
      [
        "Rosaria",
        "E → N1"
      ],
      [
        "Tartaglia",
        "Пауза между стойками"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Tartaglia": 1,
      "Escoffier": 1,
      "Rosaria": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-zibai-furina-double-xilo",
    "carry": "Zibai",
    "role": "main",
    "members": [
      "Zibai",
      "Columbina",
      "Xilonen",
      "Furina"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/zibai-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Цзы Бай: Коломбина, Шилонен, Фурина",
    "body": "if i>0 { if .xilonen.skill.ready { xilonen skill,attack:2; } if .xilonen.burst.ready { xilonen burst; } } if .furina.skill.ready { furina skill,dash; } if .furina.burst.ready { furina burst; } if i>0 { if !.columbina.skill.ready { wait(60); } if !.columbina.skill.ready { wait(90); } if !.columbina.skill.ready { wait(120); } } if .columbina.skill.ready { columbina skill; } if .columbina.burst.ready { columbina burst; } if !.xilonen.skill.ready { wait(60); } if !.xilonen.skill.ready { wait(60); } if .xilonen.skill.ready { xilonen skill,attack:2; } if !.zibai.skill.ready { wait(60); } if !.zibai.skill.ready { wait(90); } if !.zibai.skill.ready { wait(120); } if .zibai.skill.ready { zibai skill; zibai attack:4; if .zibai.skill.ready { zibai skill; } if .zibai.burst.ready { zibai attack,burst; if .zibai.skill.ready { zibai skill; } else { zibai attack:4; if .zibai.skill.ready { zibai skill; } } } else { zibai attack:4; if .zibai.skill.ready { zibai skill; } } zibai attack:4; if .zibai.skill.ready { zibai skill; } zibai attack:4; if .zibai.skill.ready { zibai skill; } } wait(36); ",
    "moves": [
      [
        "Xilonen",
        "Со второго круга E → N2 → Q"
      ],
      [
        "Furina",
        "E → рывок → Q"
      ],
      [
        "Columbina",
        "E и Q"
      ],
      [
        "Xilonen",
        "E → N2"
      ],
      [
        "Zibai",
        "E → N4E → N1QE при готовности или N4E → ещё два N4E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 60,
    "requiredBursts": {
      "Columbina": 1,
      "Furina": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-zibai-yelan-xilo",
    "carry": "Zibai",
    "role": "main",
    "members": [
      "Zibai",
      "Columbina",
      "Yelan",
      "Xilonen"
    ],
    "active": "yelan",
    "link": "https://gamewith.net/genshin-impact/article/show/72186",
    "author": "GameWith — адаптация",
    "title": "Цзы Бай: Коломбина, Е Лань, Шилонен",
    "body": "yelan skill; if .yelan.burst.ready { yelan burst; } yelan attack; if i>0 { if .xilonen.burst.ready { xilonen burst; } } xilonen skill,attack:2; columbina skill;if .columbina.burst.ready { columbina burst; } if !.zibai.skill.ready {wait(60);} if !.zibai.skill.ready {wait(90);} if .zibai.skill.ready { zibai skill; zibai attack:4; if .zibai.skill.ready {zibai skill;} if .zibai.burst.ready {zibai attack,burst;} zibai attack:4; if .zibai.skill.ready {zibai skill;} zibai attack:4; if .zibai.skill.ready {zibai skill;} zibai attack:4; if .zibai.skill.ready {zibai skill;} } wait(36);",
    "moves": [
      [
        "Yelan",
        "E → Q → N1"
      ],
      [
        "Xilonen",
        "Q после первого круга → E → N2"
      ],
      [
        "Columbina",
        "EQ"
      ],
      [
        "Zibai",
        "E → N4E → Q при готовности → 3×N4E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Columbina": 1,
      "Yelan": 1,
      "Xilonen": 0.5,
      "Zibai": 0.5
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-zibai-diona-gorou",
    "carry": "Zibai",
    "role": "main",
    "members": [
      "Zibai",
      "Columbina",
      "Diona",
      "Gorou"
    ],
    "active": "columbina",
    "link": "https://gamewith.net/genshin-impact/article/show/72186",
    "author": "GameWith — адаптация",
    "title": "Цзы Бай: Коломбина, Диона, Горо",
    "body": "if .columbina.skill.ready { columbina skill; } if .columbina.burst.ready { columbina burst; } if .diona.skill.ready { diona skill[hold=1]; } if .diona.burst.ready { diona burst; } if .gorou.skill.ready { gorou skill; } if .gorou.burst.ready { gorou burst; } if .zibai.skill.ready {zibai skill; zibai attack:4; if !.zibai.skill.ready { wait(15); } if !.zibai.skill.ready { zibai attack; } if !.zibai.skill.ready { wait(30); } if .zibai.skill.ready {zibai skill;} if .zibai.burst.ready { zibai attack,burst; } zibai attack:4; if !.zibai.skill.ready { wait(15); } if !.zibai.skill.ready { zibai attack; } if !.zibai.skill.ready { wait(30); } if .zibai.skill.ready {zibai skill;} zibai attack:4; if !.zibai.skill.ready { wait(15); } if !.zibai.skill.ready { zibai attack; } if !.zibai.skill.ready { wait(30); } if .zibai.skill.ready {zibai skill;} zibai attack:4; if !.zibai.skill.ready { wait(15); } if !.zibai.skill.ready { zibai attack; } if !.zibai.skill.ready { wait(30); } if .zibai.skill.ready {zibai skill;} } wait(180);",
    "moves": [
      [
        "Columbina",
        "EQ"
      ],
      [
        "Diona",
        "Удержание E → Q"
      ],
      [
        "Gorou",
        "EQ"
      ],
      [
        "Zibai",
        "E → четыре N4E; Q после первой серии при готовности. Учитывается откат E."
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Columbina": 0.5,
      "Diona": 0.5,
      "Gorou": 0.5,
      "Zibai": 0.5
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-venti-nicole-bennett",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Venti",
      "Nicole",
      "Bennett"
    ],
    "active": "bennett",
    "link": "https://keqingmains.com/q/varka-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Варка: Венти, Николь, Беннет",
    "body": "if .bennett.skill.ready { bennett skill; } if .bennett.burst.ready { bennett burst; } if .venti.skill.ready { venti skill; } if .venti.burst.ready { venti burst; } venti attack:2; if .nicole.skill.ready { nicole skill; } if .nicole.burst.ready { nicole burst; } varka skill,attack,charge,walk,attack:4; if .varka.skill.ready { varka skill; } varka attack,charge,walk,attack,charge,walk,attack,charge,walk,attack; if .varka.skill.ready { varka skill; } varka attack;",
    "moves": [
      [
        "Bennett",
        "EQ"
      ],
      [
        "Venti",
        "EQ → N2"
      ],
      [
        "Nicole",
        "EQ"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → 3×N1C с шагом → N1E → N1"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Venti": 1,
      "Nicole": 1,
      "Bennett": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-odette-cryo-venti",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Odette",
      "TravelerCryo",
      "Venti"
    ],
    "active": "odette",
    "link": "https://gamewith.net/genshin-impact/article/show/72975",
    "author": "GameWith — адаптация",
    "title": "Варка: Одетта, Крио Путешественник, Венти",
    "body": "odette skill,skill; if i == 0 { travelercryo skill; } else { travelercryo skill,attack,charge; if .travelercryo.burst.ready { travelercryo burst; } } if .venti.skill.ready { venti skill; } if .venti.burst.ready { venti burst; } venti attack:2;varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;",
    "moves": [
      [
        "Odette",
        "Два E"
      ],
      [
        "TravelerCryo",
        "E; со второго круга E → N1C → Q"
      ],
      [
        "Venti",
        "EQ → N2"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Venti": 1,
      "TravelerCryo": 0.75
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. В первом круге Q Путешественника не используется, со второго обязательна: число ульт соответствует выбранным 2–6 кругам.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-esco-odette-venti",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Escoffier",
      "Odette",
      "Venti"
    ],
    "active": "escoffier",
    "link": "https://mobalytics.gg/genshin-impact/characters/varka-build-guide",
    "author": "Mobalytics — адаптация",
    "title": "Варка: Эскофье, Одетта, Венти",
    "body": "if .escoffier.burst.ready { escoffier burst; } if .escoffier.skill.ready { escoffier skill; } odette skill,skill;if .venti.skill.ready { venti skill; } if .venti.burst.ready { venti burst; } venti attack:2;varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;",
    "moves": [
      [
        "Escoffier",
        "Q при готовности → E"
      ],
      [
        "Odette",
        "Два E"
      ],
      [
        "Venti",
        "EQ → N2"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Venti": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-odette-prune-cryo",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Odette",
      "Prune",
      "TravelerCryo"
    ],
    "active": "travelercryo",
    "link": "https://keqingmains.com/q/varka-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Варка: Одетта, Прюна, Крио Путешественник",
    "body": "if i == 0 { travelercryo skill; } else { travelercryo skill,attack,charge; if .travelercryo.burst.ready { travelercryo burst; } } if .prune.skill.ready { prune skill; } if .prune.burst.ready { prune burst; } prune walk[f=30];odette skill,skill;varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;",
    "moves": [
      [
        "TravelerCryo",
        "E; со второго круга E → N1C → Q"
      ],
      [
        "Prune",
        "EQ → пауза 0,5 с"
      ],
      [
        "Odette",
        "Два E"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Prune": 1,
      "TravelerCryo": 0.75
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. В первом круге Q Путешественника не используется, со второго обязательна: число ульт соответствует выбранным 2–6 кругам.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-vody-venti-mona-kqm-21s",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Vodyanitsa",
      "Venti",
      "Mona"
    ],
    "active": "vodyanitsa",
    "link": "https://keqingmains.com/q/varka-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Варка: Водяница, Венти, Мона",
    "body": "if .vodyanitsa.skill.ready { vodyanitsa skill; } if .venti.skill.ready { venti skill; } if .venti.burst.ready { venti burst; } venti attack:2;if .mona.burst.ready { mona burst; } mona attack;if .mona.skill.ready { mona skill; } mona attack:3;varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;wait(180);",
    "moves": [
      [
        "Vodyanitsa",
        "E"
      ],
      [
        "Venti",
        "EQ → N2"
      ],
      [
        "Mona",
        "Q → N1 → E → N3"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ],
      [
        "Varka",
        "Пауза 3 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Venti": 1,
      "Mona": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Для передачи баффа у проверенной Моны использовался Эпос о драконоборцах; наличие проверяет подбор.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-vody-prune-mona",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Vodyanitsa",
      "Prune",
      "Mona"
    ],
    "active": "vodyanitsa",
    "link": "https://keqingmains.com/q/varka-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Варка: Водяница, Прюна, Мона",
    "body": "if .vodyanitsa.skill.ready { vodyanitsa skill; } if .prune.skill.ready { prune skill; } if .prune.burst.ready { prune burst; } prune walk[f=30];if .mona.burst.ready { mona burst; } mona attack;if .mona.skill.ready { mona skill; } mona attack:3;varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;wait(180);",
    "moves": [
      [
        "Vodyanitsa",
        "E"
      ],
      [
        "Prune",
        "EQ → пауза 0,5 с"
      ],
      [
        "Mona",
        "Q → N1 → E → N3"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ],
      [
        "Varka",
        "Пауза 3 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Prune": 1,
      "Mona": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-iansan-venti-fischl-21s",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Iansan",
      "Venti",
      "Fischl"
    ],
    "active": "iansan",
    "link": "https://keqingmains.com/q/varka-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Варка: Иансан, Венти, Фишль",
    "body": "if i == 1 || i == 3 || i == 5 { if .fischl.burst.ready { fischl burst; } } if .iansan.skill.ready { iansan skill; } if .iansan.burst.ready { iansan burst; } if i == 0 || i == 2 || i == 4 { fischl skill; } if .venti.burst.ready { venti burst; } if .venti.skill.ready { venti skill; } venti attack:2;varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;if .venti.skill.ready { venti skill; } venti attack;wait(240);",
    "moves": [
      [
        "Fischl",
        "Q на чётном круге"
      ],
      [
        "Iansan",
        "EQ"
      ],
      [
        "Fischl",
        "E на нечётном круге"
      ],
      [
        "Venti",
        "QE → N2"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ],
      [
        "Venti",
        "E → N1 → пауза 4 с"
      ]
    ],
    "distance": 2.4,
    "maxRounds": 6,
    "settleFrames": 100,
    "requiredBursts": {
      "Iansan": 1,
      "Venti": 1,
      "Fischl": 0.5
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Фишль ставит Оза через E на нечётных кругах, через Q на чётных; исходная последовательность расписана до шести кругов.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-vody-prune-furina",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Vodyanitsa",
      "Prune",
      "Furina"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/varka-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Варка: Водяница, Прюна, Фурина",
    "body": "furina skill,dash;if .furina.burst.ready { furina burst; } if .prune.skill.ready { prune skill; } if .prune.burst.ready { prune burst; } prune walk[f=30];if .vodyanitsa.skill.ready { vodyanitsa skill; } varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;wait(300);",
    "moves": [
      [
        "Furina",
        "E → рывок → Q"
      ],
      [
        "Prune",
        "EQ → пауза 0,5 с"
      ],
      [
        "Vodyanitsa",
        "E"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ],
      [
        "Varka",
        "Пауза 5 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Prune": 1,
      "Furina": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-varka-mona-prune-furina",
    "carry": "Varka",
    "role": "main",
    "members": [
      "Varka",
      "Mona",
      "Prune",
      "Furina"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/varka-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Варка: Мона, Прюна, Фурина",
    "body": "furina skill,dash;if .furina.burst.ready { furina burst; } if .mona.burst.ready { mona burst; } mona attack;if .prune.skill.ready { prune skill; } if .prune.burst.ready { prune burst; } prune walk[f=30];mona attack;if .mona.skill.ready { mona skill; } mona attack;varka skill,attack,charge,walk,attack:4,skill,attack:4,skill,attack;wait(180);",
    "moves": [
      [
        "Furina",
        "E → рывок → Q"
      ],
      [
        "Mona",
        "Q → N1"
      ],
      [
        "Prune",
        "EQ → пауза 0,5 с"
      ],
      [
        "Mona",
        "N1 → E → N1"
      ],
      [
        "Varka",
        "E → N1C с шагом → N4E → N4E → N1"
      ],
      [
        "Varka",
        "Пауза 3 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Prune": 1,
      "Furina": 1,
      "Mona": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-lohen-furina-esco-mona-noq",
    "carry": "Lohen",
    "role": "main",
    "members": [
      "Lohen",
      "Furina",
      "Escoffier",
      "Mona"
    ],
    "active": "furina",
    "link": "https://keqingmains.com/q/lohen-quickguide/#Freeze__Mono_Cryo",
    "author": "KQM — адаптация",
    "title": "Лоэн: Фурина, Эскофье, Мона",
    "body": "if !.furina.skill.ready { wait(70); } if !.furina.skill.ready { wait(90); } if !.furina.skill.ready { wait(120); } if !.furina.skill.ready { wait(120); } if .furina.skill.ready { furina skill,dash; } furina attack; if .furina.burst.ready { furina burst; } if .escoffier.skill.ready { escoffier skill; } if .escoffier.burst.ready { escoffier burst; } if .mona.skill.ready { mona skill; } if .mona.burst.ready { mona burst; } mona attack; if .lohen.skill.ready { lohen skill; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack,charge; lohen attack; if !.lohen.raid_ready { wait(6); } if .lohen.raid_ready { lohen skill; }  } delay(75);",
    "moves": [
      [
        "Furina",
        "E → рывок → N1 → Q"
      ],
      [
        "Escoffier",
        "EQ"
      ],
      [
        "Mona",
        "EQ → N1"
      ],
      [
        "Lohen",
        "E → 15×N1C → N1 → усиленное E при готовности"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 0,
    "requiredBursts": {
      "Furina": 1,
      "Escoffier": 1,
      "Mona": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-lohen-stellar-yae-nicole-odette",
    "carry": "Lohen",
    "role": "main",
    "members": [
      "Lohen",
      "YaeMiko",
      "Nicole",
      "Odette"
    ],
    "active": "nicole",
    "link": "https://mobalytics.gg/genshin-impact/characters/lohen-build-guide",
    "author": "Mobalytics — адаптация",
    "title": "Лоэн: Яэ Мико, Николь, Одетта",
    "body": "if .nicole.skill.ready { nicole skill; } yaemiko skill,skill,skill;odette skill,skill;lohen skill;lohen attack,charge,attack,charge;wait(8); if .lohen.burst.ready { lohen burst; } else { if .lohen.raid_ready { lohen skill; } } lohen attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } lohen attack,charge,attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } ",
    "moves": [
      [
        "Nicole",
        "E"
      ],
      [
        "YaeMiko",
        "Три E"
      ],
      [
        "Odette",
        "Два E"
      ],
      [
        "Lohen",
        "E → 2×N1C → усиленное E или Q при готовности → 4×N1C → E → 5×N1C → E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {},
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Усиление E контролируется по фактической готовности навыка.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-lohen-forward-mavuika-nicole-xilo",
    "carry": "Lohen",
    "role": "main",
    "members": [
      "Lohen",
      "Mavuika",
      "Nicole",
      "Xilonen"
    ],
    "active": "nicole",
    "link": "https://keqingmains.com/q/lohen-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Лоэн: Мавуика, Николь, Шилонен",
    "body": "if .nicole.skill.ready { nicole skill; } if .nicole.burst.ready { nicole burst; } if .mavuika.skill.ready { mavuika skill; } xilonen skill,attack:2;if .xilonen.burst.ready { xilonen burst; } lohen skill;lohen attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } lohen attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } lohen attack,charge,attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } if .mavuika.burst.ready { mavuika burst; } ",
    "moves": [
      [
        "Nicole",
        "EQ"
      ],
      [
        "Mavuika",
        "E"
      ],
      [
        "Xilonen",
        "E → N2 → Q"
      ],
      [
        "Lohen",
        "E → 2×N1C → усиленное E → 4×N1C → E → 5×N1C → E"
      ],
      [
        "Mavuika",
        "Q"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Nicole": 1,
      "Mavuika": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Усиление E контролируется по фактической готовности навыка.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-lohen-burnmelt-emilie-mavuika-nicole",
    "carry": "Lohen",
    "role": "main",
    "members": [
      "Lohen",
      "Emilie",
      "Mavuika",
      "Nicole"
    ],
    "active": "emilie",
    "link": "https://keqingmains.com/q/lohen-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Лоэн: Эмилия, Мавуика, Николь",
    "body": "if i == 0 { emilie skill; } else { if .emilie.burst.ready { emilie burst; } else { emilie skill; } } if .mavuika.burst.ready { mavuika burst; } if .mavuika.skill.ready { mavuika skill; } if .nicole.skill.ready { nicole skill; } if .nicole.burst.ready { nicole burst; } lohen skill;lohen attack,charge,attack,charge;wait(8); if .lohen.burst.ready { lohen burst; } else { if .lohen.raid_ready { lohen skill; } } lohen attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } lohen attack,charge,attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } wait(180);",
    "moves": [
      [
        "Emilie",
        "Первый E; далее Q или E"
      ],
      [
        "Mavuika",
        "Q при готовности → E"
      ],
      [
        "Nicole",
        "EQ"
      ],
      [
        "Lohen",
        "E → 2×N1C → усиленное E или Q при готовности → 4×N1C → E → 5×N1C → E"
      ],
      [
        "Lohen",
        "Пауза 3 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Nicole": 1,
      "Emilie": 0.5
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Усиление E контролируется по фактической готовности навыка.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-lohen-forward-mavuika-nicole-citlali",
    "carry": "Lohen",
    "role": "main",
    "members": [
      "Lohen",
      "Mavuika",
      "Nicole",
      "Citlali"
    ],
    "active": "nicole",
    "link": "https://keqingmains.com/q/lohen-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Лоэн: Мавуика, Николь, Ситлали",
    "body": "if .nicole.skill.ready { nicole skill; } if .nicole.burst.ready { nicole burst; } if .citlali.skill.ready { citlali skill; } if .citlali.burst.ready { citlali burst; } if .mavuika.burst.ready { mavuika burst; } if .mavuika.skill.ready { mavuika skill; } lohen skill;lohen attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } lohen attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } lohen attack,charge,attack,charge,attack,charge,attack,charge,attack,charge;wait(8); if .lohen.raid_ready { lohen skill; } ",
    "moves": [
      [
        "Nicole",
        "EQ"
      ],
      [
        "Citlali",
        "EQ"
      ],
      [
        "Mavuika",
        "QE"
      ],
      [
        "Lohen",
        "E → 2×N1C → усиленное E → 4×N1C → E → 5×N1C → E"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Nicole": 1,
      "Citlali": 1,
      "Mavuika": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Усиление E контролируется по фактической готовности навыка.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-lohen-vody-esco-mona",
    "carry": "Lohen",
    "role": "main",
    "members": [
      "Lohen",
      "Vodyanitsa",
      "Escoffier",
      "Mona"
    ],
    "active": "vodyanitsa",
    "link": "https://keqingmains.com/q/lohen-quickguide/#Freeze__Mono_Cryo",
    "author": "KQM — адаптация",
    "title": "Лоэн: Водяница, Эскофье, Мона",
    "body": "if .vodyanitsa.skill.ready { vodyanitsa skill; } if .escoffier.skill.ready { escoffier skill; } if i == 0 || i == 2 || i == 4 { if .escoffier.burst.ready { escoffier burst; } } if .mona.skill.ready { mona skill; } if .mona.burst.ready { mona burst; } mona attack; lohen skill; lohen attack,charge,attack,charge; if .lohen.burst.ready && .lohen.masterstroke { lohen burst; } else { if .lohen.raid_ready { lohen skill; } } lohen attack,charge,attack,charge,attack,charge,attack,charge; if .lohen.raid_ready { lohen skill; } lohen attack,charge,attack,charge,attack,charge,attack,charge,attack,charge; if .lohen.raid_ready { lohen skill; } wait(180);",
    "moves": [
      [
        "Vodyanitsa",
        "E"
      ],
      [
        "Escoffier",
        "E; Q на нечётных кругах"
      ],
      [
        "Mona",
        "EQ → N1"
      ],
      [
        "Lohen",
        "E → 2×N1C → усиленное E или Q при готовности → 4×N1C → E → 5×N1C → E"
      ],
      [
        "Lohen",
        "Пауза 3 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 80,
    "requiredBursts": {
      "Mona": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-linnea-col-xilo-furi-noq",
    "carry": "Linnea",
    "role": "main",
    "members": [
      "Linnea",
      "Columbina",
      "Xilonen",
      "Furina"
    ],
    "active": "linnea",
    "link": "https://keqingmains.com/q/illuga-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Линнея: Коломбина, Шилонен, Фурина",
    "body": "if .linnea.skill.ready { linnea skill; } if .furina.skill.ready { furina skill; } furina dash; if .furina.burst.ready { furina burst; } if .columbina.skill.ready { columbina skill; } if .columbina.burst.ready { columbina burst; } if .xilonen.skill.ready { xilonen skill; } xilonen attack:2; if .xilonen.burst.ready { xilonen burst; } linnea aim:8; if !.linnea.skill.ready { wait(60); } if !.linnea.skill.ready {wait(60);}",
    "moves": [
      [
        "Linnea",
        "E"
      ],
      [
        "Furina",
        "E → рывок → Q"
      ],
      [
        "Columbina",
        "EQ"
      ],
      [
        "Xilonen",
        "E → N2 → Q"
      ],
      [
        "Linnea",
        "Восемь заряженных выстрелов; пауза если E ещё на КД"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Columbina": 1,
      "Xilonen": 1,
      "Furina": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Замены союзников из GameWith; только обычный Люми, без ульты Линнеи.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-linnea-col-xilo-aino",
    "carry": "Linnea",
    "role": "main",
    "members": [
      "Linnea",
      "Columbina",
      "Xilonen",
      "Aino"
    ],
    "active": "linnea",
    "link": "https://keqingmains.com/q/illuga-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Линнея: Коломбина, Шилонен, Айно",
    "body": "if .linnea.skill.ready { linnea skill; } if .columbina.skill.ready { columbina skill; } if .columbina.burst.ready { columbina burst; } if .aino.skill.ready { aino skill; } if .aino.burst.ready { aino burst; } if .xilonen.skill.ready { xilonen skill; } xilonen attack:2; if .xilonen.burst.ready { xilonen burst; } linnea aim:8; if !.linnea.skill.ready { wait(60); } if !.linnea.skill.ready {wait(60);}",
    "moves": [
      [
        "Linnea",
        "E"
      ],
      [
        "Columbina",
        "EQ"
      ],
      [
        "Aino",
        "EQ"
      ],
      [
        "Xilonen",
        "E → N2 → Q"
      ],
      [
        "Linnea",
        "Восемь заряженных выстрелов; пауза если E ещё на КД"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Columbina": 1,
      "Xilonen": 1,
      "Aino": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Замены союзников из GameWith; только обычный Люми, без ульты Линнеи.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-linnea-col-geo-kachina",
    "carry": "Linnea",
    "role": "main",
    "members": [
      "Linnea",
      "Columbina",
      "TravelerGeo",
      "Kachina"
    ],
    "active": "columbina",
    "link": "https://keqingmains.com/q/illuga-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Линнея: Коломбина, Гео Путешественник, Качина",
    "body": "columbina skill; if i == 0 || i == 2 || i == 4 { if .columbina.burst.ready { columbina burst; } } if .kachina.skill.ready { kachina skill; } travelergeo skill[short_hold=1],dash;if .travelergeo.burst.ready { travelergeo burst; } if .linnea.skill.ready { linnea skill; } linnea aim:4;travelergeo skill[short_hold=1],dash,attack:2,charge,dash; wait(300);",
    "moves": [
      [
        "Columbina",
        "E; Q нечётных кругов"
      ],
      [
        "Kachina",
        "E"
      ],
      [
        "TravelerGeo",
        "Короткое удержание E → рывок → Q"
      ],
      [
        "Linnea",
        "E → 4 заряженных выстрела"
      ],
      [
        "TravelerGeo",
        "Короткое удержание E → рывок → N2C → рывок"
      ],
      [
        "Linnea",
        "Пауза 5 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Columbina": 0.5,
      "TravelerGeo": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Замена отсутствующего Иллуги; только обычный Люми, без ульты Линнеи.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-linnea-col-gorou-kachina",
    "carry": "Linnea",
    "role": "main",
    "members": [
      "Linnea",
      "Columbina",
      "Gorou",
      "Kachina"
    ],
    "active": "linnea",
    "link": "https://keqingmains.com/q/illuga-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Линнея: Коломбина, Горо, Качина",
    "body": "if .linnea.skill.ready { linnea skill; } columbina skill; if i == 0 || i == 2 || i == 4 { if .columbina.burst.ready { columbina burst; } } if .gorou.skill.ready { gorou skill; } if .gorou.burst.ready { gorou burst; } if .kachina.skill.ready { kachina skill; } linnea aim:4;if .gorou.skill.ready { gorou skill; } linnea aim:4; wait(300);",
    "moves": [
      [
        "Linnea",
        "E"
      ],
      [
        "Columbina",
        "E; Q нечётных кругов"
      ],
      [
        "Gorou",
        "EQ"
      ],
      [
        "Kachina",
        "E"
      ],
      [
        "Linnea",
        "Четыре заряженных выстрела"
      ],
      [
        "Gorou",
        "E"
      ],
      [
        "Linnea",
        "Четыре заряженных выстрела → пауза 5 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Columbina": 0.5,
      "Gorou": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Замена отсутствующего Иллуги; только обычный Люми, без ульты Линнеи.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-linnea-col-gorou-geo",
    "carry": "Linnea",
    "role": "main",
    "members": [
      "Linnea",
      "Columbina",
      "Gorou",
      "TravelerGeo"
    ],
    "active": "columbina",
    "link": "https://keqingmains.com/q/illuga-quickguide/#Example_Teams",
    "author": "KQM — адаптация",
    "title": "Линнея: Коломбина, Горо, Гео Путешественник",
    "body": "columbina skill; if i == 0 || i == 2 || i == 4 { if .columbina.burst.ready { columbina burst; } } if .gorou.skill.ready { gorou skill; } if .gorou.burst.ready { gorou burst; } travelergeo skill[short_hold=1],dash;if .travelergeo.burst.ready { travelergeo burst; } if .linnea.skill.ready { linnea skill; } linnea aim:4;travelergeo skill[short_hold=1],dash,attack:2,charge,dash;if .gorou.skill.ready { gorou skill; } linnea aim:2; wait(300);",
    "moves": [
      [
        "Columbina",
        "E; Q нечётных кругов"
      ],
      [
        "Gorou",
        "EQ"
      ],
      [
        "TravelerGeo",
        "Короткое удержание E → рывок → Q"
      ],
      [
        "Linnea",
        "E → 4 заряженных выстрела"
      ],
      [
        "TravelerGeo",
        "Короткое удержание E → рывок → N2C → рывок"
      ],
      [
        "Gorou",
        "E"
      ],
      [
        "Linnea",
        "Два заряженных выстрела → пауза 5 с"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 100,
    "requiredBursts": {
      "Columbina": 0.5,
      "Gorou": 1,
      "TravelerGeo": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Замена отсутствующего Иллуги; только обычный Люми, без ульты Линнеи.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-linnea-noelle-col-furi",
    "carry": "Linnea",
    "role": "driver",
    "members": [
      "Linnea",
      "Noelle",
      "Columbina",
      "Furina"
    ],
    "active": "linnea",
    "link": "https://gamewith.net/genshin-impact/article/show/73615",
    "author": "GameWith — адаптация",
    "title": "Линнея: Ноэлль, Коломбина, Фурина",
    "body": "if .linnea.skill.ready { linnea skill; } linnea attack;wait(40); furina skill,dash; if .furina.burst.ready { furina burst; } columbina skill; if .columbina.burst.ready { columbina burst; } noelle skill; if .noelle.burst.ready { noelle burst; } noelle attack:3,dash,attack:3,attack:3,dash,attack:3;furina attack:2;wait(20);noelle attack:3;",
    "moves": [
      [
        "Linnea",
        "E → N1 → пауза"
      ],
      [
        "Furina",
        "E → рывок → Q"
      ],
      [
        "Columbina",
        "EQ"
      ],
      [
        "Noelle",
        "EQ → 2×(N3 с рывком → N3)"
      ],
      [
        "Furina",
        "N2 → пауза"
      ],
      [
        "Noelle",
        "N3"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 120,
    "requiredBursts": {
      "Noelle": 1,
      "Columbina": 1,
      "Furina": 1
    },
    "description": "Адаптация указанного источника, контрольная модель C0, 2 и 4 круга; не замер в игре. Проверяйте ВЭ и экипировку при расчёте. Ноэлль исцеляет отряд и лидирует по урону в контрольной экипировке; без Q Линнеи.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  }
]);
