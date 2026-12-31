import test from 'node:test';import assert from 'node:assert/strict'
import {sandCmcKqmRow} from '../../libs/gi/team-optimizer-core/sourced-sandrone-cmc-swirl.mjs'
import {sandCmcGearProfile,proposeSandCmcSwirlEnergy,proposeSandCmcSwirlMixed,preservesSandCmcMixedCadence,sandCmcEnergyGearSource,sandCmcMixedGearSource} from '../../libs/gi/team-optimizer-core/sandrone-cmc-swirl-gear.mjs'
const m=sandCmcKqmRow.members,sl=['flower','plume','sands','goblet','circlet'],shadow='DisenchantmentInDeepShadow',night='NightOfTheSkysUnveiling'
const p={id:'source-'+sandCmcKqmRow.id,body:sandCmcKqmRow.body,members:m}
const mkArt=(id,slotKey,setKey,i)=>({id,slotKey,setKey,rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][i],substats:[]})
const a=Object.fromEntries(m.map(c=>[c,{weaponId:c+'w',artifactIds:sl.map((_,i)=>c+i),sets:{[shadow]:4},stats:{}}]))
const original=sl.flatMap((s,i)=>m.map(c=>mkArt(c+i,s,shadow,i)))
const newArts=sl.flatMap((s,i)=>[shadow,night].map(k=>mkArt(k+i,s,k,i)))
const weapons=m.map(c=>({id:c+'w',key:c==='Sandrone'?'AThousandBlazingSuns':c==='Sucrose'?'FavoniusCodex':'FavoniusSword',level:90,ascension:6,refinement:1}))
weapons.push({id:'sac',key:'SacrificialFragments',level:90,ascension:6,refinement:5})
const inventory={weapons,artifacts:[...original,...newArts]}
const row={members:m,rotation:p,assignments:a,simulation:{burstCasts:{Sandrone:4,Odette:2,TravelerCryo:3,Sucrose:2}}}
const energy={...a,Sucrose:{...a.Sucrose,weaponId:'sac'}}
const ids=[shadow+'0',night+'1',shadow+'2',night+'3',shadow+'4']
const mixed={...energy,Sandrone:{...a.Sandrone,artifactIds:ids,sets:{[shadow]:3,[night]:2}}}
test('exact canonical SSw roster and source profile required; no forced set overriding',()=>{
 const fail=()=>{throw Error('unexpected search')}
 assert.ok(sandCmcGearProfile(p,m))
 assert.deepEqual(proposeSandCmcSwirlEnergy(inventory,{...row,rotation:{...p,body:p.body+' sandrone burst;'}},fail),[])
 assert.deepEqual(proposeSandCmcSwirlMixed(inventory,row,fail,{options:{requiredSets:{Sandrone:shadow}}}),[])
 assert.deepEqual(proposeSandCmcSwirlMixed(inventory,{...row,members:['Sandrone','Odette','YaeMiko','Sucrose']},fail),[])
})
test('energy recovery verifies all physical IDs and respects each caller pin',()=>{
 const invalid={...energy,Sucrose:{...energy.Sucrose,weaponId:'imagined'}}
 const found=proposeSandCmcSwirlEnergy(inventory,row,(_i,roster,o)=>{
  assert.deepEqual(roster,m);assert.equal(o.profiles.Sandrone.weights.enerRech_,1);assert.equal(o.profiles.Sucrose.weights.enerRech_,2)
  return {builds:[{assignments:invalid},{assignments:energy}]}
 })
 assert.equal(found.length,1);assert.equal(found[0].gearSource,sandCmcEnergyGearSource)
 assert.deepEqual(proposeSandCmcSwirlEnergy(inventory,row,()=>({builds:[{assignments:energy}]}),{options:{fixedWeapons:{Sucrose:a.Sucrose.weaponId}}}),[])
 assert.deepEqual(proposeSandCmcSwirlEnergy({weapons:weapons.map(w=>w.id==='sac'?{...w,lock:true,location:'Mona'}:w),artifacts:inventory.artifacts},row,()=>({builds:[{assignments:energy}]}),{options:{respectLocks:true}}),[])
})
test('mixed proposal keeps fixed teammates and all weapons and never claims nonexistent Blizzard',()=>{
 const start={...row,assignments:energy},seen=[]
 const wrong={...mixed,Sandrone:{...mixed.Sandrone,artifactIds:['fake',...ids.slice(1)]}}
 const moved={...mixed,Odette:{...a.Odette,weaponId:'bad'}}
 const found=proposeSandCmcSwirlMixed(inventory,start,(_i,roster,o)=>{
  seen.push(o.requiredSets.Sandrone)
  for(const c of m){assert.equal(o.fixedWeapons[c],energy[c].weaponId);if(c!=='Sandrone')assert.deepEqual(Object.values(o.fixedArtifacts[c]),energy[c].artifactIds)}
  return {builds:[{assignments:wrong},{assignments:moved},{assignments:mixed}]}
 })
 assert.ok(seen.length);assert.ok(seen.every(k=>Array.isArray(k)&&k.includes(night)))
 assert.equal(found.length,1);assert.equal(found[0].gearSource,sandCmcMixedGearSource)
 assert.deepEqual(found[0].assignments.Sucrose,energy.Sucrose)
 const changed={...mixed,Sandrone:{...mixed.Sandrone,artifactIds:[...ids.slice(0,4),'imagined']}}
 assert.deepEqual(proposeSandCmcSwirlMixed(inventory,start,()=>({builds:[{assignments:changed}]})),[])
})
test('mixed strict finalist must retain paid mandatory and optional cadence on matched physical party',()=>{
 assert.ok(preservesSandCmcMixedCadence(row,row))
 assert.ok(!preservesSandCmcMixedCadence({simulation:{burstCasts:{...row.simulation.burstCasts,Sandrone:3}}},row))
 assert.ok(!preservesSandCmcMixedCadence({simulation:{burstCasts:{...row.simulation.burstCasts,Sucrose:1}}},row))
})
