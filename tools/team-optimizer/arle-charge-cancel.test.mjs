import test from 'node:test'
import assert from 'node:assert/strict'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
const members=['Arlecchino','Citlali','Sucrose','Bennett']
test('Arlecchino can suppress her CA hit only with an explicit immediate cancel',()=>{
  for(const action of ['dash','jump']){
    const s='arlecchino charge[early_cancel=1],'+action+',attack:3;'
    assert.equal(validateRotationBody(s,members),s)
  }
  assert.doesNotThrow(()=>validateRotationBody('arlecchino charge[early_cancel=0],attack:3;',members))
  for(const s of ['arlecchino charge[early_cancel=1];','arlecchino charge[early_cancel=1],attack;','arlecchino charge:2[early_cancel=1],dash;','arlecchino charge[early_cancel=1]:2,dash;','arlecchino charge[early_cancel=1]; citlali dash;','arlecchino charge[early_cancel=2],dash;','arlecchino skill[early_cancel=1],dash;','citlali charge[early_cancel=1],dash;','arlecchino charge[early_cancel=1,early_cancel=1],dash;'])
    assert.throws(()=>validateRotationBody(s,members),undefined,s)
})
