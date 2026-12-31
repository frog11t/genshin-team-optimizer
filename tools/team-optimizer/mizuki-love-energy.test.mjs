import test from 'node:test'
import assert from 'node:assert/strict'
import {mizukiLoveFavWeapons,proposeMizukiLoveEnergy} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
import {mizukiLoveId,mizukiLoveRow} from '../../libs/gi/team-optimizer-core/sourced-mizuki-love.mjs'
const r=mizukiLoveRow.members,p={id:'source-'+mizukiLoveId}
const w=(id,key,location='',lock=false)=>({id,key,location,lock,level:90,ascension:6,refinement:1})
const inv=()=>({weapons:[w('c','FavoniusCodex'),w('s','FavoniusSword','Traveler',true),w('b','FavoniusWarbow','Diona',true),w('bb','FavoniusWarbow','Anastasya',true)]})
test('two distinct legal bows; exact equipped Traveler alias and locks survive',()=>{
 const got=mizukiLoveFavWeapons(inv(),r,{respectLocks:true,allowBorrow:false});assert.deepEqual(got,{Anastasya:'bb',Diona:'b',TravelerCryo:'s',YumemizukiMizuki:'c'})
 const x=inv();x.weapons.pop();assert.equal(mizukiLoveFavWeapons(x,r,{}),null)
 assert.equal(mizukiLoveFavWeapons(inv(),[r[0],r[1],r[3],r[3]],{}),null)
 assert.equal(mizukiLoveFavWeapons(inv(),r,{fixedWeapons:{Anastasya:'b',Diona:'b'}}),null)
 assert.equal(mizukiLoveFavWeapons(inv(),r,{fixedWeapons:{TravelerCryo:'c'}}),null)
})
test('locked unequipped, protected owners and illegal refinements are not freely borrowed',()=>{
 const x=inv();x.weapons[0].lock=true
 assert.equal(mizukiLoveFavWeapons(x,r,{respectLocks:true}),null)
 x.weapons[0].location='Klee';x.weapons[0].lock=false
 assert.equal(mizukiLoveFavWeapons(x,r,{protectedCharacters:['Klee']}),null)
 assert.equal(mizukiLoveFavWeapons(x,r,{allowBorrow:false}),null)
 x.weapons[0].location='';x.weapons[0].refinement=9
 assert.equal(mizukiLoveFavWeapons(x,r,{}),null)
})
test('real source only, independent bounded draft budget; no concessions when owned assignments are impossible',()=>{
 {
  let calls=0;const draft=(i,rs,opts)=>{calls++;assert.equal(opts.maxBuilds,4);assert.deepEqual(opts.fixedWeapons,mizukiLoveFavWeapons(i,rs,{}));return {builds:[]}}
  assert.deepEqual(proposeMizukiLoveEnergy(inv(),r,{id:'custom-local'},draft),[]);assert.equal(calls,0)
  assert.deepEqual(proposeMizukiLoveEnergy(inv(),r,p,draft),[]);assert.equal(calls,1)
  assert.deepEqual(proposeMizukiLoveEnergy(inv(),r,p,draft,{options:{fixedWeapons:{Anastasya:'missing'}}}),[]);assert.equal(calls,1)
 }
})
import {vesnaFaruzanFavWeapons,vesnaFaruzanId,energyDraftSource,proposeExactOwnedEnergy} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
const ves=['Vesna','Odette','Diona','Faruzan']
test('Faruzan/Diona: only support profiles, reusable physical matching, fixed and protected IDs stay reserved',()=>{
 const i={weapons:[w('d','FavoniusWarbow','Diona'),w('f','FavoniusWarbow','Faruzan')]}
 assert.equal(energyDraftSource(ves),vesnaFaruzanId);assert.equal(energyDraftSource(['Vesna','Odette','TravelerCryo','Faruzan']),undefined)
 assert.deepEqual(vesnaFaruzanFavWeapons(i,ves,{allowBorrow:false}),{Faruzan:'f',Diona:'d'})
 assert.equal(vesnaFaruzanFavWeapons(i,ves,{fixedWeapons:{Odette:'f'}}),null)
 assert.equal(vesnaFaruzanFavWeapons({weapons:i.weapons.slice(0,1)},ves),null)
 const profiles={Vesna:{weights:{eleMas:2}},Odette:{sets:['source-other']}};let calls=0
 const gear=(inv,r,o)=>{calls++;assert.deepEqual(o.profiles.Vesna,profiles.Vesna);assert.deepEqual(o.profiles.Odette,profiles.Odette);assert.deepEqual(o.profiles.Faruzan.mainStats.sands,['enerRech_']);assert.deepEqual(o.profiles.Diona.mainStats.circlet,['critRate_']);assert.equal(o.maxBuilds,4);return {builds:[]}}
 proposeExactOwnedEnergy(i,ves,{id:vesnaFaruzanId},gear,{options:{profiles}}); assert.equal(calls,1)
 proposeExactOwnedEnergy(i,ves,{id:'elsewhere'},gear,{options:{profiles}}); assert.equal(calls,1)
})
