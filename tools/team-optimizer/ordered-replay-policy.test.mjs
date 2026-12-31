import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {searchWorkerLimit} from '../../libs/gi/team-optimizer-core/search-worker-policy.mjs'
const carry='YumemizukiMizuki',members=[carry,'Furina','Sucrose','Ororon']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'weapon-'+i,artifactIds:[null,null,null,null,null]}]))
const source=availableRotations(inventory,null,members).find(p=>p.id==='source-guide-mizuki-furina-sucrose-ororon')
const request={inventory,carry,members,loadout,customRotation:{members,baseId:source.id,body:source.body},objective:'average'}
test('ordered native replay only for exclusive serialized slot, seeded strict capable engine and spare budget',async()=>{
 for(const [exclusive,capable,proof] of [[false,true,true],[true,false,true],[true,true,false],[true,true,true]]){
  const calls=[];const options={exclusiveNativeReplay:exclusive,concurrency:2,executable:'test-local-engine',modules:{sim:{availableRotations:()=>[source],supportsSeed:async()=>true,hasNativeRoundProof:async()=>proof,supportsOrderedNativeWorkers:async()=>capable,simulateTeam:async a=>{calls.push(a);return {supported:true,dps:1}}}}}
  await runRotationReplay(request,options);assert.equal(calls.length,1)
  if(exclusive&&capable&&proof&&searchWorkerLimit(2)>1)assert.equal(calls[0].optimizerOrderedWorkers,2)
  else assert.equal(calls[0].optimizerOrderedWorkers,undefined)
  assert.equal(calls[0].optimizerAppSample,undefined,'replay keeps full control sample')
 }
})
test('HTTP policy marks replay exclusive only if server request cap is 1',()=>{
 const s=fs.readFileSync(new URL('../../libs/gi/team-optimizer-core/server.mjs',import.meta.url),'utf8')
 assert.match(s,/exclusiveNativeReplay:replayRoute&&requestsMax===1/)
})
