import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

const ids=['HWWKRP6npbJp','jWbCfcR8M7QR','MKjGfKtNR8Hp','8hqTtTK6fgr9']
test('four audited Ayaka source profiles require every Ayaka Burst without reclassifying optional ally Bursts',()=>{
 for(const id of ids){
  const r=sourceRows.find(x=>x.id===id&&x.carry==='KamisatoAyaka')
  assert.ok(r)
  assert.match(r.body,/\bkamisatoayaka [^;]*\bburst\b/)
  assert.deepEqual(r.requiredBursts,{KamisatoAyaka:1})
  const inventory={characters:r.members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
  const profiles=availableRotations(inventory,null,r.members),p=profiles.find(p=>p.id==='source-'+id)
  assert.ok(p)
  assert.equal(p.body,r.body)
  assert.deepEqual(p.requiredBursts,{KamisatoAyaka:1})
  const ready=profiles.find(q=>q.id===p.id+'-support-q-ready')
  if(ready){
   assert.deepEqual(ready.requiredBursts,{KamisatoAyaka:1})
   assert.notEqual(ready.body,p.body)
  }
 }
})
