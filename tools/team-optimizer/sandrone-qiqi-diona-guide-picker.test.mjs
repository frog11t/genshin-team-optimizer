import test from 'node:test'
import assert from 'node:assert/strict'
import {conductChoices,getConductProfile,exactConduct,conductDrafts,qiqiDionaExactGuideId} from '../../libs/gi/team-optimizer-core/sandrone-conduct-picker.mjs'
import {sandYQiDiRow,sandYQiDiId} from '../../libs/gi/team-optimizer-core/sourced-sandrone-yae-qiqi-diona.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig,availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {runSourceGear} from '../../libs/gi/team-optimizer-core/server.mjs'
const m=sandYQiDiRow.members,selected=['Qiqi',...m.filter(k=>k!=='Qiqi')],keys=['FavoniusGreatsword','FavoniusCodex','FavoniusSword','FavoniusWarbow'],slots=['flower','plume','sands','goblet','circlet']
function fixture(con=6){
 const inventory={characters:m.map(key=>({key,level:90,ascension:6,constellation:key==='Diona'?con:key==='Qiqi'?6:0,talent:{auto:9,skill:9,burst:9}})),
  weapons:keys.map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:5,location:m[i]})),
  artifacts:m.flatMap((k,i)=>slots.map((slotKey,j)=>({id:'a'+i+'-'+j,setKey:'WanderersTroupe',location:k,slotKey,rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','atk_','critRate_'][j],substats:[]})))}
 const assignments=Object.fromEntries(m.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:slots.map((s,j)=>'a'+i+'-'+j)}]))
 return {inventory,assignments}
}
test('new exact guide is the existing C6-Diona canonical source, visible for each selected member, no hidden Qiqi or stricter Sandrone Q',()=>{
 assert.equal(qiqiDionaExactGuideId,'source-'+sandYQiDiId)
 const choice=conductChoices.find(x=>x.id===qiqiDionaExactGuideId);assert.equal(conductChoices.length,4);assert.ok(choice.anySelected);assert.deepEqual(choice.requiresConstellations,{Diona:6})
 const {inventory,assignments}=fixture(),original=builtinRotations(inventory,m).find(x=>x.id===choice.id)
 for(const carry of m){
  const view=[carry,...m.filter(k=>k!==carry)],p=getConductProfile(choice.id,view,inventory)
  assert.ok(p&&original);assert.deepEqual(p.members,m);assert.equal(p.body,original.body);assert.equal(p.description,original.description);assert.equal(p.source,original.source);assert.deepEqual(p.requiredBursts,{Diona:1});assert.ok(!exactConduct(p))
  assert.doesNotMatch(p.body,/qiqi burst|qiqi skill,burst/)
  for(const rounds of [2,4,6]){
   const opts={inventory,loadout:assignments,members:m,rounds,iterations:96},a=buildSimConfig({...opts,fixedProfile:original}),b=buildSimConfig({...opts,fixedProfile:p})
   assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason);assert.equal(a.config,b.config);assert.equal(b.sandYQiDiGate,true);assert.equal(b.requireConductHits,undefined);assert.deepEqual(b.requiredBursts,{Diona:1})
  }
 }
 assert.equal(availableRotations(inventory,null,m).filter(p=>p.id===choice.id).length,1)
 assert.equal(getConductProfile(choice.id,selected,fixture(5).inventory),null)
 assert.equal(getConductProfile(choice.id,['Sandrone','YaeMiko','Odette','Diona'],inventory),null)
})
test('triple-Fav candidate uses only legal owned items, exact energy priorities and bounded twelve-draft independent search',()=>{
 const {inventory,assignments}=fixture(),before=JSON.stringify(inventory)
 inventory.weapons.unshift({id:'locked-bow',key:'FavoniusWarbow',level:90,ascension:6,refinement:5,location:'Fischl',lock:true},{id:'bad-codex',key:'FavoniusCodex',level:100,ascension:6,refinement:5},{id:'borrow-sword',key:'FavoniusSword',level:90,ascension:6,refinement:5,location:'Fischl'})
 const snapshot=JSON.stringify(inventory),fixedArtifacts={Qiqi:{flower:'a2-0'}},protectedCharacters=['Fischl'],options={respectLocks:true,fixedArtifacts,protectedCharacters,allowBorrow:false}
 const seen=[],out=conductDrafts(inventory,selected,(_i,order,o)=>{seen.push(o);assert.deepEqual(order,m);assert.strictEqual(o.fixedArtifacts,fixedArtifacts);assert.strictEqual(o.protectedCharacters,protectedCharacters);assert.equal(o.respectLocks,true);assert.equal(o.allowBorrow,false);return {builds:[{assignments},{assignments}]}},options)
 assert.equal(out.length,1);assert.equal(seen.length,4);assert.ok(seen.every(o=>o.maxBuilds===3&&o.teamBuilds===3&&o.limit===3&&o.seedLayouts===false))
 assert.deepEqual(seen[0].fixedWeapons,{Diona:'w3',Qiqi:'w2',YaeMiko:'w1'})
 const p=seen[0].profiles;assert.equal(p.Diona.weights.enerRech_,9);assert.equal(p.Diona.weights.critRate_,4.5);assert.equal(p.Sandrone.weights.enerRech_,1);assert.equal(p.YaeMiko.weights.enerRech_,0);assert.equal(p.Qiqi.weights.critRate_,6)
 assert.deepEqual(p.Diona.mainStats.sands,['enerRech_']);assert.equal(JSON.stringify(inventory),snapshot);assert.notEqual(snapshot,before)
 const pinned=[];inventory.weapons.push({id:'actual-r1',key:'FavoniusWarbow',level:80,ascension:5,refinement:1,location:'Diona'})
 conductDrafts(inventory,selected,(_i,_m,o)=>{pinned.push(o);return {builds:[]}},{respectLocks:true,fixedWeapons:{Diona:'actual-r1'}})
 assert.ok(pinned.every(o=>o.fixedWeapons.Diona==='actual-r1'))
 const missing=fixture().inventory;missing.weapons=missing.weapons.filter(w=>w.key!=='FavoniusSword')
 const reduced=[];conductDrafts(missing,selected,(_i,_m,o)=>{reduced.push(o);return {builds:[]}},{respectLocks:true})
 assert.equal(reduced.length,3);assert.ok(reduced.every(o=>!o.fixedWeapons.Qiqi))
 assert.deepEqual(conductDrafts(fixture(5).inventory,selected,()=>{throw Error('no gear')}),[])
})
test('guide source candidate rejects malformed or nonowned gear, wrong slots and physical pin mismatches',()=>{
 for(const mutate of [
  a=>a.Qiqi.weaponId='foreign',
  a=>a.Qiqi.artifactIds[0]='a1-0',
  a=>{[a.Qiqi.artifactIds[0],a.Qiqi.artifactIds[1]]=[a.Qiqi.artifactIds[1],a.Qiqi.artifactIds[0]]},
  a=>a.Qiqi.artifactIds[0]=null
 ]){
  const {inventory,assignments}=fixture();mutate(assignments)
  assert.deepEqual(conductDrafts(inventory,selected,()=>({builds:[{assignments}]})),[])
 }
 const {inventory,assignments}=fixture()
 assert.deepEqual(conductDrafts(inventory,selected,()=>({builds:[{assignments}]}),{fixedArtifacts:{Qiqi:{flower:'foreign'}}}),[])
})
test('guide route refuses C5, wrong roster or arbitrary body; only full known source accepted',async()=>{
 const raw={inventory:fixture(5).inventory,mode:'gear',carry:selected[0],locked:selected.slice(1),guideId:qiqiDionaExactGuideId}
 await assert.rejects(()=>runSourceGear(raw,{modules:{}}),/Диона C6/)
 await assert.rejects(()=>runSourceGear({...raw,inventory:fixture().inventory,body:sandYQiDiRow.body},{modules:{}}),/гайд/)
 const i=fixture().inventory;i.characters.push({key:'Odette',level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})
 await assert.rejects(()=>runSourceGear({...raw,inventory:i,carry:'Sandrone',locked:['YaeMiko','Odette','Diona']},{modules:{}}),/гайд.*отряду/)
 await assert.rejects(()=>runSourceGear({...raw,inventory:fixture().inventory},{modules:{}}),/совместимого/)
})
