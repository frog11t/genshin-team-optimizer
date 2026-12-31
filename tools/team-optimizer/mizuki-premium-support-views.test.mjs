import test from 'node:test'
import assert from 'node:assert/strict'
import {mizukiPremiumRow as source} from '../../libs/gi/team-optimizer-core/sourced-mizuki-premium.mjs'
import {stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
const members=source.members,id='source-'+source.id
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:['MagicGuide','MagicGuide','HuntersBow','DullBlade'].map((key,i)=>({key,id:'w'+i,level:1,ascension:0,refinement:1})),artifacts:[]},loadout={assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))}
test('Mizuki premium support selection retains canonical slots, exact Triumph proof and all source conditions',()=>{
 const p=builtinRotations(inventory,members).find(p=>p.id===id);assert.ok(p);const cfg=buildSimConfig({inventory,members,loadout,fixedProfile:p,rounds:4,iterations:96});assert.ok(cfg.supported,cfg.reason);assert.ok(cfg.requireMizukiPremium);assert.ok(cfg.requireMizukiTriumph)
 for(const selected of members.slice(1)){const roster=[selected,...members.filter(k=>k!==selected)],q=builtinRotations(inventory,roster).find(p=>stellarSupportOrigin(p)?.sourceId===id);assert.ok(q,selected);assert.equal(q.carryRole,'driver');assert.deepEqual(q.requiredBursts,{Anastasya:1})
  for(const view of [q,{...q,id:'custom-local',baseId:q.id,kind:'custom'}]){const out=buildSimConfig({inventory,members:roster,loadout,fixedProfile:view,rounds:4,iterations:96});assert.equal(out.config,cfg.config,selected);assert.ok(out.requireMizukiPremium);assert.ok(out.requireMizukiTriumph);assert.equal(out.tailWaitPolicy,cfg.tailWaitPolicy)}
 }
})
test('premium alias preserves bounded ordinary drafts and original exact three-support owned Favonius reserve',()=>{
 const roster=['Anastasya',...members.filter(k=>k!=='Anastasya')],inv={weapons:['MagicGuide','FavoniusCodex','FavoniusWarbow','FavoniusSword'].map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:1,location:''}))};let calls=0
 const make=prefix=>({assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>prefix+i+j)}]))})
 const gear=(_inv,canonical,opts)=>{calls++;assert.deepEqual(canonical,members);if(calls===1)return{builds:[make('a')]};assert.equal(opts.fixedWeapons.Anastasya,'w2');assert.equal(opts.fixedWeapons.Vodyanitsa,'w1');assert.equal(opts.fixedWeapons.Odette,'w3');assert.equal(opts.fixedWeapons.YumemizukiMizuki,undefined);return{builds:[make('b')]}}
 const drafts=proposeSelectedSupportSourceGear(inv,roster,gear);assert.equal(calls,2);assert.equal(drafts.length,2);assert.ok(drafts.every(d=>d.sourceId==='source-stellar-as-anastasya-'+source.id))
})
