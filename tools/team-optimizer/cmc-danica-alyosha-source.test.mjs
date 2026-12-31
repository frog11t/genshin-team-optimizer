import test from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {cmcDanicaAlyoshaRows,cmcDanicaAlyoshaId} from '../../libs/gi/team-optimizer-core/sourced-cmc-danica-alyosha.mjs'
import {fixture} from './cycle2-recovery-rotation-fixture.mjs'
const row=cmcDanicaAlyoshaRows[0],members=row.members,id='source-'+cmcDanicaAlyoshaId
test('Cryo Traveler source explicitly repeat-E adaptation, no unsupported Guard or ally C6 gate',()=>{
 const f=fixture(members,{TravelerCryo:6}),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 assert.equal(sourceRows.filter(r=>r.id===row.id).length,1)
 assert.equal(sourceRows.filter(r=>r.carry===row.carry&&r.members.slice().sort().join('|')===members.slice().sort().join('|')).length,1)
 assert.ok(findTeams({characters:f.inventory.characters,carry:row.carry,locked:members.slice(1),excluded:[],limit:Infinity}).teams.length)
 assert.ok(p);assert.equal(p.source,row.link);assert.match(row.title,/адаптация/)
 assert.equal(p.body,row.body);assert.match(p.body,/travelercryo skill; if i==0/)
 assert.deepEqual(p.requiredBursts,row.requiredBursts)
 assert.equal(buildSimConfig({...f,profileId:id,fixedProfile:p}).supported,true)
})
for(const Alyosha of [0,6])test('Cryo Traveler repeat-E native independent seeds Alyosha C'+Alyosha,{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const f=fixture(members,{TravelerCryo:6,Alyosha}),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 for(const seed of [819229,72619]){
  const r=await simulateTeam({...f,profileId:id,fixedProfile:p,executable:process.env.GTO_TEST_NATIVE,seed,rounds:4,iterations:96,audit:true,requireNativeRoundProof:true,timeoutMs:35000})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96)
  for(const k of ['TravelerCryo','Danica','Alyosha'])assert.equal(r.burstCasts[k],4)
  const c=r.detail.ensemble.characters.find(x=>x.key==='TravelerCryo'),d=r.detail.ensemble.characters.find(x=>x.key==='Danica')
  assert.equal(c.damageInstances.filter(a=>a.key.startsWith('Frostpierce Star')).reduce((a,b)=>a+b.value,0),60)
  assert.equal(c.damageInstances.filter(a=>a.key.startsWith('Frostbound Javelin')).reduce((a,b)=>a+b.value,0),20)
  assert.equal(d.damageInstances.filter(a=>a.key.startsWith('Will to Protect')).reduce((a,b)=>a+b.value,0),3)
  console.log(JSON.stringify({team:row.id,Alyosha,seed,dps:r.dps,qualified:r.roundProof.qualifiedTrials}))
 }
})
