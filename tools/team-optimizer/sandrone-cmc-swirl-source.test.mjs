import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {sandCmcKqmRow,sandCmcKqmId,sandCmcKqmBody,checksSandCmcKqm,sandCmcWindowBursts,provesSandCmcKqm} from '../../libs/gi/team-optimizer-core/sourced-sandrone-cmc-swirl.mjs'
const m=sandCmcKqmRow.members,id='source-'+sandCmcKqmId,characters=m.map(k=>({key:k,constellation:6}))
test('source roster and exact separate two-CA KQM/Mobalytics adaptation',()=>{
 assert.equal(findTeams({characters,carry:'Sandrone',locked:m.slice(1)}).teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id);assert.equal(p.body,sandCmcKqmBody)
 assert.deepEqual(p.requiredBursts,{TravelerCryo:.75,Sandrone:1})
 assert.equal(p.settleFrames,78)
 assert.equal((p.body.match(/sandrone charge\[beams=3\],skill/g)||[]).length,2)
 assert.match(p.body,/travelercryo skill; if i>0 { travelercryo attack,charge,burst; }/)
 assert.equal(checksSandCmcKqm(p,p.body),true)
 assert.equal(checksSandCmcKqm(p,p.body+' sandrone charge;'),false)
 for(const n of [2,3,4,5,6])assert.deepEqual(sandCmcWindowBursts(p,n,p.requiredBursts),{TravelerCryo:(n-1)/n,Sandrone:1})
 assert.equal(sandCmcWindowBursts({...p,id:'different'},3,p.requiredBursts),p.requiredBursts)
})
test('native proof rejects plain beams, missed final Q and nonenhanced Traveler attacks',()=>{
 const a=n=>({min:n,max:n,mean:n})
 const h={source_damage_instances:[{sources:{'Condensed Beam (Stellar-Swirl)':a(24),'Convective Inhibition Ray (Stellar-Swirl)':a(4)}},{},{sources:{'Charge 0 (Stellar Swirl)':a(3),'Charge 1 (Stellar Swirl)':a(3),'Frostbound Javelin (Stellar Swirl)':a(15)}}],character_actions:[{sources:{charge:a(8),burst:a(4)}},{},{sources:{charge:a(3),burst:a(3)}},{sources:{skill:a(8),attack:a(8)}}]}
 assert.ok(provesSandCmcKqm(h,m,4))
 for(const hit of ['Condensed Beam (Stellar-Swirl)','Convective Inhibition Ray (Stellar-Swirl)']){let q=structuredClone(h);q.source_damage_instances[0].sources[hit].min--;assert.equal(provesSandCmcKqm(q,m,4),false)}
 let z=structuredClone(h);z.source_damage_instances[2].sources['Charge 0 (Stellar Swirl)'].min=2;assert.equal(provesSandCmcKqm(z,m,4),false)
 z=structuredClone(h);z.source_damage_instances[2].sources['Frostbound Javelin']=a(1);assert.equal(provesSandCmcKqm(z,m,4),false)
})
