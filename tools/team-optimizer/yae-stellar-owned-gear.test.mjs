import test from 'node:test';import assert from 'node:assert/strict'
import {honorNoDanicaRow} from '../../libs/gi/team-optimizer-core/sourced-anastasya-yae-alyosha.mjs'
import {proposeYaeStellarOwnedGear,yaeStellarSourceProfile,yaeStellarOwnedGearSource,preservesYaeStellarCadence} from '../../libs/gi/team-optimizer-core/yae-stellar-owned-gear.mjs'
const m=honorNoDanicaRow.members,sl=['flower','plume','sands','goblet','circlet'],shadow='DisenchantmentInDeepShadow'
const inventory={artifacts:sl.map((slotKey,i)=>({id:'owned'+i,slotKey,setKey:shadow,mainStatKey:['hp','atk','atk_','atk_','critRate_'][i],rarity:5,level:20,substats:[]})),weapons:[
{id:'YaeMikow',key:'TheWidsith',level:90,ascension:6,refinement:5,location:'YaeMiko'},
{id:'sig',key:'ReliquaryOfTruth',level:90,ascension:6,refinement:1,location:'YumemizukiMizuki',lock:true}]}
const a=Object.fromEntries(m.map(c=>[c,{weaponId:c+'w',artifactIds:sl.map((_,i)=>c+i),sets:{},stats:{}}]))
const p={id:'source-'+honorNoDanicaRow.id,body:honorNoDanicaRow.body,members:m}
const row={members:m,rotation:p,assignments:a,simulation:{burstCasts:{Anastasya:4,YaeMiko:0,Odette:0,Alyosha:4}}}
const changed={...a,YaeMiko:{...a.YaeMiko,artifactIds:inventory.artifacts.map(x=>x.id),sets:{[shadow]:5}}}
test('only exact source and real role locks may enter',()=>{
 const fail=()=>{throw Error('unexpected search')}
 assert.ok(yaeStellarSourceProfile(p,m))
 assert.deepEqual(proposeYaeStellarOwnedGear(inventory,{...row,rotation:{...p,body:p.body+' yaemiko burst;'}},fail),[])
 assert.deepEqual(proposeYaeStellarOwnedGear(inventory,{...row,members:['Anastasya','YaeMiko','Odette','Mitya']},fail),[])
 assert.deepEqual(proposeYaeStellarOwnedGear(inventory,row,fail,{options:{requiredSets:{YaeMiko:'GoldenTroupe'}}}),[])
 assert.deepEqual(proposeYaeStellarOwnedGear(inventory,row,fail,{options:{fixedWeapons:{Odette:'other'}}}),[])
 assert.deepEqual(proposeYaeStellarOwnedGear(inventory,row,fail,{options:{fixedWeapons:{YaeMiko:'wrong'}}}),[])
})
test('actual locked Reliquary is never borrowed, fixed allies stay exact, nonowned artifact and illegal two EM mains rejected',()=>{
 const before=JSON.stringify([row,inventory]),seen=[]
 const found=proposeYaeStellarOwnedGear(inventory,row,(_i,roster,o)=>{
  seen.push(o);assert.deepEqual(m,roster);assert.equal(o.fixedWeapons.YaeMiko,a.YaeMiko.weaponId)
  for(const c of m.filter(c=>c!=='YaeMiko')){
   assert.equal(o.fixedWeapons[c],a[c].weaponId)
   assert.deepEqual(Object.values(o.fixedArtifacts[c]),a[c].artifactIds)
  }
  const wrong={...changed,YaeMiko:{...changed.YaeMiko,artifactIds:['fake',...changed.YaeMiko.artifactIds.slice(1)]}},moved={...changed,Odette:{...a.Odette,weaponId:'bad'}}
  return {builds:[{assignments:wrong},{assignments:moved},{assignments:changed,score:1}]}
 },{options:{respectLocks:true}})
 assert.ok(seen.length);assert.equal(found.length,1);assert.equal(found[0].gearSource,yaeStellarOwnedGearSource);assert.equal(found[0].assignments.YaeMiko.roleProfile.role,'auxiliary')
 assert.equal(JSON.stringify([row,inventory]),before)
 const em={...inventory,artifacts:inventory.artifacts.map(x=>['sands','goblet'].includes(x.slotKey)?{...x,mainStatKey:'eleMas'}:x)}
 assert.deepEqual(proposeYaeStellarOwnedGear(em,row,()=>({builds:[{assignments:changed,score:1}]}),{options:{respectLocks:true}}),[])
})
test('source candidate preserves all real paid bursts',()=>{
 assert.ok(preservesYaeStellarCadence(row,row))
 assert.ok(!preservesYaeStellarCadence({simulation:{burstCasts:{...row.simulation.burstCasts,Alyosha:3}}},row))
 assert.ok(!preservesYaeStellarCadence({simulation:{burstCasts:{Anastasya:4,YaeMiko:0,Odette:0}}},row))
})

