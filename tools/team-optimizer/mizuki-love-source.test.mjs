import test from 'node:test'
import assert from 'node:assert/strict'
import {mizukiLoveRow as row} from '../../libs/gi/team-optimizer-core/sourced-mizuki-love.mjs'
import {needsAnastasyaSealEngine} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {terminalSettlementFrames} from '../../libs/gi/team-optimizer-core/terminal-settlement.mjs'
test('Mizuki Love quartet: four paid bursts per round, full Dreamdrifter field time and two last snack hits',()=>{
 const inventory={characters:row.members.map(key=>({key,constellation:0}))}, p=builtinRotations(inventory,row.members).find(p=>p.id==='source-'+row.id)
 assert.ok(p);assert.equal(validateRotationBody(p.body,row.members),row.body)
 assert.equal(Object.keys(p.requiredBursts).length,4);assert.deepEqual([...new Set(Object.values(p.requiredBursts))],[1])
 assert.match(p.body,/anastasya skill,burst; travelercryo skill,attack,charge,burst; diona skill\[hold=1\],burst; yumemizukimizuki burst,skill;/)
 assert.equal([...p.body.matchAll(/wait\((\d+)\)/g)].reduce((n,m)=>n+Number(m[1]),0),600)
 assert.equal(terminalSettlementFrames(p),110);assert.ok(needsAnastasyaSealEngine(p));assert.ok(needsAnastasyaSealEngine({id:'custom-local',baseId:p.id}))
})
