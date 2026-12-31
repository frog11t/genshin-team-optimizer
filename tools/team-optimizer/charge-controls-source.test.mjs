import test from 'node:test'
import assert from 'node:assert/strict'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {knownCharacterWeaponTypes} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const makeMembers=lead=>[lead,'Furina','Xilonen','Durin']
for(const [lead,accepted,denied] of [
 ['Neuvillette',['charge[ticks=1],dash','charge[short=1]','charge[ticks=4,short=0],skill'],
  ['charge[ticks=0]','charge[beams=1]','skill[ticks=1]','charge[short=1,ticks=4]','charge[ticks=1,short=1]']],
 ['Sandrone',['charge[beams=6]','charge[beams=3]','charge[frames=181]'],
  ['charge[beams=7]','charge[beams=0]','charge[beams=1,frames=80]','charge[frames=80,beams=1]','charge[short=1]','skill[beams=1]']],
]){
 test(lead+': accepts only model-specific, non-conflicting beam controls',()=>{
  const members=makeMembers(lead)
  for(const act of accepted){const s=lead.toLowerCase()+' '+act+';';assert.equal(validateRotationBody(s,members),s)}
  for(const act of denied)assert.throws(()=>validateRotationBody(lead.toLowerCase()+' '+act+';',members))
 })
}
const opt={skip:!process.env.GTO_TEST_NATIVE}
async function replay(lead,cons,flag){
 const members=makeMembers(lead),fav={sword:'FavoniusSword',claymore:'FavoniusGreatsword',polearm:'FavoniusLance',bow:'FavoniusWarbow',catalyst:'FavoniusCodex'}
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:key===lead?cons:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((key,i)=>({id:'w'+i,key:fav[knownCharacterWeaponTypes[key]],level:90,ascension:6,refinement:1})),artifacts:[]}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
 const body=lead==='Neuvillette'?'neuvillette skill,charge'+flag+',dash; wait(180); wait(100);':'sandrone charge'+flag+',skill; furina attack; wait(180); wait(180); wait(160);'
 const {custom}=await runRotationReplay({inventory,members,carry:lead,loadout,rounds:2,customRotation:{members,body}},{executable:process.env.GTO_TEST_NATIVE})
 return custom
}
test('Neuvillette 1/4/full ticks and alternate short CA produce different paired damage and strict receipts',opt,async()=>{
 const [one,four,full,short]=await Promise.all(['[ticks=1]','[ticks=4]','','[short=1]'].map(f=>replay('Neuvillette',0,f)))
 for(const r of [one,four,full,short])assert.equal(r.roundProof?.qualifiedTrials,96,r.reason)
 assert.ok(one.damage<four.damage&&four.damage<full.damage);assert.notEqual(one.damage,short.damage)
})
test('Sandrone C1 five/six beams supported with sufficient Decode headroom; C0 not promoted',opt,async()=>{
 const [three,five,six,c0]=await Promise.all([[1,'[beams=3]'],[1,'[beams=5]'],[1,'[beams=6]'],[0,'[beams=6]']].map(([c,f])=>replay('Sandrone',c,f)))
 for(const r of [three,five,six])assert.equal(r.roundProof?.qualifiedTrials,96,r.reason)
 assert.ok(three.damage<five.damage&&five.damage<six.damage)
 assert.equal(c0.supported,false);assert.match(c0.reason,/more than 3 beams/)
})
