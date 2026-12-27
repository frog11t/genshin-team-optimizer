import test from 'node:test'
import assert from 'node:assert/strict'
import {auditedFavoniusProfiles,proposeAuditedFavonius} from '../../libs/gi/team-optimizer-core/audited-source-favonius.mjs'
const members=['Arlecchino','Xingqiu','Fischl','Nicole']
const profile={id:'source-DQhWHWcdbndL',members,requiredBursts:{Nicole:1,Xingqiu:1}}
const inventory={weapons:['FavoniusSword','FavoniusWarbow','FavoniusCodex'].map(key=>({key}))}
test('only exact sourced roster and mandatory Q get the independent Favonius draft',()=>{
 assert.deepEqual(auditedFavoniusProfiles(members,[profile,{...profile,id:'source-other'},{...profile,requiredBursts:{}},{...profile,members:['Arlecchino','Xingqiu','Fischl','Bennett']}]),[profile])
 let called=0;const fixedWeapons={Arlecchino:'wp1'};const fixedArtifacts={Arlecchino:{flower:'art1'}}
 const build={assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:Array.from({length:5},(_,j)=>'art'+i+j)}]))}
 const out=proposeAuditedFavonius(inventory,members,profile,(_inv,_members,opts)=>{called++;assert.equal(opts.fixedWeapons,fixedWeapons);assert.equal(opts.fixedArtifacts,fixedArtifacts);assert.equal(opts.respectLocks,true);assert.equal(opts.profiles.Xingqiu.weights.enerRech_,8);assert.deepEqual(opts.profiles.Nicole.mainStats.circlet,['critRate_']);assert.deepEqual(opts._seedWeaponKeys.Fischl,['FavoniusWarbow']);return {builds:[build,build]};},{options:{fixedWeapons,fixedArtifacts,respectLocks:true}})
 assert.equal(called,1);assert.equal(out.length,1);assert.equal(out[0].gearSource,'audited-source-favonius-er')
 assert.equal(proposeAuditedFavonius({weapons:[]},members,profile,()=>{throw Error('no missing weapon substitution')}).length,0)
})
