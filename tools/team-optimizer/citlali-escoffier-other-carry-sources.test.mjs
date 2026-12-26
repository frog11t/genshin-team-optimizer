import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,sourcedRosters,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
test('Citlali and Escoffier expose existing exact-source teams with no changes to their rotations',()=>{
 for(const support of ['Citlali','Escoffier']){
  const prefix=support.toLowerCase()+'-selected-'
  const rows=sourceRows.filter(r=>r.id.startsWith(prefix))
  assert.equal(rows.length,2)
  for(const row of rows){
   const src=sourceRows.find(r=>r.id===row.id.slice(prefix.length))
   assert.ok(src&&src.carry!==support)
   assert.equal(row.carry,support)
   assert.equal(row.role,'driver')
   assert.equal(row.members[0],support)
   assert.deepEqual(row,{...src,id:row.id,carry:support,role:'driver',members:[support,...src.members.filter(k=>k!==support)]})
   const members=row.members.map(key=>({key,constellation:6}))
   assert.equal(builtinRotations({characters:members},row.members,{}).filter(x=>x.id==='source-'+row.id).length,1)
  }
  assert.equal(getCarryCapability(support).sourcedRosters,2)
  assert.equal(sourcedRosters(support,[{key:support,constellation:0}]).length,0)
 }
})
