// Dust of Enlightenment, pure rule math. No inventory writes or simulator assumptions.
// Game rules: https://gi.gachabase.net/tutorials/system/2192/artifact-reshaping/beta
// Community probability model; not published server-side RNG:
// https://tooflesswulf.github.io/genshin-reshape-dumpstat/
// https://github.com/frzyc/genshin-optimizer/pull/3231 (GO keeps initialValue,
// redistributes only totalRolls - 4 upgrades; upgrade tiers uniformly sampled).
// Ordinary pity carry observed: https://www.reddit.com/r/GenshinImpact/comments/1vkb55o
// Third-cycle overflow remains unverified. Advice is per next attempt only.
import {artifactRollTiers,artifactSubstatRollCandidates} from '../../../team-optimizer/artifact-rv.mjs'

const costs=Object.freeze({flower:1,plume:1,sands:2,goblet:2,circlet:2})
export const RESHAPE_PROBABILITY_MODEL='community-late-catchup-uniform-tiers'
export function reshapeCost(slotKey) {
 return Object.hasOwn(costs,slotKey)?costs[slotKey]:null
}

/** Global cycle progress 0..17, not the active circle's 0..5 progress. */
export function reshapePity(progress,cost) {
 if(!Number.isInteger(progress)||progress<0||progress>17||![1,2].includes(cost))
  throw new RangeError('invalid reshape progress or cost')
 const boundary=(Math.floor(progress/6)+1)*6
 const after=progress+cost,crosses=after>=boundary
 const guaranteed=crosses?(boundary===18?4:3):2
 const uncertain=crosses&&boundary===18&&after>18
 const nextProgress=uncertain?null:(after>=18?0:after)
 return {guaranteed,mode:guaranteed===4?'decreed':guaranteed===3?'advanced':'basic',
  nextProgress,nextProgressOptions:uncertain?[0,after-18]:[nextProgress],
  nextProgressUncertain:uncertain}
}

function isCrafted(artifact) {
 return typeof artifact?.elixirCrafted==='boolean'?artifact.elixirCrafted:
  typeof artifact?.elixerCrafted==='boolean'?artifact.elixerCrafted:null
}
function pairStatus(artifact) {
 const crafted=isCrafted(artifact)
 return crafted===true?'manual-required':crafted===false?'free':'verify-in-game'
}
function eligibleKeys(artifact) {
 const subs=artifact?.substats
 if(!Array.isArray(subs)||subs.length!==4)return null
 const keys=subs.map(s=>s?.key)
 if(new Set(keys).size!==4||keys.some(k=>k===artifact.mainStatKey||artifactRollTiers(5,k).length!==4))return null
 return keys
}

/** Infer distinct initial-value scenarios, never attach a prior to unknown history.
 * Raw GOOD units are converted by the existing RV helper. Each initial is in
 * integer hundredths. The tuple of initial tiers and 8/9 total rolls is enough
 * for reshaping; former enhancement allocations need not be retained.
 */
