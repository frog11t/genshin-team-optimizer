import test from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {getCarryCapability} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {danicaPrydwenAlyoshaRows,danicaPrydwenAlyoshaId} from '../../libs/gi/team-optimizer-core/sourced-danica-prydwen-alyosha.mjs'
import {fixture} from './cycle2-recovery-rotation-fixture.mjs'
const row=danicaPrydwenAlyoshaRows[0], members=row.members,id='source-'+danicaPrydwenAlyoshaId
test('Danica source exact order, C0 support and auto C2 branch',()=>{
 const f=fixture(members),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 assert.equal(sourceRows.filter(r=>r.id===row.id).length,1)
 assert.equal(sourceRows.filter(r=>r.carry===row.carry&&r.members.slice().sort().join('|')===members.slice().sort().join('|')).length,1)
 assert.ok(findTeams({characters:f.inventory.characters,carry:row.carry,locked:members.slice(1),excluded:[],limit:Infinity}).teams.length)
 assert.ok(p);assert.equal(p.source,row.link);assert.equal(p.body,row.body)
 assert.equal(getCarryCapability('Danica',f.inventory).automatic,true)
 assert.equal(getCarryCapability('Danica',{characters:members.filter(k=>k!=='Alyosha').map(key=>({key,constellation:6}))}).automatic,false)
 assert.deepEqual(row.requiresConstellations,{})
 assert.deepEqual(p.requiredBursts,row.requiredBursts)
 assert.equal(buildSimConfig({...f,profileId:id,fixedProfile:p}).supported,true)
})
for(const cons of [{},{Danica:2,Alyosha:6,YaeMiko:1}])test('Danica two independent native seeds '+JSON.stringify(cons),{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const f=fixture(members,cons),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 for(const seed of [819229,72619]){
  const r=await simulateTeam({...f,profileId:id,fixedProfile:p,executable:process.env.GTO_TEST_NATIVE,seed,rounds:4,iterations:96,audit:true,requireNativeRoundProof:true,timeoutMs:35000})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96)
  assert.equal(r.burstCasts.Danica,4);assert.equal(r.burstCasts.Alyosha,4)
  const d=r.detail.ensemble.characters.find(x=>x.key==='Danica')
  assert.equal(d.damageInstances.filter(a=>a.key.startsWith('Will to Purge')).reduce((a,b)=>a+b.value,0),20)
  console.log(JSON.stringify({team:row.id,cons,seed,dps:r.dps,qualified:r.roundProof.qualifiedTrials}))
 }
})
