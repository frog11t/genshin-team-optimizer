import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cycle2ImportRows} from '../../libs/gi/team-optimizer-core/sourced-cycle2-import-20261226.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {getCarryCapability,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {terminalSettlementFrames,withVerifiedTerminalSettlement} from '../../libs/gi/team-optimizer-core/terminal-settlement.mjs'
import {availableRotations,buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
function fixture(row,c=0){
 const chars=row.members.map(key=>({key,level:90,ascension:6,constellation:key===row.carry?c:0,talent:{auto:10,skill:10,burst:10}}))
 const weaponByType={Sigewinne:'HuntersBow',Furina:'DullBlade',Xiangling:'BeginnersProtector',Bennett:'DullBlade'}
 return {characters:chars,artifacts:[],weapons:chars.map(x=>({id:x.key,key:weaponByType[x.key]??'DullBlade',level:1,ascension:0,refinement:1,location:x.key}))}
}
test('4 new source rows use exact legal rosters, preserved behavior, references and C0 ownership gate',()=>{
 assert.equal(cycle2ImportRows.length,4)
 assert.equal(new Set(cycle2ImportRows.map(x=>x.id)).size,4)
 for(const row of cycle2ImportRows){
  const inv=fixture(row)
  assert.equal(sourceRows.filter(r=>r.id===row.id).length,1)
  assert.ok(/^https:\/\/keqingmains\.com\/q\//.test(row.link))
  assert.equal(getCarryCapability(row.carry,inv).automatic,true)
  const r=builtinRotations(inv,row.members).find(x=>x.id==='source-'+row.id)
  assert.ok(r);assert.equal(r.body,row.body);assert.deepEqual(r.requiredBursts,row.requiredBursts)
  assert.ok(findTeams({characters:inv.characters,carry:row.carry,locked:row.members.slice(1)}).teams.some(z=>row.members.every(k=>z.members.includes(k))))
  assert.ok(!builtinRotations({characters:inv.characters.slice(0,3)},row.members).some(x=>x.id==='source-'+row.id))
 }
})
test('only exact Sigewinne full Q source receives constellation-aware final settle; no generic cap increase',()=>{
 const row=cycle2ImportRows.find(x=>x.id==='cycle2-sige-furina-xl-bennett')
 for(let c=0;c<7;c++){
  const inv=fixture(row,c)
  const g=Object.fromEntries(row.members.map(key=>[key,{weaponId:key,artifactIds:Array(5).fill(null)}]))
  const p=availableRotations(inv,g,row.members).find(x=>x.id==='source-'+row.id)
  const tail=c>=4?330:130
  assert.equal(terminalSettlementFrames(p),tail);assert.equal(p.settleFrames,tail)
  const cfg=buildSimConfig({inventory:inv,loadout:g,members:row.members,fixedProfile:p,iterations:1,rounds:4})
  assert.equal(cfg.supported,true,cfg.reason);assert.equal(cfg.tailWaitPolicy,tail+'f')
  assert.ok(cfg.config.endsWith('wait('+tail+');\n'));assert.equal(cfg.config.split('wait('+tail+');').length,2)
  assert.equal(terminalSettlementFrames({...p,id:'arbitrary-other',settleFrames:330}),null)
  assert.equal(terminalSettlementFrames({...p,body:'sigewinne burst,jump;',settleFrames:330}),null)
 }
})
