import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createNativeResultCache} from '../../libs/gi/team-optimizer-core/native-result-cache.mjs'
import {exactOptimizerCapExit,knownCharacterWeaponTypes,availableRotations,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const failed={supported:false,profileId:'p',reasonCode:'required-burst-missing',requiredBurstActor:'Dehya',requiredBurstEvidence:'hidden-energy-wait'}
test('cache accepts only proven, non-scoring negative classes and returns detached values',()=>{
 const c=createNativeResultCache({available:()=>9*1024**3})
 for(const r of [{supported:false,reason:'timeout'},{...failed,resourceBlocked:true},{...failed,conditional:true},{...failed,reasonCode:'native-round-proof-invalid'},{...failed,roundProof:{}},{...failed,dps:1},{...failed,requiredBurstEvidence:'ensemble-count-unavailable'},{...failed,requiredBurstEvidence:'energy-wait-unavailable'},{supported:false,reasonCode:'cancelled'}]){
  c.setVerifiedFailure('x',r);assert.equal(c.get('x'),undefined)
 }
 c.set('x',failed);assert.equal(c.get('x'),undefined)
 c.setVerifiedFailure('x',failed);assert.deepEqual(c.get('x'),failed)
 const hit=c.get('x');hit.requiredBurstActor='Fischl';assert.equal(c.get('x').requiredBurstActor,'Dehya')
 assert.equal(c.stats().failureHits,3)
})
test('negative subquota cannot displace scored results; normal insertion prefers discarding a negative; pressure clears both',()=>{
 let mem=6*1024**3
 const c=createNativeResultCache({maxEntries:8,maxBytes:10000,available:()=>mem})
 for(let i=0;i<6;i++)c.set('p'+i,{supported:true,dps:i})
 for(const k of ['f0','f1','f2'])c.setVerifiedFailure(k,failed)
 assert.equal(c.stats().entries,8);assert.equal(c.stats().failureEntries,2);assert.equal(c.get('f0'),undefined)
 c.setVerifiedFailure('p0',failed);assert.equal(c.get('p0').supported,true)
 c.set('p6',{supported:true,dps:6});assert.equal(c.stats().failureEntries,1)
 for(let i=0;i<=6;i++)assert.equal(c.get('p'+i)?.dps,i)
 mem=2*1024**3;assert.equal(c.get('p0'),undefined);assert.equal(c.stats().entries,0);assert.equal(c.stats().failureEntries,0)
})
function team(short) {
 const members=['Dehya','Durin','Fischl','Chevreuse'], id='source-MhJdmBjBdHGc'
 const fav={claymore:'FavoniusGreatsword',sword:'FavoniusSword',bow:'FavoniusWarbow',polearm:'FavoniusLance'}
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Chevreuse'?4:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'wp'+i,key:short&&key==='Dehya'?'DebateClub':fav[knownCharacterWeaponTypes[key]],level:90,ascension:6,refinement:5})),artifacts:members.flatMap((k,i)=>short&&k==='Dehya'?[]:[{id:'er'+i,slotKey:'sands',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'enerRech_',substats:[]},{id:'cr'+i,slotKey:'circlet',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'critRate_',substats:[{key:'enerRech_',value:22.0}]}])}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:[null,null,inventory.artifacts.find(a=>a.id==='er'+i)?.id??null,null,inventory.artifacts.find(a=>a.id==='cr'+i)?.id??null]}]))
 const fixedProfile=availableRotations(inventory,loadout,members).find(p=>p.id===id)
 assert.ok(fixedProfile)
 return {inventory,loadout,members,iterations:96,rounds:4,seed:254123,fixedProfile,profileId:id,audit:true,requireNativeRoundProof:true,timeoutMs:30000}
}
test('seeded real mandatory-Q failure repeats without a spawn, a changed seed misses, legal ER recovery still passes full 96 proof',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const resultCache=createNativeResultCache(), executable=process.env.GTO_TEST_NATIVE
 const run=(cfg)=>simulateTeam({...cfg,resultCache,executable})
 const low=team(true), first=await run(low)
 assert.equal(first.supported,false);assert.equal(first.reasonCode,'required-burst-missing',JSON.stringify(first));assert.ok(!('dps' in first))
 assert.equal(resultCache.stats().failureEntries,1);assert.deepEqual(await run(low),first);assert.equal(resultCache.stats().failureHits,1)
 const changed=await run({...low,seed:254124});assert.equal(changed.supported,false);assert.equal(resultCache.stats().failureHits,1);assert.equal(resultCache.stats().failureEntries,2)
 const legal=team(false),recovered=await run(legal);assert.equal(recovered.supported,true,JSON.stringify(recovered));assert.equal(recovered.roundProof.qualifiedTrials,96);assert.equal(recovered.roundProof.complete,true)
 assert.deepEqual(await run(legal),recovered);assert.equal(resultCache.stats().failureHits,1)
})

test('native cap must be the actual expected numeric exit and stderr evidence, never timeout or signal',()=>{
 const example={code:1,stderr:'simulation: optimizer frame cap reached at frame 12000: incomplete rotation, pending dehya burst'}
 assert.equal(exactOptimizerCapExit(example,12000),true)
 for(const patch of [{code:2},{code:'ETIMEDOUT'},{code:1,killed:true},{code:1,signal:'SIGKILL'},{stderr:''},{stderr:'arbitrary',stdout:example.stderr},{stderr:example.stderr.replace('12000','12001')}])assert.equal(exactOptimizerCapExit({...example,...patch},12000),false)
 assert.equal(exactOptimizerCapExit(example,0),false)
})
