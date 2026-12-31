import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cmcYaeAlyoshaDionaRows,cmcYaeAlyoshaDionaGate,cmcYaeAlyoshaDionaBursts,provesCmcYaeAlyoshaDiona,provesCmcYaeAlyoshaDionaRounds} from '../../libs/gi/team-optimizer-core/sourced-cmc-yae-alyosha-diona.mjs'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const members=['TravelerCryo','YaeMiko','Alyosha','Diona'],n=4,exact=x=>({min:x,max:x,mean:x}),prof=r=>({...r,id:'source-'+r.id})
const witness=(short,rounds=n,paid=2)=>{
 const alt=Math.ceil(rounds/2),ca=(short?4:5)*rounds+rounds-paid,na=(short?7:10)*rounds+2*(rounds-paid),sc=rounds-1
 return {character_actions:[{sources:{skill:exact(rounds),burst:exact(rounds),charge:exact(ca),attack:exact(na),dash:exact((short?2:4)*rounds)}},{sources:{skill:exact(3*rounds+(short?1:2)*paid),burst:exact(paid)}},{sources:{skill:exact(rounds),burst:exact(short?alt:rounds)}},{sources:{skill:exact(rounds),burst:exact(alt)}}],source_damage_instances:[{sources:{'Ice Fog Piercer':exact(rounds),'Charge 0':exact(ca-sc),'Charge 1':exact(ca-sc),'Charge 0 (Stellar-Conduct)':exact(sc),'Charge 1 (Stellar-Conduct)':exact(sc),'Normal 0':exact(ca),'Normal 1':exact(na-ca),'Frostbound Javelin (Stellar-Conduct)':exact(rounds*5)}},{sources:{'Great Secret Art: Tenko Kenshin':exact(paid),'Tenko Thunderbolt':exact(3*paid)}},{sources:{}},{sources:{'Icy Paw':exact(5*rounds),'Signature Mix (Initial)':exact(alt)}}]}
}
for(const [i,row] of cmcYaeAlyoshaDionaRows.entries()){
 const gate=cmcYaeAlyoshaDionaGate(prof(row),row.body,members)
 test(row.id+' exact profile, count source',()=>{
  assert.deepEqual(gate,{short:i===0});assert(provesCmcYaeAlyoshaDiona(witness(i===0),members,n,gate));assert(!provesCmcYaeAlyoshaDiona(witness(i===1),members,n,gate));assert.equal(cmcYaeAlyoshaDionaGate(prof(row),row.body+' wait(1);',members),undefined);assert.equal(cmcYaeAlyoshaDionaGate(prof(row),row.body,members.slice(1)),undefined)
 })
 test(row.id+' rejects missing CA, Q, thunderbolt, paw and CA split',()=>{
  for(const corrupt of [s=>s.character_actions[0].sources.charge=exact(1),s=>s.character_actions[2].sources.burst=exact(1),s=>s.character_actions[3].sources.burst=exact(1),s=>s.source_damage_instances[1].sources['Tenko Thunderbolt']=exact(1),s=>s.source_damage_instances[3].sources['Icy Paw']=exact(19),s=>s.source_damage_instances[0].sources['Charge 0']=exact(1),s=>s.source_damage_instances[0].sources['Normal 0']=exact(1)]){const stat=witness(i===0);corrupt(stat);assert(!provesCmcYaeAlyoshaDiona(stat,members,n,gate))}
 })
 test(row.id+' odd round exact fraction, no unrelated schedule change',()=>{
  assert.deepEqual(cmcYaeAlyoshaDionaBursts(prof(row),row.body,members,3,row.requiredBursts),{TravelerCryo:1,Alyosha:i===0?2/3:1,Diona:2/3})
  assert.deepEqual(cmcYaeAlyoshaDionaBursts(prof(row),row.body+' wait(1);',members,3,row.requiredBursts),row.requiredBursts)
 })
 test(row.id+' control per-round cadence',()=>{
  const sample={rounds:Array.from({length:n},(_,j)=>({byCharacter:{TravelerCryo:{skill:1,burst:1},YaeMiko:{skill:3+(i===0?1:2)*Number(j%2===0),burst:Number(j%2===0)},Alyosha:{skill:1,burst:i===0?Number(j%2===0):1},Diona:{skill:1,burst:Number(j%2===0)}}}))}
  assert(provesCmcYaeAlyoshaDionaRounds(sample,n,gate));sample.rounds[0].byCharacter.Diona.burst=0;sample.rounds[1].byCharacter.Diona.burst=1;assert(!provesCmcYaeAlyoshaDionaRounds(sample,n,gate))
 })
}
test('C0-C1 short is conditional, long ordinary; C2+ both normal',()=>{
 for(const constellation of [0,1,2,6]){
  const inv={characters:members.map(key=>({key,constellation:key==='Alyosha'?constellation:0}))},regular=builtinRotations(inv,members).filter(x=>x.id.startsWith('source-cmc-yae-alyosha-diona-')),conditional=conditionalBuiltinRotations(inv,members).filter(x=>x.id.startsWith('source-cmc-yae-alyosha-diona-'))
  assert.equal(regular.length,constellation<2?1:2);assert.equal(conditional.length,constellation<2?1:0)
  if(constellation<2){assert.equal(regular[0].id,'source-cmc-yae-alyosha-diona-long');assert.equal(conditional[0].unmetConstellations[0].current,constellation);assert.equal(conditional[0].unmetConstellations[0].required,2)}
 }
})
