import test from 'node:test'
import assert from 'node:assert/strict'
import {lohenVesnaSourceRows} from '../../libs/gi/team-optimizer-core/sourced-lohen-vesna.mjs'
test('Vesna source Odette Q is offered on every even round through 6, not just second',()=>{
 const p=lohenVesnaSourceRows.find(r=>r.id==='guide-vesna-odette-travelercryo-vodyanitsa')
 assert.ok(p)
 assert.match(p.body,/if \(i==1 \|\| i==3 \|\| i==5\) && \.odette\.burst\.ready/)
 assert.ok(p.body.includes('odette burst; if .odette.skill.ready { odette skill; }'))
})
