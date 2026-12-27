import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {withAuditedBurstCadence,withRequiredBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
test('exact Kokomi community source hard-casts all four Q, same body',()=>{
 const {id,body,members}=sourceRows.find(x=>x.id==='KgBBtLDhWt9m')
 const p={id:'source-'+id,body,members,kind:'curated'}
 const out=withAuditedBurstCadence(p)
 assert.equal(out.body,p.body);assert.equal(p.requiredBursts,undefined)
 assert.deepEqual(out.requiredBursts,{SangonomiyaKokomi:1,Furina:1,Fischl:1,Durin:1})
 const compiled=withRequiredBurstCadence(out.body,out.requiredBursts,{SangonomiyaKokomi:'sangonomiyakokomi',Furina:'furina',Fischl:'fischl',Durin:'durin'},218)
 for(const k of members)assert(compiled.includes('go-team-q-short:'+k))
 for(const changed of [
  {...p,id:p.id+'-support-q-ready'}, {...p,kind:'custom'}, {...p,body:42},
  {...p,body:p.body.replace('fischl attack:2,burst;','if .fischl.burst.ready {fischl burst;}')},
  {...p,members:['SangonomiyaKokomi','Furina','Durin','Fischl']}
 ])assert.strictEqual(withAuditedBurstCadence(changed),changed)
})
