import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeSimulationDetail} from '../../libs/gi/team-optimizer-core/detail-normalizer.mjs'
import {dashboardHarness} from './dashboard-harness.fixture.mjs'

// Native-shaped input, preserving only fields required for the warning
// contract. Actual paired-engine 96-iteration fixtures are checked separately.
function detail(warnings){
 return normalizeSimulationDetail({character_details:[{name:'chasca'}],statistics:{
  iterations:96,dps:{mean:301},duration:{mean:20},warnings
 }},null,{members:['Chasca']})
}
test('native ensemble warning flags are visible even in the collapsed statistics panel',()=>{
 const normalized=detail({insufficient_energy:true,skill_cd:true,target_overlap:true,swap_cd:false})
 assert.deepEqual(normalized.ensemble.warnings,['target_overlap','insufficient_energy','skill_cd'])
 const h=dashboardHarness(normalized),tags=h.rendered.findByClass('dd-warning-tag')
 assert.equal(h.rendered.open,undefined);assert.equal(tags.length,3)
 assert.deepEqual(tags.map(t=>t.textContent),['Перекрытие целей','Нехватка энергии','Откат навыка'])
 assert.match(tags[0].title,/хотя бы в одном прогоне/)
 assert.match(tags[1].title,/не обязательно означает пропуск ульты/)
 h.open();assert.equal(h.rendered.findByClass('dd-warning-tag').length,3)
})
test('absent, false and unknown warning flags do not invent any alert',()=>{
 for(const warnings of [undefined,{}, {insufficient_energy:false,unknown:true}]){
  const normalized=detail(warnings)
  const h=dashboardHarness(normalized);assert.equal(h.rendered.findByClass('dd-warning-strip').length,0)
 }
})
