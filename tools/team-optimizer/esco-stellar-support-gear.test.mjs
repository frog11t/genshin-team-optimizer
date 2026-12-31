import {test} from 'node:test';import assert from 'node:assert/strict'
import {proposeEscoStellarSupportGear,escoStellarSupportProfile,preservesEscoStellarCadence,escoStellarGearSource} from '../../libs/gi/team-optimizer-core/esco-stellar-support-gear.mjs'
import {sandEscoNicoleRows} from '../../libs/gi/team-optimizer-core/sourced-sandrone-esco-nicole.mjs'
const m=sandEscoNicoleRows[2].members,sl=['flower','plume','sands','goblet','circlet'],set='TenacityOfTheMillelith'
const p={id:'source-'+sandEscoNicoleRows[2].id,body:sandEscoNicoleRows[2].body,members:m}
const inventory={artifacts:sl.map((slotKey,i)=>({id:'owned'+i,slotKey,setKey:set,mainStatKey:['hp','atk','atk_','cryo_dmg_','critRate_'][i],rarity:5,level:20,substats:[]}))}
const a=Object.fromEntries(m.map(c=>[c,{weaponId:c+'-weapon',artifactIds:sl.map((_,i)=>c+i),sets:{},stats:{}}]))
const row={members:m,rotation:p,assignments:a,simulation:{burstCasts:{Sandrone:2,Escoffier:2,Nicole:0}}}
const changed={...a,Escoffier:{...a.Escoffier,artifactIds:inventory.artifacts.map(x=>x.id),sets:{[set]:5}}}
test('exact source and all physical constraints, including user set locks, are mandatory',()=>{
 const fail=()=>{throw Error('unexpected search')}
 assert.ok(escoStellarSupportProfile(p,m))
 assert.ok(!escoStellarSupportProfile(p,['Sandrone','YaeMiko','Qiqi','Nicole']))
 assert.deepEqual(proposeEscoStellarSupportGear(inventory,{...row,rotation:{...p,body:p.body+' escoffier burst;'}},fail),[])
 assert.deepEqual(proposeEscoStellarSupportGear(inventory,row,fail,{options:{requiredSets:{Escoffier:'GoldenTroupe'}}}),[])
 assert.deepEqual(proposeEscoStellarSupportGear(inventory,row,fail,{options:{fixedWeapons:{Nicole:'other'}}}),[])
 assert.deepEqual(proposeEscoStellarSupportGear({artifacts:inventory.artifacts.slice(0,3)},row,fail),[])
 assert.deepEqual(proposeEscoStellarSupportGear({artifacts:inventory.artifacts.map(x=>({...x,lock:true,location:'Bennett'}))},row,fail,{options:{respectLocks:true}}),[])
})
test('only real slot IDs, fixed weapon and 4pc Tenacity proposals survive; teammates stay unchanged',()=>{
 const before=JSON.stringify([inventory,row]),moved={...changed,Nicole:{...a.Nicole,weaponId:'wrong'}},wrong={...changed,Escoffier:{...changed.Escoffier,artifactIds:['fake',...changed.Escoffier.artifactIds.slice(1)]}},underSet={...changed,Escoffier:{...changed.Escoffier,sets:{}}}
 const found=proposeEscoStellarSupportGear(inventory,row,(_i,roster,o)=>{
  assert.deepEqual(roster,m)
  assert.equal(o.requiredSets.Escoffier,set)
  for(const c of m){
   assert.equal(o.fixedWeapons[c],a[c].weaponId)
   if(c!=='Escoffier')assert.deepEqual(Object.values(o.fixedArtifacts[c]),a[c].artifactIds)
  }
  return {builds:[{assignments:wrong},{assignments:moved},{assignments:underSet},{assignments:changed}]}
 })
 assert.equal(found.length,1);assert.equal(found[0].gearSource,escoStellarGearSource);assert.deepEqual(found[0].assignments.Nicole,a.Nicole)
 assert.equal(JSON.stringify([inventory,row]),before)
})
test('strict finalists may not lose an actual optional-Q cast or accept missing burst accounting',()=>{
 assert.ok(preservesEscoStellarCadence(row,row))
 assert.ok(!preservesEscoStellarCadence({simulation:{burstCasts:{...row.simulation.burstCasts,Escoffier:1}}},row))
 assert.ok(!preservesEscoStellarCadence({simulation:{burstCasts:{...row.simulation.burstCasts,Sandrone:1.99}}},row))
 assert.ok(!preservesEscoStellarCadence({simulation:{burstCasts:{Sandrone:2,Escoffier:2}}},row))
})

test('Honor Esco exact source gate and paid Q cutoff are independently enforced',async()=>{
 const {honorFlexRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-honor-flex.mjs')
 for(const r of honorFlexRows){
  const p={id:'source-'+r.id,body:r.body,members:r.members}
  assert.equal(escoStellarSupportProfile(p,r.members),r.members.includes('Escoffier'))
  assert.ok(!escoStellarSupportProfile(p,m))
  assert.ok(!escoStellarSupportProfile({...p,body:r.body+' escoffier burst;'},r.members))
 }
 const r=honorFlexRows.find(x=>x.members.includes('Escoffier')),prior={members:r.members,simulation:{burstCasts:{Anastasya:4,Odette:0,YaeMiko:0,Escoffier:2}}}
 assert.ok(preservesEscoStellarCadence(prior,prior))
 for(const c of ['Anastasya','Escoffier'])assert.ok(!preservesEscoStellarCadence({...prior,simulation:{burstCasts:{...prior.simulation.burstCasts,[c]:0}}},prior))
 assert.ok(!preservesEscoStellarCadence({...prior,simulation:{burstCasts:{Anastasya:4,Odette:0,Escoffier:2}}},prior))
})
