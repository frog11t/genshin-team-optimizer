// Mobalytics Stellar Swirl guide, 22.12.2026: exact first-round CMC E +
// Sucrose N1, Odette EE, Sucrose N1 E/Q, Mizuki E(Q), Sucrose N1 E/Q,
// CMC E enhanced CA Q. Character guide of 18.12 independently corroborates.
// https://mobalytics.gg/genshin-impact/guides/stellar-swirl
// https://mobalytics.gg/genshin-impact/characters/yumemizuki-mizuki-build-guide
export const mizukiCmcGuide='https://mobalytics.gg/genshin-impact/guides/stellar-swirl'
export const mizukiCmcId='mizuki-odette-sucrose-cmc-tail-7-3'
const su='sucrose attack; if .sucrose.burst.ready { sucrose burst; } else { sucrose skill; } '
const mz='yumemizukimizuki skill; phase=0; if .yumemizukimizuki.burst.ready { yumemizukimizuki burst; phase=1; } wait(180); wait(180); wait(120); if phase==0 { wait(120); } '
export const mizukiCmcBody='if i==0 { travelercryo skill; sucrose attack; } odette skill:2; '+su+mz+su+'travelercryo skill,attack,charge,burst;'
export const mizukiCmcRow=Object.freeze({
 id:mizukiCmcId,carry:'YumemizukiMizuki',role:'main',members:['YumemizukiMizuki','Odette','Sucrose','TravelerCryo'],active:'travelercryo',distance:2.4,
 body:mizukiCmcBody,link:mizukiCmcGuide,author:'talah · Mobalytics, 22.12.2026; Mobalytics Mizuki, 18.12.2026',
 title:'Мидзуки: два выхода Сахарозы и Крио Путешественник после парения',
 requiredBursts:{TravelerCryo:1},gearCoverage:'all-drafts',settleFrames:180,
 moves:[['TravelerCryo','Только в первом круге E.'],['Sucrose','Только в первом круге одна обычная атака.'],['Odette','Обычная и особая E.'],['Sucrose','Обычная атака и Q по готовности, иначе E.'],['YumemizukiMizuki','E, Q при готовности во время парения, остаться на поле на полную длительность E.'],['Sucrose','Вернуться: обычная атака и Q по готовности, иначе E.'],['TravelerCryo','E, усиленная заряженная через один обычный удар, затем Q.']],
 description:'Отдельная ротация 7.3: окно урона Крио Путешественника находится после Мидзуки, а не до неё. Q Путешественника обязательна; Q Мидзуки по доступной энергии. CMC — тренировочный режим проекта. Кадры парения модельные; остаточное окно звёздного вихря в конце боя включено в время. Начальная Крио-аура не создаётся бесплатно.'
})
export const checksMizukiCmc=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+mizukiCmcId)&&b?.trim()===mizukiCmcBody&&m?.length===4&&m[0]==='YumemizukiMizuki'&&mizukiCmcRow.members.every(k=>m.includes(k))
export function provesMizukiCmc(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const index=k=>members.indexOf(k),hit=(k,h)=>stats?.source_damage_instances?.[index(k)]?.sources?.[h],act=(k,h)=>stats?.character_actions?.[index(k)]?.sources?.[h]
 const exact=(a,count)=>a?.min===count&&a?.max===count
 const q=hit('TravelerCryo','Frostbound Javelin (Stellar Swirl)'),normal=hit('TravelerCryo','Frostbound Javelin')
 // Enhanced CA has two hits; plain Cryo charge or ordinary Javelin is not
 // the source's upgraded Stellar window, even if a Q action was paid.
 return exact(act('TravelerCryo','charge'),n)&&exact(hit('TravelerCryo','Charge 0 (Stellar Swirl)'),n)&&exact(hit('TravelerCryo','Charge 1 (Stellar Swirl)'),n)&&
   q?.min>=3*n&&q?.max<=5*n&&(!normal||normal.max===0)&&exact(act('YumemizukiMizuki','skill'),n)&&exact(act('Sucrose','attack'),2*n+1)
}
