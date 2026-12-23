// KQM Illuga Quick Guide: exact Geo Traveler quartet, no other lead profiles.
// C0/unfreezable fixture independently verified; not every account, target or constellation.
export const linneaGeoTravelerRows=Object.freeze([{
  "id": "guide-linnea-aim-geotraveler",
  "carry": "Linnea",
  "role": "main",
  "members": [
    "Linnea",
    "Illuga",
    "Columbina",
    "TravelerGeo"
  ],
  "active": "columbina",
  "link": "https://keqingmains.com/q/illuga-quickguide/#Example_Teams",
  "author": "KQM · Illuga Quickguide, отряд Линнеи с Гео Путешественником",
  "title": "Линнея: заряженные выстрелы с Гео Путешественником",
  "body": "columbina skill; if .columbina.burst.ready { columbina burst; } illuga skill,burst; travelergeo skill[short_hold=1],dash,burst; linnea skill,aim:4; travelergeo skill[short_hold=1],dash,attack:2,charge,dash; ",
  "moves": [
    [
      "Columbina",
      "E, затем Q по готовности"
    ],
    [
      "Illuga",
      "E и Q"
    ],
    [
      "TravelerGeo",
      "Короткое удержание E с рывком и Q"
    ],
    [
      "Linnea",
      "Один E и четыре заряженных выстрела"
    ],
    [
      "TravelerGeo",
      "Короткое удержание E с рывком, две обычные, заряженная и рывок"
    ]
  ],
  "chooserSourceOnly": true,
  "requiresConstellations": {},
  "distance": 2.4,
  "requiredBursts": {
    "Illuga": 1,
    "TravelerGeo": 1
  }
}])
