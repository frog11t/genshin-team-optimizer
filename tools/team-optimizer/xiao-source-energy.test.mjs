import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeXiaoTeamEnergy,xiaoTeamEnergyProfile,xiaoTeamEnergySource} from '../../libs/gi/team-optimizer-core/xiao-source-energy.mjs'
const members=['Xiao','Durin','Nicole','Xianyun']
const profile={id:xiaoTeamEnergyProfile,members,requiredBursts:{Xiao:1}}
const gear=tag=>({assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>tag+i+'-'+j)}]))})
test('exact energy source preserves caller constraints and bounds owned unique proposals',()=>{
 const options={respectLocks:true,fixedWeapons:{Xiao:'w0'},fixedArtifacts:{Nicole:{sands:'a2-2'}}}
 let got
 const a=gear('a'),b=gear('b'),c=gear('c')
 const shared=gear('d');shared.assignments.Durin.weaponId='w0'
 const out=proposeXiaoTeamEnergy({},members,profile,(_,m,o)=>{got=o;assert.deepEqual(m,members);return {builds:[shared,a,a,b,c]}},{options})
 assert.deepEqual(out.map(x=>x.gearSource),[xiaoTeamEnergySource,xiaoTeamEnergySource])
 assert.deepEqual(out[0].assignments,a.assignments);assert.deepEqual(out[1].assignments,b.assignments)
 assert.equal(got.profiles.Xiao.weights.enerRech_,7);assert.equal(got.profiles.Durin.weights.enerRech_,4);assert.equal(got.profiles.Xianyun.weights.enerRech_,4)
 assert.deepEqual(got.fixedWeapons,options.fixedWeapons);assert.deepEqual(got.fixedArtifacts,options.fixedArtifacts);assert.equal(got.respectLocks,true);assert.equal(got.seedLayouts,false);assert.equal(got.maxBuilds,2)
 assert.deepEqual(options,{respectLocks:true,fixedWeapons:{Xiao:'w0'},fixedArtifacts:{Nicole:{sands:'a2-2'}}})
})
test('different source or roster never enters energy lane',()=>{
 const never=()=>{throw Error('search should not run')}
 assert.deepEqual(proposeXiaoTeamEnergy({},members,{...profile,id:'generated-other'},never),[])
 assert.deepEqual(proposeXiaoTeamEnergy({},['Xiao','Durin','Nicole','Furina'],profile,never),[])
 assert.deepEqual(proposeXiaoTeamEnergy({},members,{...profile,requiredBursts:{}},never),[])
})
