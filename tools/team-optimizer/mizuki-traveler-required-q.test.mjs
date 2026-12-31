import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {withRequiredBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
import {requiredBurstEnsembleIssue} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {ENGINE_ACTORS} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
import {mizukiTravelerWindowBursts} from '../../libs/gi/team-optimizer-core/sourced-mizuki-vodyanitsa-20261226.mjs'
import {stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'

const hardIds=['traveler-diona','odette-traveler-prydwen','other-traveler-diona-sucrose','other-traveler-qiqi-sucrose'].map(x=>'guide-mizuki-vodya-'+x)
const aliasIds=[
 ...['vodyanitsa','odette','travelercryo'].map(x=>'stellar-as-'+x+'-'+hardIds[1]),
 'qiqi-selected-'+hardIds[3],
]
const candidates=[...hardIds,...aliasIds]
const row=id=>sourceRows.find(x=>x.id===id)

test('Mizuki exact hard-Q rotations and selected support views require Cryo Traveler Q in each round',()=>{
 for(const id of candidates){
  const r=row(id)
  assert.ok(r,id)
  assert.deepEqual(r.requiredBursts,{TravelerCryo:1},id)
  const inv={characters:r.members.map(key=>({key,constellation:key==='Diona'||key==='TravelerCryo'?6:0}))}
  const p=builtinRotations(inv,r.members).find(x=>x.id==='source-'+id)
  assert.deepEqual(p?.requiredBursts,{TravelerCryo:1},id)
  const body=withRequiredBurstCadence(p.body,p.requiredBursts,ENGINE_ACTORS,218)
  assert.match(body,/go-team-q-short:TravelerCryo/,id)
  assert.doesNotMatch(body,/go-team-q-short:(Diona|YumemizukiMizuki|Odette|Qiqi|Sucrose)/,id)
 }
 assert.deepEqual(row(hardIds[2]).requiresConstellations,{Diona:6})
})

test('First-round setup and optional-Q sources are not converted into mandatory every-round Q',()=>{
 const optional='guide-mizuki-vodya-odette-traveler'
 for(const id of [optional,...['vodyanitsa','odette','travelercryo'].map(x=>'stellar-as-'+x+'-'+optional)]){
  const sourceRow=row(id)
  assert.equal(sourceRow?.requiredBursts?.TravelerCryo,0.75,id)
  assert.match(sourceRow.body,/if i>0 \{ travelercryo attack,charge,burst; \}/)
  const inv={characters:sourceRow.members.map(key=>({key,constellation:key==='TravelerCryo'?6:0}))}
  const profile=builtinRotations(inv,sourceRow.members).find(p=>p.id==='source-'+id)
  assert.ok(profile,id)
  const origin=stellarSupportOrigin(profile)
  const exact=origin?{...profile,id:origin.sourceId,members:origin.order}:profile
  for(const rounds of [2,3,4,5,6,12])
   assert.equal(mizukiTravelerWindowBursts(exact,rounds)?.TravelerCryo,(rounds-1)/rounds,id)
  assert.doesNotMatch(withRequiredBurstCadence(profile.body,profile.requiredBursts,ENGINE_ACTORS,218),/go-team-q-short:TravelerCryo/)
  assert.equal(mizukiTravelerWindowBursts({...exact,body:exact.body+' wait(1);'},2)?.TravelerCryo,0.75,id)
 }
 for(const id of ['guide-mizuki-vodya-odette-diona','guide-mizuki-vodya-odette-diona-enhanced','guide-mizuki-vodya-odette-qiqi']){
  assert.equal(row(id)?.requiredBursts?.TravelerCryo,undefined,id)
 }
})

test('Completed bursts are not sufficient when hard-Q energy wait delays the authored rotation',()=>{
 const r=row(hardIds[0]),members=r.members, i=members.indexOf('TravelerCryo')
 const cfg={members,rounds:4,requiredBursts:r.requiredBursts}
 const make=wait=>{const stats={character_actions:members.map(()=>({sources:{}})),failed_actions:members.map(()=>({insufficient_energy:{max:0}}))};stats.character_actions[i].sources.burst={min:4,mean:4};stats.failed_actions[i].insufficient_energy.max=wait;return stats}
 assert.deepEqual(requiredBurstEnsembleIssue(cfg,make(5.25),{strict:true}),{actor:'TravelerCryo',evidence:'hidden-energy-wait'})
 assert.equal(requiredBurstEnsembleIssue(cfg,make(0),{strict:true}),null)
})
