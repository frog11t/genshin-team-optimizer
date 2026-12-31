import test from 'node:test'
import assert from 'node:assert/strict'
import {mizukiVodyanitsaRows} from '../../libs/gi/team-optimizer-core/sourced-mizuki-vodyanitsa-20261226.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {builtinRotations,sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {ENGINE_CARRIES,supportedEngineRoster} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
const rosterKey=m=>[...m].sort().join('|')
test('Mizuki Vodyanitsa source profiles are valid, unique, and admitted in normal search',()=>{
 const ids=new Set(), bodies=new Set()
 const old=sourceRows.filter(x=>!mizukiVodyanitsaRows.includes(x))
 for(const r of mizukiVodyanitsaRows){
  assert.equal(r.carry,'YumemizukiMizuki');assert.equal(r.members[0],r.carry)
  assert.ok(supportedEngineRoster(r.members),r.id)
  assert.equal(validateRotationBody(r.body,r.members),r.body.trim(),r.id)
  const k=rosterKey(r.members)+'|'+r.body
  assert.ok(!ids.has(r.id)&&!bodies.has(k)&&!old.some(x=>x.id===r.id||x.carry===r.carry&&rosterKey(x.members)===rosterKey(r.members)&&x.body===r.body),r.id);ids.add(r.id);bodies.add(k)
  const inventory={characters:r.members.map(key=>({key,constellation:r.requiresConstellations?.[key]??0}))}
  assert.ok(sourcedRosters(r.carry,inventory.characters).some(x=>rosterKey(x.members)===rosterKey(r.members)),r.id)
  assert.ok(availableRotations(inventory,null,r.members).some(p=>p.id==='source-'+r.id),r.id)
  for(const [key,min] of Object.entries(r.requiresConstellations??{})){
   const under={characters:inventory.characters.map(c=>c.key===key?{...c,constellation:min-1}:c)}
   assert.ok(!builtinRotations(under,r.members).some(p=>p.id==='source-'+r.id),r.id)
  }
 }
})
test('locked Mizuki and Odette+Vodyanitsa find each verified fourth character, respect C6 Diona gate',()=>{
 const carry='YumemizukiMizuki',locked=['Odette','Vodyanitsa']
 for(const constellation of [0,6]){
  const characters=ENGINE_CARRIES.map(key=>({key,constellation}))
  const {teams}=findTeams({carry,characters,locked})
  const got=teams.map(t=>t.members.find(x=>x!==carry&&!locked.includes(x))).sort()
  const expected=['Anastasya','TravelerCryo','Qiqi','Escoffier','Layla','Rosaria','Citlali',...(constellation===6?['Diona']:[])].sort()
  assert.deepEqual(got,expected)
  const listed=teams.filter(t=>t.members.includes('Anastasya'));assert.equal(listed.length,1)
  assert.ok(builtinRotations({characters},listed[0].members).some(p=>p.id==='source-mizuki-vodyanitsa-anastasya-odette-7-3'))
  const withoutQueen=findTeams({carry,characters,locked,excluded:['Anastasya']}).teams
  assert.deepEqual(withoutQueen.map(t=>t.members.find(x=>x!==carry&&!locked.includes(x))).sort(),expected.filter(k=>k!=='Anastasya'))
  assert.equal(teams.length,new Set(teams.map(t=>rosterKey(t.members))).size)
 }
})
