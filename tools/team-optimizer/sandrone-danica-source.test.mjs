import test from 'node:test'
import assert from 'node:assert/strict'
import {sandroneDanicaId,sandroneDanicaSource,proposeSandroneDanicaGear} from '../../libs/gi/team-optimizer-core/sourced-sandrone-danica.mjs'
import {sourcedRosters,builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
const members=['Sandrone','Odette','Alyosha','Danica']
const keys=['DullBlade','FavoniusSword','FavoniusLance','FavoniusGreatsword']
const weapons=keys.map((key,i)=>({id:'w'+i,key,location:members[i],level:90,ascension:6,refinement:5}))
const inventory=(c=0)=>({characters:members.map(key=>({key,constellation:key==='Alyosha'?c:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts:[]})
test('exact sourced Danica entry added without relaxing generic invalid rotation or inventing a C6 gate',()=>{
 for(const c of [0,1,6]){
  const inv=inventory(c)
  assert.ok(sourcedRosters('Sandrone',inv.characters).some(r=>members.every(x=>r.members.includes(x))))
  assert.ok(findTeams({characters:inv.characters,carry:'Sandrone',locked:members.slice(1)}).teams.length===1)
  const p=availableRotations(inv,null,members).find(p=>p.id===sandroneDanicaId)
  assert.ok(p);assert.equal(p.source,sandroneDanicaSource)
  assert.deepEqual(p.requiredBursts,{Danica:1,Alyosha:1,Sandrone:1})
  assert.equal(p.body,'if i==0 { danica skill; } odette skill:2; alyosha skill,burst; danica burst; sandrone skill,charge[frames=181],skill,burst,charge[frames=181],skill,charge[frames=181],skill;')
  assert.equal(conditionalBuiltinRotations(inv,members).length,0)
  assert.deepEqual(generatedProfiles(members,{inventory:inv,loadout:{}}),[])
  assert.ok(!availableRotations({...inv,characters:inv.characters.filter(x=>x.key!=='Danica')},null,members).some(p=>p.id===sandroneDanicaId))
 }
})
test('bounded exact roster reserve requires owned legal weapons and cannot use a conflicting explicit lock',()=>{
 const records=[];const gear=(inv,ms,opts)=>{records.push({inv,ms,opts});return {builds:[]}}
 assert.deepEqual(proposeSandroneDanicaGear(inventory(1),members,gear),[])
 assert.equal(records.length,1);assert.deepEqual(records[0].opts.fixedWeapons,{Danica:'w3',Alyosha:'w2',Odette:'w1'})
 assert.equal(records[0].opts.profiles.Danica.weights.enerRech_,5)
 assert.deepEqual(proposeSandroneDanicaGear(inventory(0),members,gear),[])
 assert.equal(records.length,3);assert.equal(records[2].opts.profiles.Alyosha.weights.enerRech_,10)
 const locked=inventory(6);locked.weapons=weapons.map(x=>x.id==='w3'?{...x,location:'Noelle',lock:true}:x)
 assert.deepEqual(proposeSandroneDanicaGear(locked,members,gear,{options:{respectLocks:true}}),[])
 assert.deepEqual(proposeSandroneDanicaGear(inventory(6),members,gear,{options:{fixedWeapons:{Danica:'w0'}}}),[])
 assert.deepEqual(proposeSandroneDanicaGear(inventory(6),['Sandrone','Odette','YaeMiko','Danica'],gear),[])
 assert.equal(records.length,3)
})
