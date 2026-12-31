// Exact Honor hybrid E-only Nicole rotation. Mobalytics 7.3 lists ER as
// the priority until Q is reliable; GameWith rates high-base-ATK CRIT bows
// (including Skyward Harp) and 4pc Shadow/Epochal above damage-bonus stats.
// https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide
// https://gamewith.net/genshin-impact/article/show/25145
// Reuse the physical Nicole/Yae source drafts, but do not insert their
// low-ER intermediate builds. Compare at most three complete challengers.
import {honorFlexRows} from './sourced-anastasya-honor-flex.mjs'
import {proposeNicoleStellarAtk} from './nicole-stellar-atk-gear.mjs'
import {proposeYaeStellarOwnedGear} from './yae-stellar-owned-gear.mjs'
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
const source=honorFlexRows.find(r=>r.id==='anastasya-honor-yae-odette-nicole-hybrid-e')
const carry='Anastasya',own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
export const honorNicoleGearSource='honor-nicole-owned-er-stellar'
export const honorNicoleGearRoster=m=>Array.isArray(m)&&m.length===4&&m[0]===carry&&source.members.every(c=>m.includes(c))
export const honorNicoleGearProfile=(p,m=p?.members)=>honorNicoleGearRoster(m)&&p?.id==='source-'+source.id&&typeof p.body==='string'&&p.body.trim()===source.body.trim()
export function proposeHonorNicoleGear(inventory,row,searchGear,{options={}}={}){
 const m=row?.members,start=row?.assignments
 if(!honorNicoleGearProfile(row?.rotation,m)||!Array.isArray(inventory?.weapons)||!Array.isArray(inventory?.artifacts)||
   !start||checkAssignment(start,m).length||typeof searchGear!=='function'||own(options.requiredSets,carry)!=null)return []
 const initial=start[carry],oldEr=initial.stats?.enerRech_,active=Object.entries(initial.sets??{}).find(([k,n])=>n>=4&&['DisenchantmentInDeepShadow','EpochalAdvent'].includes(k))?.[0]
 if(!active||!Number.isFinite(oldEr))return []
 // These intermediate candidates remain purely heuristic and local. They
 // are never ranked as simulated results before the carry's ER recovery.
 const x=proposeNicoleStellarAtk(inventory,row,searchGear,{options,limit:1})[0]
 const y=proposeYaeStellarOwnedGear(inventory,x?{...row,...x}:row,searchGear,{options,limit:1})[0]
 const a=y?.assignments??x?.assignments??start
 if(checkAssignment(a,m).length||gearKey(a,['Odette'])!==gearKey(start,['Odette']))return []
 const others=m.slice(1),fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons}
 for(const c of others){
  const g=a[c]
  if(g.weaponId==null||g.artifactIds.some(id=>id==null)||own(fixedWeapons,c)!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  if(Object.entries(own(fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])))return []
  fixedWeapons[c]=g.weaponId;fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,g.artifactIds[i]]))
 }
 const weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon'),art=indexOwnedPhysicalItems(inventory.artifacts,'artifact'),blocked=new Set(others.flatMap(c=>a[c].artifactIds.map(String)))
 const allowed=(id,w)=>w&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,carry,options)&&!others.some(c=>String(fixedWeapons[c])===id)&&
  (own(fixedWeapons,carry)==null||String(fixedWeapons[carry])===id)
 const current=String(initial.weaponId)
 if(!allowed(current,weapons.get(current)))return []
 // Compare this physical high-base-ATK bow only if present and legal.
 // The user's original bow is always an option; no signature is invented.
 const harp=[...weapons].filter(([id,w])=>w.key==='SkywardHarp'&&allowed(id,w)).sort(([i,a],[j,b])=>b.level-a.level||b.refinement-a.refinement||i.localeCompare(j))[0]?.[0]
 const packages=[{weapon:current,er:1.5},{weapon:current,er:2.5},...(harp&&harp!==current?[{weapon:harp,er:1.5}]:[])]
 const p=own(options.profiles,carry)??{},seen=new Set([gearKey(start,m)]),out=[]
 if(Object.entries(own(options.fixedArtifacts,carry)??{}).some(([s,id])=>id!=null&&!EQUIPPED_SLOTS.includes(s)))return []
 for(const pkg of packages){
  const profiles={...options.profiles,[carry]:{...p,sets:[active],weights:{...p.weights,atk_:1.25,atk:.045,critRate_:2.2,critDMG_:1.1,eleMas:.09,enerRech_:pkg.er,cryo_dmg_:0},
   mainStats:{sands:['atk_'],goblet:['atk_'],circlet:['critRate_','critDMG_'],...p.mainStats},softMains:p.softMains??false}}
  for(const c of others)profiles[c]={...own(profiles,c),mainStats:{sands:[],goblet:[],circlet:[]}}
  const found=searchGear(inventory,m,{...options,profiles,fixedArtifacts,fixedWeapons:{...fixedWeapons,[carry]:pkg.weapon},requiredSets:{...options.requiredSets,[carry]:active},seedLayouts:false,beamWidth:24,maxBuilds:1,teamBuilds:1}).builds??[]
  for(const d of found){
   const b=d.assignments,g=b?.[carry]
   if(!b||checkAssignment(b,m).length||String(g.weaponId)!==pkg.weapon||!Number.isFinite(g.stats?.enerRech_)||g.stats.enerRech_<=oldEr||
     others.some(c=>gearKey(b,[c])!==gearKey(a,[c]))||
     g.artifactIds.some((id,j)=>{
      const item=art.get(String(id)),pin=own(own(options.fixedArtifacts,carry),EQUIPPED_SLOTS[j])
      return !item||item.slotKey!==EQUIPPED_SLOTS[j]||blocked.has(String(id))||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,carry,options)||pin!=null&&String(pin)!==String(id)
     })||g.artifactIds.filter(id=>art.get(String(id))?.setKey===active).length<4)continue
   const k=gearKey(b,m);if(seen.has(k))continue
   seen.add(k);out.push({...d,gearSource:honorNicoleGearSource})
   if(out.length===3)return out
  }
 }
 return out
}
