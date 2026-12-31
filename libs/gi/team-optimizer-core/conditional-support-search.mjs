import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
// Diagnostic-only lane for authored sources requiring an ally constellation
// higher than the imported account. Never changes the account or feeds scores
// back into valid search, other-carry ranking, gear comparisons or history.
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {gearKey,checkAssignment,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {supportedEngineRoster} from './engine-catalog.mjs'
import {conditionalSourcedRosters,conditionalBuiltinRotations} from './dps-registry.mjs'
import {isAdvancedMityaSource} from './sourced-mitya-diona.mjs'
import {proposeMityaDionaGear} from './mitya-diona-energy-gear.mjs'

const CAP=12, DRAFTS=2
const sameMembers=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&new Set(a).size===4&&b.every(k=>a.includes(k))
const safeInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
const makeFailure=(meta,reason,reasonCode)=>({
 supported:false,conditional:true,intendedSourceValid:false,
 requiredConstellations:meta.requiredConstellations,unmetConstellations:meta.unmetConstellations,
 reason:'Условная ротация: не хватает созвездий союзников.',reasonCode:'conditional-source-unmet',
 diagnostic:{supported:false,reason,reasonCode},
})
const score=(d,objective)=>objective==='peak'&&Number.isFinite(d?.cumulativePeak?.dps)?d.cumulativePeak.dps:Number.isFinite(d?.dps)?d.dps:-Infinity

// This runs only on canonical imports from the existing server validator,
// yet independently checks ownership, support-only gates and source identity.
function checkMetadata(profile,owned,carry,members){
 if(!profile||profile.conditional!==true||profile.intendedSourceValid!==false||
    !sameMembers(profile.members,members)||profile.members[0]!==carry||
    typeof profile.id!=='string'||!profile.id.startsWith('source-')||!profile.requiredConstellations||
    !Array.isArray(profile.unmetConstellations)||!profile.unmetConstellations.length)return null
 const req=Object.entries(profile.requiredConstellations)
 if(req.some(([c,min])=>!members.includes(c)||!safeInt(min,1,6)))return null
 const actual=req.filter(([c,min])=>owned.get(c)<min).map(([character,required])=>({character,current:owned.get(character),required}))
 if(!actual.length||actual.some(x=>x.character===carry)||actual.length!==profile.unmetConstellations.length||
    actual.some(x=>!profile.unmetConstellations.some(y=>x.character===y.character&&x.current===y.current&&x.required===y.required)))return null
 return {requiredConstellations:Object.fromEntries(req),unmetConstellations:actual}
}

function validAssignment(assignments,members,options,wp,art){
 if(checkAssignment(assignments,members).length)return false
 const canUse=(item,c)=>item&&!(options.respectLocks&&item.lock&&!samePhysicalOwner(item.location,c))&&
   !(item.location&&!samePhysicalOwner(item.location,c)&&(options.allowBorrow===false||hasPhysicalOwner(options.protectedCharacters,item.location)))
 return members.every(c=>{
   const a=assignments[c],w=wp.get(String(a.weaponId))
   if(!canUse(w,c)||weaponDataIssue(w)||a.weapon?.key!==w.key||
      a.weapon?.level!==w.level||a.weapon?.refinement!==w.refinement||
      options.fixedWeapons?.[c]!=null&&String(options.fixedWeapons[c])!==String(a.weaponId))return false
   return a.artifactIds.every((id,i)=>{
     const item=art.get(String(id)),slot=EQUIPPED_SLOTS[i]
     return canUse(item,c)&&!artifactDataIssue(item)&&item.slotKey===slot&&
       (options.fixedArtifacts?.[c]?.[slot]==null||String(options.fixedArtifacts[c][slot])===String(id))
   })
 })
}
const outputRow=(members,assignments,rotation,meta,simulation)=>({
 members:[...members],assignments:assignments??{},rotation,
 conditional:true,intendedSourceValid:false,
 requiredConstellations:meta.requiredConstellations,unmetConstellations:meta.unmetConstellations,simulation,
})

/** A bounded lane independent of ordinary teams, allowing conditional-only rosters. */
export async function conditionalSupportSearch({b,gearInventory,searchGear,gearOptions,sim,executable,fixedSeed,strictFinalEvidence,
  signal,progress=()=>{},parallel=async(values,fn)=>{const rows=[];for(const v of values)rows.push(await fn(v));return rows},registry={conditionalSourcedRosters,conditionalBuiltinRotations}}){
 const rows=[],meta={conditionalProfiles:0,conditionalComputed:0,conditionalScreened:0,conditionalConfirmAttempts:0,conditionalTruncated:false,conditionalUncomputed:0}
 if(b.customRotation)return {rows,meta}
 const owned=new Map(b.inventory.characters.map(c=>[c.key,c.constellation??0])),excluded=new Set(b.excluded)
 const sources=[],seenProfiles=new Set()
 for(const group of registry.conditionalSourcedRosters(b.carry,b.inventory.characters)??[]){
  const members=group.members
  if(!supportedEngineRoster(members)||members[0]!==b.carry||
     members.some(c=>!owned.has(c)||excluded.has(c))||
     !b.locked.every(c=>members.includes(c))||
     b.mode==='gear'&&!sameMembers(members,[b.carry,...b.locked]))continue
  for(const profile of registry.conditionalBuiltinRotations(b.inventory,members,null)??[]){
   const info=checkMetadata(profile,owned,b.carry,members);if(!info)continue
   const id=JSON.stringify([members[0],...members.slice(1).sort(),profile.id]);if(seenProfiles.has(id))continue
   seenProfiles.add(id);sources.push({members,profile,info,group})
  }
 }
 meta.conditionalProfiles=sources.length
 meta.conditionalTruncated=sources.length>CAP
 meta.conditionalUncomputed=Math.max(0,sources.length-CAP)
 if(!sources.length)return {rows,meta}
 const wp=indexOwnedPhysicalItems(gearInventory.weapons,'weapon'),art=indexOwnedPhysicalItems(gearInventory.artifacts,'artifact')
 const gearCache=new Map()
 const diagnostic=async(members,assignments,profile,info,iterations)=>{
  signal?.throwIfAborted()
  if(!executable)return makeFailure(info,'Локальный движок не подключён.','conditional-engine-unavailable')
  if(!strictFinalEvidence)return makeFailure(info,'Нет движка, подтверждающего все 96 прогонов.','conditional-native-proof-unavailable')
  if(sim.hasMemoryReserve?.()===false)return makeFailure(info,'Недостаточно ресурсов для условной проверки.','conditional-resource-unavailable')
  try{
   const result=await sim.simulateTeam({inventory:b.inventory,members,loadout:assignments,fixedProfile:profile,profileId:profile.id,
      conditionalDiagnostic:true,rounds:b.rounds,iterations,seed:fixedSeed,freezable:b.freezable,targetLevel:b.targetLevel,
      targetResistance:b.targetResistance,executable,timeoutMs:iterations>=96?7500:3200,audit:iterations>=96,
      requireNativeRoundProof:iterations>=96,signal})
   signal?.throwIfAborted()
   // Preserve the explicit conditional envelope only. Never allow ordinary
   // supported:true or top-level rankable metrics to leak into this lane.
   if(result?.conditional!==true||result.intendedSourceValid!==false||result.supported!==false||
      !result.diagnostic||typeof result.diagnostic.supported!=='boolean')
    return makeFailure(info,'Движок не подтвердил отдельную условную диагностику.','conditional-envelope-invalid')
   const detail=result.diagnostic
   if(detail.supported&&(detail.iterations!==iterations||detail.rounds!==b.rounds||
      !Number.isFinite(detail.dps)||!Number.isFinite(detail.duration)||detail.duration<=0||detail.dps<=0||
      iterations>=96&&(!detail.roundProof?.complete||detail.roundProof.trials!==96||detail.roundProof.qualifiedTrials!==96||
       !Array.isArray(detail.roundProof.rounds)||detail.roundProof.rounds.length!==b.rounds||
       !detail.roundProof.rounds.every((r,i)=>r.index===i&&r.markerTrials===96&&r.combatTrials===96))))
    return makeFailure(info,'Движок не подтвердил окно условной симуляции.','conditional-proof-invalid')
   return {supported:false,conditional:true,intendedSourceValid:false,requiredConstellations:info.requiredConstellations,
     unmetConstellations:info.unmetConstellations,reasonCode:'conditional-source-unmet',
     reason:typeof result.reason==='string'&&result.reason.trim()?result.reason:'Условная ротация: не хватает созвездий союзников.',
     diagnostic:detail.supported?detail:{supported:false,reason:typeof detail.reason==='string'&&detail.reason.trim()?detail.reason:'Условный расчёт не подтвердил полное окно ротации.',reasonCode:typeof detail.reasonCode==='string'&&detail.reasonCode.trim()?detail.reasonCode:'conditional-simulation-failed'}}
  }catch(e){signal?.throwIfAborted();return makeFailure(info,'Не удалось выполнить условную симуляцию.','conditional-simulation-failed')}
 }
 const selected=sources.slice(0,CAP)
 progress(0,selected.length)
 let done=0
 async function measure({members,profile,info,group}){
  signal?.throwIfAborted()
  const mandatory=Object.values(profile.requiredBursts??{}).some(n=>Number.isFinite(n)&&n>0)
  const advancedMitya=isAdvancedMityaSource(profile)
  const roster=JSON.stringify([members[0],...members.slice(1).sort(),mandatory,advancedMitya])
  let drafts=gearCache.get(roster)
  if(!drafts){
   // Same physical gear floor, hard locks and selected Traveler weapon
   // policy as the valid lane; no fixed support item invented by this lane.
   const options={...gearOptions(members,group),limit:DRAFTS,maxBuilds:DRAFTS,teamBuilds:DRAFTS,seedLayouts:false}
   const search=o=>{
    try{return searchGear(gearInventory,members,o)?.builds??[]}catch(e){signal?.throwIfAborted();return []}
   }
   const ordinary=search(options),seen=new Set()
   drafts=[]
   const add=candidate=>{
    const a=candidate?.assignments
    if(drafts.length>=DRAFTS||!validAssignment(a,members,options,wp,art))return
    const id=gearKey(a,members);if(seen.has(id))return
    seen.add(id);drafts.push(a)
   }
   // One ordinary and (where the authored source requires Bursts) one
   // stronger energy-focused draft. Preserve physical ownership, hard locks
   // and the original profile; no stat/item or cooldown is fabricated.
   for(const candidate of ordinary){add(candidate);if(drafts.length)break}
   if(advancedMitya&&drafts.length<DRAFTS){
    // The same source-specific owned ER package also supplies a real C0
    // diagnostic; it is never promoted to the source's valid lane.
    for(const candidate of proposeMityaDionaGear(gearInventory,members,(inventory,roster,o)=>({builds:search(o)}),{options,limit:1}))add(candidate)
   }
   if(mandatory&&drafts.length<DRAFTS){
    const profiles=Object.fromEntries(members.map(c=>[c,{...options.profiles?.[c],
      weights:{...options.profiles?.[c]?.weights,enerRech_:Math.max(6,options.profiles?.[c]?.weights?.enerRech_??0)},
      mainStats:{...options.profiles?.[c]?.mainStats,sands:['enerRech_']}}]))
    for(const candidate of search({...options,profiles,limit:1,maxBuilds:1,teamBuilds:1}))add(candidate)
   }
   for(const candidate of ordinary)add(candidate)
   gearCache.set(roster,drafts)
  }
  if(!drafts.length){
   return outputRow(members,null,profile,info,makeFailure(info,'Нет допустимой полной экипировки.','conditional-no-legal-gear'))
  }else if(!executable){
   return outputRow(members,drafts[0],profile,info,makeFailure(info,'Локальный движок не подключён.','conditional-engine-unavailable'))
  }else if(!strictFinalEvidence){
   return outputRow(members,drafts[0],profile,info,makeFailure(info,'Нет движка, подтверждающего все 96 прогонов.','conditional-native-proof-unavailable'))
  }else{
   const screens=[]
   for(const assignments of drafts){
    const measurement=await diagnostic(members,assignments,profile,info,24);meta.conditionalScreened++
    screens.push({assignments,measurement})
   }
   // Compare diagnostic drafts only for this *same* invalid source. Never
   // expose screening DPS or compare against normal measured team results.
   const viable=screens.filter(x=>x.measurement.diagnostic.supported).sort((a,z)=>score(z.measurement.diagnostic,b.objective)-score(a.measurement.diagnostic,b.objective))
   if(viable.length){
    const a=viable[0].assignments
    const final=await diagnostic(members,a,profile,info,96);meta.conditionalConfirmAttempts++
    if(final.diagnostic.supported)meta.conditionalComputed++
    return outputRow(members,a,profile,info,final)
   }else{
    const {assignments,measurement}=screens[0]
    return outputRow(members,assignments,profile,info,measurement)
   }
  }
 }
 const measured=await parallel(selected,async entry=>{
  const row=await measure(entry)
  progress(++done,selected.length)
  return row
 })
 rows.push(...measured)
 return {rows,meta}
}
