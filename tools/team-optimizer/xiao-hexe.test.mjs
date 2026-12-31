import test from 'node:test'
import assert from 'node:assert/strict'
import {xiaoHexeRows as rows,xiaoMainsSource} from '../../libs/gi/team-optimizer-core/sourced-xiao-hexe.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const inv=(r,cons)=>({characters:r.members.map(key=>({key,constellation:key==='Faruzan'?cons:0}))})
test('three XiaoMains authored parties are selectable, without a fictitious Nicole Q or plunge collision',()=>{
 for(const r of rows){
  const i=inv(r,6),match=x=>x.id==='source-'+r.id
  assert.equal(sourceRows.filter(x=>x.id===r.id).length,1);assert.equal(r.link,xiaoMainsSource)
  assert.equal(validateRotationBody(r.body,r.members),r.body)
  assert.ok(builtinRotations(i,r.members).some(match));assert.ok(availableRotations(i,null,r.members).some(match))
  assert.ok(findTeams({carry:r.carry,inventory:i,locked:r.members.slice(1)}).teams.some(x=>x.members.every(k=>r.members.includes(k))))
  assert.equal((r.body.match(/high_plunge/g)??[]).length,12);assert.equal(r.settleFrames,0)
  assert.doesNotMatch(r.body,/collision=1|nicole burst/)
  assert.ok(r.body.startsWith('faruzan burst;'));assert.equal(r.requiredBursts.Xiao,1)
  assert.equal(r.requiredBursts.Faruzan,1);assert.equal(r.requiredBursts.Durin??0,r.members.includes('Durin')?1:0)
  assert.equal(r.requiredBursts.Xianyun??0,r.members.includes('Xianyun')?1:0)
 }
})
test('owned C0–5 Faruzan stays conditional; no free C6 or missing-member projection',()=>{
 for(const r of rows){
  for(const n of [0,5]){
   const i=inv(r,n),match=x=>x.id==='source-'+r.id
   assert.equal(builtinRotations(i,r.members).some(match),false)
   assert.ok(conditionalBuiltinRotations(i,r.members).some(x=>match(x)&&x.conditional&&!x.intendedSourceValid))
   assert.equal(i.characters.find(c=>c.key==='Faruzan').constellation,n)
   assert.equal(conditionalBuiltinRotations({characters:i.characters.filter(c=>c.key!=='Faruzan')},r.members).some(match),false)
  }
 }
})
