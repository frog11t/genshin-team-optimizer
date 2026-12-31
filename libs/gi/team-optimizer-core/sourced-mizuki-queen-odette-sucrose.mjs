// Released 7.3 source: starglittered's exact sequence confirmed by
// Ill_Reference6579; Sikq_matt confirms a single Sucrose E unless particles
// needed. Mobalytics Dec18 independently supports Sucrose as premium flex.
// https://www.reddit.com/r/MizukiMainsGI/comments/1yp85cr/mizuki_odette_anastasya_sucrose_rotation/
// https://mobalytics.gg/genshin-impact/teams/mizuki-ssw
// KQM full 10s Dreamdrifter; conservative 3 direct nukes in stationary model.
export const mzQueenOdSuId='mizuki-anastasya-odette-sucrose-simple-7-3'
export const mzQueenOdSuGuide='https://www.reddit.com/r/MizukiMainsGI/comments/1yp85cr/mizuki_odette_anastasya_sucrose_rotation/'
export const mzQueenOdSuBody='anastasya skill,burst; odette skill:2; sucrose skill; yumemizukimizuki skill; wait(180); wait(180); wait(180); wait(60);'
export const mzQueenOdSuRow=Object.freeze({
 id:mzQueenOdSuId,carry:'YumemizukiMizuki',members:['YumemizukiMizuki','Anastasya','Odette','Sucrose'],role:'main',active:'anastasya',distance:2.4,
 body:mzQueenOdSuBody,link:mzQueenOdSuGuide,author:'starglittered / Ill_Reference6579 · r/MizukiMainsGI, 7.3; Mobalytics 18.12.26',
 title:'Мидзуки: Царица, Одетта и Сахароза — простая ротация',
 requiredBursts:{Anastasya:1},gearCoverage:'all-drafts',settleFrames:180,
 moves:[['Anastasya','Короткая E, затем Q (Любовь); Триумф при возвращении автоматически после снятия печати.'],['Odette','Обычная, затем усиленная E.'],['Sucrose','Одна E. Источник не требует Q или тратить сразу остальные заряды.'],['YumemizukiMizuki','Одна E, полное окно парения; без принудительного сброса.']],
 description:'Опубликованный простой порядок после выхода Царицы, подтверждённый в обсуждении; Mobalytics рекомендует Сахарозу как альтернативного саппорта. Q Царицы обязательна; остальные Q не требуются источником. Статическая модель учитывает реально нанесённые звёздные удары Мидзуки, а не гарантирует четыре удара, которые зависят от позиционирования. Нет искусственного сброса E или начальной ауры; кадры полёта оценочные, не замер в игре.'
})
export const checksMzQueenOdSu=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+mzQueenOdSuId)&&b?.trim()===mzQueenOdSuBody&&m?.length===4&&m[0]==='YumemizukiMizuki'&&mzQueenOdSuRow.members.every(k=>m.includes(k))
export function provesMzQueenOdSu(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const h=(k,hit)=>stats?.source_damage_instances?.[members.indexOf(k)]?.sources?.[hit]
 const a=(k,move)=>stats?.character_actions?.[members.indexOf(k)]?.sources?.[move]
 const exact=(s,x)=>s?.min===x&&s?.max===x
 return exact(a('YumemizukiMizuki','skill'),n)&&exact(h('YumemizukiMizuki','Dreamdrifter (Stellar Swirl)'),3*n)&&
   exact(a('Anastasya','skill'),n)&&exact(a('Anastasya','burst'),n)&&exact(h('Anastasya','Palestar Edict: Triumph (Stellar Swirl)'),n-1)&&exact(a('Odette','skill'),2*n)&&exact(a('Sucrose','skill'),n)&&exact(h('Sucrose','Stellar Swirl'),n)
}
