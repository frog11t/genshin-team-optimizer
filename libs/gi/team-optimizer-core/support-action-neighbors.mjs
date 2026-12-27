import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
// Optional matched counterfactuals for two mechanically verified Q-gated
// support effects. A dormant passive is not proof that its item is bad: the
// real baseline, weapon stats and artifact 2pc bonus must remain legal.
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {proposeSupportWeaponNeighbors} from './support-weapon-neighbors.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'

const own=(o,k)=>o!=null&&Object.hasOwn(o,k)
const countSet=(assignment,key)=>Object.values(assignment?.artifacts??{}).filter(a=>a?.setKey===key).length
const nob='NoblesseOblige', amber='PrototypeAmber'

// Do not trust the historical default burstCasts=0 when action telemetry is
// absent. For old full reports, a nonempty actual ensemble actions record
// corroborates zero; a single lucky control sample by itself never qualifies.
function observedNoBurst(sim,member){
 if(!sim?.supported||!own(sim.burstCasts,member)||sim.burstCasts[member]!==0)return false
 if(own(sim.burstCastsObserved,member))return sim.burstCastsObserved[member]===true
 const e=sim.detail?.ensemble
 if(e?.scope!=='ensemble'||!Number.isInteger(sim.iterations)||e.iterations!==sim.iterations)return false
 const records=e.characters?.filter(c=>c.key===member)
 const actions=records?.length===1?records[0].actions:null
 return Array.isArray(actions)&&actions.length>0&&actions.every(a=>typeof a?.key==='string'&&Number.isFinite(a.value)&&a.value>=0)&&
   actions.some(a=>a.key!=='burst'&&a.value>0)&&actions.every(a=>a.key!=='burst'||a.value===0)
}

export function inactiveBurstEffects(row){
 const members=row?.members
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||!row.assignments)return []
 return members.slice(1).flatMap(member=>{
  if(!observedNoBurst(row.simulation,member))return []
  const a=row.assignments[member],out=[]
  if(countSet(a,nob)>=4)out.push({member,kind:'set',key:nob})
  if(a?.weapon?.key===amber)out.push({member,kind:'weapon',key:amber})
  return out
 })
}

// Preserve the physical constraints and other three gear assignments exactly.
// Only a real simulation may choose between this proposal and the anchor.
export function proposeInactiveBurstNeighbors(inventory,row,searchGear,{
 options={},limit=2,weaponTypes=options.weaponTypes,characterWeaponTypes=options.characterWeaponTypes,roleProfiles=options.roleProfiles,
}={}){
 if(!Number.isInteger(limit)||limit<1||!Array.isArray(inventory?.artifacts)||!Array.isArray(inventory?.weapons))return []
 const effects=inactiveBurstEffects(row)
 if(!effects.length)return []
 const members=row.members,anchor=row.assignments
 // This is an optional full-loadout challenger. Never fabricate a missing
 // item to enable this lane on a sparse inventory.
 if(checkAssignment(anchor,members).length)return []
 let art,weapons
 try{art=indexOwnedPhysicalItems(inventory.artifacts,'artifact');weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')}
 catch(e){if(e.code==='INVENTORY_ITEM_ID_DUPLICATE'||e.code==='INVENTORY_ITEM_ID_INVALID')return [];throw e}
 const legal=(item,c)=>item&&(!item.location||samePhysicalOwner(item.location,c)||!(options.allowBorrow===false||options.respectLocks&&item.lock||hasPhysicalOwner(options.protectedCharacters,item.location)))
 const fixedWeapons=Object.fromEntries(members.map(c=>[c,String(anchor[c].weaponId)]))
 const allArtifacts=Object.fromEntries(members.map(c=>[c,Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,String(anchor[c].artifactIds[i])]))]))
 // Caller-specified locks are not relaxed; an unrelated saved anchor that
 // violates them is not a valid source for a new candidate.
 if(members.some(c=>!weapons.has(fixedWeapons[c])||options.fixedWeapons?.[c]!=null&&String(options.fixedWeapons[c])!==fixedWeapons[c]||
    EQUIPPED_SLOTS.some(s=>!art.has(allArtifacts[c][s])||options.fixedArtifacts?.[c]?.[s]!=null&&String(options.fixedArtifacts[c][s])!==allArtifacts[c][s])))return []
 const seen=new Set([gearKey(anchor,members)]),out=[]
 const fit=(a,member)=>a&&!checkAssignment(a,members).length&&members.every(c=>{
  if(c!==member&&gearKey(a,[c])!==gearKey(anchor,[c]))return false
  const w=weapons.get(String(a[c]?.weaponId))
  if(!legal(w,c)||w.key!==a[c]?.weapon?.key)return false
  return EQUIPPED_SLOTS.every((slot,i)=>{
   const piece=art.get(String(a[c]?.artifactIds?.[i]))
   return legal(piece,c)&&piece.slotKey===slot&&piece.setKey===a[c]?.artifacts?.[slot]?.setKey&&
    piece.level>= (options.minArtifactLevel??0)
  })
 })
 const add=(a,e,source)=>{
  if(!fit(a,e.member))return false
  const k=gearKey(a,members);if(seen.has(k))return false
  seen.add(k);out.push({assignments:a,gearSource:source,member:e.member,effect:e});return true
 }
 for(const effect of effects){
  if(out.length>=Math.min(6,limit))break
  const c=effect.member
  if(effect.kind==='weapon'){
   if(options.fixedWeapons?.[c]!=null)continue
   const variants=proposeSupportWeaponNeighbors(inventory,members,anchor,{
    weaponTypes,characterWeaponTypes,roleProfiles,respectLocks:options.respectLocks,allowBorrow:options.allowBorrow,
    protectedCharacters:options.protectedCharacters,onlyMember:c,inactiveBurstWeaponMembers:[c],limit:3,
   })
   for(const v of variants){
    const a=v.assignments
    if(a[c].weapon.key===amber||JSON.stringify(a[c].artifactIds)!==JSON.stringify(anchor[c].artifactIds))continue
    if(add(a,effect,'inactive-burst-weapon-neighbor'))break
   }
  }else if(typeof searchGear==='function'){
   // Explicit four-piece Noblesse user requirements, if any, stay intact.
   if(options.requiredSets?.[c]===nob)continue
   const fixedArtifacts={...allArtifacts,[c]:{...options.fixedArtifacts?.[c]}}
   const profiles={...options.profiles}
   // These 15 pieces are literal fixed physical entries, not candidates;
   // don't let a support profile's preferred main stats reject their IDs.
   for(const k of members.filter(k=>k!==c))profiles[k]={...profiles[k],mainStats:Object.fromEntries(EQUIPPED_SLOTS.map(s=>[s,[]])),softMains:false}
   const builds=searchGear(inventory,members,{
    ...options,seedLayouts:false,maxBuilds:8,teamBuilds:8,beamWidth:28,profiles,fixedArtifacts,fixedWeapons,
    uncreditedSetsByCharacter:{...options.uncreditedSetsByCharacter,[c]:[...new Set([...(options.uncreditedSetsByCharacter?.[c]??[]),nob])]},
   })?.builds??[]
   for(const {assignments:a} of builds){
    if(countSet(a?.[c],nob)>=4||String(a?.[c]?.weaponId)!==fixedWeapons[c]||EQUIPPED_SLOTS.some((s,i)=>options.fixedArtifacts?.[c]?.[s]!=null&&String(a?.[c]?.artifactIds?.[i])!==String(options.fixedArtifacts[c][s])))continue
    if(add(a,effect,'inactive-burst-set-neighbor'))break
   }
  }
 }
 return out
}
