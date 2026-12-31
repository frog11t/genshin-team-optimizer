// KQM 7.1 Sandrone guide, C6 Beidou sample; exact tap rejected
// in strict native because required Q failed. Hold-only adaptation follows
// https://keqingmains.com/q/sandrone-quickguide/
// 2026-12-18 Mobalytics Beidou guide supports Tap or Hold and Qiqi in
// Odette's slot; held release gains 8 Energy per stack, not a free parry.
// https://mobalytics.gg/genshin-impact/characters/beidou-build-guide
const m=['Sandrone','YaeMiko','Qiqi','Beidou']
const combo='sandrone charge[beams=3],skill; if .sandrone.burst.ready { sandrone burst; } sandrone charge[beams=3],skill,charge[beams=3],skill;'
const common={
 carry:'Sandrone',members:m,role:'main',active:'yaemiko',distance:2.4,
 requiredBursts:{Beidou:1},requiresConstellations:{Beidou:6},gearCoverage:'all-drafts',settleFrames:49,
}
const shifts=[['YaeMiko','Три E.'],['Qiqi','Только E.']]
const carryMove=['Sandrone','Три луча заряженной и E; Q по готовности. Затем ещё дважды три луча и E.']
const baseText='Состав Яэ Мико и Ци Ци с Бэй Доу из KQM. Ци Ци только E, поэтому не учитываются дополнительные баффы неиспользованной Q. Q Бэй Доу обязательна; Q Сандроне по готовности между заряженными. Баффы Бэй Доу для Звёздного сверхпроводника требуют C6 и Откровения ведьм; GOOD не хранит состояние задания. Компактный вариант на C0 Сандроне, кадры оценочные.'
export const sandYQiBeRows=Object.freeze([
 Object.freeze({...common,id:'sandrone-yae-qiqi-beidou-c6-hold-7-3',
 body:'yaemiko skill:3; qiqi skill; beidou skill[hold=2],burst; '+combo,
 link:'https://mobalytics.gg/genshin-impact/characters/beidou-build-guide',author:'Mobalytics · 18.12.2026, Beidou hold + Qiqi replacement; KQM same team',
 title:'Сандроне: Яэ Мико, Ци Ци и Бэй Доу C6 (удержание E)',
 moves:[...shifts,['Beidou','Удержать E до двух стаков Откровения ведьм (около 1,6 с), затем Q.'],carryMove],description:baseText+' Адаптация Mobalytics 7.3 с удержанием E, двумя стаками и их восстановлением энергии, без необходимости входящего удара.'}),
])
export function checksSandYQiBe(p,b,members=p?.members){
 if(members?.length!==4||members[0]!=='Sandrone'||!m.every(k=>members.includes(k)))return null
 const i=sandYQiBeRows.findIndex(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&b?.trim()===r.body)
 return i===0?'hold':null
}
export function provesSandYQiBe(stats,members,n,mode){
 if(!Number.isInteger(n)||n<2||mode!=='hold')return false
 const h=(k,hit)=>stats?.source_damage_instances?.[members.indexOf(k)]?.sources?.[hit]
 const a=(k,move)=>stats?.character_actions?.[members.indexOf(k)]?.sources?.[move]
 const exact=(s,x)=>s?.min===x&&s?.max===x,zero={min:0,max:0,mean:0}
 if(!exact(a('Sandrone','charge'),3*n)||!exact(h('Sandrone','Condensed Beam (Stellar-Conduct)'),9*n)||!exact(a('YaeMiko','skill'),3*n)||!exact(a('Qiqi','skill'),n)||!exact(a('Qiqi','burst')??zero,0)||!exact(h('Beidou','Tidecaller (Level 2)'),n)||!exact(h('Beidou','Stormbreaker (Initial)'),n)||!(h('Beidou','Stormbreaker (Bounce)')?.min>=n))return false
 const q=a('Sandrone','burst')??zero,ray=h('Sandrone','Convective Inhibition Ray (Stellar-Conduct)')??zero
 return [q.min,q.max,q.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&q.min>=0&&q.max<=n&&q.min===ray.min&&q.max===ray.max&&Math.abs(q.mean-ray.mean)<1e-8
}
