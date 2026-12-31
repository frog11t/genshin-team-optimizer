import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeValeriySupportGear,valeriySupportGearSource} from '../../libs/gi/team-optimizer-core/valeriy-support-gear.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {readEquipped,EQUIPPED_SLOTS,checkAssignment,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Mitya','YaeMiko','Odette','Valeriy']
function fixture(){
 const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}))
 const weapons=members.map((location,i)=>({id:'w'+i,key:['FavoniusCodex','SacrificialFragments','FavoniusSword','FavoniusSword'][i],location,level:90,ascension:6,refinement:1}))
 weapons.push({id:'free',key:'FinaleOfTheDeep',location:'',level:90,ascension:6,refinement:1},{id:'locked',key:'SkywardBlade',location:'Jean',lock:true,level:90,ascension:6,refinement:5})
 const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:`a${i}_${j}`,location,slotKey,setKey:i===2?'HeartOfTheFurnace':'GladiatorsFinale',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','electro_dmg_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
 artifacts.push(...EQUIPPED_SLOTS.map((slotKey,j)=>({id:'atk'+j,location:'',slotKey,setKey:'ADayCarvedFromRisingWinds',level:20,rarity:5,mainStatKey:['hp','atk','enerRech_','atk_','atk_'][j],substats:[...(j===2?[]:[{key:'enerRech_',value:17}]),...(j>=3?[]:[{key:'atk_',value:11.7}]),{key:'critRate_',value:7.8}]})))
 const inventory={characters,weapons,artifacts}
 return {inventory,row:{members,assignments:readEquipped(inventory,members).assignments,rotation:{id:'source-example',requiredBursts:{Valeriy:1}}}}
}
test('Valeriy actual support ATK/ER challenger preserves three other members and physical owner/refinement',()=>{
 const {inventory,row}=fixture(),before=JSON.stringify({inventory,row})
 const found=proposeValeriySupportGear(inventory,row,searchGear,{options:{respectLocks:true}})
 assert.ok(found.length&&found.length<=2)
 assert.ok(found.some(x=>x.assignments.Valeriy.artifacts.goblet.mainStatKey==='atk_'))
 for(const b of found){
  assert.equal(b.gearSource,valeriySupportGearSource)
  assert.deepEqual(checkAssignment(b.assignments,members),[])
  for(const c of members.filter(c=>c!=='Valeriy'))assert.equal(gearKey(b.assignments,[c]),gearKey(row.assignments,[c]))
  assert.notEqual(b.assignments.Valeriy.weaponId,'locked')
  assert.equal(b.assignments.Valeriy.weapon.refinement,1)
 }
 assert.equal(JSON.stringify({inventory,row}),before)
})
test('Valeriy support proposal honors fixed weapons and artifact pins, no fake source on carry Valeriy',()=>{
 const {inventory,row}=fixture(),opts={respectLocks:true,fixedWeapons:{Valeriy:'w3'},fixedArtifacts:{Valeriy:{circlet:'a3_4'}}}
 const found=proposeValeriySupportGear(inventory,row,searchGear,{options:opts})
 assert.ok(found.length)
 for(const b of found){assert.equal(b.assignments.Valeriy.weaponId,'w3');assert.equal(b.assignments.Valeriy.artifactIds[4],'a3_4')}
 assert.deepEqual(proposeValeriySupportGear(inventory,{...row,members:['Valeriy','YaeMiko','Odette','Mitya']},()=>assert.fail('selected support only')),[])
 assert.deepEqual(proposeValeriySupportGear(inventory,row,searchGear,{limit:0}),[])
})
