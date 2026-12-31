import test from 'node:test'
import assert from 'node:assert/strict'
import {qaLate20261226Rows as rows} from '../../libs/gi/team-optimizer-core/sourced-qa-late-20261226.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
import {builtinRotations,sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations,buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {ENGINE_ACTORS,ENGINE_CHARACTER_WEAPONS,supportedEngineRoster} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'

const starters={sword:'DullBlade',bow:'HuntersBow',polearm:'BeginnersProtector',claymore:'WasterGreatsword',catalyst:'ApprenticesNotes'}
function fixture(row){
 const characters=row.members.map(key=>({key,id:key,level:90,ascension:6,talent:{auto:10,skill:10,burst:10},constellation:row.requiresConstellations?.[key]??0}))
 const weapons=row.members.map((key,i)=>({id:'fixture_weapon_'+i,key:starters[ENGINE_CHARACTER_WEAPONS[key]],level:20,ascension:0,refinement:1,location:key}))
 const assignments=Object.fromEntries(row.members.map((key,i)=>[key,{weaponId:weapons[i].id,artifactIds:[null,null,null,null,null]}]))
 return {inventory:{characters,weapons,artifacts:[]},loadout:{assignments}}
}
const rosterKey=m=>[...m].sort().join('|')
test('Dec 26 late QA rows preserve source, actor, behavior, roster and burst-gate identity',()=>{
 assert.equal(rows.length,29)
 for(const row of rows){
  assert.ok(supportedEngineRoster(row.members),row.id)
  assert.equal(row.carry,row.members[0])
  assert.ok(row.members.map(k=>ENGINE_ACTORS[k]).includes(row.active),row.id)
  assert.ok(row.moves.every(([k,a])=>row.members.includes(k)&&typeof a==='string'&&a.length>0),row.id)
  assert.equal(sourceRows.filter(r=>r.id===row.id).length,1,row.id)
  assert.equal(sourceRows.filter(r=>r.carry===row.carry&&rosterKey(r.members)===rosterKey(row.members)&&rotationBehaviorKey(r)===rotationBehaviorKey(row)).length,1,row.id)
  const {inventory,loadout}=fixture(row)
  assert.ok(sourcedRosters(row.carry,inventory.characters).some(r=>rosterKey(r.members)===rosterKey(row.members)),row.id)
  const p=builtinRotations(inventory,row.members).find(r=>r.id==='source-'+row.id)
  assert.ok(p,row.id)
  assert.equal(p.body,row.body);assert.equal(p.source,row.link);assert.deepEqual(p.requiredBursts,row.requiredBursts)
  assert.equal(p.settleFrames,row.settleFrames)
  assert.ok(availableRotations(inventory,loadout.assignments,row.members).some(r=>r.id===p.id),row.id)
  assert.ok(!builtinRotations({characters:inventory.characters.slice(0,3)},row.members).some(r=>r.id===p.id),row.id)
  for(const rounds of [2,4,6]){
   const cfg=buildSimConfig({inventory,loadout,members:row.members,fixedProfile:p,rounds,iterations:1})
   assert.ok(cfg.supported,row.id+': '+cfg.reason)
   const expectedBursts={...p.requiredBursts}
   if(['qa26-varka-odette-cryo-venti','qa26-varka-odette-prune-cryo'].includes(row.id))expectedBursts.TravelerCryo=(rounds-1)/rounds
   assert.deepEqual(cfg.requiredBursts,expectedBursts)
   assert.equal(cfg.engineNames.length,4)
   assert.match(cfg.config,/go-team-round-end:/)
  }
 }
})
test('Linnea late rows never use known unsupported nuke or burst; driver rows remain separate',()=>{
 const rowsLinnea=rows.filter(r=>r.carry==='Linnea')
 assert.equal(rowsLinnea.length,6)
 for(const row of rowsLinnea){
  assert.doesNotMatch(row.body,/\blinnea\s+burst\b|\blinnea\s+skill\s*[:,]/)
  assert.equal(row.requiredBursts.Linnea??0,0)
  assert.equal((row.body.match(/\blinnea\s+skill\s*;/g)||[]).length,1,row.id)
 }
 assert.equal(rows.filter(r=>r.role==='driver').length,3)
})
