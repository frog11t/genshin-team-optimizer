import {test} from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations,buildSimConfig,knownCharacterWeaponTypes,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
const sampleTeam=(members)=>{
 const fav={claymore:'FavoniusGreatsword',sword:'FavoniusSword',bow:'FavoniusWarbow',polearm:'FavoniusLance',catalyst:'FavoniusCodex'}
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'w'+i,key:fav[knownCharacterWeaponTypes[key]],level:90,ascension:6,refinement:5})),artifacts:[]}
 const mains={flower:'hp',plume:'atk',sands:'enerRech_',goblet:'atk_',circlet:'critRate_'}
 for(const character of members) for(const [slotKey,mainStatKey] of Object.entries(mains)){
  inventory.artifacts.push({id:character+slotKey,setKey:'NoblesseOblige',rarity:5,level:20,slotKey,mainStatKey,substats:slotKey==='sands'?[]:[{key:'enerRech_',value:22}]})
 }
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:Object.keys(mains).map(slot=>key+slot)}]))
 return {inventory,loadout,members}
}
const inputs=[
 [['Mitya','YaeMiko','Odette','Valeriy'],'source-mitya-gamewith-yam-val-odette'],
 [['Mitya','Odette','Valeriy','Sucrose'],'source-prydwen-mitya-odette-valeriy-sucrose'],
 [['Mitya','Odette','Valeriy','Sucrose'],'source-mobalytics-mitya-odette-valeriy-sucrose'],
 [['Danica','Mitya','Odette','Anastasya'],'source-stellar-as-danica-mitya-love-odette-danica-7-3']
]
function cfgFor(members,id){
 const t=sampleTeam(members), fixedProfile=availableRotations(t.inventory,t.loadout,t.members).find(p=>p.id===id)
 assert.ok(fixedProfile,'missing test rotation '+id);return {...t,profileId:id,fixedProfile}
}
test('Mitya beacons are an actor mechanic, including legacy profile IDs, support views and renamed user replays',()=>{
 for(const [members,id] of inputs){
  const t=cfgFor(members,id), cfg=buildSimConfig(t)
  assert.equal(cfg.supported,true,cfg.reason);assert.equal(cfg.requiresMityaFieldEngine,true,id)
  // A user edit no longer needs the builtin ID to trigger the actor mechanic.
  const replay={...t.fixedProfile,id:'custom-local',baseId:undefined,kind:'custom'}, edit=buildSimConfig({...t,profileId:replay.id,fixedProfile:replay})
  assert.equal(edit.supported,true,edit.reason);assert.equal(edit.requiresMityaFieldEngine,true,id+' replay')
 }
 const unrelated=sampleTeam(['Navia','Bennett','Xilonen','Furina'])
 const cfg=buildSimConfig({...unrelated,profileId:'custom-local',fixedProfile:{id:'custom-local',kind:'custom',members:unrelated.members,active:'navia',body:'navia attack:3;'}})
 assert.equal(cfg.supported,true,cfg.reason)
 for(const name of ['requiresMityaFieldEngine','requiresVesnaModesEngine','requiresAnastasyaSealEngine'])assert.equal(cfg[name],undefined)
})
test('old native does not award 96/96 to a known legacy Mitya source; unrelated native remains supported',{skip:!process.env.GTO_TEST_MITYA_OLD_NATIVE},async()=>{
 const executable=process.env.GTO_TEST_MITYA_OLD_NATIVE
 const t=cfgFor(...inputs[0]),bad=await simulateTeam({...t,executable,seed:254123,rounds:2,iterations:96,audit:true,requireNativeRoundProof:true})
 assert.equal(bad.supported,false);assert.equal(bad.reasonCode,'mitya-field-engine-required');assert.ok(!('dps' in bad)&&!('roundProof' in bad))
 const other=sampleTeam(['Navia','Furina','Yelan','Xilonen'])
 const fixedProfile={id:'custom-local',kind:'custom',members:other.members,active:'navia',body:'navia attack:3; furina attack:3; yelan attack:3; xilonen attack:3;'}
 const healthy=await simulateTeam({...other,fixedProfile,profileId:fixedProfile.id,executable,seed:254123,rounds:2,iterations:96,audit:true,requireNativeRoundProof:true})
 assert.equal(healthy.supported,true,JSON.stringify(healthy));assert.equal(healthy.roundProof.qualifiedTrials,96)
})

test('shipped v12 native still verifies 96 real Mitya trials',{skip:!process.env.GTO_TEST_MITYA_LATEST},async()=>{
 const t=cfgFor(...inputs[0]), r=await simulateTeam({...t,executable:process.env.GTO_TEST_MITYA_LATEST,seed:254123,rounds:2,iterations:96,audit:true,requireNativeRoundProof:true})
 assert.equal(r.supported,true,JSON.stringify(r));assert.equal(r.roundProof.qualifiedTrials,96);assert.match(r.version,/buffaudit(?:12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31|32|33|34|35|36|37|38|39|40|41|42|43|44|45|46|49)-/)
})

const extraGates=[
 {name:'Vesna',members:['Vesna','Odette','TravelerCryo','Vodyanitsa'],id:'source-guide-vesna-odette-travelercryo-vodyanitsa',flag:'requiresVesnaModesEngine',code:'vesna-modes-engine-required'},
 {name:'Anastasya',members:['Anastasya','Danica','YaeMiko','Odette'],id:'source-anastasya-honor-three-dooms-danica-yae-odette',flag:'requiresAnastasyaSealEngine',code:'anastasya-seal-engine-required'}
]
for(const item of extraGates){
 test(item.name+': actual roster selects its mechanic gate on source and unlabelled user body',()=>{
  const t=cfgFor(item.members,item.id), custom={...t.fixedProfile,id:'custom-local',kind:'custom',baseId:null}
  for(const profile of [t.fixedProfile,custom]){
   const cfg=buildSimConfig({...t,fixedProfile:profile,profileId:profile.id})
   assert.equal(cfg.supported,true,cfg.reason);assert.equal(cfg[item.flag],true)
  }
 })
 test(item.name+': public replay with no base ID rejects stale v6 without a score',{skip:!process.env.GTO_TEST_RELEASE_018},async()=>{
  const t=cfgFor(item.members,item.id)
  const r=await runRotationReplay({inventory:t.inventory,members:t.members,carry:t.members[0],loadout:t.loadout,rounds:2,
   customRotation:{members:t.members,body:item.name==='Anastasya'?'anastasya skill[hold=1],burst,attack:5,skill:3;':'vesna skill:3,burst,skill;'}},{executable:process.env.GTO_TEST_RELEASE_018})
  assert.equal(r.custom.reasonCode,item.code,JSON.stringify(r.custom));assert.equal(r.custom.dps,undefined);assert.equal(r.custom.roundProof,undefined)
 })
}
