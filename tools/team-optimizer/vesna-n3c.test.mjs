import test from 'node:test';import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {vesnaN3cRow as r,checksVesnaN3c,hasVesnaN3c,provesVesnaN3c} from '../../libs/gi/team-optimizer-core/sourced-vesna-n3c.mjs'
test('distinct N3C/no Vodyanitsa Q and its source-specific C6 branch stay selectable next to the old Love route',()=>{
 for(const c of [0,1,5,6]){
  const rows=builtinRotations({characters:r.members.map(key=>({key,constellation:key==='Vesna'?c:0}))},r.members)
  assert.equal(rows.filter(x=>x.id==='source-'+r.id).length,1)
  const p=rows.find(x=>x.id==='source-'+r.id),old=rows.find(x=>x.id==='source-vesna-anastasya-odette-vodyanitsa-love-7-3')
  assert.deepEqual(p.requiredBursts,{Anastasya:1});assert.ok(old.requiredBursts.Vodyanitsa);assert.notEqual(p.body,old.body);assert.equal(p.settleFrames,180);assert.equal(validateRotationBody(p.body,r.members),p.body)
  assert.ok(hasVesnaN3c({baseId:p.id}));assert.ok(checksVesnaN3c(p,p.body));assert.equal(checksVesnaN3c(p,old.body),false)
 }
})
test('96-trial minima and maxima must match each known C-specific strike and automatic Triumph',()=>{
 const x=n=>({min:n,max:n});const stats=(f,t,q)=>({source_damage_instances:[{sources:{'The Art of Victory':x(4),'Windborne Sword Lv1':x(4),'Windborne Sword Lv2':x(4),'Windborne Sword Lv3 Final Hit (Stellar Swirl)':x(f),'Transpose Spirit Blade (C6) (Stellar Swirl)':x(t)}},{sources:{'Palestar Edict: Triumph (Stellar Swirl)':x(q)}}]})
 assert.ok(provesVesnaN3c(stats(12,0,3),r.members,4,0));assert.ok(provesVesnaN3c(stats(16,0,3),r.members,4,1));assert.ok(provesVesnaN3c(stats(16,16,3),r.members,4,6))
 for(const a of [[16,15,3],[15,16,3],[16,16,2]])assert.equal(provesVesnaN3c(stats(...a),r.members,4,6),false)
})
