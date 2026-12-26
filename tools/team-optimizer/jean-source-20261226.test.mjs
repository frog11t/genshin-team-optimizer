import {test} from 'node:test'
import assert from 'node:assert/strict'
import {jean20261226Rows} from '../../libs/gi/team-optimizer-core/sourced-jean-20261226.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
test('Jean source rows introduce exact owned rosters only, with explicit role and source behavior',()=>{
 assert.equal(jean20261226Rows.length,3)
 assert.equal(new Set(jean20261226Rows.map(r=>r.id)).size,3)
 for(const row of jean20261226Rows){
  assert.equal(sourceRows.filter(x=>x.id===row.id).length,1)
  assert.equal(row.members[0],'Jean');assert.equal(row.role,'driver')
  assert.equal(new Set(row.members).size,4)
  assert.equal(Object.keys(row.requiredBursts).length,4)
  const inv={characters:row.members.map(key=>({key,level:90,ascension:6,talent:{auto:9,skill:9,burst:9},constellation:0}))}
  const caps=getCarryCapability('Jean',inv)
  assert.equal(caps.automatic,true)
  const found=builtinRotations(inv,row.members).find(x=>x.id==='source-'+row.id)
  assert.ok(found);assert.equal(found.body,row.body);assert.equal(found.source,row.link)
  const eligible=findTeams({characters:inv.characters,carry:'Jean',locked:row.members.slice(1)}).teams
  assert.ok(eligible.some(t=>t.members.every(k=>row.members.includes(k))))
  assert.equal(builtinRotations({characters:inv.characters.slice(0,3)},row.members).length,0)
 }
 assert.equal(getCarryCapability('Jean',{characters:[{key:'Jean',constellation:0}]}).automatic,false)
})
