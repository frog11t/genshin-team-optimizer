import test from 'node:test'
import assert from 'node:assert/strict'
import {conductChoices,getConductProfile,exactConduct,conductDrafts,dionaExactGuideId} from '../../libs/gi/team-optimizer-core/sandrone-conduct-picker.mjs'
import {sandDionaRow,sandDionaId} from '../../libs/gi/team-optimizer-core/sourced-sandrone-diona-kqm.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig,availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {runSourceGear} from '../../libs/gi/team-optimizer-core/server.mjs'
const m=sandDionaRow.members,selected=['Diona',...m.filter(k=>k!=='Diona')],keys=['FavoniusGreatsword','FavoniusCodex','FavoniusSword','FavoniusWarbow']
const inv=c=>({characters:m.map(key=>({key,level:90,ascension:6,constellation:key==='Diona'?c:0,talent:{auto:9,skill:9,burst:9}})),weapons:keys.map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:5,location:m[i]})),artifacts:[]})
const assignment=(art=false)=>Object.fromEntries(m.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>art?k+j:null)}]))
test('exact Diona guide reuses existing C6-gated canonical source; no failed Prydwen tap or stricter Sandrone mandatory-Q gate',()=>{
 assert.equal(conductChoices.length,4);assert.equal(dionaExactGuideId,'source-'+sandDionaId)
 const inventory=inv(6),p=getConductProfile(dionaExactGuideId,selected,inventory),original=builtinRotations(inventory,m).find(p=>p.id===dionaExactGuideId);assert.ok(p&&original)
 assert.deepEqual(p.members,m);assert.equal(p.body,original.body);assert.equal(p.source,original.source);assert.deepEqual(p.requiredBursts,{Diona:1});assert.ok(!exactConduct(p))
 assert.equal(getConductProfile(dionaExactGuideId,selected,inv(5)),null);assert.equal(getConductProfile(dionaExactGuideId,selected),null);assert.equal(getConductProfile(dionaExactGuideId,['Diona','Sandrone','YaeMiko','Alyosha'],inventory),null)
 const opts={inventory,loadout:assignment(),members:m,rounds:4,iterations:96},a=buildSimConfig({...opts,fixedProfile:original}),b=buildSimConfig({...opts,fixedProfile:p});assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason);assert.equal(a.config,b.config);assert.equal(b.sandDionaGate,true);assert.equal(b.requireConductHits,undefined);assert.deepEqual(b.requiredBursts,{Diona:1})
 assert.equal(availableRotations(inventory,null,m).filter(p=>p.id===dionaExactGuideId).length,1)
})
test('first source-specific recipe selects owned legal Favonius pair, respects pins and locks, bounded drafts without hardcoded IDs',()=>{
 const inventory=inv(6);inventory.weapons.unshift({id:'locked-bow',key:'FavoniusWarbow',level:90,ascension:6,refinement:5,location:'Fischl',lock:true},{id:'w4',key:'FavoniusSword',level:80,ascension:5,refinement:1})
 const before=JSON.stringify(inventory),seen=[],a=assignment(true)
 const out=conductDrafts(inventory,selected,(_i,order,opts)=>{seen.push(opts);assert.deepEqual(order,m);assert.equal(opts.respectLocks,true);return {builds:[{assignments:a},{assignments:a}]}},{respectLocks:true})
 assert.equal(out.length,1);assert.equal(seen.length,4);assert.deepEqual(seen[0].fixedWeapons,{Diona:'w3',Odette:'w2'});assert.equal(seen[0].profiles.Diona.weights.enerRech_,9);assert.equal(seen[0].profiles.Diona.weights.critRate_,4.5);assert.equal(seen[0].profiles.Sandrone.weights.enerRech_,1);assert.deepEqual(seen[0].profiles.Diona.mainStats.sands,['enerRech_']);assert.ok(seen.every(o=>o.maxBuilds===3&&o.teamBuilds===3));assert.equal(JSON.stringify(inventory),before)
 const pinned=[];conductDrafts(inventory,selected,(_i,_m,o)=>{pinned.push(o);return{builds:[]}},{respectLocks:true,fixedWeapons:{Odette:'w4'}});assert.ok(pinned.every(o=>o.fixedWeapons.Odette==='w4'))
 const missing=inv(6);missing.weapons=missing.weapons.filter(w=>w.key!=='FavoniusWarbow');const reduced=[];conductDrafts(missing,selected,(_i,_m,o)=>{reduced.push(o);return{builds:[]}},{respectLocks:true});assert.equal(reduced.length,2);assert.ok(reduced.every(o=>!o.fixedWeapons.Diona));assert.deepEqual(conductDrafts(inv(5),selected,()=>{throw Error('no gear')}),[])
})
test('C5 Diona cannot request this guide via API even when all other heroes are owned',async()=>{await assert.rejects(()=>runSourceGear({inventory:inv(5),mode:'gear',carry:selected[0],locked:selected.slice(1),guideId:dionaExactGuideId},{modules:{}}),/Диона C6/);await assert.rejects(()=>runSourceGear({inventory:inv(6),mode:'gear',carry:selected[0],locked:selected.slice(1),guideId:dionaExactGuideId,body:sandDionaRow.body},{modules:{}}),/гайд/);await assert.rejects(()=>runSourceGear({inventory:inv(6),mode:'gear',carry:selected[0],locked:selected.slice(1),guideId:dionaExactGuideId},{modules:{}}),/совместимого/)})
