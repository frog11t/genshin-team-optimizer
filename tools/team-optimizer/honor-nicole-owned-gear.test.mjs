import test from 'node:test';import assert from 'node:assert/strict'
import {honorFlexRows} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor-flex.mjs'
import {honorNicoleGearProfile,proposeHonorNicoleGear,honorNicoleGearSource} from '../../libs/gi/team-optimizer-core/honor-nicole-owned-gear.mjs'
const source=honorFlexRows.find(r=>r.id==='anastasya-honor-yae-odette-nicole-hybrid-e'),m=source.members,carry=m[0],p={id:'source-'+source.id,members:m,body:source.body},set='DisenchantmentInDeepShadow',sl=['flower','plume','sands','goblet','circlet']
const mk=(prefix,owner)=>sl.map((slotKey,i)=>({id:prefix+i,slotKey,setKey:set,mainStatKey:['hp','atk','atk_','atk_','critRate_'][i],rarity:5,level:20,substats:[],location:owner}))
const ordinary=mk('a',carry),alt=mk('b',carry)
const aqua={id:'aqua',key:'AquaSimulacra',level:90,ascension:6,refinement:1,location:carry},harp={id:'harp',key:'SkywardHarp',level:90,ascension:6,refinement:1,location:'Ororon',lock:true}
const a=Object.fromEntries(m.map(c=>[c,{weaponId:c===carry?aqua.id:c+'w',artifactIds:c===carry?ordinary.map(x=>x.id):sl.map((_,i)=>c+i),sets:c===carry?{[set]:5}:{},stats:c===carry?{enerRech_:38}:{}}]))
const row={members:m,rotation:p,assignments:a},inventory={artifacts:[...ordinary,...alt],weapons:[aqua,harp]}
const candidate=(weapon,er=57)=>({...a,[carry]:{...a[carry],weaponId:weapon,artifactIds:alt.map(x=>x.id),stats:{enerRech_:er}}})
test('only exact no-Q Honor hybrid source with real carry set and known ER can trigger',()=>{
 const fail=()=>{throw Error('unexpected gear search')}
 for(const r of honorFlexRows){
  const profile={id:'source-'+r.id,body:r.body,members:r.members}
  assert.equal(honorNicoleGearProfile(profile,r.members),r===source)
  assert.ok(!honorNicoleGearProfile({...profile,body:r.body+' nicole burst;'},r.members))
 }
 assert.deepEqual(proposeHonorNicoleGear(inventory,{...row,rotation:{...p,body:'wrong'}},fail),[])
 assert.deepEqual(proposeHonorNicoleGear(inventory,row,fail,{options:{requiredSets:{[carry]:'Other'}}}),[])
 assert.deepEqual(proposeHonorNicoleGear(inventory,{...row,assignments:{...a,[carry]:{...a[carry],stats:{}}}},fail),[])
})
test('three complete proposals at most, greater physical carry ER only; lock and pinned teammates remain exact',()=>{
 const before=JSON.stringify([row,inventory]),seen=[]
 const found=proposeHonorNicoleGear(inventory,row,(_i,roster,o)=>{
  seen.push(o);assert.deepEqual(roster,m)
  assert.equal(o.requiredSets[carry],set)
  for(const c of m.slice(1)){
   assert.deepEqual(Object.values(o.fixedArtifacts[c]),a[c].artifactIds)
   assert.equal(o.fixedWeapons[c],a[c].weaponId)
  }
  const weapon=o.fixedWeapons[carry]
  const noEr=candidate(weapon,38),moved={...candidate(weapon),Odette:{...a.Odette,weaponId:'bad'}},fake={...candidate(weapon),[carry]:{...candidate(weapon)[carry],artifactIds:['fake',...alt.slice(1).map(x=>x.id)]}}
  return {builds:[{assignments:noEr},{assignments:moved},{assignments:fake},{assignments:candidate(weapon)}]}
 })
 assert.equal(seen.length,3)
 assert.equal(found.length,2)
 assert.deepEqual(found.map(x=>x.assignments[carry].weaponId),[aqua.id,harp.id])
 assert.ok(found.every(x=>x.gearSource===honorNicoleGearSource))
 assert.equal(JSON.stringify([row,inventory]),before)
 const simple=(_i,_m,o)=>({builds:[{assignments:candidate(o.fixedWeapons[carry])}]})
 assert.deepEqual(proposeHonorNicoleGear(inventory,row,simple,{options:{respectLocks:true}}).map(x=>x.assignments[carry].weaponId),[aqua.id])
 assert.deepEqual(proposeHonorNicoleGear(inventory,row,simple,{options:{fixedArtifacts:{[carry]:{flower:ordinary[0].id}}}}),[])
 assert.deepEqual(proposeHonorNicoleGear(inventory,row,simple,{options:{fixedWeapons:{[carry]:aqua.id}}}).map(x=>x.assignments[carry].weaponId),[aqua.id])
 assert.deepEqual(proposeHonorNicoleGear(inventory,row,()=>{throw Error('unexpected search')},{options:{fixedWeapons:{Odette:'foreign'}}}),[])
})
