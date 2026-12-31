import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {indexOwnedPhysicalItems} from '../../libs/gi/team-optimizer-core/physical-inventory-index.mjs'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const from=source.indexOf('function indexUiPhysicalItems('),to=source.indexOf('// Enforce the same strict-round',from)
const artFrom=source.indexOf('function displayedArtifact('),artTo=source.indexOf('function gearCard(',artFrom)
const c=vm.createContext({})
vm.runInContext("const teamInventoryBounds={characters:400,weapons:2500,artifacts:12000};"+source.slice(from,to)+source.slice(artFrom,artTo)+';this.index=indexUiPhysicalItems;this.validate=validateTeamInventory;this.resolve=displayedArtifact;',c)
const makeGood=(weapons,artifacts=[])=>({characters:[{key:'Odette',level:90,ascension:6,constellation:0,talent:{auto:1,skill:1,burst:1}}],weapons:weapons.map(x=>({key:'FavoniusSword',...x})),artifacts:artifacts.map(x=>({setKey:'HeartOfTheFurnace',slotKey:'flower',...x}))})
test('frontend rejects duplicate and invalid physical IDs before saving a profile',()=>{
 for(const ids of [[{id:7},{id:'7'}],[{id:'same'},{id:'same'}],[{id:true}],[{id:{}}],[{id:1.5}]]){
  assert.throws(()=>c.validate(makeGood(ids)),/ID/)
  assert.throws(()=>c.validate(makeGood([{id:'ok'}],ids)),/ID/)
 }
 assert.doesNotThrow(()=>c.validate(makeGood([{id:7}],[{id:'7'}])))
})
test('frontend map mirrors backend canonical keys for idless rows, numeric IDs, and collisions',()=>{
 for(const kind of ['weapon','artifact']){
  const rows=[{id:null},{id:kind+'@0'},{id:7},{id:0},{id:''},{},{id:kind+'@5'}]
  const ui=c.index(rows,kind),backend=indexOwnedPhysicalItems(rows,kind)
  assert.deepEqual(Array.from(ui.keys()),Array.from(backend.keys()))
  for(const [id,item] of backend)assert.equal(ui.get(id),item)
 }
 const good=makeGood([{id:null},{id:'weapon@0'},{id:7}],[{id:null},{id:'artifact@0'},{id:0}])
 assert.doesNotThrow(()=>c.validate(good))
 const map=c.index(good.artifacts,'artifact')
 assert.equal(c.resolve(null,'artifact@0@',map),good.artifacts[0])
 assert.equal(c.resolve(null,'artifact@0',map),good.artifacts[1])
 assert.equal(c.resolve(null,'0',map),good.artifacts[2])
})

test('frontend rejects impossible level/ascension combinations before profile save',()=>{
 const good=makeGood([{id:'ok'}])
 for(const [level,ascension] of [[1,6],[90,5],[21,0],[100,5],[101,6],[undefined,6],[90,undefined],[90,7],[20,1.5]]){
  assert.throws(()=>c.validate({...good,characters:[{key:'Bennett',level,ascension,constellation:0,talent:{auto:1,skill:1,burst:1}}]}),/поле|возвышения/)
 }
 for(const [level,ascension] of [[1,0],[20,0],[20,1],[40,1],[40,2],[80,5],[80,6],[90,6],[95,6],[100,6]]){
  assert.doesNotThrow(()=>c.validate({...good,characters:[{key:'Bennett',level,ascension,constellation:0,talent:{auto:1,skill:1,burst:1}}]}))
 }
})
