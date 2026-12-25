import test from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const members=['Neuvillette','Furina','Xilonen','Prune'], other=['Neuvillette','Furina','Fischl','Prune']
const inv={characters:[...new Set([...members,...other])].map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
test('original exact source preserved; only Prune/Xilonen lineup gets strict particle-catch variant',()=>{
 const p=availableRotations(inv,null,members)
 const base=p.find(r=>r.id==='source-kt6N6pCT8ndw'), ready=p.find(r=>r.id==='source-kt6N6pCT8ndw-support-q-ready'), alt=p.find(r=>r.id==='source-neuv-prune-er-catch-kt6N6pCT8ndw')
 assert.ok(base);assert.ok(ready);assert.ok(alt)
 assert.match(base.body,/prune burst,skill;/)
 assert.deepEqual(alt.requiredBursts,{Neuvillette:1,Prune:1})
 assert.match(alt.body,/if \.prune\.burst\.ready \{ prune burst,skill; \} else/)
 assert.match(alt.body,/prune attack:2; if !\.prune\.burst\.ready \{ wait\(75\); \}/)
 assert.match(alt.body,/neuvillette charge,skill,charge,burst;prune attack:2;xilonen skill,attack:2;neuvillette charge:2;/)
 assert.ok(!availableRotations(inv,null,other).some(r=>r.id===alt.id))
})
