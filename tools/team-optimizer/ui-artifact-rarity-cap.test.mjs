import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const section=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)))
const h=vm.createContext({fmt:String})
vm.runInContext([section('const statNames =','const searchNameOf='),section('function countUiInvalidGear(','// Enforce the same strict-round'),section('function offSetUpgradeView','function renderOffSetUpgrade'),'this.app={countUiInvalidGear,offSetUpgradeView}'].join('\n'),h)
const artifact=(rarity,level)=>({id:'candidate',slotKey:'flower',setKey:'LuckyDog',mainStatKey:'hp',substats:[],location:'',rarity,level})
const worn={...artifact(3,12),id:'worn',location:'Kaeya'}
test('GOOD warning counts impossible 2★ +5…+8 without removing any item or rejecting valid +4',()=>{
 const inventory={weapons:[],artifacts:[0,3,4,5,6,7,8].map(l=>artifact(2,l))},snapshot=JSON.stringify(inventory)
 assert.equal(h.app.countUiInvalidGear(inventory).artifacts,4)
 for (const [rarity,cap] of [[1,4],[2,4],[3,12],[4,16],[5,20]]){
  assert.equal(h.app.countUiInvalidGear({weapons:[],artifacts:[artifact(rarity,cap)]}).artifacts,0)
  assert.equal(h.app.countUiInvalidGear({weapons:[],artifacts:[artifact(rarity,cap+1)]}).artifacts,1)
 }
 assert.equal(JSON.stringify(inventory),snapshot)
})
test('off-set suggestion uses +4 as two-star ceiling; no impossible +8 goal is displayed',()=>{
 const view=(r,l,target)=>h.app.offSetUpgradeView({candidate:artifact(r,l),borrowed:worn,targetLevel:target},worn,'Bennett','flower')
 for(const [rank,cap] of [[1,4],[2,4],[3,12],[4,16],[5,20]])assert.equal(view(rank,cap-1,cap)?.target,cap)
 assert.equal(view(2,3,8),null);assert.equal(view(2,4,4),null)
})
