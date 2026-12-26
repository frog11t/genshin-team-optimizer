import test from 'node:test'
import assert from 'node:assert/strict'
import {sourcedRosters,getCarryCapability,conditionalCarryOptions} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const m=['Xianyun','Faruzan','Furina','Bennett']
const inv=(n)=>({characters:m.map(key=>({key,constellation:key==='Xianyun'?n:6}))})
test('C6-only Xianyun enhanced-skill spam is not offered at any C0-C5',()=>{
 for(let c=0;c<6;c++){
  const i=inv(c)
  assert.equal(sourcedRosters('Xianyun',i.characters).length,0)
  assert.equal(getCarryCapability('Xianyun',i).tier,'manual')
  assert.equal(availableRotations(i,null,m).some(p=>p.id.includes('drTd7wMWrQtw')),false)
 }
 assert.deepEqual(conditionalCarryOptions.Xianyun,[{members:m,requiresConstellations:{Xianyun:6}}])
})
test('C6 Xianyun retains authored source; C0 support in Xiao source remains available',()=>{
 const i=inv(6)
 assert.equal(getCarryCapability('Xianyun',i).tier,'automatic')
 assert.equal(sourcedRosters('Xianyun',i.characters).length,1)
 assert.ok(availableRotations(i,null,m).some(p=>p.id==='source-drTd7wMWrQtw'))
 const support=['Xiao','Durin','Nicole','Xianyun']
 const s={characters:support.map(key=>({key,constellation:0}))}
 assert.ok(availableRotations(s,null,support).some(p=>p.id==='source-nz6qkNj8rHT7'))
})
