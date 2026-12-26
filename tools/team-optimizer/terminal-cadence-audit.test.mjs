import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {terminalSettlementFrames,withVerifiedTerminalSettlement} from '../../libs/gi/team-optimizer-core/terminal-settlement.mjs'
import {buildSimConfig,requiredBurstEnsembleIssue} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {finalTailPolicy,sweepEvidence} from '../../libs/gi/team-optimizer-core/final-rotation-sweep.mjs'
function profile(id){
 const r=sourceRows.find(x=>x.id===id)
 assert.ok(r,id)
 return {...r,id:'source-'+id,kind:'curated'}
}
const audits=[
 ['BMQBK8wRhDWL',27],['CphfRKpQLkJw',27],
 ['ptHLktWdLz69',75],['HRJtRgjJJb7L',75],['zjgdgFWdwgk7',75],['Dc8WNDfFzphF',75],
 ['bw8MqrfHjWqH',300],['pQfTHHM8mTcr',300],
 ['kqm-cb9466b0-5d3e-4ed0-87b7-2360bbc64514',100],['878qCjdgdGGz',100],
]
test('only audited named terminal profiles receive a bounded final tail',()=>{
 for(const [id,frames] of audits){
  const p=profile(id),copy=withVerifiedTerminalSettlement(p)
  assert.equal(copy.settleFrames,frames,id)
  assert.equal(copy.body,p.body)
  assert.equal(terminalSettlementFrames(copy),frames)
  // Ready guard variants retain the same terminal branch.
  assert.equal(terminalSettlementFrames({...p,id:p.id+'-support-q-ready'}),frames)
  assert.equal(terminalSettlementFrames({...p,id:'custom-'+id}),null)
  assert.equal(terminalSettlementFrames({...p,body:p.body+' bennett attack;'}),null)
 }
 assert.equal(terminalSettlementFrames({kind:'curated',id:'source-unknown',settleFrames:301}),null)
 assert.equal(terminalSettlementFrames({kind:'curated',id:'source-unknown',settleFrames:180}),180)
 assert.equal(terminalSettlementFrames({...profile(audits[0][0]),settleFrames:90}),90)
 assert.equal(terminalSettlementFrames({...profile(audits[6][0]),kind:'generated'}),null)
})

test('audited terminal wait happens once only after all round markers',()=>{
 const p=profile('BMQBK8wRhDWL')
 const wp={Ganyu:'HuntersBow',Citlali:'ApprenticesNotes',Furina:'DullBlade',Escoffier:'BeginnersProtector'}
 const inventory={characters:p.members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:1,skill:1,burst:1}})),artifacts:[],weapons:p.members.map((k,i)=>({id:'wp'+i,key:wp[k],level:1,ascension:0,refinement:1}))}
 const loadout={assignments:Object.fromEntries(p.members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:[null,null,null,null,null]}]))}
 for(const rounds of [2,4]){
  const cfg=buildSimConfig({inventory,loadout,members:p.members,fixedProfile:p,rounds,iterations:96})
  assert.equal(cfg.supported,true,cfg.reason)
  assert.equal(cfg.tailWaitPolicy,'27f')
  assert.match(cfg.config,new RegExp('for let i=0; i<'+rounds+'; i=i\\+1 \\{'))
  assert.ok(cfg.config.endsWith('print("go-team-round-end:", i); }\nwait(27);\n'))
  assert.equal(cfg.config.match(/wait\(27\);/g).length,1)
 }
})

test('mandatory cadence requires the minimum actual casts, not average',()=>{
 const cfg={members:['One','Two','Three','Four'],rounds:4,requiredBursts:{One:1,Two:.5}}
 const actions=(min,mean)=>({sources:{burst:{min,mean,max:6}}})
 const waits=max=>({insufficient_energy:{max,mean:max/2}})
 const s={character_actions:[actions(4,4),actions(2,2)],failed_actions:[waits(0),waits(0)]}
 assert.equal(requiredBurstEnsembleIssue(cfg,s,{strict:true}),null)
 s.character_actions[1]=actions(1,2)
 assert.deepEqual(requiredBurstEnsembleIssue(cfg,s,{strict:true}),{actor:'Two',evidence:'ensemble-minimum-count'})
 s.character_actions[1]=actions(2,2)
 s.failed_actions[0]=waits(1.2)
 assert.deepEqual(requiredBurstEnsembleIssue(cfg,s,{strict:true}),{actor:'One',evidence:'hidden-energy-wait'})
 s.failed_actions=[waits(0),{}]
 assert.deepEqual(requiredBurstEnsembleIssue(cfg,s,{strict:true}),{actor:'Two',evidence:'energy-wait-unavailable'})
 s.failed_actions[1]=waits(0)
 s.character_actions[0]={sources:{burst:{mean:4}}}
 assert.deepEqual(requiredBurstEnsembleIssue(cfg,s,{strict:true}),{actor:'One',evidence:'ensemble-count-unavailable'})
 assert.equal(requiredBurstEnsembleIssue(cfg,s),null) // legacy no native proof
})

