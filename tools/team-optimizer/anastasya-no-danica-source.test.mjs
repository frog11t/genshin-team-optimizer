import test from 'node:test'
import assert from 'node:assert/strict'
import {honorNoDanicaRow as source,honorNoDanicaId,proposeHonorNoDanicaEnergy} from '../../libs/gi/team-optimizer-core/sourced-anastasya-yae-alyosha.mjs'
import {stellarSupportViews,stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {builtinRotations,sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
import {mizukiLoveRow} from '../../libs/gi/team-optimizer-core/sourced-mizuki-love.mjs'
const members=source.members,id='source-'+honorNoDanicaId
const weaponKeys=['HuntersBow','MagicGuide','DullBlade','BeginnersProtector']
function fixture(keys,types){const inventory={characters:keys.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:types.map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1}))}
 return {inventory,loadout:{assignments:Object.fromEntries(keys.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}]))}}
}
test('real no-Danica source is available at C0 for the carry and supports, without copied constellations or fabricated teammate',()=>{
 const {inventory,loadout}=fixture(members,weaponKeys),p=builtinRotations(inventory,members).find(p=>p.id===id)
 assert.ok(p);assert.equal(validateRotationBody(p.body,members),source.body)
 assert.deepEqual(p.requiredBursts,{Alyosha:1,Anastasya:1})
 const expected='yaemiko skill:3; odette skill:2; alyosha burst,skill; anastasya skill[hold=1],attack:3,burst; anastasya attack:3,dash,attack:3,dash,attack:3,skill,attack:3,skill,attack:3;'
 assert.equal(p.body,expected);assert.ok(sourcedRosters('Anastasya',inventory.characters).some(r=>r.members.join('|')===members.join('|')))
 const cfg=buildSimConfig({inventory,loadout,members,fixedProfile:p,rounds:4,iterations:96});assert.ok(cfg.supported,cfg.reason);assert.equal(cfg.requiresAnastasyaSealEngine,true)
 for(const selected of members.slice(1)){
  const alt=[selected,...members.filter(k=>k!==selected)],view=builtinRotations(inventory,alt).find(p=>stellarSupportOrigin(p)?.sourceId===id);assert.ok(view,selected)
  const other=buildSimConfig({inventory,loadout,members:alt,fixedProfile:view,rounds:4,iterations:96});assert.equal(other.config,cfg.config,selected)
 }
 assert.equal(builtinRotations({...inventory,characters:inventory.characters.filter(c=>c.key!=='YaeMiko')},members).length,0)
})
test('known Mizuki plus Tsaritsa source exists with the Tsaritsa selected and identical canonical program',()=>{
 const keys=mizukiLoveRow.members, {inventory,loadout}=fixture(keys,['MagicGuide','HuntersBow','DullBlade','HuntersBow']),real='source-'+mizukiLoveRow.id
 const p=builtinRotations(inventory,keys).find(p=>p.id===real);assert.ok(p)
 const cfg=buildSimConfig({inventory,loadout,members:keys,fixedProfile:p,rounds:4,iterations:96});assert.ok(cfg.supported,cfg.reason)
 const alt=['Anastasya',...keys.filter(k=>k!=='Anastasya')],alias=builtinRotations(inventory,alt).find(p=>stellarSupportOrigin(p)?.sourceId===real);assert.ok(alias)
 const other=buildSimConfig({inventory,loadout,members:alt,fixedProfile:alias,rounds:4,iterations:96});assert.ok(other.supported,other.reason);assert.equal(other.config,cfg.config);assert.equal(other.tailWaitPolicy,cfg.tailWaitPolicy)
})
test('Alyosha ER reserve is exact-roster, bounded, preserves gear ownership policy and rejects shared copies',()=>{
 const assignments=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+j)}]))
 const wrong={...assignments,Alyosha:{...assignments.Alyosha,weaponId:'w0'}}
 const options={respectLocks:true,fixedWeapons:{Anastasya:'w0'},profiles:{Alyosha:{weights:{atk_:2}}}}
 let calls=0;const search=(inventory,keys,o)=>{calls++;assert.deepEqual(keys,members);assert.equal(o.respectLocks,true);assert.equal(o.fixedWeapons.Anastasya,'w0');assert.equal(o.profiles.Alyosha.weights.atk_,2);assert.equal(o.profiles.Alyosha.weights.enerRech_,5);assert.equal(o.maxBuilds,4);return {builds:[{assignments:wrong},{assignments},{assignments}]}}
 assert.equal(proposeHonorNoDanicaEnergy({},['Alyosha','Odette','YaeMiko','Bennett'],search,{options}).length,0)
 const candidates=proposeHonorNoDanicaEnergy({},['Alyosha','Odette','YaeMiko','Anastasya'],search,{options});assert.equal(calls,1);assert.equal(candidates.length,1);assert.equal(candidates[0].gearSource,'anastasya-no-danica-alyosha-er')
})
test('Mizuki selected support reserves independent owned Fav and ER proposals in canonical order',()=>{
 const keys=mizukiLoveRow.members, selected=['Anastasya',...keys.filter(k=>k!=='Anastasya')]
 const inventory={weapons:['FavoniusCodex','FavoniusWarbow','FavoniusSword','FavoniusWarbow'].map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:1,location:''}))}
 const assignments=Object.fromEntries(keys.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+j)}]))
 let calls=0;const search=(inv,order,o)=>{calls++;assert.deepEqual(order,keys);if(calls===1)return {builds:[{assignments}]}
  assert.equal(o.fixedWeapons.Anastasya,'w1');assert.equal(o.fixedWeapons.Diona,'w3');assert.equal(o.profiles.Diona.weights.enerRech_,6)
  return {builds:[{assignments:Object.fromEntries(keys.map((k,i)=>[k,{weaponId:o.fixedWeapons[k],artifactIds:Array.from({length:5},(_,j)=>'b'+i+j)}]))}]}
 }
 const drafts=proposeSelectedSupportSourceGear(inventory,selected,search);assert.equal(calls,2);assert.equal(drafts.length,2);assert.ok(drafts.every(d=>d.sourceId.startsWith('source-stellar-as-anastasya-')))
})