test('only the two canonical Sandrone Nicole sources extend the Yae roster gate',async()=>{
 const {sandNicoleRows}=await import('../../libs/gi/team-optimizer-core/sourced-sandrone-nicole-qq.mjs')
 const {sandEscoNicoleRows}=await import('../../libs/gi/team-optimizer-core/sourced-sandrone-esco-nicole.mjs')
 for(const r of [...sandNicoleRows,...sandEscoNicoleRows]){
   const profile={id:'source-'+r.id,members:r.members,body:r.body}
   assert.ok(yaeStellarSourceProfile(profile,r.members))
   assert.ok(!yaeStellarSourceProfile(profile,m))
   assert.ok(!yaeStellarSourceProfile({...profile,body:r.body+' yaemiko burst;'},r.members))
 }
 const profile={id:'source-'+sandEscoNicoleRows[0].id,members:sandEscoNicoleRows[0].members,body:sandEscoNicoleRows[0].body}
 assert.ok(!yaeStellarSourceProfile(profile,sandNicoleRows[0].members))
 assert.ok(!yaeStellarSourceProfile(p,sandEscoNicoleRows[0].members))
})

test('canonical Queen/Qiqi Honor sources extend the Yae role only when the body and roster are exact',async()=>{
 const {honorQiqiRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-qiqi-honor.mjs')
 for(const r of honorQiqiRows){
   const p={id:'source-'+r.id,members:r.members,body:r.body}
   assert.ok(yaeStellarSourceProfile(p,r.members))
   assert.ok(!yaeStellarSourceProfile(p,m))
   assert.ok(!yaeStellarSourceProfile({...p,body:r.body+' yaemiko burst;'},r.members))
 }
})

test('exact Honor Esco rows and only the energy-recovered hybrid Nicole row are eligible for Yae',async()=>{
 const {honorFlexRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-honor-flex.mjs')
 for(const r of honorFlexRows){
  const p={id:'source-'+r.id,body:r.body,members:r.members}
  assert.equal(yaeStellarSourceProfile(p,r.members),r.members.includes('Escoffier')||r.id==='anastasya-honor-yae-odette-nicole-hybrid-e')
  assert.ok(!yaeStellarSourceProfile(p,m))
  assert.ok(!yaeStellarSourceProfile({...p,body:r.body+' yaemiko burst;'},r.members))
  assert.ok(!yaeStellarSourceProfile(p,honorFlexRows.find(x=>x.members[3]!==r.members[3]).members))
 }
})

test('exact CMC Queen/Odette/Yae source extends Yae roles only for the canonical proved Traveler roster',async()=>{
 const {cmcQueenYaeRows}=await import('../../libs/gi/team-optimizer-core/sourced-cmc-queen-odette-yae.mjs')
 for(const r of cmcQueenYaeRows){
   const p={id:'source-'+r.id,members:r.members,body:r.body}
   assert.ok(yaeStellarSourceProfile(p,r.members));assert.ok(!yaeStellarSourceProfile(p,m))
   assert.ok(!yaeStellarSourceProfile({...p,body:r.body+' yaemiko burst;'},r.members))
   assert.ok(!yaeStellarSourceProfile(p,['TravelerCryo','YaeMiko','Odette','Diona']))
 }
})
