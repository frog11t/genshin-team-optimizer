// Source-derived native DSL; no copied author gear templates.
export const emilieRoleRows=Object.freeze([
  {
    "carry": "Emilie",
    "role": "main",
    "author": "KQM Guide",
    "distance": 2.4,
    "settleFrames": 90,
    "description": "Ротация из руководства KQM; проверена двумя независимыми сериями по 96 симуляций с артефактами владельца. Лидер личного урона определяется расчётом. Дополнительные 90 кадров учитывают завершение последнего попадания симуляции.",
    "id": "guide-emilie-arle-lan",
    "members": [
      "Emilie",
      "Arlecchino",
      "Bennett",
      "LanYan"
    ],
    "active": "arlecchino",
    "link": "https://keqingmains.com/q/arlecchino-quickguide/",
    "title": "Эмилия: Арлекино, Беннет, Лань Янь",
    "body": "arlecchino skill; bennett skill,burst; if .emilie.burst.ready { emilie burst; } else { emilie skill; } lanyan skill:2; arlecchino charge; for let j=0;j<5;j=j+1 { arlecchino attack:3,dash; } arlecchino attack:3;",
    "moves": [
      [
        "Arlecchino",
        "E"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Emilie",
        "Q или E"
      ],
      [
        "LanYan",
        "2E"
      ],
      [
        "Arlecchino",
        "C 5[N3 D] N3"
      ]
    ],
    "requiredBursts": {
      "Bennett": 1
    }
  },
  {
    "carry": "Emilie",
    "role": "main",
    "author": "KQM Guide",
    "distance": 2.4,
    "settleFrames": 90,
    "description": "Ротация из руководства KQM; проверена двумя независимыми сериями по 96 симуляций с артефактами владельца. Лидер личного урона определяется расчётом. Дополнительные 90 кадров учитывают завершение последнего попадания симуляции.",
    "id": "guide-emilie-yoi-kirara",
    "members": [
      "Emilie",
      "Yoimiya",
      "Bennett",
      "Kirara"
    ],
    "active": "kirara",
    "link": "https://keqingmains.com/q/emilie-quickguide/",
    "title": "Эмилия: Ёимия, Беннет, Кирара",
    "body": "kirara burst,skill[short_hold=1]; if i==0 { emilie skill; } else { emilie burst; } bennett skill,burst; yoimiya skill; for let j=0;j<3;j=j+1 { yoimiya attack:5,dash; } if .yoimiya.burst.ready { yoimiya burst; }",
    "moves": [
      [
        "Kirara",
        "Q короткое удержание E"
      ],
      [
        "Emilie",
        "E в первом круге, далее Q"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Yoimiya",
        "E 3[N5 D] Q при готовности"
      ]
    ],
    "requiredBursts": {
      "Kirara": 1,
      "Bennett": 1
    }
  },
  {
    "carry": "Emilie",
    "role": "main",
    "author": "KQM Guide",
    "distance": 2.4,
    "settleFrames": 90,
    "description": "Ротация из руководства KQM; проверена двумя независимыми сериями по 96 симуляций с артефактами владельца. Лидер личного урона определяется расчётом. Дополнительные 90 кадров учитывают завершение последнего попадания симуляции.",
    "id": "guide-emilie-kaeya-rosaria",
    "members": [
      "Emilie",
      "Kaeya",
      "Rosaria",
      "Bennett"
    ],
    "active": "emilie",
    "link": "https://keqingmains.com/q/kaeya-quickguide/",
    "title": "Эмилия: Кэйа, Розария, Беннет C6",
    "body": "if i==0 { emilie skill; } bennett skill,burst; rosaria skill,burst,attack; kaeya skill,burst,attack; emilie attack; if .emilie.burst.ready { emilie burst; } else { emilie skill; } bennett attack:2,skill; rosaria skill,attack:2; kaeya attack:2,skill,attack:2;",
    "moves": [
      [
        "Emilie",
        "E в первом круге"
      ],
      [
        "Bennett",
        "E Q"
      ],
      [
        "Rosaria",
        "E Q N1"
      ],
      [
        "Kaeya",
        "E Q N1"
      ],
      [
        "Emilie",
        "N1 Q или E"
      ],
      [
        "Bennett",
        "N2 E"
      ],
      [
        "Rosaria",
        "E N2"
      ],
      [
        "Kaeya",
        "N2 E N2"
      ]
    ],
    "requiredBursts": {
      "Bennett": 1,
      "Rosaria": 1,
      "Kaeya": 1
    },
    "requiresConstellations": {
      "Bennett": 6
    }
  }
]);
