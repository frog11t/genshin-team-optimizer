import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const members=['Kaeya','Furina','Fischl','Jean']
const slots=['flower','plume','sands','goblet','circlet']
const other=['Instructor','TheExile','Berserker','MartialArtist','Gambler']
const fixedProfile={id:'qa-travelingdoctor',kind:'custom',members,active:'kaeya',
 body:'furina skill; fischl skill; wait(150); kaeya skill; if .kaeya.burst.ready { kaeya burst; } kaeya attack:3; jean skill; wait(90);'}
function inputs(count){
 const weapons=['SkywardBlade','FavoniusSword','FavoniusWarbow','SacrificialSword'].map((key,i)=>({id:'w'+i,key,ascension:6,level:90,refinement:1}))
 const artifacts=slots.map((slotKey,i)=>({id:'a'+i,slotKey,setKey:i<count?'TravelingDoctor':other[i],rarity:3,level:12,
  mainStatKey:['hp','atk','atk_','cryo_dmg_','heal_'][i],substats:[]}))
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts}
 const loadout=Object.fromEntries(members.map((m,i)=>[m,{weaponId:'w'+i,artifactIds:i===0?artifacts.map(a=>a.id):slots.map(()=>null)}]))
 return {inventory,loadout,members,fixedProfile,rounds:2,iterations:96}
}
test('Traveling Doctor is emitted as a native wearer-local set, never as outgoing healing',()=>{
 for (const count of [0,1,2,3,4,5]){
  const result=buildSimConfig(inputs(count))
  assert.equal(result.supported,true,result.reason)
  const rows=result.config.split('\n').filter(s=>s.includes('add set="travelingdoctor"'))
  assert.deepEqual(rows,count>=2?['kaeya add set="travelingdoctor" count='+count+';']:[])
 }
})
const exe=process.env.GTO_TRAVELING_DOCTOR_TEST_ENGINE
test('native strict 96/96 for 2pc and 4pc Traveling Doctor', {skip:!exe},async()=>{
 for (const n of [2,4]){
  const result=await simulateTeam({...inputs(n),executable:exe,seed:481754,audit:true,requireNativeRoundProof:true})
  assert.equal(result.supported,true,result.reason)
  assert.equal(result.roundProof.complete,true)
  assert.equal(result.roundProof.qualifiedTrials,96)
  assert.ok((result.burstCasts?.Kaeya??0)>=1)
 }
})
