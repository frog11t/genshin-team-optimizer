// KQM sample orders and standard combo.
export const kleeRoleRows=Object.freeze([
  {
    "id": "kqm-klee-fischl-furina-bennett",
    "carry": "Klee",
    "role": "main",
    "members": [
      "Klee",
      "Fischl",
      "Furina",
      "Bennett"
    ],
    "active": "fischl",
    "link": "https://keqingmains.com/q/klee-quickguide/",
    "author": "KQM Guide",
    "title": "Кли: Фишль, Фурина, Беннет",
    "body": "let st=f(); if i==0 {fischl skill;} furina skill,dash; if .furina.burst.ready { furina burst; } if .bennett.burst.ready { bennett burst; } bennett skill; fischl attack; if .fischl.burst.ready { fischl burst; } else { if .fischl.skill.ready { fischl skill; } } klee attack; if .klee.burst.ready {klee skill[release=0],burst;} klee attack:3,skill,attack:3,attack:3,attack:3,attack:3,attack:3; bennett skill; if f()<st+1320 {wait(st+1320-f());}",
    "moves": [
      [
        "Fischl",
        "E в первом круге"
      ],
      [
        "Furina",
        "E D Q"
      ],
      [
        "Bennett",
        "Q E"
      ],
      [
        "Fischl",
        "N1 Q или E"
      ],
      [
        "Klee",
        "N1 sE Q N3 E 5[N3]"
      ],
      [
        "Bennett",
        "E"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Furina": 1,
      "Bennett": 1,
      "Klee": 1
    },
    "description": "Простой вариант из руководства KQM. Минимальный цикл 22 с нужен симулятору для восстановления навыков; проверено 96×2 симуляций. Реальные тайминги sE и дополнительных ударов остаются отдельной проверкой."
  },
  {
    "id": "kqm-klee-fischl-xingqiu-bennett",
    "carry": "Klee",
    "role": "main",
    "members": [
      "Klee",
      "Fischl",
      "Xingqiu",
      "Bennett"
    ],
    "active": "fischl",
    "link": "https://keqingmains.com/q/klee-quickguide/",
    "author": "KQM Guide",
    "title": "Кли: Фишль, Син Цю, Беннет",
    "body": "let st=f(); if i==0 {fischl skill;} xingqiu skill,dash; if .xingqiu.burst.ready { xingqiu burst; } xingqiu attack; bennett attack,skill; if .bennett.burst.ready { bennett burst; } fischl attack; if .fischl.burst.ready { fischl burst; } else { if .fischl.skill.ready { fischl skill; } } klee attack; if .klee.burst.ready {klee skill[release=0],burst;} klee attack:3,skill,attack:3,attack:3,attack:3,attack:3,attack:3; bennett skill; if f()<st+1320 {wait(st+1320-f());}",
    "moves": [
      [
        "Fischl",
        "E в первом круге"
      ],
      [
        "Xingqiu",
        "E D Q N1"
      ],
      [
        "Bennett",
        "N1 E Q"
      ],
      [
        "Fischl",
        "N1 Q или E"
      ],
      [
        "Klee",
        "N1 sE Q N3 E 5[N3]"
      ],
      [
        "Bennett",
        "E"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Xingqiu": 1,
      "Bennett": 1,
      "Klee": 1
    },
    "description": "Простой вариант из руководства KQM. Минимальный цикл 22 с нужен симулятору для восстановления навыков; проверено 96×2 симуляций. Реальные тайминги sE и дополнительных ударов остаются отдельной проверкой."
  }
]);
