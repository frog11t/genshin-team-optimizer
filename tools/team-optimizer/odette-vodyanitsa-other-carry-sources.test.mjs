import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,sourcedRosters,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
for(const selected of ['Odette','Vodyanitsa'])test(selected+' can select two existing sourced support teams without altering actions',()=>{
 const prefix=selected.toLowerCase()+'-selected-'
 const rows=sourceRows.filter(r=>r.id.startsWith(prefix))
 assert.equal(rows.length,2)
 for(const row of rows){
  const src=sourceRows.find(r=>r.id===row.id.slice(prefix.length))
  assert.ok(src&&src.carry!==selected)
  assert.equal(row.carry,selected); assert.equal(row.role,'driver'); assert.equal(row.members[0],selected)
  assert.deepEqual([...row.members].sort(),[...src.members].sort())
  for(const k of ['body','moves','active','link','settleFrames','requiredBursts','requiresConstellations','maxRounds','distance','author'])assert.deepEqual(row[k],src[k])
  const members=row.members.map(key=>({key,constellation:6}))
  assert.equal(builtinRotations({characters:members},row.members,{}).filter(x=>x.id==='source-'+row.id).length,1)
 }
 // Count each original physical roster exactly once. Newly published
 // teams for the selected support must not invalidate its historical counts.
 const physical=m=>[...m].sort().join('|'),expected=new Set(rows.map(r=>physical(r.members)))
 const registered=sourcedRosters(selected).map(r=>physical(r.members))
 assert.deepEqual(registered.filter(key=>expected.has(key)).sort(),[...expected].sort())
 assert.equal(getCarryCapability(selected).sourcedRosters,new Set(registered).size)
 assert.equal(sourcedRosters(selected,[{key:selected,constellation:0}]).length,0)
})
