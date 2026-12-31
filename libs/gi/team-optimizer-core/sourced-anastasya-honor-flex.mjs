// GameWith 7.3 On-Field Stellar-Conduct: explicitly lists Nicole and
// Escoffier replacing Danica. KQM Odette's sample support orders:
// Yae 3E > Odette 2E > Nicole E / Escoffier E. Escoffier's own KQM
// guide also gives Yae 3E > (Escoffier Q) E > Odette 2E, Q when healing
// is needed or holding Symphonist. Current owner has no Symphonist.
// https://keqingmains.com/q/odette-quickguide/
// https://keqingmains.com/q/escoffier-quickguide/
// https://keqingmains.com/q/nicole-quickguide/
// https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide
// https://gamewith.net/genshin-impact/article/show/25145
export const honorFlexGuide='https://gamewith.net/genshin-impact/article/show/78430'
const team=s=>['Anastasya','YaeMiko','Odette',s]
const start='anastasya skill[hold=1],burst; if .anastasya.cons>=6 { anastasya skill; } '
const supports=[
 {key:'Nicole',id:'nicole',q:false,body:'yaemiko skill:3; odette skill:2; nicole skill; ',moves:[['YaeMiko','E трижды, без Q'],['Odette','E дважды'],['Nicole','E для щита и баффа ATK, без Q']],name:'Николь'},
 {key:'Escoffier',id:'escoffier',q:false,body:'yaemiko skill:3; odette skill:2; escoffier skill; ',moves:[['YaeMiko','E трижды, без Q'],['Odette','E дважды'],['Escoffier','E, без Q']],name:'Эскофье'},
 {key:'Escoffier',id:'escoffier',q:true,body:'yaemiko skill:3; if .escoffier.burst.ready { escoffier burst; } escoffier skill; odette skill:2; ',moves:[['YaeMiko','E трижды, без Q'],['Escoffier','Q по готовности перед E: вариант с лечением'],['Odette','E дважды']],name:'Эскофье'},
 {key:'Vodyanitsa',id:'vodyanitsa',q:false,body:'odette skill:2; yaemiko skill:3; vodyanitsa skill; ',moves:[['Odette','E дважды'],['YaeMiko','E трижды, без Q'],['Vodyanitsa','E для лечения и снижения Крио сопротивления, без Q']],name:'Водяница',active:'odette'}
]
const combos=[
 {key:'official',text:'N5, E×3',body:'anastasya attack:5,skill:3;',attacks:5,dooms:3,dashes:0},
 {key:'basic',text:'2N5, E×3',body:'anastasya attack:5,attack:5,skill:3;',attacks:10,dooms:3,dashes:0},
 {key:'hybrid',text:'N5 E, N5 E, N5',body:'anastasya attack:5,skill,attack:5,skill,attack:5;',attacks:15,dooms:2,dashes:0},
 {key:'hybridN3',text:'N5 E, N5 E, N3D N3',body:'anastasya attack:5,skill,attack:5,skill,attack:3,dash,attack:3;',attacks:16,dooms:2,dashes:1}
]
const desc='Отряд GameWith 7.3 с явной заменой Даники. Порядок саппортов из KQM, личная связка Царицы из официальной демонстрации (GameWith) и Mobalytics. Расчёт не переносит баффы Даники, учитывает фактические созвездия и экипировку, предполагает завершённое задание Witch’s Revelation у Яэ (GOOD не содержит состояние задания). Кадры и DPS моделируются, это не игровой замер.'
const specifics={
 nicole:' Николь использует E для щита и командного ATK, без Q по KQM для Звёздного сверхпроводника. Попадания E Николь и удержания E Царицы могут вызвать Таяние; их настоящая реакция сохраняется.',
 escoffier:' Эскофье использует E по KQM; Q не обязательна для Звёздного сверхпроводника, но нужна для лечения по ситуации.',
 escoffierQ:' Вариант из порядка KQM c Q Эскофье по готовности перед E для лечения; не приписывается неимеющееся сигнатурное оружие.'
}
// GameWith explicitly lists Vodyanitsa as the Danica substitute; retain
// their Odette -> Yae -> replacement order. KQM Vodyanitsa notes HP
// Additive DMG does not apply to direct Cryo Stellar-Conduct. Moba's
// SSC guide recommends E (Q unnecessary), not a fabricated SSw state.
// https://keqingmains.com/q/vodyanitsa-quickguide/
// https://mobalytics.gg/genshin-impact/characters/vodyanitsa-build-guide
const vodyDesc='Отряд GameWith 7.3: Водяница прямо указана как замена Даники, порядок Одетта E×2, Яэ E×3, Водяница E сохранён. Личная связка Царицы из официальной демонстрации и Mobalytics. Водяница даёт лечение и снижение Крио RES; её бонус к обычному Крио/Гидро урону не применяется к прямому Звёздному сверхпроводнику (KQM). Q пропускается по рекомендации Mobalytics. Расчёт предполагает завершённое задание Witch’s Revelation у Яэ; GOOD не содержит состояние задания. Учитываются фактические созвездия и вещи, кадры и DPS моделируются, это не игровой замер.'
const row=(s,c)=>({
 id:'anastasya-honor-yae-odette-'+s.id+'-'+c.key+(s.q?'-q':'-e'),carry:'Anastasya',members:team(s.key),role:'main',active:s.active??'yaemiko',distance:2.1,settleFrames:0,
 chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',sourcedReadyFallback:true,
 requiredBursts:{Anastasya:1},link:honorFlexGuide,author:s.key==='Vodyanitsa'?'GameWith 7.3; KQM · Vodyanitsa; Mobalytics · Anastasya, Vodyanitsa':'GameWith 7.3; KQM · Odette, '+s.key+'; Mobalytics · Anastasya',
 title:'Царица: Яэ, Одетта, '+s.name+' — '+c.text+(s.q?', Q Эскофье по готовности':', без Q саппорта'),
 body:s.body+start+c.body,
 moves:[...s.moves,['Anastasya','Удержать E, Q; при C6 дополнительная E. Затем '+c.text+'.']],
 description:s.key==='Vodyanitsa'?vodyDesc:desc+(s.q?specifics.escoffierQ:specifics[s.id])
})
export const honorFlexRows=Object.freeze(supports.flatMap(s=>combos.map(c=>row(s,c))))
export function honorFlexGate(p,body,constellation){
 const r=honorFlexRows.find(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&body?.trim()===r.body.trim())
 const c=r&&combos.find(c=>r.id.includes('-'+c.key+'-'))
 return c?{attacks:c.attacks,dooms:c.dooms,dashes:c.dashes,which:r.members[3],q:r.id.endsWith('-q'),c6:constellation===6}:null
}
export function provesHonorFlex(stats,members,rounds,gate){
 if(!gate||!Number.isInteger(rounds)||rounds<2)return false
 const q=members.indexOf('Anastasya'),y=members.indexOf('YaeMiko'),o=members.indexOf('Odette'),i=members.indexOf(gate.which)
 if([q,y,o,i].some(x=>x<0))return false
 const hit=stats?.source_damage_instances?.[q]?.sources, a=x=>stats?.character_actions?.[x]?.sources
 const exact=(x,n)=>n===0?(!x||x.min===0&&x.max===0):x?.min===n&&x.max===n&&x.mean===n
 const act=(x,k,n)=>exact(a(x)?.[k],n),h=(key,n)=>exact(hit?.[key],n)
 const sh=stats?.source_damage_instances?.[i]?.sources
 // Nicole can leave Pyro for Ana's single direct hold-E hit to reverse
 // Melt, while her own E may forward Melt. Both native labels are allowed
 // without changing the reaction. At most one such direct hit per cast
 // on the optimizer's single target: sum of the hit means == paid casts
 // proves none omitted, even if the individual min/max are uncorrelated.
 const splitDirect=(sources,key)=>{
  const zero={min:0,max:0,mean:0},hits=[key,key+' (melt)'].map(k=>sources?.[k]??zero)
  return hits.every(x=>[x.min,x.max,x.mean].every(Number.isFinite)&&x.min>=0&&x.max<=rounds)&&Math.abs(hits.reduce((n,x)=>n+x.mean,0)-rounds)<1e-8
 }
 const hold=gate.which==='Nicole'?splitDirect(hit,"Polestar's Divine Judgment (Hold)"):h("Polestar's Divine Judgment (Hold)",rounds)
 if(!hold||!h("The Evernight Yields to Dawn (Stellar-Conduct)",rounds)||
 !h('Palestar Edict: Doom 1',5*rounds)||!h('Palestar Edict: Doom 1 (Stellar-Conduct)',rounds)||!h('Palestar Edict: Doom 2 (Stellar-Conduct)',rounds)||
 !h('Palestar Edict: Doom 3 (Stellar-Conduct)',gate.dooms===3?rounds:0)||!h('Palestar Edict: Doom (C6) (Stellar-Conduct)',gate.c6?rounds:0)||
 !act(q,'skill',(1+gate.dooms+Number(gate.c6))*rounds)||!act(q,'attack',gate.attacks*rounds)||!act(q,'burst',rounds)||!act(q,'dash',gate.dashes*rounds)||
 !act(y,'skill',3*rounds)||!act(y,'burst',0)||!act(o,'skill',2*rounds)||!act(i,'skill',rounds))return false
 if(gate.which==='Nicole')return act(i,'burst',0)&&splitDirect(sh,'Revelation: Uncreated Light')
 if(gate.which==='Vodyanitsa')return act(i,'burst',0)&&exact(sh?.['Rechitativ: Sonorous Dawn'],rounds)
 if(gate.which!=='Escoffier'||!exact(sh?.['Low-Temperature Cooking'],rounds))return false
 if(!gate.q)return act(i,'burst',0)&&exact(sh?.['Scoring Cuts'],0)
 const z={min:0,max:0,mean:0},b=a(i)?.burst??z,hq=sh?.['Scoring Cuts']??z
 return [b.min,b.max,b.mean,hq.min,hq.max,hq.mean].every(Number.isFinite)&&b.min>=0&&b.max<=rounds&&b.min===hq.min&&b.max===hq.max&&Math.abs(b.mean-hq.mean)<1e-8
}
