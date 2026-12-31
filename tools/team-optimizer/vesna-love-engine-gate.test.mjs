import assert from 'node:assert/strict'
import test from 'node:test'
import {vesnaLoveRow as source} from '../../libs/gi/team-optimizer-core/sourced-vesna-love.mjs'
import * as gate from '../../libs/gi/team-optimizer-core/sourced-vesna-love.mjs'
import {supportsAnastasyaSealEngine} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {ENGINE_BASE_REVISION as base} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
const keys=source.members,weaponKeys=['DullBlade','HuntersBow','DullBlade','MagicGuide'],id='source-'+source.id,version=n=>base+'-paired-seed1-roundproof1-buffaudit'+n+'-qa20261228'
function fixture(members){
 const inventory={characters:keys.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:weaponKeys.map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1}))}
 return {inventory,members,loadout:{assignments:Object.fromEntries(keys.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}]))}}
}
test('all four views of the new Vesna rotation and direct custom replays carry the exact native particle/C6/Jubilee gate',async()=>{
 for(const carry of keys){
  const members=[carry,...keys.filter(k=>k!==carry)],args=fixture(members)
  const p=builtinRotations(args.inventory,members).find(x=>x.id===id||stellarSupportOrigin(x)?.sourceId===id)
  assert.ok(p,carry)
  for(const profile of [p,{...p,id:'custom-local',baseId:p.id,kind:'custom'}]){
   const cfg=buildSimConfig({...args,fixedProfile:profile,rounds:2,iterations:1})
   assert.ok(cfg.supported,cfg.reason)
   assert.equal(cfg.requiresAnastasyaSealEngine,true)
   assert.equal(cfg.requiresVesnaModesEngine,true,'new source cannot run on ambiguous v9')
   const denied=await simulateTeam({...args,fixedProfile:profile,rounds:2,iterations:1,executable:process.execPath})
   assert.equal(denied.reasonCode,'vesna-modes-engine-required');assert.equal(denied.dps,undefined)
  }
 }
})
test('earlier seal-capable v9 is not sufficient evidence for corrected Vesna mechanics; exact v10/v11/v12/v13/v14/v15/v16/v17/v18/v19/v20/v21/v22/v23/v24/v25/v26/v27/v28/v29/v30/v31/v32/v33/v34/v35/v36/v37/v38/v39/v40/v41/v42 only',()=>{
 assert.equal(supportsAnastasyaSealEngine(version(9),base),true)
 for(const n of [6,7,8,9,18])assert.equal(gate.supportsVesnaModesEngine?.(version(n),base),false)
 for(const n of [10,11,12,13,14,15,16,17])assert.equal(gate.supportsVesnaModesEngine?.(version(n),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(18).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(19).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(20).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(21).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(22).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(23).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(24).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(25).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(26).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(27).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(28).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(29).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(30).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(31).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(32).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(33).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(34).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(35).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(36).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(37).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(38).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(39).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(40).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(41).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(42).replace('20261228','20261229'),base),true);assert.equal(gate.supportsVesnaModesEngine?.(version(43).replace('20261228','20261229'),base),false)
 assert.equal(gate.needsVesnaModesEngine?.({id:'source-guide-vesna-odette-travelercryo-vodyanitsa'}),false)
 assert.equal(gate.needsVesnaModesEngine?.({id:'custom-local',baseId:id+'-support-q-ready'}),true)
})
