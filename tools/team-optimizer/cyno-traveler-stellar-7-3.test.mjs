import test from 'node:test';import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {cynoTravelerRow as r,checksCynoTraveler,provesCynoJudication,isCynoTraveler} from '../../libs/gi/team-optimizer-core/sourced-cyno-traveler-stellar.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('Dual onfield Cyno vs Cryo Traveler: 3-window source C0 and C1+ verified separately',()=>{
 const p=builtinRotations({characters:r.members},r.members).find(p=>p.id==='source-'+r.id);assert.ok(p);assert.deepEqual(p.requiredBursts,{Cyno:1,TravelerCryo:1});assert.doesNotThrow(()=>validateRotationBody(p.body,r.members));assert.match(p.body,/if \.cyno\.cons>=1 \{ cyno attack:4,skill; \} else \{ cyno attack:2,skill; \}/);assert.equal((p.body.match(/attack:5,attack:2,skill/g)??[]).length,3)
 assert.ok(isCynoTraveler({id:'custom-local',baseId:p.id}));assert.ok(checksCynoTraveler(p,p.body));assert.equal(checksCynoTraveler(p,'cyno skill;'),false)
 const stats=(min,max,c6)=>({source_damage_instances:[{sources:{'Duststalker Bolt (Stellar-Conduct)':{min,max},'Raiment: Just Scales (C6) (Stellar-Conduct)':{min:c6,max:c6}}}]})
 assert.equal(provesCynoJudication(stats(36,36,30),r.members,4),true);assert.equal(provesCynoJudication(stats(24,36,60),r.members,4),false);assert.equal(provesCynoJudication({},r.members,4),false)
})
