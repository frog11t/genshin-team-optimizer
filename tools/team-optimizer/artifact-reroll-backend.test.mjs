import test from 'node:test'
import assert from 'node:assert/strict'
import {runArtifactReroll} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

const members=['YumemizukiMizuki','Furina','Sucrose','Ororon'],carry=members[0]
const artifact={id:'art-proof',slotKey:'sands',setKey:'EmblemOfSeveredFate',mainStatKey:'hp_',rarity:5,level:20,totalRolls:8,elixirCrafted:false,
 substats:[{key:'critRate_',value:3.89,initialValue:3.89},{key:'critDMG_',value:7.77,initialValue:7.77},{key:'atk_',value:5.83,initialValue:5.83},{key:'enerRech_',value:32.4,initialValue:6.48}]}
const alternative={...artifact,id:'alternative',substats:[...artifact.substats.slice(0,3),{...artifact.substats[3],value:29.16}]}
function request(){
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:['FavoniusCodex','FavoniusSword','SacrificialFragments','FavoniusWarbow'].map((key,i)=>({id:'weapon-'+i,key,level:90,ascension:6,refinement:5})),artifacts:[structuredClone(artifact),structuredClone(alternative)]}
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'weapon-'+i,artifactIds:[null,null,i===0?'art-proof':null,null,null]}]))
 const trusted=availableRotations(inventory,null,members).find(p=>p.id==='source-guide-mizuki-furina-sucrose-ororon')
 assert.ok(trusted)
 return {inventory,carry,members,loadout,customRotation:{members,baseId:trusted.id,body:trusted.body},rounds:4,objective:'average',targetLevel:100,targetResistancePct:10,freezable:false,
 rerollObjective:'team',budget:2,pityProgress:4,candidateScope:'equipped'}
}
const deepFreeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){for(const x of Object.values(o))deepFreeze(x);Object.freeze(o)}return o}
function fixture(measure){
 const calls=[],memos=[]
 const sim={availableRotations,supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,
 createSimulationMemo:inventory=>{const m={inventory};memos.push(m);return m},
 simulateTeam:async args=>{
  calls.push(args)
  const id=args.loadout[carry].artifactIds.find(Boolean),a=args.inventory.artifacts.find(a=>a.id===id)
  const changed=a.substats.some(s=>!artifact.substats.some(y=>y.key===s.key&&y.value===s.value))
  const dps=1000+a.substats.find(x=>x.key==='critRate_').value*10+a.substats.find(x=>x.key==='critDMG_').value*4+(id==='alternative'?150:0)
  const score={supported:true,method:'gcsim',seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,
   roundProof:{schema:'optimizer-round-proof/v1',configSha256:'a'.repeat(64),seed:String(args.seed),trials:96,qualifiedTrials:96,complete:true,rounds:Array.from({length:args.rounds},(_,index)=>({index,markerTrials:96,combatTrials:96}))},dps,memberDps:Object.fromEntries(members.map((k,i)=>[k,i===0?dps/2:100]))}
  return measure?.({args,a,id,changed,score})??score
 }}
 return {calls,memos,deps:{modules:{sim},executable:'fixture'}}
}

