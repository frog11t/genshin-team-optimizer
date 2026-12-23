import {artifactRollValue} from '../../../team-optimizer/artifact-rv.mjs'
// Genshin Optimizer 5★ maximum raw substat rolls in GOOD display units.
// Data: libs/gi/stats/Data/Artifacts/artifact_sub.json, pinned GO release.
export const MAX_SUBSTAT_ROLL=Object.freeze({
 hp:298.75,hp_:5.83,atk:19.45,atk_:5.83,def:23.15,def_:7.29,
 eleMas:23.31,enerRech_:6.48,critRate_:3.89,critDMG_:7.77,
})
export const RV_PROBE_CARRIES=Object.freeze(['Nefer','Skirk','Mavuika','Sandrone'])
export const RV_SUBSTATS=Object.freeze(Object.keys(MAX_SUBSTAT_ROLL))
const finite=x=>typeof x==='number'&&Number.isFinite(x)

// The server supplies an already measured reference and a trusted probe callback.
// These results are local marginal gains for that one fixed setup, not Akasha's
// public leaderboard weights or a prediction of what several simultaneous rolls do.
export async function calibrateRvWeights({carry,reference,score,run,parallel,seed,objective='average',validatedEngineCarry=false}){
 if(!validatedEngineCarry&&!RV_PROBE_CARRIES.includes(carry))return {status:'unavailable',reason:'unsupported-carry'}
 if(!Number.isInteger(seed))return {status:'unavailable',reason:'seed-unavailable'}
 if(!reference?.simulation?.supported||reference.simulation.seed!==seed||!reference.rotation?.id||!Number.isInteger(reference.simulation.iterations))
  return {status:'unavailable',reason:'reference-unavailable'}
 const baseline=score(reference)
 if(!finite(baseline)||baseline<=0)return {status:'unavailable',reason:'metric-unavailable'}
 const iterations=reference.simulation.iterations
 const probes=await parallel(RV_SUBSTATS,async stat=>{
  const result=await run(stat,iterations), value=score(result)
  if(!result?.simulation?.supported||result.simulation.seed!==seed||result.simulation.iterations!==iterations||result.rotation?.id!==reference.rotation.id||!finite(value)||value<0)
   return {stat,gain:null,weight:null}
  const d=(value/baseline-1)*100
  return {stat,gain:Math.abs(d)<1e-7?0:d,weight:null}
 })
 const best=Math.max(0,...probes.map(x=>x.gain??0))
 if(!best)return {status:'unavailable',reason:'no-positive-gains',probes}
 const weights={}
 for(const p of probes){
  if(p.gain===null)continue
  p.weight=Math.max(0,p.gain)*100/best
  weights[p.stat]=p.weight
 }
 return {status:'ready',method:'seeded-one-max-roll-simulator',carry,objective,weights,probes,baseline,seed,iterations,
   members:[...reference.members],profileId:reference.rotation.id,profileLabel:reference.rotation.label??reference.rotation.id}
}
export function weightedArtifactRv(artifact,weights,cache){
 if(!weights||typeof weights!=='object')return null
 // Cache scope is a single active search, so no private artifact survives a request.
 let rows=cache?.get(artifact.id)
 if(!rows){
  rows=artifactRollValue(artifact,{})
  if(cache)cache.set(artifact.id,rows)
 }
 if(!rows.total||!rows.substats?.length)return null
 let value=0
 for(const {key,rv} of rows.substats){
  if(!rv||!finite(rv.min)||!finite(rv.max))return null
  const weight=weights[key]
  // Missing experimental weights are unknown. Preserve normal score for those
  // artifacts instead of pretending a missing measurement made the stat worthless.
  if(!finite(weight))return null
  value+=(rv.min+rv.max)/2*weight/100
 }
 return value
}

