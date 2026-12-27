import test from 'node:test'
import assert from 'node:assert/strict'
import {validateInput,makeServer} from '../../libs/gi/team-optimizer-core/server.mjs'
const members=['Bennett','Furina','Jean','Qiqi']
const fixture=()=>({carry:members[0],members,mode:'gear',locked:members.slice(1),inventory:{characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:1,skill:10,burst:9}})),weapons:[],artifacts:[]},
 loadout:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}])),customRotation:{members,body:'bennett attack; wait(40);'}})
const mutations=[c=>c.constellation=7,c=>c.constellation=-1,c=>c.constellation='6',c=>c.constellation=1.5,c=>c.talent.skill=11,c=>c.talent.auto=0,c=>c.talent.burst='9',c=>delete c.talent,c=>delete c.talent.auto]
test('impossible constellation or missing/base-talent data is rejected before search; C0/C6 and base 1–10 allowed',()=>{
 for(const mutate of mutations){
  const r=fixture();mutate(r.inventory.characters[1])
  assert.throws(()=>validateInput(r),e=>e.status===400&&/Furina/.test(e.message)&&/constellation|талант/.test(e.message))
 }
 assert.doesNotThrow(()=>validateInput(fixture()))
 const high=fixture();high.inventory.characters[0].constellation=6;high.inventory.characters[0].talent={auto:10,skill:1,burst:10}
 assert.doesNotThrow(()=>validateInput(high))
})
test('all HTTP routes reject invalid character settings before allocating a native search',async t=>{
 const server=makeServer();await new Promise(r=>server.listen(0,'127.0.0.1',r))
 t.after(()=>new Promise(r=>server.close(r)))
 const url='http://127.0.0.1:'+server.address().port+'/api/team-optimizer/'
 for(const route of ['jobs','search','replay'])for(const mutate of mutations){
  const r=fixture();mutate(r.inventory.characters[1])
  const response=await fetch(url+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(r)})
  assert.equal(response.status,400,route)
  assert.match((await response.json()).error,/Furina/)
 }
})
