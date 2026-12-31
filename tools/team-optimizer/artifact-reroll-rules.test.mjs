import test from 'node:test'
import assert from 'node:assert/strict'
import {artifactRollValue,artifactRollTiers,artifactSubstatRollCandidates} from '../../team-optimizer/artifact-rv.mjs'
import {reshapeCost,reshapePity,inferReshapeScenarios,reshapePairs,reshapeAllocationDistribution,
 expectedReshapeValues,enumerateReshapeOutcomes,sampleReshapeOutcomes} from '../../libs/gi/team-optimizer-core/artifact-reroll-rules.mjs'

const artifact={id:'art-proof',slotKey:'sands',setKey:'EmblemOfSeveredFate',mainStatKey:'hp_',
 rarity:5,level:20,totalRolls:8,elixirCrafted:false,
 substats:[{key:'critRate_',value:3.89,initialValue:3.89},{key:'critDMG_',value:7.77,initialValue:7.77},
 {key:'atk_',value:5.83,initialValue:5.83},{key:'enerRech_',value:32.4,initialValue:6.48}]}
const {keys,scenarios:[s]}=inferReshapeScenarios(artifact)
const close=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`)
const mass=arr=>arr.reduce((v,x)=>v+x.probability,0)

test('costs, guarantees and threshold crossing, including mixed-cost ordinary rollover',()=>{
 for(const k of ['flower','plume'])assert.equal(reshapeCost(k),1)
 for(const k of ['sands','circlet','goblet'])assert.equal(reshapeCost(k),2)
 assert.equal(reshapeCost('not-a-slot'),null)
 assert.deepEqual(Array.from({length:18},(_,i)=>reshapePity(i,1).guaranteed),
 [2,2,2,2,2,3,2,2,2,2,2,3,2,2,2,2,2,4])
 for(const [p,c,g,next] of [[4,1,2,5],[4,2,3,6],[5,2,3,7],[10,2,3,12],[11,2,3,13],[16,2,4,0],[17,1,4,0]]) {
  const x=reshapePity(p,c);assert.equal(x.guaranteed,g);assert.equal(x.nextProgress,next)
  assert.deepEqual(x.nextProgressOptions,[next]);assert.equal(x.nextProgressUncertain,false)
 }
 const x=reshapePity(17,2);assert.equal(x.guaranteed,4);assert.equal(x.nextProgress,null)
 assert.deepEqual(x.nextProgressOptions,[0,1]);assert.equal(x.nextProgressUncertain,true)
 assert.throws(()=>reshapePity(18,1));assert.throws(()=>reshapePity(0,3))
})

test('known initial tiers and totalRolls preserved, ambiguous history yields distinct legal scenarios',()=>{
 const before=JSON.stringify(artifact)
 assert.equal(inferReshapeScenarios(artifact).scenarioCount,1)
 assert.deepEqual(s.initial,[389,777,583,648]);assert.equal(s.totalRolls,8);assert.equal(s.upgradeRolls,4)
 assert.equal(artifactRollValue(artifact).status,'exact')
 const {totalRolls,...old}=artifact
 const unknown={...old,substats:old.substats.map(({initialValue,...sub})=>sub)}
 const result=inferReshapeScenarios(unknown)
 assert.ok(result.scenarioCount>1);assert.equal(result.truncated,false)
 assert.deepEqual(new Set(result.scenarios.map(t=>t.totalRolls)),new Set([8,9]))
 assert.equal(result.scenarioCount,new Set(result.scenarios.map(t=>t.id)).size)
 const capped=inferReshapeScenarios(unknown,{maxScenarios:1})
 assert.equal(capped.scenarioCount,result.scenarioCount);assert.equal(capped.truncated,true)
 assert.deepEqual(capped.scenarios,result.scenarios.slice(0,1))
 assert.deepEqual(inferReshapeScenarios(unknown),result)
 assert.equal(JSON.stringify(artifact),before)
})

test('invalid rarity, levels, slots, keys, metadata and impossible budgets rejected',()=>{
 for(const piece of [{...artifact,rarity:4},{...artifact,level:19},{...artifact,slotKey:'head'},{...artifact,unactivatedSubstats:'bad'},
 {...artifact,substats:artifact.substats.map((x,i)=>i?x:{...x,key:'constructor'})},
 {...artifact,substats:artifact.substats.slice(1)},{...artifact,mainStatKey:'critRate_'},
 {...artifact,totalRolls:7},{...artifact,totalRolls:8.5},
 {...artifact,substats:artifact.substats.map((x,i)=>i?x:{...x,initialValue:2.72})},
 {...artifact,substats:artifact.substats.map((x,i)=>i?x:{...x,value:500})},
 {...artifact,unactivatedSubstats:[{key:'def'}]}])
  assert.equal(inferReshapeScenarios(piece).eligible,false)
})

test('crafted provenance needs in-game pair, missing provenance marks all suggestions unverified',()=>{
 assert.equal(reshapePairs(artifact).length,6)
 assert.deepEqual(reshapePairs({...artifact,level:19}),[])
 assert.ok(reshapePairs(artifact).every(x=>!x.requiresInGameVerification))
 const crafted={...artifact,elixirCrafted:true}
 assert.equal(inferReshapeScenarios(crafted).pairStatus,'manual-required')
 assert.deepEqual(reshapePairs(crafted),[])
 assert.deepEqual(reshapePairs(crafted,['atk_','critRate_']),
 [{indices:[0,2],keys:['critRate_','atk_'],requiresInGameVerification:true,manual:true}])
 assert.throws(()=>reshapePairs(crafted,['atk_','atk_']))
 assert.throws(()=>reshapePairs(crafted,['hp','atk_']))
 const {elixirCrafted,...unknown}=artifact
 assert.equal(inferReshapeScenarios(unknown).pairStatus,'verify-in-game')
 assert.ok(reshapePairs(unknown).every(x=>x.requiresInGameVerification))
 assert.deepEqual(reshapePairs({...unknown,elixerCrafted:true}),[])
})

// Expected selected-count mass follows max(g,Binomial(n,1/2)); not a
// Binomial conditioned on success or g forced rolls at the beginning.
test('combined guarantee allocation across each pair, both 3/4-liners and all thresholds',()=>{
 const selectedTotals={
  '4:2':[0,0,11/16,4/16,1/16],
  '4:3':[0,0,0,15/16,1/16],
  '4:4':[0,0,0,0,1],
  '5:2':[0,0,16/32,10/32,5/32,1/32],
  '5:3':[0,0,0,26/32,5/32,1/32],
  '5:4':[0,0,0,0,31/32,1/32],
 }
 for(const n of [4,5])for(const g of [2,3,4])for(const {indices:[i,j]} of reshapePairs(artifact)) {
  const d=reshapeAllocationDistribution(n,g,[i,j]);close(mass(d),1)
  const probs=Array(n+1).fill(0)
  for(const {counts:c,probability:p} of d) {
   assert.equal(c.reduce((a,b)=>a+b,0),n);assert.ok(c[i]+c[j]>=g&&p>0)
   probs[c[i]+c[j]]+=p
  }
  assert.deepEqual(probs,selectedTotals[n+':'+g])
  assert.ok(d.some(x=>x.counts[i]===0&&x.counts[j]>=g)) // no per-line guarantee
 }
 assert.throws(()=>reshapeAllocationDistribution(3,2,[0,1]))
 assert.throws(()=>reshapeAllocationDistribution(4,2,[1,1]))
})

test('exact modeled outcomes mass, original initial tiers, independent rerolled magnitudes, expected means',()=>{
 const d=enumerateReshapeOutcomes(s,keys,2,[0,1]);close(mass(d),1)
 const sums=keys.map((_,i)=>d.reduce((v,x)=>v+x.probability*x.values[i],0))
 const expected=expectedReshapeValues(s,keys,2,[0,1])
 sums.forEach((x,i)=>close(x,expected[i]))
 assert.ok(d.every(x=>x.values.every((v,i)=>Number.isInteger(v)&&v>=s.initial[i])))
 assert.equal(d.length,new Set(d.map(x=>x.values.join(','))).size)
 // With all four hitting crit rate, all high tiers vs all low each have
 // (1/4)^4 allocation * (1/4)^4 value chance when guarantee=2 and no forcing.
 const max=s.initial.slice();max[0]+=4*389
 const min=s.initial.slice();min[0]+=4*272
 assert.equal(d.find(x=>String(x.values)===String(max)).probability,1/65536)
 assert.equal(d.find(x=>String(x.values)===String(min)).probability,1/65536)
})

test('sample outcomes reproducible and compatible with existing raw GOOD RV reconstruction',()=>{
 const a=sampleReshapeOutcomes(s,keys,3,[1,2],{samples:96,seed:2026})
 const b=sampleReshapeOutcomes(s,keys,3,[1,2],{samples:96,seed:2026})
 const c=sampleReshapeOutcomes(s,keys,3,[1,2],{samples:96,seed:2027})
 assert.deepEqual(a,b);assert.notDeepEqual(a,c);close(mass(a),1)
 for(const x of a) {
  const hypothetical={...artifact,totalRolls:s.totalRolls,substats:keys.map((key,i)=>
   ({key,value:x.values[i]/100,initialValue:s.initial[i]/100}))}
  assert.notEqual(artifactRollValue(hypothetical).status,'unavailable')
  assert.ok(inferReshapeScenarios(hypothetical).scenarios.some(t=>t.id===s.id))
 }
 assert.throws(()=>sampleReshapeOutcomes(s,keys,3,[1,2],{samples:0}))
})

test('shared tier helper does not expose mutable cached values and aliases retained',()=>{
 const values=artifactRollTiers(5,'critRate_')
 values[0]=0;assert.equal(artifactRollTiers(5,'critRate_')[0],272)
 const candidates=artifactSubstatRollCandidates(5,'critRate_',8.5)
 assert.ok(candidates.length>0)
 candidates[0].initial=0
 assert.ok(artifactSubstatRollCandidates(5,'critRate_',8.5)[0].initial>0)
})


test('raw exact hundredths survive a float32 display bucket boundary without broadening nearby raw values',()=>{
 const b={...artifact,slotKey:'goblet',mainStatKey:'pyro_dmg_',totalRolls:8,substats:[
  {key:'hp',value:298.75,initialValue:298.75},{key:'atk',value:17.51,initialValue:17.51},
  {key:'atk_',value:9.91,initialValue:4.08},{key:'critDMG_',value:25.65,initialValue:6.99}]}
 const expected='8:29875,1751,408,699'
 assert.ok(inferReshapeScenarios(b).scenarios.some(x=>x.id===expected))
 // The integer sum 2565 appears in the 25.6 game bucket despite ordinary
 // JS rounding of the raw decimal into 25.7. Both forms describe valid data.
 const displayed={...b,substats:[{key:'hp',value:299,initialValue:299},{key:'atk',value:18,initialValue:18},
 {key:'atk_',value:9.9,initialValue:4.1},{key:'critDMG_',value:25.6,initialValue:7.0}]}
 assert.ok(inferReshapeScenarios(displayed).scenarios.some(x=>x.id===expected))
 assert.ok(artifactSubstatRollCandidates(5,'critDMG_',25.65,6.99).some(x=>x.sum===2565&&x.length===4&&x.initial===699))
 assert.ok(!artifactSubstatRollCandidates(5,'critDMG_',25.651,6.99).some(x=>x.sum===2565))
 assert.deepEqual(artifactSubstatRollCandidates(5,'critDMG_',-25.65,6.99),[])
 assert.deepEqual(artifactSubstatRollCandidates(5,'critDMG_',25.65,-6.99),[])
})
