import test from 'node:test'
import assert from 'node:assert/strict'
import {conductChoices,getConductProfile,exactConduct,provesConduct,conductDrafts,rankConductDrafts} from '../../libs/gi/team-optimizer-core/sandrone-conduct-picker.mjs'
import {runSourceGear} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const m=['Sandrone','YaeMiko','Odette','Alyosha'],ids=conductChoices.map(c=>c.id)
const characters=m.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:8,skill:8,burst:8}})),inventory={characters,artifacts:[],weapons:[]}
test('two independent guides, different start, exact mandatory Q and 3+3+3 beams; no ordinary search changes',()=>{
 const [p,q]=ids.map(id=>getConductProfile(id,m))
 assert.match(p.body,/^yaemiko skill:3; odette skill:2;/);assert.match(q.body,/^odette skill:2; yaemiko skill:3;/)
 for(const a of [p,q]){assert.ok(exactConduct(a));assert.equal((a.body.match(/charge\[beams=3\]/g)??[]).length,3)
  assert.deepEqual(a.requiredBursts,{Alyosha:1,Sandrone:1});assert.ok(!exactConduct({...a,body:a.body+' extra'}))}
 assert.ok(!exactConduct({}));assert.deepEqual(getConductProfile(ids[0],[...m].reverse()).members,m)
 assert.ok(conductChoices.every(c=>c.anySelected===true));assert.equal(getConductProfile(ids[0],['YaeMiko','Sandrone','Odette','Diona']),null)
 assert.equal(getConductProfile('unknown',m),null)
 assert.ok(!availableRotations(inventory,null,m).some(a=>ids.includes(a.id)))
})
test('minimum AND maximum of the normal beam and Burst ray across the ensemble; no credit for C6 extra hits',()=>{
 const stats=(min,max,q)=>({source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':{min,max},'Convective Inhibition Ray (Stellar-Conduct)':{min:q,max:4},'Condensed Cluster Beam (Stellar-Conduct)':{min:360,max:360}}}]})
 assert.ok(provesConduct(stats(36,36,4),m,4))
 for(const args of [[35,36,4],[36,37,4],[36,36,3]])assert.ok(!provesConduct(stats(...args),m,4))
})
const assignment=n=>Object.fromEntries(m.map(k=>[k,{weaponId:n+k,artifactIds:[1,2,3,4,5].map(i=>n+k+i)}]))
test('bounded physical drafts, duplicates rejected, pins/locks unchanged and original bag untouched',()=>{
 const real=assignment('a'),bad=assignment('x');bad.Odette.artifactIds=bad.Alyosha.artifactIds
 const opts={respectLocks:true,fixedWeapons:{Sandrone:real.Sandrone.weaponId}},before=JSON.stringify(inventory),calls=[]
 const out=conductDrafts(inventory,m,(_i,_m,o)=>{calls.push(o);return {builds:[{assignments:real},{assignments:real},{assignments:bad}] }},opts)
 assert.equal(out.length,1);assert.equal(calls.length,3);assert.ok(calls.every(o=>o.respectLocks&&o.fixedWeapons===opts.fixedWeapons));assert.equal(calls[1].profiles.Alyosha.weights.enerRech_,5)
 assert.equal(calls[1].profiles.Sandrone.weights.enerRech_,3);assert.equal(JSON.stringify(inventory),before)
})
const ctx={rounds:2,targetLevel:100,targetResistance:.1,seed:254123}
const prof=getConductProfile(ids[0],m)
const result=(dps=100)=>({...ctx,supported:true,method:'gcsim',profileId:prof.id,tailWaitPolicy:'49f',iterations:96,dps,cumulativePeak:{dps},memberDps:{Sandrone:60,YaeMiko:20,Alyosha:5,Odette:15},
 roundProof:{schema:'optimizer-round-proof/v1',complete:true,qualifiedTrials:96,trials:96,seed:String(ctx.seed),configSha256:'a'.repeat(64),failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}})
test('proof + role: highest eligible score only; reject stale seed/target/profile, no silent promotion to ordinary ranking',async()=>{
 const examples=[{...result(900),seed:1},{...result(800),targetLevel:90},{...result(700),profileId:ids[1]},result(120),{...result(130),memberDps:{Sandrone:18,YaeMiko:70,Odette:10,Alyosha:2}}]
 let i=0
 const r=await rankConductDrafts({profile:prof,members:m,objective:'average',context:ctx,drafts:examples.map((_,j)=>({assignments:assignment(String(j))})),simulate:()=>examples[i++]})
 assert.equal(r.verified,2);assert.equal(r.tried,5);assert.equal(r.selected.score,130);assert.equal(r.selected.role,'other');assert.ok(!('results' in r))
})
test('API rejects injected source/body/force-proof and mismatched ownership or roster, even before sim availability',async()=>{
 const b={inventory,mode:'gear',carry:m[0],locked:m.slice(1),guideId:ids[0]}
 for(const extra of [{guideId:'__proto__'},{fixedProfile:prof},{body:prof.body},{customRotation:{members:m}},{requireNativeRoundProof:false},{mode:'search'},{locked:['Odette','Alyosha','Diona']},{carry:'Odette',locked:['Sandrone','YaeMiko','Diona']},{carry:'Odette',locked:['Sandrone','YaeMiko','YaeMiko']}])
  await assert.rejects(()=>runSourceGear({...b,...extra},{modules:{}}))
 await assert.rejects(()=>runSourceGear(b,{modules:{sim:{},gear:{},teams:{}}}),/совместимого/)
})

test('selected support guide uses canonical Sandrone gear and actor order, then scores the actual selected support role',async()=>{
 const selected=['YaeMiko','Odette','Sandrone','Alyosha'],gear=assignment('a'),calls=[]
 const modules={teams:{findTeams:o=>{assert.equal(o.carry,'Sandrone');assert.deepEqual(o.locked,m.slice(1));return {teams:[{members:m,roles:{}}]}}},
  gear:{searchGear:(_i,order)=>{assert.deepEqual(order,m);return {builds:[{assignments:gear}]}}},sim:{
   hasNativeRoundProof:async()=>true,supportsSeed:async()=>true,hasMemoryReserve:()=>true,
   simulateTeam:async o=>{calls.push(o);assert.deepEqual(o.members,m);assert.deepEqual(o.fixedProfile.members,m);assert.equal(o.requireNativeRoundProof,true);return result()}
  }}
 const r=await runSourceGear({inventory,mode:'gear',carry:selected[0],locked:selected.slice(1),guideId:ids[0],objective:'average',rounds:2},{executable:'mock',modules})
 assert.equal(calls.length,1);assert.deepEqual(r.selected.members,selected);assert.deepEqual(r.selected.rotation.members,m);assert.equal(r.selected.role,'other');assert.equal(r.verified,1)
 assert.equal(getConductProfile(ids[0],selected).body,prof.body)
 assert.ok(!availableRotations(inventory,null,selected).some(a=>ids.includes(a.id)))
})
