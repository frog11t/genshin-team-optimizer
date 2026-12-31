import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {sandDionaRow,sandDionaId,sandDionaBody,checksSandDiona,provesSandDiona} from '../../libs/gi/team-optimizer-core/sourced-sandrone-diona-kqm.mjs'
const m=sandDionaRow.members,id='source-'+sandDionaId,characters=m.map(k=>({key:k,constellation:({YaeMiko:1,Diona:6}[k]??0)}))
test('KQM hold E source uses Diona Q, optional Sandrone Q; unrelated generator unchanged',()=>{
 const t=findTeams({characters,carry:'Sandrone',locked:m.slice(1)});assert.equal(t.teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id);assert.equal(p.body,sandDionaBody);assert.match(p.body,/diona skill\[hold=1\],burst/)
 assert.deepEqual(p.requiredBursts,{Diona:1});assert.match(p.body,/if \.sandrone\.burst\.ready/)
 assert.equal((p.body.match(/charge\[beams=3\]/g)||[]).length,3)
 assert.ok(checksSandDiona(p,p.body));assert.equal(checksSandDiona(p,p.body.replace('diona skill[hold=1]','diona skill')),false)
 assert.equal(checksSandDiona(p,p.body,['Sandrone','YaeMiko','Alyosha','Diona']),false)
 assert.ok(generatedProfiles(m,{inventory:{characters}}).length)
 assert.equal(builtinRotations({characters},m).some(p=>p.id==='source-sandrone-yae-odette-diona-prydwen-7-3'),false)
 const low={characters:characters.map(c=>({...c,constellation:c.key==='Diona'?5:c.constellation}))}
 assert.ok(!builtinRotations(low,m).some(p=>p.id===id));assert.deepEqual(conditionalBuiltinRotations(low,m).find(p=>p.id===id)?.unmetConstellations,[{character:'Diona',current:5,required:6}])
})
test('source gate checks full beams and hold paw count, optional paid Q must land',()=>{
 const val=n=>({min:n,max:n,mean:n})
 const x={source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':val(36),'Convective Inhibition Ray (Stellar-Conduct)':val(4)}},{},{},{sources:{'Icy Paw':val(20),'Signature Mix (Initial)':val(4)}}],character_actions:[{sources:{charge:val(12),burst:val(4)}}]}
 assert.equal(provesSandDiona(x,m,4),true)
 const optional=structuredClone(x);optional.character_actions[0].sources.burst=val(2);optional.source_damage_instances[0].sources['Convective Inhibition Ray (Stellar-Conduct)']=val(2);assert.equal(provesSandDiona(optional,m,4),true)
 for(const [i,k,n] of [[0,'Condensed Beam (Stellar-Conduct)',35],[0,'Convective Inhibition Ray (Stellar-Conduct)',3],[3,'Icy Paw',19],[3,'Icy Paw',8],[3,'Signature Mix (Initial)',3]]){
  const bad=structuredClone(x);bad.source_damage_instances[i].sources[k]=val(n);assert.equal(provesSandDiona(bad,m,4),false)
 }
})
