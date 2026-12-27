import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'

// In this exact archived Furina driver roster, preserve all four weapons and
// all fifteen support artifacts. KQM recommends 4MH in Furina teams and
// acknowledges DEF for healing/DEF scaling; the existing source is untouched.
// https://keqingmains.com/q/noelle-quickguide/#Artifact_Sets
const supports=['Furina','Yelan','Xilonen']
export const noelleSourceDriverId='source-cp6jwz87tHkb'
export function isNoelleSourceDriver(row){
 return row?.members?.length===4&&row.members[0]==='Noelle'&&
  supports.every(k=>row.members.includes(k))&&
  [noelleSourceDriverId,noelleSourceDriverId+'-support-q-ready'].includes(row.rotation?.id)
}
export function proposeNoelleSourceDriver(inventory,row,searchGear,options={}){
 if(!isNoelleSourceDriver(row)||typeof searchGear!=='function'||checkAssignment(row.assignments,row.members).length)return []
 // Explicit physical locks / incompatible sets must never be overridden.
 if(Object.values(options.fixedArtifacts?.Noelle??{}).some(id=>id!=null)||
    options.requiredSets?.Noelle!=null&&options.requiredSets.Noelle!=='MarechausseeHunter')return []
 const {members,assignments:anchor}=row
 const fixedWeapons=Object.fromEntries(members.map(k=>[k,anchor[k].weaponId]))
 if(Object.entries(options.fixedWeapons??{}).some(([k,id])=>fixedWeapons[k]!=null&&String(fixedWeapons[k])!==String(id)))return []
 const fixedArtifacts=Object.fromEntries(supports.map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,anchor[k].artifactIds[i]]))]))
 if(Object.entries(options.fixedArtifacts??{}).some(([k,v])=>supports.includes(k)&&Object.entries(v??{}).some(([slot,id])=>id!=null&&String(fixedArtifacts[k][slot])!==String(id))))return []
 const blank=Object.fromEntries(EQUIPPED_SLOTS.map(s=>[s,[]]))
 const profiles=Object.fromEntries(supports.map(k=>[k,{...options.profiles?.[k],mainStats:blank}]))
 const noelle={sets:['MarechausseeHunter'],weights:{def_:1.8,atk_:.3,enerRech_:1.5,critRate_:2.2,critDMG_:1.1},
  mainStats:{sands:['def_'],goblet:['geo_dmg_','def_'],circlet:['critRate_','critDMG_']}}
 const candidates=searchGear(inventory,members,{...options,seedLayouts:false,maxBuilds:4,beamWidth:60,slotWidth:7,partialWidth:12,personalLimit:160,
  fixedWeapons,fixedArtifacts,requiredSets:{...options.requiredSets,Noelle:'MarechausseeHunter'},profiles:{...profiles,Noelle:noelle}}).builds
 const seen=new Set([gearKey(anchor,members)]),out=[]
 for(const g of candidates){
  if(checkAssignment(g.assignments,members).length||(g.assignments.Noelle?.sets?.MarechausseeHunter??0)<4||
     members.some(k=>String(g.assignments[k].weaponId)!==String(fixedWeapons[k]))||
     supports.some(k=>g.assignments[k].artifactIds.some((id,i)=>String(id)!==String(anchor[k].artifactIds[i]))))continue
  const key=gearKey(g.assignments,members)
  if(seen.has(key))continue
  seen.add(key);out.push({...g,gearSource:'noelle-source-driver-marechaussee'})
  if(out.length===2)break
 }
 return out
}
