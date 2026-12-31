import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'

const members=['YumemizukiMizuki','Odette','TravelerCryo','Faruzan']
const old='source-guide-cross-mizuki-odette-traveler-faruzan'
const variant='source-guide-cross-mizuki-traveler-faruzan-odette'
const fixture=cons=>({characters:members.map(key=>({key,constellation:key==='Faruzan'?cons:0}))})
test('KQM conditional support-order alternatives are distinct and available on Faruzan C6',()=>{
 const proven=fixture(6),rows=builtinRotations(proven,members)
 const original=rows.find(x=>x.id===old),reverse=rows.find(x=>x.id===variant)
 assert.ok(original&&reverse)
 assert.equal(reverse.active,'travelercryo')
 assert.deepEqual(reverse.members,original.members)
 assert.equal(reverse.body,original.body.replace('odette skill:2; ','').replace('travelercryo skill; if i>0 { travelercryo attack,charge,burst; } ','')
  .replace('yumemizukimizuki skill; ','odette skill:2; yumemizukimizuki skill; ').replace(/^/,'travelercryo skill; if i>0 { travelercryo attack,charge,burst; } '))
 assert.equal(reverse.gearCoverage,'all-drafts')
 assert.ok(availableRotations(proven,null,members).some(x=>x.id===variant))
 assert.equal(findTeams({carry:members[0],inventory:proven,locked:members.slice(1)}).teams.filter(x=>members.every(k=>x.members.includes(k))).length,1)
 assert.ok(!builtinRotations(fixture(5),members).some(x=>[old,variant].includes(x.id)))
})
