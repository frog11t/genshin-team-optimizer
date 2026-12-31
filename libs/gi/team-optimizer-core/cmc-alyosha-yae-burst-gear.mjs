// KQM exact Cryo Traveler/Yae/Alyosha/Diona short C2+ source. Yae's
// Stellar-Conduct benefits from ATK/EM instead of ordinary Electro DMG;
// this rotation does use optional Q, so preserve the actual paid cadence and
// include an ER lens. https://keqingmains.com/q/yae-quickguide/
// No weapon swaps: the measured alternative catalyst failed team energy.
// The low-ER intermediate is never a returned simulation candidate; the
// combined carry recovery must improve the real artifact ER first.
import {cmcYaeAlyoshaDionaRows,cmcYaeAlyoshaDionaGate} from './sourced-cmc-yae-alyosha-diona.mjs'
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
const source=cmcYaeAlyoshaDionaRows.find(r=>r.id==='cmc-yae-alyosha-diona-short'),c='YaeMiko',ten='TenacityOfTheMillelith',shadow='DisenchantmentInDeepShadow',own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
export const cmcAlyYaeBurstGearSource='cmc-alyosha-yae-owned-burst-atk'
export const cmcAlyYaeBurstGearRoster=m=>Array.isArray(m)&&m.length===4&&m[0]==='TravelerCryo'&&source.members.every(k=>m.includes(k))
export const cmcAlyYaeBurstGearProfile=(p,m=p?.members)=>cmcAlyYaeBurstGearRoster(m)&&p?.id==='source-'+source.id&&cmcYaeAlyoshaDionaGate(p,p?.body,m)?.short===true
export const sameCmcAlyYaeCadence=(r,p)=>p?.members?.every(k=>Number.isFinite(r?.simulation?.burstCasts?.[k])&&Number.isFinite(p?.simulation?.burstCasts?.[k])&&Math.abs(r.simulation.burstCasts[k]-p.simulation.burstCasts[k])<1e-8)===true
function proposeYaeIntermediate(inventory,row,searchGear,{options={}}={}){
 const m=row?.members,a=row?.assignments,cons=inventory?.characters?.find(k=>k?.key==='Alyosha')?.constellation
 if(!cmcAlyYaeBurstGearProfile(row?.rotation,m)||!Number.isInteger(cons)||cons<2||cons>6||
   !Array.isArray(inventory?.artifacts)||!Array.isArray(inventory?.weapons)||typeof searchGear!=='function'||!a||checkAssignment(a,m).length||
   (a[c]?.sets?.[ten]??0)<4||!(row?.simulation?.burstCasts?.[c]>0)||own(options.requiredSets,c)!=null)return []
 const fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons},others=m.filter(k=>k!==c)
 const weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon'),art=indexOwnedPhysicalItems(inventory.artifacts,'artifact'),cur=weapons.get(String(a[c].weaponId))
 if(!cur||weaponDataIssue(cur)||!mayAssignPhysicalItem(cur,c,options))return []
 for(const k of m){
   const g=a[k]
   if(g.weaponId==null||g.artifactIds.some(id=>id==null)||own(fixedWeapons,k)!=null&&String(fixedWeapons[k])!==String(g.weaponId))return []
   fixedWeapons[k]=g.weaponId
   if(k===c)continue
   if(Object.entries(own(fixedArtifacts,k)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])))return []
   fixedArtifacts[k]=Object.fromEntries(EQUIPPED_SLOTS.map((s,j)=>[s,g.artifactIds[j]]))
 }
 const blocked=new Set(others.flatMap(k=>a[k].artifactIds.map(String))),prev=own(options.profiles,c)??{},seen=new Set([gearKey(a,m)]),out=[]
 if(Object.entries(own(options.fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&!EQUIPPED_SLOTS.includes(s)))return []
 for(const set of [shadow,ten]){
  const profiles={...options.profiles,[c]:{...prev,sets:[set],
   weights:{...prev.weights,atk_:1.2,atk:.055,critRate_:2.3,critDMG_:1.15,eleMas:.22,enerRech_:.65,electro_dmg_:0},
   mainStats:{sands:['atk_','enerRech_','eleMas'],goblet:['atk_'],circlet:['critRate_','critDMG_'],...prev.mainStats},softMains:prev.softMains??false}}
  for(const k of others)profiles[k]={...own(profiles,k),mainStats:{sands:[],goblet:[],circlet:[]}}
  const found=searchGear(inventory,m,{...options,fixedArtifacts,fixedWeapons,profiles,requiredSets:{...options.requiredSets,[c]:set},seedLayouts:false,beamWidth:24,maxBuilds:1,teamBuilds:1}).builds??[]
  for(const d of found){
   const b=d.assignments,g=b?.[c]
   if(!b||checkAssignment(b,m).length||m.some(k=>String(b[k]?.weaponId)!==String(a[k].weaponId))||others.some(k=>gearKey(a,[k])!==gearKey(b,[k]))||
    g.artifactIds.some((id,j)=>{
      const item=art.get(String(id)),pin=own(own(options.fixedArtifacts,c),EQUIPPED_SLOTS[j])
      return !item||item.slotKey!==EQUIPPED_SLOTS[j]||blocked.has(String(id))||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,c,options)||pin!=null&&String(pin)!==String(id)
    })||g.artifactIds.filter(id=>art.get(String(id))?.setKey===set).length<4||art.get(String(g.artifactIds[3]))?.mainStatKey!=='atk_')continue
   const k=gearKey(b,m);if(seen.has(k))continue
   seen.add(k);out.push({...d,assignments:{...b,[c]:{...g,roleProfile:{role:'auxiliary',family:'atk-em',usefulKeys:['atk_','eleMas','enerRech_','critRate_','critDMG_'],source:'https://keqingmains.com/q/yae-quickguide/',heuristic:true,unclassified:false}}},gearSource:cmcAlyYaeBurstGearSource})
   break
  }
 }
 return out
}

