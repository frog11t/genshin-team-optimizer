// GameWith, December 2026 / 7.3 On-Field Stellar-Conduct: removes Danica,
// explicitly allows Qiqi, and keeps Odette E,E -> Yae E,E,E -> sustain.
// KQM (Qiqi and Yae quick guides): Yae Skill-only in SC; Qiqi's C6 Q
// every rotation is valuable, optional before C6. Guides also recommend
// a longer Honor combo rather than forcing energy waiting into short N5.
// https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide
// https://gamewith.net/genshin-impact/article/show/25145
// https://keqingmains.com/q/qiqi-quickguide/
// https://keqingmains.com/q/yae-quickguide/
export const honorQiqiGuide='https://gamewith.net/genshin-impact/article/show/78430'
const team=['Anastasya','YaeMiko','Odette','Qiqi']
const core='odette skill:2; yaemiko skill:3; qiqi skill; '
const comboStart='anastasya skill[hold=1],burst; if .anastasya.cons>=6 { anastasya skill; } '
const combos=[
 {key:'official',text:'N5, E×3',body:'anastasya attack:5,skill:3;',attacks:5,dooms:3,dashes:0,qs:['q']},
 {key:'basic',text:'2N5, E×3',body:'anastasya attack:5,attack:5,skill:3;',attacks:10,dooms:3,dashes:0,qs:['e','q']},
 {key:'hybrid',text:'N5 E, N5 E, N5',body:'anastasya attack:5,skill,attack:5,skill,attack:5;',attacks:15,dooms:2,dashes:0,qs:['e','q']},
 {key:'hybridN3',text:'N5 E, N5 E, N3D N3',body:'anastasya attack:5,skill,attack:5,skill,attack:3,dash,attack:3;',attacks:16,dooms:2,dashes:1,qs:['e','q']}
]
const description='Отряд GameWith 7.3: Ци Ци прямо указана как замена Даники. Порядок E Одетты и Яэ сохранён; Яэ не использует Q по рекомендации KQM для Звёздного сверхпроводника. Личные связки Царицы взяты из официальной демонстрации (GameWith) и Mobalytics; варианты с двумя особенными E намеренно заменяют третью на обычные атаки. KQM рекомендует Q Ци Ци каждый круг при C6, но до C6 она опциональна. Вариант с Q каждый круг требует подтверждённой энергии, а не выдуманного созвездия. Расчёт предполагает завершённые задания Witch’s Revelation у Яэ и Ци Ци; GOOD не содержит состояние этих заданий. Кадры и DPS моделируются, это не игровой замер.'
const row=(c,q)=>({
 id:'anastasya-honor-yae-odette-qiqi-'+c.key+'-'+q,carry:team[0],members:team,role:'main',active:'odette',distance:2.1,settleFrames:0,
 chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',sourcedReadyFallback:true,
 requiredBursts:{Anastasya:1,...(q==='q'?{Qiqi:1}:{})},link:honorQiqiGuide,author:'GameWith 7.3; Mobalytics · Anastasya; KQM · Yae, Qiqi',
 title:'Царица: Яэ, Одетта, Ци Ци — '+c.text+(q==='q'?', Q Ци Ци каждый круг':', без Q Ци Ци'),
 body:core+(q==='q'?'qiqi burst; ':'')+comboStart+c.body,
 moves:[['Odette','E дважды'],['YaeMiko','E трижды, без Q'],['Qiqi',q==='q'?'E и Q каждый круг':'E без Q'],['Anastasya','Удержать E, Q; при C6 дополнительная E. Затем '+c.text+'.']],
 description
})
export const honorQiqiRows=Object.freeze(combos.flatMap(c=>c.qs.map(q=>row(c,q))))
export function honorQiqiGate(p,body,constellation){
 const r=honorQiqiRows.find(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&body?.trim()===r.body.trim())
 const c=r&&combos.find(c=>r.id.startsWith('anastasya-honor-yae-odette-qiqi-'+c.key+'-'))
 return c?{attacks:c.attacks,dooms:c.dooms,dashes:c.dashes,q:r.requiredBursts.Qiqi===1,c6:constellation===6}:null
}
export function provesHonorQiqi(stats,members,rounds,gate){
 if(!gate||!Number.isInteger(rounds)||rounds<2)return false
 const q=members.indexOf('Anastasya'),y=members.indexOf('YaeMiko'),o=members.indexOf('Odette'),i=members.indexOf('Qiqi')
 if([q,y,o,i].some(x=>x<0))return false
 const hit=stats?.source_damage_instances?.[q]?.sources, a=x=>stats?.character_actions?.[x]?.sources
 const exact=(x,n)=>n===0?(!x||x.min===0&&x.max===0):x?.min===n&&x.max===n&&x.mean===n
 const act=(x,k,n)=>exact(a(x)?.[k],n),h=(key,n)=>exact(hit?.[key],n)
 return h("Polestar's Divine Judgment (Hold)",rounds)&&h("The Evernight Yields to Dawn (Stellar-Conduct)",rounds)&&
 h('Palestar Edict: Doom 1',5*rounds)&&h('Palestar Edict: Doom 1 (Stellar-Conduct)',rounds)&&h('Palestar Edict: Doom 2 (Stellar-Conduct)',rounds)&&
 h('Palestar Edict: Doom 3 (Stellar-Conduct)',gate.dooms===3?rounds:0)&&h('Palestar Edict: Doom (C6) (Stellar-Conduct)',gate.c6?rounds:0)&&
 act(q,'skill',(1+gate.dooms+Number(gate.c6))*rounds)&&act(q,'attack',gate.attacks*rounds)&&act(q,'burst',rounds)&&act(q,'dash',gate.dashes*rounds)&&
 act(y,'skill',3*rounds)&&act(y,'burst',0)&&act(o,'skill',2*rounds)&&act(i,'skill',rounds)&&act(i,'burst',gate.q?rounds:0)
}
