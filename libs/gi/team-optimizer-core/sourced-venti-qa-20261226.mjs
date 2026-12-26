// Source-derived action sequence. Verified on the pinned engine; actual account is not claimed.
export const ventiQaRows=Object.freeze([
  {
    "members": [
      "Venti",
      "Durin",
      "Furina",
      "Bennett"
    ],
    "active": "furina",
    "body": "furina skill,dash; durin skill,attack; if .durin.burst.ready { durin burst; } bennett skill; if .bennett.burst.ready { bennett burst; } if .furina.burst.ready { furina burst; } venti skill; if .venti.burst.ready { venti burst; } venti attack:5,dash,attack:5,skill,attack:5,dash,attack:2;",
    "requiredBursts": {
      "Venti": 1,
      "Durin": 1,
      "Furina": 1,
      "Bennett": 1
    },
    "id": "qa26-venti-durin-furina-bennett",
    "carry": "Venti",
    "role": "driver",
    "link": "https://keqingmains.com/q/venti-quickguide/",
    "author": "KQM — адаптация",
    "title": "Венти и Дурин: Фурина, Беннет",
    "moves": [
      [
        "Furina",
        "E → рывок"
      ],
      [
        "Durin",
        "E → N1 → Q"
      ],
      [
        "Bennett",
        "E → Q"
      ],
      [
        "Furina",
        "Q"
      ],
      [
        "Venti",
        "E → Q → N5D → N5E → N5D → N2"
      ]
    ],
    "distance": 2.4,
    "settleFrames": 30,
    "description": "Ротация KQM для одной цели. Два независимых прогона по 96 испытаний, 2 и 4 круга; Дурин был синтетической моделью C0. В этом тесте Дурин наносил больше урона. Последний выстрел учтён с дополнительными 30 кадрами.",
    "chooserSourceOnly": true,
    "requiresConstellations": {}
  },
  {
    "id": "qa26-venti-faru-fischl-bennett-c6-20s",
    "carry": "Venti",
    "role": "main",
    "members": [
      "Venti",
      "Faruzan",
      "Fischl",
      "Bennett"
    ],
    "active": "faruzan",
    "link": "https://keqingmains.com/q/venti-quickguide/#Example_Teams-2",
    "author": "KQM Guide — адаптация",
    "title": "Венти: Фарузан C6, Фишль, Беннет",
    "body": "let cycleStart=f(); faruzan skill; if .faruzan.burst.ready { faruzan burst; } if .bennett.burst.ready { bennett burst; } bennett skill; if .fischl.skill.ready { fischl skill; } else { fischl burst; } venti skill; if .venti.burst.ready { venti burst; } venti attack:5,dash,attack:5,skill,attack:5; bennett skill,attack:2; let cycleElapsed=f()-cycleStart; if cycleElapsed<1200 { wait(1200-cycleElapsed); }",
    "moves": [
      [
        "Faruzan",
        "E → Q"
      ],
      [
        "Bennett",
        "Q → E"
      ],
      [
        "Fischl",
        "E / Q через круг"
      ],
      [
        "Venti",
        "E → Q → N5D N5E N5"
      ],
      [
        "Bennett",
        "E → N2; ожидание до 20 с от начала круга"
      ]
    ],
    "description": "Порядок действий из KQM для C6 Фарузан. В адаптации учитывается 20-секундная перезарядка её Q (https://library.keqingmains.com/characters/anemo/faruzan): при необходимости оставшееся время круга проходит в ожидании, а не в новых придуманных атаках. Ульты Венти, Фарузан и Беннета обязательны каждый круг.",
    "distance": 2.4,
    "settleFrames": 0,
    "requiredBursts": {
      "Venti": 1,
      "Faruzan": 1,
      "Bennett": 1
    },
    "requiresConstellations": {
      "Faruzan": 6
    }
  }
])
