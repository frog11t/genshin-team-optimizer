import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {sandQiqiSwirlRows,sandQiqiSwirlIds,checksSandQiqiSwirl,provesSandQiqiSwirl} from '../../libs/gi/team-optimizer-core/sourced-sandrone-qiqi-swirl.mjs'
import {energyDraftSource} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const ids=sandQiqiSwirlIds.map(x=>'source-'+x), members=['Sandrone','Odette','Sucrose','Qiqi']
const inv=(s,c6=0)=>({characters:members.map(key=>({key,constellation:key==='Sucrose'?s:key==='Qiqi'?c6:0}))})
test('split SSW roster preserves actual constellations: C0 Sucrose must pay Q, not an assumed C1',()=>{
 for(const qs of [0,6]){
  for(const sc of [0,1,6]){
   const inventory=inv(sc,qs),rows=builtinRotations(inventory,members).filter(x=>ids.includes(x.id))
   assert.deepEqual(rows.map(x=>x.id),ids)
   assert.equal(conditionalBuiltinRotations(inventory,members).filter(x=>ids.includes(x.id)).length,0)
   assert.equal(findTeams({carry:'Sandrone',inventory,locked:members.slice(1)}).teams.filter(x=>members.every(k=>x.members.includes(k))).length,1)
   for(const r of rows){
    assert.equal(validateRotationBody(r.body,members),r.body.trim())
    assert.ok(availableRotations(inventory,null,members).some(x=>x.id===r.id))
    assert.ok(checksSandQiqiSwirl(r,r.body))
    assert.ok(!checksSandQiqiSwirl(r,r.body+' wait(30);'))
    assert.equal(r.requiredBursts.Sandrone,1)
    assert.equal(r.requiredBursts.Sucrose,sc===0?1:undefined)
    assert.ok(!r.body.includes('qiqi burst'))
   }
  }
 }
 assert.equal(energyDraftSource(members),ids[1])
})
test('all six beams and Q convert to Stellar-Swirl in every trial',()=>{
 const good={source_damage_instances:[{sources:{'Condensed Beam (Stellar-Swirl)':{min:24,max:24},'Convective Inhibition Ray (Stellar-Swirl)':{min:4,max:4}}}]}
 assert.ok(provesSandQiqiSwirl(good,members,4))
 good.source_damage_instances[0].sources['Condensed Beam (Stellar-Swirl)'].min=23
 assert.equal(provesSandQiqiSwirl(good,members,4),false)
 assert.equal(provesSandQiqiSwirl({},members,4),false)
})
