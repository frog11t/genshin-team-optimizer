import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {sandLongId,sandLongBody,isSandLong,provesSandLong,sandOffGuardProof,sandOffBody,sandOffMitya} from '../../libs/gi/team-optimizer-core/sourced-stellar-cross-7-3.mjs'
import {needsSandroneLoveEngine} from '../../libs/gi/team-optimizer-core/sourced-sandrone-love.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const m=['Sandrone','Danica','Odette','Mitya'],id='source-'+sandLongId,old='source-'+sandOffMitya
const inv=(s,d)=>({characters:m.map(k=>({key:k,constellation:k==='Sandrone'?s:k==='Danica'?d:0}))})
test('C1+ beam variant does not replace C0 or silently borrow ally C2',()=>{
 assert.ok(!builtinRotations(inv(0,2),m).some(p=>p.id===id))
 assert.ok(!conditionalBuiltinRotations(inv(0,0),m).some(p=>p.id===id))
 assert.deepEqual(conditionalBuiltinRotations(inv(1,1),m).find(p=>p.id===id)?.unmetConstellations,[{character:'Danica',current:1,required:2}])
 for(let c=1;c<=6;c++){
  const rows=builtinRotations(inv(c,2),m),p=rows.find(x=>x.id===id)
  assert.equal(rows.find(x=>x.id===old).body,sandOffBody)
  assert.equal(p.body,sandLongBody)
  assert.deepEqual(p.requiredBursts,{Danica:1,Sandrone:1})
  assert.equal(p.settleFrames,c>=4?93:78)
  assert.ok(needsSandroneLoveEngine(p))
  assert.ok(isSandLong(p,p.body)&&isSandLong({baseId:id},p.body))
  assert.equal(isSandLong({baseId:id},sandOffBody),false)
  assert.doesNotThrow(()=>validateRotationBody(p.body,m))
 }
})
test('all trials must see two full six-beam holds and the paid burst ray each round',()=>{
 const src=(b,q)=>({source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':{min:b,max:48},'Convective Inhibition Ray (Stellar-Conduct)':{min:q,max:4}}},{sources:{'Will to Protect (Stellar-Conduct)':{min:4,max:4}}}]})
 assert.ok(provesSandLong(src(48,4),m,4)&&sandOffGuardProof(src(48,4),m,4))
 for(const [b,q] of [[47,4],[48,3],[49,4]])assert.equal(provesSandLong(src(b,q),m,4),false)
})
