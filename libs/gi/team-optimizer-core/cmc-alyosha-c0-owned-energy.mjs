// Exact KQM long C0/C1 Alyosha team (not the C2+ short combo).
// https://keqingmains.com/q/yae-quickguide/
// Preserve the project's physical training signature when present. A
// measured owner-inventory probe required more ER for Alyosha and stronger
// Favonius CR on two supports, not a fabricated C2 or a different weapon.
// Two bounded additive recovery drafts; native Q proof remains mandatory.
import {cmcYaeAlyoshaDionaRows,cmcYaeAlyoshaDionaGate} from './sourced-cmc-yae-alyosha-diona.mjs'
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
const source=cmcYaeAlyoshaDionaRows.find(r=>r.id==='cmc-yae-alyosha-diona-long'),own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
export const cmcAlyC0EnergySource='cmc-alyosha-c0-owned-energy'
export const cmcAlyC0EnergyRoster=m=>Array.isArray(m)&&m.length===4&&m[0]==='TravelerCryo'&&source.members.every(c=>m.includes(c))
export const cmcAlyC0EnergyProfile=(p,m=p?.members)=>cmcAlyC0EnergyRoster(m)&&p?.id==='source-'+source.id&&cmcYaeAlyoshaDionaGate(p,p?.body,m)?.short===false
export function proposeCmcAlyC0Energy(inventory,m,searchGear,{options={}}={}){
 const cons=inventory?.characters?.find(c=>c?.key==='Alyosha')?.constellation
 if(!cmcAlyC0EnergyRoster(m)||!Number.isInteger(cons)||cons<0||cons>1||!Array.isArray(inventory?.artifacts)||!Array.isArray(inventory?.weapons)||
  typeof searchGear!=='function')return []
 const physical=indexOwnedPhysicalItems(inventory.weapons,'weapon'),art=indexOwnedPhysicalItems(inventory.artifacts,'artifact')
 const want={TravelerCryo:'ExaiphanesBlade',YaeMiko:'FavoniusCodex',Alyosha:'FavoniusLance',Diona:'FavoniusWarbow'},fixedWeapons={...options.fixedWeapons}
 for(const c of m){
  const pin=own(fixedWeapons,c),allowed=(id,w)=>w?.key===want[c]&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,c,options)&&
    !m.some(x=>x!==c&&own(fixedWeapons,x)!=null&&String(fixedWeapons[x])===id)&&(pin==null||String(pin)===id)
  const id=[...physical].filter(([id,w])=>allowed(id,w)).sort(([i,a],[j,b])=>b.refinement-a.refinement||b.level-a.level||i.localeCompare(j))[0]?.[0]
  if(id==null)return []
  fixedWeapons[c]=id
  if(Object.entries(own(options.fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&!EQUIPPED_SLOTS.includes(s)))return []
 }
 const out=[],seen=new Set()
 for(const [aer,cer,der,dcr] of [[8,1.5,1.5,3.5],[10,1.3,1.3,4]]){
  // Source-specific ER/CR lenses, not claimed thresholds. They permit
  // CMC's actual ATK goblet and reserve high-ER pieces for Alyosha.
  const profiles={...options.profiles,
   TravelerCryo:{weights:{enerRech_:cer,atk_:2,critRate_:2,critDMG_:1.8},mainStats:{sands:['enerRech_','atk_'],goblet:['atk_'],circlet:['critRate_','critDMG_']},softMains:false},
   Alyosha:{weights:{enerRech_:aer,atk_:1.5,critRate_:3.3,critDMG_:.25},mainStats:{sands:['enerRech_'],goblet:['atk_'],circlet:['critRate_','atk_']},softMains:true},
   Diona:{weights:{enerRech_:der,hp_:1.5,critRate_:dcr},mainStats:{sands:['enerRech_','hp_'],goblet:['hp_'],circlet:['critRate_','hp_']},softMains:false},
   YaeMiko:{weights:{enerRech_:1,critRate_:3.8,critDMG_:1.2,atk_:1.5,eleMas:.12},mainStats:{sands:['enerRech_','atk_'],goblet:['atk_'],circlet:['critRate_','critDMG_']},softMains:true}}
  const found=searchGear(inventory,m,{...options,fixedWeapons,profiles,seedLayouts:false,beamWidth:36,maxBuilds:2,teamBuilds:2}).builds??[]
  for(const b of found){
   const a=b.assignments
   if(!a||checkAssignment(a,m).length||m.some(c=>{
    const g=a[c],w=physical.get(String(g.weaponId))
    if(!w||String(g.weaponId)!==String(fixedWeapons[c])||!mayAssignPhysicalItem(w,c,options))return true
    if(g.artifactIds.some((id,j)=>{
     const v=art.get(String(id)),pin=own(own(options.fixedArtifacts,c),EQUIPPED_SLOTS[j])
     return !v||v.slotKey!==EQUIPPED_SLOTS[j]||artifactDataIssue(v)||v.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(v,c,options)||pin!=null&&String(pin)!==String(id)
    }))return true
    const required=own(options.requiredSets,c)
    return typeof required==='string'?g.artifactIds.filter(id=>art.get(String(id))?.setKey===required).length<4:Array.isArray(required)?required.length!==2||required[0]===required[1]||required.some(k=>g.artifactIds.filter(id=>art.get(String(id))?.setKey===k).length<2):false
   }))continue
   const k=gearKey(a,m);if(seen.has(k))continue
   seen.add(k);out.push({...b,gearSource:cmcAlyC0EnergySource});break
  }
 }
 return out
}
