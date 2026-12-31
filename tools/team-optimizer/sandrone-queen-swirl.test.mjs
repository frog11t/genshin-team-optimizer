import test from 'node:test';import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {sandQueenRow as r,hasSandQueen,checkSandQueen,provesSandQueen} from '../../libs/gi/team-optimizer-core/sourced-sandrone-queen-swirl.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {energyDraftSource} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
test('Sandrone + Anastasya Love short source: 2 CA; own Sucrose C0 requires Q, C1+ can use either opener',()=>{
 for(const c of [0,1,6]){
  const [p,...others]=builtinRotations({characters:r.members.map(key=>({key,constellation:key==='Sucrose'?c:0}))},r.members).filter(p=>p.id==='source-'+r.id)
  assert.ok(p);assert.deepEqual(others,[]);assert.deepEqual(p.requiredBursts,{Sandrone:1,Anastasya:1,...(c===0?{Sucrose:1}:{})});assert.equal((p.body.match(/charge\[beams=3\]/g)??[]).length,2);assert.equal(validateRotationBody(p.body,r.members),p.body);assert.equal(p.settleFrames,49)
  assert.ok(hasSandQueen({baseId:p.id}));assert.ok(checkSandQueen(p,p.body));assert.ok(!checkSandQueen(p,'odette skill;'));assert.equal(energyDraftSource(r.members),p.id)
 }
})
test('All normal beams, Q and auto-Triumphs must land, even with separate C6 special hits',()=>{
 const stats=(b,q,t)=>({source_damage_instances:[{sources:{'Condensed Beam (Stellar-Swirl)':{min:b,max:24},'Convective Inhibition Ray (Stellar-Swirl)':{min:q,max:4},'Condensed Cluster Beam (Stellar-Swirl)':{min:32,max:32}}},{},{},{sources:{'Palestar Edict: Triumph (Stellar Swirl)':{min:t,max:3},'Palestar Edict: Triumph (C6) (Stellar Swirl)':{min:10,max:10}}}]})
 assert.ok(provesSandQueen(stats(24,4,3),r.members,4));for(const a of [[23,4,3],[24,3,3],[24,4,2]])assert.ok(!provesSandQueen(stats(...a),r.members,4))
})
