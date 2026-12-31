import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {mzTripleId,mzTripleRow,mzTripleBody,checksMzTriple,provesMzTriple} from '../../libs/gi/team-optimizer-core/sourced-mizuki-triple-cryo.mjs'
const m=mzTripleRow.members,id='source-'+mzTripleId,characters=m.map(k=>({key:k,constellation:k==='TravelerCryo'?6:0}))
test('source order excludes second E and sword CA, includes mandatory support Qs',()=>{
 assert.equal(findTeams({characters,carry:m[0],locked:m.slice(1)}).teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id)
 assert.equal(p.body,mzTripleBody)
 assert.deepEqual(p.requiredBursts,{Anastasya:1,TravelerCryo:1})
 assert.equal((p.body.match(/yumemizukimizuki skill/g)||[]).length,1)
 assert.doesNotMatch(p.body,/travelercryo.*?charge/)
 assert.equal(checksMzTriple(p,p.body),true)
 assert.equal(checksMzTriple(p,p.body.replace('travelercryo skill','travelercryo attack,charge,skill')),false)
})
test('native gate distinguishes conservative three direct Stellar hits and actual return Triumphs',()=>{
 const a=n=>({min:n,max:n,mean:n})
 const x={character_actions:[{sources:{skill:a(4)}},{sources:{skill:a(4),burst:a(4)}},{},{sources:{burst:a(4)}}],source_damage_instances:[{sources:{'Dreamdrifter (Stellar Swirl)':a(12)}},{sources:{'Palestar Edict: Triumph (Stellar Swirl)':a(3)}},{},{sources:{'Frostbound Javelin (Stellar Swirl)':a(15),'Frostbound Javelin':a(3)}}]}
 assert.equal(provesMzTriple(x,m,4),true)
 const bad=structuredClone(x);bad.source_damage_instances[0].sources['Dreamdrifter (Stellar Swirl)']=a(11);assert.equal(provesMzTriple(bad,m,4),false)
 const q=structuredClone(x);q.source_damage_instances[1].sources['Palestar Edict: Triumph (Stellar Swirl)'].min=2;assert.equal(provesMzTriple(q,m,4),false)
})
