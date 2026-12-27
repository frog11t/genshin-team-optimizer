import test from 'node:test'
import assert from 'node:assert/strict'
import {withAuditedBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
const p={kind:'curated',id:'source-CHCPDFttfNQM',members:['Charlotte','Furina','Shenhe','Rosaria'],body:'furina skill,dash,burst;shenhe skill,burst;rosaria skill,burst;charlotte burst,skill[hold=1],attack:2;rosaria skill;shenhe skill,attack;charlotte attack:3,dash,attack:3,dash,attack:3;rosaria skill;charlotte attack:3;'}
test('exact authored all-Q Charlotte source receives explicit required cadence without changing actions',()=>{
 const q=withAuditedBurstCadence(p);assert.equal(q.body,p.body);assert.deepEqual(q.requiredBursts,{Charlotte:1,Furina:1,Shenhe:1,Rosaria:1});assert.equal(p.requiredBursts,undefined)
})
test('custom, unknown, ready variant, altered, mismatched roster, nonstring body untouched',()=>{
 for(const change of [{kind:'custom'},{id:p.id+'-support-q-ready'},{id:'unknown'},{body:p.body+' wait(1);'},{members:p.members.slice(0,3)},{body:42}]){
  const x={...p,...change};assert.equal(withAuditedBurstCadence(x),x)
 }
})
