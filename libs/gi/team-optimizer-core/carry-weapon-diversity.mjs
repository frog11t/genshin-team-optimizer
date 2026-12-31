import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
// Bounded physical single-weapon challengers for an already measured carry.
// The stock gear search uses passive/name hints and carry-artifact diversity
// deliberately pins the weapon. A good unlisted HP/CR/CD/etc. weapon can
// therefore be missed even when its measured damage is much higher.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {gearRoleProfile,gearMetadata,weaponCatalogType,weaponPreviewScore,ownedWeaponBaseStats} from './gear-profile-registry.mjs'

const get=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
const kind=s=>typeof s==='string'?s.toLowerCase().replace(/^weapon_/,'').replace(/^pole$|^spear$/,'polearm').replace('sword_one_hand','sword'):''
export function proposeCarryWeaponDiversity(inventory,row,carry,{options={},seen=new Set(),limit=3,recoverLead=false}={}){
 const members=row?.members,anchor=row?.assignments
 if(!Array.isArray(members)||members.length!==4||members[0]!==carry||new Set(members).size!==4||
    checkAssignment(anchor,members,{allowPartial:true}).length||get(options.fixedWeapons,carry)!=null||
    !Number.isInteger(limit)||limit<1||!Array.isArray(inventory?.weapons))return []
 let indexed
 try{indexed=indexOwnedPhysicalItems(inventory.weapons,'weapon')}catch{return []}
 const used=new Set(members.map(k=>String(anchor[k].weaponId)))
 const current=indexed.get(String(anchor[carry].weaponId))
 const expected=kind(get(options.characterWeaponTypes,carry)??gearMetadata(carry).weaponType)
 const type=w=>kind(weaponCatalogType(w.key)??get(options.weaponTypes,w.key))
 const legal=(w,c)=>w&&!weaponDataIssue(w)&&
   !(options.respectLocks&&w.lock&&!samePhysicalOwner(w.location,c))&&
   !(w.location&&!samePhysicalOwner(w.location,c)&&(options.allowBorrow===false||hasPhysicalOwner(options.protectedCharacters,w.location)))
 if(!current||!expected||type(current)!==expected||members.some(k=>!legal(indexed.get(String(anchor[k].weaponId)),k)))return []
 const role=gearRoleProfile(carry,{team:members,mode:get(options.roleModes,carry)})
 const custom=get(options.profiles,carry)
 const profile={...role,...custom,weights:{...role?.weights,...custom?.weights}}
 // No preference-list bonus: this challenger covers a different failure
 // mode from stock ranked weapon options. Owned level/refinement still count.
 const candidates=[]
 for(const [id,w] of indexed){
  if(used.has(id)||!legal(w,carry)||type(w)!==expected)continue
  // Only this wearer changes and all teammates' physical IDs stay fixed.
  // For gcsim the weapon's full input is (key, level, ascension, refinement).
  // Another identical physical copy cannot provide a different DPS/ER probe.
  if(w.key===current.key&&w.level===current.level&&w.ascension===current.ascension&&
     w.refinement===current.refinement)continue
  const weapon={...w,id}
  const old=anchor[carry]
  const changed={...old,weapon,weaponId:id,key:JSON.stringify(old.artifactIds)+'|'+id}
  const assignments={...anchor,[carry]:changed}
  if(seen.has(gearKey(assignments,[carry]))||checkAssignment(assignments,members,{allowPartial:true}).length)continue
  const score=weaponPreviewScore(weapon,profile)+weapon.level*.09+weapon.refinement*.8
  candidates.push({assignments,weapon,score})
 }
 candidates.sort((a,b)=>b.score-a.score||b.weapon.level-a.weapon.level||b.weapon.refinement-a.weapon.refinement||a.weapon.id.localeCompare(b.weapon.id))
 // If the intended carry has no leading loadout at all, reserve one of
 // these same three spots for the highest owned base-ATK alternative.
 // This probes an independent axis; it is not itself a DPS claim.
 if(recoverLead&&candidates.length>1&&(profile.weights?.atk_>0||profile.weights?.atk>0)){
  let best=candidates[0],highest=ownedWeaponBaseStats(best.weapon)?.attack??0
  for(const v of candidates.slice(1)){
   const a=ownedWeaponBaseStats(v.weapon)?.attack??0
   if(a>highest){best=v;highest=a}
  }
  if(highest>0&&candidates.indexOf(best)>=Math.min(3,limit)){
   candidates.splice(candidates.indexOf(best),1);candidates.splice(Math.min(3,limit)-1,0,best)
  }
 }
 const out=[],keySet=new Set()
 for(const v of candidates){
  if(keySet.has(v.weapon.key))continue
  keySet.add(v.weapon.key)
  out.push({assignments:v.assignments,score:row.heuristicScore??0,gearSource:'carry-weapon-diversity'})
  if(out.length>=Math.min(3,limit))break
 }
 return out
}
