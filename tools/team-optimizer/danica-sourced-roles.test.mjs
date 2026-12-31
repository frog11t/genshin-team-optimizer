import test from 'node:test'
import assert from 'node:assert/strict'
import {danica73Rows} from '../../libs/gi/team-optimizer-core/sourced-danica-7-3.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('Danica can be selected only with a complete source roster; no free constellations',()=>{
 for(const row of danica73Rows){
  const inv={characters:row.members.map(key=>({key,constellation:0}))}
  assert.equal(sourceRows.filter(x=>x.id===row.id).length,1);assert.equal(getCarryCapability(row.carry,inv).automatic,true)
  assert.ok(findTeams({carry:row.carry,inventory:inv,locked:row.members.slice(1)}).teams.some(t=>t.members.every(k=>row.members.includes(k))))
  for(const list of [builtinRotations(inv,row.members),availableRotations(inv,null,row.members)]){
   const p=list.find(r=>r.id==='source-'+row.id);assert.ok(p)
   assert.equal(validateRotationBody(p.body,p.members),row.body)
   assert.equal(p.requiredBursts.Danica,1);assert.ok(!p.requiredBursts.YaeMiko)
  }
  if(row.carry==='Danica'){
   assert.equal(getCarryCapability('Danica',{characters:[{key:'Danica',constellation:6}]}).automatic,false)
   assert.match(row.body,/i==0 && \.danica\.cons>=2 \{ danica charge;/)
   assert.equal(inv.characters.find(c=>c.key==='Danica').constellation,0)
  }
 }
})
test('owned constellation condition is a read-only actor property, not an executable DSL extension',()=>{
 const r=danica73Rows[0],good='if .danica.cons>=2 { danica charge; }'
 assert.equal(validateRotationBody(good,r.members),good)
 for(const bad of ['if .danica.cons=2 { danica charge; }','.danica.cons=6;','if .danica.cons.set { danica charge; }','if .nahida.cons>=2 { danica charge; }','if .danica.unknown { danica charge; }'])
  assert.throws(()=>validateRotationBody(bad,r.members))
})
test('separate delayed vs completed fifth Purge and C1+ Sandrone windows; no source demands all optional Q',()=>{
 const [delayed,full,guard]=danica73Rows
 assert.match(delayed.body,/if i>0 \{ danica skill; \}/);assert.match(delayed.body,/attack,skill,attack;$/)
 assert.doesNotMatch(full.body,/if i>0 \{ danica skill; \}/);assert.match(full.body,/attack,skill,attack,skill;$/)
 assert.match(guard.body,/if \.sandrone\.cons>=1/);assert.match(guard.body,/danica burst;$/)
 assert.ok(danica73Rows.every(r=>r.description.includes('оценочные')))
})
