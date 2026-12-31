import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {sandYQiDiRow,sandYQiDiId,sandYQiDiBody,checksSandYQiDi,provesSandYQiDi} from '../../libs/gi/team-optimizer-core/sourced-sandrone-yae-qiqi-diona.mjs'
const m=sandYQiDiRow.members,id='source-'+sandYQiDiId,characters=m.map(k=>({key:k,constellation:k==='Diona'||k==='Qiqi'?6:0}))
test('C6 Diona explicitly required by KQM but Qiqi Q not imported',()=>{
 assert.equal(findTeams({characters,carry:'Sandrone',locked:m.slice(1)}).teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id)
 assert.equal(p.body,sandYQiDiBody)
 assert.deepEqual(p.requiredBursts,{Diona:1})
 assert.match(p.body,/^yaemiko skill:3; qiqi skill; diona skill\[hold=1\],burst;/)
 assert.doesNotMatch(p.body,/qiqi skill,burst|qiqi burst/)
 assert.ok(checksSandYQiDi(p,p.body))
 assert.equal(checksSandYQiDi(p,p.body.replace('qiqi skill','qiqi skill,burst')),false)
 const below=characters.map(c=>c.key==='Diona'?{...c,constellation:5}:c)
 assert.equal(builtinRotations({characters:below},m).some(p=>p.id===id),false)
 const q0=characters.map(c=>c.key==='Qiqi'?{...c,constellation:0}:c)
 assert.equal(builtinRotations({characters:q0},m).some(p=>p.id===id),true)
})
test('native exact source all beam chains and held-Diona hits, no Qiqi Q',()=>{
 const a=n=>({min:n,max:n,mean:n})
 const h={character_actions:[{sources:{charge:a(12),burst:a(4)}},{sources:{skill:a(12)}},{sources:{skill:a(4)}},{sources:{burst:a(4)}}],source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':a(36),'Convective Inhibition Ray (Stellar-Conduct)':a(4)}},{},{},{sources:{'Icy Paw':a(20),'Signature Mix (Initial)':a(4)}}]}
 assert.ok(provesSandYQiDi(h,m,4))
 for(let [i,k] of [[0,'Condensed Beam (Stellar-Conduct)'],[0,'Convective Inhibition Ray (Stellar-Conduct)'],[3,'Icy Paw'],[3,'Signature Mix (Initial)']]){const z=structuredClone(h);z.source_damage_instances[i].sources[k].min--;assert.equal(provesSandYQiDi(z,m,4),false)}
 const z=structuredClone(h);z.character_actions[2].sources.burst=a(1);assert.equal(provesSandYQiDi(z,m,4),false)
})
