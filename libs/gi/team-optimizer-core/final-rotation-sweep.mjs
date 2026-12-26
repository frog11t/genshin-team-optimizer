// Final rotation coverage is measured on verified physical loadouts. No
// estimates or 24-run samples are published as final DPS.
import {gearKey} from './equipped-baseline.mjs'
import {rotationBehaviorKey} from './rotation-behavior.mjs'
import {terminalSettlementFrames} from './terminal-settlement.mjs'

export const finalTailPolicy=p=>{
 const dynamic=(p?.id==='nefer-two-swaps'||p?.id==='nefer-simple'||p?.customTail==='nefer-two-swaps')&&p?.body?.includes('nefer burst;')
 const tail=terminalSettlementFrames(p)
 return dynamic?'30–55f':tail?tail+'f':null
}
export const finalRotationIdentity=(row,p=row.rotation)=>JSON.stringify([
 // A different actual actor order changes the native configuration; do not
 // collapse it with another order just because the roster has the same names.
 row.members,gearKey(row.assignments,row.members),rotationBehaviorKey(p),finalTailPolicy(p)
])

export function sweepEvidence(row,iterations,{seed,rounds,targetLevel,targetResistance}){
 const s=row?.simulation
 if(s?.supported!==true||s.seed!==seed||s.iterations!==iterations||s.rounds!==rounds||
    s.targetLevel!==targetLevel||s.targetResistance!==targetResistance||s.profileId!==row.rotation?.id||
    s.tailWaitPolicy!==finalTailPolicy(row.rotation)||!Number.isFinite(s.dps)||s.dps<=0)return false
 if(iterations!==96)return true
 const p=s.roundProof
 return p?.schema==='optimizer-round-proof/v1'&&p.seed===String(seed)&&p.complete===true&&
   p.trials===96&&p.qualifiedTrials===96&&typeof p.configSha256==='string'&&/^[a-f0-9]{64}$/.test(p.configSha256)&&
   ['invalid_marker_trials','missing_evidence_trials','incomplete_marker_trials','no_successful_combat_trials'].every(k=>p.failures?.[k]===0)&&
   p.rounds?.length===rounds&&p.rounds.every((r,i)=>r.index===i&&r.markerTrials===96&&r.combatTrials===96)
}
const gearOf=r=>JSON.stringify([r.members,gearKey(r.assignments,r.members)])
const rosterOf=r=>[...r.members].sort().join('|')
const ranked=(rows,metric)=>rows.filter(r=>metric(r)>=0).sort((a,b)=>metric(b)-metric(a)||(b.heuristicScore??0)-(a.heuristicScore??0))

export function planFinalRotationSweep({confirmed,screened,profilesFor,mean,peak,eligible=()=>true,context,additionalAnchors=[],excludeGear=new Set()}){
 const verified=confirmed.filter(r=>eligible(r)&&sweepEvidence(r,96,context))
 const leaders=new Map()
 for(const metric of [mean,peak]){
  const seen=new Set()
  for(const row of ranked(verified,metric)){
   const roster=rosterOf(row)
   if(seen.has(roster))continue
   seen.add(roster);leaders.set(gearOf(row),row)
  }
 }
 for(const row of additionalAnchors)if(eligible(row)&&sweepEvidence(row,96,context))leaders.set(gearOf(row),row)
 for(const key of excludeGear)leaders.delete(key)
 const priorFull=new Map(), priorScreen=new Map(), failedScreen=new Map(), failedFull=new Map()
 for(const r of confirmed){
  if(!r.rotation||!r.assignments)continue
  const key=finalRotationIdentity(r)
  if(sweepEvidence(r,96,context))priorFull.set(key,r)
  else if(r.simulation?.supported===false)failedFull.set(key,r)
 }
 // Caller supplies only measurement rows from this exact request/seed.
 // A failed 24-run call is still an attempted rotation, not usable DPS.
 for(const r of screened){
  if(!r.rotation||!r.assignments)continue
  const key=finalRotationIdentity(r)
  if(sweepEvidence(r,24,context))priorScreen.set(key,r)
  else if(r.simulation?.supported===false)failedScreen.set(key,r)
 }
 const groups=[],requests=[]
 const stats={rosters:new Set([...leaders.values()].map(rosterOf)).size,loadouts:leaders.size,profiles:0,
   reused96:0,reused24:0,reusedFailed24:0,enumerationErrors:0}
 for(const [gear,anchor] of leaders){
  const group={gear,anchor,entries:new Map()};groups.push(group)
  let profiles
  try{profiles=profilesFor(anchor)}catch{group.enumerationError=true;stats.enumerationErrors++;profiles=[]}
  if(!Array.isArray(profiles)||!profiles.length){if(!group.enumerationError){group.enumerationError=true;stats.enumerationErrors++}profiles=[]}
  for(const p of [anchor.rotation,...profiles]){
   if(!p||typeof p.body!=='string'||!p.body||typeof p.id!=='string'||
      !Array.isArray(p.members)||p.members[0]!==anchor.members[0]||
      p.members.length!==anchor.members.length||new Set(p.members).size!==anchor.members.length||
      !anchor.members.every(k=>p.members.includes(k)))continue
   const key=finalRotationIdentity(anchor,p)
   if(group.entries.has(key))continue
   stats.profiles++
   const entry={key,p,anchor,fullAttempted:priorFull.has(key)||failedFull.has(key),full:priorFull.get(key),screen:priorScreen.get(key)}
   group.entries.set(key,entry)
   if(entry.full){stats.reused96++;continue}
   if(entry.screen){stats.reused24++;continue}
   if(failedScreen.has(key)){entry.screen=failedScreen.get(key);stats.reusedFailed24++;continue}
   requests.push(entry)
  }
 }
 return {groups,requests,stats}
}

// Return the direct screen candidates in descending order, separately for
// both metrics. Existing 96-run outcomes already compete in the standings.
// A failed 96-run confirmation on the exact seed/config is not tried again.
export function finalConfirmQueues(group,{mean,peak,eligible=()=>true,context}){
 const pending=[...group.entries.values()].filter(e=>!e.fullAttempted&&eligible(e.screen)&&sweepEvidence(e.screen,24,context))
 return [mean,peak].map(metric=>pending.filter(e=>metric(e.screen)>=0)
   .sort((a,b)=>metric(b.screen)-metric(a.screen)||(b.screen.heuristicScore??0)-(a.screen.heuristicScore??0)))
}
