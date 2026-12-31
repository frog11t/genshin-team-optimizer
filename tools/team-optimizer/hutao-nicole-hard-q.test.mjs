import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations,requiredBurstEnsembleIssue} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {withPostFallbackBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
import {withSourcedReadyFallback} from '../../libs/gi/team-optimizer-core/sourced-ready-fallback.mjs'
const source=sourceRows.find(r=>r.id==='NpWw8TkzPPDz')
const members=source.members,id='source-'+source.id
const exact={...source,kind:'curated',id}
const inv={characters:members.map(key=>({key,constellation:key==='HuTao'?1:0}))}
test('exact hard Hu Tao source admits obligatory Mona/Yelan Q without removing ready fallback',()=>{
 const p=availableRotations(inv,null,members)
 const hard=p.find(q=>q.id===id),ready=p.find(q=>q.id===id+'-support-q-ready'),originalReady=withSourcedReadyFallback(exact,'HuTao')
 assert.deepEqual(hard?.requiredBursts,{Mona:1,Yelan:1})
 assert.equal(hard.body,exact.body)
 assert.ok(ready&&originalReady)
 assert.equal(ready.body,originalReady.body)
 assert.equal(ready.requiredBursts?.Mona,undefined)
 assert.equal(ready.requiredBursts?.Yelan,undefined)
 assert.match(ready.body,/if \.mona\.burst\.ready/)
 assert.match(ready.body,/if \.yelan\.burst\.ready/)
 assert.equal(hard.requiredBursts?.Nicole,undefined)
})
test('hard gate does not reinterpret edited bodies, alternate ids, optional fallback or other rosters',()=>{
 for(const p of [{...exact,body:exact.body+' wait(1);'},{...exact,id:id+'-other'},{...exact,members:[...members].reverse()},withSourcedReadyFallback(exact,'HuTao')])assert.strictEqual(withPostFallbackBurstCadence(p),p)
})
test('four casts with hidden wait fail exact hard source, legitimate full Q cadence passes',()=>{
 const p=withPostFallbackBurstCadence(exact),cfg={members,rounds:4,requiredBursts:p.requiredBursts}
 const build=(who,max)=>{const s={character_actions:members.map(()=>({sources:{burst:{min:4,mean:4}}})),failed_actions:members.map(()=>({insufficient_energy:{max:0}}))};s.failed_actions[members.indexOf(who)].insufficient_energy.max=max;return s}
 for(const actor of ['Mona','Yelan'])assert.deepEqual(requiredBurstEnsembleIssue(cfg,build(actor,1.766),{strict:true}),{actor,evidence:'hidden-energy-wait'})
 assert.equal(requiredBurstEnsembleIssue(cfg,build('Mona',0),{strict:true}),null)
})
