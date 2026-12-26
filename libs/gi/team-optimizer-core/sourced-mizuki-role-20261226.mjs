// Source-derived native-proven rotations. Two overlapping IDs intentionally retained only in the newer local Mizuki Vodyanitsa module.
export const mizukiRoleRows=Object.freeze([
  {
    "id": "guide-mizuki-furina-sucrose-ororon",
    "carry": "YumemizukiMizuki",
    "role": "main",
    "members": [
      "YumemizukiMizuki",
      "Furina",
      "Sucrose",
      "Ororon"
    ],
    "active": "furina",
    "link": "https://db.kqm.gg/db/DrQHcPqdKghz",
    "author": "KQM Sim DB",
    "title": "Мидзуки: Заряжен с Фуриной, Оророном и Сахарозой",
    "body": "furina skill,dash; if .furina.burst.ready { furina burst; } ororon skill,burst; if .sucrose.skill.ready {sucrose skill;} sucrose attack,burst; yumemizukimizuki skill; while .yumemizukimizuki.status.dreamdrifter-state {if .yumemizukimizuki.burst.ready {yumemizukimizuki burst;} else {wait(1);}} if .sucrose.skill.ready {sucrose skill;} sucrose attack:2,charge,attack:2,charge; ",
    "moves": [
      [
        "Furina",
        "ED (Q)"
      ],
      [
        "Ororon",
        "EQ"
      ],
      [
        "Sucrose",
        "E при готовности N1 Q"
      ],
      [
        "YumemizukiMizuki",
        "E (Q), до конца состояния"
      ],
      [
        "Sucrose",
        "E при готовности 2N2C"
      ]
    ],
    "distance": 2.4,
    "requiredBursts": {
      "Ororon": 1,
      "Sucrose": 1
    },
    "description": "Сценарий из указанного источника, проверен двумя независимыми сериями по 96 попыток. Кто наносит больше всего личного урона, определяется текущим расчётом."
  }
]);
