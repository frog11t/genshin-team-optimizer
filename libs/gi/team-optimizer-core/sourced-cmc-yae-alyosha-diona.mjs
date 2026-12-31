// KQM Yae guide 7.1 explicitly gives both Limited Roster Alternatives
// combos for this exact team, short C2+ Alyosha and long C0-C1 Alyosha.
// First-/odd-round support Q cadence, Yae optional tail, no manufactured energy.
const members=['TravelerCryo','YaeMiko','Alyosha','Diona']
export const cmcYaeAlyoshaDionaIds=['cmc-yae-alyosha-diona-short','cmc-yae-alyosha-diona-long']
const alternate='if i==0 || i==2 || i==4 || i==6 || i==8 || i==10'
const short='travelercryo skill,attack:2,charge,dash,attack,charge,dash,attack:2,charge,burst,attack:2,charge; '
const long='travelercryo skill,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,burst,attack:2,charge,dash,attack:2,charge,dash; '
const body=s=>{
 const a=s?'alyosha skill; '+alternate+' { if .alyosha.burst.ready { alyosha burst; } } ':'alyosha skill,burst; '
 const d='diona skill[hold=1]; '+alternate+' { if .diona.burst.ready { diona burst; } } '
 const y='if .yaemiko.burst.ready { yaemiko skill'+(s?'':':2')+',burst; } else { travelercryo attack:2,charge; }'
 return 'yaemiko skill:3; '+a+d+(s?short:long)+y
}
const desc='Два точных комбо из KQM Yae Miko для этого отряда. В коротком варианте Алёша C2+ использует Q через круг, в длинном варианте для C0–C1 — в каждом круге (доступен и при C2+). Диона удерживает E каждый круг, Q по готовности в каждом нечётном круге; проверяется выполнение указанного ритма. Яэ в конце использует E или 2E и Q только если Q готова, иначе Путешественник выполняет дополнительную N2C. C0–C1 Алёши в коротком варианте только диагностический расчёт с текущим созвездием, без баффа C2. Путешественник рассчитывается в тренировочном режиме проекта, его параметры отмечаются отдельно. Расчёт предполагает завершённые задания Witch’s Revelation у Яэ Мико и Дионы; GOOD не содержит их состояние. Тайминги оценочные, DPS — симуляция.'
const row=(s,i)=>({
 id:cmcYaeAlyoshaDionaIds[i],carry:'TravelerCryo',members,role:'main',active:'yaemiko',body:body(s),distance:2.4,settleFrames:105,maxRounds:12,
 ...(s?{requiresConstellations:{Alyosha:2}}:{}),requiredBursts:{TravelerCryo:1,Alyosha:s?0.5:1,Diona:.5},gearCoverage:'all-drafts',
 link:'https://keqingmains.com/q/yae-quickguide/',author:'KQM · Yae Miko 7.1; KQM Alyosha 7.0',
 title:'Крио Путешественник: Яэ, Алёша и Диона — '+(s?'короткая ротация (Алёша C2+)':'длинная ротация (Алёша C0–C1)'),description:desc,
 moves:[['YaeMiko','EEE'],['Alyosha',s?'E, Q в нечётных кругах.':'E и Q.'],['Diona','Удерживать E, Q по готовности в нечётных кругах.'],['TravelerCryo',s?'E N2CD N1CD N2C Q N2C':'E 2×N2CD N2C Q 2×N2CD'],['YaeMiko',s?'E Q по готовности, иначе N2C Путешественника.':'2E Q по готовности, иначе N2C Путешественника.']]
})
export const cmcYaeAlyoshaDionaRows=Object.freeze([row(true,0),row(false,1)])
export function cmcYaeAlyoshaDionaGate(profile,script,team){
 const r=cmcYaeAlyoshaDionaRows.find(row=>[profile?.id,profile?.baseId].includes('source-'+row.id)&&script?.trim()===row.body.trim())
 if(!r||team?.length!==4||!members.every(k=>team.includes(k)))return undefined
 return {short:r.id===cmcYaeAlyoshaDionaIds[0]}
}
export function cmcYaeAlyoshaDionaBursts(profile,script,team,rounds,bursts){
 const gate=cmcYaeAlyoshaDionaGate(profile,script,team)
 if(!gate||!Number.isInteger(rounds)||rounds<2||rounds>12||bursts?.Diona!==.5)return bursts
 return {...bursts,Diona:Math.ceil(rounds/2)/rounds,...(gate.short&&bursts.Alyosha===.5?{Alyosha:Math.ceil(rounds/2)/rounds}:{})}
}
export function provesCmcYaeAlyoshaDiona(stats,team,rounds,gate){
 if(!gate||!Number.isInteger(rounds)||rounds<2||rounds>12||team?.length!==4||!members.every(k=>team.includes(k)))return false
 const acts=k=>stats?.character_actions?.[team.indexOf(k)]?.sources,hits=k=>stats?.source_damage_instances?.[team.indexOf(k)]?.sources
 const exact=(x,n)=>x?.min===n&&x.max===n&&x.mean===n,zero={min:0,max:0,mean:0}
 const c=acts('TravelerCryo'),y=acts('YaeMiko'),a=acts('Alyosha'),d=acts('Diona'),cHits=hits('TravelerCryo'),yHits=hits('YaeMiko'),dHits=hits('Diona')
 const q=y?.burst??zero,n=Math.ceil(rounds/2),cost=gate.short?1:2,baseCharge=gate.short?4:5,baseNA=gate.short?7:10,baseDash=gate.short?2:4
 if(![q.min,q.max,q.mean].every(Number.isFinite)||q.min<0||q.max>rounds||!exact(c?.skill,rounds)||!exact(c?.burst,rounds)||!exact(c?.dash,baseDash*rounds)||!exact(a?.skill,rounds)||!exact(a?.burst,gate.short?n:rounds)||!exact(d?.skill,rounds)||!exact(d?.burst,n)||!exact(dHits?.['Icy Paw'],5*rounds)||!exact(dHits?.['Signature Mix (Initial)'],n)||!exact(cHits?.['Ice Fog Piercer'],rounds))return false
 const matches=(stat,min,max,mean)=>Number.isFinite(stat?.mean)&&stat.min===min&&stat.max===max&&Math.abs(stat.mean-mean)<1e-8
 if(!matches(c?.charge,baseCharge*rounds+rounds-q.max,baseCharge*rounds+rounds-q.min,baseCharge*rounds+rounds-q.mean)||!matches(c?.attack,baseNA*rounds+2*(rounds-q.max),baseNA*rounds+2*(rounds-q.min),baseNA*rounds+2*(rounds-q.mean))||!matches(y?.skill,3*rounds+cost*q.min,3*rounds+cost*q.max,3*rounds+cost*q.mean)||!matches(yHits?.['Great Secret Art: Tenko Kenshin']??zero,q.min,q.max,q.mean)||!matches(yHits?.['Tenko Thunderbolt']??zero,3*q.min,3*q.max,3*q.mean))return false
 // A charged sword action has exactly two independent single-target hits;
 // only the true 15s/3-Icepoint enhanced CA converts. Verify all actual hits
 // without relabeling ordinary damage; its split may change with cadence.
 for(const key of ['Charge 0','Charge 1']){
  const regular=cHits?.[key]??zero,stellar=cHits?.[key+' (Stellar-Conduct)']??zero
  if(![regular.mean,stellar.mean].every(Number.isFinite)||Math.abs(regular.mean+stellar.mean-c.charge.mean)>1e-8)return false
 }
 const normal0=cHits?.['Normal 0']??zero,normal1=cHits?.['Normal 1']??zero
 if(![normal0.mean,normal1.mean].every(Number.isFinite)||Math.abs(normal0.mean+normal1.mean-c.attack.mean)>1e-8)return false
 // The actual number of Q javelins is set by paid Frostglow stacks, not
 // fabricated to maximum; require valid range and no ordinary conversion.
 const j=cHits?.['Frostbound Javelin (Stellar-Conduct)'],plain=cHits?.['Frostbound Javelin']??zero
 return Number.isFinite(j?.mean)&&j.min>=3*rounds&&j.max<=5*rounds&&exact(plain,0)
}
export function provesCmcYaeAlyoshaDionaRounds(sample,rounds,gate){
 const entries=sample?.rounds
 if(!gate||!Array.isArray(entries)||entries.length!==rounds)return false
 return entries.every((r,i)=>{
  const c=r.byCharacter?.TravelerCryo,y=r.byCharacter?.YaeMiko,a=r.byCharacter?.Alyosha,d=r.byCharacter?.Diona,n=Number(i%2===0),paid=y?.burst
  return c?.skill===1&&c?.burst===1&&a?.skill===1&&a?.burst===(gate.short?n:1)&&d?.skill===1&&d?.burst===n&&(paid===0||paid===1)&&y.skill===3+(gate.short?1:2)*paid
 })
}
