// Optional, source- and roster-specific; no fabricated energy, no guaranteed Fav proc.
// This source requires Dendro Traveler Q after the second E. Distinguish
// gear reliability from the role: the simulator must still prove Barbara leads.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
import {proposeSameSetSupportErSands} from './support-set-neighbors.mjs'
export const barbaraNilouSource='source-hGG8BJ8pRzCk-support-q-ready'
export function proposeBarbaraNilouEnergy(inventory,members,searchGear,critNeighbors,options,anchor){
 const supports=['TravelerDendro','Collei']
 if(members?.length!==4||members[0]!=='Barbara'||!['Nilou',...supports].every(k=>members.includes(k))||
   !anchor||checkAssignment(anchor,members).length||anchor.Collei.weapon?.key!=='FavoniusWarbow'||!critNeighbors)return null
 const bothER=assign=>supports.every(k=>assign[k]?.artifacts?.sands?.mainStatKey==='enerRech_')
 const prepared=bothER(anchor)?{assignments:anchor}:proposeSameSetSupportErSands(inventory,members,supports,searchGear,{options,anchor})
 if(!prepared||!bothER(prepared.assignments))return null
 const assigned=prepared.assignments,hat=assigned.Collei.artifacts?.circlet
 if(!hat)return null
 if(hat.mainStatKey==='critRate_')return assigned===anchor?null:prepared
 // Existing physical-item hook enforces prior ownership, set tiers and locks;
 // this lane additionally insists on the exact same set and CRIT Rate main.
 const next=critNeighbors(inventory,members,assigned,{...options,onlyMember:'Collei'})
  .filter(x=>x.member==='Collei'&&x.slot==='circlet'&&x.assignments.Collei.artifacts?.circlet?.setKey===hat.setKey&&
    x.assignments.Collei.artifacts?.circlet?.mainStatKey==='critRate_'&&x.critRateGain>0)
  .sort((a,b)=>b.critRateGain-a.critRateGain)[0]
 if(!next||checkAssignment(next.assignments,members).length||gearKey(next.assignments,members)===gearKey(anchor,members))return null
 return {assignments:next.assignments,score:prepared.score??0}
}
