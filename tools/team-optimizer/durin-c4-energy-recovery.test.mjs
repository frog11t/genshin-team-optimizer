import test from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {proposeAuditedFavonius} from '../../libs/gi/team-optimizer-core/audited-source-favonius.mjs'
const members=['Durin','Dehya','Fischl','Chevreuse'],id='source-MhJdmBjBdHGc'
const base={characters:members.map(key=>({key,constellation:0})),weapons:['FavoniusSword','FavoniusGreatsword','FavoniusWarbow','FavoniusLance'].map(key=>({key}))}
test('Durin exact original C4 support gate remains mandatory and all Q required',()=>{
 assert.equal(availableRotations(base,null,members).find(p=>p.id===id),undefined)
 assert.deepEqual(conditionalBuiltinRotations(base,members,null).find(p=>p.id===id).unmetConstellations,[{character:'Chevreuse',current:0,required:4}])
 const inv={...base,characters:base.characters.map(c=>c.key==='Chevreuse'?{...c,constellation:4}:c)}
 const p=availableRotations(inv,null,members).find(p=>p.id===id);assert.ok(p);assert.deepEqual(p.requiredBursts,Object.fromEntries(members.map(k=>[k,1])))
 const drafts=proposeAuditedFavonius(inv,members,p,(_a,_b,opts)=>{assert.deepEqual(opts._seedWeaponKeys.Durin,['FavoniusSword']);assert.deepEqual(opts._seedWeaponKeys.Dehya,['FavoniusGreatsword']);assert.deepEqual(opts._seedWeaponKeys.Chevreuse,['FavoniusLance']);assert.equal(opts.profiles.Durin.weights.enerRech_,8);return {builds:[]}})
 assert.deepEqual(drafts,[])
})
