// Talah's release 7.3 Stellar Swirl guide: source order and Sucrose's Q/E options.
// Compact three-beam holds model the C0-length rotation, including at higher
// investment; we make no claim that our timing at C6 is a universal maximum.
export const sandVodyGuide='https://mobalytics.gg/genshin-impact/guides/stellar-swirl'
export const sandVodyId='sandrone-odette-vodyanitsa-sucrose-7-3'
export const sandVodyBody='if i==0 { sandrone skill; sucrose attack; } odette skill:2; sucrose attack; if .sucrose.cons==0 || .sucrose.burst.ready { sucrose burst; } else { sucrose skill; } vodyanitsa skill; sandrone charge[beams=3],skill,burst; sucrose attack,skill; sandrone charge[beams=3],skill,charge[beams=3],skill;'
export const sandVodyRow=Object.freeze({
 id:sandVodyId,carry:'Sandrone',members:['Sandrone','Odette','Sucrose','Vodyanitsa'],role:'main',active:'sandrone',distance:2.4,
 body:sandVodyBody,link:sandVodyGuide,author:'talah · Mobalytics, Stellar Swirl; KQM · Sandrone Quickguide',title:'Сандроне: три заряженные с Водяницей и двумя выходами Сахарозы',
 requiredBursts:{Sandrone:1},gearCoverage:'all-drafts',settleFrames:49,
 moves:[['Sandrone','Только в начале боя: E Сандроне, затем обычная Сахарозы.'],['Odette','Обычная E, затем усиленная E.'],['Sucrose','Обычная, затем Q. На C1+ вместо неготовой Q можно использовать E.'],['Vodyanitsa','E непосредственно перед Сандроне.'],['Sandrone','Заряженная до третьего луча, E, Q.'],['Sucrose','Обычная и E.'],['Sandrone','Дважды выполнить заряженную до третьего луча, затем E.']],
 description:'Две части окна Сандроне разделяет Сахароза. В источнике для её первого выхода указаны Q или E; здесь на C0 выбран Q, иначе второй навык может ждать отката. C1+ добавляет заряд E, но ВЭ остаётся важна. Учтено время попадания последнего выстрела; тайминги оценочные.'
})
const id='source-'+sandVodyId
export const needsSandVody=p=>p?.id===id||p?.baseId===id
export const checksSandVody=(p,body)=>needsSandVody(p)&&body?.trim()===sandVodyBody
// Both normal condensed beams and the final Q ray must really have converted
// in every sample; extra C6 cluster hits cannot replace a missing normal beam.
export function provesSandVody(stats,members,rounds) {
 const h=stats?.source_damage_instances?.[members.indexOf('Sandrone')]?.sources
 const ok=(key,n)=>h?.[key]?.min===n&&h[key].max===n
 return Number.isInteger(rounds)&&rounds>=2&&ok('Condensed Beam (Stellar-Swirl)',9*rounds)&&ok('Convective Inhibition Ray (Stellar-Swirl)',rounds)
}
