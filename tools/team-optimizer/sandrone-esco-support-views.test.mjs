import test from 'node:test'
import assert from 'node:assert/strict'
import {sandEscoNicoleRows} from '../../libs/gi/team-optimizer-core/sourced-sandrone-esco-nicole.mjs'
import {sandEscoRow} from '../../libs/gi/team-optimizer-core/sourced-sandrone-prydwen.mjs'
import {stellarSupportOrigin,stellarSupportGearSources} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
const weapons={Sandrone:'FavoniusGreatsword',YaeMiko:'FavoniusCodex',Escoffier:'FavoniusLance',Nicole:'FavoniusCodex',Alyosha:'FavoniusLance'}
const inv=(m,c={})=>({characters:m.map(key=>({key,level:90,ascension:6,constellation:c[key]??0,talent:{auto:9,skill:9,burst:9}})),weapons:m.map((key,i)=>({key:weapons[key],id:'w'+i,level:90,ascension:6,refinement:1})),artifacts:[]})
const load=(m,arts=false)=>Object.fromEntries(m.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>arts?k+j:null)}]))
for(const r of [...sandEscoNicoleRows,sandEscoRow])test('canonical Esco source preserved under scoped owner support only: '+r.id,()=>{
 const m=r.members,who=r===sandEscoRow?'Alyosha':'Nicole',selected=[who,...m.filter(k=>k!==who)],id='source-'+r.id
 for(const sc of [0,1,4,6]){
  const inventory=inv(m,{...r.requiresConstellations,Sandrone:sc}),p=builtinRotations(inventory,selected).find(x=>stellarSupportOrigin(x)?.sourceId===id),o=builtinRotations(inventory,m).find(x=>x.id===id);assert.ok(p&&o);assert.equal(p.carryRole,'driver');assert.equal(p.body,o.body);assert.equal(p.source,o.source)
  const opts={inventory,loadout:load(m),rounds:4,iterations:96},a=buildSimConfig({...opts,members:m,fixedProfile:o}),b=buildSimConfig({...opts,members:selected,fixedProfile:p});assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason);assert.equal(a.config,b.config);assert.deepEqual(a.requiredBursts,b.requiredBursts);assert.equal(a.tailWaitPolicy,b.tailWaitPolicy)
  if(r===sandEscoRow){assert.equal(p.swapDelayFrames,30);assert.match(b.config,/swap_delay=30/);assert.equal(b.sandEscoGate,true);assert.deepEqual(b.requiredBursts,{Alyosha:1,Sandrone:1});assert.equal(b.tailWaitPolicy,sc>=4?'93f':'78f')}
  else assert.equal(b.requireSandEscoNicoleHits,true)
  assert.equal(findTeams({characters:inventory.characters,carry:who,locked:selected.slice(1)}).teams.length,1)
 }
 for(const x of m.filter(k=>k!==who&&k!=='Sandrone'))assert.ok(!stellarSupportGearSources([x,...m.filter(k=>k!==x)]).some(d=>d.sourceId===id))
})
test('Prydwen Alyosha-selected view keeps the real C6/C1 minima; only missing ally Yae C1 may be conditional',()=>{const m=sandEscoRow.members,selected=['Alyosha',...m.filter(k=>k!=='Alyosha')],id=stellarSupportGearSources(selected).find(r=>r.sourceId==='source-'+sandEscoRow.id).id
 const noYae=inv(m,{Alyosha:6,YaeMiko:0}),low=inv(m,{Alyosha:5,YaeMiko:1}),good=inv(m,{Alyosha:6,YaeMiko:1})
 assert.ok(!builtinRotations(noYae,selected).some(p=>p.id===id));assert.deepEqual(conditionalBuiltinRotations(noYae,selected).find(p=>p.id===id)?.unmetConstellations,[{character:'YaeMiko',current:0,required:1}]);assert.ok(!builtinRotations(low,selected).some(p=>p.id===id));assert.ok(!conditionalBuiltinRotations(low,selected).some(p=>p.id===id));assert.ok(builtinRotations(good,selected).some(p=>p.id===id))
})
test('four Nicole Esco source orders share only one canonical owned gear draft search; no separate copied expensive lane',()=>{const m=sandEscoNicoleRows[0].members,selected=['Nicole',...m.filter(k=>k!=='Nicole')],a=load(m,true),calls=[];const out=proposeSelectedSupportSourceGear(inv(m),selected,(_i,order,opts)=>{calls.push(opts);assert.deepEqual(order,m);return{builds:[{assignments:a},{assignments:a}]}},{options:{respectLocks:true}});assert.equal(calls.length,1);assert.equal(out.length,4);assert.equal(new Set(out.map(x=>x.sourceId)).size,4);assert.ok(out.every(x=>x.assignments===a))})
