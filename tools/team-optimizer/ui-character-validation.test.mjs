import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const from=source.indexOf('function indexUiPhysicalItems('),to=source.indexOf('// Enforce the same strict-round',from)
const c=vm.createContext({})
vm.runInContext("const teamInventoryBounds={characters:400,weapons:2500,artifacts:12000};"+source.slice(from,to)+';this.validate=validateTeamInventory;',c)
const make=(...rows)=>({characters:rows,weapons:[{key:'FavoniusSword',id:'ok'}],artifacts:[]})
const char=(over={})=>({key:'Bennett',level:90,ascension:6,constellation:0,talent:{auto:1,skill:7,burst:10},...over})
test('invalid C and base talents rejected before saving frontend profile',()=>{
 for(const constellation of [-1,7,1.5,'6',null,undefined])assert.throws(()=>c.validate(make(char({constellation}))),/constellation/)
 for(const k of ['auto','skill','burst'])for(const v of [0,11,'9',1.5,null,undefined])assert.throws(()=>c.validate(make(char({talent:{...char().talent,[k]:v}}))),/базовый талант/)
 for(const constellation of [0,1,6])assert.doesNotThrow(()=>c.validate(make(char({constellation}))))
})
test('conflicting duplicate game data rejected; identical metadata-only and element-specific traveler rows remain legal',()=>{
 for(const row of [char({level:89}),char({ascension:5,level:80}),char({constellation:1}),char({weaponType:'sword'}),char({talent:{auto:2,skill:7,burst:10}})])assert.throws(()=>c.validate(make(char(),row)),/разными параметрами/)
 const good=make(char(),char({favorite:true}),char({key:'TravelerCryo'}),char({key:'TravelerAnemo'}))
 const before=JSON.stringify(good);assert.doesNotThrow(()=>c.validate(good));assert.equal(JSON.stringify(good),before)
})
test('character key contract mirrors backend without relaxing unrelated item checks',()=>{
 for(const key of ['Z','constructor','__proto__','prototype','A'.repeat(80),'Invalid-Key'])assert.throws(()=>c.validate(make(char({key}))),/персонажа/)
 assert.doesNotThrow(()=>c.validate(make(char({key:'TravelerCryo'}))))
 assert.throws(()=>c.validate({...make(char()),weapons:[{key:'FavoniusSword',id:'dupe'},{key:'FavoniusSword',id:'dupe'}]}),/ID/)
})
