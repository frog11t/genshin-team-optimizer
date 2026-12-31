import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {cmcEscoAlyoshaRows,cmcEscoAlyoshaIds,checksCmcEscoAlyosha,provesCmcEscoAlyosha,provesCmcEscoAlyoshaRounds} from '../../libs/gi/team-optimizer-core/sourced-cmc-esco-alyosha.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const ids=cmcEscoAlyoshaIds.map(x=>'source-'+x),members=['TravelerCryo','Alyosha','Escoffier','Sucrose']
const inv=s=>({characters:members.map(key=>({key,constellation:key==='Alyosha'?s:0}))})
test('short CMC Escoffier source requires only Alyosha C2, actual C0/C1 remains conditional',()=>{
 for(const s of [0,1,2,6]){
  const inventory=inv(s),rows=builtinRotations(inventory,members).filter(x=>ids.includes(x.id)),conditional=conditionalBuiltinRotations(inventory,members).filter(x=>ids.includes(x.id))
  assert.deepEqual(rows.map(x=>x.id),s>=2?ids:[])
  assert.deepEqual(conditional.map(x=>x.id),s>=2?[]:ids)
  for(const p of conditional){
   assert.deepEqual(p.unmetConstellations,[{character:'Alyosha',current:s,required:2}])
   assert.equal(p.intendedSourceValid,false)
  }
  for(const p of [...rows,...conditional]){
   assert.equal(validateRotationBody(p.body,members),p.body.trim())
   assert.equal(p.requiredBursts.TravelerCryo,1)
   assert.equal(p.requiredBursts.Alyosha,undefined)
   assert.ok(checksCmcEscoAlyosha(p,p.body))
   assert.ok(!checksCmcEscoAlyosha(p,p.body+' wait(60);'))
  }
 }
})
const ex=n=>({min:n,max:n,mean:n})
const stat=(n,c,q)=>({character_actions:[{sources:{skill:ex(n),charge:ex(c),burst:ex(n)}},{sources:{skill:ex(n),burst:ex(q)}}]})
test('native ensemble and round proofs demand real alternating Q; unmet support diagnostic does not invent missing casts',()=>{
 assert.ok(provesCmcEscoAlyosha(stat(4,16,2),members,4,ids[0]))
 assert.ok(provesCmcEscoAlyosha(stat(4,20,2),members,4,ids[3]))
 assert.equal(provesCmcEscoAlyosha(stat(4,16,1),members,4,ids[0]),false)
 assert.ok(provesCmcEscoAlyosha(stat(4,16,1),members,4,ids[0],true))
 assert.equal(provesCmcEscoAlyosha(stat(4,15,1),members,4,ids[0],true),false)
 const rounds=Array.from({length:4},(_,i)=>({byCharacter:{TravelerCryo:{skill:1,burst:1},Alyosha:{skill:1,burst:Number(i%2===0)}}}))
 assert.ok(provesCmcEscoAlyoshaRounds({rounds},4))
 rounds[2].byCharacter.Alyosha.burst=0;rounds[3].byCharacter.Alyosha.burst=1
 assert.equal(provesCmcEscoAlyoshaRounds({rounds},4),false)
 assert.ok(provesCmcEscoAlyoshaRounds({rounds},4,true))
 rounds[3].byCharacter.TravelerCryo.burst=0
 assert.equal(provesCmcEscoAlyoshaRounds({rounds},4,true),false)
})
