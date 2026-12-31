import test from 'node:test'
import assert from 'node:assert/strict'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {simulateTeam,availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const members=['Neuvillette','Furina','Xilonen','Durin'],carry=members[0]
const keys=['FavoniusCodex','FavoniusSword','FavoniusSword','FavoniusSword']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((k,i)=>({id:'w'+i,key:keys[i],level:90,ascension:6,refinement:1})),artifacts:[]}
const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}]))
const baseId='source-guide-cross-neuv-durin-xilonen-furina'
const raw=body=>({inventory,members,carry,loadout,rounds:2,customRotation:{members,baseId,body}})
const original=availableRotations(inventory,loadout,members).find(x=>x.id===baseId)
for(const [title,body,expected] of [
 ['exact original preserves tail', original.body,180],
 ['editing the opener keeps the same exact final beam', 'neuvillette attack; neuvillette charge:2;',180],
 ['replacing final beam with a normal attack invalidates its tail','neuvillette attack;',undefined],
 ['explicit final wait is not extended','neuvillette attack; wait(120);',undefined]
]) test('custom editor: '+title, async()=>{
 const {rotation}=await runRotationReplay(raw(body),{executable:'test',modules:{sim:{availableRotations,simulateTeam:async()=>({supported:true})}}})
 assert.equal(rotation.settleFrames,expected)
 assert.equal(rotation.distance,original.distance)
})
test('real strict native replay: no ghost 180 frames after an explicit wait', {skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const executable=process.env.GTO_TEST_NATIVE
 const {rotation,custom:d,meta}=await runRotationReplay(raw('neuvillette attack; wait(120);'),{executable})
 const control=await simulateTeam({inventory,members,loadout,fixedProfile:{...rotation,settleFrames:undefined},profileId:rotation.id,rounds:2,iterations:96,freezable:meta.freezable,targetLevel:meta.targetLevel,targetResistance:meta.targetResistance,executable,seed:meta.seed,audit:true,requireNativeRoundProof:true,timeoutMs:25000})
 assert.equal(d.supported,true,d.reason);assert.equal(control.supported,true,control.reason)
 assert.equal(d.roundProof.qualifiedTrials,96);assert.equal(control.roundProof.qualifiedTrials,96)
 assert.equal(d.tailWaitPolicy,null)
 assert.equal(d.duration,control.duration);assert.equal(d.damage,control.damage);assert.equal(d.dps,control.dps)
 assert.deepEqual(d.sampleRoundSeconds,control.sampleRoundSeconds)
})
