import test from 'node:test'
import assert from 'node:assert/strict'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations,buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {verifiedTerminalFrames} from '../../libs/gi/team-optimizer-core/terminal-settlement.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
const cases=[['jhwp9ptPhRcq','Faruzan'],['WnQDrQjwfqb9','Faruzan'],['WnQDrQjwfqb9','KaedeharaKazuha']]
const wps={Faruzan:'FavoniusWarbow',Jean:'FavoniusSword',LanYan:'FavoniusCodex',Furina:'FavoniusSword',KaedeharaKazuha:'FavoniusSword',Bennett:'FavoniusSword'}
function fixture(sourceId,carry,cons) {
 const {members}=sourceRows.find(p=>p.id===sourceId&&p.carry===carry)
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Faruzan'?cons:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((k,i)=>({key:wps[k],id:'wp'+i,level:90,ascension:6,refinement:1})),artifacts:members.map((k,i)=>({id:'er'+i,location:k,slotKey:'sands',setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:'enerRech_',substats:[]}))}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'wp'+i,artifactIds:[null,null,'er'+i,null,null]}]))
 const id='source-'+sourceId
 const profile=availableRotations(inventory,loadout,members).find(p=>p.id===id)
 assert.ok(profile)
 return {members,carry,profile,inventory,loadout}
}
for(const [id,carry] of cases){
 test(id+' '+carry+': exact winding arrow gets one final settling window, not per round',()=>{
  const {profile,...req}=fixture(id,carry,0)
  assert.equal(verifiedTerminalFrames(profile),44)
  assert.equal(verifiedTerminalFrames({...profile,id:'source-unrelated'}),null)
  assert.equal(verifiedTerminalFrames({...profile,body:profile.body+' faruzan attack;'}),null)
  const cfg=buildSimConfig({...req,fixedProfile:profile,rounds:4,iterations:96})
  assert.equal(cfg.supported,true,cfg.reason)
  assert.match(cfg.config,/print\("go-team-round-end:", i\); \}\nwait\(44\);\n$/)
 })
 for(const cons of [0,1,6])test(id+' '+carry+' C'+cons+': true native replay includes all terminal Hurricane/Collapse hits',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
  const {profile,...req}=fixture(id,carry,cons)
  const {custom:d}=await runRotationReplay({...req,rounds:2,customRotation:{members:req.members,baseId:profile.id,body:profile.body}},{executable:process.env.GTO_TEST_NATIVE})
  assert.equal(d.supported,true,d.reason)
  assert.equal(d.roundProof.qualifiedTrials,96)
  const counts=Object.fromEntries(d.detail.ensemble.characters.find(c=>c.key==='Faruzan').damageInstances.map(s=>[s.key,s.value]))
  assert.equal(counts['Fully-Charged Aimed Shot (Hurricane Arrow)'],cons===0?6:10)
  // C6 may trigger extra vortices from Burst. Only C0/C1 admit equality.
  if(cons<6)assert.equal(counts['Pressurized Collapse'],cons===0?6:10)
  else assert.ok(counts['Pressurized Collapse']>=10)
 })
}
