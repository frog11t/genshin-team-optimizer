import test from 'node:test'
import assert from 'node:assert/strict'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {weaponDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
const members=['TravelerCryo','Odette','Furina','Bennett']
const w=(id,level,ascension,refinement,rest={})=>({id,key:'ExaiphanesBlade',level,ascension,refinement,location:'',...rest})
async function selected(swords){
 const probe=[],stop=new Error('travelers non-R5 challenger reached')
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:swords,artifacts:[]}
 const deps={modules:{teams:{findTeams:()=>({teams:[{members}],warnings:[]})},sim:{},rotations:{},gear:{
  searchGear(_inv,_team,opts){
   if(Object.hasOwn(opts.fixedWeapons??{},members[0])){probe.push(opts.fixedWeapons[members[0]]);throw stop}
   return {builds:[],diagnostics:[]}
  }
 }}}
 try{await runSearch({inventory,carry:members[0],mode:'gear',locked:members.slice(1),gearPolicy:{respectLocks:true}},deps)}
 catch(e){if(e!==stop)throw e}
 return probe
}
test('Traveler and Odette: malformed stronger Exaiphanes Blade cannot block the legal non-R5 challenger',async()=>{
 const bad=w('impossible',90,2,3), good=w('eligible',80,6,1)
 assert.ok(weaponDataIssue(bad));assert.equal(weaponDataIssue(good),null)
 assert.deepEqual(await selected([bad,good]),['eligible'])
})
test('a locked blade belonging to another wearer is never proposed when a legal alternative is owned',async()=>{
 assert.deepEqual(await selected([w('locked',90,6,4,{location:'Odette',lock:true}),w('eligible',80,6,1)]),['eligible'])
})
test('does not invent a valid blade when all copies in the input are impossible',async()=>{
 assert.deepEqual(await selected([w('invalid-level',90,2,1),w('impossible-refine',80,6,6)]),[])
})
