import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

test('exact Mona Freeze source retains mandatory Mona Q on original and ally-ready fallback',()=>{
 const r=sourceRows.find(x=>x.id==='cRngQMNMtBK8'&&x.carry==='Mona')
 assert.ok(r)
 assert.match(r.body,/\bmona [^;]*\bburst\b/)
 assert.deepEqual(r.requiredBursts,{Mona:1})
 for(const constellation of [0,6]){
  const inventory={characters:r.members.map(key=>({key,level:90,ascension:6,constellation:key==='Mona'?constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
  const profiles=availableRotations(inventory,null,r.members)
  const p=profiles.find(p=>p.id==='source-'+r.id)
  assert.ok(p);assert.equal(p.body,r.body);assert.deepEqual(p.requiredBursts,{Mona:1})
  const ready=profiles.find(p=>p.id==='source-'+r.id+'-support-q-ready')
  assert.ok(ready);assert.deepEqual(ready.requiredBursts,{Mona:1})
 }
})
