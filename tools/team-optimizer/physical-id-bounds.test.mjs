import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {indexOwnedPhysicalItems} from '../../libs/gi/team-optimizer-core/physical-inventory-index.mjs'
import {validateInput,runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const start=source.indexOf('function indexUiPhysicalItems('),end=source.indexOf('// Enforce the same strict-round',start)
const ctx=vm.createContext({})
vm.runInContext("const teamInventoryBounds={characters:400,weapons:2500,artifacts:12000};"+source.slice(start,end)+';this.index=indexUiPhysicalItems;',ctx)
const members=['Bennett','Furina','Jean','Qiqi']
const fixture=()=>({characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:members.map((location,i)=>({key:'DullBlade',id:'w'+i,location,level:1,ascension:0,refinement:1})),artifacts:[]})
const body='bennett attack; wait(40);'
const profile={id:'test',kind:'custom',members,active:'Bennett',body}
const request=inventory=>({inventory,carry:members[0],members,mode:'gear',locked:members.slice(1),customRotation:{members,body}})
test('explicit physical IDs rejected at import if replay cannot represent them, on both backend and frontend',()=>{
 for(const id of ['x'.repeat(200),'bad\nkey','bad\u0000key']){
  for(const kind of ['weapon','artifact']){
   assert.throws(()=>ctx.index([{id}],kind),/ID/)
   assert.throws(()=>indexOwnedPhysicalItems([{id}],kind),/ID/)
   const inv=fixture();inv[kind+'s'].push({id})
   assert.throws(()=>validateInput(request(inv)),e=>e.status===400&&/ID/.test(e.message))
  }
 }
 for(const id of ['x'.repeat(199),'ordinary_123',7,0,null,'']){
  assert.deepEqual(Array.from(ctx.index([{id}],'weapon').keys()),Array.from(indexOwnedPhysicalItems([{id}],'weapon').keys()))
 }
})
test('long generated idless collision handle remains replayable without changing physical identity',async()=>{
 const inv=fixture();inv.weapons[0].id=null
 // All explicit IDs are within the valid bound. A synthetic fallback can
 // legitimately be one character longer when all predecessor IDs exist.
 const prefix='weapon@0'
 for(let n=0;n<200-prefix.length;n++)inv.weapons.push({id:prefix+'@'.repeat(n),key:'DullBlade',level:1,ascension:0,refinement:1,location:''})
 const index=indexOwnedPhysicalItems(inv.weapons,'weapon')
 const generated=[...index.entries()].find(([,item])=>item===inv.weapons[0])[0]
 assert.equal(generated.length,200)
 assert.equal(ctx.index(inv.weapons,'weapon').get(generated),inv.weapons[0])
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:i?inv.weapons[i].id:generated,artifactIds:[null,null,null,null,null]}]))
 const config=buildSimConfig({inventory:inv,loadout,members,fixedProfile:profile,iterations:1})
 assert.equal(config.supported,true,config.reason)
 const replay=await runRotationReplay({...request(inv),loadout},{executable:'fixture',modules:{sim:{availableRotations:()=>[],supportsSeed:async()=>true,
   simulateTeam:async args=>{assert.equal(args.loadout.Bennett.weaponId,generated);return {supported:true,dps:1000}}}}})
 assert.equal(replay.custom.supported,true)
 const impossible={...loadout,Bennett:{...loadout.Bennett,weaponId:generated+'@'}}
 await assert.rejects(runRotationReplay({...request(inv),loadout:impossible},{executable:'fixture'}),e=>e.status===400&&/экипировк|оружие/.test(e.message))
})
