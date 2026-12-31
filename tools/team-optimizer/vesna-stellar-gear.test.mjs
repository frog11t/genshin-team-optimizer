import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeVesnaStellarGear,vesnaStellarGearSource} from '../../libs/gi/team-optimizer-core/vesna-stellar-gear.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {readEquipped,EQUIPPED_SLOTS,checkAssignment,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Vesna','Anastasya','Odette','Vodyanitsa']
function fixture(){
 const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}))
 const weapons=members.map((location,i)=>({id:'w'+i,key:['FavoniusSword','FavoniusWarbow','FavoniusSword','FavoniusCodex'][i],location,level:90,ascension:6,refinement:1}))
 weapons.push({id:'free',key:'Emberwell',location:'',level:90,ascension:6,refinement:1},{id:'locked',key:'BeyondTheChrysalis',location:'Jean',lock:true,level:90,ascension:6,refinement:1})
 const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:`a${i}_${j}`,location,slotKey,setKey:'GladiatorsFinale',rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
 artifacts.push(...EQUIPPED_SLOTS.map((slotKey,j)=>({id:'scarlet'+j,location:'',slotKey,setKey:'ScarletProof',level:20,rarity:5,mainStatKey:['hp','atk','atk_','eleMas','critRate_'][j],substats:[{key:'critDMG_',value:23.3}, ...(j===2?[]:[{key:'atk_',value:11.7}])]})))
 const inventory={characters,weapons,artifacts}
 return {inventory,row:{members,assignments:readEquipped(inventory,members).assignments,rotation:{id:'source-example',requiredBursts:{Vesna:1}}}}
}
test('Vesna real Scarlet Proof challenger preserves teammates, ownership and actual refinements',()=>{
 const {inventory,row}=fixture(),before=JSON.stringify({inventory,row})
 const candidates=proposeVesnaStellarGear(inventory,row,searchGear,{options:{respectLocks:true},limit:2})
 assert.ok(candidates.length&&candidates.length<=2)
 assert.ok(candidates.some(x=>x.assignments.Vesna.sets.ScarletProof>=4))
 for(const d of candidates){
  assert.equal(d.gearSource,vesnaStellarGearSource)
  assert.deepEqual(checkAssignment(d.assignments,members),[])
  for(const c of members.slice(1))assert.equal(gearKey(d.assignments,[c]),gearKey(row.assignments,[c]))
  assert.notEqual(d.assignments.Vesna.weaponId,'locked')
  assert.equal(d.assignments.Vesna.weapon.refinement,1)
 }
 assert.equal(JSON.stringify({inventory,row}),before)
})
test('Vesna challenger obeys caller pins, other rosters unchanged, and has no fictitious Scarlet set',()=>{
 const {inventory,row}=fixture()
 const opts={respectLocks:true,fixedWeapons:{Vesna:'w0'},fixedArtifacts:{Vesna:{circlet:'a0_4'}}}
 const found=proposeVesnaStellarGear(inventory,row,searchGear,{options:opts})
 assert.ok(found.length)
 for(const d of found){
  assert.equal(d.assignments.Vesna.weaponId,'w0')
  assert.equal(d.assignments.Vesna.artifactIds[4],'a0_4')
 }
 const absent={...inventory,artifacts:inventory.artifacts.filter(a=>a.setKey!=='ScarletProof')}
 for(const d of proposeVesnaStellarGear(absent,row,searchGear,{options:opts}))assert.equal(d.assignments.Vesna.sets.ScarletProof,undefined)
 assert.deepEqual(proposeVesnaStellarGear(inventory,{...row,members:['Anastasya','Vesna','Odette','Vodyanitsa']},()=>assert.fail('wrong roster')),[])
 assert.deepEqual(proposeVesnaStellarGear(inventory,row,searchGear,{limit:0}),[])
})
