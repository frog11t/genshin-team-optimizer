import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeKazuhaSourceEnergy,kazuhaSourceEnergyId} from '../../libs/gi/team-optimizer-core/kazuha-source-energy.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {gearKey,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {finalTailPolicy} from '../../libs/gi/team-optimizer-core/final-rotation-sweep.mjs'

const members=['KaedeharaKazuha','Faruzan','Furina','Escoffier'],carry=members[0],id=kazuhaSourceEnergyId
const classes=['sword','bow','sword','polearm'],weapons=['IronSting','FavoniusWarbow','FavoniusSword','FavoniusLance']
const inventory={characters:members.map((key,i)=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9},weaponType:classes[i]})),
 weapons:weapons.map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:1})),
 artifacts:members.flatMap((k,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,slotKey,setKey:i?'NoblesseOblige':'ViridescentVenerer',mainStatKey:['hp','atk','eleMas','eleMas','eleMas'][j],rarity:5,level:20,substats:[]})))}
const er={...inventory.artifacts[2],id:'er',mainStatKey:'enerRech_'};inventory.artifacts.push(er)
const anchor=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,weapon:inventory.weapons[i],artifactIds:EQUIPPED_SLOTS.map((_,j)=>'a'+i+j),sets:{[i?'NoblesseOblige':'ViridescentVenerer']:5}}]))
const recovery={...anchor,[carry]:{...anchor[carry],artifactIds:anchor[carry].artifactIds.map((x,i)=>i===2?'er':x)}}
const anchors=[{assignments:anchor,score:10}]
test('source-only reserve preserves each support physical IDs, existing locks and 4VV; no unrelated roster',()=>{
 const calls=[]
 const search=(inv,ms,opts)=>{calls.push(opts);return {builds:[{assignments:anchor},{assignments:recovery},{assignments:recovery}]}}
 const opts={respectLocks:true,fixedWeapons:{[carry]:'w0'}}
 const out=proposeKazuhaSourceEnergy(inventory,members,search,{options:opts,anchors})
 assert.equal(out.length,1);assert.equal(out[0].gearSource,'kazuha-source-vv-energy')
 assert.equal(calls.length,1);assert.equal(calls[0].requiredSets[carry],'ViridescentVenerer')
 assert.equal(calls[0].profiles[carry].weights.enerRech_,6);assert.equal(calls[0].respectLocks,true)
 assert.deepEqual(calls[0].fixedWeapons,Object.fromEntries(members.map((k,i)=>[k,'w'+i])))
 assert.equal(gearKey(out[0].assignments,members.slice(1)),gearKey(anchor,members.slice(1)))
 assert.deepEqual(proposeKazuhaSourceEnergy(inventory,['KaedeharaKazuha','Bennett','Furina','Escoffier'],search,{options:opts,anchors}),[])
 assert.equal(calls.length,1)
})
async function mockSearch(ordinaryPass){
 const profiles=availableRotations(inventory,anchor,members)
 assert.ok(profiles.some(p=>p.id===id&&p.requiredBursts?.[carry]===1))
 const calls=[],gearCalls=[]
 const gear={searchGear:(_inv,_members,opts)=>{gearCalls.push(opts);return {builds:opts.requiredSets?.[carry]==='ViridescentVenerer'?[{assignments:recovery,score:9}]:anchors,diagnostics:[]}}}
 const sim={supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,
  availableRotations:()=>profiles,knownWeaponTypes:Object.fromEntries(weapons.map((w,i)=>[w,classes[i]])),
  knownCharacterWeaponTypes:Object.fromEntries(members.map((k,i)=>[k,classes[i]])),
  async simulateTeam(a){
    calls.push(a)
    if(a.fixedProfile.id!==id||!ordinaryPass&&a.loadout[carry].artifactIds[2]!=='er')return {supported:false,reason:'fixture strict fail'}
    return {supported:true,method:'gcsim',profileId:id,seed:a.seed,rounds:a.rounds,iterations:a.iterations,targetLevel:a.targetLevel,targetResistance:a.targetResistance,
     tailWaitPolicy:finalTailPolicy(a.fixedProfile),dps:43000,duration:90,cumulativePeak:{dps:46000},
     memberDps:{KaedeharaKazuha:8000,Faruzan:12000,Furina:13000,Escoffier:10000},burstCasts:Object.fromEntries(members.map(k=>[k,4])),
     ...(a.iterations===96?{roundProof:{schema:'optimizer-round-proof/v1',seed:String(a.seed),trials:96,qualifiedTrials:96,complete:true,configSha256:'b'.repeat(64),
       failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},
       rounds:Array.from({length:4},(_,index)=>({index,markerTrials:96,combatTrials:96}))}}:{})}
  }}
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const out=await runSearch({inventory,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average',rounds:4}, {modules:{gear,teams,sim,rotations:{}},executable:'fixture',screenPerRoster:8,concurrency:1})
 return {out,calls,gearCalls}
}
test('server reserves real source-specific gear and confirms secondary only at 96, never leaking into primary tab',async()=>{
 const {out,calls}=await mockSearch(false)
 assert.ok(calls.some(x=>x.fixedProfile.id===id&&x.loadout[carry].artifactIds[2]===anchor[carry].artifactIds[2]&&x.iterations===24))
 assert.ok(calls.some(x=>x.fixedProfile.id===id&&x.loadout[carry].artifactIds[2]==='er'&&x.iterations===24))
 assert.ok(calls.some(x=>x.fixedProfile.id===id&&x.loadout[carry].artifactIds[2]==='er'&&x.iterations===96))
 assert.ok(!out.results.some(r=>r.simulation?.supported))
 assert.ok(out.otherCarryResults.some(r=>r.rotation.id===id&&r.simulation.roundProof.qualifiedTrials===96))
 assert.equal(out.meta.primaryVerified,0);assert.equal(out.meta.verified,1)
})

test('a strict ordinary result in either role prevents late source reserve from running or evicting it',async()=>{
 const {out,calls,gearCalls}=await mockSearch(true)
 assert.ok(out.otherCarryResults.some(r=>r.rotation.id===id&&r.simulation.roundProof.qualifiedTrials===96))
 assert.ok(!calls.some(r=>r.loadout[carry].artifactIds[2]==='er'))
 assert.ok(!gearCalls.some(o=>o.requiredSets?.[carry]==='ViridescentVenerer'))
})
