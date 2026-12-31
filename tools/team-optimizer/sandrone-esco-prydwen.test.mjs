import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
import {sandEscoRow,sandEscoId,sandEscoBody,checksSandEsco,sandEscoSwapFrames,provesSandEsco} from '../../libs/gi/team-optimizer-core/sourced-sandrone-prydwen.mjs'
const m=sandEscoRow.members,id='source-'+sandEscoId,characters=m.map(k=>({key:k,constellation:({YaeMiko:1,Alyosha:6}[k]??0)}))
test('exact updated Prydwen roster/profile; source-specific 0.5s swaps without altering generic one',()=>{
 const t=findTeams({characters,carry:'Sandrone',locked:m.slice(1)}).teams;assert.equal(t.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id===id);assert.equal(p.body,sandEscoBody)
 assert.deepEqual(p.requiredBursts,{Alyosha:1,Sandrone:1})
 assert.match(p.body,/alyosha skill,burst; escoffier skill; sandrone/)
 assert.equal((p.body.match(/charge\[beams=3\]/g)||[]).length,3);assert.match(p.body,/skill,burst;$/)
 assert.ok(checksSandEsco(p,p.body));assert.equal(sandEscoSwapFrames(p,p.body),30);assert.equal(p.swapDelayFrames,30);assert.notEqual(rotationBehaviorKey(p),rotationBehaviorKey({...p,swapDelayFrames:6}))
 const gen=generatedProfiles(m,{inventory:{characters}});assert.ok(gen.length);assert.equal(sandEscoSwapFrames(gen[0],gen[0].body),6)
 assert.equal(sandEscoSwapFrames(p,p.body.replace('charge[beams=3]','charge[beams=2]')),6);assert.equal(sandEscoSwapFrames(p,p.body,['Sandrone','YaeMiko','Odette','Alyosha']),6)
 assert.equal(rotationBehaviorKey(gen[0]),rotationBehaviorKey({...gen[0],swapDelayFrames:6}))
 const low={characters:characters.map(c=>({...c,constellation:c.key==='Alyosha'?5:c.constellation}))}
 assert.ok(!builtinRotations(low,m).some(p=>p.id===id));assert.deepEqual(conditionalBuiltinRotations(low,m).find(p=>p.id===id)?.unmetConstellations,[{character:'Alyosha',current:5,required:6}])
})
test('strict source rejects lost beam, incomplete Q and skipped charges',()=>{
 const val=n=>({min:n,max:n,mean:n})
 const a={source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':val(36),'Convective Inhibition Ray (Stellar-Conduct)':val(4)}}],character_actions:[{sources:{charge:val(12)}}]}
 // Array slots matter: this carry is first in canonical order.
 assert.equal(provesSandEsco(a,m,4),true)
 const b=structuredClone(a);b.source_damage_instances[0].sources['Condensed Beam (Stellar-Conduct)'].min=35;assert.equal(provesSandEsco(b,m,4),false)
 const c=structuredClone(a);c.source_damage_instances[0].sources['Convective Inhibition Ray (Stellar-Conduct)'].min=3;assert.equal(provesSandEsco(c,m,4),false)
 const d=structuredClone(a);d.character_actions[0].sources.charge.min=11;assert.equal(provesSandEsco(d,m,4),false)
})
