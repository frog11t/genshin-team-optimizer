import test from 'node:test'
import assert from 'node:assert/strict'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
const weapon={Tighnari:'FavoniusWarbow',RaidenShogun:'FavoniusLance',Furina:'FavoniusSword',Baizhu:'FavoniusCodex',Yaoyao:'FavoniusLance'}
function build(id,carry,cons) {
 const {members}=sourceRows.find(r=>r.id===id&&r.carry===carry)
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Tighnari'?cons:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'wp'+i,key:weapon[key],level:90,ascension:6,refinement:5})),artifacts:members.flatMap((k,i)=>[{id:'er'+i,location:k,slotKey:'sands',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'enerRech_',substats:[]},{id:'cr'+i,location:k,slotKey:'circlet',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'critRate_',substats:[{key:'enerRech_',value:22.0}]}])}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:[null,null,'er'+i,null,'cr'+i]}]))
 const profile=availableRotations(inventory,loadout,members).find(p=>p.id==='source-'+id)
 return {profile,raw:{inventory,loadout,carry,members,rounds:2,customRotation:{members,baseId:profile.id,body:profile.body}}}
}
for(const id of ['bT8Wd6rGg7mN','zh6pJTNH7Jmb'])for(const carry of ['Tighnari','RaidenShogun']){
 test(id+' '+carry+' final window follows actual Tighnari C6 only',()=>{
  for(const c of [0,1,2,3,4,5,6])assert.equal(build(id,carry,c).profile.settleFrames,c===6?54:50)
 })
 test(id+' '+carry+' C6 avoids clipping final secondary shaft vs extended native control',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
  const {raw,profile}=build(id,carry,6),executable=process.env.GTO_TEST_NATIVE
  const {custom:d,meta}=await runRotationReplay(raw,{executable})
  assert.equal(d.supported,true,d.reason);assert.equal(d.tailWaitPolicy,'54f');assert.equal(d.roundProof.qualifiedTrials,96)
  const count=x=>x.detail.ensemble.characters.find(c=>c.key==='Tighnari').damageInstances.find(s=>s.key==='Secondary Tanglevine Shaft').value
  const reference=async frames=>{
   const fixedProfile={...profile,id:'custom-local',kind:'custom',baseId:profile.id,settleFrames:frames}
   const r=await simulateTeam({...raw,executable,profileId:fixedProfile.id,fixedProfile,iterations:96,freezable:meta.freezable,targetLevel:meta.targetLevel,targetResistance:meta.targetResistance,seed:meta.seed,audit:true,requireNativeRoundProof:true,timeoutMs:25000})
   assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96);assert.equal(r.tailWaitPolicy,frames+'f')
   return count(r)
  }
  const old=await reference(50),long=await reference(100)
  // Range/position means some ensemble trials can legitimately miss. Only
  // compare this hit to independently extended, otherwise identical runs.
  assert.ok(count(d)>old,[count(d),old]);assert.ok(Math.abs(count(d)-long)<1e-9,[count(d),long])
 })
}
