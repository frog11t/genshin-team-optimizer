import test from 'node:test'
import assert from 'node:assert/strict'
import {mityaSucroseRows,proposeMityaSucroseGear} from '../../libs/gi/team-optimizer-core/sourced-mitya-sucrose.mjs'
import {sourcedRosters,builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
const members=['Mitya','Odette','Valeriy','Sucrose']
const inventory=c=>({characters:members.map(key=>({key,constellation:key==='Mitya'?0:c,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]})
test('two source-authored orders, same unique roster, actual C0 allies supported without extra fabricated charge actions',()=>{
 for(const c of [0,6]){
  const inv=inventory(c)
  const rows=sourcedRosters('Mitya',inv.characters).filter(r=>members.every(k=>r.members.includes(k)))
  assert.equal(rows.length,1);assert.equal(rows[0].sourceProfiles,2)
  const t=findTeams({characters:inv.characters,carry:'Mitya',locked:members.slice(1)})
  assert.equal(t.teams.length,1)
  const profiles=availableRotations(inv,null,members)
  for(const source of mityaSucroseRows){
   const profile=profiles.find(x=>x.id==='source-'+source.id)
   assert.ok(profile);assert.equal(profile.body,source.body);assert.equal(profile.source,source.link)
   assert.deepEqual(profile.requiredBursts,{Mitya:1,Valeriy:1})
   assert.equal((profile.body.match(/mitya .*?charge/g)??[]).length,source.body.includes('mitya charge;')?2:1)
   assert.ok(!profile.body.includes('beacons=')&&!profile.body.includes('wait('))
  }
  assert.equal(conditionalBuiltinRotations(inv,members).length,0)
  assert.equal(findTeams({characters:inv.characters,carry:'Mitya',excluded:['Sucrose']}).teams.length,0)
 }
})
test('ER draft adds only bounded owned-gear trial for exact new roster; caller options retained',()=>{
 const calls=[];const gear=(inv,ms,opts)=>{calls.push({inv,ms,opts});return {builds:[]}}
 const opts={respectLocks:true,fixedWeapons:{Mitya:'keep'},profiles:{Mitya:{weights:{enerRech_:3.5,eleMas:2}}}}
 assert.deepEqual(proposeMityaSucroseGear(inventory(0),members,gear,{options:opts}),[])
 assert.equal(calls.length,1);assert.equal(calls[0].opts.profiles.Mitya.weights.enerRech_,3.5);assert.equal(calls[0].opts.profiles.Mitya.weights.eleMas,2)
 assert.equal(calls[0].opts.profiles.Valeriy.weights.enerRech_,2);assert.equal(calls[0].opts.maxBuilds,2);assert.deepEqual(calls[0].opts.fixedWeapons,opts.fixedWeapons);assert.equal(calls[0].opts.respectLocks,true)
 assert.deepEqual(proposeMityaSucroseGear(inventory(0),['Mitya','Odette','Valeriy','YaeMiko'],gear),[])
 assert.equal(calls.length,1)
})