// A second RNG seed exposed low carry ER in both the ordinary and the
// Yae-only gear. Recover the unchanged weapon's own artifact ER on each
// at-most-two intermediate; never publish the unstable intermediate.
export function proposeCmcAlyYaeBurstGear(inventory,row,searchGear,{options={}}={}){
 const m=row?.members,a=row?.assignments,carry='TravelerCryo',oldEr=a?.[carry]?.stats?.enerRech_
 if(!cmcAlyYaeBurstGearProfile(row?.rotation,m)||!Number.isFinite(oldEr)||(a?.[carry]?.sets?.[shadow]??0)<4||
   own(options.requiredSets,carry)!=null||typeof searchGear!=='function')return []
 const intermediates=proposeYaeIntermediate(inventory,row,searchGear,{options})
 const art=indexOwnedPhysicalItems(inventory.artifacts,'artifact'),weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon'),out=[],seen=new Set([gearKey(a,m)]),others=m.filter(k=>k!==carry)
 const cur=weapons.get(String(a[carry].weaponId))
 if(!cur||weaponDataIssue(cur)||!mayAssignPhysicalItem(cur,carry,options))return []
 for(const mid of intermediates){
  const base=mid.assignments,fixedWeapons={...options.fixedWeapons},fixedArtifacts={...options.fixedArtifacts}
  let ok=true
  for(const k of m){
   const g=base[k]
   if(own(fixedWeapons,k)!=null&&String(fixedWeapons[k])!==String(g.weaponId)){ok=false;break}
   fixedWeapons[k]=g.weaponId
   if(k===carry)continue
   if(Object.entries(own(fixedArtifacts,k)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)]))){ok=false;break}
   fixedArtifacts[k]=Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,g.artifactIds[i]]))
  }
  if(!ok||Object.entries(own(options.fixedArtifacts,carry)??{}).some(([s,id])=>id!=null&&!EQUIPPED_SLOTS.includes(s)))continue
  const blocked=new Set(others.flatMap(k=>base[k].artifactIds.map(String))),prev=own(options.profiles,carry)??{}
  const profiles={...options.profiles,[carry]:{...prev,sets:[shadow],weights:{...prev.weights,enerRech_:1.5,atk_:1.5,atk:.05,critRate_:2.2,critDMG_:1.1,eleMas:.18,cryo_dmg_:0},
    mainStats:{sands:['atk_'],goblet:['atk_'],circlet:['critRate_','critDMG_'],...prev.mainStats},softMains:prev.softMains??false}}
  for(const k of others)profiles[k]={...own(profiles,k),mainStats:{sands:[],goblet:[],circlet:[]}}
  const found=searchGear(inventory,m,{...options,fixedWeapons,fixedArtifacts,profiles,requiredSets:{...options.requiredSets,[carry]:shadow},seedLayouts:false,beamWidth:24,maxBuilds:1,teamBuilds:1}).builds??[]
  for(const d of found){
   const b=d.assignments,g=b?.[carry]
   if(!b||checkAssignment(b,m).length||m.some(k=>String(b[k]?.weaponId)!==String(a[k].weaponId))||others.some(k=>gearKey(b,[k])!==gearKey(base,[k]))||
     !Number.isFinite(g.stats?.enerRech_)||g.stats.enerRech_<=oldEr||
     g.artifactIds.some((id,j)=>{
       const item=art.get(String(id)),pin=own(own(options.fixedArtifacts,carry),EQUIPPED_SLOTS[j])
       return !item||item.slotKey!==EQUIPPED_SLOTS[j]||blocked.has(String(id))||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,carry,options)||pin!=null&&String(pin)!==String(id)
     })||g.artifactIds.filter(id=>art.get(String(id))?.setKey===shadow).length<4)continue
   const key=gearKey(b,m);if(seen.has(key))continue
   seen.add(key)
   // Preserve the measured Yae's source-role label after the fully pinned
   // ally search; the physical IDs themselves were independently checked.
   out.push({...d,assignments:{...b,[c]:base[c]},gearSource:cmcAlyYaeBurstGearSource});break
  }
 }
 return out
}
