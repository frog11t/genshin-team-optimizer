import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {arleAlyoshaId,arleAlyoshaBody,arleAlyoshaRow,checksArleAlyosha,provesArleAlyosha,arleAlyoshaBursts} from '../../libs/gi/team-optimizer-core/sourced-arle-alyosha-overload.mjs'
const m=arleAlyoshaRow.members,id='source-'+arleAlyoshaId,characters=m.map(k=>({key:k,constellation:k==='Arlecchino'?3:6}))
test('source roster uses actual KQM support order plus Mobalytics 6N3D, no forced Arle Q',()=>{
 const t=findTeams({characters,carry:'Arlecchino',locked:m.slice(1)});assert.equal(t.teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id);assert.equal(p.body,arleAlyoshaBody)
 assert.match(p.body,/^arlecchino skill; alyosha skill; if i==0 .* { alyosha burst; } chevreuse skill\[hold=1\],burst; bennett skill,burst; arlecchino charge,/)
 assert.equal((p.body.match(/attack:3,dash/g)||[]).length,6);assert.deepEqual(p.requiredBursts,{Alyosha:0.5,Chevreuse:1,Bennett:1})
 assert.deepEqual(arleAlyoshaBursts(p,5,p.requiredBursts),{Alyosha:0.6,Chevreuse:1,Bennett:1})
 assert.deepEqual(arleAlyoshaBursts({...p,id:'different'},5,p.requiredBursts),p.requiredBursts)
 assert.equal(builtinRotations({characters:characters.map(c=>c.key==='Alyosha'?{...c,constellation:1}:c)},m).some(p=>p.id===id),false)
 assert.ok(checksArleAlyosha(p,p.body));assert.equal(checksArleAlyosha(p,p.body.replace('hold=1','hold=0')),false)
 assert.equal(checksArleAlyosha(p,p.body,['Arlecchino','Fischl','Chevreuse','Bennett']),false)
})
test('overcharged Chevreuse A4 trigger and complete normal chain are mandatory',()=>{
 const n=x=>({min:x,max:x})
 const x={source_damage_instances:[{},{},{sources:{'Short-Range Rapid Interdiction Fire [Overcharged]':n(4)}},{}],character_actions:[{sources:{attack:n(72),charge:n(4),skill:n(4)}},{sources:{burst:n(2),skill:n(4)}}]}
 assert.equal(provesArleAlyosha(x,m,4),true)
 for(const k of ['attack','charge','skill']){
  const y=structuredClone(x);y.character_actions[0].sources[k].min--;assert.equal(provesArleAlyosha(y,m,4),false)
 }
 const wrong=structuredClone(x);wrong.character_actions[1].sources.burst.max=3;assert.equal(provesArleAlyosha(wrong,m,4),false)
 const bad=structuredClone(x);bad.source_damage_instances[2].sources['Short-Range Rapid Interdiction Fire [Overcharged]'].min=3;assert.equal(provesArleAlyosha(bad,m,4),false)
})
