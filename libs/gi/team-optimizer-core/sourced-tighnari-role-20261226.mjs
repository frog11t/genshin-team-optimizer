// Source-derived native-proven rotation profiles. Trusted server-owned DSL, not user input.
export const tighnariRoleRows=Object.freeze([
  {
    "id": "guide-tigh-kuki-fischl-sucrose",
    "carry": "Tighnari",
    "role": "main",
    "members": [
      "Tighnari",
      "KukiShinobu",
      "Fischl",
      "Sucrose"
    ],
    "active": "kukishinobu",
    "link": "https://keqingmains.com/q/shinobu-quickguide/",
    "author": "KQM Guide",
    "title": "Тигнари: Синобу, Фишль и Сахароза",
    "body": "kukishinobu skill,attack; if .kukishinobu.burst.ready { kukishinobu burst; } fischl attack:2; if .fischl.skill.ready { fischl skill; } else { if .fischl.burst.ready { fischl burst; }  } sucrose skill,dash; let useTighQ=.tighnari.burst.ready; if !useTighQ { if .sucrose.burst.ready { sucrose burst; }  } sucrose attack:5; tighnari skill,aim:3; if useTighQ { if .tighnari.burst.ready { tighnari burst; }  } sucrose attack:3,dash,attack:3,charge; ",
    "moves": [
      [
        "KukiShinobu",
        "E N1 Q"
      ],
      [
        "Fischl",
        "N2 E или Q"
      ],
      [
        "Sucrose",
        "E D; Q если Q Тигнари не готова; N5"
      ],
      [
        "Tighnari",
        "E 3 заряженных, Q при готовности"
      ],
      [
        "Sucrose",
        "N3 D N3 C"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "KukiShinobu": 1
    },
    "description": "Сценарий из указанного источника, проверен двумя независимыми сериями по 96 попыток. Кто наносит больше всего личного урона, определяется текущим расчётом."
  },
  {
    "id": "guide-tigh-yae-fischl-sucrose",
    "carry": "Tighnari",
    "role": "main",
    "members": [
      "Tighnari",
      "YaeMiko",
      "Fischl",
      "Sucrose"
    ],
    "active": "yaemiko",
    "link": "https://keqingmains.com/yae/",
    "author": "KQM Guide",
    "title": "Тигнари: Яэ Мико, Фишль и Сахароза",
    "body": "let st=f(); yaemiko skill:3,attack:2; if .sucrose.burst.ready { sucrose burst; } sucrose attack:2; fischl attack; if .fischl.burst.ready { fischl burst; } tighnari skill,aim:3; if .tighnari.burst.ready { tighnari burst; } yaemiko attack; if .yaemiko.burst.ready { yaemiko burst; } yaemiko skill:3,attack:2; sucrose attack,skill,dash,attack:3,charge; fischl attack,skill; if !.tighnari.skill.ready {wait(30);} tighnari skill,aim:3; sucrose attack,skill,jump,attack:2,charge,attack:2; if f()<st+1500 {wait(st+1500-f());}",
    "moves": [
      [
        "YaeMiko",
        "3E N2"
      ],
      [
        "Sucrose",
        "Q N2"
      ],
      [
        "Fischl",
        "N1 Q"
      ],
      [
        "Tighnari",
        "E 3 заряженных Q"
      ],
      [
        "YaeMiko",
        "N1 Q 3E N2"
      ],
      [
        "Sucrose",
        "N1 E D N3 C"
      ],
      [
        "Fischl",
        "N1 E"
      ],
      [
        "Tighnari",
        "E 3 заряженных"
      ],
      [
        "Sucrose",
        "N1 E J N2 C N2; до 25 секунд при необходимости"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Tighnari": 1,
      "YaeMiko": 1,
      "Fischl": 1,
      "Sucrose": 1
    },
    "description": "Сценарий из указанного источника, проверен двумя независимыми сериями по 96 попыток. Кто наносит больше всего личного урона, определяется текущим расчётом.",
    "settleFrames": 55
  }
]);
