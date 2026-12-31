import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeSupportWeaponNeighbors} from '../../libs/gi/team-optimizer-core/support-weapon-neighbors.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const members=['Neuvillette','Furina','Fischl','Sucrose']
const obs=[['PrototypeAmber',90,6,1],['FavoniusSword',90,6,1],['TheStringless',90,6,1],['TheWidsith',90,6,5],['TheWidsith',90,6,5],['EyeOfPerception',50,2,1]]
const weapons=obs.map(([key,level,ascension,refinement],i)=>({id:'w'+i,key,level,ascension,refinement}))
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts:[]}
const a=Object.fromEntries(members.map((m,i)=>[m,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
const flags={onlyMember:'Sucrose',utilitySupports:['Sucrose'],limit:1}
const cfg=loadout=>{const r=buildSimConfig({inventory,members,loadout,rounds:2,iterations:96,fixedProfile:{id:'probe',kind:'custom',members,active:'neuvillette',body:'neuvillette attack; furina attack; fischl attack; sucrose attack; wait(60);'}});assert(r.supported,r.reason);return r.config}
test('same-level/refinement physical twins of the support weapon must not consume its only measured alternative',()=>{
 const before=cfg(a), twin=cfg({...a,Sucrose:{...a.Sucrose,weaponId:'w4'}})
 assert.equal(before,twin)
 const probes=proposeSupportWeaponNeighbors(inventory,members,a,flags)
 assert.equal(probes.length,1)
 assert.equal(probes[0].toWeaponId,'w5');assert.notEqual(cfg(probes[0].assignments),before)
 for(const stat of [{level:80,ascension:6},{refinement:1}]){
  const alt={...inventory,weapons:inventory.weapons.slice(0,5).map(w=>w.id==='w4'?{...w,...stat}:w)}
  assert.equal(proposeSupportWeaponNeighbors(alt,members,a,flags)[0]?.toWeaponId,'w4')
 }
})
