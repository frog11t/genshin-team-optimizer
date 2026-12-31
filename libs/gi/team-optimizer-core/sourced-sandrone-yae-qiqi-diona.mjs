// KQM 7.1 Sandrone guide, Yae/Qiqi core, Sample Rotation (C6 Diona):
// Yae 3E -> Qiqi E -> Diona hEQ -> Sandrone default 3CE (Q), Q in between.
// https://keqingmains.com/q/sandrone-quickguide/
// Keep source's E-only Qiqi, even on C6; don't inject the optional C6 Q from
// a different team, or attribute its extra Radiance/party buff.
export const sandYQiDiId='sandrone-yae-qiqi-diona-c6-kqm-7-3'
export const sandYQiDiBody='yaemiko skill:3; qiqi skill; diona skill[hold=1],burst; sandrone charge[beams=3],skill; if .sandrone.burst.ready { sandrone burst; } sandrone charge[beams=3],skill,charge[beams=3],skill;'
export const sandYQiDiRow=Object.freeze({
 id:sandYQiDiId,carry:'Sandrone',members:['Sandrone','YaeMiko','Qiqi','Diona'],role:'main',active:'yaemiko',distance:2.4,
 body:sandYQiDiBody,link:'https://keqingmains.com/q/sandrone-quickguide/',author:'KQM · Sandrone 7.1, Qiqi core / C6 Diona; GameWith 7.3 synergy',
 title:'Сандроне: Яэ Мико, Ци Ци и Диона C6',
 requiredBursts:{Diona:1},requiresConstellations:{Diona:6},gearCoverage:'all-drafts',settleFrames:49,
 moves:[['YaeMiko','Три E.'],['Qiqi','Только E.'],['Diona','Удержать E для пяти лап, затем обязательная Q.'],['Sandrone','Три луча заряженной и E; Q по готовности. Затем ещё дважды три луча и E.']],
 description:'Отдельный состав без Одетты из KQM Sandrone: Яэ Мико и Ци Ци, четвёртый слот — Диона C6. Ротация именно с E Ци Ци, поэтому не считаются дополнительные баффы её неиспользованной Q. Диона C6 и её Откровение ведьм нужны для заявленного звёздного баффа; состояние задания GOOD не хранит. Q Дионы обязательна, Q Сандроне — по готовности. Компактная связка на C0, без выдуманных попаданий или стартовой энергии; не обещает оптимальную длительность при C1+ Сандроне.'
})
export const checksSandYQiDi=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+sandYQiDiId)&&b?.trim()===sandYQiDiBody&&m?.length===4&&m[0]==='Sandrone'&&sandYQiDiRow.members.every(k=>m.includes(k))
export function provesSandYQiDi(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const h=(k,hit)=>stats?.source_damage_instances?.[members.indexOf(k)]?.sources?.[hit]
 const a=(k,move)=>stats?.character_actions?.[members.indexOf(k)]?.sources?.[move]
 const exact=(s,x)=>s?.min===x&&s?.max===x,zero={min:0,max:0,mean:0}
 if(!exact(a('Sandrone','charge'),3*n)||!exact(h('Sandrone','Condensed Beam (Stellar-Conduct)'),9*n)||!exact(a('YaeMiko','skill'),3*n)||!exact(a('Qiqi','skill'),n)||!exact(a('Qiqi','burst')??zero,0)||!exact(h('Diona','Icy Paw'),5*n)||!exact(h('Diona','Signature Mix (Initial)'),n))return false
 const q=a('Sandrone','burst')??zero,ray=h('Sandrone','Convective Inhibition Ray (Stellar-Conduct)')??zero
 return [q.min,q.max,q.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&q.min>=0&&q.max<=n&&q.min===ray.min&&q.max===ray.max&&Math.abs(q.mean-ray.mean)<1e-8
}
