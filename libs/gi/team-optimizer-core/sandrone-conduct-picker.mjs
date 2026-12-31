import {sandYQiDiRow,sandYQiDiId} from './sourced-sandrone-yae-qiqi-diona.mjs'
import {sandDionaRow,sandDionaId} from './sourced-sandrone-diona-kqm.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue,artifactDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {sweepEvidence} from './final-rotation-sweep.mjs'
import {mainDpsStatus} from './main-dps-role.mjs'
// Keep this deliberately small: no invented fallback rotations or fourth CA.
// Each named order requires its own casts, energy and gear; the generated best
// result and project-history cache remain independent and are never overwritten.
const members=['Sandrone','YaeMiko','Odette','Alyosha']
const suffix='alyosha skill,burst; sandrone charge[beams=3],skill,burst,charge[beams=3],skill,charge[beams=3],skill;'
const specs=[
 ['source-sandrone-yae-first-conduct','GameWith: сначала Яэ','https://gamewith.net/genshin-impact/article/show/77292','yaemiko skill:3; odette skill:2; ','yaemiko'],
 ['source-sandrone-odette-first-conduct','Mobalytics: сначала Одетта','https://mobalytics.gg/genshin-impact/guides/stellar-conduct','odette skill:2; yaemiko skill:3; ','odette']
]
export const dionaExactGuideId='source-'+sandDionaId
export const qiqiDionaExactGuideId='source-'+sandYQiDiId
export const conductChoices=[...specs.map(([id,label,source])=>({id,label,source,members:[...members],anySelected:true})),
 {id:dionaExactGuideId,label:'KQM: удержание E Дионы',source:sandDionaRow.link,members:[...sandDionaRow.members],anySelected:true,requiresConstellations:{...sandDionaRow.requiresConstellations}},
 {id:qiqiDionaExactGuideId,label:'KQM: Ци Ци E и Диона C6',source:sandYQiDiRow.link,members:[...sandYQiDiRow.members],anySelected:true,requiresConstellations:{...sandYQiDiRow.requiresConstellations}}]
