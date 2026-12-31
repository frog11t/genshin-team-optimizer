// Prydwen Vodyanitsa guide updated 28.12.2026, "Vesna Premium 2", 19s.
// Mobalytics Vodyanitsa 7.3 independently confirms same team and N3C/E.
// KQM Faruzan confirms pre-C6 need charged aim. Exact and one-aim adaptation
// both failed mandatory Q on synthetic C0/C2/C4; keep explicit source C6 gate.
export const vesnaVodyFaruzanId='vesna-vodyanitsa-odette-faruzan-prydwen-73'
export const vesnaVodyFaruzanSource='https://www.prydwen.gg/genshin-impact/characters/vodyanitsa'
const n3='vesna attack:3,charge,skill; '
const ordinary='vesna skill:3; if .vesna.cons>=1 { vesna skill; } vesna burst,skill; '+n3+n3
// Existing independently sourced C6 sequence (same as sourced-vesna-n3c.mjs).
const c6='vesna skill; if .vesna.burst.ready { vesna attack,charge,skill; vesna attack,charge,burst,skill,skill; vesna attack,skill,attack,skill,attack,skill,attack; } else { vesna skill:3; vesna attack,attack,charge,skill,attack,attack,charge,skill,attack,attack,charge,skill,attack; }'
export const vesnaVodyFaruzanRows=Object.freeze([{
 id:vesnaVodyFaruzanId,carry:'Vesna',members:['Vesna','Odette','Faruzan','Vodyanitsa'],role:'main',active:'odette',distance:2.1,settleFrames:0,
 chooserSourceOnly:true,requiresConstellations:{Faruzan:6},gearCoverage:'all-drafts',requiredBursts:{Faruzan:1,Vesna:1},
 title:'Весна, Одетта, Фарузан C6 и Водяница: N3C с передачей Эпоса',
 link:vesnaVodyFaruzanSource,author:'Prydwen · 28.12.2026; Mobalytics · 7.3; KQM Faruzan',
 body:'odette skill:2; faruzan skill,burst; vodyanitsa skill; if .vesna.cons>=6 { '+c6+' } else { '+ordinary+' }',
 moves:[['Odette','Две E'],['Faruzan','E → Q (C6 для подтверждённого повторения каждый круг)'],['Vodyanitsa','E, сразу передать поле Весне; Эпос при наличии'],['Vesna','Вход E, две усиленные E (на C1+ дополнительная E), Q и E; дважды N3C → E. На C6 отдельная последовательность N1C с Транспозицией.']],
 description:'Точный порядок команды из Prydwen, подтверждённый Mobalytics по составу и N3C. Источник рассчитывает Фарузан C6; без C6 обязательные Q в этой короткой ротации не удалось подтвердить, даже с одной прицельной атакой для частиц по KQM. Поэтому отмечено требование C6, фактические созвездия не меняются. Эпос Водяницы при наличии передаётся Весне. Кадры, частицы и часть множителей оценочные, DPS получается из симулятора, а не чужой таблицы.'
}])
