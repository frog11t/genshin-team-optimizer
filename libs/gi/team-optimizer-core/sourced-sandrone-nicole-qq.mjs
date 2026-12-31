// Released guides, independent normalized action facts:
// https://keqingmains.com/q/sandrone-quickguide/#Combos (C0: three CA/E, Q optional)
// https://keqingmains.com/q/qiqi-quickguide/ (Yae EEE, Qiqi E(Q), Nicole E)
// https://keqingmains.com/q/nicole-quickguide/ (Nicole first; Qiqi's Q at C6)
// https://mobalytics.gg/genshin-impact/characters/qiqi-build-guide (7.3 roster option)
// The first-order no-Q variant is deliberately excluded: native tests showed
// one ordinary Cryo beam rather than the expected full Stellar-Conduct sequence.
export const sandNicoleIds=Object.freeze([
 'sandrone-yae-qiqi-nicole-7-3',
 'sandrone-nicole-yae-qiqi-c6-ready-7-3',
 'sandrone-yae-qiqi-nicole-c6-ready-7-3',
 'sandrone-yae-qiqi-nicole-c6-all-q-7-3'
])
const nic='nicole skill; ',yae='yaemiko skill:3; ',qiqi='qiqi skill; '
const qReady='if .qiqi.burst.ready { qiqi burst; } '
const core='sandrone charge[beams=3],skill,charge[beams=3],skill,charge[beams=3],skill'
const ready=core+'; if .sandrone.burst.ready { sandrone burst; }'
const all=core+',burst;'
const team=['Sandrone','YaeMiko','Qiqi','Nicole']
const link='https://keqingmains.com/q/qiqi-quickguide/'
const c6={Qiqi:6}
const description='Три короткие заряженные Сандроне, каждая завершена после третьего луча и E. Порядок поддержки по KQM; Q Николь не требуется. Короткие серии выполняются и на более высоких созвездиях, но могут быть не оптимальны. Полные серии и оплаченные Q подтверждаются нативно; кадры оценочные. Расчёт предполагает завершённые задания Witch’s Revelation у Ци Ци и Яэ Мико; GOOD не содержит состояние этих заданий.'
const row=(id,first,q,tail,title,bursts={},gate={})=>({
 id,carry:'Sandrone',members:team,role:'main',active:first?'nicole':'yaemiko',distance:2.4,
 body:(first?nic+yae+qiqi+q:yae+qiqi+q+nic)+tail,
 link:first?'https://keqingmains.com/q/nicole-quickguide/':link,author:'KQM · Qiqi/Nicole и Sandrone; Mobalytics 7.3',
 title,requiredBursts:bursts,...(gate.Qiqi?{requiresConstellations:gate}:{}),gearCoverage:'all-drafts',settleFrames:78,
 moves:[
  ...(first?[['Nicole','E'],['YaeMiko','EEE'],['Qiqi',q===qReady?'E, Q по готовности':'E']]:
    [['YaeMiko','EEE'],['Qiqi',q===qReady?'E, Q по готовности':q?'EQ':'E'],['Nicole','E']]),
  ['Sandrone','Трижды: удерживать до трёх лучей, затем E; '+(tail===all?'Q обязательно каждый круг.':'Q по готовности.')]
 ],
 description:description+(tail===all?' Обе Q обязательны каждый круг; учитываются энергия и ожидание.':' Q Сандроне используется по готовности, а не через ожидание недостающей энергии.')+(q?' Эта версия с Q Ци Ци требует C6 для бонуса.':' Версия без Q Ци Ци доступна на любом её созвездии.')
})
export const sandNicoleRows=Object.freeze([
 row(sandNicoleIds[0],false,'',ready,'Сандроне: Яэ, Ци Ци, Николь — без Q Ци Ци'),
 row(sandNicoleIds[1],true,qReady,ready,'Сандроне: Николь первой, Ци Ци C6 — обе Q по готовности',{},c6),
 row(sandNicoleIds[2],false,qReady,ready,'Сандроне: Яэ, Ци Ци C6, Николь — обе Q по готовности',{},c6),
 row(sandNicoleIds[3],false,'qiqi burst; ',all,'Сандроне: Яэ, Ци Ци C6, Николь — две Q каждый круг',{Qiqi:1,Sandrone:1},c6)
])
export const checksSandNicole=(p,body)=>sandNicoleRows.some(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&body?.trim()===r.body.trim())
export function provesSandNicole(stats,members,rounds){
 const i=members.indexOf('Sandrone'), hits=stats?.source_damage_instances?.[i]?.sources, actions=stats?.character_actions?.[i]?.sources
 const beam=hits?.['Condensed Beam (Stellar-Conduct)']
 if(i<0||!Number.isInteger(rounds)||rounds<2||beam?.min!==9*rounds||beam.max!==9*rounds)return false
 // One final ray per paid Q; all source damage-instance counts are
 // nonnegative. Matching mean and extrema to the observed Q count rules out
 // missing rays without forcing Q when the user doesn't have the Energy.
 if(!actions||!Number.isFinite(actions.charge?.mean)||actions.charge.mean!==rounds*3)return false
 const zero={min:0,max:0,mean:0}
 const q=actions.burst??zero,ray=hits?.['Convective Inhibition Ray (Stellar-Conduct)']??zero
 return [q.min,q.max,q.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&q.min>=0&&q.max<=rounds&&q.min===ray.min&&q.max===ray.max&&Math.abs(q.mean-ray.mean)<1e-8
}
