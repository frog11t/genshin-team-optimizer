import {provesHonorSwirl} from './sourced-honor-swirl.mjs'
export const ventiHonorId='anastasya-honor-venti-cryo-traveler-odette-7-3'
export const ventiHonorBody='venti skill; travelercryo skill,burst; odette skill:2; venti skill,burst; anastasya skill[hold=1],burst; if .anastasya.cons>=6 { anastasya skill; } anastasya attack:5,skill,attack:5,skill:2;'
// Exact rotation, published by Mobalytics Dec 27 in Stellar Swirl section. The
// optional Traveler CA and optional filler N3 are omitted, not replaced.
// Mechanics corroboration: https://library.keqingmains.com/characters/cryo/anastasya
// https://library.keqingmains.com/characters/cryo/traveler-cryo
export const ventiHonorRow=Object.freeze({id:ventiHonorId,carry:'Anastasya',members:['Anastasya','Odette','Venti','TravelerCryo'],role:'main',active:'venti',distance:2.4,
 chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',requiredBursts:{Venti:1,TravelerCryo:1,Anastasya:1},settleFrames:0,link:'https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide',
 author:'Mobalytics, 7.3; KQM Library', title:'Царица, Венти, Одетта и Крио Путешественник: Звёздное рассеивание',
 body:ventiHonorBody,moves:[['Venti','E; первый удар с нуля не рассеивает Крио.'],['TravelerCryo','E и Q.'],['Odette','E, усиленная E.'],['Venti','E и Q.'],['Anastasya','Удержать E и нажать Q. На C6 сразу ещё короткая E. Пять обычных и первая особая E; пять обычных, вторая и третья особые E.']],
 description:'В примере автора у цели уже есть Крио. Здесь первый выход начинается на нейтральном противнике: Крио-аура не добавляется бесплатно. Необязательные заряженная Путешественника и N3 перед Q Царицы пропущены. Крио Путешественник считается в тренировочном режиме; это не его импортированные таланты. Длительности оценочные.'
})

const id='source-'+ventiHonorId
export const checksVentiHonor=(p,body)=>[p?.id,p?.baseId].includes(id)&&body?.trim()===ventiHonorBody
export function provesVentiHonor(stats,members,n){
 if(!provesHonorSwirl(stats,members,n,true))return false
 const h=stats?.source_damage_instances?.[members.indexOf('Venti')]?.sources
 const exact=(k,x)=>h?.[k]?.min===x&&h?.[k]?.max===x
 // This four-person squad offers only Cryo to absorb. No assumed initial
 // aura: measured neutral-start first E is expressly not required to Swirl.
 return exact('Skyward Sonnett (Press)',2*n)&&exact("Wind's Grand Ode",20*n)&&exact("Wind's Grand Ode (Absorbed)",15*n)
}
