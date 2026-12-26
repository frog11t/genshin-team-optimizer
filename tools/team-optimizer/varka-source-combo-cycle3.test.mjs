import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const members=['Varka','Venti','Nicole','Bennett']
test('Varka guide alternative uses current KQM two special Skill combo, not impossible third',()=>{
 const inventory={characters:members.map(key=>({key,constellation:0}))}
 const p=builtinRotations(inventory,members).find(p=>p.id==='source-guide-varka-venti-nicole-bennett')
 assert.ok(p); assert.equal(p.settleFrames,100)
 assert.deepEqual(p.requiredBursts,{Venti:1,Nicole:1,Bennett:1})
 assert.equal((p.body.match(/varka attack:2,skill;/g)||[]).length,2)
 assert.match(p.body,/varka attack:2,charge,walk; varka attack:2,charge,walk; varka attack:2,skill; varka attack:2,charge,walk; varka attack:2,skill; varka attack,charge;/)
})
