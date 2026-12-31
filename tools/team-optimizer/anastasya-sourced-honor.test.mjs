import test from 'node:test'
import assert from 'node:assert/strict'
import {honorRows,honorSourceId,needsAnastasyaSealEngine,supportsAnastasyaSealEngine} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {ENGINE_BASE_REVISION as base} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
const row=honorRows[0],id='source-'+honorSourceId
const wp=['HuntersBow','WasterGreatsword','ApprenticesNotes','DullBlade']
function fixture(cons){
 const inventory={characters:row.members.map((key,i)=>({key,level:90,ascension:6,constellation:i===0?cons:0,talent:{auto:1,skill:1,burst:1}})),artifacts:[],weapons:wp.map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1}))}
 const loadout={assignments:Object.fromEntries(row.members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}]))}
 return {inventory,loadout,members:row.members}
}
test('complete on-field source party only, mandatory Qs and no borrowed constellations',()=>{
 assert.equal(sourceRows.filter(r=>r.id===row.id).length,1)
 for(const cons of [0,2,6]){
  const args=fixture(cons)
  assert.ok(getCarryCapability('Anastasya',args.inventory).automatic)
  assert.equal(getCarryCapability('Anastasya',{characters:args.inventory.characters.slice(0,3)}).automatic,false)
  for(const profiles of [builtinRotations(args.inventory,row.members),availableRotations(args.inventory,args.loadout,row.members)]){
   const p=profiles.find(p=>p.id===id);assert.ok(p);assert.equal(validateRotationBody(p.body,p.members),row.body)
   assert.deepEqual(p.requiredBursts,{Danica:1,Anastasya:1});assert.match(p.body,/if \.anastasya\.cons>=6 \{ anastasya skill;/)
   const config=buildSimConfig({...args,fixedProfile:p,iterations:1,rounds:4})
   assert.ok(config.supported,config.reason);assert.equal(config.requiresAnastasyaSealEngine,true)
   assert.match(config.config,new RegExp('anastasya char lvl=90/90 cons='+cons+' '))
   assert.ok(!Object.values(p.requiredBursts).includes(0))
  }
 }
})
test('v9 for the new Doom source and custom replay but not unrelated existing support rotations',async()=>{
 for(const version of ['',null,base+'-paired-seed1-roundproof1-buffaudit7-qa20261228-seals',base+'-paired-seed1-roundproof1-buffaudit8-qa20261228',base+'-paired-seed1-roundproof1-buffaudit9-qa20261228-extra'])assert.equal(supportsAnastasyaSealEngine(version,base),false)
 assert.equal(supportsAnastasyaSealEngine(base+'-paired-seed1-roundproof1-buffaudit9-qa20261228',base),true)
 assert.equal(supportsAnastasyaSealEngine(base+'-paired-seed1-roundproof1-buffaudit10-qa20261228',base),true)
 const args=fixture(0),source=builtinRotations(args.inventory,row.members).find(p=>p.id===id)
 for(const p of [source,{...source,id:'custom-local',baseId:id,kind:'custom'},{...source,id:id+'-support-q-ready'}]){
  assert.ok(needsAnastasyaSealEngine(p))
  const r=await simulateTeam({...args,fixedProfile:p,executable:process.execPath,iterations:1,rounds:2})
  assert.equal(r.reasonCode,'anastasya-seal-engine-required',r.reason);assert.equal(r.dps,undefined)
 }
 assert.equal(needsAnastasyaSealEngine({id:'sand-1-kqm'}),false)
 assert.equal(needsAnastasyaSealEngine({id:'custom-local',baseId:'sand-3-kqm'}),false)
})

test('Alyosha sample C6 is not a hard action requirement; later support order is different and all three Qs are required',()=>{
 const aly=honorRows[1],aid='source-'+aly.id
 for(const cons of [0,6]){
  const inventory={characters:aly.members.map(key=>({key,constellation:key==='Alyosha'?cons:0}))}
  const p=builtinRotations(inventory,aly.members).find(r=>r.id===aid);assert.ok(p)
  assert.equal(validateRotationBody(p.body,aly.members),aly.body)
  assert.deepEqual(p.requiredBursts,{Danica:1,Alyosha:1,Anastasya:1})
  assert.ok(needsAnastasyaSealEngine(p)&&needsAnastasyaSealEngine({id:'custom-local',baseId:aid}))
  assert.match(p.body,/else \{ odette skill:2; alyosha skill,burst; danica burst; \}/)
  assert.match(p.body,/attack:5,attack:5,skill:3;$/)
 }
})
