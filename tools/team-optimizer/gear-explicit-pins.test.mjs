import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {EQUIPPED_SLOTS,checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Kaeya','Bennett','Furina','Jean']
function fixture(){
 const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}))
 const artifacts=Array.from({length:6},(_,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:`a${i}_${j}`,location:'',slotKey,rarity:5,level:20,setKey:'EmblemOfSeveredFate',
  mainStatKey:['hp','atk','enerRech_','atk_','critRate_'][j],substats:[...(j===2?[]:[{key:'enerRech_',value:11.0}]),{key:'critDMG_',value:14.0}]}))).flat()
 const weapons=Array.from({length:6},(_,i)=>({id:'sword'+i,key:'FavoniusSword',level:90,ascension:6,refinement:1,location:''}))
 const profiles=Object.fromEntries(members.map(k=>[k,{sets:['EmblemOfSeveredFate'],mainStats:{sands:['enerRech_'],goblet:['atk_'],circlet:['critRate_']},weights:{enerRech_:7,critRate_:2,critDMG_:.7},softMains:false}]))
 return {inventory:{characters,artifacts,weapons},options:{profiles,seedLayouts:false,beamWidth:1,personalLimit:4,slotWidth:1,partialWidth:1,artLimit:2,weaponLimit:1,maxBuilds:1}}
}
test('reserve a later wearer’s explicit physical artifact before earlier picks, even in a narrow beam',()=>{
 const {inventory,options}=fixture(),before=JSON.stringify(inventory)
 const o={...options,fixedArtifacts:{Furina:{sands:'a0_2'}}}
 const r=searchGear(inventory,members,o)
 assert.ok(r.builds.length,JSON.stringify(r.diagnostics))
 for(const b of r.builds){
  assert.deepEqual(checkAssignment(b.assignments,members),[])
  assert.equal(b.assignments.Furina.artifactIds[2],'a0_2')
 }
 assert.equal(JSON.stringify(inventory),before)
 assert.deepEqual(o.fixedArtifacts,{Furina:{sands:'a0_2'}})
})
test('reserve pins before an existing armor cache is reused; do not poison the unpinned cache',()=>{
 const {inventory,options}=fixture(),o={...options,_gearPreparation:new WeakMap()}
 const normal=searchGear(inventory,members,o)
 assert.ok(normal.builds.length)
 const pin={...o,fixedArtifacts:{Furina:{sands:'a0_2'}}}
 const fixed=searchGear(inventory,members,pin)
 assert.ok(fixed.builds.length,JSON.stringify(fixed.diagnostics))
 assert.equal(fixed.builds[0].assignments.Furina.artifactIds[2],'a0_2')
 assert.deepEqual(searchGear(inventory,members,o),normal)
})
test('reserve later wearer’s physical weapon even with weaponLimit=1',()=>{
 const {inventory,options}=fixture()
 const r=searchGear(inventory,members,{...options,fixedWeapons:{Jean:'sword0'}})
 assert.ok(r.builds.length,JSON.stringify(r.diagnostics))
 assert.equal(r.builds[0].assignments.Jean.weaponId,'sword0')
 assert.deepEqual(checkAssignment(r.builds[0].assignments,members),[])
})
test('duplicate physical pins, wrong slots and protected ownership stay unavailable; separate weapon/artifact ID namespaces',()=>{
 const {inventory,options}=fixture()
 assert.equal(searchGear(inventory,members,{...options,fixedWeapons:{Kaeya:'sword0',Jean:'sword0'}}).builds.length,0)
 assert.equal(searchGear(inventory,members,{...options,fixedArtifacts:{Kaeya:{sands:'a0_2'},Jean:{sands:'a0_2'}}}).builds.length,0)
 assert.equal(searchGear(inventory,members,{...options,fixedArtifacts:{Furina:{sands:'a0_0'}},allowPartialArtifacts:true}).builds.length,0)
 inventory.artifacts[2].location='Traveler';inventory.weapons[0].location='Traveler'
 assert.equal(searchGear(inventory,members,{...options,protectedCharacters:['TravelerCryo'],fixedArtifacts:{Furina:{sands:'a0_2'}}}).builds.length,0)
 assert.equal(searchGear(inventory,members,{...options,protectedCharacters:['TravelerCryo'],fixedWeapons:{Jean:'sword0'}}).builds.length,0)
 inventory.artifacts[2].location='';inventory.weapons[0].location='';inventory.weapons[0].id='a0_2'
 const r=searchGear(inventory,members,{...options,fixedArtifacts:{Furina:{sands:'a0_2'}},fixedWeapons:{Jean:'a0_2'}})
 assert.ok(r.builds.length)
 assert.equal(r.builds[0].assignments.Furina.artifactIds[2],'a0_2')
 assert.equal(r.builds[0].assignments.Jean.weaponId,'a0_2')
})
