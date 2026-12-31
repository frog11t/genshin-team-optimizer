import test from 'node:test';import assert from 'node:assert/strict'
import {cmcYaeAlyoshaDionaRows} from '../../libs/gi/team-optimizer-core/sourced-cmc-yae-alyosha-diona.mjs'
import {cmcAlyC0EnergyProfile,proposeCmcAlyC0Energy,cmcAlyC0EnergySource} from '../../libs/gi/team-optimizer-core/cmc-alyosha-c0-owned-energy.mjs'
const long=cmcYaeAlyoshaDionaRows.find(r=>r.id.includes('long')),m=long.members,sl=['flower','plume','sands','goblet','circlet'],keys=['ExaiphanesBlade','FavoniusCodex','FavoniusLance','FavoniusWarbow']
const weapons=m.map((location,i)=>({id:'w'+i,location,key:keys[i],level:90,ascension:6,refinement:5})),artifacts=m.flatMap((c,i)=>sl.map((slotKey,j)=>({id:c+j,slotKey,location:c,rarity:5,level:20,setKey:'NoblesseOblige',mainStatKey:['hp','atk','enerRech_','atk_','critRate_'][j],substats:[]})))
const inventory={characters:m.map(key=>({key,constellation:key==='Alyosha'?0:6})),weapons,artifacts}
const a=Object.fromEntries(m.map((c,i)=>[c,{weaponId:'w'+i,artifactIds:sl.map((_,j)=>c+j)}])),profile={id:'source-'+long.id,members:m,body:long.body}
test('only long C0-C1 Alyosha source and exact roster can recover; no C2 assumption',()=>{
 const fail=()=>{throw Error('unexpected search')}
 assert.ok(cmcAlyC0EnergyProfile(profile,m))
 for(const r of cmcYaeAlyoshaDionaRows)assert.equal(cmcAlyC0EnergyProfile({id:'source-'+r.id,body:r.body,members:m},m),r.id===long.id)
 assert.ok(!cmcAlyC0EnergyProfile({...profile,body:long.body+' alyosha burst;'},m))
 assert.deepEqual(proposeCmcAlyC0Energy({...inventory,characters:m.map(key=>({key,constellation:2}))},m,fail),[])
 assert.deepEqual(proposeCmcAlyC0Energy(inventory,['TravelerCryo','YaeMiko','Alyosha','Odette'],fail),[])
 assert.deepEqual(proposeCmcAlyC0Energy({...inventory,weapons:weapons.slice(1)},m,fail),[])
 assert.deepEqual(proposeCmcAlyC0Energy(inventory,m,fail,{options:{fixedWeapons:{TravelerCryo:'other'}}}),[])
 assert.deepEqual(proposeCmcAlyC0Energy({...inventory,weapons:weapons.map((x,i)=>i===1?{...x,lock:true,location:'Nicole'}:x)},m,fail,{options:{respectLocks:true}}),[])
})
test('only real gear, caller pins and signature survive bounded recovery',()=>{
 const before=JSON.stringify(inventory),seen=[]
 const fake={...a,Diona:{...a.Diona,artifactIds:['missing',...a.Diona.artifactIds.slice(1)]}},wrong={...a,TravelerCryo:{...a.TravelerCryo,weaponId:'w1'}},opts={fixedWeapons:{TravelerCryo:'w0'},fixedArtifacts:{Diona:{flower:'Diona0'}},requiredSets:{Diona:'NoblesseOblige'}}
 const result=proposeCmcAlyC0Energy(inventory,m,(_i,roster,o)=>{
  seen.push(o);assert.deepEqual(roster,m);assert.equal(o.fixedWeapons.TravelerCryo,'w0');assert.equal(o.fixedWeapons.Alyosha,'w2');assert.equal(o.fixedArtifacts.Diona.flower,'Diona0')
  assert.ok(o.profiles.Alyosha.weights.enerRech_>=8);assert.ok(o.profiles.Diona.weights.critRate_>=3.5)
  return {builds:[{assignments:fake},{assignments:wrong},{assignments:a}]}
 },{options:opts})
 assert.equal(seen.length,2);assert.equal(result.length,1);assert.equal(result[0].gearSource,cmcAlyC0EnergySource);assert.equal(JSON.stringify(inventory),before)
 assert.deepEqual(proposeCmcAlyC0Energy(inventory,m,()=>({builds:[{assignments:a}]}),{options:{fixedArtifacts:{Diona:{flower:'some-other'}}}}),[])
})
