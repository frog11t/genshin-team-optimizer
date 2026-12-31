import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeServer,validateInput} from '../../libs/gi/team-optimizer-core/server.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {indexOwnedPhysicalItems} from '../../libs/gi/team-optimizer-core/physical-inventory-index.mjs'
const members=['Bennett','Furina','Jean','Qiqi']
function fixture(){
 const inventory={format:'GOOD',version:3,source:'fixture',
   characters:members.map((key,i)=>({key,level:i?90:80,ascension:6,constellation:i,talent:{auto:9,skill:9,burst:9}})),
   weapons:members.map((location,i)=>({key:'DullBlade',id:'w'+i,location,level:1,ascension:0,refinement:1})),
   artifacts:[]}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:inventory.weapons[i].id,artifactIds:[null,null,null,null,null]}]))
 return {inventory,loadout,members,carry:members[0],locked:members.slice(1),mode:'gear',customRotation:{members,body:'bennett attack; wait(40);'}}
}
const p={id:'fixture',kind:'custom',members,active:'bennett',body:'bennett attack; wait(40);'}
const build=r=>buildSimConfig({inventory:r.inventory,loadout:r.loadout,members,fixedProfile:p,iterations:1})
test('all request paths reject duplicate or object-valued IDs up front; numeric and idless IDs remain distinct',()=>{
 for(const kind of ['weapons','artifacts']){
  for(const levelFilter of [true,false]){
   for(const [a,b] of [['same','same'],[7,'7'],[{},'ok']]){
    const r=fixture()
    const rows=r.inventory[kind]
    rows.push({id:a},{id:b});r.artifactLevelFilter=levelFilter
    assert.throws(()=>validateInput(r),e=>e.status===400&&/ID/.test(e.message))
    assert.equal(build(r).supported,false)
   }
  }
 }
 const r=fixture()
 r.inventory.weapons[0].id=null;r.inventory.weapons[1].id='weapon@0';r.inventory.weapons[2].id=7
 r.loadout.Bennett.weaponId='weapon@0@';r.loadout.Furina.weaponId='weapon@0';r.loadout.Jean.weaponId='7'
 assert.doesNotThrow(()=>validateInput(r))
 assert.equal(build(r).supported,true)
 assert.deepEqual([...indexOwnedPhysicalItems(r.inventory.weapons,'weapon').keys()],['weapon@0@','weapon@0','7','w3'])
})
test('impossible below-phase character levels never enter native config; exact boundaries and over-level 90 are preserved',()=>{
 for(const [level,ascension] of [[1,6],[19,1],[39,2],[49,3],[59,4],[69,5],[79,6],[91,5]]){
  const r=fixture();Object.assign(r.inventory.characters[0],{level,ascension})
  assert.throws(()=>validateInput(r),e=>e.status===400&&/Уровень/.test(e.message))
  assert.equal(build(r).supported,false)
  assert.match(build(r).reason,/Уровень/)
 }
 for(const [level,ascension,cap] of [[1,0,20],[20,0,20],[20,1,40],[80,5,80],[80,6,90],[90,6,90],[95,6,95],[100,6,100]]){
  // Test the level/ascension boundary using base talents obtainable in that phase.
  const talent=[1,1,2,4,6,8,9][ascension]
  const r=fixture();Object.assign(r.inventory.characters[0],{level,ascension,talent:{auto:talent,skill:talent,burst:talent}})
  assert.doesNotThrow(()=>validateInput(r))
  const b=build(r);assert.equal(b.supported,true,b.reason)
  assert.ok(b.config.includes('bennett char lvl='+level+'/'+cap+' cons=0 talent='+[talent,talent,talent].join(',')+';'))
 }
})
test('full and partial replay loadouts both require artifact IDs in canonical slot order',()=>{
 const r=fixture()
 const slots=['flower','plume','sands','goblet','circlet']
 const main=['hp','atk','atk_','atk_','critRate_']
 r.inventory.artifacts=slots.map((slotKey,i)=>({id:'a'+i,setKey:'GladiatorsFinale',slotKey,mainStatKey:main[i],level:20,rarity:5,substats:[]}))
 r.loadout.Bennett.artifactIds=r.inventory.artifacts.map(a=>a.id)
 assert.equal(build(r).supported,true)
 const ids=r.loadout.Bennett.artifactIds
 ;[ids[0],ids[1]]=[ids[1],ids[0]]
 assert.equal(build(r).supported,false)
 assert.match(build(r).reason,/Артефакт в неверном слоте/)
 ids[2]=null
 assert.equal(build(r).supported,false)
 assert.match(build(r).reason,/Артефакт в неверном слоте/)
})
test('HTTP replay/search/job entry points return actionable 400 instead of launching ambiguous gear',async t=>{
 const server=makeServer()
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 t.after(()=>new Promise(r=>server.close(r)))
 const url='http://127.0.0.1:'+server.address().port+'/api/team-optimizer/'
 for(const route of ['search','replay','jobs']){
  const r=fixture();r.inventory.weapons.push({...r.inventory.weapons[0]})
  const response=await fetch(url+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(r)})
  assert.equal(response.status,400)
  assert.match((await response.json()).error,/Неоднозначный ID.*w0/)
 }
})
