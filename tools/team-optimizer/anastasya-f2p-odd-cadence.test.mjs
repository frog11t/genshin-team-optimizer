import test from 'node:test'
import assert from 'node:assert/strict'
import {honorF2pRows,honorF2pWindowBursts} from '../../libs/gi/team-optimizer-core/sourced-anastasya-f2p.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig,requiredBurstEnsembleIssue} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const row=honorF2pRows[0],members=row.members,keys=['HuntersBow','BeginnersProtector','HuntersBow','HuntersBow']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:keys.map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1}))}
const loadout={assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))},p=builtinRotations(inventory,members).find(p=>p.id==='source-'+row.id)
const stats=(rounds,count,wait=0)=>({character_actions:members.map(k=>({sources:{burst:{min:k==='Fischl'?count:rounds}}})),failed_actions:members.map(k=>({insufficient_energy:{max:k==='Fischl'?wait:0}}))})
test('E-first authored Fischl counts floor on odd windows, no skipped Oz burst or hidden energy stall accepted',()=>{
 for(let rounds=2;rounds<=12;rounds++)for(const profile of [p,{...p,id:'custom-local',baseId:p.id,kind:'custom'}]){
  const cfg=buildSimConfig({inventory,loadout,members,fixedProfile:profile,rounds,iterations:96})
  assert.equal(cfg.supported,true,cfg.reason)
  assert.equal(cfg.requiredBursts.Fischl*rounds,Math.floor(rounds/2),`${rounds}`)
  assert.equal(cfg.requiredBursts.Alyosha,1);assert.equal(cfg.requiredBursts.Diona,1);assert.equal(cfg.requiredBursts.Anastasya,1)
  const n=Math.floor(rounds/2);assert.equal(requiredBurstEnsembleIssue(cfg,stats(rounds,n),{strict:true}),null)
  assert.equal(requiredBurstEnsembleIssue(cfg,stats(rounds,n-1),{strict:true})?.actor,'Fischl')
  assert.equal(requiredBurstEnsembleIssue(cfg,stats(rounds,n,.1),{strict:true})?.evidence,'hidden-energy-wait')
 }
})
test('generic half-rate profiles, changed custom body, and invalid ID do not acquire a relaxed odd cadence',()=>{
 for(const profile of [{...p,id:'source-other'}, {...p,id:'custom-local',baseId:p.id,body:p.body+' wait(1);'}, {...p,members:['Anastasya','Alyosha','Fischl','Bennett']}])assert.equal(honorF2pWindowBursts(profile,3).Fischl,.5)
 const generic={rounds:3,members,requiredBursts:p.requiredBursts};assert.equal(requiredBurstEnsembleIssue(generic,stats(3,1),{strict:true})?.actor,'Fischl')
 assert.equal(p.requiredBursts.Fischl,.5,'source metadata unchanged')
})