const sameGuideRoster=(m,roster)=>Array.isArray(m)&&m.length===4&&new Set(m).size===4&&roster.every(k=>m.includes(k))
export const matchesConduct=m=>sameGuideRoster(m,members)
export const matchesDionaGuide=m=>sameGuideRoster(m,sandDionaRow.members)
export const matchesQiqiDionaGuide=m=>sameGuideRoster(m,sandYQiDiRow.members)
const hasDionaC6=i=>i?.characters?.some(c=>c.key==='Diona'&&c.constellation===6)===true
export function getConductProfile(id,m,inventory) {
 // This is the existing canonical source, not a duplicate/new rotation. Its
 // native gate counts five held-E paws and every paid Diona/Sandrone burst.
 if(id===dionaExactGuideId||id===qiqiDionaExactGuideId){
  const r=id===dionaExactGuideId?sandDionaRow:sandYQiDiRow
  if(!sameGuideRoster(m,r.members)||!hasDionaC6(inventory))return null
  return {id,label:r.title,source:r.link,sourceAuthor:r.author,kind:'curated',members:[...r.members],body:r.body,active:r.active,
   distance:r.distance,settleFrames:r.settleFrames,requiredBursts:{...r.requiredBursts},gearCoverage:r.gearCoverage,
   steps:r.moves.map(([character,actions])=>({character,actions})),description:r.description+(id===dionaExactGuideId?' Расчёт предполагает завершённые задания Witch’s Revelation у Дионы и Яэ Мико; GOOD не содержит состояние этих заданий.':'')}
 }
 const spec=specs.find(s=>s[0]===id)
 if(!spec||!matchesConduct(m))return null
 const [key,label,source,head,active]=spec
 return {id:key,label,source,kind:'curated',members:[...members],body:head+suffix,active,
  distance:2.1,settleFrames:49,requiredBursts:{Alyosha:1,Sandrone:1},
  description:'Три серии по три луча. Алёша использует E → Q, Сандроне нажимает Q после первой серии. Взяты порядок и действия из гайда; вещи, созвездия и цифры урона рассчитываются по импорту.'}
}
export const exactConduct=p=>typeof p?.body==='string'&&specs.some(s=>s[0]===p.id)&&matchesConduct(p.members)&&p.members.every((k,i)=>k===members[i])&&getConductProfile(p.id,p.members)?.body===p.body
export function provesConduct(stats,actors,n){
 const h=stats?.source_damage_instances?.[actors.indexOf('Sandrone')]?.sources
 const exact=(k,v)=>h?.[k]?.min===v&&h[k].max===v
 return Number.isInteger(n)&&n>=2&&exact('Condensed Beam (Stellar-Conduct)',9*n)&&exact('Convective Inhibition Ray (Stellar-Conduct)',n)
}
// Bounded source-specific gear only on an explicit request. Reproduce the
// independent held-Diona native proof via general owned Favonius and ER/CR
// priorities; fall back to other legal energy/ordinary drafts on other bags.
function dionaGuideDrafts(inventory,search,options){
 if(!hasDionaC6(inventory))return []
 const m=[...sandDionaRow.members],owned=[...indexOwnedPhysicalItems(inventory.weapons,'weapon')]
 const fav=(who,key)=>owned.filter(([id,w])=>w.key===key&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,who,options)&&
   (options.fixedWeapons?.[who]==null||String(options.fixedWeapons[who])===id))
  .sort(([,a],[,b])=>b.level-a.level||b.refinement-a.refinement)[0]?.[0]
 const bow=fav('Diona','FavoniusWarbow'),sword=fav('Odette','FavoniusSword'),codex=fav('YaeMiko','FavoniusCodex')
 const original={...options.fixedWeapons},pinned=bow&&sword?{...original,Diona:bow,Odette:sword}:null
 const energyProfiles=(diona,other,sand)=>Object.fromEntries(m.map(k=>[k,{...options.profiles?.[k],
  weights:{...options.profiles?.[k]?.weights,enerRech_:k==='Diona'?diona:k==='Sandrone'?sand:other,critRate_:k==='Diona'?diona/2:2},
  mainStats:{...options.profiles?.[k]?.mainStats,sands:['enerRech_'],circlet:['critRate_']},softMains:true}]))
 const recipes=[...(pinned?[{fixedWeapons:pinned,profiles:energyProfiles(9,1,1)},
  {fixedWeapons:codex?{...pinned,YaeMiko:codex}:pinned,profiles:energyProfiles(12,2,1)}]:[]),
  {fixedWeapons:original,profiles:energyProfiles(12,2,2)},{fixedWeapons:original,profiles:options.profiles}]
 const prep=new WeakMap(),seen=new Set(),out=[]
 for(const r of recipes){
  const opts={...options,...r,_gearPreparation:prep,seedLayouts:false,limit:3,maxBuilds:3,teamBuilds:3}
  for(const d of (search(inventory,m,opts)?.builds??[]).slice(0,3)){
   if(!d?.assignments||checkAssignment(d.assignments,m).length||Object.entries(r.fixedWeapons).some(([k,id])=>id!=null&&String(d.assignments[k]?.weaponId)!==String(id)))continue
   const k=gearKey(d.assignments,m);if(seen.has(k))continue
   seen.add(k);out.push(d)
  }
 }
 return out
}
// The Qiqi core has no Odette battery. Use the exact independently verified
// triple-Fav energy recipe on actual available items, never mint R5 or
// substitute an extra Qiqi Burst/TTDS buff. Other inventories may try fewer
// pins and the same strict source gate; the ordinary ranking is untouched.
function qiqiDionaGuideDrafts(inventory,search,options){
 if(!hasDionaC6(inventory))return []
 const m=[...sandYQiDiRow.members],wp=indexOwnedPhysicalItems(inventory.weapons,'weapon'),art=indexOwnedPhysicalItems(inventory.artifacts,'artifact')
 const original={...options.fixedWeapons},fav=(who,key)=>[...wp].filter(([id,w])=>w.key===key&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,who,options)&&
   (original[who]==null||String(original[who])===id)&&!Object.entries(original).some(([k,p])=>k!==who&&p!=null&&String(p)===id))
  .sort(([,a],[,b])=>b.level-a.level||b.refinement-a.refinement)[0]?.[0]
 const targets=[['Diona','FavoniusWarbow'],['Qiqi','FavoniusSword'],['YaeMiko','FavoniusCodex']]
 const found=targets.map(([k,w])=>[k,fav(k,w)]).filter(([,id])=>id!=null),pinned={...original,...Object.fromEntries(found)}
 const energy=(er,cr)=>Object.fromEntries(m.map(k=>[k,{...options.profiles?.[k],
   weights:{...options.profiles?.[k]?.weights,enerRech_:k==='Diona'?er:k==='Sandrone'?1:0,critRate_:k==='Diona'?cr:k==='Sandrone'?2:6},
   mainStats:{...options.profiles?.[k]?.mainStats,sands:['enerRech_'],circlet:['critRate_']},softMains:true}]))
 const recipes=[...(found.length===3?[{fixedWeapons:pinned,profiles:energy(9,4.5)},{fixedWeapons:pinned,profiles:energy(12,6)}]:
    found.length?[{fixedWeapons:pinned,profiles:energy(12,6)}]:[]),
   {fixedWeapons:original,profiles:energy(20,8)},{fixedWeapons:original,profiles:options.profiles}]
 const prep=new WeakMap(),seen=new Set(),out=[]
 const samePin=(id,pin)=>pin==null||String(id)===String(pin)
 for(const r of recipes){
  const opts={...options,...r,_gearPreparation:prep,seedLayouts:false,limit:3,maxBuilds:3,teamBuilds:3}
  for(const d of (search(inventory,m,opts)?.builds??[]).slice(0,3)){
   if(!d?.assignments||checkAssignment(d.assignments,m).length)continue
   if(!m.every(k=>{
    const a=d.assignments[k],w=wp.get(String(a.weaponId))
    return w&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,k,options)&&samePin(a.weaponId,r.fixedWeapons[k])&&
      a.artifactIds.every((id,i)=>{
       const slot=EQUIPPED_SLOTS[i],item=art.get(String(id))
       return item?.slotKey===slot&&!artifactDataIssue(item)&&mayAssignPhysicalItem(item,k,options)&&samePin(id,options.fixedArtifacts?.[k]?.[slot])
      })
   }))continue
   const key=gearKey(d.assignments,m);if(seen.has(key))continue
   seen.add(key);out.push(d)
  }
 }
 return out
}
export function conductDrafts(inventory,m,search,options={}){
 if(matchesQiqiDionaGuide(m))return qiqiDionaGuideDrafts(inventory,search,options)
 if(matchesDionaGuide(m))return dionaGuideDrafts(inventory,search,options)
 if(!matchesConduct(m))return []
 // The selected support never becomes the heuristic carry for this exact
 // Sandrone source. Keep canonical slot order for equipment and proof.
 m=[...members]
 const prep=new WeakMap(),seen=new Set(),out=[]
 // Preserve actual physical inventory, respectLocks, weapon types and hard pins.
 for(const pair of [null,[5,3],[6,4]]){
  const ps={...options.profiles}
  if(pair)for(const [k,v] of [['Alyosha',pair[0]],['Sandrone',pair[1]]]){
    ps[k]={...ps[k],weights:{...ps[k]?.weights,enerRech_:v},softMains:true}
  }
  const opts={...options,_gearPreparation:prep,profiles:ps,seedLayouts:false,limit:4,maxBuilds:4,teamBuilds:4}
  for(const d of (search(inventory,m,opts)?.builds??[]).slice(0,4)){
   if(!d?.assignments||checkAssignment(d.assignments,m).length)continue
   if(Object.entries(options.fixedWeapons??{}).some(([k,id])=>id!=null&&String(d.assignments[k]?.weaponId)!==String(id)))continue
   const key=gearKey(d.assignments,m);if(seen.has(key))continue
   seen.add(key);out.push(d)
  }
 }
 return out
}
// Diagnostic rankings are local to the requested guide; never promote a
// mismatched result, 24-trial preview, or other-carry row to a winning card.
export async function rankConductDrafts({profile,drafts,members:m,objective,context,simulate,signal}){
 let best=null,verified=0;const reasons=new Set()
 for(const draft of drafts){
  signal?.throwIfAborted()
  const simulation=await simulate(profile,draft.assignments),r={members:[...m],assignments:draft.assignments,rotation:profile,simulation}
  if(!sweepEvidence(r,96,context)||simulation.method!=='gcsim'){
   reasons.add(simulation.reasonCode??'incomplete-proof');continue
  }
  const d=objective==='peak'?simulation.cumulativePeak?.dps:simulation.dps
  if(!Number.isFinite(d)||d<=0){reasons.add('missing-objective');continue}
  const role=mainDpsStatus(m[0],m,simulation)
  if(role!=='main'&&role!=='other'){reasons.add('missing-role');continue}
  verified++
  if(!best||d>best.score)best={...r,score:d,role}
 }
 return {selected:best,verified,tried:drafts.length,reasons:[...reasons]}
}
