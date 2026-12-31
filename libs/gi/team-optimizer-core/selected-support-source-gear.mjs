import {honorF2pRows} from './sourced-anastasya-f2p.mjs'
import {sandQueenId} from './sourced-sandrone-queen-swirl.mjs'
import {sandVodyId} from './sourced-sandrone-vodyanitsa.mjs'
import {mizukiPremiumId} from './sourced-mizuki-premium.mjs'
import {proposeCarryWeaponDiversity} from './carry-weapon-diversity.mjs'
import {proposeCynoMityaGear} from './sourced-cyno-mitya.mjs'
import {proposeSandroneDanicaGear,sandroneDanicaId} from './sourced-sandrone-danica.mjs'
import {proposeExactOwnedEnergy} from './mizuki-love-energy.mjs'
import {mizukiLoveId} from './sourced-mizuki-love.mjs'
import {stellarSupportGearSources} from './sourced-stellar-support-views.mjs'
// These re-exposed sources have a selected support, not the original
// damage leader. Reuse their original roster order for bounded owned gear
// proposals so the existing original-carry and energy priors apply.
// The selected roster and simulation body are never reordered or rewritten.
import {checkAssignment,gearKey,readEquipped,withEquippedCarry,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
import {weaponCatalogType} from './gear-profile-registry.mjs'
const exactEnergyIds=new Set(['source-'+mizukiLoveId,'source-'+mizukiPremiumId,'source-'+sandQueenId,'source-'+sandVodyId,...honorF2pRows.map(r=>'source-'+r.id)])
const rows=[
 {selected:'Nicole',id:'source-nicole-selected-guide-varka-venti-nicole-bennett',order:['Varka','Venti','Nicole','Bennett']},
 {selected:'Nicole',id:'source-nicole-selected-guide-varka-prune-nicole-bennett',order:['Varka','Prune','Nicole','Bennett']},
 {selected:'Xilonen',id:'source-xilonen-selected-69MChrBgdDz8',order:['Navia','Furina','Yelan','Xilonen']},
 {selected:'Xilonen',id:'source-xilonen-selected-KLFtfPP6WLWB',order:['Navia','Furina','Xilonen','Bennett']}
]
const queenMizukiWornSource='source-mizuki-queen-qi-cmc-mzq'
const queenMizukiWornTag='mizuki-source-original-carry-worn'
function queenMizukiWornGear(inventory,row,drafts,options){
 if(row.sourceId!==queenMizukiWornSource||row.selected!=='Anastasya'||row.order[0]!=='YumemizukiMizuki')return []
 const members=row.order,carry=members[0],worn=readEquipped(inventory,[carry]),g=worn.assignments[carry]
 if(!g||weaponDataIssue(g.weapon)||weaponCatalogType(g.weapon.key)!=='catalyst'||
    Object.values(g.artifacts).some(artifactDataIssue)||options.requiredSets?.[carry]||options.uncreditedSetsByCharacter?.[carry]?.length)return []
 // Respect explicit caller restrictions. The source's own worn anchor is
 // merely a challenger, not a replacement for a pinned or ordinary draft.
 const role=options.profiles?.[carry],mains=role?.mainStats
 if(role?.weaponType&&role.weaponType!=='catalyst'||mains&&role.softMains!==true&&EQUIPPED_SLOTS.some(slot=>mains[slot]?.length&&!mains[slot].includes(g.artifacts[slot].mainStatKey)))return []
 const wp=indexOwnedPhysicalItems(inventory.weapons,'weapon'),art=indexOwnedPhysicalItems(inventory.artifacts,'artifact')
 const pinned=(id,pin)=>pin==null||String(id)===String(pin)
 const legal=assignments=>members.every(k=>{
  const a=assignments[k],weapon=wp.get(String(a.weaponId))
  return !weaponDataIssue(weapon)&&mayAssignPhysicalItem(weapon,k,options)&&pinned(a.weaponId,options.fixedWeapons?.[k])&&
   a.artifactIds.every((id,i)=>{
    const slot=EQUIPPED_SLOTS[i],item=art.get(String(id))
    return item?.slotKey===slot&&!artifactDataIssue(item)&&mayAssignPhysicalItem(item,k,options)&&pinned(id,options.fixedArtifacts?.[k]?.[slot])
   })
 })
 // The canonical app explicitly tests the original carry's equipped build
 // with optimized supports. A selected support used to test only its own
 // worn anchor. Reuse the first two existing canonical drafts, no new gear
 // search and no pre-recorded owner IDs or stale physical assignments.
 const out=[],seen=new Set()
 for(const draft of drafts.slice(0,2)){
  const mixed=withEquippedCarry(draft.assignments,worn,carry,members)
  if(!mixed.available||!legal(mixed.assignments))continue
  const key=gearKey(mixed.assignments,members)
  if(seen.has(key))continue
  seen.add(key);out.push({...draft,assignments:mixed.assignments,gearSource:queenMizukiWornTag})
 }
 return out
}
export function proposeSelectedSupportSourceGear(inventory,members,searchGear,{options={}}={}){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||typeof searchGear!=='function')return []
 const sources=stellarSupportGearSources(members),legacy=rows.find(r=>r.selected===members[0]&&r.order.every(k=>members.includes(k)))
 const matches=sources.length?sources:legacy?[legacy]:[]
 // Share the bounded physical search for sources with identical canonical
 // order, but keep source-specific profiles separate for native screening.
 const draftsByOrder=new Map(),out=[]
 for(const row of matches){
  const orderKey=row.order.join('|')
  if(!draftsByOrder.has(orderKey))draftsByOrder.set(orderKey,searchGear(inventory,row.order,{...options,limit:4,maxBuilds:4,teamBuilds:4})?.builds??[])
  const drafts=draftsByOrder.get(orderKey)
  const extra=row.sourceId===queenMizukiWornSource?queenMizukiWornGear(inventory,row,drafts,options):exactEnergyIds.has(row.sourceId)?proposeExactOwnedEnergy(inventory,row.order,{id:row.sourceId},searchGear,{options}):
   row.selected==='Alyosha'&&row.sourceId==='source-prydwen-cyno-mitya-alyosha-odette'?proposeCynoMityaGear(inventory,row.order,searchGear,{options}):
   row.selected==='Alyosha'&&row.sourceId===sandroneDanicaId?proposeSandroneDanicaGear(inventory,row.order,searchGear,{options}):[]
  const canonical=extra[0]??drafts[0],weaponDrafts=row.selected==='Alyosha'&&row.sourceId==='source-prydwen-cyno-mitya-alyosha-odette'&&canonical
   ?proposeCarryWeaponDiversity(inventory,{...canonical,members:row.order},'Cyno',{options,limit:3}):[]
  const seen=new Set(),sourceOut=[]
  for(const draft of [...drafts.slice(0,4),...extra.slice(0,4),...weaponDrafts]){
   if(!draft.assignments||checkAssignment(draft.assignments,members,{allowPartial:true}).length)continue
   const key=gearKey(draft.assignments,members)
   if(seen.has(key))continue
   seen.add(key);sourceOut.push({...draft,sourceId:row.id,gearSource:draft.gearSource===queenMizukiWornTag?queenMizukiWornTag:members[0].toLowerCase()+'-source-original-carry'})
   if(sourceOut.length===(extra.length||weaponDrafts.length?8:4))break
  }
  out.push(...sourceOut)
 }
 return out
}
