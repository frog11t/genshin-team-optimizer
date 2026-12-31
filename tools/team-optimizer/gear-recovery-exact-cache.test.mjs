import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Kaeya','Bennett','Furina','Jean']
function fixture(){
 const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}))
 const artifacts=Array.from({length:7},(_,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({
  id:'piece,"'+i+'|'+j+'\\',location:'',slotKey,rarity:5,level:20,setKey:i%2?'GladiatorsFinale':'NoblesseOblige',
  mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:7.0*Math.max(1,6-i)}]
 }))).flat()
 // All four wearers start with the very same high-weight armor preference;
 // the narrow personal frontier has only one armor choice and many distinct
 // weapons. Every later party member is forced to use the banned-ID fallback.
 const weapons=Array.from({length:8},(_,i)=>({id:'wp,"'+i+'|\\',key:'FavoniusSword',location:'',level:90,ascension:6,refinement:1}))
 return {characters,artifacts,weapons}
}
test('constrained recovery cache retains every legacy result, score, order, and physical assignment',()=>{
 const inv=fixture()
 const profiles=Object.fromEntries(members.map(k=>[k,{sets:[],weapons:['FavoniusSword'],mainStats:{sands:['atk_'],goblet:['atk_'],circlet:['critRate_']},weights:{critRate_:2,critDMG_:1},softMains:false}]))
 const options={profiles,seedLayouts:false,slotWidth:1,partialWidth:1,artLimit:2,personalLimit:6,weaponLimit:8,beamWidth:32,maxBuilds:16}
 const before=JSON.stringify(inv),memo=new WeakMap(),hash=createHash('sha256')
 for(const o of [options,{...options,respectLocks:true},{...options,profiles:{...profiles,Kaeya:{...profiles.Kaeya,weights:{critDMG_:Infinity}}}},{...options,slotWidth:2,partialWidth:2},{...options,allowPartialArtifacts:true}]){
  const a=searchGear(inv,members,{...o,_gearPreparation:memo})
  assert.ok(a.builds.length)
  for(const b of a.builds)assert.deepEqual(checkAssignment(b.assignments,members),[])
  hash.update(JSON.stringify(a))
  assert.deepEqual(searchGear(inv,members,{...o,_gearPreparation:memo}),a)
 }
 assert.equal(JSON.stringify(inv),before)
 assert.equal(hash.digest('hex'),'d2457f9da8d41f92a8ce7a0c1af57df07c9b7da07b1a860918dc6b0c8f087c3b')
})
