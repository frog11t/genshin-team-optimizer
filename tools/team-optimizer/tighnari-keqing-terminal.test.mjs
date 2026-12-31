import test from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations,buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {verifiedTerminalFrames} from '../../libs/gi/team-optimizer-core/terminal-settlement.mjs'
const id='source-tNCrtmpDPknf'
function fixture(carry,cons=0) {
 const members=[carry,carry==='Keqing'?'Tighnari':'Keqing','Fischl','Nahida']
 const wp={Keqing:'FavoniusSword',Tighnari:'FavoniusWarbow',Fischl:'FavoniusWarbow',Nahida:'FavoniusCodex'}
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Tighnari'?cons:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:members.map((k,i)=>({key:wp[k],id:'wp'+i,level:90,ascension:6,refinement:1}))}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:Array(5).fill(null)}]))
 const profile=availableRotations(inventory,loadout,members).find(x=>x.id===id)
 assert.ok(profile)
 return {members,carry,profile,inventory,loadout}
}
for(const carry of ['Keqing','Tighnari']){
 test(carry+': both final branches finish before the projectile settlement; other rotations are unaffected',()=>{
  const {profile,...request}=fixture(carry)
  assert.equal(verifiedTerminalFrames(profile),54)
  assert.equal(verifiedTerminalFrames({...profile,id:'source-unknown'}),null)
  assert.equal(verifiedTerminalFrames({...profile,body:profile.body+' keqing attack;'}),null)
  const c=buildSimConfig({...request,fixedProfile:profile,rounds:4,iterations:96})
  assert.equal(c.supported,true,c.reason)
  assert.equal(c.tailWaitPolicy,'54f')
  assert.match(c.config,/print\("go-team-round-end:", i\); \}\nwait\(54\);\n$/)
 })
 for(const cons of [0,6])test(carry+' C'+cons+': replaying the published rotation counts all final Wreath/Clusterblooms', {skip:!process.env.GTO_TEST_NATIVE},async()=>{
   const {profile,...request}=fixture(carry,cons)
   const result=await runRotationReplay({...request,rounds:2,customRotation:{members:request.members,baseId:id,body:profile.body}}, {executable:process.env.GTO_TEST_NATIVE})
   const d=result.custom
   assert.equal(d.supported,true,d.reason)
   assert.equal(d.roundProof.qualifiedTrials,96)
   assert.equal(d.tailWaitPolicy,'54f')
   const char=d.detail.ensemble.characters.find(c=>c.key==='Tighnari')
   const counts={}
   for(const s of char.damageInstances){const name=s.key.replace(/ \(spread\)$/,'');counts[name]=(counts[name]||0)+s.value}
   assert.equal(counts['Fully-Charged Aimed Shot (Wreath Arrow)'],6,JSON.stringify(counts))
   assert.equal(counts['Clusterbloom Arrow'],24)
   assert.equal(counts['Secondary Tanglevine Shaft'],counts['Tanglevine Shaft'])
 })
}
