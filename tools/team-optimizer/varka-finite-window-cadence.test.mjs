import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig,requiredBurstEnsembleIssue} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {varkaWindowBursts} from '../../libs/gi/team-optimizer-core/sourced-varka-window-cadence.mjs'
const cases=[
 ['qa26-varka-iansan-venti-fischl-21s',['Varka','Iansan','Venti','Fischl'],['WasterGreatsword','BeginnersProtector','HuntersBow','HuntersBow'],'Fischl',.5,r=>Math.floor(r/2)],
 ['qa26-varka-odette-cryo-venti',['Varka','Odette','TravelerCryo','Venti'],['WasterGreatsword','DullBlade','DullBlade','HuntersBow'],'TravelerCryo',.75,r=>r-1],
 ['qa26-varka-odette-prune-cryo',['Varka','Odette','Prune','TravelerCryo'],['WasterGreatsword','DullBlade','MagicGuide','DullBlade'],'TravelerCryo',.75,r=>r-1]
]
for(const [raw,members,keys,actor,legacyRate,count]of cases)test(raw+': preserve exact schedule for all UI horizons, reject missing Q and hidden energy waits',()=>{
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:keys.map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1}))},loadout={assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))}
 const p=builtinRotations(inventory,members).find(p=>p.id==='source-'+raw);assert.ok(p);assert.equal(p.requiredBursts[actor],legacyRate)
 for(let rounds=2;rounds<=6;rounds++)for(const profile of [p,{...p,id:'custom-local',baseId:p.id,kind:'custom'}]){
  const cfg=buildSimConfig({inventory,loadout,members,fixedProfile:profile,rounds,iterations:96});assert.equal(cfg.supported,true,cfg.reason);assert.equal(cfg.requiredBursts[actor]*rounds,count(rounds))
  const stats=(n,wait=0)=>({character_actions:members.map(k=>({sources:{burst:{min:k===actor?n:rounds}}})),failed_actions:members.map(k=>({insufficient_energy:{max:k===actor?wait:0}}))});assert.equal(requiredBurstEnsembleIssue(cfg,stats(count(rounds)),{strict:true}),null);assert.equal(requiredBurstEnsembleIssue(cfg,stats(count(rounds)-1),{strict:true})?.actor,actor);assert.equal(requiredBurstEnsembleIssue(cfg,stats(count(rounds),.1),{strict:true})?.evidence,'hidden-energy-wait')
 }
 assert.equal(varkaWindowBursts({...p,id:'source-other'},3)[actor],legacyRate);assert.equal(varkaWindowBursts({...p,id:'custom-local',baseId:p.id,body:p.body+' wait(1);'},3)[actor],legacyRate)
 if(actor==='Fischl'){const cfg=buildSimConfig({inventory,loadout,members,fixedProfile:p,rounds:7,iterations:96});assert.equal(cfg.reasonCode,'source-round-limit');assert.equal(cfg.maxSupportedRounds,6)}
})
