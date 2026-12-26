import test from 'node:test'
import assert from 'node:assert/strict'
import {ventiQaRows} from '../../libs/gi/team-optimizer-core/sourced-venti-qa-20261226.mjs'
import {raidenQaRows} from '../../libs/gi/team-optimizer-core/sourced-raiden-qa-20261226.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {supportedEngineRoster} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
test('new evening sources remain selectable only under correct roster, constellation and cadence gates',()=>{
 for(const r of [...ventiQaRows,...raidenQaRows]){
  assert.ok(supportedEngineRoster(r.members),r.id)
  const characters=r.members.map(key=>({key,constellation:r.requiresConstellations?.[key]??0}))
  const profile=builtinRotations({characters},r.members).find(x=>x.id==='source-'+r.id)
  assert.ok(profile,r.id);assert.equal(profile.body,r.body);assert.deepEqual(profile.requiredBursts,r.requiredBursts);assert.equal(profile.settleFrames,r.settleFrames)
  assert.equal(sourceRows.filter(x=>x.id===r.id).length,1,r.id)
  assert.equal(sourceRows.filter(x=>x.carry===r.carry&&rotationBehaviorKey(x)===rotationBehaviorKey(r)).length,1,r.id)
  assert.ok(!builtinRotations({characters:characters.slice(1)},r.members).some(p=>p.id===profile.id))
  for(const [key,min] of Object.entries(r.requiresConstellations??{})){
   assert.ok(!builtinRotations({characters:characters.map(c=>c.key===key?{...c,constellation:min-1}:c)},r.members).some(p=>p.id===profile.id))
  }
 }
})
