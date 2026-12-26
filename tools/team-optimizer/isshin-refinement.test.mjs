import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponDataIssue,isPlayStationExclusiveWeapon} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const members=['KaedeharaKazuha','Bennett','Fischl','Jean']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:['KagotsurubeIsshin','FavoniusSword','FavoniusWarbow','DullBlade'].map((key,i)=>({key,id:'w'+i,refinement:i===1||i===2?5:1,level:90,ascension:6})),artifacts:[]}
const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}]))
const profile={id:'fixture',kind:'custom',members,active:'kaedeharakazuha',body:'kaedeharakazuha attack; bennett attack; fischl attack; jean attack; wait(60);'}
const build=()=>buildSimConfig({inventory,loadout,members,fixedProfile:profile,iterations:96,rounds:2})
test('quest-exclusive Isshin is valid R1 with normal PC passive but invalid at R2–R5',()=>{
 assert.equal(isPlayStationExclusiveWeapon('KagotsurubeIsshin'),false)
 assert.equal(weaponDataIssue(inventory.weapons[0]),null)
 const good=build();assert.equal(good.supported,true,good.reason)
 assert.match(good.config,/add weapon="kagotsurubeisshin" refine=1 lvl=90\/90;/)
 for(let r=2;r<=5;r++){
  inventory.weapons[0].refinement=r
  assert.match(weaponDataIssue(inventory.weapons[0]),/R1/)
  const bad=build();assert.equal(bad.supported,false);assert.match(bad.reason,/R1/)
 }
})
