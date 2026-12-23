import {artifactDataIssue} from './gear-inventory-validation.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
const ally=(members)=>members.includes('Sucrose')?'Sucrose':'Xilonen'
const mechanics='https://keqingmains.com/q/citlali-quickguide/#ER_Requirements'
export const citlaliMeltStrictId='citlali-melt-eq'
export const citlaliMeltCatchId='citlali-melt-eq-catch'
export const citlaliMeltGearSource='citlali-energy'
const extraGobletSource='citlali-energy-goblet'
const naturalGoblets=['eleMas','cryo_dmg_']
const erSubstat=piece=>(piece?.substats??[]).find(s=>s.key==='enerRech_')?.value??0
export const isCitlaliMeltEnergyDraft=row=>[citlaliMeltGearSource,extraGobletSource].includes(row?.gearSource)
export function proposeKazuhaMeltEnergy(inventory,members,searchGear,{options={},anchor}={}){
 if(!(members[0]==='Mavuika'&&members.length===4&&['Citlali','Bennett','KaedeharaKazuha'].every(k=>members.includes(k))&&inventory?.characters?.find(c=>c.key==='Citlali')?.constellation<6)||!anchor||checkAssignment(anchor,members).length)return []
 const pieces=inventory.artifacts
 const heldByOthers=new Set(members.filter(k=>k!=='Citlali').flatMap(k=>anchor[k].artifactIds).filter(Boolean).map(String))
 const open=piece=>piece?.location==='Citlali'||(!piece?.location||!(
  options.allowBorrow===false||options.respectLocks&&piece.lock||options.protectedCharacters?.includes(piece.location)
 ))
 if(!pieces.some(p=>p?.slotKey==='sands'&&p.mainStatKey==='enerRech_'&&open(p)&&!heldByOthers.has(String(p.id))))return []
 // Use real anchors: every other character and all weapons remain identical.
 // EM/Cryo goblets remain playable; their real ER substats compete at the same time.
 const fixedArtifacts=Object.fromEntries(members.filter(k=>k!=='Citlali').map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,anchor[k].artifactIds[i]]))]))
 const fixedWeapons=Object.fromEntries(members.map(k=>[k,anchor[k].weaponId]))
 const otherCitlaliSlots=Object.fromEntries([0,1,4].map(i=>[EQUIPPED_SLOTS[i],anchor.Citlali.artifactIds[i]]))
 const stockSet=Object.entries(anchor.Citlali.sets??{}).find(([_,n])=>n>=4)?.[0]
 const erOf=x=>x?.Citlali?.stats?.enerRech_??0
 const base={...options,seedLayouts:false,maxBuilds:2,teamBuilds:2,beamWidth:18,
   fixedArtifacts:{...fixedArtifacts,...options.fixedArtifacts},
   fixedWeapons:{...fixedWeapons,...options.fixedWeapons},
   profiles:{...options.profiles,Citlali:{...options.profiles?.Citlali,
     weights:{...options.profiles?.Citlali?.weights,enerRech_:2.35},
     mainStats:{...options.profiles?.Citlali?.mainStats,sands:['enerRech_'],goblet:naturalGoblets},
     softMains:false,
   }},
 }
 const anchorKey=gearKey(anchor,members)
 const pick=(sets,onlyTwoSlots)=>searchGear(inventory,members,{...base,requiredSets:sets,
   ...(onlyTwoSlots?{fixedArtifacts:{...base.fixedArtifacts,Citlali:{...otherCitlaliSlots,...options.fixedArtifacts?.Citlali}}}:{})}).builds
   .find(b=>!checkAssignment(b.assignments,members).length&&
    b.assignments.Citlali?.artifacts?.sands?.mainStatKey==='enerRech_'&&
    naturalGoblets.includes(b.assignments.Citlali?.artifacts?.goblet?.mainStatKey)&&
    erOf(b.assignments)>erOf(anchor)+1e-6&&gearKey(b.assignments,members)!==anchorKey)
 // Prefer like-for-like set; if that's unavailable, keep a complete supported
 // 4pc alternative instead of forcing random low-quality mismatched pieces.
 const same=stockSet?pick({...options.requiredSets,Citlali:stockSet},true):null
 const next=same??(stockSet==='ScrollOfTheHeroOfCinderCity'?null:pick({...options.requiredSets,Citlali:'ScrollOfTheHeroOfCinderCity'}))
 const out=next?[{...next,gearSource:citlaliMeltGearSource}]:[]
 // One further simulation candidate, not a new default. Retain the same
 // 4pc, weapon, four other slots where possible and all three teammates.
 // A different goblet main stat must actually buy more ER than the normal
 // pair, not merely look good to an artifact rating heuristic.
 const reference=next?.assignments??anchor, gc=reference.Citlali
 const completeSet=Object.entries(gc.sets??{}).find(([_,count])=>count>=4)?.[0]
 if(!completeSet||options.fixedArtifacts?.Citlali?.goblet!=null)return out
 const priorGoblet=gc.artifacts?.goblet
 const needsSameSet=(gc.sets?.[completeSet]??0)-(priorGoblet?.setKey===completeSet?1:0)<4
 const otherGoblet=[...indexOwnedPhysicalItems(pieces,'artifact')]
   .filter(([id,a])=>a.slotKey==='goblet'&&!naturalGoblets.includes(a.mainStatKey)&&!artifactDataIssue(a)&&
     !heldByOthers.has(id)&&open(a)&&(!needsSameSet||a.setKey===completeSet)&&
     erSubstat(a)>erSubstat(priorGoblet)+1e-6)
   .sort((a,b)=>erSubstat(b[1])-erSubstat(a[1])||b[1].level-a[1].level||b[1].rarity-a[1].rarity)[0]
 if(!otherGoblet)return out
 const [id,goblet]=otherGoblet
 const pins=Object.fromEntries([0,1,4].map(i=>[EQUIPPED_SLOTS[i],gc.artifactIds[i]]))
 if(gc.artifacts?.sands?.mainStatKey==='enerRech_')pins.sands=gc.artifactIds[2]
 const built=searchGear(inventory,members,{...base,maxBuilds:1,
  requiredSets:{...options.requiredSets,Citlali:completeSet},
  fixedArtifacts:{...base.fixedArtifacts,Citlali:{...pins,...options.fixedArtifacts?.Citlali,goblet:id}},
  profiles:{...base.profiles,Citlali:{...base.profiles.Citlali,
    mainStats:{...base.profiles.Citlali.mainStats,goblet:[goblet.mainStatKey]}}},
 }).builds.find(r=>!checkAssignment(r.assignments,members).length&&
   erOf(r.assignments)>erOf(reference)+1e-6&&(r.assignments.Citlali.sets?.[completeSet]??0)>=4&&
   r.assignments.Citlali.artifactIds[3]===id)
 if(built)out.push({...built,gearSource:extraGobletSource})
 return out
}
