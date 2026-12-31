import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeSourceMeasuredSupportWeapons} from '../../libs/gi/team-optimizer-core/source-measured-support-weapon.mjs'
const members=['Neuvillette','Furina','KaedeharaKazuha','Escoffier']
const W=(key,id,location='',lock=false,refinement=1)=>({key,id,location,lock,level:90,ascension:6,refinement})
const weapons=[W('PrototypeAmber','n','Neuvillette'),W('FavoniusSword','f','Furina',false,5),W('XiphosMoonlight','k','KaedeharaKazuha'),W('FavoniusLance','e','Escoffier'),W('WolfFang','wolf','Bennett',true,5),W('FesteringDesire','fest','',false,5)]
const assignments=Object.fromEntries(members.map((k,i)=>[k,{weaponId:weapons[i].id,weapon:weapons[i],artifactIds:Array.from({length:5},(_,j)=>'a'+i+j)}]))
const row={members,assignments,rotation:{id:'source-PgLHQg6trLCC'},simulation:{supported:true,dps:90000,iterations:96,roundProof:{complete:true,qualifiedTrials:96}}}
const common={carry:'Neuvillette',confirmed:[row],perTeam:[{team:{members},options:{}}],inventory:{weapons},score:r=>r.simulation?.dps??-1}
test('source exact Favonius recovery tests owned alternatives while all artifact IDs and allied weapons remain fixed',()=>{
 const before=JSON.stringify(row),r=proposeSourceMeasuredSupportWeapons(common)
 assert.deepEqual(r.map(x=>x.assignments.Furina.weaponId),['wolf','fest'])
 for(const x of r){
  assert.equal(x.simulation,undefined);assert.equal(x.rotation,row.rotation)
  for(const c of members){assert.deepEqual(x.assignments[c].artifactIds,assignments[c].artifactIds);if(c!=='Furina')assert.equal(x.assignments[c].weaponId,assignments[c].weaponId)}
 }
 assert.equal(JSON.stringify(row),before)
 const lock=proposeSourceMeasuredSupportWeapons({...common,perTeam:[{team:{members},options:{respectLocks:true}}]})
 assert.deepEqual(lock.map(x=>x.assignments.Furina.weaponId),['fest'])
})
test('no unsupported source, no incomplete proof, no explicit weapon overwrite, no physical copy reuse',()=>{
 assert.deepEqual(proposeSourceMeasuredSupportWeapons({...common,confirmed:[{...row,rotation:{id:'wrong'}}]}),[])
 assert.deepEqual(proposeSourceMeasuredSupportWeapons({...common,confirmed:[{...row,simulation:{...row.simulation,iterations:24}}]}),[])
 assert.deepEqual(proposeSourceMeasuredSupportWeapons({...common,perTeam:[{team:{members},options:{fixedWeapons:{Furina:'f'}}}]}),[])
 const changed={...row,assignments:{...assignments,KaedeharaKazuha:{...assignments.KaedeharaKazuha,weaponId:'wolf',weapon:weapons[4]}}}
 assert.deepEqual(proposeSourceMeasuredSupportWeapons({...common,confirmed:[changed]}).map(x=>x.assignments.Furina.weaponId),['fest'])
})

test('strict A/B gear candidate respects a lock even without an owner and a protected Traveler alias',()=>{
 const mine=weapons.map(w=>({...w}));Object.assign(mine[4],{location:'',lock:true});Object.assign(mine[5],{location:'TravelerF',lock:false})
 const choose=options=>proposeSourceMeasuredSupportWeapons({...common,inventory:{weapons:mine},perTeam:[{team:{members},options}]}).map(x=>x.assignments.Furina.weaponId)
 assert.deepEqual(choose({respectLocks:true,protectedCharacters:['TravelerCryo']}),[])
 assert.deepEqual(choose({}),['wolf','fest'])
 Object.assign(mine[4],{location:'Furina',lock:true})
 assert.deepEqual(choose({respectLocks:true,allowBorrow:false}),['wolf'])
})
