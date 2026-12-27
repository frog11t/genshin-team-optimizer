import {samePhysicalOwner,isTravelerOwner} from './physical-item-owner.mjs'
// Display-only inventory advice. Nothing is upgraded, assigned, or simulated here.
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue} from './gear-inventory-validation.mjs'
import {knownSetKeys} from './gear-catalog-data.mjs'
import {EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {mainArtifactSubstatWeights} from './gear-search.mjs'

const caps=[0,4,8,12,16,20]

// These four circlets have real one-piece set bonuses (KQM Artifacts Guide).
// Preserve them independently of the current DPS model's 2pc/4pc set output.
// https://keqingmains.com/misc/artifacts/#Prayers_for_Illumination
const onePiece=new Set(['PrayersForIllumination','PrayersForDestiny','PrayersForWisdom','PrayersToSpringtime'])
const slotMain=a=>a.slotKey+'|'+a.mainStatKey
const tally=items=>{
 const sets=new Map()
 for(const a of items)sets.set(a.setKey,(sets.get(a.setKey)??0)+1)
 return sets
}
function bonuses(sets){
 return JSON.stringify([...sets].flatMap(([k,n])=>{
  const count=onePiece.has(k)?1:n>=4?4:n>=2?2:0
  return count?[k+':'+count]:[]
 }).sort())
}
const uiItem=(id,a)=>({id,setKey:a.setKey,slotKey:a.slotKey,rarity:a.rarity,mainStatKey:a.mainStatKey,
 level:a.level,location:a.location??'',substats:a.substats.filter(x=>x?.key).map(({key,value})=>({key,value}))})

export function prepareOffSetUpgrade(inventory,carry){
 if(!Array.isArray(inventory?.artifacts)||!Array.isArray(inventory.characters)||typeof carry!=='string')return null
 let byId
 // Advice must never fail the completed optimization on malformed inventory.
 try{byId=indexOwnedPhysicalItems(inventory.artifacts,'artifact')}catch{return null}
 const options=new Map(),roster=new Set(inventory.characters.map(x=>x?.key).filter(k=>typeof k==='string'))
 const hasTraveler=[...roster].some(k=>isTravelerOwner(k))
 for(const [id,a] of byId){
  if(!knownSetKeys.has(a.setKey)||a.level>=caps[a.rarity]||
    (a.location!=null&&a.location!==''&&!samePhysicalOwner(a.location,carry))||artifactDataIssue(a)||
    onePiece.has(a.setKey)&&a.slotKey!=='circlet')continue
  const k=slotMain(a)
  if(!options.has(k))options.set(k,[])
  options.get(k).push([id,a])
 }
 return {inventory,carry,options,byId,roster,hasTraveler}
}

export function proposeOffSetUpgrade(prepared,members,assignments,gearOptions={}){
 if(!prepared||!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members[0]!==prepared.carry)return null
 const {carry,inventory,options,byId,roster,hasTraveler}=prepared
 const used=new Set()
 let ids
 for(const who of members){
  const slots=assignments?.[who]?.artifactIds
  if(!Array.isArray(slots)||slots.length!==5)return null
  if(who===carry)ids=slots
  for(const id of slots)if(id!=null){
   const key=String(id)
   if(used.has(key))return null
   used.add(key)
  }
 }
 const pieces=ids.map(id=>id==null?null:byId.get(String(id)))
 if(pieces.some((a,i)=>!a||a.slotKey!==EQUIPPED_SLOTS[i]||!knownSetKeys.has(a.setKey)||artifactDataIssue(a)||
    onePiece.has(a.setKey)&&a.slotKey!=='circlet'))return null
 const sets=tally(pieces)
 const layout=[...sets.values()].sort((a,b)=>a-b).join(',')
 if(layout!=='1,4'&&layout!=='1,2,2')return null
 const off=pieces.findIndex(a=>sets.get(a.setKey)===1)
 const borrowed=pieces[off],owner=borrowed.location
 if(onePiece.has(borrowed.setKey)||typeof owner!=='string'||!owner||samePhysicalOwner(owner,carry)||
    !(roster.has(owner)||hasTraveler&&isTravelerOwner(owner)))return null
 const weights=mainArtifactSubstatWeights(inventory,members,gearOptions)
 if(!weights)return null
 const before=bonuses(sets)
 let best=null
 for(const [id,candidate] of options.get(slotMain(borrowed))??[]){
  // Lower rarity caps the same main stat at a lower value; skip rather than
  // implying that unknown future substat rolls make up for that loss.
  if(used.has(id)||candidate.rarity<borrowed.rarity||
    gearOptions.respectLocks&&candidate.lock&&!samePhysicalOwner(candidate.location,carry))continue
  const after=new Map(sets)
  after.delete(borrowed.setKey)
  after.set(candidate.setKey,(after.get(candidate.setKey)??0)+1)
  if(bonuses(after)!==before)continue
  // Use observed substats only. Unknown future rolls never increase this score.
  const score=candidate.substats.reduce((sum,stat)=>{
   const {key,value}=stat??{}
   return sum+(Object.hasOwn(weights,key)&&Number.isFinite(weights[key])&&Number.isFinite(value)?weights[key]*value:0)
  },0)
  if(score<=0||best&&(score<best.score||score===best.score&&candidate.rarity<=best.item.rarity))continue
  best={item:candidate,id,score}
 }
 if(!best)return null
 return {borrowed:uiItem(String(ids[off]),borrowed),candidate:uiItem(best.id,best.item),targetLevel:caps[best.item.rarity]}
}
