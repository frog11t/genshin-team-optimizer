import test from 'node:test'
import assert from 'node:assert/strict'
import {ownedWeaponBaseStats,weaponCatalogType,weaponPreviewScore} from '../../libs/gi/team-optimizer-core/gear-profile-registry.mjs'
import {knownWeaponTypes} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const rows=[
 ['TorrentsOfSpring','claymore',741,'atk_',16.5],
 ['Silverdawn','bow',674,'critDMG_',44.1],
 ['BlazingLionfang','claymore',510,'enerRech_',45.9],
]
test('native 7.3 weapons have metadata and correct rounded level-90 base stats',()=>{
 for(const [key,type,atk,stat,sub] of rows){
  const w={key,level:90,ascension:6,refinement:1}
  assert.equal(weaponCatalogType(key),type)
  assert.equal(knownWeaponTypes[key],type)
  const b=ownedWeaponBaseStats(w)
  assert.ok(b, key)
  assert.equal(Math.round(b.attack),atk,key)
  assert.equal(b.secondary.key,stat)
  assert.equal(Math.round(b.secondary.value*10)/10,sub,key)
  assert.ok(weaponPreviewScore(w,{weights:{atk_:1,critDMG_:1,enerRech_:1}})>0,key)
 }
})
