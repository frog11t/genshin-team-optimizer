import {qaLate20261226Rows} from './sourced-qa-late-20261226.mjs'
// These exact author schedules start with an E-only or no-Q cycle.
// Do not reinterpret every fractional energy requirement; the fixed minimum
// for an odd or short measurement window is determined by the original body.
const policies=new Map([
 ['qa26-varka-iansan-venti-fischl-21s',{actor:'Fischl',rate:0.5,count:r=>Math.floor(r/2)}],
 ['qa26-varka-odette-cryo-venti',{actor:'TravelerCryo',rate:0.75,count:r=>r-1}],
 ['qa26-varka-odette-prune-cryo',{actor:'TravelerCryo',rate:0.75,count:r=>r-1}]
])
export function varkaWindowBursts(profile,rounds,bursts=profile?.requiredBursts){
 if(!Number.isInteger(rounds)||rounds<2||rounds>6)return bursts
 for(const [raw,rule] of policies){const id='source-'+raw
  if(![profile?.id,profile?.baseId].includes(id)||bursts?.[rule.actor]!==rule.rate)continue
  const source=qaLate20261226Rows.find(r=>r.id===raw)
  if(profile.body!==source?.body||profile.members?.length!==4||!source.members.every(k=>profile.members.includes(k)))continue
  // Exact integer count in a window, represented as a rate for the existing
  // strict per-trial minimum + hidden energy wait checks and cache identity.
  return {...bursts,[rule.actor]:rule.count(rounds)/rounds}
 }
 return bursts
}
