import {createHash} from 'node:crypto'
const errors=['invalid_marker_trials','missing_evidence_trials','incomplete_marker_trials','no_successful_combat_trials']
export function verifyNativeRoundProof(report,{program,seed,rounds,iterations}){
  // The engine's no-import reader appends one newline per split row.
  if(typeof program!=='string'||/^\s*import\b/m.test(program)||!Number.isSafeInteger(seed)||seed<1||
     !Number.isSafeInteger(rounds)||rounds<1||!Number.isSafeInteger(iterations)||iterations<1)return null
  const digest=createHash('sha256').update(program.replaceAll('\r\n','\n')+'\n').digest('hex')
  const tally=n=>Number.isSafeInteger(n)&&n>=0&&n<=iterations
  if(report?.schema!=='optimizer-round-proof/v1'||report.config_sha256!==digest||
     report.paired_seed!==String(seed)||report.requested_trials!==iterations||report.reported_trials!==iterations||
     !tally(report.qualified_trials)||!errors.every(k=>tally(report[k]))||
     !Array.isArray(report.rounds)||report.rounds.length!==rounds||typeof report.complete!=='boolean')return null
  if(report.rounds.some((r,i)=>r?.index!==i||!tally(r.marker_trials)||!tally(r.combat_trials)||r.combat_trials>r.marker_trials))return null
  const complete=report.qualified_trials===iterations&&errors.every(k=>report[k]===0)&&
    report.rounds.every(r=>r.marker_trials===iterations&&r.combat_trials===iterations)
  if(report.complete!==complete)return null
  return {schema:report.schema,configSha256:digest,seed:report.paired_seed,trials:report.reported_trials,
    qualifiedTrials:report.qualified_trials,complete,failures:Object.fromEntries(errors.map(k=>[k,report[k]])),
    rounds:report.rounds.map(r=>({index:r.index,markerTrials:r.marker_trials,combatTrials:r.combat_trials}))}
}
