import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {sandYQiBeRows,checksSandYQiBe,provesSandYQiBe} from '../../libs/gi/team-optimizer-core/sourced-sandrone-yae-qiqi-beidou.mjs'
const m=sandYQiBeRows[0].members,characters=m.map(k=>({key:k,constellation:k==='Beidou'||k==='Qiqi'?6:0}))
test('Mobalytics hold variant preserves C6 Beidou and E-only Qiqi, rejected tap absent',()=>{
 assert.equal(findTeams({characters,carry:'Sandrone',locked:m.slice(1)}).teams.length,1)
 for(const [i,row] of sandYQiBeRows.entries()){
  const id='source-'+row.id,p=builtinRotations({characters},m).find(p=>p.id===id)
  assert.equal(p.body,row.body)
  assert.deepEqual(p.requiredBursts,{Beidou:1})
  assert.equal(checksSandYQiBe(p,p.body),'hold')
  assert.equal(checksSandYQiBe(p,p.body.replace('skill[hold=2]','skill')),null)
  assert.equal(checksSandYQiBe(p,p.body.replace('qiqi skill','qiqi skill,burst')),null)
  assert.equal(checksSandYQiBe(p,p.body,['Sandrone','YaeMiko','Diona','Beidou']),null)
  assert.equal(builtinRotations({characters:characters.map(c=>c.key==='Beidou'?{...c,constellation:5}:c)},m).some(p=>p.id===id),false)
  assert.equal(builtinRotations({characters:characters.map(c=>c.key==='Qiqi'?{...c,constellation:0}:c)},m).some(p=>p.id===id),true)
 }
})
test('strict native frames prove source-specific skill and all bursts/beam counts',()=>{
 const a=n=>({min:n,max:n,mean:n})
 const h={character_actions:[{sources:{charge:a(12),burst:a(4)}},{sources:{skill:a(12)}},{sources:{skill:a(4)}},{sources:{burst:a(4)}}],source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':a(36),'Convective Inhibition Ray (Stellar-Conduct)':a(4)}},{},{},{sources:{'Tidecaller':a(4),'Stormbreaker (Initial)':a(4),'Stormbreaker (Bounce)':a(8)}}]}
 assert.equal(provesSandYQiBe(h,m,4,'tap'),false);assert.equal(provesSandYQiBe(h,m,4,'hold'),false)
 const held=structuredClone(h);delete held.source_damage_instances[3].sources.Tidecaller;held.source_damage_instances[3].sources['Tidecaller (Level 2)']=a(4)
 assert.ok(provesSandYQiBe(held,m,4,'hold'));assert.equal(provesSandYQiBe(held,m,4,'tap'),false)
 for(const [i,k] of [[0,'Condensed Beam (Stellar-Conduct)'],[0,'Convective Inhibition Ray (Stellar-Conduct)'],[3,'Tidecaller (Level 2)'],[3,'Stormbreaker (Initial)']]){const z=structuredClone(held);z.source_damage_instances[i].sources[k].min--;assert.equal(provesSandYQiBe(z,m,4,'hold'),false)}
 const z=structuredClone(held);z.character_actions[2].sources.burst=a(1);assert.equal(provesSandYQiBe(z,m,4,'hold'),false)
})
