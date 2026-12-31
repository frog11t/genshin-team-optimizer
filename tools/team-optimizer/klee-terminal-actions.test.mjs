import test from 'node:test'
import assert from 'node:assert/strict'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations,simulateTeam,knownCharacterWeaponTypes} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'

const fav={claymore:'FavoniusGreatsword',sword:'FavoniusSword',bow:'FavoniusWarbow',catalyst:'FavoniusCodex',polearm:'FavoniusLance'}
function build(id,cons) {
 const {members}=sourceRows.find(r=>r.id===id&&r.carry==='Klee')
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Klee'?cons:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'w'+i,key:fav[knownCharacterWeaponTypes[key]],level:90,ascension:6,refinement:5})),artifacts:members.flatMap((k,i)=>[{id:'er'+i,location:k,slotKey:'sands',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'enerRech_',substats:[]},{id:'cr'+i,location:k,slotKey:'circlet',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'critRate_',substats:[{key:'enerRech_',value:22.0}]}])}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,'er'+i,null,'cr'+i]}]))
 const profile=availableRotations(inventory,loadout,members).find(p=>p.id==='source-'+id)
 return {profile,raw:{inventory,loadout,carry:'Klee',members,rounds:2,customRotation:{members,baseId:profile.id,body:profile.body}}}
}

for(const [id,frames,hitKeys] of [
 ['guide-klee-bennett-xiangling-kaedeharakazuha',57,['Charge','Boom-Boom Strike']],
 ['guide-klee-bennett-xiangling-furina',57,['Charge','Boom-Boom Strike']],
 ['guide-cross-klee-durin-chev-fischl',11,['Normal 2']],
]){
 test(id+' final targeted hit window is present for all owned constellations',()=>{
  for(let c=0;c<=6;c++)assert.equal(build(id,c).profile.settleFrames,frames)
 })
 for(const c of [0,6])test(id+' C'+c+' includes last intended hit; matches independent long native control',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
  const {raw,profile}=build(id,c),executable=process.env.GTO_TEST_NATIVE
  const {custom:d,meta}=await runRotationReplay(raw,{executable})
  assert.equal(d.supported,true,d.reason);assert.equal(d.tailWaitPolicy,frames+'f');assert.equal(d.roundProof.qualifiedTrials,96)
  const count=x=>x.detail.ensemble.characters.find(s=>s.key==='Klee').damageInstances.filter(s=>hitKeys.includes(s.key)).reduce((n,s)=>n+s.value,0)
  const reference=async n=>{
   const fixedProfile={...profile,id:'custom-local',kind:'custom',baseId:profile.id,settleFrames:n}
   const r=await simulateTeam({...raw,executable,profileId:fixedProfile.id,fixedProfile,iterations:96,freezable:meta.freezable,targetLevel:meta.targetLevel,targetResistance:meta.targetResistance,seed:meta.seed,audit:true,requireNativeRoundProof:true,timeoutMs:30000})
   assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96);return count(r)
  }
  const old=await reference(null),long=await reference(110)
  assert.ok(count(d)>old,[count(d),old]);assert.ok(Math.abs(count(d)-long)<1e-9,[count(d),long])
 })
}
