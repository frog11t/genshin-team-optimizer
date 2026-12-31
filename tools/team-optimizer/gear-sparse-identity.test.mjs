import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const team=['Neuvillette','Furina','Fischl','Jean']
const weapons=['PrototypeAmber','FavoniusSword','FavoniusWarbow','SacrificialSword'].map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:1}))
const flower={id:'f,]"null',slotKey:'flower',rarity:5,level:20,mainStatKey:'hp',setKey:'MarechausseeHunter',substats:[{key:'critRate_',value:13.6}]}
const good={characters:team.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts:[flower]}
const options={fixedWeapons:Object.fromEntries(team.map((t,i)=>[t,weapons[i].id])),allowPartialArtifacts:true,seedLayouts:false,beamWidth:128,maxBuilds:32}
test('one physical flower can belong to any one of the four people or nobody in sparse search',()=>{
 const orig=JSON.stringify(good)
 const get=inv=>searchGear(inv,team,options).builds.map(({assignments:a})=>{
  assert.deepEqual(checkAssignment(a,team,{allowPartial:true}),[])
  const owners=team.filter(k=>a[k].artifactIds.includes(flower.id))
  assert(owners.length<=1)
  return owners[0]??null
 })
 const first=get(good)
 assert.deepEqual(new Set(first),new Set([...team,null]))
 assert.equal(first.length,5)
 assert.deepEqual(get(good),first)
 for(const who of team){
  const inv={...good,artifacts:[{...flower,lock:true,location:who}]}
  const result=searchGear(inv,team,{...options,respectLocks:true}).builds
  assert.deepEqual(new Set(result.map(b=>team.find(k=>b.assignments[k].artifactIds.includes(flower.id))??null)),new Set([who,null]))
 }
 assert.equal(JSON.stringify(good),orig)
})
const binary=process.env.GTO_SPARSE_GEAR_TEST_ENGINE
test('two-round native comparisons separately evaluate the same flower on HP-scaling carry and HP-scaling support',{skip:!binary},async()=>{
 const {simulateTeam}=await import('../../libs/gi/team-optimizer-core/sim-adapter.mjs')
 // Controlled test profile, not a proposed gameplay rotation.
 const profile={id:'qa-sparse-identity',kind:'custom',members:team,active:'neuvillette',body:'furina skill; neuvillette skill, charge; fischl skill; jean skill; wait(300);'}
 const builds=searchGear(good,team,options).builds
 const dps={}
 for(const who of ['Neuvillette','Furina']){
  const row=builds.find(b=>b.assignments[who].artifactIds.includes(flower.id))
  assert.ok(row,who)
  const r=await simulateTeam({inventory:good,members:team,loadout:row.assignments,fixedProfile:profile,rounds:2,iterations:96,seed:4162,executable:binary,audit:true,requireNativeRoundProof:true})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96);assert.equal(r.roundProof.complete,true)
  assert.ok(r.dps>0,r.dps);dps[who]=r.dps
 }
 assert.notEqual(dps.Neuvillette,dps.Furina)
})
