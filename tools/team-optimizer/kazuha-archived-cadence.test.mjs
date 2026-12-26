import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
test('exact Kazuha/Faruzan/Furina/Escoffier source requires Kazuha Q without making the ally-ready variant strict for optional allies',()=>{
 const r=sourceRows.find(x=>x.id==='rbmnGkBbmwDq'&&x.carry==='KaedeharaKazuha')
 assert.ok(r);assert.match(r.body,/\bkaedeharakazuha [^;]*\bburst\b/)
 assert.deepEqual(r.requiredBursts,{KaedeharaKazuha:1})
 for(const constellation of [0,6]){
  const inventory={characters:r.members.map(key=>({key,level:90,ascension:6,constellation:key==='KaedeharaKazuha'?constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
  const profiles=availableRotations(inventory,null,r.members)
  const p=profiles.find(p=>p.id==='source-'+r.id);assert.ok(p);assert.equal(p.body,r.body);assert.deepEqual(p.requiredBursts,{KaedeharaKazuha:1})
  const ready=profiles.find(p=>p.id==='source-'+r.id+'-support-q-ready')
  if(ready)assert.deepEqual(ready.requiredBursts,{KaedeharaKazuha:1})
 }
})
