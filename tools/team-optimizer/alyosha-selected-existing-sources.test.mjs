import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
const cases=[
 {members:['Cyno','Mitya','Odette','Alyosha'],weaponKeys:['BeginnersProtector','ApprenticesNotes','DullBlade','BeginnersProtector'],id:'source-prydwen-cyno-mitya-alyosha-odette',bursts:{Cyno:1,Alyosha:1}},
 {members:['Sandrone','Odette','Alyosha','Danica'],weaponKeys:['WasterGreatsword','FavoniusSword','FavoniusLance','FavoniusGreatsword'],id:'source-community-sandrone-odette-alyosha-danica',bursts:{Danica:1,Alyosha:1,Sandrone:1}}
]
function fixture({members,weaponKeys},con){
 const inventory={characters:members.map(key=>({key,constellation:key==='Alyosha'?con:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),weapons:weaponKeys.map((key,i)=>({key,id:'w'+i,refinement:1,level:1,ascension:0,location:members[i]})),artifacts:[]}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
 const view=['Alyosha',...members.filter(k=>k!=='Alyosha')]
 return {inventory,loadout,view}
}
for(const row of cases)test(row.id+' preserves exact native config, real support constellations, timeline and energy evidence when Alyosha is selected',()=>{
 for(const con of [0,1,6])for(const rounds of [2,4]){
  const {inventory,loadout,view}=fixture(row,con),base=builtinRotations(inventory,row.members).find(p=>p.id===row.id)
  const chosen=builtinRotations(inventory,view).filter(p=>stellarSupportOrigin(p)?.sourceId===row.id);assert.equal(chosen.length,1)
  const args={inventory,loadout,rounds,iterations:96}
  const a=buildSimConfig({...args,members:row.members,fixedProfile:base}),b=buildSimConfig({...args,members:view,fixedProfile:chosen[0]})
  assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason)
  assert.equal(b.config,a.config);assert.deepEqual(b.members,row.members);assert.deepEqual(b.requiredBursts,row.bursts);assert.deepEqual(b.engineNames,a.engineNames)
  assert.equal(b.requiresMityaFieldEngine,a.requiresMityaFieldEngine);assert.equal(b.requiresSandroneLoveEngine,a.requiresSandroneLoveEngine)
  assert.match(b.config,new RegExp('alyosha char lvl=90/90 cons='+con+' '))
  assert.equal(b.tailWaitPolicy,a.tailWaitPolicy)
 }
})
test('Alyosha source gear uses original roster order, always honors locks and bounds independent candidates',()=>{
 for(const row of cases){
  const {inventory,loadout,view}=fixture(row,0)
  const options={respectLocks:true,allowBorrow:false,protectedCharacters:['Fischl'],fixedWeapons:{[row.members[0]]:'w0'}}
  const calls=[],search=(_i,order,o)=>{calls.push(o);assert.deepEqual(order,row.members);assert.equal(o.respectLocks,true);assert.equal(o.allowBorrow,false);assert.strictEqual(o.protectedCharacters,options.protectedCharacters);assert.equal(o.fixedWeapons[row.members[0]],'w0');return {builds:[{assignments:loadout},{assignments:loadout},{assignments:{...loadout,Alyosha:loadout[row.members[0]]}}]}}
  const d=proposeSelectedSupportSourceGear(inventory,view,search,{options})
  assert(calls.length>=2&&calls.length<=3)
  assert.equal(d.length,1);assert.equal(d[0].assignments,loadout);assert.match(d[0].sourceId,/^source-stellar-as-alyosha-/)
  assert.deepEqual(proposeSelectedSupportSourceGear(inventory,['Alyosha',...view.slice(1,3),'Fischl'],search,{options}),[])
 }
})
