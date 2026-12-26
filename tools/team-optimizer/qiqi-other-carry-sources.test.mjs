import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,sourcedRosters,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
test('Qiqi can select four existing sourced support teams with unchanged exact actions and requirements',()=>{
 const rows=sourceRows.filter(r=>r.id.startsWith('qiqi-selected-'))
 assert.equal(rows.length,4)
 for(const row of rows){
  const src=sourceRows.find(r=>r.id===row.id.replace(/^qiqi-selected-/,''))
  assert.ok(src&&src.carry!=='Qiqi')
  assert.equal(row.carry,'Qiqi')
  assert.equal(row.role,'driver')
  assert.equal(row.members[0],'Qiqi')
  assert.deepEqual([...row.members].sort(),[...src.members].sort())
  for(const k of ['body','moves','active','link','settleFrames','requiredBursts','requiresConstellations','maxRounds'])assert.deepEqual(row[k],src[k])
  const members=row.members.map(key=>({key,constellation:6}))
  assert.equal(builtinRotations({characters:members},row.members,{}).filter(x=>x.id==='source-'+row.id).length,1)
 }
 assert.equal(getCarryCapability('Qiqi').sourcedRosters,4)
 assert.equal(sourcedRosters('Qiqi',[{key:'Qiqi',constellation:0}]).length,0)
})

test('Valeriy selected-support clone preserves exact Mitya source, with no speculative new combo',()=>{
 const src=sourceRows.find(x=>x.id==='mitya-gamewith-yam-val-odette')
 const row=sourceRows.find(x=>x.id==='cycle5-valeriy-selected-mitya-yam-odette')
 assert.ok(src&&row)
 assert.equal(row.members[0],'Valeriy')
 assert.equal(row.role,'driver')
 assert.deepEqual([...row.members].sort(),[...src.members].sort())
 for(const k of ['body','moves','active','link','settleFrames','requiredBursts','requiresConstellations'])assert.deepEqual(row[k],src[k])
 assert.equal(getCarryCapability('Valeriy').sourcedRosters,1)
})
