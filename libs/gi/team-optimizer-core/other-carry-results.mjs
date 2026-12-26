// Secondary rankings require native proof and complete measured personal DPS.
import {mainDpsStatus} from './main-dps-role.mjs'
import {sweepEvidence,finalRotationIdentity} from './final-rotation-sweep.mjs'
export const roleDetails=(carry,row)=>{
 const memberDps=row.simulation?.memberDps
 const role=mainDpsStatus(carry,row.members, row.simulation)
 if(role==='missing')return null
 const highestDpsCharacter=[...row.members].sort((a,b)=>memberDps[b]-memberDps[a])[0]
 return {rankedCarryRole:role,highestDpsCharacter,selectedCharacterDps:memberDps[carry],highestCharacterDps:memberDps[highestDpsCharacter]}
}
export const secondaryEvidence=(row,iterations,context,carry)=>row?.simulation?.method==='gcsim'&&sweepEvidence(row,iterations,context)&&mainDpsStatus(carry,row.members,row.simulation)==='other'
export const rosterKey=r=>[...r.members].sort().join('|')
export function secondaryLeaders(rows,mean,peak,limit=null){
 const out=new Map()
 for(const metric of [mean,peak]){
  const seen=new Set()
  for(const r of rows.filter(r=>metric(r)>=0).sort((a,b)=>metric(b)-metric(a)||mean(b)-mean(a))){
   const k=rosterKey(r);if(seen.has(k))continue;if(limit!==null&&seen.size>=limit)break;seen.add(k);out.set(finalRotationIdentity(r),r)
  }
 }
 return [...out.values()]
}
export function secondaryRows(rows,{carry,context,mean,peak,objective,eligible=()=>true,alternatives=()=>[],limit=null}){
 const valid=rows.filter(r=>secondaryEvidence(r,96,context,carry)&&eligible(r))
 const metric=objective==='peak'?peak:mean
 return secondaryLeaders(valid,mean,peak,limit).sort((a,b)=>metric(b)-metric(a)||mean(b)-mean(a))
   .map(r=>({...r,...roleDetails(carry,r),alternatives:alternatives(r,valid.filter(x=>rosterKey(x)===rosterKey(r)))}))
}

export function secondaryCandidateQueues(rows,mean,peak,cap=3){
 const scope=new Map()
 for(const row of rows){const key=rosterKey(row);if(!scope.has(key))scope.set(key,[]);scope.get(key).push(row)}
 return [...scope.values()].map(rows=>[mean,peak].map(metric=>{
  const seen=new Set(), profiles=new Set(), diverse=[], remainder=[]
  for(const r of rows.filter(r=>metric(r)>=0).sort((a,b)=>metric(b)-metric(a)||mean(b)-mean(a))){
   const key=finalRotationIdentity(r);if(seen.has(key))continue;seen.add(key)
   const p=JSON.stringify([r.rotation?.body,r.rotation?.requiredBursts,r.rotation?.settleFrames,r.rotation?.distance])
   if(profiles.has(p))remainder.push(r);else{profiles.add(p);diverse.push(r)}
  }
  return [...diverse,...remainder].slice(0,cap)
 }))
}
