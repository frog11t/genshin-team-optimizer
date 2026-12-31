import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import{neuvVodyFreezeRows,checksNeuvVodyFreeze,validNeuvVodyWeapon,provesNeuvVodyFreeze,provesNeuvVodyFreezeSample}from'../../libs/gi/team-optimizer-core/sourced-neuv-vody-freeze.mjs'
const m=neuvVodyFreezeRows[0].members,characters=m.map(key=>({key,constellation:0}))
test('three exact profile bodies distinguish Prydwen Jade-only swap and KQM full Qs',()=>{
 assert.equal(findTeams({characters,carry:m[0],locked:m.slice(1)}).teams.length,1)
 for(const [i,row] of neuvVodyFreezeRows.entries()){
  const p=builtinRotations({characters},m).find(p=>p.id==='source-'+row.id)
  assert.ok(p);assert.equal(p.body,row.body);assert.equal(checksNeuvVodyFreeze(p,p.body),['plain','jade','kqm'][i])
  assert.equal(checksNeuvVodyFreeze(p,p.body,['Neuvillette','Furina','Vodyanitsa','Xilonen']),null)
  assert.equal(checksNeuvVodyFreeze(p,p.body.replace('charge:2','charge')),null)
  assert.deepEqual(p.requiredBursts,{Neuvillette:1,Furina:1,Escoffier:1,...(i===2?{Vodyanitsa:2}:{})})
 }
 assert.equal(validNeuvVodyWeapon('plain','SacrificialJade'),false)
 assert.equal(validNeuvVodyWeapon('jade','BalladOfTheBoundlessBlue'),false)
 assert.ok(validNeuvVodyWeapon('plain','BalladOfTheBoundlessBlue'))
 assert.ok(validNeuvVodyWeapon('jade','SacrificialJade'))
 assert.ok(validNeuvVodyWeapon('kqm','SacrificialJade'))
})
const a=n=>({min:n,max:n,mean:n})
const failures=()=>Object.fromEntries(['skill_cd','burst_cd','swap_cd','insufficient_energy','insufficient_stamina'].map(k=>[k,a(0)]))
function fixture(mode){
 const kqm=mode==='kqm',s={duration:{max:kqm?128:100},character_actions:[{sources:{skill:a(8),charge:a(16),burst:a(4)}},{sources:{skill:a(4),burst:a(4),attack:a(kqm?12:0)}},{sources:{skill:a(kqm?8:4),burst:a(kqm?8:0),attack:a(mode==='jade'?4:0)}},{sources:{skill:a(kqm?8:4),burst:a(4),attack:a(kqm?4:0)}}],source_damage_instances:[{sources:{'Charged Attack: Equitable Judgment':a(128)}},{},{},{}],failed_actions:Array.from({length:4},failures)}
 if(kqm){s.failed_actions[2].skill_cd=a(5);s.failed_actions[3].skill_cd=a(1)}else{s.failed_actions[0].skill_cd=a(10);s.failed_actions[2].swap_cd=a(1)}
 return s
}
test('real source cooldown waits are specifically bounded and never waive energy/stamina or missing beams',()=>{
 for(const mode of ['plain','jade','kqm']){
  const s=fixture(mode);assert.ok(provesNeuvVodyFreeze(s,m,4,mode))
  const bad=structuredClone(s);bad.failed_actions[0].insufficient_energy.max=1;assert.equal(provesNeuvVodyFreeze(bad,m,4,mode),false)
  const late=structuredClone(s);late.duration.max=150;assert.equal(provesNeuvVodyFreeze(late,m,4,mode),false)
  const missed=structuredClone(s);missed.source_damage_instances[0].sources['Charged Attack: Equitable Judgment'].min--;assert.equal(provesNeuvVodyFreeze(missed,m,4,mode),false)
  const unsupported=structuredClone(s);unsupported.failed_actions[1].burst_cd.max=1;assert.equal(provesNeuvVodyFreeze(unsupported,m,4,mode),false)
 }
})
test('sample gates every beam separately, not just total, and round timing',()=>{
 const mk=mode=>[0,1].flatMap(i=>[...Array.from({length:4},(_,j)=>[{event:'action',char_index:0,frame:i*1000+j*100+10,msg:'executed charge'},...Array.from({length:8},(_,k)=>({event:'damage',char_index:0,frame:i*1000+j*100+11+k,msg:'Charged Attack: Equitable Judgment'}))]).flat(),{event:'user',frame:(i+1)*1000,msg:'go-team-round-end:'+i}])
 const log=mk('plain');assert.ok(provesNeuvVodyFreezeSample(log,m,2,'plain'))
 const missing=log.filter(e=>e.frame!==11);assert.equal(provesNeuvVodyFreezeSample(missing,m,2,'plain'),false)
 const moved=structuredClone(log);moved.find(e=>e.frame===11).frame=113;assert.equal(provesNeuvVodyFreezeSample(moved,m,2,'plain'),false)
 const long=structuredClone(log);long.find(e=>e.msg==='go-team-round-end:1').frame=3000;assert.equal(provesNeuvVodyFreezeSample(long,m,2,'plain'),false)
})
