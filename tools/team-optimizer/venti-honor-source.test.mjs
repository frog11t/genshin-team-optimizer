import test from 'node:test'
import assert from 'node:assert/strict'
import {ventiHonorRow as row,checksVentiHonor,provesVentiHonor} from '../../libs/gi/team-optimizer-core/sourced-venti-honor.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('7.3 Venti ordered profile: neutral initial skill and no invented Traveler charge',()=>{
 const m=row.members,p=builtinRotations({characters:m.map(key=>({key,constellation:0}))},m).find(x=>x.id==='source-'+row.id)
 assert.ok(p);assert.equal(validateRotationBody(p.body,m),p.body)
 assert.deepEqual(p.requiredBursts,{Venti:1,TravelerCryo:1,Anastasya:1})
 assert.ok(p.body.startsWith('venti skill; travelercryo skill,burst; odette skill:2; venti skill,burst;'))
 assert.ok(!p.body.includes('charge'));assert.ok(checksVentiHonor({id:'custom-local',baseId:p.id},p.body));assert.equal(checksVentiHonor(p,p.body+' venti attack;'),false)
})
test('reject missed absorption and incomplete Stellar Doom',()=>{
 const n=4,eq=k=>({min:k,max:k}),q="Wind's Grand Ode"
 const a={'Palestar Edict: Doom 1':eq(20),...Object.fromEntries([1,2,3].map(k=>['Palestar Edict: Doom '+k+' (Stellar Swirl)',eq(4)]))}
 const v={'Skyward Sonnett (Press)':eq(8),[q]:eq(80),[q+' (Absorbed)']:eq(60)}
 const stats={source_damage_instances:[{sources:a},{sources:{}},{sources:v},{sources:{}}]};assert.ok(provesVentiHonor(stats,row.members,n))
 v[q+' (Absorbed)'].min=59;assert.equal(provesVentiHonor(stats,row.members,n),false)
 v[q+' (Absorbed)'].min=60;a['Palestar Edict: Doom 2 (Stellar Swirl)'].max=5;assert.equal(provesVentiHonor(stats,row.members,n),false)
 assert.equal(provesVentiHonor(null,row.members,n),false);assert.equal(provesVentiHonor(stats,row.members,-1),false)
})
