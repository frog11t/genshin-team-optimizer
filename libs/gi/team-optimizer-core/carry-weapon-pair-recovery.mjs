import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
// A carry-weapon upgrade can shift energy demand: one-slot scores are not
// composable. Only after the actual authored rotation reports hidden energy
// wait on a mandatory support Q, test a bounded paired weapon alternative.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {gearMetadata,weaponCatalogType,ownedWeaponBaseStats} from './gear-profile-registry.mjs'
const get=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
const kind=s=>typeof s==='string'?s.toLowerCase().replace(/^weapon_/,'').replace(/^pole$|^spear$/,'polearm').replace('sword_one_hand','sword'):''
export function proposeCarryWeaponPairRecovery(inventory,row,{options={},limit=2}={}){
 const m=row?.members,a=row?.assignments,s=row?.simulation,p=row?.rotation,c=s?.requiredBurstActor
 if(row?.gearSource!=='carry-weapon-diversity'||s?.reasonCode!=='required-burst-missing'||s.requiredBurstEvidence!=='hidden-energy-wait'||
    p?.kind!=='curated'||!Array.isArray(m)||m.length!==4||new Set(m).size!==4||!m.slice(1).includes(c)||!(p.requiredBursts?.[c]>0)||
    checkAssignment(a,m,{allowPartial:true}).length||get(options.fixedWeapons,c)!=null||!Number.isInteger(limit)||limit<1)return []
 let items
 try{items=indexOwnedPhysicalItems(inventory.weapons,'weapon')}catch{return []}
 const type=kind(get(options.characterWeaponTypes,c)??gearMetadata(c).weaponType)
 const legal=w=>w&&!weaponDataIssue(w)&&kind(weaponCatalogType(w.key)??get(options.weaponTypes,w.key))===type&&
  !(options.respectLocks&&w.lock&&!samePhysicalOwner(w.location,c))&&!(w.location&&!samePhysicalOwner(w.location,c)&&(options.allowBorrow===false||hasPhysicalOwner(options.protectedCharacters,w.location)))
 const used=new Set(m.map(k=>String(a[k].weaponId)))
 if(!type||!legal(items.get(String(a[c].weaponId))))return []
 const candidates=[]
 for(const [id,w] of items){
  if(used.has(id)||!legal(w))continue
  const base=ownedWeaponBaseStats(w),er=base?.secondary?.key==='enerRech_'?base.secondary.value:0
  const fav=w.key.startsWith('Favonius')
  if(!base||(!fav&&er<=0))continue
  const assignment={...a[c],weapon:{...w,id},weaponId:id,key:JSON.stringify(a[c].artifactIds)+'|'+id}
  const assignments={...a,[c]:assignment}
  if(checkAssignment(assignments,m,{allowPartial:true}).length)continue
  candidates.push({w,assignments,attack:base.attack,energy:er+(fav?11+w.refinement:0)})
 }
 const score=(z)=>z.energy+(c==='Bennett'?z.attack*.2:0)
 const orders=[(x,y)=>score(y)-score(x)||y.energy-x.energy,(x,y)=>y.energy-x.energy||y.attack-x.attack]
 if(c!=='Bennett')orders.push((x,y)=>y.attack-x.attack||y.energy-x.energy)
 const out=[],seen=new Set()
 for(const sort of orders){
  for(const z of [...candidates].sort(sort)){
   if(seen.has(z.w.key))continue
   seen.add(z.w.key);out.push({assignments:z.assignments,score:row.heuristicScore??0,gearSource:'carry-weapon-pair-recovery'});break
  }
  if(out.length>=Math.min(2,limit))break
 }
 return out
}
