export const honorSwirlId='anastasya-honor-vodyanitsa-sucrose-faruzan-7-3'
export const honorSwirlBody='vodyanitsa skill,burst; anastasya skill[hold=1]; sucrose skill,burst; faruzan skill,burst; anastasya burst; if .anastasya.cons>=6 { anastasya skill; } anastasya attack:5,skill,attack:5,skill:2;'
// Source separates support order from the normal-attack combo. The personal
// starter was published by Mobalytics, not demonstrated in the exact quartet.
// https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide (Basic Rotation)
// https://library.keqingmains.com/characters/cryo/anastasya (Honor, Doom 1-2-3)
export const honorSwirlRow=Object.freeze({id:honorSwirlId,carry:'Anastasya',members:['Anastasya','Vodyanitsa','Sucrose','Faruzan'],role:'main',active:'vodyanitsa',distance:2.4,
 chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',requiredBursts:{Vodyanitsa:1,Sucrose:1,Faruzan:1,Anastasya:1},settleFrames:0,
 author:'GameWith · On-Field Stellar Swirl; Mobalytics; KQM Library',
 link:'https://gamewith.net/genshin-impact/article/show/78430',
 title:'Царица: Звёздное рассеивание с Водяницей, Сахарозой и Фарузан',
 body:honorSwirlBody,moves:[['Vodyanitsa','E и Q.'],['Anastasya','Удержать E, затем уйти с поля.'],['Sucrose','E и Q.'],['Faruzan','E и Q. Если у Сахарозы «Эпос», его бафф перейдёт именно сюда.'],['Anastasya','Q (на C6 сразу дополнительная короткая E). Пять обычных атак, первая особая E; пять обычных атак, затем вторая и третья особые E.']],
 description:'Порядок отряда взят из GameWith; базовая личная связка Царицы уточнена по Mobalytics, три фазы особой E — по KQM. Для этой последовательности нужны все четыре Q в каждом круге. Не приписывай Царице бафф «Эпоса» после перехода с Сахарозы на Фарузан. Длительности моделируются, это не игровой замер.'
})

const id='source-'+honorSwirlId
export const checkHonorSwirl=(p,body)=>[p?.id,p?.baseId].includes(id)&&body?.trim()===honorSwirlBody
export function provesHonorSwirl(stats,members,rounds,freezable) {
 if(!Number.isInteger(rounds)||rounds<2)return false
 const hit=stats?.source_damage_instances?.[members.indexOf('Anastasya')]?.sources
 const exact=(key,n)=>hit?.[key]?.min===n&&hit?.[key]?.max===n
 // The first five Cryo hits prove stage 1 even when its finisher is a mix
 // of Swirl and fallback on a boss. Stages 2 and 3 must run under Radiance.
 return exact('Palestar Edict: Doom 1',rounds*5)&&(!freezable||exact('Palestar Edict: Doom 1 (Stellar Swirl)',rounds))&&exact('Palestar Edict: Doom 2 (Stellar Swirl)',rounds)&&exact('Palestar Edict: Doom 3 (Stellar Swirl)',rounds)
}
