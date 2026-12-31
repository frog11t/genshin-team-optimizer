import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {sandEscoNicoleRows,sandEscoNicoleIds,checksSandEscoNicole,provesSandEscoNicole,provesSandEscoNicoleOpening} from '../../libs/gi/team-optimizer-core/sourced-sandrone-esco-nicole.mjs'
import {energyDraftSource} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const ids=sandEscoNicoleIds.map(x=>'source-'+x), members=['Sandrone','YaeMiko','Escoffier','Nicole']
const inv=s=>({characters:members.map(key=>({key,constellation:key==='Sandrone'?s:0}))})
test('Escoffier KQM Nicole-first roster offers all four source variants at actual C0 and C1+',()=>{
 for(const s of [0,1,6]){
  const inventory=inv(s),rows=builtinRotations(inventory,members).filter(x=>ids.includes(x.id))
  assert.deepEqual(rows.map(x=>x.id),ids)
  assert.equal(findTeams({carry:'Sandrone',inventory,locked:members.slice(1)}).teams.filter(x=>members.every(k=>x.members.includes(k))).length,1)
  for(const r of rows){
   assert.equal(validateRotationBody(r.body,members),r.body.trim())
   assert.ok(availableRotations(inventory,null,members).some(x=>x.id===r.id))
   assert.ok(checksSandEscoNicole(r,r.body))
   assert.ok(!checksSandEscoNicole(r,r.body+' wait(30);'))
   assert.deepEqual(r.requiredBursts,{})
   assert.match(r.body,/^nicole skill; yaemiko skill:3; /)
   assert.match(r.body,/if \.sandrone\.cons==0/)
   assert.ok(!r.body.includes('nicole burst'))
  }
 }
 assert.equal(energyDraftSource(members),ids[0])
})
const exact=n=>({min:n,max:n,mean:n})
const stat=(n,ordinary,q)=>({source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':exact(n-ordinary),'Condensed Beam':exact(ordinary),'Convective Inhibition Ray (Stellar-Conduct)':exact(q)}}],character_actions:[{sources:{charge:exact(n===36?12:8),burst:exact(q)}}]})
test('all beams and paid Q are required; only one ordinary initial Cryo beam is allowed',()=>{
 for(const n of [36,48])for(const ordinary of [0,1])for(const q of [0,2,4])assert.ok(provesSandEscoNicole(stat(n,ordinary,q),members,4))
 assert.equal(provesSandEscoNicole(stat(36,2,2),members,4),false)
 const missing=stat(36,1,2);missing.source_damage_instances[0].sources['Condensed Beam (Stellar-Conduct)']=exact(34)
 assert.equal(provesSandEscoNicole(missing,members,4),false)
 const missedBurst=stat(48,0,4);missedBurst.source_damage_instances[0].sources['Convective Inhibition Ray (Stellar-Conduct)']=exact(3)
 assert.equal(provesSandEscoNicole(missedBurst,members,4),false)
 const event=(normal=false)=>({event:'damage',char_index:0,msg:normal?'Condensed Beam':'Condensed Beam (Stellar-Conduct)'})
 const logs=Array.from({length:36},(_,i)=>event(i===0))
 assert.ok(provesSandEscoNicoleOpening(logs,members,4))
 logs[0]=event();logs[1]=event(true)
 assert.equal(provesSandEscoNicoleOpening(logs,members,4),false)
 logs[1]=event();assert.ok(provesSandEscoNicoleOpening(logs,members,4))
 logs.pop();assert.equal(provesSandEscoNicoleOpening(logs,members,4),false)
})
