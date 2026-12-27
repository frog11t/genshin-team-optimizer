import test from 'node:test'
import assert from 'node:assert/strict'
import {cynoMityaRows,proposeCynoMityaGear} from '../../libs/gi/team-optimizer-core/sourced-cyno-mitya.mjs'
import {builtinRotations,conditionalBuiltinRotations,sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
const inventory=(members,c)=>({characters:members.map(key=>({key,constellation:key==='Cyno'?c:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]})
test('Cyno exact sourced EQ and QE orders distinct; only demonstrated C1 extension is gated',()=>{
 for(const row of cynoMityaRows){const id='source-'+row.id,m=row.members
  for(const c of [0,1,6]){const inv=inventory(m,c),ok=c>0||!row.requiresConstellations
   assert.equal(builtinRotations(inv,m).some(p=>p.id===id),ok)
   assert.equal(availableRotations(inv,null,m).some(p=>p.id===id),ok)
   assert.equal(conditionalBuiltinRotations(inv,m).some(p=>p.id===id),false)
   assert.equal(sourcedRosters('Cyno',inv.characters).some(r=>m.every(k=>r.members.includes(k))),ok)
   assert.equal(findTeams({characters:inv.characters,carry:'Cyno',locked:m.slice(1)}).teams.length,ok?1:0)
   if(ok){const p=availableRotations(inv,null,m).find(p=>p.id===id);assert.equal(p.body,row.body);assert.equal(p.source,row.link);assert.deepEqual(p.requiredBursts,row.requiredBursts)}
  }
 }
})
test('only exact eligible source gets bounded SSC ER draft; no physical lock override',()=>{
 const [a,b]=cynoMityaRows.map(r=>r.members),calls=[];const gear=(i,ms,opts)=>{calls.push(opts);return {builds:[]}}
 const policy={respectLocks:true,fixedWeapons:{Cyno:'keep'}}
 assert.deepEqual(proposeCynoMityaGear(inventory(a,0),a,gear,{options:policy}),[])
 assert.equal(calls.length,1);assert.deepEqual(calls[0].profiles.Cyno.mainStats.goblet,['atk_','eleMas']);assert.equal(calls[0].profiles.Cyno.weights.enerRech_,2.5);assert.equal(calls[0].respectLocks,true);assert.deepEqual(calls[0].fixedWeapons,policy.fixedWeapons)
 assert.deepEqual(proposeCynoMityaGear(inventory(b,0),b,gear),[])
 assert.equal(calls.length,1)
 assert.deepEqual(proposeCynoMityaGear(inventory(b,1),b,gear),[])
 assert.equal(calls.length,2)
})
