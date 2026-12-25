// Additive, source-backed recovery for Nefer / Lauma / Yelan / C6 Diona.
// All inputs are existing physical inventory IDs and failed, measured rows.
// Yelan remains mandatory Q each round; never invent energy or relax cadence.
// https://keqingmains.com/q/yelan-quickguide/#ER_Requirements
// https://keqingmains.com/q/nefer-quickguide/#Teams
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'

export function proposeNeferYelanFavEr(inventory,failedRows,{options={}}={}){
 if(!Array.isArray(failedRows)||!failedRows.length||failedRows.some(r=>r.simulation?.supported!==false))return null
 const members=failedRows[0]?.members
 if(members?.length!==4||members[0]!=='Nefer'||new Set(members).size!==4||!['Lauma','Yelan','Diona'].every(k=>members.includes(k)))return null
 if(!inventory?.characters?.some(c=>c.key==='Diona'&&c.constellation>=6))return null
 if(options.fixedWeapons?.Yelan!=null)return null
 let artifacts,weapons
 try{artifacts=indexOwnedPhysicalItems(inventory.artifacts,'artifact');weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')}
 catch(e){if(e.code==='INVENTORY_ITEM_ID_DUPLICATE'||e.code==='INVENTORY_ITEM_ID_INVALID')return null;throw e}
 const erSands=id=>{const a=artifacts.get(String(id));return a?.slotKey==='sands'&&a.mainStatKey==='enerRech_'&&!artifactDataIssue(a)}
 // Exact pre-existing catch variant: Lauma uses her E before Q; it is
 // legal and already runnable in this composition. Do not modify the script.
 const drafts=failedRows.filter(r=>r.rotation?.id==='generated-nefer-catch'&&r.rotation.requiredBursts?.Yelan===1&&
   r.members?.length===4&&r.members.every(c=>members.includes(c))&&!checkAssignment(r.assignments,members).length&&
   erSands(r.assignments.Yelan.artifactIds[2])&&members.every(c=>weapons.has(String(r.assignments[c].weaponId))&&
      r.assignments[c].artifactIds.every(id=>artifacts.has(String(id)))))
 for(const r of drafts){
  const a=r.assignments,y=a.Yelan,occupied=new Set(members.map(c=>String(a[c].weaponId))),old=weapons.get(String(y.weaponId))
  if(!old||old.key==='FavoniusWarbow')continue
  const legal=w=>!weaponDataIssue(w)&&w.key==='FavoniusWarbow'&&(!w.location||w.location==='Yelan'||!(options.allowBorrow===false||options.respectLocks&&w.lock||options.protectedCharacters?.includes(w.location)))
  const fav=[...weapons].filter(([id,w])=>!occupied.has(id)&&legal(w)).sort(([ia,a],[ib,b])=>b.refinement-a.refinement||b.level-a.level||b.ascension-a.ascension||ia.localeCompare(ib))[0]
  if(!fav)continue
  const [id,owned]=fav,changed={...y,weaponId:id,weapon:{...owned,id},key:JSON.stringify(y.artifactIds)+'|'+id}
  const assignments={...a,Yelan:changed}
  if(checkAssignment(assignments,members).length||members.filter(c=>c!=='Yelan').some(c=>gearKey(assignments,[c])!==gearKey(a,[c])))continue
  return {row:{...r,assignments,gearSource:'nefer-yelan-fav-er-recovery'},p:r.rotation}
 }
 return null
}
