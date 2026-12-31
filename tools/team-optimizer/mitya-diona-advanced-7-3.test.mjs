import test from 'node:test';import assert from 'node:assert/strict'
import {advancedMityaId,advancedMityaBody,advancedMityaRow,allAdvancedChargesEnhanced,expectedAdvancedMitya,isAdvancedMityaSource} from '../../libs/gi/team-optimizer-core/sourced-mitya-diona.mjs'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('Mitya/Diona exact: three enhanced CAs, mandatory three Q, optional Sucrose Q, truthful C0 label',()=>{
 const m=advancedMityaRow.members,id='source-'+advancedMityaId,inv=c=>({characters:m.map(key=>({key,constellation:key==='Sucrose'?c:0}))})
 const p=builtinRotations(inv(1),m).filter(x=>x.id===id);assert.equal(p.length,1);assert.equal(p[0].body,advancedMityaBody);assert.doesNotThrow(()=>validateRotationBody(p[0].body,m));assert.deepEqual(p[0].requiredBursts,{Mitya:1,Diona:1,Valeriy:1});assert.equal((p[0].body.match(/if .sucrose.burst.ready/g)??[]).length,2)
 assert.ok(!builtinRotations(inv(0),m).some(x=>x.id===id));assert.equal(conditionalBuiltinRotations(inv(1),m).length,0)
 const [q]=conditionalBuiltinRotations(inv(0),m).filter(x=>x.id===id);assert.deepEqual(q.unmetConstellations,[{character:'Sucrose',current:0,required:1}]);assert.equal(q.intendedSourceValid,false)
 assert.equal(expectedAdvancedMitya(q,q.body,2,true),undefined);assert.equal(expectedAdvancedMitya(p[0],p[0].body,2,false),6)
 const edit={id:'custom-local',baseId:id};assert.ok(isAdvancedMityaSource(edit));assert.equal(expectedAdvancedMitya(edit,advancedMityaBody,4),12);assert.equal(expectedAdvancedMitya(edit,'mitya attack;',4),undefined);assert.equal(expectedAdvancedMitya({id:'other'},advancedMityaBody,4),undefined)
})
test('all 96 trials must actually detonate; a correct control or a near-perfect average is insufficient',()=>{
 const members=['Valeriy','Diona','Mitya','Sucrose'],s=(g,o)=>({source_damage_instances:[{sources:{'Gradient Detonation':{min:12,max:12}}},{},{sources:{'Gradient Detonation':g,...(o?{'Charge Attack':o}:{})}},{}]})
 assert.equal(allAdvancedChargesEnhanced(s({min:12,max:12}),members,12),true)
 assert.equal(allAdvancedChargesEnhanced(s({min:11,max:12,mean:11.99}),members,12),false)
 assert.equal(allAdvancedChargesEnhanced(s({min:12,max:12},{max:1}),members,12),false)
 assert.equal(allAdvancedChargesEnhanced(s({min:12,max:12},{mean:0}),members,12),false)
 assert.equal(allAdvancedChargesEnhanced(s({min:12,max:13}),members,12),false)
 assert.equal(allAdvancedChargesEnhanced({},members,12),false)
})
