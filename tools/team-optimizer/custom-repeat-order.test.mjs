import test from 'node:test'
import assert from 'node:assert/strict'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
const members=['KaedeharaKazuha','Faruzan','Furina','Escoffier'],carry=members[0],w=['FavoniusSword','FavoniusWarbow','FavoniusSword','FavoniusLance']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((k,i)=>({id:'w'+i,key:w[i],level:90,ascension:6,refinement:1})),artifacts:[]}
const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
const raw='kazuha skill:1[hold=1], high_plunge[collision=1]; wait(120);',canonical=raw.replace('skill:1[hold=1]','skill[hold=1]:1')
test('both written repeat orders canonicalize after full validation; native line comments can be pasted',()=>{
 for(const body of [canonical,raw,raw+' # last line',raw+' // last line','# sample\n'+raw])assert.equal(validateRotationBody(body,members),canonical)
 const many='kazuha skill : 1 \n[hold=1], high_plunge:2[collision=1];'
 assert.equal(validateRotationBody(many,members).replace(/\s/g,''),'kazuhaskill[hold=1]:1,high_plunge[collision=1]:2;')
 for(const bad of ['kazuha skill:11[hold=1];','kazuha skill:1[arbitrary=1];','kazuha skill:1[hold=1]:2;','# only a comment'])assert.throws(()=>validateRotationBody(bad,members))
})
test('public edited replay in both repeat orders and with pasted comments is identical in all native trials',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 let scores=null
 for(const body of [raw,canonical,canonical+' # from the guide']){
  const {custom:r}=await runRotationReplay({inventory,members,carry,loadout,rounds:2,customRotation:{members,baseId:'',body}},{executable:process.env.GTO_TEST_NATIVE})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96)
  const current=[r.damage,r.dps,r.duration,r.roundProof.configSha256]
  if(scores)assert.deepEqual(current,scores);else scores=current
 }
})
