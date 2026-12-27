import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
// Optional recovery for a completely failed roster, not a reason to weaken
// authored burst gates or change the actual rotation. The native simulation
// must establish the failure as energy-related, or the exact reviewed
// cooldown-floor profile must have demonstrated a gear-only recovery.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue,artifactDataIssue} from './gear-inventory-validation.mjs'

const reviewed=new Map([
 ['source-kqm-klee-fischl-furina-bennett',new Set(['Furina'])],
 ['source-qa26-venti-faru-fischl-bennett-c6-20s',new Set(['Faruzan'])],
 // Same authored timings, only legal owned gear changed: both passed
 // strict 96 trials at two and four rounds in the synthetic C0 audit.
 ['source-qa26-chasca-mav-bennett-citlali-funnel',new Set(['Bennett','Citlali'])],
 ['source-guide-clorinde-chevreuse-fischl-xiangling-exact',new Set(['Clorinde','Chevreuse'])],
 ['source-prydwen-clorinde-durin-chevreuse-fischl',new Set(['Clorinde','Durin','Chevreuse'])],

])
const eligible=row=>{
 const s=row?.simulation,p=row?.rotation
 return s?.reasonCode==='required-burst-missing'&&p?.kind==='curated'&&p.requiredBursts?.[s.requiredBurstActor]>0&&
  (s.requiredBurstEvidence==='hidden-energy-wait'||(['ensemble-minimum-count','control-cadence-marker'].includes(s.requiredBurstEvidence)&&reviewed.get(p.id)?.has(s.requiredBurstActor)))
}
// Ordinary 24-run screening omits the control trace. A reviewed profile
// may therefore get a generic horizon rejection with no failed-Q actor.
// Re-run only these known profiles, bounded by the server, with audit on.
export function auditRequiredBurstRecovery(row){
 return row?.rotation?.kind==='curated'&&reviewed.has(row.rotation.id)&&row?.simulation?.supported===false&&
  (!row.simulation.reasonCode||row.rotation.id==='source-kqm-klee-fischl-furina-bennett'&&row.simulation.reasonCode==='optimizer-frame-cap')&&/полное окно ротации/.test(row.simulation.reason??'')
}
export function proposeRequiredBurstRecovery(inventory,team,rows,searchGear,{options={},limit=4}={}){
 const members=team?.members
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||!Array.isArray(rows)||!rows.length||
    !rows.some(eligible)||!rows.every(r=>eligible(r)||auditRequiredBurstRecovery(r))||typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1)return []
 // One exact reviewed source or explicit energy-wait evidence only. Do not
 // generalize a missing-Q conditional to infer cooldown vs lack of particles.
 // One reviewed source may fail a later ensemble trial even though its
 // first audited control passes: allow that generic horizon rejection only
 // beside actual diagnosed failures in the same exact reviewed profile.
 // This reserves a gear trial; it does not label the unknown failure as ER.
 const profiles=[...new Map(rows.map(r=>[r.rotation.id,r.rotation])).values()]
 if(profiles.length!==1)return []
 const p=profiles[0], out=[],seen=new Set(rows.map(r=>gearKey(r.assignments,members)))
 const max=Math.min(4,limit)
 let artifacts,weapons
 try{artifacts=indexOwnedPhysicalItems(inventory.artifacts,'artifact');weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')}catch{return []}
 const legal=(item,c)=>item&&!(options.respectLocks&&item.lock&&!samePhysicalOwner(item.location,c))&&
   !(item.location&&!samePhysicalOwner(item.location,c)&&(options.allowBorrow===false||hasPhysicalOwner(options.protectedCharacters,item.location)))
 const fit=a=>!checkAssignment(a,members,{allowPartial:true}).length&&members.every(c=>{
  const g=a[c],w=weapons.get(String(g.weaponId))
  if(!legal(w,c)||weaponDataIssue(w)||options.fixedWeapons?.[c]!=null&&String(options.fixedWeapons[c])!==String(g.weaponId))return false
  return g.artifactIds.every((id,i)=>{
   const slot=['flower','plume','sands','goblet','circlet'][i]
   if(options.fixedArtifacts?.[c]?.[slot]!=null&&String(options.fixedArtifacts[c][slot])!==String(id))return false
   if(id===null)return true
   const item=artifacts.get(String(id))
   return legal(item,c)&&!artifactDataIssue(item)&&item.slotKey===slot
  })
 })
 const profilesOverride=Object.fromEntries(members.map(c=>[c,{...options.profiles?.[c],weights:{...options.profiles?.[c]?.weights,
   enerRech_:Math.max(2.5,options.profiles?.[c]?.weights?.enerRech_??0)}}]))
 // Mildly favor ER on every member so Favonius and related support roles can
 // contribute. Never force ER or fabricate a new stat; try owned full drafts.
 // Exact source only: Cross-inventory QA showed Ganyu's mandatory Q cannot be
 // recovered by the mild all-member ER drafts, and Ganyu-only high ER then
 // exposes Furina's mandatory Q failure. A stronger legal owned all-member
 // energy draft keeps the unchanged source cadence (strict 96 at 2/4 rounds).
 const shenheFreeze=p.id==='source-cycle2-shenhe-ganyu-escoffier-furina'&&
   members.length===4&&['Shenhe','Ganyu','Escoffier','Furina'].every(c=>members.includes(c))
 // Exact Klee/Furina source only: the expanded inventory can displace the
 // two legal Favonius battery drafts with damage weapons even at high ER
 // weighting. Reserve the bounded retry for the physically owned battery
 // pair, if compatible with all existing weapon locks and borrow policy.
 let fixedWeapons=options.fixedWeapons
 if(p.id==='source-kqm-klee-fischl-furina-bennett'){
   const best=(c,key)=>[...weapons].filter(([id,w])=>w.key===key&&legal(w,c)&&!weaponDataIssue(w)&&
      (options.fixedWeapons?.[c]==null||String(options.fixedWeapons[c])===String(id)))
      .sort((a,b)=>(b[1].refinement??1)-(a[1].refinement??1)||(b[1].level??1)-(a[1].level??1)||String(a[0]).localeCompare(String(b[0])))[0]?.[0]
   const codex=best('Klee','FavoniusCodex'),bow=best('Fischl','FavoniusWarbow')
   if(codex!=null&&bow!=null&&String(codex)!==String(bow))
     fixedWeapons={...options.fixedWeapons,Klee:codex,Fischl:bow}
 }
 const search=(profiles,n,extra={})=>searchGear(inventory,members,{...options,fixedWeapons,...extra,seedLayouts:false,maxBuilds:n,limit:n,teamBuilds:n,profiles})?.builds??[]
 const mild=shenheFreeze?Math.floor(max/2):max
 const strongProfiles=shenheFreeze?Object.fromEntries(members.map(c=>[c,{...options.profiles?.[c],weights:{...options.profiles?.[c]?.weights,enerRech_:Math.max(c==='Furina'?10:6,options.profiles?.[c]?.weights?.enerRech_??0)},mainStats:{...options.profiles?.[c]?.mainStats,sands:['enerRech_'],goblet:[],circlet:[]},...(c==='Furina'?{sets:[]}:{})}])):null
 const drafts=[...(mild?search(profilesOverride,mild):[]),...(strongProfiles&&max>mild?search(strongProfiles,max-mild,{beamWidth:Math.max(48,options.beamWidth??0)}):[])]
 for(const v of drafts){
  if(!fit(v.assignments))continue
  const key=gearKey(v.assignments,members)
  if(seen.has(key))continue
  seen.add(key)
  out.push({row:{...team,assignments:v.assignments,heuristicScore:v.score,gearSource:'required-burst-er-recovery'},p})
  if(out.length>=max)break
 }
 return out
}
