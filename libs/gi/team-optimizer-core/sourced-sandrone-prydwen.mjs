import {provesConduct} from './sandrone-conduct-picker.mjs'
// Prydwen Yae guide, updated 28.12.2026, Premium Variant 2:
// https://www.prydwen.gg/genshin-impact/characters/yae-miko
// Explicit four-round average with 0.5s swap time, no 5-star weapon overrides.
export const sandEscoGuide='https://www.prydwen.gg/genshin-impact/characters/yae-miko'
export const sandEscoId='sandrone-yae-alyosha-escoffier-prydwen-7-3'
export const sandEscoBody='yaemiko skill:3; alyosha skill,burst; escoffier skill; sandrone charge[beams=3],skill,charge[beams=3],skill,charge[beams=3],skill,burst;'
export const sandEscoRow=Object.freeze({
 id:sandEscoId,carry:'Sandrone',role:'main',members:['Sandrone','YaeMiko','Alyosha','Escoffier'],active:'yaemiko',distance:2.4,
 body:sandEscoBody,link:sandEscoGuide,author:'Prydwen · 28.12.2026; KQM Sandrone',
 title:'Сандроне: Яэ Мико, Алёша и Эскофье — без Одетты',
 requiredBursts:{Alyosha:1,Sandrone:1},requiresConstellations:{Alyosha:6,YaeMiko:1},gearCoverage:'all-drafts',swapDelayFrames:30,settleFrames:78,
 moves:[['YaeMiko','Три E'],['Alyosha','E, затем Q'],['Escoffier','E; передать её Крио-частицы Сандроне'],['Sandrone','Три полные заряженные (по три луча), после каждой E; после последней E нажать Q.']],
 description:'Вариант Prydwen с Яэ C1, Алёшей C6 и свободной Одеттой. Сандроне C0 выполняет три серии. На C1+ короткие серии возможны, но не обязательно оптимальны. Для исходного расчёта используется заявленная задержка переключения 0,5 с. Q Алёши и Сандроне должны быть доступны каждый круг. Не копируются экипировка и цифры урона автора. Симуляция, не замер в игре.'
})
export const checksSandEsco=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+sandEscoId)&&b?.trim()===sandEscoBody&&m?.length===4&&m[0]==='Sandrone'&&sandEscoRow.members.every(k=>m.includes(k))
export const sandEscoSwapFrames=(p,b,m)=>checksSandEsco(p,b,m??p?.members)?30:6
export function provesSandEsco(stats,members,n){
 if(!provesConduct(stats,members,n))return false
 const acts=stats?.character_actions?.[members.indexOf('Sandrone')]?.sources
 return acts?.charge?.min===3*n&&acts?.charge?.max===3*n
}
