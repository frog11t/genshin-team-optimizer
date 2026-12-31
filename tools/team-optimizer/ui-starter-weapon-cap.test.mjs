import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const from=source.indexOf('function countUiInvalidGear('),to=source.indexOf('// Enforce the same strict-round',from)
const h=vm.createContext({});vm.runInContext(source.slice(from,to)+';this.count=countUiInvalidGear;',h)
const starters=['DullBlade','SilverSword','WasterGreatsword','OldMercsPal','BeginnersProtector','IronPoint','ApprenticesNotes','PocketGrimoire','HuntersBow','SeasonedHuntersBow']
const testRow=(key,level,ascension,refinement)=>({key,level,ascension,refinement})
test('all 10 starter weapons have exact legal upper bounds, and malformed gear is warned rather than altered',()=>{
 for(const key of starters){
  const rows=[testRow(key,1,0,1),testRow(key,60,3,1),testRow(key,60,4,1),testRow(key,70,4,1),
   testRow(key,70,5,1),testRow(key,71,4,1),testRow(key,80,5,1),testRow(key,90,6,1),testRow(key,70,4,2),testRow(key,1,0,5)]
  const inv={weapons:rows,artifacts:[]},before=JSON.stringify(inv)
  assert.deepEqual(Array.from(rows,w=>h.count({weapons:[w],artifacts:[]}).weapons),[0,0,0,0,1,1,1,1,1,1],key)
  assert.equal(h.count(inv).weapons,6,key)
  assert.equal(JSON.stringify(inv),before)
 }
})
test('ordinary 3+ star weapon and unknown catalog keys retain normal caps; PS and cursed sword remain R1-only',()=>{
 for(const key of ['FavoniusSword','CoolSteel','FutureValidWeapon'])assert.equal(h.count({weapons:[testRow(key,90,6,5)],artifacts:[]}).weapons,0)
 for(const key of ['Predator','SwordOfDescension','KagotsurubeIsshin']){
  assert.equal(h.count({weapons:[testRow(key,90,6,1)],artifacts:[]}).weapons,0)
  assert.equal(h.count({weapons:[testRow(key,90,6,2)],artifacts:[]}).weapons,1)
 }
})
