import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
import {checkAssignment,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const canonical=['YumemizukiMizuki','Qiqi','Anastasya','TravelerCryo'],carry=canonical[0],view=['Anastasya',carry,'Qiqi','TravelerCryo']
const slots=['flower','plume','sands','goblet','circlet'],keys=['ApprenticesNotes','DullBlade','HuntersBow','DullBlade']
const tag='mizuki-source-original-carry-worn'
function fixture(){
 const inventory={characters:canonical.map(key=>({key,constellation:0})),weapons:[],artifacts:[]}
 const add=(k,i,suffix,location)=>{
  const weapon={key:keys[i],id:'w'+suffix,location,level:1,ascension:0,refinement:1}
  const artifacts=Object.fromEntries(slots.map((slotKey,j)=>[slotKey,{id:'a'+suffix+'-'+j,location,slotKey,setKey:'WanderersTroupe',rarity:5,level:20,mainStatKey:['hp','atk','eleMas','eleMas','eleMas'][j],substats:[]}]))
  inventory.weapons.push(weapon);inventory.artifacts.push(...Object.values(artifacts))
  return {weapon,weaponId:weapon.id,artifacts,artifactIds:slots.map(s=>artifacts[s].id)}
 }
 const worn=add(carry,0,'worn',carry),base=Object.fromEntries(canonical.map((k,i)=>[k,add(k,i,'base'+i,i===0?'':k)]))
 const extraPlume={...base.Qiqi.artifacts.plume,id:'alternative-plume',location:''};inventory.artifacts.push(extraPlume)
 const next={...base,Qiqi:{...base.Qiqi,artifacts:{...base.Qiqi.artifacts,plume:extraPlume},artifactIds:base.Qiqi.artifactIds.map((id,i)=>i===1?extraPlume.id:id)}}
 const drafts=[{assignments:base,score:100},{assignments:next,score:90}]
 return {inventory,worn,base,next,drafts}
}
function run(f,options={}){
 let calls=0
 const search=(inventory,order,o)=>{++calls;assert.strictEqual(inventory,f.inventory);assert.deepEqual(order,canonical);assert.equal(o.maxBuilds,4);assert.strictEqual(o.fixedWeapons,options.fixedWeapons);assert.strictEqual(o.fixedArtifacts,options.fixedArtifacts);assert.equal(o.respectLocks,options.respectLocks);assert.equal(o.allowBorrow,options.allowBorrow);assert.strictEqual(o.protectedCharacters,options.protectedCharacters);return {builds:f.drafts}}
 const rows=proposeSelectedSupportSourceGear(f.inventory,view,search,{options})
 assert.equal(calls,1)
 return {rows,worn:rows.filter(r=>r.gearSource===tag)}
}
test('actual equipped original Mizuki generates at most two distinct source-only challengers with no second gear search',()=>{
 const f=fixture(),{rows,worn}=run(f)
 assert.equal(rows.length,4);assert.equal(worn.length,2);assert.equal(new Set(rows.map(r=>gearKey(r.assignments,view))).size,4)
 for(const r of worn){
  assert.equal(r.sourceId,'source-stellar-as-anastasya-mizuki-queen-qi-cmc-mzq')
  assert.equal(r.assignments[carry].weaponId,f.worn.weaponId)
  assert.deepEqual(r.assignments[carry].artifactIds,f.worn.artifactIds)
  assert.deepEqual(checkAssignment(r.assignments,view),[])
 }
 assert.equal(rows[0].assignments[carry].weaponId,f.base[carry].weaponId)
 assert.equal(rows[1].assignments[carry].weaponId,f.next[carry].weaponId)
})
test('mixed carry worn candidate deduplicates physical builds and never invents a missing equipped slot',()=>{
 const f=fixture();f.drafts=[f.drafts[0],f.drafts[0],f.drafts[1]]
 assert.equal(run(f).worn.length,1)
 f.inventory.artifacts=f.inventory.artifacts.filter(a=>a.id!==f.worn.artifactIds[4]);assert.equal(run(f).worn.length,0)
})
test('explicit pins, hard set/main restrictions, current ownership and locks are respected',()=>{
 for(const options of [
  {fixedWeapons:{[carry]:'wbase0'}},
  {fixedArtifacts:{[carry]:{flower:'abase0-0'}}},
  {fixedArtifacts:{Qiqi:{flower:'aworn-0'}}},
  {requiredSets:{[carry]:'NoblesseOblige'}},
  {profiles:{[carry]:{mainStats:{circlet:['critRate_']},softMains:false}}},
  {uncreditedSetsByCharacter:{[carry]:['WanderersTroupe']}}
 ])assert.equal(run(fixture(),options).worn.length,0)
 for(const policy of [{respectLocks:true},{allowBorrow:false},{protectedCharacters:['Fischl']}]){
  const f=fixture(),item=f.inventory.artifacts.find(a=>a.id===f.base.Qiqi.artifactIds[0]);item.location='Fischl';item.lock=true
  assert.equal(run(f,policy).worn.length,0)
 }
 const f=fixture(),invalid=f.inventory.artifacts.find(a=>a.id===f.worn.artifactIds[0]);invalid.level=99
 assert.equal(run(f).worn.length,0)
 const g=fixture();g.inventory.weapons.find(w=>w.id===g.worn.weaponId).key='DullBlade'
 assert.equal(run(g).worn.length,0)
})
test('matching existing caller pins and owner locks do not suppress a legal worn challenger',()=>{
 const f=fixture()
 for(const a of f.inventory.artifacts.filter(a=>a.location===carry))a.lock=true
 const options={respectLocks:true,protectedCharacters:[carry],fixedWeapons:{[carry]:f.worn.weaponId,Anastasya:f.base.Anastasya.weaponId},fixedArtifacts:{[carry]:{flower:f.worn.artifactIds[0]},Anastasya:{flower:f.base.Anastasya.artifactIds[0]}}}
 // Search mock follows original caller pins for supports and keeps the
 // actual Mizuki equipped build already present; no duplicate challenger.
 f.drafts=[{assignments:{...f.base,[carry]:f.worn},score:100},{assignments:{...f.next,[carry]:f.worn},score:90}]
 const out=run(f,options);assert.equal(out.rows.length,2);assert.equal(out.worn.length,0)
})
