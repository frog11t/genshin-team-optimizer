// Team and ordered two-charge windows: talah's release Odette guide §Stellar Swirl.
// Independent character mechanics: KQM Theorycrafting Library/Anastasya and
// KQM Sandrone. Keep input strings local and no guide's damage/gear assumptions.
export const sandQueenId='sandrone-odette-anastasya-sucrose-7-3'
export const sandQueenGuide='https://mobalytics.gg/genshin-impact/characters/odette-build-guide'
const sw='sucrose attack; '
const eOrQ='if .sucrose.burst.ready { sucrose burst; } else { sucrose skill; } '
export const sandQueenBody='odette skill:2; '+sw+'if .sucrose.cons==0 || .sucrose.burst.ready { sucrose burst; } else { sucrose skill; } anastasya skill,burst; sandrone charge[beams=3],skill,burst; '+sw+eOrQ+'sandrone charge[beams=3],skill;'
export const sandQueenRow=Object.freeze({
 id:sandQueenId,carry:'Sandrone',members:['Sandrone','Odette','Sucrose','Anastasya'],role:'main',active:'odette',distance:2.4,
 body:sandQueenBody,link:sandQueenGuide,author:'talah · Mobalytics, Odette / Stellar Swirl; KQM Theorycrafting Library',title:'Сандроне и Царица: две заряженные через Сахарозу',
 requiredBursts:{Sandrone:1,Anastasya:1},gearCoverage:'all-drafts',settleFrames:49,
 moves:[['Odette','Обычная E и усиленная E.'],['Sucrose','Обычная и Q, либо E, если есть дополнительный заряд, а Q не готова.'],['Anastasya','Короткая E, Q в режиме Любви. После первого круга Триумф происходит автоматически при возврате после снятия печати.'],['Sandrone','Три луча заряженной, E и Q.'],['Sucrose','Обычная, затем Q по готовности, иначе E.'],['Sandrone','Три луча заряженной и E.']],
 description:'Короткая ротация без Водяницы: две, а не три заряженные Сандроне. Сахарозе C0 для точного темпа нужна Q в первом выходе. Учитываются обе серии лучей, Q и авто-Триумф Царицы, а также время последнего выстрела. Кадры оценочные.'
})
const id='source-'+sandQueenId
export const hasSandQueen=p=>p?.id===id||p?.baseId===id
export const checkSandQueen=(p,body)=>hasSandQueen(p)&&body?.trim()===sandQueenBody
export function provesSandQueen(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const hit=(k,name,count)=>{const x=stats?.source_damage_instances?.[members.indexOf(k)]?.sources?.[name];return x?.min===count&&x?.max===count}
 return hit('Sandrone','Condensed Beam (Stellar-Swirl)',6*n)&&hit('Sandrone','Convective Inhibition Ray (Stellar-Swirl)',n)&&hit('Anastasya','Palestar Edict: Triumph (Stellar Swirl)',n-1)
}
