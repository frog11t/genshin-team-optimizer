import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {mzQueenQiCmcRows,mzQueenQiCmcIds,checksMzQueenQiCmc,provesMzQueenQiCmc} from '../../libs/gi/team-optimizer-core/sourced-mizuki-queen-qiqi-cmc.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const ids=mzQueenQiCmcIds.map(x=>'source-'+x),members=['YumemizukiMizuki','Qiqi','Anastasya','TravelerCryo']
test('GameWith Qiqi support roster offers source variations with no invented C6 constraint',()=>{
 for(const qs of [0,6]){
  const inv={characters:members.map(key=>({key,constellation:key==='Qiqi'?qs:0}))}
  const rows=builtinRotations(inv,members).filter(x=>ids.includes(x.id))
  assert.deepEqual(rows.map(x=>x.id),ids)
  assert.equal(conditionalBuiltinRotations(inv,members).filter(x=>ids.includes(x.id)).length,0)
  assert.equal(findTeams({carry:members[0],inventory:inv,locked:members.slice(1)}).teams.filter(x=>members.every(k=>x.members.includes(k))).length,1)
  for(const p of rows){
   assert.equal(validateRotationBody(p.body,members),p.body)
   assert.deepEqual(p.requiredBursts,{Anastasya:1,TravelerCryo:1})
   assert.match(p.body,/travelercryo skill,attack,charge,burst;/)
   assert.match(p.body,/anastasya swap;$/)
   assert.ok(checksMzQueenQiCmc(p,p.body))
   assert.ok(!checksMzQueenQiCmc(p,p.body+'wait(60);'))
  }
 }
})
const e=n=>({min:n,max:n,mean:n})
const stats=()=>({character_actions:[{sources:{skill:e(4)}},{sources:{skill:e(4)}},{sources:{skill:e(4),burst:e(4)}},{sources:{skill:e(4),charge:e(4),burst:e(4)}}],source_damage_instances:[{sources:{}},{sources:{}},{sources:{'Palestar Edict: Triumph (Stellar Swirl)':e(4)}}]})
test('all four real returns must trigger Triumph, no presumed CMC javelin conversion',()=>{
 assert.ok(provesMzQueenQiCmc(stats(),members,4))
 const x=stats();x.source_damage_instances[2].sources['Palestar Edict: Triumph (Stellar Swirl)']=e(3)
 assert.equal(provesMzQueenQiCmc(x,members,4),false)
 const y=stats();y.character_actions[3].sources.burst=e(3)
 assert.equal(provesMzQueenQiCmc(y,members,4),false)
})