test('existing Itto source requires all four actual casts without optional support fallback',async()=>{
 const {withAuditedBurstCadence}=await import('../../libs/gi/team-optimizer-core/required-burst-cadence.mjs')
 const {availableRotations}=await import('../../libs/gi/team-optimizer-core/sim-adapter.mjs')
 const p=profile('RbwfzgQmJp6q')
 assert.equal(p.requiredBursts,undefined)
 const updated=withAuditedBurstCadence(p)
 assert.equal(updated.body,p.body)
 assert.deepEqual(updated.requiredBursts,{AratakiItto:1,Xilonen:1,Furina:1,Yelan:1})
 assert.equal(withAuditedBurstCadence({...p,id:'custom-itto'}).requiredBursts,undefined)
 const all=availableRotations({characters:p.members.map(key=>({key,constellation:0})),weapons:[]},null,p.members)
 assert.deepEqual(all.find(x=>x.id===p.id).requiredBursts,updated.requiredBursts)
 assert.ok(!all.some(x=>x.id===p.id+'-support-q-ready'))
})

test('the final sweep accepts the same audited tail policy used by the native adapter',()=>{
 for(const [id,frames] of audits){
  const p=withVerifiedTerminalSettlement(profile(id))
  const seed=254123,rounds=2,targetLevel=100,targetResistance=.1
  const simulation={supported:true,profileId:p.id,rounds,seed,targetLevel,targetResistance,dps:100,iterations:96,tailWaitPolicy:frames+'f',
   roundProof:{schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:String(seed),configSha256:'a'.repeat(64),
    failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[{index:0,markerTrials:96,combatTrials:96},{index:1,markerTrials:96,combatTrials:96}]}}
  assert.equal(finalTailPolicy(p),frames+'f',id)
  assert.equal(sweepEvidence({rotation:p,simulation},96,{seed,rounds,targetLevel,targetResistance}),true,id)
  assert.equal(sweepEvidence({rotation:p,simulation:{...simulation,iterations:24}},24,{seed,rounds,targetLevel,targetResistance}),true,id)
 }
})
test('exact custom replay retains audited terminal tail; arbitrary custom rotation cannot extend the cap',()=>{
 const gearTypes={Lyney:'HuntersBow',Fischl:'HuntersBow',Mona:'ApprenticesNotes',Columbina:'ApprenticesNotes',Chevreuse:'BeginnersProtector',Nicole:'ApprenticesNotes'}
 for(const id of ['bw8MqrfHjWqH','pQfTHHM8mTcr']){
  const base=withVerifiedTerminalSettlement(profile(id))
  const same={...base,kind:'custom',baseId:base.id}
  const edited={...same,id:'custom-local',body:base.body+' wait(1);'}
  assert.equal(terminalSettlementFrames(same),300)
  assert.equal(finalTailPolicy(same),'300f')
  assert.equal(terminalSettlementFrames(edited),null)
  assert.equal(terminalSettlementFrames({...same,baseId:'source-unrelated'}),null)
  assert.equal(terminalSettlementFrames({...same,id:'source-random'}),null)
  const members=base.members,inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:1,skill:1,burst:1}})),artifacts:[],weapons:members.map((k,i)=>({id:'wp'+i,key:gearTypes[k],level:1,ascension:0,refinement:1}))}
  const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:[null,null,null,null,null]}]))
  const args={inventory,loadout,members,rounds:2,iterations:96}
  const original=buildSimConfig({...args,fixedProfile:base}), replay=buildSimConfig({...args,fixedProfile:same})
  assert.equal(original.supported,true,original.reason)
  assert.equal(replay.supported,true,replay.reason)
  assert.equal(replay.config,original.config)
  assert.equal(replay.tailWaitPolicy,'300f')
 }
})
