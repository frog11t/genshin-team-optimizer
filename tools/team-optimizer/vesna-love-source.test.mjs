import assert from 'node:assert/strict'
import test from 'node:test'
import {vesnaLoveRow as src} from '../../libs/gi/team-optimizer-core/sourced-vesna-love.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {needsAnastasyaSealEngine,supportsAnastasyaSealEngine} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('new Vesna Love quartet uses exact returns, two required Q, optional Vesna Q and complete final Triumph',()=>{
 for(const cons of [0,6]){
  const i={characters:src.members.map(key=>({key,constellation:key==='Vesna'?cons:0}))}
  const p=builtinRotations(i,src.members).find(x=>x.id==='source-'+src.id);assert.ok(p);assert.equal(p.body,src.body)
  assert.match(p.body,/vodyanitsa skill,burst; anastasya skill,burst; odette skill:2; vesna skill:3;/)
  assert.ok(p.body.endsWith('anastasya swap;'));assert.deepEqual(p.requiredBursts,{Vodyanitsa:1,Anastasya:1});assert.equal(p.settleFrames,32)
  assert.ok(needsAnastasyaSealEngine(p));assert.ok(needsAnastasyaSealEngine({id:'custom-local',baseId:p.id}));assert.equal(supportsAnastasyaSealEngine('base-paired-seed1-roundproof1-buffaudit8-qa20261228','base'),false)
  assert.doesNotThrow(()=>validateRotationBody(p.body,src.members))
 }
})
