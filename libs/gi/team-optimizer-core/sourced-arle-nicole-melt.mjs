// Existing local KQM DB source moved unchanged from dps-registry-data.
// Preserve its original native body, metadata and normal carry ranking.
import {withSourcedReadyFallback} from './sourced-ready-fallback.mjs'
export const arleNicoleMeltRow=Object.freeze({"id":"PLcrM9wMDLBM","carry":"Arlecchino","role":"main","members":["Arlecchino","Citlali","Sucrose","Nicole"],"active":"arlecchino","body":"arlecchino skill;nicole skill,burst;sucrose swap;if .sucrose.burst.ready { sucrose skill,dash,burst;} else { wait(24);sucrose skill,dash;} citlali skill,burst;arlecchino charge;arlecchino attack:6;arlecchino attack:6;arlecchino attack:3,dash;","author":"сообщество KQM","link":"https://db.kqm.gg/db/PLcrM9wMDLBM","distance":2.4,"settleFrames":null,"moves":[["Arlecchino","E"],["Nicole","E → Q"],["Sucrose","смена"],["Sucrose","E → D → Q"],["Sucrose","E → D"],["Citlali","E → Q"],["Arlecchino","C"],["Arlecchino","N6"],["Arlecchino","N6"],["Arlecchino","N3 → D"]]})
// The original hard-Q script stalled in the owner's 4-cycle control; its
// pre-existing, strictly verified Q-ready adaptation ran all 96 trials.
// Generate the existing fallback by the same canonical helper, never a
// parallel invented rotation or a second fallback based on selected support.
const original=arleNicoleMeltRow
const ready=withSourcedReadyFallback({...original,id:'source-'+original.id,kind:'curated'},original.carry)
if(!ready||ready.id!=='source-'+original.id+'-support-q-ready')throw Error('Missing canonical Nicole source adaptation')
export const arleNicoleReadyRow=Object.freeze({...original,id:ready.id.slice('source-'.length),body:ready.body,sourcedReadyFallback:true,
 title:'Арлекино с Николь: Таяние — Q союзников по готовности (адаптация)',
 description:'Адаптация опубликованного сценария KQM Sim DB. Q Николь и Ситлали используются по готовности; условная Q Сахарозы сохранена. Действия Арлекино неизменны. Исходный вариант с обязательными Q Николь и Ситлали на проверенной экипировке не завершил четыре круга; адаптация прошла 96/96. Расчёт по текущим вещам и созвездиям, не замер в игре.',
 moves:original.moves.map(([k,a])=>[k,(k==='Nicole'||k==='Citlali')&&a==='E → Q'?'E → Q по готовности':k==='Sucrose'&&a==='E → D → Q'?'E → D → Q, если готова':k==='Sucrose'&&a==='E → D'?'Если Q не готова: пауза 0,4 с, E → D':a])
})
