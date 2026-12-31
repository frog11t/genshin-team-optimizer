import test from 'node:test';import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {stellarCrossRows,sandOffBody,sandOffGuardProof} from '../../libs/gi/team-optimizer-core/sourced-stellar-cross-7-3.mjs'
import {needsSandroneLoveEngine} from '../../libs/gi/team-optimizer-core/sourced-sandrone-love.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('Sandrone Mitya: genuine guard, three beams per charge at every cons and source-bound terminal hit',()=>{
 const r=stellarCrossRows[0],m=r.members,id='source-'+r.id, inv=(c,d)=>({characters:m.map(key=>({key,constellation:key==='Danica'?d:key==='Sandrone'?c:0}))})
 assert.equal(builtinRotations(inv(0,0),m).filter(p=>p.id===id).length,0);assert.deepEqual(conditionalBuiltinRotations(inv(0,1),m).find(p=>p.id===id).unmetConstellations,[{character:'Danica',current:1,required:2}])
 for(const [c,tail] of [[0,78],[3,78],[4,93],[6,93]]){const p=builtinRotations(inv(c,2),m).find(p=>p.id===id);assert.equal(p.settleFrames,tail);assert.equal(p.body,sandOffBody);assert.equal((p.body.match(/charge\[beams=3\]/g)??[]).length,3);assert.doesNotThrow(()=>validateRotationBody(p.body,m));assert.ok(needsSandroneLoveEngine(p));assert.ok(needsSandroneLoveEngine({id:'custom-local',baseId:id}));assert.deepEqual(p.requiredBursts,{Danica:1,Sandrone:1})}
 assert.equal(sandOffGuardProof({source_damage_instances:[{},{sources:{'Will to Protect (Stellar-Conduct)':{min:1,max:4,mean:3.99}}}]},m,4),false)
 assert.equal(sandOffGuardProof({source_damage_instances:[{},{sources:{'Will to Protect (Stellar-Conduct)':{min:4,max:4}}}]},m,4),true)
})
test('Long Cryo Traveler: five sourced N2C strings and actual independent 171f terminal window',()=>{
 const r=stellarCrossRows[1],p=builtinRotations({characters:r.members},r.members).find(p=>p.id==='source-'+r.id);assert.ok(p);assert.equal((p.body.match(/attack:2,charge/g)??[]).length,5);assert.equal(p.settleFrames,171);assert.deepEqual(p.requiredBursts,{TravelerCryo:1});assert.doesNotThrow(()=>validateRotationBody(p.body,r.members))
})
