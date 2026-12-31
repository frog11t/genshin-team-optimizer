import test from 'node:test'
import assert from 'node:assert/strict'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {editedNeferTail} from '../../libs/gi/team-optimizer-core/nefer-terminal-tail.mjs'
import {finalTailPolicy} from '../../libs/gi/team-optimizer-core/final-rotation-sweep.mjs'
const members=['Nefer','Lauma','Columbina','Sucrose'],carry=members[0]
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:members.map((k,i)=>({key:'FavoniusCodex',id:'w'+i,level:90,ascension:6,refinement:5}))}
const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
for(const id of ['nefer-two-swaps','nefer-simple']){
 const profile=availableRotations(inventory,loadout,members).find(p=>p.id===id)
 test(id+' changing opener vs verified ending, including an additional early Q',()=>{
  const same='if .nefer.burst.ready {nefer burst;} '+profile.body.replace('nefer burst;','nefer   burst ;')
  assert.equal(editedNeferTail(profile,same),'nefer-two-swaps')
  assert.equal(editedNeferTail(profile,'nefer burst; nefer attack:3;'),undefined)
  assert.equal(editedNeferTail({...profile,id:'not-a-source'},same),undefined)
  const custom={...profile,id:'custom-local',kind:'custom',body:same,customTail:editedNeferTail(profile,same)}
  assert.equal(finalTailPolicy(custom),'30–55f')
  const cfg=buildSimConfig({inventory,members,loadout,fixedProfile:custom})
  assert.equal(cfg.supported,true,cfg.reason)
  assert.equal((cfg.config.match(/goTeamTail=30;/g)||[]).length,1)
  assert.match(cfg.config,/\{nefer burst;\} .*nefer\s+burst\s*; goTeamTail=30;/)
 })
 for(const preserve of [true,false])test(id+' public native replay '+(preserve?'retains':'drops')+' verified window',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
  const executable=process.env.GTO_TEST_NATIVE
  const body=preserve?'wait(1); '+profile.body:'if .nefer.burst.ready {nefer burst;} nefer attack:3;'
  const raw={inventory,members,loadout,carry,rounds:2,customRotation:{members,baseId:id,body}}
  const {rotation,custom:r,meta}=await runRotationReplay(raw,{executable})
  const control={...rotation,customTail:preserve?'nefer-two-swaps':undefined}
  const d=await simulateTeam({...raw,fixedProfile:control,profileId:control.id,executable,seed:meta.seed,iterations:96,audit:true,requireNativeRoundProof:true})
  for(const row of [r,d]){assert.equal(row.supported,true,row.reason);assert.equal(row.roundProof.qualifiedTrials,96)}
  assert.equal(r.tailWaitPolicy,preserve?'30–55f':null);assert.equal(r.dps,d.dps);assert.equal(r.damage,d.damage);assert.equal(r.duration,d.duration)
  assert.deepEqual(r.sampleRoundSeconds,d.sampleRoundSeconds)
 })
}
