import test from 'node:test'
import assert from 'node:assert/strict'
import {honorDionaGate,honorDionaRows,provesHonorDiona} from '../../libs/gi/team-optimizer-core/sourced-anastasya-diona-honor.mjs'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const team=['Anastasya','YaeMiko','Odette','Diona'],n=4,exact=x=>({min:x,max:x,mean:x})
const inv=c=>({characters:team.map(key=>({key,constellation:key==='Diona'?c:0}))})
test('Honor Diona source profiles gate C6 Q, keep C0 shield and conditional diagnostic',()=>{
 for(const c of [0,6]){
  const list=builtinRotations(inv(c),team).filter(p=>p.id.startsWith('source-anastasya-honor-yae-odette-diona-'))
  assert.equal(list.length,c===6?honorDionaRows.length:honorDionaRows.filter(r=>!r.requiredBursts.Diona).length)
  const conditional=conditionalBuiltinRotations(inv(c),team).filter(p=>p.id.startsWith('source-anastasya-honor-yae-odette-diona-'))
  assert.equal(conditional.length,c===6?0:honorDionaRows.filter(r=>r.requiredBursts.Diona).length)
  if(c===0)for(const q of conditional)assert.deepEqual(q.unmetConstellations,[{character:'Diona',current:0,required:6}])
  for(const p of list){assert(p.sourcedReadyFallback);assert.equal(p.requiredBursts.Anastasya,1);assert(honorDionaGate(p,p.body,0));assert.equal(honorDionaGate(p,p.body+' wait(1);',0),null)}
 }
})
function mock(g){
 const sources={"Polestar's Divine Judgment (Hold)":exact(n),"The Evernight Yields to Dawn (Stellar-Conduct)":exact(n),"Palestar Edict: Doom 1":exact(5*n),"Palestar Edict: Doom 1 (Stellar-Conduct)":exact(n),"Palestar Edict: Doom 2 (Stellar-Conduct)":exact(n),"Palestar Edict: Doom 3 (Stellar-Conduct)":exact(g.dooms===3?n:0),"Palestar Edict: Doom (C6) (Stellar-Conduct)":exact(g.c6?n:0)}
 return {source_damage_instances:[{sources},{sources:{}},{sources:{}},{sources:{'Icy Paw':exact(5*n),'Signature Mix (Initial)':exact(g.q?n:0)}}],character_actions:[{sources:{skill:exact((1+g.dooms+Number(g.c6))*n),attack:exact(g.attacks*n),burst:exact(n),dash:exact(g.dashes*n)}},{sources:{skill:exact(3*n)}},{sources:{skill:exact(2*n)}},{sources:{skill:exact(n),burst:exact(g.q?n:0)}}]}
}
test('same minimum and maximum attack, Doom1/2/3, mandatory Q, C6 bonus and exact support counts',()=>{
 for(const r of honorDionaRows)for(const c6 of [0,6]){
  const g=honorDionaGate({id:'source-'+r.id},r.body,c6),s=mock(g)
  assert(provesHonorDiona(s,team,n,g))
  s.character_actions[0].sources.attack.min--
  assert(!provesHonorDiona(s,team,n,g))
  s.character_actions[0].sources.attack.min++
  s.source_damage_instances[0].sources['Palestar Edict: Doom 2 (Stellar-Conduct)'].max--
  assert(!provesHonorDiona(s,team,n,g))
 }
})
