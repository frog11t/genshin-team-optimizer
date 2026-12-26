import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeSethosDoubleBurstGear} from '../../libs/gi/team-optimizer-core/sethos-double-burst-gear.mjs'
const roster=['Sethos','Fischl','Mona','Nahida']
const weapon=(id,key,refinement=5,location='',lock=false)=>({id,key,refinement,level:90,ascension:6,location,lock})
test('exact two-Burst Sethos source adds owned energy drafts, preserving ordinary gear and user locks',()=>{
 const inv={weapons:[weapon('cloud1','Cloudforged',1),weapon('cloud5','Cloudforged',5,'Venti',true),weapon('fav','FavoniusCodex'),weapon('other','AquaSimulacra',1)],artifacts:[]}
 const calls=[]
 const search=(inventory,members,options)=>{calls.push({inventory,members,options});return {builds:[{assignments:{}},{assignments:{}},{assignments:{}}]}}
 const options={fixedWeapons:{Fischl:'other'},respectLocks:true,profiles:{Mona:{weights:{enerRech_:9,critRate_:2}}}}
 const out=proposeSethosDoubleBurstGear(inv,roster,search,{options})
 assert.equal(out.length,4)
 assert.ok(out.every(r=>r.gearSource==='sethos-double-burst-energy'))
 assert.equal(calls.length,2)
 assert.deepEqual(calls[0].options.fixedWeapons,{Fischl:'other'})
 assert.deepEqual(calls[1].options.fixedWeapons,{Fischl:'other',Sethos:'cloud1',Mona:'fav'})
 assert.equal(calls[1].options.respectLocks,true)
 assert.equal(calls[1].options.profiles.Mona.weights.enerRech_,9)
 assert.equal(calls[1].options.profiles.Mona.weights.critRate_,2)
 assert.equal(calls[1].options.maxBuilds,2)
 assert.deepEqual(options.fixedWeapons,{Fischl:'other'})
 assert.deepEqual(roster,membersOrder())
 assert.deepEqual(proposeSethosDoubleBurstGear(inv,['Sethos','Fischl','Mona','Lauma'],search),[])
 assert.deepEqual(proposeSethosDoubleBurstGear(inv,['Mona','Sethos','Fischl','Nahida'],search),[])
 const absent=proposeSethosDoubleBurstGear({weapons:[],artifacts:[]},roster,search,{options})
 assert.equal(absent.length,2)
 assert.equal(calls.length,3)
})
const membersOrder=()=>['Sethos','Fischl','Mona','Nahida']
test('source energy search can preserve the legal Fischl bow from an actual first draft',()=>{
 const inv={weapons:[weapon('cloud','Cloudforged'),weapon('fav','FavoniusCodex'),weapon('aqua','AquaSimulacra',1)],artifacts:[]}
 const calls=[]
 const search=(inventory,members,options)=>{calls.push(options);return {builds:[{assignments:{Fischl:{weaponId:'aqua'}}},{assignments:{}}]}}
 const out=proposeSethosDoubleBurstGear(inv,roster,search)
 assert.equal(out.length,4)
 assert.equal(calls.length,3)
 assert.deepEqual(calls[2].fixedWeapons,{Sethos:'cloud',Mona:'fav',Fischl:'aqua'})
 assert.equal(new Set(Object.values(calls[2].fixedWeapons)).size,3)
 const locked=structuredClone(inv);locked.weapons.find(w=>w.id==='aqua').lock=true;locked.weapons.find(w=>w.id==='aqua').location='Venti'
 calls.length=0
 proposeSethosDoubleBurstGear(locked,roster,search,{options:{respectLocks:true}})
 assert.equal(calls.length,2)
})
