import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeOdetteStellarSupportGear,odetteStellarGearSource} from '../../libs/gi/team-optimizer-core/odette-stellar-support-gear.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {readEquipped,EQUIPPED_SLOTS,checkAssignment,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Vesna','Anastasya','Odette','Vodyanitsa']
function fixture(){
 const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}))
 const weapons=members.map((location,i)=>({id:'w'+i,key:['FavoniusSword','FavoniusWarbow','FavoniusSword','FavoniusCodex'][i],location,level:90,ascension:6,refinement:1}))
 weapons.push({id:'free',key:'FinaleOfTheDeep',location:'',level:90,ascension:6,refinement:1},{id:'locked',key:'WhitelakeFrostfeather',location:'Jean',lock:true,level:90,ascension:6,refinement:1})
 const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:`a${i}_${j}`,location,slotKey,setKey:i===2?'NoblesseOblige':'GladiatorsFinale',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','cryo_dmg_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
 artifacts.push(...EQUIPPED_SLOTS.map((slotKey,j)=>({id:'heart'+j,location:'',slotKey,setKey:'HeartOfTheFurnace',level:20,rarity:5,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:23.3},...(j===2||j===3?[]:[{key:'atk_',value:11.7}])]})))
 const inventory={characters,weapons,artifacts}
 return {inventory,row:{members,assignments:readEquipped(inventory,members).assignments,rotation:{id:'source-example',requiredBursts:{Anastasya:1,Vodyanitsa:1}}}}
}
test('Odette real Heart alternative for a source without mandatory Odette Q, preserving all other gear',()=>{
 const {inventory,row}=fixture(),before=JSON.stringify({inventory,row})
 const found=proposeOdetteStellarSupportGear(inventory,row,searchGear,{options:{respectLocks:true}})
 assert.ok(found.length&&found.length<=2)
 assert.ok(found.some(x=>x.assignments.Odette.sets.HeartOfTheFurnace>=4))
 for(const d of found){
  assert.equal(d.gearSource,odetteStellarGearSource)
  assert.deepEqual(checkAssignment(d.assignments,members),[])
  for(const c of members.filter(x=>x!=='Odette'))assert.equal(gearKey(d.assignments,[c]),gearKey(row.assignments,[c]))
  assert.notEqual(d.assignments.Odette.weaponId,'locked')
  assert.equal(d.assignments.Odette.weapon.refinement,1)
 }
 assert.equal(JSON.stringify({inventory,row}),before)
})
test('Odette challenger honors caller pins, does not assume burst-free for mandatory-Q or other carry',()=>{
 const {inventory,row}=fixture(),options={respectLocks:true,fixedWeapons:{Odette:'w2'},fixedArtifacts:{Odette:{circlet:'a2_4'}}}
 const found=proposeOdetteStellarSupportGear(inventory,row,searchGear,{options})
 assert.ok(found.length)
 for(const d of found){assert.equal(d.assignments.Odette.weaponId,'w2');assert.equal(d.assignments.Odette.artifactIds[4],'a2_4')}
 assert.deepEqual(proposeOdetteStellarSupportGear(inventory,{...row,rotation:{requiredBursts:{Odette:1}}},()=>assert.fail('mandatory Q')),[])
 assert.deepEqual(proposeOdetteStellarSupportGear(inventory,{...row,members:['Odette','Vesna','Anastasya','Vodyanitsa']},()=>assert.fail('selected main')),[])
})
