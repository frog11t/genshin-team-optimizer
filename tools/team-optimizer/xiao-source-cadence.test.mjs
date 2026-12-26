import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

const cases=[['nz6qkNj8rHT7',['Xiao','Durin','Nicole','Xianyun']],['gFJFmh7NHhB6',['Xiao','Faruzan','YunJin','Escoffier']]]
test('both exact Xiao sources require Xiao Burst each cycle; optional ally Q semantics remain unchanged',()=>{
 for(const [id,members] of cases){
  const r=sourceRows.find(p=>p.id===id)
  assert.ok(r)
  assert.deepEqual(r.members,members)
  assert.deepEqual(r.requiredBursts,{Xiao:1})
  const inv={characters:members.map((key,i)=>({key,level:90,ascension:6,constellation:i===1?6:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
  const profiles=availableRotations(inv,null,members)
  const base=profiles.find(p=>p.id==='source-'+id)
  assert.ok(base)
  assert.equal(base.body,r.body)
  assert.deepEqual(base.requiredBursts,{Xiao:1})
  const ready=profiles.find(p=>p.id==='source-'+id+'-support-q-ready')
  if(ready)assert.deepEqual(ready.requiredBursts,{Xiao:1})
  assert.ok(!base.requiredBursts.Escoffier)
  assert.ok(!base.requiredBursts.Nicole)
 }
})
