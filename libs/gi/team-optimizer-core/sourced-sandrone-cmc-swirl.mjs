// KQM 7.1 exact support order and first-round skip, paired with Mobalytics
// 22.12.2026 explicit 2CA+Burst guidance for Stellar Swirl without Vodyanitsa.
// https://keqingmains.com/q/sandrone-quickguide/#On-Field_Stellar_Swirl_DPS
// https://mobalytics.gg/genshin-impact/guides/stellar-swirl
// Adaptation, not a literal transcription of Prydwen's 3CA tail.
export const sandCmcKqmId='sandrone-odette-cmc-sucrose-kqm-short-ssw-7-3'
export const sandCmcKqmBody='odette skill:2; if .odette.burst.ready { odette burst; } sucrose attack,skill,dash; if .sucrose.burst.ready { sucrose burst; } travelercryo skill; if i>0 { travelercryo attack,charge,burst; } sandrone charge[beams=3],skill; sucrose attack,skill,dash; sandrone charge[beams=3],skill,burst;'
export const sandCmcKqmRow=Object.freeze({
 id:sandCmcKqmId,carry:'Sandrone',members:['Sandrone','Odette','TravelerCryo','Sucrose'],role:'main',active:'odette',distance:2.4,
 body:sandCmcKqmBody,link:'https://keqingmains.com/q/sandrone-quickguide/#On-Field_Stellar_Swirl_DPS',author:'KQM · Sandrone 7.1; Mobalytics 22.12.26, mechanics',
 title:'Сандроне: две заряженные с Одеттой, Сахарозой и Крио Путешественником',
 requiredBursts:{TravelerCryo:0.75,Sandrone:1},gearCoverage:'all-drafts',settleFrames:78,
 moves:[['Odette','Две E, Q при готовности.'],['Sucrose','Обычная, E и рывок, Q при готовности.'],['TravelerCryo','E, со второго круга также N1, усиленная CA, обязательная Q.'],['Sandrone','Три луча и E.'],['Sucrose','Вернуться: N1, E, рывок.'],['Sandrone','Вторая заряженная с тремя лучами, E, затем обязательная Q.']],
 description:'Отдельный порядок KQM: Путешественник перед Сандроне и повторное Рассеивание Сахарозы после первой заряженной. Короткий вариант личного комбо по Mobalytics 7.3: без Водяницы предпочитать две заряженные и Q, чтобы не потерять 8-секундное окно Рассеивания. Один цикл до и один после разделения. Три серии не прошли проверку всех звёздных лучей. Первый круг Путешественника только E, затем усиленная CA+Q. Q Сандроне обязательна; Q Одетты/Сахарозы по готовности. Последний луч Q попадает через 77 кадров после финального маркера (177f после старта Q); 78f учитываются только в конце боя и его DPS-окне. Путешественник считается в тренировочном режиме проекта; отсутствие целителя и щита, короткое окно Рассеивания и реальные задержки могут снизить результат.'
})
export const checksSandCmcKqm=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+sandCmcKqmId)&&b?.trim()===sandCmcKqmBody&&m?.length===4&&m[0]==='Sandrone'&&sandCmcKqmRow.members.every(k=>m.includes(k))
export function sandCmcWindowBursts(profile,n,bursts){
 if(!Number.isInteger(n)||n<2||n>6||!checksSandCmcKqm(profile,profile?.body)||bursts?.TravelerCryo!==0.75)return bursts
 return {...bursts,TravelerCryo:(n-1)/n}
}
export function provesSandCmcKqm(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const h=(k,hit)=>stats?.source_damage_instances?.[members.indexOf(k)]?.sources?.[hit]
 const a=(k,move)=>stats?.character_actions?.[members.indexOf(k)]?.sources?.[move]
 const exact=(s,x)=>s?.min===x&&s?.max===x
 if(!exact(a('Sandrone','charge'),2*n)||!exact(h('Sandrone','Condensed Beam (Stellar-Swirl)'),6*n)||!exact(a('TravelerCryo','charge'),n-1)||!exact(h('TravelerCryo','Charge 0 (Stellar Swirl)'),n-1)||!exact(h('TravelerCryo','Charge 1 (Stellar Swirl)'),n-1)||!exact(a('Sucrose','skill'),2*n)||!exact(a('Sucrose','attack'),2*n)||!exact(a('TravelerCryo','burst'),n-1))return false
 const zero={min:0,max:0,mean:0},q=a('Sandrone','burst')??zero,ray=h('Sandrone','Convective Inhibition Ray (Stellar-Swirl)')??zero,j=h('TravelerCryo','Frostbound Javelin (Stellar Swirl)'),normal=h('TravelerCryo','Frostbound Javelin')
 return [q.min,q.max,q.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&q.min===n&&q.max===n&&q.min===ray.min&&q.max===ray.max&&Math.abs(q.mean-ray.mean)<1e-8&&j?.min>=3*(n-1)&&j?.max<=5*(n-1)&&(!normal||normal.max===0)
}
