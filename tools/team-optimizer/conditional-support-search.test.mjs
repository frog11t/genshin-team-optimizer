import test from 'node:test'
import assert from 'node:assert/strict'
import {runSearch,validateInput} from '../../libs/gi/team-optimizer-core/server.mjs'
import {conditionalSupportSearch} from '../../libs/gi/team-optimizer-core/conditional-support-search.mjs'
import {conditionalBuiltinRotations, conditionalSourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {readEquipped,EQUIPPED_SLOTS,checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Vesna','Odette','Diona','Faruzan'],carry=members[0]
const characters=members.map(key=>({key,level:90,ascension:6,talent:{auto:9,skill:9,burst:9},constellation:key==='Diona'?5:key==='Faruzan'?6:0}))
const weapons=members.map((location,i)=>({id:'w'+i,key:i<2?'FavoniusSword':'FavoniusWarbow',location,level:90,ascension:6,refinement:1}))
const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
const wrong={...weapons[0],id:'locked-from-other',location:'Bennett',lock:true}
const tooLow={...artifacts[0],id:'low-level',level:18,location:''}
const inventory={characters,weapons:[...weapons,wrong],artifacts:[...artifacts,tooLow]}
const normal=readEquipped(inventory,members).assignments,team={members,roles:{},priority:0}
const sourceId='source-guide-low-vesna-odette-diona-faruzan'
const raw={inventory,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average',gearPolicy:{respectLocks:true}}
const types={Vesna:'sword',Odette:'sword',Diona:'bow',Faruzan:'bow'}
function createSim(records,{finalFails=false,invalidEnvelope=false,legacy=false}={}){
 return {knownCharacterWeaponTypes:types,knownWeaponTypes:{FavoniusSword:'sword',FavoniusWarbow:'bow'},
  supportsSeed:async()=>true,hasNativeRoundProof:async()=>!legacy,hasMemoryReserve:()=>true,hasRunnableRotation:()=>false,availableRotations:()=>[],
  simulateTeam:async args=>{
   assert.equal(args.conditionalDiagnostic,true)
   assert.deepEqual(args.fixedProfile.unmetConstellations,[{character:'Diona',current:5,required:6}])
   assert.equal(args.inventory.characters.find(c=>c.key==='Diona').constellation,5)
   assert.equal(args.inventory.characters.find(c=>c.key==='Vesna').constellation,0)
   assert.deepEqual(checkAssignment(args.loadout,args.members),[])
   records.push({iterations:args.iterations,strict:args.requireNativeRoundProof,profile:args.fixedProfile.id})
   if(invalidEnvelope)return {supported:true,dps:999999}
   const supported=!finalFails||args.iterations<96
   const diagnostic=supported?{supported:true,dps:20000,duration:40,iterations:args.iterations,rounds:args.rounds,targetResistance:args.targetResistance,targetLevel:args.targetLevel,
      ...(args.iterations===96?{roundProof:{complete:true,trials:96,qualifiedTrials:96,rounds:Array.from({length:args.rounds},(_,index)=>({index,markerTrials:96,combatTrials:96}))}}:{})}:{supported:false,reason:'Нет энергии',reasonCode:'required-burst-missing',dps:999999}
   return {supported:false,conditional:true,intendedSourceValid:false,unmetConstellations:args.fixedProfile.unmetConstellations,requiredConstellations:args.fixedProfile.requiredConstellations,reasonCode:'conditional-source-unmet',diagnostic}
  }}
}
async function scenario({builds=[{assignments:normal,score:100}],finalFails=false,invalidEnvelope=false,legacy=false,overrideRaw={}}={}){
 const records=[],sim=createSim(records,{finalFails,invalidEnvelope,legacy})
 const gear={searchGear:(inv,ms,opts)=>{
  assert.equal(opts.respectLocks,true);assert(!inv.artifacts.some(a=>a.id==='low-level'));assert.deepEqual(ms,members)
  return {builds,diagnostics:[]}
 }}
 const teams={findTeams:()=>({teams:[],warnings:['Нет доступного состава.']})}
 const out=await runSearch({...raw,...overrideRaw},{modules:{gear,sim,teams,rotations:{}},executable:'mock',concurrency:1})
 return {out,records}
}
test('conditional-only owned roster actual C5 support simulated, strict numeric nested only, no normal ranking',async()=>{
 const {out,records}=await scenario({builds:[{assignments:normal,score:10},{assignments:normal,score:11}]})
 assert.deepEqual(records,[{iterations:24,strict:false,profile:sourceId},{iterations:96,strict:true,profile:sourceId}])
 assert.equal(out.results.length,0);assert.equal(out.additionalResults.length,0);assert.equal(out.otherCarryResults.length,0)
 assert.equal(out.meta.verified,0);assert.equal(out.meta.primaryVerified,0);assert.equal(out.meta.teamCandidates,0)
 assert.equal(out.conditionalResults.length,1)
 const row=out.conditionalResults[0]
 assert.equal(row.conditional,true);assert.equal(row.intendedSourceValid,false);assert.equal(row.simulation.supported,false)
 assert.equal(row.simulation.dps,undefined);assert.equal(row.simulation.diagnostic.dps,20000);assert.equal(row.simulation.diagnostic.iterations,96)
 assert.deepEqual(row.unmetConstellations,[{character:'Diona',current:5,required:6}])
 assert.equal(out.meta.conditionalComputed,1)
})
test('conditional no legal gear: hard locks, level floor, wrong roster resource and duplicate physical rejected',async()=>{
 const a={...normal,Vesna:{...normal.Vesna,weaponId:wrong.id,weapon:wrong}}
 const b={...normal,Vesna:{...normal.Vesna,artifactIds:normal.Vesna.artifactIds.map((x,i)=>i===0?tooLow.id:x)}}
 const c={...normal,Vesna:{...normal.Vesna,artifactIds:normal.Vesna.artifactIds.map((x,i)=>i===0?normal.Odette.artifactIds[0]:x)}}
 const {out,records}=await scenario({builds:[{assignments:a},{assignments:b},{assignments:c}]})
 assert.equal(records.length,0);assert.equal(out.conditionalResults[0].simulation.diagnostic.reasonCode,'conditional-no-legal-gear')
 assert.equal(out.conditionalResults[0].simulation.diagnostic.dps,undefined)
 assert.equal(out.meta.conditionalComputed,0)
})
test('failed final proof or invalid ordinary envelope never emits screen/ordinary numeric',async()=>{
 for(const opts of [{finalFails:true},{invalidEnvelope:true}]){
  const {out}=await scenario(opts),row=out.conditionalResults[0]
  assert.equal(row.simulation.supported,false);assert.equal(row.simulation.diagnostic.supported,false)
  assert.equal(row.simulation.diagnostic.dps,undefined)
  assert.equal(row.simulation.dps,undefined);assert.equal(out.meta.conditionalComputed,0)
 }
})
test('requirement now met, carry-only gate and excluded/locked incompatible source return no conditional',async()=>{
 const upgraded=structuredClone(inventory);upgraded.characters.find(x=>x.key==='Diona').constellation=6
 const {out,records}=await scenario({overrideRaw:{inventory:upgraded}})
 assert.equal(out.conditionalResults.length,0);assert.equal(records.length,0)
 const incomplete={...inventory,characters:inventory.characters.filter(x=>x.key!=='Odette')}
 assert.deepEqual(conditionalBuiltinRotations(incomplete,members,null),[])
})
test('cap exposes omitted profiles, only ally gates and ownership allowed',async()=>{
 const b=validateInput(raw),profile=conditionalBuiltinRotations(b.inventory,members,null).find(x=>x.id===sourceId)
 const registry={conditionalSourcedRosters:()=>[{members}],conditionalBuiltinRotations:()=>[
  ...Array.from({length:14},(_,i)=>({...profile,id:'source-cap-'+i})),
  {...profile,id:'source-invalid-carry',requiredConstellations:{Vesna:6},unmetConstellations:[{character:'Vesna',current:0,required:6}]}
 ]}
 const result=await conditionalSupportSearch({b,gearInventory:b.inventory,searchGear:()=>({builds:[]}),gearOptions:()=>({respectLocks:true}),sim:{},registry})
 assert.equal(result.rows.length,12);assert.equal(result.meta.conditionalProfiles,14)
 assert.equal(result.meta.conditionalTruncated,true);assert.equal(result.meta.conditionalUncomputed,2)
 assert(result.rows.every(x=>x.simulation.diagnostic.reasonCode==='conditional-no-legal-gear'))
})
test('successful normal roster and much larger conditional raw diagnostic coexist without cross-ranking',async()=>{
 const records=[],sim=createSim(records),conditionalSim=sim.simulateTeam
 const p={id:'source-normal-fixture',kind:'curated',members,source:'https://example.invalid/fixture',label:'normal',body:'vesna skill;'}
 sim.hasRunnableRotation=()=>true;sim.availableRotations=()=>[p]
 sim.simulateTeam=async args=>{
  if(args.conditionalDiagnostic)return conditionalSim(args)
  return {supported:true,profileId:p.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,
    targetLevel:args.targetLevel,targetResistance:args.targetResistance,dps:10000,duration:40,method:'gcsim',
    cumulativePeak:{dps:10010},memberDps:{Vesna:7000,Odette:2000,Diona:500,Faruzan:500},
    burstCasts:{Vesna:2,Odette:2,Diona:2,Faruzan:2},...(args.iterations===96?{roundProof:{complete:true}}:{})}
 }
 const out=await runSearch(raw,{modules:{gear:{searchGear:()=>({builds:[{assignments:normal,score:100}],diagnostics:[]})},teams:{findTeams:()=>({teams:[team],warnings:[]})},sim,rotations:{}},executable:'mock',concurrency:1})
 assert.equal(out.results[0].simulation.dps,10000)
 assert.equal(out.results[0].rotation.id,p.id)
 assert.equal(out.meta.verified,1);assert.equal(out.meta.primaryVerified,1)
 assert.equal(out.conditionalResults.length,1)
 assert.equal(out.conditionalResults[0].simulation.diagnostic.dps,20000)
 assert(![...out.results,...out.otherCarryResults,...out.additionalResults].some(r=>r.rotation?.id===sourceId))
})
test('manual mode bypasses source diagnostics without even enumerating or simulating',async()=>{
 const b={...validateInput(raw),customRotation:{members,body:'vesna skill;'}}
 const result=await conditionalSupportSearch({b,gearInventory:b.inventory,searchGear:()=>{throw Error('unexpected gear')},gearOptions:()=>({}),sim:{},registry:{conditionalSourcedRosters:()=>{throw Error('unexpected enumeration')}}})
 assert.deepEqual(result.rows,[]);assert.equal(result.meta.conditionalProfiles,0)
})

test('legacy engine cannot emit conditional numeric without exact native 96 proof, even with legal gear',async()=>{
 const {out,records}=await scenario({legacy:true})
 assert.equal(records.length,0)
 const row=out.conditionalResults[0]
 assert.equal(row.simulation.supported,false)
 assert.equal(row.simulation.diagnostic.supported,false)
 assert.equal(row.simulation.diagnostic.reasonCode,'conditional-native-proof-unavailable')
 assert.equal(row.simulation.diagnostic.dps,undefined)
})
test('mandatory-burst diagnostic reserves one distinct physical energy draft and obeys total cap two',async()=>{
 const fresh=structuredClone(inventory),spare={...artifacts[2],id:'spare-ER',location:'',mainStatKey:'enerRech_'}
 fresh.artifacts.push(spare)
 const b=validateInput({...raw,inventory:fresh}),profile=conditionalBuiltinRotations(b.inventory,members,null).find(x=>x.id===sourceId)
 const energy={...normal,Vesna:{...normal.Vesna,artifactIds:normal.Vesna.artifactIds.map((x,i)=>i===2?spare.id:x),artifacts:{...normal.Vesna.artifacts,sands:spare}}}
 const calls=[],records=[],sim=createSim(records)
 const result=await conditionalSupportSearch({b,gearInventory:b.inventory,searchGear:(_inv,_m,o)=>{
  calls.push(o);assert.equal(o.respectLocks,true);return {builds:[{assignments:o.profiles?.Vesna?.weights?.enerRech_>=6?energy:normal}]}
 },gearOptions:()=>({respectLocks:true}),sim,executable:'mock',fixedSeed:254123,strictFinalEvidence:true,
 registry:{conditionalSourcedRosters:()=>[{members}],conditionalBuiltinRotations:()=>[profile]}})
 assert.equal(calls.length,2);assert.equal(calls[1].maxBuilds,1)
 assert.equal(calls[1].profiles.Faruzan.weights.enerRech_,6)
 assert.deepEqual(calls[1].profiles.Diona.mainStats.sands,['enerRech_'])
 assert.equal(result.meta.conditionalScreened,2);assert.equal(result.meta.conditionalConfirmAttempts,1)
 assert.equal(result.rows[0].simulation.diagnostic.supported,true)
})

test('parallel profiles preserve complete conditional output, order, exact proof and counters even when finishing out of order',async()=>{
 const {runSearchQueue}=await import('../../libs/gi/team-optimizer-core/search-worker-policy.mjs')
 const fresh=structuredClone(inventory),spare={...artifacts[2],id:'parallel-spare-ER',location:'',mainStatKey:'enerRech_'}
 fresh.artifacts.push(spare)
 const b=validateInput({...raw,inventory:fresh}),base=conditionalBuiltinRotations(b.inventory,members,null).find(x=>x.id===sourceId)
 const energy={...normal,Vesna:{...normal.Vesna,artifactIds:normal.Vesna.artifactIds.map((x,i)=>i===2?spare.id:x),artifacts:{...normal.Vesna.artifacts,sands:spare}}}
 const profiles=Array.from({length:4},(_,i)=>({...base,id:'source-parallel-'+i}))
 const registry={conditionalSourcedRosters:()=>[{members}],conditionalBuiltinRotations:()=>profiles}
 const scenario=async(parallel)=>{
  const records=[],finished=[],progress=[],gearCalls=[],s=createSim(records),simulate=s.simulateTeam
  s.simulateTeam=async args=>{
   const index=Number(args.fixedProfile.id.at(-1))
   // First profile deliberately slow; verify output source order instead of
   // appending completion order. One final intentionally fails exact proof.
   await new Promise(r=>setTimeout(r,index===0?8:1))
   const result=await simulate(args)
   if(args.iterations===96){
    finished.push(index)
    if(index===3)result.diagnostic.roundProof.complete=false
   }
   result.diagnostic.dps=args.loadout.Vesna.artifactIds[2]===spare.id?21000:20000
   return result
  }
  const out=await conditionalSupportSearch({b,gearInventory:b.inventory,searchGear:(_inv,_m,o)=>{
   gearCalls.push(o);return {builds:[{assignments:o.profiles?.Vesna?.weights?.enerRech_>=6?energy:normal}]}
  },gearOptions:()=>({respectLocks:true}),sim:s,executable:'mock',fixedSeed:254123,strictFinalEvidence:true,registry,
   progress:(d,t)=>progress.push([d,t]),...(parallel?{parallel:(values,fn)=>runSearchQueue(values,3,fn)}:{})})
  return {out,finished,progress,gearCalls:gearCalls.length,records:records.slice().sort((a,b)=>a.profile.localeCompare(b.profile)||a.iterations-b.iterations)}
 }
 const seq=await scenario(false),par=await scenario(true)
 assert.deepEqual(par.out,seq.out)
 assert.deepEqual(par.progress,seq.progress)
 assert.deepEqual(par.records,seq.records)
 assert.equal(par.gearCalls,2);assert.equal(seq.gearCalls,2)
 assert.notDeepEqual(par.finished,seq.finished)
 assert.deepEqual(par.out.rows.map(r=>r.rotation.id),profiles.map(p=>p.id))
 assert.equal(par.out.meta.conditionalScreened,8)
 assert.equal(par.out.meta.conditionalConfirmAttempts,4)
 assert.equal(par.out.meta.conditionalComputed,3)
 assert.equal(par.out.rows[3].simulation.diagnostic.reasonCode,'conditional-proof-invalid')
 assert(par.out.rows.every(r=>!r.simulation.supported&&r.simulation.dps===undefined))
})
