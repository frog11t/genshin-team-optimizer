// Different TC teams independently confirm these mechanics; both are normalized
// action facts, not copies of a guide's weapons, stats, target or damage values.
// https://mobalytics.gg/genshin-impact/teams/sandrone-sc (2026-12-22), 3x[three beams, E] Q.
// https://keqingmains.com/q/odette-quickguide/#Stellar-Conduct confirms the Traveler
// roster with a different, existing KQM combo. Keep both; they are not duplicate orders.
export const stellarConductGuide='https://mobalytics.gg/genshin-impact/guides/stellar-conduct'
export const sandOffMitya='sandrone-danica-odette-mitya-7-3',travelerLong='traveler-odette-yae-sucrose-7-3'
export const sandOffBody='danica burst; odette skill:2; mitya skill; sandrone charge[beams=3],skill,charge[beams=3],skill,charge[beams=3],skill,burst;'
// Support opening / roster: https://mobalytics.gg/genshin-impact/characters/mitya-build-guide
// C1+ on-field 2[full charged attack + skill] (burst): https://keqingmains.com/q/sandrone-quickguide/#Combos (v7.1).
// Six beams before overheat: https://www.hoyolab.com/article/45662041 (early access, corroboration only).
// These are complementary sources, not documentation of the exact same four-unit script.
export const sandLongId='sandrone-c1-danica-odette-mitya-long-7-3'
export const sandLongBody='danica burst; odette skill:2; mitya skill; sandrone charge[beams=6],skill,charge[beams=6],skill,burst;'
const c2='C2 Даники обеспечивает немедленную защиту в первом круге без предварительного якоря. На C0–1 доступна оценка с фактической Даникой, но это не выполнение исходного открытия.'
export const stellarCrossRows=Object.freeze([{
 id:sandOffMitya,carry:'Sandrone',role:'main',members:['Sandrone','Danica','Odette','Mitya'],active:'odette',distance:2.4,gearCoverage:'all-drafts',chooserSourceOnly:true,requiresConstellations:{Danica:2},requiredBursts:{Danica:1,Sandrone:1},body:sandOffBody,
 link:'https://mobalytics.gg/genshin-impact/characters/mitya-build-guide',author:'Mobalytics · Mitya Off-field / Sandrone Stellar-Conduct, 7.3',title:'Сандроне: три серии по три луча, Митя вне поля',
 moves:[['Danica','Смена на Данику с готовой автоматической защитой, затем Q'],['Odette','Два нажатия E'],['Mitya','Короткая E непосредственно перед Сандроне: передать ей частицы'],['Sandrone','Трижды: три луча заряженной и E. После последней E нажать Q.']],
 description:c2+' Лучи считаются по попаданиям: на старших созвездиях удержание также заканчивается после третьего. DPS считается по своим вещам.'
},{
 id:travelerLong,carry:'TravelerCryo',role:'main',members:['TravelerCryo','YaeMiko','Odette','Sucrose'],active:'yaemiko',distance:2.4,gearCoverage:'all-drafts',requiredBursts:{TravelerCryo:1},settleFrames:171,
 link:stellarConductGuide,author:'talah · Mobalytics, Stellar-Conduct; KQM · Odette Quickguide',title:'Крио Путешественник: пять N2C, два выхода Сахарозы',
 body:'yaemiko skill:3; odette skill:2; sucrose attack; if .sucrose.burst.ready { sucrose burst; } else { sucrose skill; } travelercryo skill,attack:2,charge,attack:2,charge,burst,attack:2,charge,attack:2,charge,attack:2,charge; sucrose attack,skill;',
 moves:[['YaeMiko','Расставить три тотема'],['Odette','Две E'],['Sucrose','Обычная атака и Q, если накоплена; иначе E'],['TravelerCryo','E, два N2C, Q, три N2C. N2C = две обычные, затем заряженная.'],['Sucrose','Вернуться для обычной атаки и E']],
 description:'Длинный вариант Mobalytics: пять связок N2C вместо последовательности KQM. Последний навык Сахарозы и отложенный взрыв Звёздного рассеивания включены в длительность.'
},{
 id:sandLongId,carry:'Sandrone',role:'main',members:['Sandrone','Danica','Odette','Mitya'],active:'odette',distance:2.4,gearCoverage:'all-drafts',chooserSourceOnly:true,requiresConstellations:{Sandrone:1,Danica:2},requiredBursts:{Danica:1,Sandrone:1},body:sandLongBody,
 link:'https://keqingmains.com/q/sandrone-quickguide/#Combos',author:'KQM 7.1 · Сандроне C1+: две заряженные с E; talah / Mobalytics · поддержка Мити и Даники, 7.3',
 title:'Сандроне C1+: две полные заряженные с Митей',
 moves:[['Danica','Войти с автоматической защитой и нажать Q'],['Odette','Дважды E'],['Mitya','Короткая E и сразу смена на Сандроне'],['Sandrone','Дважды: удержать заряженную до шести лучей и нажать E. В конце Q.']],
 description:c2+' Это отдельный вариант: открытие отряда по Mobalytics, окно Сандроне C1+ по KQM. В зачёт идут только две полные серии лучей и оплаченная Q каждый круг. Обычная версия на три короткие серии остаётся доступна.'
}])
export const isSandLong=(p,body)=>[p?.id,p?.baseId].includes('source-'+sandLongId)&&body===sandLongBody
export function provesSandLong(s,members,rounds) {
 if(!Number.isInteger(rounds)||rounds<2)return false
 const a=s?.source_damage_instances?.[members.indexOf('Sandrone')]?.sources
 const exact=(key,n)=>a?.[key]?.min===n&&a?.[key]?.max===n
 return exact('Condensed Beam (Stellar-Conduct)',rounds*12)&&exact('Convective Inhibition Ray (Stellar-Conduct)',rounds)
}
export const sandOffTail=cons=>Number.isInteger(cons)&&cons>=4?93:78
export const sandOffExact=(p,body)=>([p?.id,p?.baseId].includes('source-'+sandOffMitya)&&body===sandOffBody)||isSandLong(p,body)
export function sandOffGuardProof(stats,members,rounds){
 const v=stats?.source_damage_instances?.[members.indexOf('Danica')]?.sources?.['Will to Protect (Stellar-Conduct)']
 return Number.isInteger(rounds)&&rounds>=2&&v?.min===rounds&&v?.max===rounds
}
