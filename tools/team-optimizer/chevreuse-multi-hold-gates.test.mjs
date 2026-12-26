import test from 'node:test';import assert from 'node:assert/strict'
import {sourceRows as after} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const ids=new Set(['BpCChL6zctHC','6LQCKLKJCwHT','MhJdmBjBdHGc','WDbfKmTMLB6z','WqtrwpLdmNW8','WMNtKdmDwCrH','dPTkGQtDHdFC','wFLBBbT9CQ8W','hNTb6GchDNwT','q8h6TrcqPmnM','9mfCQgr6fKKg','whc9HJRMHWbp','zwMRTqgjrjRN','KkJzPnphjjDd','gNWKFBcgzHDr'])
const isTarget=r=>ids.has(r.id)&&/\bchevreuse\s+burst,skill\[hold=1\]:[23](?:\s*;|\s*})/.test(r.body)
const invFor=(r,cons)=>({characters:r.members.map(key=>({key,level:90,ascension:6,constellation:key==='Chevreuse'?cons:6,talent:{auto:10,skill:10,burst:10}}))})
test('17 reviewed immediate multi-hold rows have explicit C4 and mandatory Q',()=>{
 const rows=after.filter(isTarget)
 assert.equal(rows.length,17)
 for(const r of rows){assert.equal(r.requiresConstellations.Chevreuse,4);assert.equal(r.requiredBursts.Chevreuse,1)}
})
for(const r of after.filter(isTarget))test(r.carry+' '+r.id+' exact source C3 excluded, C4 present, Chevreuse Q cannot become optional',()=>{
 const id='source-'+r.id
 const c3=invFor(r,3),c4=invFor(r,4)
 const p3=availableRotations(c3,null,r.members),p4=availableRotations(c4,null,r.members)
 assert(!p3.some(p=>p.id===id||p.id.startsWith(id+'-')))
 const exact=p4.find(p=>p.id===id);assert(exact);assert.equal(exact.body,r.body);assert.equal(exact.requiredBursts.Chevreuse,1)
 const alt=p4.filter(p=>p.id.startsWith(id+'-'))
 for(const p of alt){assert.equal(p.requiredBursts.Chevreuse,1);assert(/chevreuse\s+burst,skill\[hold=1\]:[23]/.test(p.body))}
})
test('existing explicit C4 guide metadata and unrelated single-hold source unchanged',()=>{
 for(const id of ['guide-yae-db-0q-fischl-chev','guide-yae-db-sara-chev-bennett']){
  const r=after.find(x=>x.id===id);assert.equal(r.requiresConstellations.Chevreuse,4);assert.equal(r.requiredBursts.Chevreuse,1)
 }
 const r=after.find(x=>x.id==='guide-clorinde-chevreuse-fischl-xiangling-exact')
 assert(r);assert(availableRotations(invFor(r,3),null,r.members).some(p=>p.id==='source-'+r.id))
})
