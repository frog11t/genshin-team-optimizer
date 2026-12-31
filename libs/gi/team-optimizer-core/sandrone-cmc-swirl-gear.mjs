// KQM Sandrone 7.1: in Stellar-Swirl-only teams, her direct damage
// cannot trigger the reaction itself; Disenchantment's 4pc does not
// amplify these beams. Blizzard or mixed ATK/EM sets are alternatives.
// https://keqingmains.com/q/sandrone-quickguide/#On-Field_Stellar_Swirl_DPS
// Measured exact short source; never change its actions or create items.
import {sandCmcKqmRow,sandCmcKqmId,sandCmcKqmBody} from './sourced-sandrone-cmc-swirl.mjs'
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
export const sandCmcGearRoster=m=>Array.isArray(m)&&m.length===4&&m[0]==='Sandrone'&&sandCmcKqmRow.members.every(c=>m.includes(c))
export const sandCmcGearProfile=(p,m=p?.members)=>sandCmcGearRoster(m)&&p?.id==='source-'+sandCmcKqmId&&typeof p.body==='string'&&p.body.trim()===sandCmcKqmBody
export const sandCmcEnergyGearSource='sandrone-cmc-swirl-owned-energy'
export const sandCmcMixedGearSource='sandrone-cmc-swirl-owned-mixed'
export function preservesSandCmcMixedCadence(row,prior){
 return prior?.members?.every(c=>Number.isFinite(row?.simulation?.burstCasts?.[c])&&Number.isFinite(prior?.simulation?.burstCasts?.[c])&&row.simulation.burstCasts[c]+1e-8>=prior.simulation.burstCasts[c])===true
}
// A modest source-specific ER lens recovered the real repeated Sandrone
// and Traveler Qs (and owned Sacrificial Fragments for Sucrose) without
// forcing any signature or constellation. Retain the ordinary candidates.
export function proposeSandCmcSwirlEnergy(inventory,anchor,searchGear,{options={},limit=3}={}){
 const m=anchor?.members,a=anchor?.assignments
 if(!sandCmcGearProfile(anchor?.rotation,m)||!Array.isArray(inventory?.artifacts)||!Array.isArray(inventory?.weapons)||
    typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1||!a||checkAssignment(a,m).length)return []
 const profiles=Object.fromEntries(m.map(c=>{
  const p=own(options.profiles,c)??{}
  return [c,{...p,weights:{...p.weights,enerRech_:c==='Sandrone'?1:2,critRate_:1},
   mainStats:{sands:['enerRech_'],circlet:['critRate_'],...p.mainStats},softMains:p.softMains??true}]
 }))
 const weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon'),arts=indexOwnedPhysicalItems(inventory.artifacts,'artifact')
 const found=searchGear(inventory,m,{...options,seedLayouts:false,profiles:{...options.profiles,...profiles},limit:3,maxBuilds:3,teamBuilds:3}).builds??[]
 const seen=new Set([gearKey(a,m)]),out=[]
 for(const d of found){
  const b=d.assignments
  if(!b||checkAssignment(b,m).length||m.some(c=>{
   const g=b[c],w=weapons.get(String(g.weaponId)),pin=own(options.fixedWeapons,c)
   if(Object.entries(own(options.fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&!EQUIPPED_SLOTS.includes(s)))return true
   return !w||weaponDataIssue(w)||!mayAssignPhysicalItem(w,c,options)||pin!=null&&String(pin)!==String(g.weaponId)||
    g.artifactIds.some((id,j)=>{
     const item=arts.get(String(id)),p=own(own(options.fixedArtifacts,c),EQUIPPED_SLOTS[j])
     return !item||item.slotKey!==EQUIPPED_SLOTS[j]||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,c,options)||p!=null&&String(p)!==String(id)
    })
  }))continue
  const k=gearKey(b,m);if(seen.has(k))continue
  seen.add(k);out.push({...d,gearSource:sandCmcEnergyGearSource})
  if(out.length>=Math.min(limit,3))break
 }
 return out
}
// C0 and other owned levels are checked by native proof. The measured
// mixed combinations are legal two-piece ATK/ATK or ATK/EM packages;
// allow Blizzard only if four distinct eligible physical slots exist.
const pairs=[['DisenchantmentInDeepShadow','GladiatorsFinale'],['DisenchantmentInDeepShadow','NightOfTheSkysUnveiling'],'BlizzardStrayer']
export function proposeSandCmcSwirlMixed(inventory,anchor,searchGear,{options={},limit=4}={}){
 const m=anchor?.members,a=anchor?.assignments
 if(!sandCmcGearProfile(anchor?.rotation,m)||!Array.isArray(inventory?.artifacts)||own(options.requiredSets,'Sandrone')!=null||
    typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1||!a||checkAssignment(a,m).length)return []
 const others=m.slice(1),fixedWeapons={...options.fixedWeapons},fixedArtifacts={...options.fixedArtifacts}
 for(const c of m){
  const g=a[c]
  if(g.weaponId==null||g.artifactIds.some(id=>id==null)||own(fixedWeapons,c)!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  fixedWeapons[c]=g.weaponId
  if(c==='Sandrone')continue
  if(Object.entries(own(fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])))return []
  fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,g.artifactIds[i]]))
 }
 const art=indexOwnedPhysicalItems(inventory.artifacts,'artifact'),blocked=new Set(others.flatMap(c=>a[c].artifactIds.map(String)))
 const stock=new Map()
 for(const [id,item] of art){
  if(blocked.has(id)||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,'Sandrone',options))continue
  if(own(own(fixedArtifacts,'Sandrone'),item.slotKey)!=null&&String(fixedArtifacts.Sandrone[item.slotKey])!==id)continue
  if(!stock.has(item.setKey))stock.set(item.setKey,new Set())
  stock.get(item.setKey).add(item.slotKey)
 }
 const prev=own(options.profiles,'Sandrone')??{},seen=new Set([gearKey(a,m)]),groups=[]
 for(const set of pairs){
  const two=Array.isArray(set)
  if(two?set.some(k=>(stock.get(k)?.size??0)<2)||new Set(set.flatMap(k=>[...stock.get(k)])).size<4:(stock.get(set)?.size??0)<4)continue
  const rows=[]
  for(const er of [.8,1.5]){
   const profiles={...options.profiles,Sandrone:{...prev,
    weights:{atk_:1.35,atk:.055,critRate_:2.3,critDMG_:1.15,eleMas:.09,enerRech_:er,cryo_dmg_:0,...prev.weights},
    mainStats:{sands:['atk_','enerRech_'],goblet:['atk_'],circlet:['critRate_','critDMG_'],...prev.mainStats},softMains:prev.softMains??false}}
   for(const c of others)profiles[c]={...own(profiles,c),mainStats:{sands:[],goblet:[],circlet:[]}}
   for(const d of searchGear(inventory,m,{...options,fixedWeapons,fixedArtifacts,profiles,seedLayouts:false,beamWidth:24,maxBuilds:1,teamBuilds:1,requiredSets:{...options.requiredSets,Sandrone:set}}).builds??[]){
    const b=d.assignments,g=b?.Sandrone
    if(!b||checkAssignment(b,m).length||(two?set.some(k=>(g?.sets?.[k]??0)<2):(g?.sets?.[set]??0)<4)||
      m.some(c=>String(b[c]?.weaponId)!==String(a[c].weaponId))||others.some(c=>gearKey(b,[c])!==gearKey(a,[c]))||
      g.artifactIds.some((id,j)=>{
       const item=art.get(String(id)),pin=own(own(options.fixedArtifacts,'Sandrone'),EQUIPPED_SLOTS[j])
       return !item||item.slotKey!==EQUIPPED_SLOTS[j]||blocked.has(String(id))||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,'Sandrone',options)||pin!=null&&String(pin)!==String(id)
      }))continue
    const k=gearKey(b,m);if(seen.has(k))continue
    seen.add(k)
    const labeled={...g,roleProfile:{role:'main',family:'atk-em',usefulKeys:['atk_','enerRech_','critRate_','critDMG_','eleMas'],source:'https://keqingmains.com/q/sandrone-quickguide/',heuristic:true,unclassified:false}}
    rows.push({...d,assignments:{...b,Sandrone:labeled},gearSource:sandCmcMixedGearSource})
   }
  }
  if(rows.length)groups.push(rows)
 }
 return [...groups.map(g=>g[0]),...groups.flatMap(g=>g.slice(1))].slice(0,Math.min(4,limit))
}
