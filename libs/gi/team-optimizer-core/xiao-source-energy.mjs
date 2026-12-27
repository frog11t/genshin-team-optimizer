// Native paired QA on source-nz6qkNj8rHT7 showed that all-team ER, not just
// Xiao's ER, is needed for a complete repeated rotation. Proposal only: no
// invented energy, source changes or guaranteed damage.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
export const xiaoTeamEnergyProfile='source-nz6qkNj8rHT7'
export const xiaoTeamEnergySource='xiao-durin-xianyun-team-er'
const roster=['Xiao','Durin','Nicole','Xianyun']
const exact=members=>Array.isArray(members)&&members.length===4&&members[0]==='Xiao'&&new Set(members).size===4&&roster.every(k=>members.includes(k))
export function proposeXiaoTeamEnergy(inventory,members,profile,searchGear,{options={}}={}){
 if(!exact(members)||profile?.id!==xiaoTeamEnergyProfile||!exact(profile.members)||profile.requiredBursts?.Xiao!==1||typeof searchGear!=='function')return []
 // Xiao's source unconditionally uses Durin and Xianyun's Q. The exact
 // previously measured owned-gear challenger favors ER on all actors,
 // leaving other source profiles and regular builds untouched.
 const profiles=Object.fromEntries(members.map(k=>[k,{weights:{enerRech_:k==='Xiao'?7:4},
  mainStats:{sands:['enerRech_','atk_','def_','hp_','eleMas']}}]))
 const result=searchGear(inventory,members,{...options,profiles,seedLayouts:false,maxBuilds:2,limit:2,teamBuilds:2})
 const seen=new Set()
 return (result?.builds??[]).filter(b=>{
  if(checkAssignment(b.assignments,members).length)return false
  const key=gearKey(b.assignments,members)
  if(seen.has(key))return false
  seen.add(key);return true
 }).slice(0,2).map(b=>({...b,gearSource:xiaoTeamEnergySource}))
}
