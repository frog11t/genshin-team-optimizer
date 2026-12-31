import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations,requiredBurstEnsembleIssue} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {withPostFallbackBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
import {withSourcedReadyFallback} from '../../libs/gi/team-optimizer-core/sourced-ready-fallback.mjs'
const sources=['hLLjpCLTWJLd','JwdwLwrDcfBp','TQpNpQ6Rh6LF'].map(id=>sourceRows.find(s=>s.id===id))
const members=['Arlecchino','Chevreuse','Nicole','Fischl']
const inv={characters:members.map(key=>({key,constellation:key==='Arlecchino'?3:key==='Chevreuse'||key==='Fischl'?6:0}))}
const hard=s=>({Nicole:1,Chevreuse:1,...s.id===sources[2].id?{Fischl:1}:{}})
for(const source of sources){
 const id='source-'+source.id,exact={...source,id,kind:'curated'}
 test(id+' exact hard Q; established Q-ready body is preserved',()=>{
  const profiles=availableRotations(inv,null,members)
  const p=profiles.find(q=>q.id===id),ready=profiles.find(q=>q.id===id+'-support-q-ready')
  const previous=withSourcedReadyFallback(exact,'Arlecchino')
  assert.equal(p.body,exact.body)
  assert.deepEqual(p.requiredBursts,hard(source))
  assert.ok(ready&&previous)
  assert.equal(ready.body,previous.body)
  assert.deepEqual(ready.requiredBursts,source===sources[2]?{Fischl:1}:previous.requiredBursts)
  assert.match(ready.body,/if \.nicole\.burst\.ready/)
  assert.match(ready.body,/if \.chevreuse\.burst\.ready/)
  if(source===sources[2])assert.match(ready.body,/fischl attack:2,burst;/)
 })
 test(id+' narrow identity and body gate',()=>{
  for(const p of [{...exact,body:exact.body+' wait(1);'},{...exact,id:id+'-other'},{...exact,members:[...members].reverse()},...(source===sources[2]?[]:[withSourcedReadyFallback(exact,'Arlecchino')])])assert.strictEqual(withPostFallbackBurstCadence(p),p)
 })
 test(id+' complete casts but hidden Q wait fail exact hard cadence',()=>{
  const cfg={members,rounds:4,requiredBursts:hard(source)}
  const build=(who,max)=>{const s={character_actions:members.map(()=>({sources:{burst:{min:4,mean:4}}})),failed_actions:members.map(()=>({insufficient_energy:{max:0}}))};s.failed_actions[members.indexOf(who)].insufficient_energy.max=max;return s}
  for(const actor of Object.keys(hard(source)))assert.deepEqual(requiredBurstEnsembleIssue(cfg,build(actor,1.3),{strict:true}),{actor,evidence:'hidden-energy-wait'})
  assert.equal(requiredBurstEnsembleIssue(cfg,build('Nicole',0),{strict:true}),null)
  if(source!==sources[2]){
   const stats=build('Nicole',0);stats.character_actions[3].sources.burst={min:2,mean:2};assert.equal(requiredBurstEnsembleIssue(cfg,stats,{strict:true}),null)
  }
 })
}

test('third Q-ready adaptation retains mandatory Fischl, unlike optional Nicole/Chevreuse',()=>{
 const source=sources[2],ready=withSourcedReadyFallback({...source,id:'source-'+source.id,kind:'curated'},'Arlecchino')
 const r=withPostFallbackBurstCadence(ready)
 assert.deepEqual(r.requiredBursts,{Fischl:1})
 const altered={...ready,body:ready.body.replace('fischl attack:2,burst;','fischl attack:2; if .fischl.burst.ready { fischl burst; }')}
 assert.strictEqual(withPostFallbackBurstCadence(altered),altered)
 const s={character_actions:members.map(()=>({sources:{burst:{min:0,mean:0}}})),failed_actions:members.map(()=>({insufficient_energy:{max:0}}))}
 s.character_actions[3].sources.burst={min:4,mean:4};s.failed_actions[3].insufficient_energy.max=20
 assert.deepEqual(requiredBurstEnsembleIssue({members,rounds:4,requiredBursts:r.requiredBursts},s,{strict:true}),{actor:'Fischl',evidence:'hidden-energy-wait'})
 s.failed_actions[3].insufficient_energy.max=0
 assert.equal(requiredBurstEnsembleIssue({members,rounds:4,requiredBursts:r.requiredBursts},s,{strict:true}),null)
})
