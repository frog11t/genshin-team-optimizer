import test from 'node:test'
import assert from 'node:assert/strict'
import {arleNicoleMeltRow,arleNicoleReadyRow} from '../../libs/gi/team-optimizer-core/sourced-arle-nicole-melt.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations,buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {stellarSupportOrigin,stellarSupportGearSources} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
const canon=arleNicoleMeltRow.members,m=['Nicole',...canon.filter(k=>k!=='Nicole')],id='source-'+arleNicoleReadyRow.id,alias='source-stellar-as-nicole-'+arleNicoleReadyRow.id
const keys=['FavoniusLance','FavoniusCodex','FavoniusCodex','FavoniusCodex'],inventory={characters:canon.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:keys.map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:1})),artifacts:[]}
const a=(art=false)=>Object.fromEntries(canon.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>art?k+j:null)}]))
test('Nicole gains only the existing canonical ready-Q adaptation, not the unconfirmed original or an invented additional fallback',()=>{
 assert.strictEqual(sourceRows.find(r=>r.id===arleNicoleMeltRow.id),arleNicoleMeltRow)
 const orig=availableRotations(inventory,null,canon),raw=orig.find(p=>p.id==='source-'+arleNicoleMeltRow.id),ready=orig.find(p=>p.id===id),view=availableRotations(inventory,null,m).filter(p=>p.id.startsWith('source-stellar-as-nicole-'))
 assert.ok(raw&&ready);assert.equal(raw.body,arleNicoleMeltRow.body);assert.equal(view.length,1);const p=view[0];assert.equal(p.id,alias);assert.equal(p.body,ready.body);assert.equal(p.source,ready.source);assert.equal(p.carryRole,'driver');assert.equal(p.sourcedReadyFallback,true);assert.equal(p.requiredBursts,undefined);assert.equal(ready.requiredBursts,undefined)
 assert.match(p.body,/if \.nicole\.burst\.ready/);assert.match(p.body,/if \.citlali\.burst\.ready/);assert.match(p.description,/адаптация/i);assert.match(p.description,/96\/96/)
 assert.ok(!builtinRotations(inventory,m).some(p=>p.id==='source-stellar-as-nicole-'+arleNicoleMeltRow.id));assert.equal(stellarSupportOrigin({...p,id:p.id+'-support-q-ready'}),undefined)
 assert.equal(findTeams({characters:inventory.characters,carry:'Nicole',locked:m.slice(1)}).teams.length,1);assert.equal(stellarSupportGearSources(m).length,1);assert.equal(stellarSupportOrigin(p).sourceId,id)
 for(const who of canon.filter(k=>k!=='Nicole'))assert.equal(stellarSupportGearSources([who,...canon.filter(k=>k!==who)]).filter(d=>d.sourceId===id).length,0)
 const opts={inventory,loadout:a(),rounds:4,iterations:96,freezable:false},before=buildSimConfig({...opts,members:canon,fixedProfile:ready}),after=buildSimConfig({...opts,members:m,fixedProfile:p});assert.ok(before.supported,before.reason);assert.ok(after.supported,after.reason);assert.equal(before.config,after.config)
})
test('Nicole source view still drafts physical gear with Arlecchino canonical carry order and all pins',()=>{const assignments=a(true),calls=[];const out=proposeSelectedSupportSourceGear(inventory,m,(_i,order,opts)=>{calls.push(opts);assert.deepEqual(order,canon);assert.ok(opts.respectLocks);assert.equal(opts.fixedWeapons.Nicole,'w3');return{builds:[{assignments}]}},{options:{respectLocks:true,fixedWeapons:{Nicole:'w3'}}});assert.equal(calls.length,1);assert.equal(out.length,1);assert.equal(out[0].sourceId,alias);assert.equal(out[0].assignments,assignments)})
