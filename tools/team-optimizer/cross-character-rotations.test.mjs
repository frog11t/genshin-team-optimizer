import {lowCoverageRows} from '../../libs/gi/team-optimizer-core/sourced-low-coverage-20261226.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {crossCharacterRows,neferValeriyRows,lanYanRows} from '../../libs/gi/team-optimizer-core/sourced-cross-character-20261226.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {ENGINE_ACTORS,supportedEngineRoster} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
import {builtinRotations,sourcedRosters,getCarryCapability} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
const rows=[...crossCharacterRows,...neferValeriyRows,...lanYanRows,...lowCoverageRows]
const rosterKey=m=>[...m].sort().join('|')
const behavior=r=>r.carry+'|'+rosterKey(r.members)+'|'+rotationBehaviorKey(r)
const fixture=r=>({characters:r.members.map(key=>({key,constellation:r.requiresConstellations?.[key]??0}))})
test('new guide rows have valid native actors, unique IDs and executable syntax',()=>{
 const unique=new Set()
 const original=sourceRows.filter(r=>!rows.includes(r))
 for(const r of rows){
  assert.equal(r.role,'main');assert.equal(r.members[0],r.carry);assert.equal(new Set(r.members).size,4)
  assert.ok(supportedEngineRoster(r.members),r.id)
  assert.ok(r.members.map(k=>ENGINE_ACTORS[k]).includes(r.active),r.id)
  assert.ok(r.moves.every(([k,a])=>r.members.includes(k)&&typeof a==='string'&&a.length>0),r.id)
  assert.equal(validateRotationBody(r.body,r.members),r.body.trim(),r.id)
  assert.ok(!unique.has(r.id)&&!sourceRows.filter(x=>x.id===r.id&&x!==r).length,r.id)
  unique.add(r.id)
  assert.ok(!original.some(x=>behavior(x)===behavior(r)),r.id)
 }
})
test('all source rows available through exact team search and normal rotation entry point',()=>{
 for(const r of rows){
  const inventory=fixture(r)
  assert.ok(getCarryCapability(r.carry,inventory).automatic,r.id)
  assert.ok(sourcedRosters(r.carry,inventory.characters).some(p=>rosterKey(p.members)===rosterKey(r.members)),r.id)
  const teams=findTeams({carry:r.carry,inventory,locked:r.members.slice(1)})
  assert.equal(teams.teams.filter(p=>rosterKey(p.members)===rosterKey(r.members)).length,1,r.id)
  assert.ok(builtinRotations(inventory,r.members).some(p=>p.id==='source-'+r.id),r.id)
  assert.ok(availableRotations(inventory,null,r.members).some(p=>p.id==='source-'+r.id),r.id)
  for(const [k,min] of Object.entries(r.requiresConstellations??{})){
   const under={characters:inventory.characters.map(c=>c.key===k?{...c,constellation:min-1}:c)}
   assert.ok(!builtinRotations(under,r.members).some(p=>p.id==='source-'+r.id),r.id)
  }
 }
})
test('Klee release parameter admits only skill 0/1 and never other character/action',()=>{
 const members=['Klee','Arlecchino','Durin','Bennett']
 for(const n of [0,1])assert.doesNotThrow(()=>validateRotationBody('klee skill[release='+n+'];',members))
 for(const body of ['klee skill[release=2];','arlecchino skill[release=0];','klee attack[release=0];','klee skill[release=0,release=1];'])assert.throws(()=>validateRotationBody(body,members))
})
test('experimental characters are not added as normal new carry rows',()=>{
 assert.ok(!rows.some(r=>['Anastasya','Mitya','Valeriy'].includes(r.carry)))
 assert.equal(neferValeriyRows.length,1)
 assert.deepEqual(neferValeriyRows[0].requiresConstellations,{Valeriy:2})
 assert.equal(neferValeriyRows[0].link,'https://mobalytics.gg/genshin-impact/characters/valeriy-build-guide')
})

test('LanYan new automatic path requires exactly eligible C6 roster',()=>{
 const r=lanYanRows[0], good=fixture(r)
 assert.ok(getCarryCapability('LanYan',good).automatic)
 const c0={characters:good.characters.map(c=>({...c,constellation:0}))}
 assert.equal(getCarryCapability('LanYan',c0).automatic,false)
 assert.ok(!findTeams({carry:'LanYan',inventory:c0}).teams.length)
 assert.ok(!findTeams({carry:'LanYan',inventory:{characters:good.characters.filter(c=>c.key!=='Faruzan')}}).teams.length)
})
