import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
import {energyDraftSource,proposeExactOwnedEnergy} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
import {sandF2pId,sandF2pBody,sandF2pRow,checksSandF2p,provesSandF2p} from '../../libs/gi/team-optimizer-core/sourced-sandrone-f2p.mjs'
const m=sandF2pRow.members,id='source-'+sandF2pId,characters=m.map(k=>({key:k,constellation:k==='Sandrone'?0:6}))
test('new exact F2P source uses all four Q, held E2, and ordered three full CA sequences',()=>{
 const opts={characters,carry:'Sandrone',locked:m.slice(1)}
 const rosters=findTeams(opts).teams;assert.equal(rosters.length,1)
 const p=builtinRotations({characters},m);assert.equal(p.length,1);assert.equal(p[0].id,id)
 assert.equal(p[0].body,sandF2pBody);assert.deepEqual(p[0].requiredBursts,{Sandrone:1,Diona:1,Alyosha:1,Beidou:1})
 assert.match(p[0].body,/beidou skill\[hold=2\],burst/);assert.equal((p[0].body.match(/charge\[beams=3\]/g)||[]).length,3)
 assert.equal(generatedProfiles(m,{inventory:{characters}}).length,0)
 assert.ok(checksSandF2p(p[0],p[0].body));assert.ok(!checksSandF2p(p[0],p[0].body.replace('hold=2','hold=1')))
 assert.equal(energyDraftSource(m),id)
 assert.deepEqual(proposeExactOwnedEnergy({weapons:[],characters},m,p[0],()=>assert.fail('ghost weapon')),[])
 const old=['Sandrone','YaeMiko','Odette','Alyosha'];assert.ok(generatedProfiles(old).length>0);assert.notEqual(energyDraftSource(old),id)
})
test('actual supports C0–5 remain conditional, never granted the C6 effects',()=>{
 const inv={characters:characters.map(c=>({...c,constellation:c.key==='Diona'?5:c.constellation}))}
 assert.deepEqual(builtinRotations(inv,m),[])
 const p=conditionalBuiltinRotations(inv,m);assert.equal(p.length,1);assert.equal(p[0].id,id)
 assert.deepEqual(p[0].unmetConstellations,[{character:'Diona',required:6,current:5}])
 assert.equal(inv.characters.find(c=>c.key==='Diona').constellation,5)
})
test('strict evidence rejects missing Stellar beam, Q or held Beidou skill',()=>{
 const c=(min,max=min)=>({min,max});const stats={source_damage_instances:[{sources:{'Condensed Beam (Stellar-Conduct)':c(36),'Convective Inhibition Ray (Stellar-Conduct)':c(4)}},{},{},{sources:{'Tidecaller (Level 2)':c(4),'Stormbreaker (Initial)':c(4),'Stormbreaker (Bounce)':c(36)}}]}
 assert.ok(provesSandF2p(stats,m,4))
 for(const [i,k,count] of [[0,'Condensed Beam (Stellar-Conduct)',35],[0,'Convective Inhibition Ray (Stellar-Conduct)',3],[3,'Tidecaller (Level 2)',3],[3,'Stormbreaker (Initial)',3],[3,'Stormbreaker (Bounce)',0]]){
  const wrong=structuredClone(stats);wrong.source_damage_instances[i].sources[k].min=count;assert.equal(provesSandF2p(wrong,m,4),false)
 }
})