test('selected physical loadout, common seed, native 96/4 rounds, unchanged inventory and deterministic proposals',async()=>{
 const raw=deepFreeze(request()),f=fixture(),before=JSON.stringify(raw)
 const a=await runArtifactReroll(raw,f.deps)
 assert.equal(a.supported,true);assert.equal(a.coverage.eligibleArtifacts,1);assert.equal(a.coverage.screenedPairs,6)
 assert.ok(a.recommendations.some(r=>r.status==='complete'&&r.expectedGain.max>=0))
 assert.ok(f.calls.length>1&&f.calls.length<=31)
 assert.equal(a.coverage.nativeCalls,f.calls.length)
 assert.equal(JSON.stringify(raw),before)
 assert.equal(f.calls[0].inventory.artifacts[0].substats[3].value,32.4)
 for(const args of f.calls){
  assert.equal(args.seed,254123);assert.equal(args.rounds,4);assert.equal(args.iterations,96);assert.equal(args.targetLevel,100)
  assert.equal(args.requireNativeRoundProof,true);assert.equal(args.targetResistance,.1);assert.equal(args.simMemo.inventory,args.inventory)
  assert.deepEqual(args.loadout[carry].artifactIds,[null,null,'art-proof',null,null])
  assert.strictEqual(args.inventory.artifacts[1],raw.inventory.artifacts[1])
 }
 assert.equal(new Set(f.memos).size,f.calls.length)
 const b=await runArtifactReroll(raw,fixture().deps)
 assert.deepEqual(a.recommendations,b.recommendations)
})
test('member objective is actual memberDps, not team proxy',async()=>{
 const raw={...request(),rerollObjective:'character',objectiveCharacter:'Sucrose'}
 const out=await runArtifactReroll(raw,fixture().deps)
 assert.equal(out.baseline.score,100)
 assert.ok(out.recommendations.every(x=>x.status!=='complete'||x.expectedGain.max===0))
})
test('compatible alternative must beat its already-owned unrerolled score',async()=>{
 const raw={...request(),candidateScope:'compatible',candidateArtifactId:'alternative',candidateMember:carry,lockedPair:['critRate_','critDMG_']}
 const f=fixture(),out=await runArtifactReroll(raw,f.deps)
 const rec=out.recommendations.find(x=>x.artifactId==='alternative'&&x.status==='complete')
 assert.ok(rec);assert.ok(rec.alternativeAsIsScore>out.baseline.score)
 assert.equal(rec.baselineScore,rec.alternativeAsIsScore)
 assert.ok(rec.expectedGain.max<100)
 assert.equal(f.calls[0].loadout[carry].artifactIds[2],'art-proof')
 assert.equal(f.calls[1].loadout[carry].artifactIds[2],'alternative')
 for(const call of f.calls.slice(2))assert.equal(call.loadout[carry].artifactIds[2],'alternative')
 assert.deepEqual(raw.loadout[carry].artifactIds,[null,null,'art-proof',null,null])
})
test('unverified sample mass is unknown; no zero-damage or confirmed success claims',async()=>{
 const raw=request(),f=fixture(({changed,score})=>changed?{...score,roundProof:{complete:false}}:score)
 const out=await runArtifactReroll(raw,f.deps)
 assert.ok(out.recommendations.some(x=>x.status==='partial'&&x.unknownProbability.max>0))
 assert.ok(out.recommendations.every(x=>!x.example))
})
test('confirmed missing burst is invalid outcome, not mystery or zero baseline',async()=>{
 const f=fixture(({changed,score})=>changed?{supported:false,reasonCode:'required-burst-missing',requiredBurstActor:'YumemizukiMizuki'}:score)
 const out=await runArtifactReroll(request(),f.deps)
 assert.ok(out.recommendations.some(x=>x.status==='complete'&&x.invalidProbability.max>0&&x.expectedGain.max===0))
})
test('invalid request & mismatched baseline proof rejected safely',async()=>{
 const raw=request(),f=fixture()
 for(const patch of [{budget:0},{pityProgress:18},{rerollObjective:'other'},{rerollObjective:'character',objectiveCharacter:'Noelle'},{candidateArtifactId:'foreign'},
 {candidateArtifactId:'art-proof',lockedPair:['critRate_','critRate_']}]){
   await assert.rejects(runArtifactReroll({...raw,...patch},f.deps))
 }
 const forged={...raw,loadout:{...raw.loadout,[carry]:{...raw.loadout[carry],artifactIds:['art-proof',null,null,null,null]}}}
 await assert.rejects(runArtifactReroll(forged,f.deps))
 const out=await runArtifactReroll(raw,fixture(({score})=>({...score,seed:4})).deps)
 assert.equal(out.supported,false);assert.equal(out.baseline,undefined)
 const denied=fixture();denied.deps.modules.sim.hasMemoryReserve=()=>false
 await assert.rejects(runArtifactReroll(raw,denied.deps),e=>e.status===503)
})
test('missing initial values are not guessed; every scored initial scenario sampled separately',async()=>{
 const raw=request()
 delete raw.inventory.artifacts[0].totalRolls
 for(const x of raw.inventory.artifacts[0].substats)delete x.initialValue
 const out=await runArtifactReroll(raw,fixture().deps)
 assert.ok(out.candidates[0].scenarioCount>1)
 for(const r of out.recommendations){
  if(r.status==='complete'){assert.ok(r.scenarioSamples>=4);assert.ok(r.sampleCount>0);assert.ok(r.expectedGain.min<=r.expectedGain.max)}
  else if(r.status==='ineligible')assert.equal(r.expectedGain,undefined)
 }
})

test('all five slots share the generic evaluator, including 1/2 dust costs and guarantee crossing',async()=>{
 for(const [index,slotKey,mainStatKey,cost] of [[0,'flower','hp',1],[1,'plume','atk',1],[2,'sands','hp_',2],[3,'goblet','pyro_dmg_',2],[4,'circlet','hp_',2]]){
  const raw=request(),a=raw.inventory.artifacts[0]
  Object.assign(a,{slotKey,mainStatKey});raw.loadout[carry].artifactIds=[null,null,null,null,null];raw.loadout[carry].artifactIds[index]=a.id
  Object.assign(raw,{candidateArtifactId:a.id,candidateMember:carry,lockedPair:['critRate_','critDMG_'],pityProgress:5,budget:2})
  const before=JSON.stringify(raw),f=fixture(),out=await runArtifactReroll(deepFreeze(raw),f.deps)
  const r=out.recommendations.find(r=>r.status==='complete');assert.ok(r);assert.equal(r.cost,cost);assert.equal(r.pity.guaranteed,3)
  assert.equal(r.slotKey,slotKey);assert.equal(JSON.stringify(raw),before)
  assert.ok(f.calls.slice(1).every(x=>x.inventory.artifacts[0].slotKey===slotKey&&x.inventory.artifacts[0].mainStatKey===mainStatKey))
 }
})
test('abort stops both a pending native measurement and a pre-cancelled request',async()=>{
 const raw=request(),pre=new AbortController();pre.abort();const f=fixture()
 await assert.rejects(runArtifactReroll(raw,{...f.deps,signal:pre.signal}),e=>e.status===499);assert.equal(f.calls.length,0)
 const active=new AbortController(),g=fixture(({score})=>{active.abort();return score})
 await assert.rejects(runArtifactReroll(raw,{...g.deps,signal:active.signal}),e=>e.status===499);assert.equal(g.calls.length,1)
})
