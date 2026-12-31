import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {mizukiCmcId,mizukiCmcRow,mizukiCmcBody,checksMizukiCmc,provesMizukiCmc} from '../../libs/gi/team-optimizer-core/sourced-mizuki-cmc-sucrose.mjs'
const m=mizukiCmcRow.members,id='source-'+mizukiCmcId,characters=m.map(k=>({key:k,constellation:({YumemizukiMizuki:2,Sucrose:6,TravelerCryo:6}[k]??0)}))
test('new Mobalytics late CMC rotation and original source both selectable; CMC Q mandatory only',()=>{
 assert.equal(findTeams({characters,carry:m[0],locked:m.slice(1)}).teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id)
 assert.equal(p.body,mizukiCmcBody);assert.deepEqual(p.requiredBursts,{TravelerCryo:1});assert.equal(p.settleFrames,180)
 assert.match(p.body,/^if i==0 \{ travelercryo skill; sucrose attack; \}/)
 assert.match(p.body,/sucrose attack; if .*yumemizukimizuki skill;.*sucrose attack; if .*travelercryo skill,attack,charge,burst;$/)
 assert.ok(checksMizukiCmc(p,p.body));assert.equal(checksMizukiCmc(p,p.body.replace('charge,burst','charge')),false)
 assert.ok(builtinRotations({characters},m).some(p=>p.id==='source-guide-cross-mizuki-odette-traveler-sucrose'))
})
test('hard proof rejects ordinary charge or Q and missing second Sucrose visit',()=>{
 const n=x=>({min:x,max:x})
 const x={source_damage_instances:[{},{},{},{sources:{'Charge 0 (Stellar Swirl)':n(4),'Charge 1 (Stellar Swirl)':n(4),'Frostbound Javelin (Stellar Swirl)':n(20)}}],character_actions:[{sources:{skill:n(4)}},{},{sources:{attack:n(9)}},{sources:{charge:n(4)}}]}
 assert.ok(provesMizukiCmc(x,m,4))
 const ordinary=structuredClone(x);ordinary.source_damage_instances[3].sources['Frostbound Javelin']=n(3);assert.equal(provesMizukiCmc(ordinary,m,4),false)
 for(const [i,k,v] of [[3,'Charge 0 (Stellar Swirl)',3],[3,'Charge 1 (Stellar Swirl)',3],[3,'Frostbound Javelin (Stellar Swirl)',11]]){
  const bad=structuredClone(x);bad.source_damage_instances[i].sources[k]=n(v);assert.equal(provesMizukiCmc(bad,m,4),false)
 }
 const late=structuredClone(x);late.character_actions[2].sources.attack=n(8);assert.equal(provesMizukiCmc(late,m,4),false)
})
