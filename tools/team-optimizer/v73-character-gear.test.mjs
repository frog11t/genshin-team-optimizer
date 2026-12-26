import test from 'node:test'
import assert from 'node:assert/strict'
import {gearMetadata,gearRoleProfile,weaponCatalogType} from '../../libs/gi/team-optimizer-core/gear-profile-registry.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {ENGINE_CHARACTER_WEAPONS} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'

test('new characters have engine-backed weapon classes without equipped items',()=>{
  const team=['Anastasya','Danica','Odette','Vodyanitsa']
  assert.deepEqual(gearMetadata('Anastasya'),{element:'cryo',weaponType:'bow'})
  assert.deepEqual(gearMetadata('Danica'),{element:'electro',weaponType:'claymore'})
  const slots=[['flower','hp'],['plume','atk'],['sands','atk_'],['goblet','atk_'],['circlet','critDMG_']]
  const inventory={
    characters:team.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:1,skill:10,burst:10}})),
    weapons:['FavoniusWarbow','FavoniusGreatsword','FavoniusSword','FavoniusCodex'].map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:1,location:''})),
    artifacts:team.flatMap((_,i)=>slots.map(([slotKey,mainStatKey],j)=>({
      id:'a'+i+'-'+j,setKey:'GladiatorsFinale',rarity:5,level:20,slotKey,mainStatKey,location:'',
      substats:[{key:'critRate_',value:10+i}]
    })))
  }
  const result=searchGear(inventory,team,{maxBuilds:4})
  assert.ok(result.builds.length,result.diagnostics.join(';'))
  for(const b of result.builds){
    assert.equal(new Set(team.map(k=>b.assignments[k].weaponId)).size,4)
    assert.equal(new Set(team.flatMap(k=>b.assignments[k].artifactIds)).size,20)
    for(const k of team) assert.equal(weaponCatalogType(b.assignments[k].weapon.key),ENGINE_CHARACTER_WEAPONS[k])
  }
})

test('Anastasya source-backed shortlist differentiates main and support, with no rotation assertion',()=>{
  const main=gearRoleProfile('Anastasya',{team:['Anastasya','Danica','Odette','Vodyanitsa']})
  const support=gearRoleProfile('Anastasya',{team:['YumemizukiMizuki','Anastasya','Odette','Vodyanitsa']})
  assert.equal(main.mainStats.goblet[0],'atk_')
  assert.ok(main.sets.includes('EpochalAdvent'))
  assert.ok(main.weapons.includes('Silverdawn'))
  assert.ok(support.sets.includes('HeartOfTheFurnace'))
  assert.ok(support.weights.enerRech_>main.weights.enerRech_)
  assert.ok(support.weapons.includes('BreezeborneRefrain'))
  assert.ok(!main.fallback&&!support.fallback)
})

test('Mitya prioritizes EM, crit and ER rather than unrelated HP and DEF',()=>{
 const r=gearRoleProfile('Mitya',{team:['Mitya','YaeMiko','Odette','Valeriy']})
 assert.equal(r.family,'stellar-conduct-em')
 assert.equal(r.mainStats.goblet[0],'eleMas')
 assert.ok(r.weights.enerRech_>r.weights.atk_)
 assert.ok(r.weights.hp_===undefined&&r.weights.def_===undefined)
 assert.ok(r.weapons.includes('StarsealedEdict')&&r.sets.includes('WanderersTroupe'))
})

test('Mizuki signature priority uses the canonical native weapon key',()=>{
 const r=gearRoleProfile('YumemizukiMizuki',{team:['YumemizukiMizuki','Furina','Ororon','Fischl']})
 assert.ok(r.weapons.includes('SunnyMorningSleepIn'))
 assert.equal(weaponCatalogType('SunnyMorningSleepIn'),'catalyst')
 assert.ok(!r.weapons.includes('SunnyMorningSleepin'))
})
