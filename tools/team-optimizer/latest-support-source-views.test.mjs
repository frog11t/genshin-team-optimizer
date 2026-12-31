import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
import {arleAlyoshaRow} from '../../libs/gi/team-optimizer-core/sourced-arle-alyosha-overload.mjs'
import {cmcEscoAlyoshaRows} from '../../libs/gi/team-optimizer-core/sourced-cmc-esco-alyosha.mjs'
import {mizukiCmcRow} from '../../libs/gi/team-optimizer-core/sourced-mizuki-cmc-sucrose.mjs'
const weaponKeys={Arlecchino:'BeginnersProtector',Alyosha:'BeginnersProtector',Chevreuse:'BeginnersProtector',Bennett:'DullBlade',TravelerCryo:'DullBlade',Escoffier:'BeginnersProtector',Sucrose:'ApprenticesNotes',YumemizukiMizuki:'ApprenticesNotes',Odette:'DullBlade'}
function fixture(row,selected,con=6){
 const members=row.members,view=[selected,...members.filter(k=>k!==selected)]
 const inventory={characters:members.map(key=>({key,constellation:key==='Alyosha'?con:key==='YumemizukiMizuki'?2:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({key:weaponKeys[key],id:'w'+i,refinement:1,level:1,ascension:0,location:key})),artifacts:[]}
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
 return {members,view,inventory,loadout}
}
for(const row of [arleAlyoshaRow,...cmcEscoAlyoshaRows,mizukiCmcRow]){
 const selected=row===mizukiCmcRow?'Odette':'Alyosha',id='source-'+row.id
 test(row.id+' selected-support view retains only an existing exact source, native order, odd round gate and training metadata',()=>{
  for(const rounds of [2,3,4,5])for(const con of [2,6]){
   const {inventory,loadout,members,view}=fixture(row,selected,con)
   const base=builtinRotations(inventory,members).find(p=>p.id===id),chosen=builtinRotations(inventory,view).filter(p=>stellarSupportOrigin(p)?.sourceId===id)
   assert.ok(base);assert.equal(chosen.length,1)
   assert.equal(findTeams({characters:inventory.characters,carry:selected,locked:view.slice(1)}).teams.length,1)
   const args={inventory,loadout,rounds,iterations:96}
   const a=buildSimConfig({...args,members,fixedProfile:base}),b=buildSimConfig({...args,members:view,fixedProfile:chosen[0]})
   assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason)
   assert.equal(b.config,a.config);assert.deepEqual(b.members,members)
   assert.deepEqual(b.requiredBursts,a.requiredBursts)
   assert.equal(b.arleAlyoshaGate,a.arleAlyoshaGate)
   assert.equal(b.cmcEscoAlyoshaSource,a.cmcEscoAlyoshaSource)
   assert.equal(b.mizukiCmcGate,a.mizukiCmcGate)
   assert.deepEqual(b.travelerTraining,a.travelerTraining)
   if(row===arleAlyoshaRow){assert.ok(b.arleAlyoshaGate);assert.equal(b.requiredBursts.Alyosha,Math.ceil(rounds/2)/rounds)}
   else if(row===mizukiCmcRow)assert.ok(b.mizukiCmcGate)
   else assert.equal(b.cmcEscoAlyoshaSource,id)
  }
  if(selected==='Alyosha'){
   const {inventory,members,view}=fixture(row,selected,1)
   assert.ok(!builtinRotations(inventory,members).some(p=>p.id===id))
   const conditional=conditionalBuiltinRotations(inventory,members).find(p=>p.id===id)
   assert.deepEqual(conditional?.unmetConstellations,[{character:'Alyosha',current:1,required:2}])
   // Required support C may be diagnostic only if that ally isn't selected.
   assert.ok(!builtinRotations(inventory,view).some(p=>stellarSupportOrigin(p)?.sourceId===id))
   assert.ok(!conditionalBuiltinRotations(inventory,view).some(p=>stellarSupportOrigin(p)?.sourceId===id))
  }
 })
}
test('four CMC aliases share a single legal canonical physical gear search, without removing locks or pins',()=>{
 const row=cmcEscoAlyoshaRows[0],{inventory,loadout,view,members}=fixture(row,'Alyosha')
 const options={respectLocks:true,allowBorrow:false,protectedCharacters:['Fischl'],fixedWeapons:{TravelerCryo:'w0'}}
 let calls=0
 const search=(_i,order,o)=>{++calls;assert.deepEqual(order,members);assert.equal(o.respectLocks,true);assert.equal(o.allowBorrow,false);assert.strictEqual(o.protectedCharacters,options.protectedCharacters);assert.equal(o.fixedWeapons.TravelerCryo,'w0');return {builds:[{assignments:loadout},{assignments:loadout},{assignments:{...loadout,Alyosha:loadout.TravelerCryo}}]}}
 const drafts=proposeSelectedSupportSourceGear(inventory,view,search,{options})
 assert.equal(calls,1);assert.equal(drafts.length,4)
 for(const d of drafts)assert.equal(d.assignments,loadout)
 assert.equal(new Set(drafts.map(d=>d.sourceId)).size,4)
})
