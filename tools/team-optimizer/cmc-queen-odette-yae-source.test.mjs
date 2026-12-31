import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {cmcQueenYaeRows,checksCmcQueenYae,provesCmcQueenYae,provesCmcQueenYaeSample} from '../../libs/gi/team-optimizer-core/sourced-cmc-queen-odette-yae.mjs'
const row=cmcQueenYaeRows[0],m=row.members,characters=m.map(key=>({key,constellation:key==='TravelerCryo'?6:0}))
test('source only full no-wait documented filler3, mandatory source two Qs',()=>{
 assert.equal(cmcQueenYaeRows.length,1)
 assert.equal(findTeams({characters,carry:m[0],locked:m.slice(1)}).teams.length,1)
 const p=builtinRotations({characters},m).find(p=>p.id==='source-'+row.id)
 assert.ok(p)
 assert.equal(p.body,row.body)
 assert.deepEqual(p.requiredBursts,{TravelerCryo:1,Anastasya:1})
 assert.ok(!p.body.includes('wait('))
 assert.match(p.body,/anastasya skill,burst;/)
 assert.equal(checksCmcQueenYae(p,p.body),6)
 assert.equal(checksCmcQueenYae(p,p.body.replace('anastasya skill','anastasya skill:2')),0)
 assert.equal(checksCmcQueenYae(p,p.body.replace('skill,attack:2,charge','skill,attack,charge')),0)
 assert.equal(checksCmcQueenYae(p,p.body,['TravelerCryo','YaeMiko','Odette','Diona']),0)
})
test('exact 6 CA, 11 NA, full CMC Q, auto Triumph, no cooldown/energy/stamina waits',()=>{
 const a=n=>({min:n,max:n,mean:n}),zeros=()=>Object.fromEntries(['skill_cd','burst_cd','swap_cd','insufficient_energy','insufficient_stamina'].map(k=>[k,a(0)]))
 const s={character_actions:[{sources:{skill:a(4),attack:a(44),charge:a(24),burst:a(4)}},{sources:{skill:a(12)}},{sources:{skill:a(8)}},{sources:{skill:a(4),burst:a(4)}}],source_damage_instances:[{sources:{'Charge 0 (Stellar-Conduct)':a(4),'Charge 1 (Stellar-Conduct)':a(4),'Frostbound Javelin (Stellar-Conduct)':a(20)}},{},{},{sources:{'Palestar Edict: Triumph (Stellar-Conduct)':a(3)}}],failed_actions:[zeros(),zeros(),zeros(),zeros()]}
 assert.ok(provesCmcQueenYae(s,m,4,6))
 const y=structuredClone(s);y.failed_actions[3].burst_cd.max=1;assert.equal(provesCmcQueenYae(y,m,4,6),false)
 for(const [i,k] of [[0,'Charge 0 (Stellar-Conduct)'],[0,'Charge 1 (Stellar-Conduct)'],[0,'Frostbound Javelin (Stellar-Conduct)'],[3,'Palestar Edict: Triumph (Stellar-Conduct)']]){const z=structuredClone(s);z.source_damage_instances[i].sources[k].min--;assert.equal(provesCmcQueenYae(z,m,4,6),false)}
 const z=structuredClone(s);z.character_actions[0].sources.charge=a(23);assert.equal(provesCmcQueenYae(z,m,4,6),false)
})

test('control trace enhanced two-hit CA occurs before each paid burst',()=>{
 const logs=[0,1].flatMap(i=>[{event:'damage',char_index:0,msg:'Charge 0 (Stellar-Conduct)',frame:i*100+10},{event:'damage',char_index:0,msg:'Charge 1 (Stellar-Conduct)',frame:i*100+20},{event:'action',char_index:0,msg:'executed burst',frame:i*100+40},{event:'user',msg:'go-team-round-end:'+i,frame:i*100+90}])
 assert.ok(provesCmcQueenYaeSample(logs,m,2))
 const bad=structuredClone(logs);bad[1].frame=50;assert.equal(provesCmcQueenYaeSample(bad,m,2),false)
 assert.equal(provesCmcQueenYaeSample(logs.filter(x=>x.frame!==20),m,2),false)
})
