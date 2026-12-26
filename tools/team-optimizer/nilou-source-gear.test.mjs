import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeNilouSourceGear} from '../../libs/gi/team-optimizer-core/nilou-source-gear.mjs'
const roster=['Nilou','SangonomiyaKokomi','Lauma','Nahida']
const weapon=(id,key,refinement=5,location='',lock=false)=>({id,key,refinement,level:90,ascension:6,location,lock})
test('exact Nilou source energy drafts reserve owned Fav + Prototype Amber only and honor physical locks',()=>{
 const inventory={weapons:[weapon('fav1','FavoniusCodex',1),weapon('fav5','FavoniusCodex',5,'Nicole',true),
  weapon('amber','PrototypeAmber',4),weapon('lute','EtherlightSpindlelute',5,'Lauma',true),weapon('dock','TheDockhandsAssistant',1)],
 artifacts:[]}
 const calls=[];const search=(inv,order,opts)=>{calls.push({inv,order,opts});return {builds:[{assignments:{}},{assignments:{}},{assignments:{}}]}}
 const prior={fixedWeapons:{Nilou:'dock'},respectLocks:false,allowBorrow:true}
 const result=proposeNilouSourceGear(inventory,roster,search,{options:prior})
 assert.equal(result.length,2);assert.equal(result[0].gearSource,'nilou-source-energy')
 assert.deepEqual(calls[0].order,['SangonomiyaKokomi','Nilou','Lauma','Nahida'])
 assert.deepEqual(calls[0].opts.fixedWeapons,{Nilou:'dock',Nahida:'fav5',SangonomiyaKokomi:'amber',Lauma:'lute'})
 assert.deepEqual(prior.fixedWeapons,{Nilou:'dock'})
 assert.equal(calls[0].opts.profiles.Nahida.weights.enerRech_,12)
 assert.equal(calls[0].opts.profiles.SangonomiyaKokomi.weights.enerRech_,12)
 assert.equal(calls[0].opts.profiles.Nilou.weights.enerRech_,.1)
 assert.equal(calls[0].opts.maxBuilds,2)
 proposeNilouSourceGear(inventory,roster,search,{options:{...prior,respectLocks:true}})
 assert.equal(calls[1].opts.fixedWeapons.Nahida,'fav1')
 assert.deepEqual(proposeNilouSourceGear({...inventory,weapons:inventory.weapons.filter(w=>w.key!=='FavoniusCodex')},roster,search),[])
 assert.deepEqual(proposeNilouSourceGear(inventory,roster,search,{options:{fixedWeapons:{Nahida:'dock'}}}),[])
 assert.deepEqual(proposeNilouSourceGear(inventory,['Nilou','SangonomiyaKokomi','Lauma','Furina'],search),[])
 assert.equal(calls.length,2)
})
