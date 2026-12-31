import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {sandNicoleIds,sandNicoleRows,checksSandNicole,provesSandNicole} from '../../libs/gi/team-optimizer-core/sourced-sandrone-nicole-qq.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const ids=sandNicoleIds.map(x=>'source-'+x), members=['Sandrone','YaeMiko','Qiqi','Nicole']
const inv=(c6,sand=0)=>({characters:members.map(key=>({key,constellation:key==='Qiqi'?c6:key==='Sandrone'?sand:0}))})
test('two independent support orders and C6 Q profiles remain source-gated and no new roster duplicates',()=>{
 for(let q=0;q<=6;q++){
  const inventory=inv(q)
  const rows=builtinRotations(inventory,members).filter(x=>ids.includes(x.id))
  assert.deepEqual(rows.map(x=>x.id),q===6?ids:ids.slice(0,1))
  for(const p of rows){
   assert.equal(validateRotationBody(p.body,members),p.body.trim())
   assert.ok(availableRotations(inventory,null,members).some(x=>x.id===p.id))
   assert.ok(checksSandNicole(p,p.body))
   assert.ok(!checksSandNicole(p,p.body+' wait(30);'))
  }
  const teams=findTeams({carry:'Sandrone',inventory,locked:members.slice(1)})
  assert.equal(teams.teams.filter(x=>members.every(k=>x.members.includes(k))).length,1)
  if(q<6){
   const conditional=conditionalBuiltinRotations(inventory,members).filter(x=>ids.slice(1).includes(x.id))
   assert.equal(conditional.length,3)
   for(const p of conditional)assert.deepEqual(p.unmetConstellations,[{character:'Qiqi',current:q,required:6}])
  }
 }
 assert.equal(builtinRotations(inv(6,4),members).find(x=>x.id===ids[0]).settleFrames,93)
 assert.deepEqual(sandNicoleRows[3].requiredBursts,{Qiqi:1,Sandrone:1})
})
const c=(min,max,mean=(min+max)/2)=>({min,max,mean})
function stats(q=2){
 return {source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':c(36,36),'Convective Inhibition Ray (Stellar-Conduct)':c(q,q)}}],character_actions:[{sources:{charge:c(12,12),burst:c(q,q)}}]}
}
test('strict native guard checks nine converted beams and rays for every actually paid Q',()=>{
 assert.ok(provesSandNicole(stats(2),members,4))
 assert.ok(provesSandNicole(stats(4),members,4))
 assert.ok(provesSandNicole(stats(0),members,4))
 const x=stats(2);x.source_damage_instances[0].sources['Condensed Beam (Stellar-Conduct)']=c(35,36)
 assert.equal(provesSandNicole(x,members,4),false)
 const y=stats(2);y.source_damage_instances[0].sources['Convective Inhibition Ray (Stellar-Conduct)']=c(1,2)
 assert.equal(provesSandNicole(y,members,4),false)
 const z=stats(3);z.character_actions[0].sources.burst=c(2,4,3.1);z.source_damage_instances[0].sources['Convective Inhibition Ray (Stellar-Conduct)']=c(2,4,2.9)
 assert.equal(provesSandNicole(z,members,4),false)
 assert.equal(provesSandNicole({},members,4),false)
})