export function inferReshapeScenarios(artifact,{maxScenarios=Infinity}={}) {
 if(maxScenarios!==Infinity&&(!Number.isInteger(maxScenarios)||maxScenarios<0))
  throw new RangeError('invalid scenario limit')
 const status=pairStatus(artifact)
 const bad=reason=>({eligible:false,reason,keys:[],scenarios:[],scenarioCount:0,truncated:false,pairStatus:status})
 if(artifact?.rarity!==5||artifact?.level!==20)return bad('requires-max-level-five-star')
 if(!reshapeCost(artifact.slotKey))return bad('invalid-slot')
 const keys=eligibleKeys(artifact)
 if(!keys)return bad('invalid-substats')
 if(artifact.unactivatedSubstats!=null&&(!Array.isArray(artifact.unactivatedSubstats)||artifact.unactivatedSubstats.some(x=>x?.key)))return bad('unactivated-substats')
 const totalRolls=artifact.totalRolls
 if(totalRolls!=null&&![8,9].includes(totalRolls))return bad('invalid-total-rolls')
 const rows=artifact.substats.map(s=>{
  const values=artifactSubstatRollCandidates(5,s.key,s.value,s.initialValue)
  return [...new Map(values.map(x=>[x.length+':'+x.initial,x])).values()]
 })
 if(rows.some(r=>!r.length))return bad('inconsistent-substat-values')
 const found=new Map(),initial=[]
 function scan(i,total) {
  if(i===4) {
   if(![8,9].includes(total)||(totalRolls!=null&&totalRolls!==total))return
   const id=total+':'+initial.join(',')
   if(!found.has(id))found.set(id,{id,totalRolls:total,upgradeRolls:total-4,initial:initial.slice()})
   return
  }
  for(const r of rows[i]) {
   const n=total+r.length
   if(n+3-i>(totalRolls??9))continue
   initial[i]=r.initial
   scan(i+1,n)
  }
 }
 scan(0,0)
 if(!found.size)return bad('inconsistent-roll-count')
 const all=[...found.values()].sort((a,b)=>a.totalRolls-b.totalRolls||
  a.initial[0]-b.initial[0]||a.initial[1]-b.initial[1]||a.initial[2]-b.initial[2]||a.initial[3]-b.initial[3])
 return {eligible:true,reason:null,keys,scenarios:all.slice(0,maxScenarios),
  scenarioCount:all.length,truncated:all.length>maxScenarios,pairStatus:status}
}

/** Manual locked pair is required for known Elixir-crafted artifacts since
 * GOOD provenance does not standardize which two were defined. For missing
 * provenance these are suggestions, not a claim that each pair is legal.
 */
export function reshapePairs(artifact,lockedPair) {
 if(artifact?.rarity!==5||artifact?.level!==20||!reshapeCost(artifact.slotKey))return []
 const keys=eligibleKeys(artifact)
 if(!keys)return []
 if(lockedPair!=null) {
  if(!Array.isArray(lockedPair)||lockedPair.length!==2||new Set(lockedPair).size!==2||
    lockedPair.some(k=>!keys.includes(k)))throw new RangeError('invalid locked pair')
  const indices=lockedPair.map(k=>keys.indexOf(k)).sort((a,b)=>a-b)
  return [{indices,keys:indices.map(i=>keys[i]),requiresInGameVerification:true,manual:true}]
 }
 if(isCrafted(artifact)===true)return []
 const out=[]
 for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)
  out.push({indices:[a,b],keys:[keys[a],keys[b]],requiresInGameVerification:isCrafted(artifact)===null})
 return out
}

function validateAllocation(n,g,selected) {
 if(![4,5].includes(n)||![2,3,4].includes(g)||g>n||!Array.isArray(selected)||
  selected.length!==2||new Set(selected).size!==2||selected.some(i=>!Number.isInteger(i)||i<0||i>3))
  throw new RangeError('invalid reshape allocation')
}
function validateScenario(scenario,keys,g,selected) {
 validateAllocation(scenario?.upgradeRolls,g,selected)
 if(!Array.isArray(keys)||keys.length!==4||new Set(keys).size!==4||
  !Array.isArray(scenario.initial)||scenario.initial.length!==4||
  scenario.totalRolls!==scenario.upgradeRolls+4||
  keys.some((k,i)=>!artifactRollTiers(5,k).includes(scenario.initial[i])))
  throw new RangeError('invalid reshape scenario')
}
const allIndices=[0,1,2,3]
/** Distribution of upgrade counts, from uniform picks until the remaining
 * slots are just enough to satisfy the combined guarantee. */
export function reshapeAllocationDistribution(upgradeRolls,guaranteed,selectedIndices) {
 validateAllocation(upgradeRolls,guaranteed,selectedIndices)
 let dist=new Map([['0,0,0,0',{counts:[0,0,0,0],probability:1}]])
 for(let step=0;step<upgradeRolls;step++) {
  const next=new Map()
  for(const {counts,probability} of dist.values()) {
   const missing=Math.max(0,guaranteed-counts[selectedIndices[0]]-counts[selectedIndices[1]])
   const choices=upgradeRolls-step===missing?selectedIndices:allIndices
   for(const i of choices) {
    const newCounts=counts.slice();newCounts[i]++
    const key=newCounts.join(','),p=probability/choices.length
    const previous=next.get(key)
    if(previous)previous.probability+=p;else next.set(key,{counts:newCounts,probability:p})
   }
  }
  dist=next
 }
 return [...dist.values()].sort((a,b)=>a.counts[0]-b.counts[0]||a.counts[1]-b.counts[1]||
  a.counts[2]-b.counts[2]||a.counts[3]-b.counts[3])
}

