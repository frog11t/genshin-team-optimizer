import test from 'node:test'
import assert from 'node:assert/strict'
import {mizukiVodyanitsaRows} from '../../libs/gi/team-optimizer-core/sourced-mizuki-vodyanitsa-20261226.mjs'
import {stellarSupportOrigin,stellarSupportGearSources} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
const groups=[['guide-mizuki-vodya-odette-diona','guide-mizuki-vodya-odette-diona-enhanced'],['guide-mizuki-vodya-odette-traveler','guide-mizuki-vodya-odette-traveler-prydwen']].map(ids=>ids.map(id=>mizukiVodyanitsaRows.find(r=>r.id===id)))
const fixture=(members,c6=true)=>({characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Diona'&&c6?6:0,talent:{auto:9,skill:9,burst:9}})),weapons:['MagicGuide','MagicGuide','DullBlade',members.includes('Diona')?'HuntersBow':'DullBlade'].map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1})),artifacts:[]})
const make=(members,p='a')=>Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[1,2,3,4,5].map(j=>p+i+j)}]))
test('every exposed profile preserves exact canonical config incl. optional burst cadence, role and source order',()=>{
 for(const rows of groups){const m=rows[0].members,inventory=fixture(m),loadout=Object.fromEntries(m.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
  const original=builtinRotations(inventory,m).filter(p=>rows.some(r=>'source-'+r.id===p.id));assert.equal(original.length,2)
  for(const who of m.slice(1)){
   const selected=[who,...m.filter(k=>k!==who)],aliases=builtinRotations(inventory,selected).filter(p=>original.some(o=>stellarSupportOrigin(p)?.sourceId===o.id))
   assert.equal(aliases.length,2,who);assert.equal(findTeams({characters:inventory.characters,carry:who,locked:selected.slice(1)}).teams.length,1)
   for(const p of aliases){const origin=stellarSupportOrigin(p),base=original.find(x=>x.id===origin.sourceId)
    const cfg=buildSimConfig({inventory,members:m,loadout,fixedProfile:base,rounds:4,iterations:96}),next=buildSimConfig({inventory,members:selected,loadout,fixedProfile:p,rounds:4,iterations:96})
    assert.ok(cfg.supported,cfg.reason);assert.ok(next.supported,next.reason);assert.equal(next.config,cfg.config,who)
    for(const k of ['source','body','steps','active','requiredBursts','distance','settleFrames'])assert.deepEqual(p[k],base[k],k)
    assert.equal(p.carryRole,'driver');assert.deepEqual(origin.order,m);assert.ok(stellarSupportGearSources(selected).includes(origin))
   }
  }
 }
})
test('two Diona C6 source gates remain conditional only when Diona is an ally; never fake C6 on selected Diona',()=>{
 const m=groups[0][0].members,inventory=fixture(m,false)
 for(const who of m.slice(1)){
  const selected=[who,...m.filter(k=>k!==who)],ids=stellarSupportGearSources(selected).map(r=>r.id)
  assert.equal(ids.length,2);assert.equal(builtinRotations(inventory,selected).filter(p=>ids.includes(p.id)).length,0)
  const conditional=conditionalBuiltinRotations(inventory,selected).filter(p=>ids.includes(p.id));assert.equal(conditional.length,who==='Diona'?0:2)
  for(const p of conditional)assert.deepEqual(p.unmetConstellations,[{character:'Diona',current:0,required:6}])
 }
})
test('shared physical search once, preserve both profiles, lock/pin options, and no repeated work per profile',()=>{
 for(const rows of groups){const m=rows[0].members,who='Odette',selected=[who,...m.filter(k=>k!==who)],valid=make(m),bad=make(m,'b');bad.Odette.artifactIds=bad.Vodyanitsa.artifactIds
  const opts={respectLocks:true,fixedWeapons:{Odette:'w2'},fixedArtifacts:{Odette:{flower:'a21'}}};let calls=0
  const candidates=proposeSelectedSupportSourceGear(fixture(m),selected,(_i,order,o)=>{calls++;assert.deepEqual(order,m);assert.equal(o.respectLocks,true);assert.equal(o.fixedWeapons,opts.fixedWeapons);assert.equal(o.fixedArtifacts,opts.fixedArtifacts);return {builds:[{assignments:valid},{assignments:valid},{assignments:bad}]}},{options:opts})
  assert.equal(calls,1);assert.equal(candidates.length,2);assert.ok(candidates.every(r=>r.assignments===valid));assert.deepEqual(candidates.map(r=>r.sourceId).sort(),stellarSupportGearSources(selected).map(r=>r.id).sort())
 }
})
