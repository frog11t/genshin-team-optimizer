import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {mzQueenOdSuRow,mzQueenOdSuId,mzQueenOdSuBody,checksMzQueenOdSu,provesMzQueenOdSu} from '../../libs/gi/team-optimizer-core/sourced-mizuki-queen-odette-sucrose.mjs'
const m=mzQueenOdSuRow.members,id='source-'+mzQueenOdSuId,characters=m.map(k=>({key:k,constellation:0}))
test('source exact order one Sucrose E, no extra Q or Sac reset',()=>{
 assert.equal(findTeams({characters,carry:m[0],locked:m.slice(1)}).teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id)
 assert.equal(p.body,mzQueenOdSuBody)
 assert.deepEqual(p.requiredBursts,{Anastasya:1})
 assert.equal((p.body.match(/sucrose skill/g)||[]).length,1)
 assert.equal((p.body.match(/yumemizukimizuki skill/g)||[]).length,1)
 assert.doesNotMatch(p.body,/sucrose.*?burst|yumemizukimizuki.*?burst/)
 assert.equal(checksMzQueenOdSu(p,p.body),true)
 assert.equal(checksMzQueenOdSu(p,p.body.replace('sucrose skill','sucrose skill:2')),false)
})
test('all conservative direct hits, Sucrose Swirls and return Triumphs are required',()=>{
 const a=n=>({min:n,max:n,mean:n})
 const h={character_actions:[{sources:{skill:a(4)}},{sources:{skill:a(4),burst:a(4)}},{sources:{skill:a(8)}},{sources:{skill:a(4)}}],source_damage_instances:[{sources:{'Dreamdrifter (Stellar Swirl)':a(12)}},{sources:{'Palestar Edict: Triumph (Stellar Swirl)':a(3)}},{},{sources:{'Stellar Swirl':a(4)}}]}
 assert.equal(provesMzQueenOdSu(h,m,4),true)
 for(let [i,k] of [[0,'Dreamdrifter (Stellar Swirl)'],[1,'Palestar Edict: Triumph (Stellar Swirl)'],[3,'Stellar Swirl']]){const z=structuredClone(h);z.source_damage_instances[i].sources[k].min--;assert.equal(provesMzQueenOdSu(z,m,4),false)}
})
