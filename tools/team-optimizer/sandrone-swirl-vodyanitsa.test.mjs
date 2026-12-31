import test from 'node:test';import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {sandVodyRow as r,checksSandVody,provesSandVody,needsSandVody} from '../../libs/gi/team-optimizer-core/sourced-sandrone-vodyanitsa.mjs'
import {energyDraftSource} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('Sandrone 3CA Stellar Swirl: Sucrose C0 Q branch is mandatory and the added C1 charge is never granted to C0',()=>{
 for (const c of [0,1,6]){
  const p=builtinRotations({characters:r.members.map(key=>({key,constellation:key==='Sucrose'?c:0}))},r.members).find(p=>p.id==='source-'+r.id)
  assert.ok(p);assert.deepEqual(p.requiredBursts,c===0?{Sandrone:1,Sucrose:1}:{Sandrone:1});assert.equal(p.settleFrames,49);assert.doesNotThrow(()=>validateRotationBody(p.body,r.members));assert.equal((p.body.match(/charge\[beams=3\]/g)??[]).length,3);assert.ok(needsSandVody({baseId:p.id}));assert.ok(checksSandVody(p,p.body));assert.ok(!checksSandVody(p,'sand rone skill;'))
 }
 assert.equal(energyDraftSource(r.members),'source-'+r.id)
})
test('Sandrone native: only actual enhanced ordinary beams, and all Q rays, count toward this source',()=>{
 const make=(a,b,n)=>({source_damage_instances:[{sources:{'Condensed Beam (Stellar-Swirl)':{min:a,max:b},'Condensed Cluster Beam (Stellar-Swirl)':{min:72,max:72},'Convective Inhibition Ray (Stellar-Swirl)':{min:n,max:4}}}]})
 assert.ok(provesSandVody(make(36,36,4),r.members,4));assert.equal(provesSandVody(make(35,36,4),r.members,4),false);assert.equal(provesSandVody(make(36,36,3),r.members,4),false)
})
