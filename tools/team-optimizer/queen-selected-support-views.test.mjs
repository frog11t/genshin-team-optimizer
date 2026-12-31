import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {buildSimConfig,availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
import {honorDionaRows} from '../../libs/gi/team-optimizer-core/sourced-anastasya-diona-honor.mjs'
import {mzQueenQiCmcRows} from '../../libs/gi/team-optimizer-core/sourced-mizuki-queen-qiqi-cmc.mjs'
const cases=[
 {selected:'Diona',row:honorDionaRows.find(r=>r.id==='anastasya-honor-yae-odette-diona-hybrid-e')},
 {selected:'Anastasya',row:mzQueenQiCmcRows.find(r=>r.id==='mizuki-queen-qi-cmc-mzq')}
]
const weaponKeys={Anastasya:'HuntersBow',YaeMiko:'ApprenticesNotes',Odette:'DullBlade',Diona:'HuntersBow',YumemizukiMizuki:'ApprenticesNotes',Qiqi:'DullBlade',TravelerCryo:'DullBlade'}
function fixture({row,selected},con){
 const members=row.members,view=[selected,...members.filter(k=>k!==selected)]
 const inventory={characters:members.map(key=>({key,constellation:key===selected?con:key==='Diona'?6:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'w'+i,key:weaponKeys[key],level:1,ascension:0,refinement:1,location:key})),artifacts:[]}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
 return {inventory,loadout,members,view}
}
for(const c of cases)test(c.row.id+' selected view preserves exact source and native gate, no invented Burst or extra roster',()=>{
 for(const con of [0,6])for(const rounds of [2,4]){
  const {inventory,loadout,members,view}=fixture(c,con),id='source-'+c.row.id
  const original=builtinRotations(inventory,members).find(p=>p.id===id),chosen=builtinRotations(inventory,view).filter(p=>stellarSupportOrigin(p)?.sourceId===id)
  assert.ok(original);assert.equal(chosen.length,1)
  const aliases=builtinRotations(inventory,view).filter(p=>stellarSupportOrigin(p));assert.equal(aliases.length,1)
  assert.equal(findTeams({characters:inventory.characters,carry:c.selected,locked:view.slice(1)}).teams.length,1)
  const args={inventory,loadout,rounds,iterations:96}
  const a=buildSimConfig({...args,members,fixedProfile:original}),b=buildSimConfig({...args,members:view,fixedProfile:chosen[0]})
  assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason)
  assert.equal(b.config,a.config);assert.deepEqual(b.members,members);assert.deepEqual(b.requiredBursts,a.requiredBursts)
  assert.deepEqual(b.honorDionaSource,a.honorDionaSource);assert.equal(b.requireMzQueenQiCmc,a.requireMzQueenQiCmc)
  assert.deepEqual(b.travelerTraining,a.travelerTraining)
  if(c.selected==='Diona'){
   assert.ok(b.honorDionaSource);assert.equal(b.honorDionaSource.q,false);assert.equal(b.requiredBursts.Diona,undefined)
   assert.equal(availableRotations(inventory,null,view).filter(p=>p.id.startsWith(chosen[0].id)).length,1)
  }else{
   assert.ok(b.requireMzQueenQiCmc);assert.ok(b.travelerTraining)
   assert.equal(b.requiredBursts.Anastasya,1);assert.equal(b.requiredBursts.TravelerCryo,1)
   assert.match(chosen[0].body,/anastasya swap;$/)
  }
 }
})
test('both source views reuse one bounded canonical search with physical locks/pins, no duplicate gear lane',()=>{
 for(const c of cases){
  const {inventory,loadout,members,view}=fixture(c,6),options={respectLocks:true,allowBorrow:false,protectedCharacters:['Fischl'],fixedWeapons:{[members[0]]:'w0'}}
  let calls=0
  const search=(_i,order,o)=>{++calls;assert.deepEqual(order,members);assert.equal(o.respectLocks,true);assert.equal(o.allowBorrow,false);assert.strictEqual(o.protectedCharacters,options.protectedCharacters);assert.equal(o.fixedWeapons[members[0]],'w0');return {builds:[{assignments:loadout},{assignments:loadout}]}}
  const ds=proposeSelectedSupportSourceGear(inventory,view,search,{options});assert.equal(calls,1);assert.equal(ds.length,1);assert.equal(ds[0].assignments,loadout)
 }
})
