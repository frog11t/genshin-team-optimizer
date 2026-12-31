import test from 'node:test'
import assert from 'node:assert/strict'
import {honorFlexGate,honorFlexRows,provesHonorFlex} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor-flex.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const n=4,exact=x=>({min:x,max:x,mean:x})
const inv=team=>({characters:team.map(key=>({key,constellation:0}))})
test('Exact Nicole/Esco/Vodya Honor source profiles, no unsupported constellation or automatic altered source',()=>{
 for(const s of ['Nicole','Escoffier','Vodyanitsa']){
  const team=['Anastasya','YaeMiko','Odette',s],list=builtinRotations(inv(team),team).filter(p=>p.id.startsWith('source-anastasya-honor-yae-odette-'+s.toLowerCase()))
  const expected=honorFlexRows.filter(r=>r.members.includes(s));assert(list.length>0);assert.equal(list.length,expected.length)
  for(const p of list){assert(p.sourcedReadyFallback);assert.equal(p.requiredBursts.Anastasya,1);assert(honorFlexGate(p,p.body,0));assert.equal(honorFlexGate(p,p.body+' wait(1);',0),null)}
 }
})
function mock(g){
 const sources={"Polestar's Divine Judgment (Hold)":exact(n),"The Evernight Yields to Dawn (Stellar-Conduct)":exact(n),"Palestar Edict: Doom 1":exact(5*n),"Palestar Edict: Doom 1 (Stellar-Conduct)":exact(n),"Palestar Edict: Doom 2 (Stellar-Conduct)":exact(n),"Palestar Edict: Doom 3 (Stellar-Conduct)":exact(g.dooms===3?n:0),"Palestar Edict: Doom (C6) (Stellar-Conduct)":exact(g.c6?n:0)}
 if(g.which==='Nicole'){
  sources["Polestar's Divine Judgment (Hold)"]={min:0,max:n,mean:2}
  sources["Polestar's Divine Judgment (Hold) (melt)"]={min:0,max:n,mean:2}
 }
 const optional=g.q?{min:1,max:3,mean:2}:exact(0)
 const sh=g.which==='Vodyanitsa'?{'Rechitativ: Sonorous Dawn':exact(n)}:g.which==='Nicole'?{'Revelation: Uncreated Light':{min:0,max:n,mean:2},'Revelation: Uncreated Light (melt)':{min:0,max:n,mean:2}}:{'Low-Temperature Cooking':exact(n),'Scoring Cuts':optional}
 return {source_damage_instances:[{sources},{sources:{}},{sources:{}},{sources:sh}],character_actions:[{sources:{skill:exact((1+g.dooms+Number(g.c6))*n),attack:exact(g.attacks*n),burst:exact(n),dash:exact(g.dashes*n)}},{sources:{skill:exact(3*n)}},{sources:{skill:exact(2*n)}},{sources:{skill:exact(n),burst:{...optional}}}]}
}
test('same min/max attack and Doom stages, paid Esco Q matches hits, actual Nicole E',()=>{
 for(const r of honorFlexRows)for(const c6 of [0,6]){
  const g=honorFlexGate({id:'source-'+r.id},r.body,c6),s=mock(g)
  assert(provesHonorFlex(s,r.members,n,g))
  s.character_actions[0].sources.attack.min--
  assert(!provesHonorFlex(s,r.members,n,g))
  s.character_actions[0].sources.attack.min++
  s.source_damage_instances[0].sources['Palestar Edict: Doom 2 (Stellar-Conduct)'].max--
  assert(!provesHonorFlex(s,r.members,n,g))
  s.source_damage_instances[0].sources['Palestar Edict: Doom 2 (Stellar-Conduct)'].max++
  if(g.which==='Nicole'){
   s.source_damage_instances[0].sources["Polestar's Divine Judgment (Hold) (melt)"].mean--
   assert(!provesHonorFlex(s,r.members,n,g))
   s.source_damage_instances[0].sources["Polestar's Divine Judgment (Hold) (melt)"].mean++
   s.source_damage_instances[3].sources['Revelation: Uncreated Light (melt)'].mean--
   assert(!provesHonorFlex(s,r.members,n,g))
  }
  if(g.q){
   s.source_damage_instances[3].sources['Scoring Cuts']={min:0,max:3,mean:2}
   assert(!provesHonorFlex(s,r.members,n,g))
  }
 }
})
