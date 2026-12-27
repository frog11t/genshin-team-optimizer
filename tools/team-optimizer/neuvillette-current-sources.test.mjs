import test from 'node:test'
import assert from 'node:assert/strict'
import {neuvilletteCurrentRows} from '../../libs/gi/team-optimizer-core/sourced-neuvillette-current-20261227.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
test('three exact KQM Neuvillette rosters are catalogued without inventing alternatives',()=>{
 assert.equal(neuvilletteCurrentRows.length,3)
 for(const row of neuvilletteCurrentRows){
  const inventory={characters:row.members.map(key=>({key,constellation:0}))}
  const p=builtinRotations(inventory,row.members).find(p=>p.id==='source-'+row.id)
  assert(p);assert.deepEqual(p.members,row.members);assert.equal(p.source,'https://keqingmains.com/q/neuvillette-quickguide/')
  assert.equal(p.body,row.body);assert.equal(p.settleFrames,173);assert.equal(p.requiredBursts.Neuvillette,1)
  assert(!builtinRotations({characters:inventory.characters.slice(0,3)},row.members).some(p=>p.id==='source-'+row.id))
 }
})
test('Lauma exact source only waits on actual Dew; it has no generated energy/resources',()=>{
 const row=neuvilletteCurrentRows.find(r=>r.members.includes('Lauma'));
 assert.equal((row.body.match(/for let dw=0; dw<30; dw=dw\+1 \{ if \.dew>0 \{ break; \} wait\(1\); \}/g)??[]).length,2)
 assert.equal((row.body.match(/lauma skill\[hold=1\]/g)??[]).length,2)
 assert.equal(row.requiredBursts.Lauma,1);assert.equal(row.requiredBursts.Ineffa,1)
 assert(!/set.*dew|energy=|particles=/i.test(row.body))
})
