// talah, Mobalytics Dec 18, 2026 / 7.3, exact Full Premium CMC/Anastasya:
// https://mobalytics.gg/genshin-impact/teams/cmc-sc
// Their Love combo defines first tap as post-Seal Triumph, available only
// after first rotation. Native auto-casts that Triumph upon returning.
// https://mobalytics.gg/genshin-impact/profile/mobalytics/characters/anastasya-build-guide
// Icy Veins 7.3 Dec 15 independently recommends this exact four-unit roster.
// https://www.icy-veins.com/genshin-impact/cryo-traveler-team-guide
const team=['TravelerCryo','YaeMiko','Odette','Anastasya']
export const cmcQueenYaeGuide='https://mobalytics.gg/genshin-impact/teams/cmc-sc'
const core='yaemiko skill:3; odette skill:2; anastasya skill,burst; travelercryo skill,attack:2,charge,attack:2,charge,attack,charge,burst;'
const extra=' travelercryo attack:2,charge,attack:2,charge,attack:2,charge;'
const common={carry:'TravelerCryo',members:team,role:'main',active:'yaemiko',distance:2.4,requiredBursts:{TravelerCryo:1,Anastasya:1},gearCoverage:'all-drafts',settleFrames:60,link:cmcQueenYaeGuide}
const desc='Состав Крио Путешественника из опубликованного гайда 7.3; Одетта и Яэ наносят урон вне поля, Царица — Любовь, не Честь. Первый тап E Царицы после первого круга означает Триумф при возвращении, который движок вызывает автоматически; не добавляем вторую обычную E. Q Царицы и Путешественника обязательны. Подтверждаем полный залп Q и два попадания усиленной заряженной до Q. Источник называет последнюю C усиленной, но по реальному набору очков во всех проверенных кругах усиление срабатывало раньше; не принуждаем номер удара. Путешественник рассчитывается в тренировочном режиме проекта с отдельной пометкой. Перед последней заряженной учтена обязательная N1 мечника (KQM TCL Frames). Нет искусственной начальной ауры или гарантированных частиц, тайминги модельные.'
const moves=[['YaeMiko','Три E.'],['Odette','Два E — обычная и усиленная.'],['Anastasya','Автоматический Триумф при возвращении после первой печати, E (Любовь) и Q.']]
export const cmcQueenYaeRows=Object.freeze([
 Object.freeze({...common,id:'cmc-queen-odette-yae-moba-filler3-7-3',body:core+extra,author:'talah · Mobalytics 18.12.2026 + Stellar-Conduct 22.12.2026; Icy Veins 7.3',title:'Крио Путешественник: Царица, Одетта, Яэ Мико (3 N2C после Q)',moves:[...moves,['TravelerCryo','E, N2C, N2C, N1C, Q, затем три N2C. Усиление Инея автоматически срабатывает на первой готовой заряженной перед Q.']],description:desc+' Основной источник допускает заполнение времени обычными и заряженными; три N2C после Q — документированная адаптация комбо Путешественника из отдельного гайда Mobalytics 22.12.2026, не заявленная исходником точная длина для этого состава. Ядро без заполнения и два N2C в проверке оставляли ожидание Q Царицы; три N2C обеспечивают её 18с перезарядку без скрытых ожиданий. https://mobalytics.gg/genshin-impact/guides/stellar-conduct'})
])
export function checksCmcQueenYae(p,b,m=p?.members){
 if(m?.length!==4||m[0]!=='TravelerCryo'||!team.every(k=>m.includes(k)))return 0
 const i=cmcQueenYaeRows.findIndex(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&b?.trim()===r.body)
 return i===0?6:0
}
export function provesCmcQueenYae(s,m,n,charges){
 if(!Number.isInteger(n)||n<2||charges!==6)return false
 const h=(k,hit)=>s?.source_damage_instances?.[m.indexOf(k)]?.sources?.[hit],a=(k,move)=>s?.character_actions?.[m.indexOf(k)]?.sources?.[move]
 const exact=(v,num)=>v?.min===num&&v?.max===num,zero={min:0,max:0,mean:0}
 if(!m.every((_,i)=>['skill_cd','burst_cd','swap_cd','insufficient_energy','insufficient_stamina'].every(k=>s?.failed_actions?.[i]?.[k]?.max===0)))return false
 return exact(a('TravelerCryo','skill'),n)&&exact(a('TravelerCryo','charge'),charges*n)&&exact(a('TravelerCryo','attack'),11*n)&&exact(a('TravelerCryo','burst'),n)&&
  exact(h('TravelerCryo','Charge 0 (Stellar-Conduct)'),n)&&exact(h('TravelerCryo','Charge 1 (Stellar-Conduct)'),n)&&exact(h('TravelerCryo','Frostbound Javelin (Stellar-Conduct)'),5*n)&&
  exact(a('YaeMiko','skill'),3*n)&&exact(a('Odette','skill'),2*n)&&exact(a('Anastasya','skill'),n)&&exact(a('Anastasya','burst'),n)&&exact(h('Anastasya','Palestar Edict: Triumph (Stellar-Conduct)'),n-1)&&
  exact(a('YaeMiko','burst')??zero,0)&&exact(a('Odette','burst')??zero,0)
}

// First-trial control log supplements aggregate all-trial hit/cadence proof:
// one real upgraded two-hit CA before every paid Traveler Q, never injected.
export function provesCmcQueenYaeSample(logs,m,n){
 const actor=m.indexOf('TravelerCryo')
 if(actor<0||!Array.isArray(logs)||!Number.isInteger(n)||n<2)return false
 const ends=logs.filter(e=>e?.event==='user'&&/^go-team-round-end:[0-9]+$/.test(e.msg??''))
 if(ends.length!==n||ends.some((e,i)=>e.msg!=='go-team-round-end:'+i||!Number.isFinite(e.frame)||e.frame<=(ends[i-1]?.frame??-1)))return false
 for(let i=0;i<n;i++){
  const begin=ends[i-1]?.frame??-1,end=ends[i].frame
  const events=logs.filter(e=>e?.char_index===actor&&e.frame>begin&&e.frame<=end)
  const paid=events.filter(e=>e.event==='action'&&/^executed burst(?:\[.*\])?$/.test(e.msg??''))
  if(paid.length!==1)return false
  for(const hit of ['Charge 0 (Stellar-Conduct)','Charge 1 (Stellar-Conduct)']){
   const xs=events.filter(e=>e.event==='damage'&&e.msg===hit)
   if(xs.length!==1||xs[0].frame>=paid[0].frame)return false
  }
 }
 return true
}
