import test from 'node:test'
import assert from 'node:assert/strict'
import {wrioMityaRows,proposeWrioMityaGear} from '../../libs/gi/team-optimizer-core/sourced-wrio-mitya.mjs'
import {builtinRotations,conditionalBuiltinRotations,sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
const inventory=(members,c)=>({characters:members.map(key=>({key,constellation:key==='Wriothesley'?c:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]})
test('three exact Prydwen C1 extension sources require selected carry C1; no hypothetical carry diagnostic',()=>{
 for(const row of wrioMityaRows){const id='source-'+row.id,m=row.members
  for(const c of [0,1,6]){const inv=inventory(m,c)
   assert.equal(builtinRotations(inv,m).some(p=>p.id===id),c>=1)
   assert.equal(availableRotations(inv,null,m).some(p=>p.id===id),c>=1)
   assert.equal(conditionalBuiltinRotations(inv,m).some(p=>p.id===id),false)
   assert.equal(sourcedRosters('Wriothesley',inv.characters).some(r=>m.every(k=>r.members.includes(k))),c>=1)
   const t=findTeams({characters:inv.characters,carry:'Wriothesley',locked:m.slice(1)})
   assert.equal(t.teams.length,c>=1?1:0)
   if(c>=1){const p=availableRotations(inv,null,m).find(p=>p.id===id);assert.equal(p.body,row.body);assert.equal(p.source,row.link);assert.ok(!p.body.includes('wriothesley burst'))}
  }
 }
})
test('only exact Odetteless Mitya source reserves SSC ATK/EM goblet candidate; no C0 or unrelated change',()=>{
 const m=wrioMityaRows[1].members,calls=[];const gear=(i,ms,opts)=>{calls.push(opts);return {builds:[]}}
 assert.deepEqual(proposeWrioMityaGear(inventory(m,1),m,gear,{options:{respectLocks:true}}),[])
 assert.equal(calls.length,1);assert.deepEqual(calls[0].profiles.Wriothesley.mainStats.goblet,['atk_','eleMas']);assert.equal(calls[0].profiles.Wriothesley.weights.enerRech_,0);assert.equal(calls[0].respectLocks,true)
 assert.deepEqual(proposeWrioMityaGear(inventory(m,0),m,gear),[])
 const other=wrioMityaRows[0].members;assert.deepEqual(proposeWrioMityaGear(inventory(other,1),other,gear),[])
 assert.equal(calls.length,1)
})
