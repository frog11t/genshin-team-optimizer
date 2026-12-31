import test from 'node:test';import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {stellarSupportOrigin,stellarSupportGearSources} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
const m=['YumemizukiMizuki','Odette','YaeMiko','Qiqi'],root='source-guide-cross-mizuki-odette-yae-qiqi',keys=['MagicGuide','DullBlade','MagicGuide','DullBlade']
const inv=cs=>({characters:m.map(key=>({key,level:90,ascension:6,constellation:key==='Qiqi'?cs:0,talent:{auto:9,skill:9,burst:9}})),weapons:keys.map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1})),artifacts:[]})
const assignment=(ids=false)=>Object.fromEntries(m.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>ids?k+j:null)}]))
test('Qiqi C6 gives three exact source views under every support; actual E-only stays at C0, never fabricates C6',()=>{
 for(const who of m.slice(1)){
  const members=[who,...m.filter(k=>k!==who)],ids=stellarSupportGearSources(members).filter(x=>x.sourceId.startsWith(root));assert.equal(ids.length,3)
  for(const cs of [0,6]){const inventory=inv(cs),view=builtinRotations(inventory,members).filter(x=>ids.some(d=>d.id===x.id));assert.equal(view.length,cs===6?3:1);assert.equal(findTeams({characters:inventory.characters,carry:who,locked:members.slice(1)}).teams.length,1)
   const base=builtinRotations(inventory,m),loadout=assignment()
   for(const p of view){const o=base.find(x=>x.id===stellarSupportOrigin(p)?.sourceId);assert.ok(o);const a=buildSimConfig({inventory,loadout,members:m,fixedProfile:o,rounds:4,iterations:96}),b=buildSimConfig({inventory,loadout,members,fixedProfile:p,rounds:4,iterations:96});assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason);assert.equal(a.config,b.config);assert.deepEqual(a.requiredBursts,b.requiredBursts);assert.equal(a.tailWaitPolicy,'180f');assert.equal(a.tailWaitPolicy,b.tailWaitPolicy);assert.equal(p.carryRole,'driver')}
   const conditional=conditionalBuiltinRotations(inventory,members).filter(x=>ids.some(d=>d.id===x.id));assert.equal(conditional.length,cs===0&&who!=='Qiqi'?2:0);for(const p of conditional)assert.deepEqual(p.unmetConstellations,[{character:'Qiqi',current:0,required:6}])
  }
 }
})
test('three source variants share one physical candidate search, not three identical gear beams',()=>{const selected=['Qiqi',...m.slice(0,3)],a=assignment(true),calls=[];const found=proposeSelectedSupportSourceGear(inv(6),selected,(_i,order,opts)=>{calls.push(opts);assert.deepEqual(order,m);return{builds:[{assignments:a},{assignments:a}]}},{options:{respectLocks:true}});assert.equal(calls.length,1);assert.equal(found.length,3);assert.ok(found.every(x=>x.assignments===a));assert.equal(new Set(found.map(x=>x.sourceId)).size,3)})
