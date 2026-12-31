import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {automaticCarries,sourcedRosters,builtinRotations,getCarryCapability} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const expected={Nicole:['guide-varka-venti-nicole-bennett','guide-varka-prune-nicole-bennett'],Xilonen:['69MChrBgdDz8','KLFtfPP6WLWB']}
for(const [carry,ids] of Object.entries(expected))test(carry+' selected exposes two existing rosters without changing authored behavior',()=>{
 assert.ok(automaticCarries.includes(carry))
 // Preserve both original legacy aliases. The new bounded Nicole roster
 // belongs to a different verified source family and must not erase these.
 const entries=sourceRows.filter(r=>r.carry===carry&&r.id.startsWith(carry.toLowerCase()+'-selected-'));assert.equal(entries.length,2)
 for(const id of ids){
  const base=sourceRows.find(r=>r.id===id&&r.carry!==carry&&r.members.includes(carry))
  const row=entries.find(r=>r.id===carry.toLowerCase()+'-selected-'+id)
  assert.ok(base);assert.ok(row);assert.equal(row.role,'driver');assert.equal(row.members[0],carry)
  assert.deepEqual(row.members.slice(1),base.members.filter(k=>k!==carry))
  for(const k of ['body','active','moves','source','link','author','requiredBursts','requiresConstellations','maxRounds','settleFrames','distance','gearCoverage','chooserSourceOnly'])
   assert.deepEqual(row[k],base[k],k)
  const inv={characters:row.members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:[]}
  const p=builtinRotations(inv,row.members).find(p=>p.id==='source-'+row.id)
  assert.ok(p);assert.equal(p.body,base.body);assert.equal(p.carryRole,'driver')
  assert.ok(availableRotations(inv,null,row.members).some(q=>q.id===p.id))
  assert.equal(getCarryCapability(carry,inv).role,'driver')
  assert.ok(sourcedRosters(carry,inv.characters).some(r=>r.members.every(k=>row.members.includes(k))))
 }
})

import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
test('only four exact selected-support rows reserve original carry-first physical gear candidates',()=>{
 for(const [carry,ids] of Object.entries(expected)){
  for(const sourceId of ids){
   const base=sourceRows.find(r=>r.id===sourceId&&r.carry!==carry&&r.members.includes(carry))
   const selected=[carry,...base.members.filter(k=>k!==carry)]
   const assignments=Object.fromEntries(selected.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+j)}]))
   const opts={respectLocks:true,fixedWeapons:{[carry]:'w0'},fixedArtifacts:{[carry]:{flower:'a00'}}},calls=[]
   const d={assignments,score:1}
   const search=(inv,order,options)=>{calls.push({order,options});return {builds:[d,d]}}
   const out=proposeSelectedSupportSourceGear({},selected,search,{options:opts})
   assert.equal(out.length,1)
   assert.equal(out[0].sourceId,'source-'+carry.toLowerCase()+'-selected-'+sourceId)
   assert.deepEqual(calls[0].order,base.members)
   assert.deepEqual(calls[0].options.fixedWeapons,opts.fixedWeapons)
   assert.deepEqual(calls[0].options.fixedArtifacts,opts.fixedArtifacts)
   assert.equal(calls[0].options.respectLocks,true)
   assert.equal(calls[0].options.maxBuilds,4)
   assert.equal(out[0].assignments,assignments)
   assert.equal(proposeSelectedSupportSourceGear({},base.members,search).length,0)
   assert.equal(proposeSelectedSupportSourceGear({},[carry,'Klee','Furina','Jean'],search).length,0)
   assert.equal(calls.length,1)
  }
 }
})
