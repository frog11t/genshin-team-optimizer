import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations,simulateTeam,knownCharacterWeaponTypes} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {withFaruzanKazuhaCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
const id='rbmnGkBbmwDq',hard={Faruzan:1,KaedeharaKazuha:1,Furina:1,Escoffier:1}
const fav={sword:'FavoniusSword',bow:'FavoniusWarbow',polearm:'FavoniusLance'}
const basic={sword:'HarbingerOfDawn',bow:'Slingshot',polearm:'BlackTassel'}
function setup(members,short,cons=0){
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key===members[0]?cons:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'wp'+i,key:(key===short?basic:fav)[knownCharacterWeaponTypes[key]],level:90,ascension:6,refinement:5})),artifacts:members.flatMap((k,i)=>k===short?[]:[{id:'er'+i,location:k,slotKey:'sands',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'enerRech_',substats:[]},{id:'cr'+i,location:k,slotKey:'circlet',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'critRate_',substats:[{key:'enerRech_',value:22.0}]}])}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:[null,null,k===short?null:'er'+i,null,k===short?null:'cr'+i]}]))
 return {inventory,loadout,members,profiles:availableRotations(inventory,loadout,members)}
}
for(const carry of ['KaedeharaKazuha','Faruzan']){
 const r=sourceRows.find(x=>x.id===id&&x.carry===carry)
 test(carry+' source requires all four literal Q; its unchanged optional variant requires only the two hard Q',()=>{
  assert.ok(r);for(const c of [0,6]){
   const {profiles}=setup(r.members,null,c)
   const p=profiles.find(p=>p.id==='source-'+id);assert.ok(p);assert.equal(p.body,r.body);assert.deepEqual(p.requiredBursts,hard)
   const alt=profiles.find(p=>p.id==='source-'+id+'-support-q-ready');assert.ok(alt);assert.deepEqual(alt.requiredBursts,{[carry]:1,Escoffier:1})
   assert.ok(alt.body.includes('if .furina.burst.ready'));assert.ok(alt.body.includes('if .'+(carry==='Faruzan'?'kaedeharakazuha':'faruzan')+'.burst.ready'))
   for(const modified of [{...p,body:p.body+' wait(1);'},{...p,kind:'custom'},{...p,members:p.members.slice().reverse()}])assert.equal(withFaruzanKazuhaCadence({...modified,requiredBursts:undefined}).requiredBursts,undefined)
  }
 })
 for(const short of ['Furina',null])test(carry+' native strict: '+(short?'rejects Furina hidden energy wait on source but not explicit Q-ready':'full legal ER passes all four hard Q'),{skip:!process.env.GTO_TEST_NATIVE},async()=>{
  const {inventory,loadout,members,profiles}=setup(r.members,short)
  for(const suffix of ['', '-support-q-ready']){
   const p=profiles.find(z=>z.id==='source-'+id+suffix)
   const z=await simulateTeam({inventory,loadout,members,iterations:96,rounds:2,seed:254123,fixedProfile:p,profileId:p.id,executable:process.env.GTO_TEST_NATIVE,audit:true,requireNativeRoundProof:true,timeoutMs:30000})
   if(short&&!suffix){assert.equal(z.supported,false);assert.equal(z.reasonCode,'required-burst-missing');assert.equal(z.requiredBurstActor,'Furina')}
   else{assert.equal(z.supported,true,z.reason);assert.equal(z.roundProof.qualifiedTrials,96);for(const k of Object.keys(p.requiredBursts))assert.ok(z.burstCasts[k]>=1.999)}
  }
 })
}