/** Mean raw stats in hundredths, useful as a screen but not mean nonlinear DPS. */
export function expectedReshapeValues(scenario,keys,guaranteed,selectedIndices) {
 validateScenario(scenario,keys,guaranteed,selectedIndices)
 const mean=keys.map(k=>artifactRollTiers(5,k).reduce((a,b)=>a+b,0)/4)
 const out=scenario.initial.slice()
 for(const {counts,probability} of reshapeAllocationDistribution(scenario.upgradeRolls,guaranteed,selectedIndices))
  for(let i=0;i<4;i++)out[i]+=probability*counts[i]*mean[i]
 return out
}

const tierSumCache=new Map()
function tierSumDistribution(key,n) {
 const cacheKey=key+':'+n
 if(tierSumCache.has(cacheKey))return tierSumCache.get(cacheKey)
 let d=new Map([[0,1]])
 const tiers=artifactRollTiers(5,key)
 for(let i=0;i<n;i++) {
  const next=new Map()
  for(const [sum,p] of d)for(const tier of tiers)
   next.set(sum+tier,(next.get(sum+tier)??0)+p/4)
  d=next
 }
 const result=[...d].sort((a,b)=>a[0]-b[0])
 tierSumCache.set(cacheKey,result);return result
}

/** Exhaustive distribution for small fixed scenario; merges identical stat vectors. */
export function enumerateReshapeOutcomes(scenario,keys,guaranteed,selectedIndices) {
 validateScenario(scenario,keys,guaranteed,selectedIndices)
 const out=new Map(),values=[]
 for(const {counts,probability} of reshapeAllocationDistribution(scenario.upgradeRolls,guaranteed,selectedIndices)) {
  const distributions=keys.map((k,i)=>tierSumDistribution(k,counts[i]))
  function add(i,p) {
   if(i===4) {
    const key=values.join(','),prev=out.get(key)
    if(prev)prev.probability+=p;else out.set(key,{values:values.slice(),probability:p})
    return
   }
   for(const [delta,prob] of distributions[i]) {values[i]=scenario.initial[i]+delta;add(i+1,p*prob)}
  }
  add(0,probability)
 }
 return [...out.values()]
}

function rng(seed) {
 let state=seed>>>0
 return ()=>{state=(state+0x6D2B79F5)>>>0;let x=Math.imul(state^(state>>>15),state|1)
  x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296}
}
/** Deterministic, weighted approximate outcomes. Systematic allocation-CDF
 * sample, independent random tier picks; mass equals empirical frequencies.
 * These are modeled samples, not exact probabilities/DPS.
 */
export function sampleReshapeOutcomes(scenario,keys,guaranteed,selectedIndices,{samples=32,seed=0}={}) {
 validateScenario(scenario,keys,guaranteed,selectedIndices)
 if(!Number.isInteger(samples)||samples<1||samples>10000||!Number.isInteger(seed))throw new RangeError('invalid reshape sampling')
 const random=rng(seed),offset=random(),out=new Map()
 const d=reshapeAllocationDistribution(scenario.upgradeRolls,guaranteed,selectedIndices)
 let ix=0,cdf=d[0].probability
 const tiers=keys.map(k=>artifactRollTiers(5,k))
 for(let s=0;s<samples;s++) {
  const q=(s+offset)/samples
  while(q>=cdf&&ix<d.length-1)cdf+=d[++ix].probability
  const values=scenario.initial.slice()
  for(let i=0;i<4;i++)for(let r=0;r<d[ix].counts[i];r++)values[i]+=tiers[i][Math.floor(random()*4)]
  const key=values.join(','),prev=out.get(key)
  if(prev)prev.hits++;else out.set(key,{values,hits:1})
 }
 return [...out.values()].map(({values,hits})=>({values,probability:hits/samples}))
}
