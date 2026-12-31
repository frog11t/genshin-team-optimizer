// GameWith 7.3 lists Diona as an alternative to Danica.
// KQM Diona, Stellar-Conduct example, exact support order hEQ; C6 required for buffs.
// https://keqingmains.com/q/diona-quickguide/
// https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide
export const honorDionaGuide='https://gamewith.net/genshin-impact/article/show/78430'
const team=['Anastasya','YaeMiko','Odette','Diona']
const core='yaemiko skill:3; odette skill:2; diona skill[hold=1]; '
const comboStart='anastasya skill[hold=1],burst; if .anastasya.cons>=6 { anastasya skill; } '
const combos=[
 {key:'official',text:'N5, E×3',body:'anastasya attack:5,skill:3;',attacks:5,dooms:3,dashes:0,qs:['e','q']},
 {key:'basic',text:'2N5, E×3',body:'anastasya attack:5,attack:5,skill:3;',attacks:10,dooms:3,dashes:0,qs:['e','q']},
 {key:'hybrid',text:'N5 E, N5 E, N5',body:'anastasya attack:5,skill,attack:5,skill,attack:5;',attacks:15,dooms:2,dashes:0,qs:['e','q']},
 {key:'hybridN3',text:'N5 E, N5 E, N3D N3',body:'anastasya attack:5,skill,attack:5,skill,attack:3,dash,attack:3;',attacks:16,dooms:2,dashes:1,qs:['e','q']}
]
const description='Отряд GameWith 7.3: Диона прямо указана как замена Даники. Порядок Яэ E×3, Одетта E×2, Диона удерживает E и при C6 нажимает Q взят из гайда KQM по Дионе для Звёздного сверхпроводника. Личные связки Царицы взяты из официальной демонстрации и Mobalytics 7.3. Для баффов Q Дионы требуется C6; при меньшем созвездии расчёт использует только фактические эффекты и помечается как условный. Вариант с щитом без Q доступен на любом созвездии. Расчёт предполагает завершённые задания Witch’s Revelation у Яэ и Дионы; GOOD не содержит состояние этих заданий. Кадры и DPS моделируются; не игровой замер.'
const row=(c,q)=>({
 id:'anastasya-honor-yae-odette-diona-'+c.key+'-'+q,carry:team[0],members:team,role:'main',active:'yaemiko',distance:2.1,settleFrames:0,
 chooserSourceOnly:true,requiresConstellations:q==='q'?{Diona:6}:{},gearCoverage:'all-drafts',sourcedReadyFallback:true,
 requiredBursts:{Anastasya:1,...(q==='q'?{Diona:1}:{})},link:honorDionaGuide,author:'GameWith 7.3; Mobalytics · Anastasya; KQM · Yae, Diona',
 title:'Царица: Яэ, Одетта, Диона — '+c.text+(q==='q'?', Q Дионы C6 каждый круг':', без Q Дионы'),
 body:core+(q==='q'?'diona burst; ':'')+comboStart+c.body,
 moves:[['YaeMiko','E трижды, без Q'],['Odette','E дважды'],['Diona',q==='q'?'Удержать E и Q каждый круг':'Удержать E для щита, без Q'],['Anastasya','Удержать E, Q; при C6 дополнительная E. Затем '+c.text+'.']],
 description
})
export const honorDionaRows=Object.freeze(combos.flatMap(c=>c.qs.map(q=>row(c,q))))
export function honorDionaGate(p,body,constellation){
 const r=honorDionaRows.find(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&body?.trim()===r.body.trim())
 const c=r&&combos.find(c=>r.id.startsWith('anastasya-honor-yae-odette-diona-'+c.key+'-'))
 return c?{attacks:c.attacks,dooms:c.dooms,dashes:c.dashes,q:r.requiredBursts.Diona===1,c6:constellation===6}:null
}
export function provesHonorDiona(stats,members,rounds,gate){
 if(!gate||!Number.isInteger(rounds)||rounds<2)return false
 const q=members.indexOf('Anastasya'),y=members.indexOf('YaeMiko'),o=members.indexOf('Odette'),i=members.indexOf('Diona')
 if([q,y,o,i].some(x=>x<0))return false
 const hit=stats?.source_damage_instances?.[q]?.sources, a=x=>stats?.character_actions?.[x]?.sources
 const exact=(x,n)=>n===0?(!x||x.min===0&&x.max===0):x?.min===n&&x.max===n&&x.mean===n
 const act=(x,k,n)=>exact(a(x)?.[k],n),h=(key,n)=>exact(hit?.[key],n)
 return h("Polestar's Divine Judgment (Hold)",rounds)&&h("The Evernight Yields to Dawn (Stellar-Conduct)",rounds)&&
 h('Palestar Edict: Doom 1',5*rounds)&&h('Palestar Edict: Doom 1 (Stellar-Conduct)',rounds)&&h('Palestar Edict: Doom 2 (Stellar-Conduct)',rounds)&&
 h('Palestar Edict: Doom 3 (Stellar-Conduct)',gate.dooms===3?rounds:0)&&h('Palestar Edict: Doom (C6) (Stellar-Conduct)',gate.c6?rounds:0)&&
 act(q,'skill',(1+gate.dooms+Number(gate.c6))*rounds)&&act(q,'attack',gate.attacks*rounds)&&act(q,'burst',rounds)&&act(q,'dash',gate.dashes*rounds)&&
 act(y,'skill',3*rounds)&&act(y,'burst',0)&&act(o,'skill',2*rounds)&&act(i,'skill',rounds)&&act(i,'burst',gate.q?rounds:0)&&exact(stats?.source_damage_instances?.[i]?.sources?.['Icy Paw'],5*rounds)&&exact(stats?.source_damage_instances?.[i]?.sources?.['Signature Mix (Initial)'],gate.q?rounds:0)
}
