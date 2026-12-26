import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {runRotationReplay,validateInput} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'

const carry='YumemizukiMizuki',members=[carry,'Furina','Sucrose','Ororon']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'weapon-'+i,artifactIds:[null,null,null,null,null]}]))
const trusted=availableRotations(inventory,null,members).find(p=>p.id==='source-guide-mizuki-furina-sucrose-ororon')
assert.ok(trusted)
const request={inventory,carry,members,loadout,customRotation:{members,baseId:trusted.id,body:trusted.body},objective:'average'}
const searchRequest={...request,mode:'gear',locked:members.slice(1)}
function fixture(profiles=[trusted]){
 const calls=[]
 const modules={sim:{availableRotations:()=>profiles,supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,
   simulateTeam:async args=>{calls.push(args);return {supported:true,iterations:args.iterations,rounds:args.rounds,dps:1000}}}}
 return {calls,modules,executable:'fixture'}
}
test('exact trusted advanced DSL can be replayed without relaxing arbitrary custom input',async()=>{
 assert.throws(()=>validateRotationBody(trusted.body,members))
 assert.equal(validateInput(searchRequest).customRotation.exactBaseOnly,true)
 const f=fixture()
 const result=await runRotationReplay({...request,rounds:2},f)
 assert.equal(result.custom.dps,result.reference.dps)
 assert.equal(f.calls.length,1)
 assert.equal(f.calls[0].fixedProfile.body, trusted.body)
 assert.equal(f.calls[0].fixedProfile.id, trusted.id)
 for(const customRotation of [{...request.customRotation,body:trusted.body+' wait(1);'},{...request.customRotation,baseId:'source-unknown'},{...request.customRotation,baseId:undefined}]){
  await assert.rejects(runRotationReplay({...request,customRotation},fixture()),e=>e.status===400)
 }
 await assert.rejects(runRotationReplay(request,fixture([])),e=>e.status===400)
 const wrongSameId={...trusted,body:'yumemizukimizuki skill;'}
 const same=fixture([wrongSameId,trusted])
 await runRotationReplay(request,same)
 assert.equal(same.calls[0].fixedProfile.body,trusted.body)
})
test('replay uses the original search range of 2 through 6 rounds, with strict integer bounds',async()=>{
 for(const rounds of [2,3,4,5,6]){
  const f=fixture()
  const result=await runRotationReplay({...request,rounds},f)
  assert.equal(result.meta.rounds,rounds)
  assert.equal(f.calls[0].rounds,rounds)
 }
 for(const rounds of [1,7,3.5,'6'])await assert.rejects(runRotationReplay({...request,rounds},fixture()),e=>e.status===400)
})
test('rotation editor defaults to the actual measured round count and exposes every backend option',async()=>{
 const app=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
 const start=app.indexOf(" const roundsLabel=el('label','Круги')"),end=app.indexOf(' for(const b of [runButton,addButton,reset])',start)
 assert.ok(start>0&&end>start)
 const block=app.slice(start,end)
 function inspect(row,meta){
  const ctx={row,meta,el:()=>({options:[],append(...args){this.options.push(...args)}}),
   Option:class{constructor(text,value){this.text=text;this.value=value}}}
  vm.runInNewContext(block+'\nthis.select=rounds;',ctx)
  return {value:ctx.select.value,options:Array.from(ctx.select.options,x=>x.value)}
 }
 assert.deepEqual(inspect({simulation:{supported:true,iterations:96,rounds:6}},{rounds:2}),{value:'6',options:['2','3','4','5','6']})
 assert.equal(inspect({}, {rounds:4}).value,'4')
 assert.equal(inspect({},{}).value,'2')
})

test('all current restricted-DSL source bodies remain eligible when copied exactly from their registered profile',async()=>{
 const {sourceRows}=await import('../../libs/gi/team-optimizer-core/dps-registry-data.mjs')
 let checked=0
 for(const row of sourceRows){
  try{validateRotationBody(row.body,row.members);continue}catch{}

  for(const constellation of [0,6]){
   const inventory={characters:row.members.map(key=>({key,level:90,ascension:6,constellation,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
   const profile=availableRotations(inventory,null,row.members).find(p=>p.id==='source-'+row.id&&p.body.trim()===row.body.trim())
   if(!profile)continue
   const result=validateInput({inventory,carry:row.carry,mode:'gear',locked:row.members.slice(1),customRotation:{members:row.members,baseId:profile.id,body:profile.body}})
   assert.equal(result.customRotation.exactBaseOnly,true,row.id)
   checked++;break
  }
  // A raw source may be unavailable at the synthetic C0/C6 extremes due to
  // other inventory gates; do not grant a bypass to unavailable profiles.
 }
 assert.ok(checked>=34,'current 34 independently audited advanced source bodies were not all tested')
})
