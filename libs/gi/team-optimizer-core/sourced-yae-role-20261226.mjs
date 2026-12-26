// Source-derived native action facts only, no external gear/stat templates.
export const yaeRoleRows=Object.freeze([
  {
    "id": "guide-yae-over-benny-fischl-chev-optionalq",
    "carry": "YaeMiko",
    "role": "main",
    "members": [
      "YaeMiko",
      "Bennett",
      "Fischl",
      "Chevreuse"
    ],
    "active": "yaemiko",
    "body": "let st=f(); yaemiko skill:3; bennett skill; if .bennett.burst.ready { bennett burst; } if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]; if .fischl.skill.ready {fischl skill;} else {if .fischl.burst.ready {fischl burst;}} yaemiko attack:2,charge; bennett skill,attack; if .yaemiko.burst.ready {yaemiko burst;} else {yaemiko attack:2,charge,dash,attack:2,charge,dash;} if f()<st+1320 {wait(st+1320-f());}",
    "link": "https://keqingmains.com/q/yae-quickguide/",
    "author": "KQM Guide",
    "title": "Яэ Мико: Перегрузка с Беннетом, Фишль и Шеврёз",
    "moves": [
      [
        "YaeMiko",
        "3E"
      ],
      [
        "Bennett",
        "EQ"
      ],
      [
        "Chevreuse",
        "Q hE"
      ],
      [
        "Fischl",
        "E или Q"
      ],
      [
        "YaeMiko",
        "N2C"
      ],
      [
        "Bennett",
        "EN1"
      ],
      [
        "YaeMiko",
        "Q или 2[N2CD]"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Bennett": 1,
      "Chevreuse": 1
    },
    "settleFrames": 55,
    "description": "Источник KQM; два независимых прогона по 96 симуляций. Взрыв стихии Яэ не обязателен в этом сценарии; роль определяется по итогам текущего расчёта."
  },
  {
    "id": "guide-yae-db-0q-fischl-chev",
    "carry": "YaeMiko",
    "role": "main",
    "members": [
      "YaeMiko",
      "Bennett",
      "Fischl",
      "Chevreuse"
    ],
    "active": "yaemiko",
    "body": "let st=f(); yaemiko skill:3; bennett skill; if .bennett.burst.ready { bennett burst; } if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]:3; if .fischl.skill.ready {fischl attack,skill;} else {fischl attack:2; if .fischl.burst.ready {fischl burst;}} bennett skill,attack; while .bennett.mods.bennett-field {if .bennett.skill.ready {bennett skill;} else {bennett attack;}} if f()<st+1020 {wait(st+1020-f());}",
    "link": "https://db.kqm.gg/db/mRDztDrgRfNW",
    "author": "KQM Sim DB",
    "title": "Яэ Мико: Перегрузка, Беннет на поле (без Q Яэ)",
    "moves": [
      [
        "YaeMiko",
        "3E"
      ],
      [
        "Bennett",
        "EQ"
      ],
      [
        "Chevreuse",
        "Q 3[hE]"
      ],
      [
        "Fischl",
        "N1 E или N2 Q"
      ],
      [
        "Bennett",
        "EN1, E или N1 пока действует поле Q"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Bennett": 1,
      "Chevreuse": 1
    },
    "settleFrames": 55,
    "description": "Источник KQM Sim DB; Яэ не использует Q, Беннет остаётся на поле. Два независимых прогона по 96 симуляций. Роль определяется по итогам текущего расчёта.",
    "requiresConstellations": {
      "Chevreuse": 4
    }
  },
  {
    "id": "guide-yae-db-sara-chev-bennett",
    "carry": "YaeMiko",
    "role": "main",
    "members": [
      "YaeMiko",
      "Bennett",
      "Chevreuse",
      "KujouSara"
    ],
    "active": "yaemiko",
    "body": "let st=f(); yaemiko skill:3; bennett skill; if .bennett.burst.ready { bennett burst; } if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]:2; kujousara skill; if .kujousara.burst.ready { kujousara burst; } yaemiko attack,charge,dash,attack,charge,dash,attack,charge,dash; bennett skill,attack; kujousara aim; if .yaemiko.burst.ready {yaemiko burst;} else {yaemiko attack,charge,jump;} if f()<st+1320 {wait(st+1320-f());}",
    "link": "https://db.kqm.gg/db/wCnjHpJgD8HK",
    "author": "KQM Sim DB",
    "title": "Яэ Мико: Перегрузка с Сарой, Шеврёз и Беннетом",
    "moves": [
      [
        "YaeMiko",
        "3E"
      ],
      [
        "Bennett",
        "EQ"
      ],
      [
        "Chevreuse",
        "Q 2[hE]"
      ],
      [
        "KujouSara",
        "E, Q по готовности"
      ],
      [
        "YaeMiko",
        "3[N1CD]"
      ],
      [
        "Bennett",
        "EN1"
      ],
      [
        "KujouSara",
        "Прицельный выстрел"
      ],
      [
        "YaeMiko",
        "Q или N1CJ"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Bennett": 1,
      "Chevreuse": 1
    },
    "settleFrames": 55,
    "description": "Источник KQM Sim DB; повторяемый цикл без последнего завершающего EEE. Q Яэ и Сары по готовности. Два независимых прогона по 96 симуляций; роль зависит от текущего расчёта.",
    "requiresConstellations": {
      "Chevreuse": 4,
      "KujouSara": 6
    }
  }
]);
