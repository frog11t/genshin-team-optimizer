import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sandQueenOdetteRows,sandQueenOdetteGate,provesSandQueenOdette} from '../../libs/gi/team-optimizer-core/sourced-sandrone-queen-odette.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const members=['Sandrone','YaeMiko','Anastasya','Odette'],rounds=4
const exact=n=>({min:n,max:n,mean:n})
const prof=(x)=>({...x,id:'source-'+x.id})
const witness=(long,required)=>{
 const ca=rounds*(long?2:3),sc=rounds*(long?12:9),Q=required?exact(rounds):{min:2,max:4,mean:3.5}
 return {character_actions:[{sources:{charge:exact(ca),skill:exact(ca),burst:Q}},{sources:{skill:exact(3*rounds)}},{sources:{skill:exact(rounds),burst:exact(rounds)}},{sources:{skill:exact(2*rounds)}}],source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':exact(sc),'Convective Inhibition Ray (Stellar-Conduct)':{...Q}}},{sources:{}},{sources:{'Palestar Edict: Triumph (Stellar-Conduct)':exact(rounds)}},{sources:{'Adagio: Phantom Night Dancers':exact(rounds),"Coda at Dawn's Tolling":exact(3*rounds),"Coda at Dawn's Tolling (Stellar-Conduct)":exact(rounds)}}]}
}
for(const c of [0,1,6])for(const [i,r] of sandQueenOdetteRows.entries()){
 const name=r.id+' C'+c, gate=sandQueenOdetteGate(prof(r),r.body,members,c)
 test(name+' exact gate, native hit-count witness',()=>{
  assert.deepEqual(gate,{long:c>0,required:i===0})
  assert(provesSandQueenOdette(witness(c>0,i===0),members,rounds,gate))
  assert(!provesSandQueenOdette(witness(c===0,i===0),members,rounds,gate))
  assert.equal(sandQueenOdetteGate(prof(r),r.body+' wait(1);',members,c),undefined)
  assert.equal(sandQueenOdetteGate(prof(r),r.body,members.slice(0,3),c),undefined)
  assert.equal(sandQueenOdetteGate(prof(r),r.body,members,undefined),undefined)
 })
 test(name+' fail a missing beam, Triumph, required/optional Q, actor count',()=>{
  for(const corrupt of [s=>s.source_damage_instances[0].sources['Condensed Beam (Stellar-Conduct)']=exact(1),s=>s.source_damage_instances[0].sources['Condensed Beam']=exact(1),s=>s.source_damage_instances[2].sources['Palestar Edict: Triumph (Stellar-Conduct)']=exact(rounds-1),s=>s.source_damage_instances[0].sources['Convective Inhibition Ray (Stellar-Conduct)']=exact(1),s=>s.character_actions[3].sources.skill=exact(rounds-1),s=>s.source_damage_instances[3].sources["Coda at Dawn's Tolling (Stellar-Conduct)"]=exact(rounds-1),s=>s.source_damage_instances[3].sources["Coda at Dawn's Tolling"]=exact(3*rounds-1),s=>s.character_actions[1].sources.skill=exact(3*rounds-1)]){const stat=witness(c>0,i===0);corrupt(stat);assert(!provesSandQueenOdette(stat,members,rounds,gate))}
 })
}
test('both exact source variants available, no fake constellation gate',()=>{
 const profiles=builtinRotations({characters:members.map(key=>({key,constellation:0}))},members)
 const found=profiles.filter(p=>p.id.startsWith('source-sandrone-queen-odette-'))
 assert.equal(found.length,2);assert.deepEqual(found[0].requiredBursts,{Anastasya:1,Sandrone:1});assert.deepEqual(found[1].requiredBursts,{Anastasya:1});assert.equal(found[0].body,sandQueenOdetteRows[0].body)
})
