// KQM's Fischl/Columbina/Sucrose team and C0 field combo; stats, gear and
// energy must always come from the invoking account and the native engine.
const members = Object.freeze(['Flins', 'Columbina', 'Fischl', 'Sucrose'])
const source = 'https://keqingmains.com/q/flins-quickguide/#Teams'
const supports = [
 'if phase==1 && .fischl.burst.ready { fischl burst; } else { if .fischl.skill.ready { fischl skill; } else { if .fischl.burst.ready { fischl burst; } } }',
 'columbina skill; if .columbina.burst.ready { columbina burst; }',
 'if .sucrose.skill.ready { sucrose skill,dash; } else { if .sucrose.burst.ready { sucrose burst; } } sucrose attack;',
].join(' ')
const mini = 'if .flins.burst.ready { flins burst; }'
const twoSmall = [
 'flins skill,attack,skill;',
 mini,
 'flins attack:4,dash,attack:4,dash,attack:2,skill;',
 mini,
 'flins attack:4,dash,attack:5;',
].join(' ')
// Normal Q must precede the special E that switches the native Q to mini.
// On the first loop save any recovered Energy for two minis on the next one.
const bigOpener = 'flins burst,skill,attack:4,dash,attack:4,dash,attack:4,dash,attack:4;'
const base = {
 members, source, carryRole: 'main', active: 'fischl',
 description: 'Готовая ротация для Флинса, Коломбины, Фишль и Сахарозы.',
}
export {twoSmall as flinsTwoSmallWindow,bigOpener as flinsFullOpener}
export const flinsCarryProfiles = [
 {
  ...base, id: 'flins-fischl-columbina-sucrose-standard',
  label: 'Флинс: две короткие ульты',
  instructions: 'Фишль E/Q → Коломбина E и Q по готовности → Сахароза E или Q, N1 → Флинс E N1 E короткая Q, две серии N4 с рывком, N2 E короткая Q, N4 с рывком и N5.',
  body: supports+' '+twoSmall+' phase=1-phase;',
 },
 {
  ...base, id: 'flins-fischl-columbina-sucrose-full-then-mini',
  label: 'Флинс: большая ульта, затем короткие',
  description: 'Один круг с большой ультой, следующий с двумя короткими. Ульты зависят от энергии.',
  instructions: 'Первый круг: большая Q до входа в стойку, затем обычные атаки для энергии. Следующий круг: стандартная связка с двумя короткими Q.',
  body: supports+' if i==0 && .flins.burst.ready { '+bigOpener+' } else { '+twoSmall+' } phase=1-phase;',
 },

 // KQM Sim DB c9gqgNtRBfND: keep the exact team/field order, but use
 // readiness conditions instead of waiting indefinitely for imported ER.
 {
  ...base,
  id: 'flins-fischl-aino-sucrose-standard',
  members: Object.freeze(['Flins','Fischl','Aino','Sucrose']),
  source: 'https://db.kqm.gg/db/c9gqgNtRBfND',
  label: 'Флинс с Айно: две короткие ульты',
  description: 'Вариант с Айно вместо Коломбины. Фишль чередует навык и ульту; команды Q настраиваются по фактической энергии.',
  instructions: 'Фишль N1 E / N2 Q → Айно E, Q по готовности → Сахароза → Флинс E N1 E N1 короткая Q, серия обычных атак с рывками, E N1 короткая Q → Сахароза.',
  body: [
   'if phase==1 && .fischl.burst.ready { fischl attack:2,burst; } else { if .fischl.skill.ready { fischl attack,skill; } else { fischl attack:2; if .fischl.burst.ready { fischl burst; } } }',
   'if .aino.skill.ready { aino skill; } else { aino attack; } if .aino.burst.ready { aino burst; } aino attack;',
   'if phase==1 && .sucrose.burst.ready { sucrose attack,burst; } else { if .sucrose.skill.ready { sucrose attack,skill,dash; } else { sucrose attack,charge; } }',
   'flins skill,attack,skill,attack;',
   'if .flins.burst.ready { flins burst; }',
   'flins attack:4,dash,attack:4,dash,attack:2,skill,attack;',
   'if .flins.burst.ready { flins burst; }',
   'flins attack:4,dash,attack;',
   'if .sucrose.skill.ready { sucrose attack,skill,dash; } else { sucrose attack,charge; } phase=1-phase;',
  ].join(' '),
 },
]
