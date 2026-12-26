import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeCarryWeaponPairRecovery} from '../../libs/gi/team-optimizer-core/carry-weapon-pair-recovery.mjs'
import {readEquipped,checkAssignment,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Navia','Bennett','Xilonen','Rosaria']
const make=(key,id,location='',lock=false)=>({key,id,location,lock,level:90,ascension:6,refinement:1})
const inventory={
 characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:[make('AThousandBlazingSuns','main','Navia'),make('FavoniusSword','fav','Bennett'),make('FavoniusSword','fav2','Xilonen'),make('Deathmatch','pole','Rosaria'),make('SkywardBlade','sky'),make('SapwoodBlade','sap','Other',true),make('AquilaFavonia','aquila'),make('SacrificialSword','sac')],
 artifacts:members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'GladiatorsFinale',rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critDMG_'][j],substats:[{key:'critRate_',value:6.6}]})))
}
const assignments=readEquipped(inventory,members).assignments
const row={members,assignments,gearSource:'carry-weapon-diversity',rotation:{kind:'curated',requiredBursts:{Navia:1,Bennett:1}},simulation:{supported:false,reasonCode:'required-burst-missing',requiredBurstActor:'Bennett',requiredBurstEvidence:'hidden-energy-wait'}}
test('same-rotation paired recovery tests legal high-base ER sword and retains all other physical gear',()=>{
 const res=proposeCarryWeaponPairRecovery(inventory,row,{options:{respectLocks:true}})
 assert.ok(res.length>0&&res.length<=2)
 assert.ok(res.some(x=>x.assignments.Bennett.weaponId==='sky'))
 for(const x of res){
  assert.equal(checkAssignment(x.assignments,members).length,0)
  assert.notEqual(x.assignments.Bennett.weaponId,'aquila')
  assert.notEqual(x.assignments.Bennett.weaponId,'sap')
  assert.deepEqual(x.assignments.Bennett.artifactIds,assignments.Bennett.artifactIds)
  for(const m of members.filter(k=>k!=='Bennett'))assert.equal(x.assignments[m],assignments[m])
 }
})
test('pair recovery never triggers for speculative, successful, own-carry or fixed-weapon cases',()=>{
 assert.deepEqual(proposeCarryWeaponPairRecovery(inventory,{...row,simulation:{...row.simulation,requiredBurstEvidence:'ensemble-minimum-count'}}),[])
 assert.deepEqual(proposeCarryWeaponPairRecovery(inventory,{...row,simulation:{...row.simulation,supported:true,reasonCode:undefined}}),[])
 assert.deepEqual(proposeCarryWeaponPairRecovery(inventory,{...row,simulation:{...row.simulation,requiredBurstActor:'Navia'}}),[])
 assert.deepEqual(proposeCarryWeaponPairRecovery(inventory,row,{options:{fixedWeapons:{Bennett:'fav'}}}),[])
})
