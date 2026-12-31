// GameWith Qiqi Teams, Dec 16 2026, Stellar Swirl rotation, explicitly
// lists Mizuki as the alternative to Vesna. Mizuki Q-ready/full E from
// Mobalytics Dec 18, 2026. Native Traveler CA is a real N1C (normal
// precedes the charged attack), not an unsupported stand-alone CA.
// The Tsaritsa's return after Seal removal causes automatic Triumph.
export const mzQueenQiCmcGuide='https://gamewith.net/genshin-impact/article/show/39667'
export const mzQueenQiCmcIds=['mizuki-queen-qi-cmc-e','mizuki-queen-qi-cmc-mzq','mizuki-queen-qi-cmc-qiqiq','mizuki-queen-qi-cmc-bothq']
const team=['YumemizukiMizuki','Qiqi','Anastasya','TravelerCryo']
const qi='qiqi skill; ',qiQ=qi+'if .qiqi.burst.ready { qiqi burst; } '
const core='anastasya skill,burst; travelercryo skill,attack,charge,burst; '
const mz='yumemizukimizuki',e=mz+' skill; wait(180); wait(180); wait(180); wait(60); '
const eq=mz+' skill; phase=0; if .'+mz+'.burst.ready { '+mz+' burst; phase=1; } wait(180); wait(180); wait(120); if phase==0 { wait(120); } '
const desc='Отряд из гайда GameWith 7.3 с заменой Весны на Мидзуки, которую источник прямо допускает. Ци Ци E, Царица E Q в Любви, Крио Путешественник E N1C Q, Мидзуки полное парение, возврат Царицы для авто-Триумфа. Q Царицы и Путешественника обязательны; копья Путешественника до рассеивания могут наносить обычный Крио урон и не превращаются искусственно в Звёздное рассеивание. Кадры оценочные. Расчёт предполагает завершённые задания Witch’s Revelation у Мидзуки и Ци Ци; GOOD не содержит состояние этих заданий. Параметры тренировки Путешественника отмечаются отдельно. Опциональная Q Мидзуки по гайду Mobalytics: https://mobalytics.gg/genshin-impact/characters/yumemizuki-mizuki-build-guide.'
const row=(id,qm,qq)=>({
 id,carry:'YumemizukiMizuki',members:team,role:'main',active:'qiqi',body:(qq?qiQ:qi)+core+(qm?eq:e)+'anastasya swap;',distance:2.4,settleFrames:180,
 link:mzQueenQiCmcGuide,author:'GameWith 7.3 · Qiqi; Mobalytics · Mizuki Dec 18',
 title:'Мидзуки: Царица, Ци Ци и Крио Путешественник — '+(qm?'Q Мидзуки по готовности':'без Q Мидзуки')+(qq?', Q Ци Ци по готовности':''),
 description:desc,requiredBursts:{Anastasya:1,TravelerCryo:1},gearCoverage:'all-drafts',
 moves:[['Qiqi',qq?'E, Q по готовности':'E'],['Anastasya','Короткая E и Q: Любовь вне поля'],['TravelerCryo','E, N1C, Q'],['YumemizukiMizuki',qm?'E, Q по готовности и полное парение.':'E, полное парение.'],['Anastasya','Вернуться после снятия печати: Триумф срабатывает автоматически.']]
})
export const mzQueenQiCmcRows=Object.freeze([row(mzQueenQiCmcIds[0],false,false),row(mzQueenQiCmcIds[1],true,false),row(mzQueenQiCmcIds[2],false,true),row(mzQueenQiCmcIds[3],true,true)])
export const checksMzQueenQiCmc=(p,body)=>mzQueenQiCmcRows.some(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&body?.trim()===r.body.trim())
export function provesMzQueenQiCmc(stats,members,rounds){
 if(!Number.isInteger(rounds)||rounds<2)return false
 const q=members.indexOf('Anastasya'),c=members.indexOf('TravelerCryo'),m=members.indexOf('YumemizukiMizuki'),qi=members.indexOf('Qiqi')
 if([q,c,m,qi].some(i=>i<0))return false
 const act=i=>stats?.character_actions?.[i]?.sources, hits=stats?.source_damage_instances?.[q]?.sources
 const exact=(o,n)=>o?.min===n&&o.max===n&&o.mean===n
 // Explicit end-of-cycle return: every paid Love Q has one real auto
 // Triumph, including the first cycle; no missing Seal or extra normal E.
 // Traveler's javelin conversion is deliberately not forced before SSw.
 return exact(hits?.['Palestar Edict: Triumph (Stellar Swirl)'],rounds)&&exact(act(q)?.skill,rounds)&&exact(act(q)?.burst,rounds)&&
 exact(act(c)?.skill,rounds)&&exact(act(c)?.charge,rounds)&&exact(act(c)?.burst,rounds)&&exact(act(m)?.skill,rounds)&&exact(act(qi)?.skill,rounds)
}
