// Talah's 7.3 two-onfielder team and support order, and KQM's non-TF 3-Endseer string.
// Mobalytics permits 2 or 3 windows in this short on-field position. We publish
// the 3-window variant only; these are actor actions, not imported gear/stat templates.
// https://mobalytics.gg/genshin-impact/guides/stellar-conduct
// https://keqingmains.com/q/cyno-quickguide/#Combos
import {stellarConductGuide} from './sourced-stellar-cross-7-3.mjs'
export const cynoTravelerId='cyno-traveler-yae-qiqi-7-3'
const reset='cyno attack:5,attack:2,skill; '
export const cynoTravelerBody=('yaemiko skill:3; qiqi skill; travelercryo skill,attack:2,charge,attack:2,charge,burst; cyno skill,attack,burst; if .cyno.cons>=1 { cyno attack:4,skill; } else { cyno attack:2,skill; } '+reset.repeat(3)).trim()
export const cynoTravelerRow=Object.freeze({
 id:cynoTravelerId,carry:'Cyno',role:'main',members:['Cyno','TravelerCryo','YaeMiko','Qiqi'],active:'yaemiko',distance:2.4,gearCoverage:'all-drafts',requiredBursts:{Cyno:1,TravelerCryo:1},body:cynoTravelerBody,
 link:stellarConductGuide,author:'talah · Mobalytics; KQM · Cyno Quickguide, Combos',title:'Сайно и Крио Путешественник: два окна урона и три Ока',
 moves:[['YaeMiko','Три E'],['Qiqi','E'],['TravelerCryo','E, два N2C, Q'],['Cyno','E, обычная, Q. На C0 начать с N2E, на C1+ с N4E; затем трижды N5, N2, E по сигналу Ока.']],
 description:'Вариант с тремя усиленными E Сайно. Источник допускает и более короткий бой, но этот профиль сравнивает только полный вариант. Реальные задержки могут требовать корректировки числа обычных ударов; удары C6 не заменяют срабатывание Ока.'
})
const ident='source-'+cynoTravelerId
export const isCynoTraveler=p=>[p?.id,p?.baseId].includes(ident)
export const checksCynoTraveler=(p,body)=>isCynoTraveler(p)&&body?.trim()===cynoTravelerBody
export function provesCynoJudication(stats,members,rounds){
 // C6's Raiment hits have their own native source; counting them here would
 // admit interrupted Endseer windows. Native model emits 3 projectiles/stance.
 const shots=stats?.source_damage_instances?.[members.indexOf('Cyno')]?.sources?.['Duststalker Bolt (Stellar-Conduct)']
 return Number.isInteger(rounds)&&rounds>=2&&shots?.min===rounds*9&&shots?.max===rounds*9
}
