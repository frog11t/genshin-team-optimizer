import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
test('KQM Gaming double Hydro source requires its four literal Qs without replacing support Q with ready-only sibling',()=>{
 const members=['Gaming','Xingqiu','Yelan','Bennett']
 const inv={characters:members.map(key=>({key,constellation:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}}))}
 const p=builtinRotations(inv,members).find(p=>p.id==='source-7mqmj6MTwMW7')
 assert.deepEqual(p.requiredBursts,{Gaming:1,Xingqiu:1,Yelan:1,Bennett:1})
 assert.match(p.body,/xingqiu skill,dash,burst,attack;yelan skill,attack,burst,attack;bennett burst,skill,attack;gaming burst,attack:2;/)
 assert(!availableRotations(inv,{},members).some(x=>x.id===p.id+'-support-q-ready'))
})
