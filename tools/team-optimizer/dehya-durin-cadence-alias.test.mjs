import test from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations,simulateTeam,knownCharacterWeaponTypes} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {auditedFavoniusProfiles,proposeAuditedFavonius} from '../../libs/gi/team-optimizer-core/audited-source-favonius.mjs'
import {withAuditedBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
const id='source-MhJdmBjBdHGc',expected={Durin:1,Dehya:1,Fischl:1,Chevreuse:1}
const fav={claymore:'FavoniusGreatsword',sword:'FavoniusSword',bow:'FavoniusWarbow',polearm:'FavoniusLance'}
const plain={claymore:'DebateClub',bow:'Slingshot'}
function fixture(carry,short=null,c=4){
 const members=carry==='Dehya'?['Dehya','Durin','Fischl','Chevreuse']:['Durin','Dehya','Fischl','Chevreuse']
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Chevreuse'?c:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'wp'+i,key:(key===short?plain:fav)[knownCharacterWeaponTypes[key]],level:90,ascension:6,refinement:5})),artifacts:members.flatMap((k,i)=>k===short?[]:[{id:'er'+i,location:k,slotKey:'sands',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'enerRech_',substats:[]},{id:'cr'+i,location:k,slotKey:'circlet',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'critRate_',substats:[{key:'enerRech_',value:22.0}]}])}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:[null,null,k===short?null:'er'+i,null,k===short?null:'cr'+i]}]))
 const profile=availableRotations(inventory,loadout,members).find(p=>p.id===id)
 return {inventory,loadout,profile,members}
}
for(const carry of ['Dehya','Durin']) {
 test(carry+' exact identical source enforces every hard Q and C4 Chevreuse; same-role owned gear recovery only',()=>{
  const {inventory,members,profile}=fixture(carry);assert.deepEqual(profile.requiredBursts,expected);assert.equal(fixture(carry,null,3).profile,undefined)
  assert.equal(withAuditedBurstCadence({...profile,body:profile.body+' wait(1);',requiredBursts:undefined}).requiredBursts,undefined)
  assert.deepEqual(auditedFavoniusProfiles(members,[profile]),[profile]);assert.deepEqual(auditedFavoniusProfiles(members,[fixture(carry==='Dehya'?'Durin':'Dehya').profile]),[])
  let attempted=false;proposeAuditedFavonius(inventory,members,profile,(_a,_b,opts)=>{attempted=true;assert.deepEqual(opts._seedWeaponKeys.Dehya,['FavoniusGreatsword']);assert.deepEqual(opts._seedWeaponKeys.Durin,['FavoniusSword']);return {builds:[]}})
  assert.equal(attempted,true)
 })
 for(const short of ['Fischl','Dehya',null])test(carry+' strict native '+(short+' short energy'),{skip:!process.env.GTO_TEST_NATIVE},async()=>{
  const {inventory,loadout,members,profile}=fixture(carry,short)
  const z=await simulateTeam({inventory,loadout,members,iterations:96,rounds:2,seed:254123,fixedProfile:profile,profileId:id,executable:process.env.GTO_TEST_NATIVE,audit:true,requireNativeRoundProof:true,timeoutMs:30000})
  if(short){assert.equal(z.supported,false);assert.equal(z.reasonCode,'required-burst-missing');assert.equal(z.requiredBurstActor,short);assert.equal(z.requiredBurstEvidence,'hidden-energy-wait')}
  else {assert.equal(z.supported,true,z.reason);assert.equal(z.roundProof.qualifiedTrials,96);assert.ok(z.dps>0);for(const k of members)assert.ok(z.burstCasts[k]>=1.999)}
 })
}
