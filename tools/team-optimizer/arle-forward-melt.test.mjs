import test from 'node:test'
import assert from 'node:assert/strict'
import {arleForwardMeltRows as rows} from '../../libs/gi/team-optimizer-core/sourced-arle-forward-melt.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
const inv=(r,n)=>({characters:r.members.map(key=>({key,constellation:key==='Arlecchino'?n:0}))})
const same=(a,b)=>[...a].sort().join('|')===[...b].sort().join('|')
test('five distinct KQM routes are exposed for exactly their three locked rosters with the owned carry constellation',()=>{
 assert.equal(rows.length,5)
 for(const r of rows){
  assert.equal(sourceRows.filter(x=>x.id===r.id).length,1)
  assert.equal(sourceRows.filter(x=>x.carry===r.carry&&same(x.members,r.members)&&rotationBehaviorKey(x)===rotationBehaviorKey(r)).length,1)
  assert.equal(validateRotationBody(r.body,r.members),r.body)
  assert.ok(r.moves.every(([key,step])=>r.members.includes(key)&&step.length))
  for(const con of [0,1,2,3,6]){
   const inventory=inv(r,con),expected=con>=(r.requiresConstellations?.Arlecchino??0)
   const match=x=>x.id==='source-'+r.id
   assert.equal(builtinRotations(inventory,r.members).some(match),expected,r.id+' C'+con)
   assert.equal(availableRotations(inventory,null,r.members).some(match),expected,r.id+' C'+con)
   assert.equal(findTeams({carry:r.carry,inventory,locked:r.members.slice(1)}).teams.filter(x=>same(x.members,r.members)).length,1)
  }
 }
})
test('one published Citlali E per round; no invented Sac reset; every promised Q mandatory',()=>{
 for(const r of rows){
  assert.equal((r.body.match(/citlali skill;/g)??[]).length,1)
  assert.equal(r.requiredBursts.Citlali,1)
  assert.equal(r.requiredBursts.Bennett,1)
  assert.equal(r.requiredBursts.Layla??0,r.members.includes('Layla')?1:0)
  assert.doesNotMatch(r.body,/\.burst\.ready|restore|particle|energy\s*=/)
  assert.equal(r.settleFrames,0)
  if(r.members.includes('Sucrose')){assert.match(r.body,/sucrose skill,dash;/);assert.equal((r.body.match(/attack:3,dash/g)??[]).length,6)}
  else assert.equal(r.body.includes('charge[early_cancel=1],dash'),r.requiresConstellations?.Arlecchino===2)
 }
})
