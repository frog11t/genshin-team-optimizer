import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,sourcedRosters,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
test('Qiqi retains four existing sourced support teams and the newly proven Mizuki roster',()=>{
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
 assert.equal(getCarryCapability('Qiqi').sourcedRosters,5)
 const newcomer=sourceRows.filter(r=>r.carry==='Qiqi'&&r.members.includes('YumemizukiMizuki')&&r.members.includes('YaeMiko')&&r.members.includes('Odette'));assert.equal(newcomer.length,3);for(const r of newcomer)assert.ok(r.sourceOriginId)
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
 const inventory=row.members.map(key=>({key,constellation:0}))
 const exact=sourcedRosters('Valeriy',inventory)
 assert.equal(exact.length,1)
 assert.deepEqual([...exact[0].members].sort(),[...row.members].sort())
 assert.equal(builtinRotations({characters:inventory},row.members).filter(p=>p.id==='source-'+row.id).length,1)
 assert.equal(getCarryCapability('Valeriy',{characters:inventory}).availableSourcedRosters,1)
})
