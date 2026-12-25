import test from 'node:test'
import assert from 'node:assert/strict'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
import {withRequiredBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
import {reserveRotationCoverage} from '../../libs/gi/team-optimizer-core/rotation-selection.mjs'
const baseId='generated-mavuika-cross-long-control-natural-ttds-mona'
function run(members,ttds=true){
 const inventory={characters:members.map(key=>({key,constellation:0})),weapons:ttds?[{key:'ThrillingTalesOfDragonSlayers',id:'mona-ttds',location:'Mona'}]:[]}
 return generatedProfiles(members,{inventory,loadout:ttds?{Mona:{weapon:{key:'ThrillingTalesOfDragonSlayers'},weaponId:'mona-ttds'}}:{}})
}
test('one optional exact TTDS Mona challenger uses native Bennett Q, preserves all other actions',()=>{
 const members=['Mavuika','Mona','Xilonen','Bennett']
 const all=run(members),base=all.find(p=>p.id===baseId),strict=all.filter(p=>p.id.endsWith('-bennett-sustained-q'))
 assert.ok(base);assert.equal(strict.length,1)
 const p=strict[0]
 assert.equal(p.id,baseId+'-bennett-sustained-q')
 assert.equal(p.body,base.body.replace('if .bennett.burst.ready { bennett burst; }','bennett burst;'))
 assert.match(base.body,/if \.bennett\.burst\.ready \{ bennett burst; \}/)
 assert.match(p.body,/if \.mona\.burst\.ready \{ mona burst; \}/)
 assert.deepEqual(p.requiredBursts,{Mavuika:1,Bennett:1})
 assert.notEqual(rotationBehaviorKey(base),rotationBehaviorKey(p))
 assert.equal(p.ttdsHolder,base.ttdsHolder)
 assert.equal(p.active,base.active)
 assert.ok(p.sources.includes('https://keqingmains.com/q/mavuika-quickguide/#Example_Teams'))
 assert.equal(all.at(-1),p)
 const body=withRequiredBurstCadence(p.body,p.requiredBursts,{Mavuika:'mavuika',Bennett:'bennett',Mona:'mona',Xilonen:'xilonen'},124)
 for(const m of ['Bennett','Mavuika'])assert.ok(body.includes('go-team-q-short:'+m))
 for(const m of ['Mona','Xilonen'])assert.ok(!body.includes('go-team-q-short:'+m))
 const requests=all.map(p=>({p,i:0}));assert.ok(reserveRotationCoverage(requests).has(requests.at(-1)))
})
test('no other team, carry, gear handoff or combo gets mandatory Bennett Q',()=>{
 for(const m of [
  ['Mavuika','Furina','Xilonen','Bennett'],
  ['Mavuika','Mona','Citlali','Bennett'],
  ['Mavuika','Mona','Xilonen','Nicole'],
  ['Skirk','Mona','Escoffier','Vodyanitsa'],
 ])assert.ok(run(m).every(p=>!p.id.endsWith('-bennett-sustained-q')))
 assert.ok(run(['Mavuika','Mona','Xilonen','Bennett'],false).every(p=>!p.id.endsWith('-bennett-sustained-q')))
})
