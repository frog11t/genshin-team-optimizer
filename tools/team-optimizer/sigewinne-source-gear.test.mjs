import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeSigewinneSourceGear} from '../../libs/gi/team-optimizer-core/sigewinne-source-gear.mjs'

test('Sigewinne exact source gear drafts prioritize real damage dealers without changing roster or legal options',()=>{
 const weapons={Sigewinne:'sig-fav-owned'}
 const artifacts={Xiangling:{sands:'er-sands-owned'}}
 const options={respectLocks:true,allowBorrow:false,fixedWeapons:weapons,fixedArtifacts:artifacts,
   profiles:{Sigewinne:{weights:{enerRech_:9,hp_:2},mainStats:{goblet:['hp_']}}}}
 const inv={weapons:[],artifacts:[]};const calls=[]
 const search=(input,order,opts)=>{calls.push({input,order,opts});return {builds:[{assignments:{foo:'1'}},{assignments:{foo:'2'}},{assignments:{foo:'3'}}]}}
 const mono=['Sigewinne','Furina','Yelan','Xingqiu']
 const vape=['Sigewinne','Furina','Xiangling','Bennett']
 for(const roster of [mono,vape]){
  const expected=[...roster]
  const result=proposeSigewinneSourceGear(inv,roster,search,{options})
  assert.equal(result.length,2);assert.equal(result[0].gearSource,'sigewinne-source-oriented')
  assert.deepEqual(roster,expected)
  assert.equal(calls.at(-1).input,inv)
  assert.equal(calls.at(-1).opts.respectLocks,true)
  assert.equal(calls.at(-1).opts.allowBorrow,false)
  assert.equal(calls.at(-1).opts.fixedWeapons,weapons)
  assert.equal(calls.at(-1).opts.fixedArtifacts,artifacts)
  assert.equal(calls.at(-1).opts.maxBuilds,2)
 }
 assert.deepEqual(calls[0].order,['Yelan','Sigewinne','Furina','Xingqiu'])
 assert.equal(calls[0].opts.profiles,options.profiles)
 assert.deepEqual(calls[1].order,['Xiangling','Sigewinne','Furina','Bennett'])
 for(const k of vape)assert.ok(calls[1].opts.profiles[k].weights.enerRech_>=7)
 assert.equal(calls[1].opts.profiles.Sigewinne.weights.enerRech_,9)
 assert.equal(calls[1].opts.profiles.Sigewinne.weights.hp_,2)
 assert.deepEqual(calls[1].opts.profiles.Sigewinne.mainStats.goblet,['hp_'])
 assert.equal(options.profiles.Sigewinne.weights.enerRech_,9)
 assert.deepEqual(proposeSigewinneSourceGear(inv,['Yelan','Sigewinne','Furina','Xingqiu'],search,{options}),[])
 assert.deepEqual(proposeSigewinneSourceGear(inv,['Sigewinne','Furina','Yelan','Bennett'],search,{options}),[])
 assert.deepEqual(proposeSigewinneSourceGear(inv,['Sigewinne','Furina','Yelan','Yelan'],search,{options}),[])
 assert.equal(calls.length,2)
})
