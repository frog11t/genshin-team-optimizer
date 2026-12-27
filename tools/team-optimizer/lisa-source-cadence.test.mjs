import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {withAuditedBurstCadence,withRequiredBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
test('exact Lisa community source hard-casts Lisa, Furina, Baizhu Q only; Nahida optional',()=>{
 const {id,body,members}=sourceRows.find(x=>x.id==='qFjwtWFtWhhK')
 const p={id:'source-'+id,body,members,kind:'curated'}
 const out=withAuditedBurstCadence(p)
 assert.equal(out.body,p.body);assert.equal(p.requiredBursts,undefined)
 assert.deepEqual(out.requiredBursts,{Lisa:1,Furina:1,Baizhu:1})
 const compiled=withRequiredBurstCadence(out.body,out.requiredBursts,{Lisa:'lisa',Furina:'furina',Nahida:'nahida',Baizhu:'baizhu'},218)
 for(const k of ['Lisa','Furina','Baizhu'])assert(compiled.includes('go-team-q-short:'+k))
 assert(!compiled.includes('go-team-q-short:Nahida'))
 for(const changed of [{...p,id:p.id+'-support-q-ready'},{...p,kind:'custom'},{...p,body:42},{...p,body:p.body+' wait(1);'},{...p,members:['Lisa','Furina','Baizhu','Nahida']}]) assert.strictEqual(withAuditedBurstCadence(changed),changed)
})
