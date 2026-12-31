import test from 'node:test'
import assert from 'node:assert/strict'
import {stellarSupportViews,stellarSupportOrigin,stellarSupportGearSources} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {builtinRotations,sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
test('thirty-seven sources, seventy-one selected-support views, no new rotations or phantom partners',()=>{
 const originals=new Set();assert.equal(stellarSupportViews.length,71)
 for(const row of stellarSupportViews){
  const inv={characters:row.members.map(key=>({key,constellation:row.requiresConstellations?.[key]??0}))},members=row.members
  const id='source-'+row.id,alias=builtinRotations(inv,members).filter(x=>x.id===id)
  assert.equal(alias.length,1)
  const d=stellarSupportOrigin(alias[0]);assert.ok(d);originals.add(d.sourceId)
  const original=(row.sourcedReadyFallback?availableRotations(inv,null,d.order):builtinRotations(inv,d.order)).find(p=>p.id===d.sourceId)
  assert.ok(original,d.sourceId)
  for(const k of ['source','sourceAuthor','body','distance','settleFrames','active','requiredBursts','gearCoverage','swapDelayFrames'])assert.deepEqual(alias[0][k],original[k],k)
  if(row.sourcedReadyFallback)assert.equal(alias[0].sourcedReadyFallback,true)
  if(d.sourceId==='source-PLcrM9wMDLBM-support-q-ready'){assert.match(alias[0].description,/адаптация/i);assert.ok(alias[0].steps.some(x=>x.character==='Nicole'&&x.actions.includes('по готовности')));assert.ok(alias[0].steps.some(x=>x.character==='Citlali'&&x.actions.includes('по готовности')))}
  else assert.deepEqual(alias[0].steps,original.steps)
  assert.equal(stellarSupportOrigin({id:'custom-local',baseId:id,members}),d)
  assert.equal(stellarSupportOrigin({id:id+'-support-q-ready',members}),row.sourcedReadyFallback?undefined:d)
  assert.equal(stellarSupportOrigin({id:id+'-fake',members}),undefined)
  assert.equal(stellarSupportOrigin({id,members:d.order}),undefined)
  assert.equal(stellarSupportOrigin({id,members:[...members.slice(0,3),'NoSuchMember']}),undefined)
  assert.ok(stellarSupportGearSources([members[0],...members.slice(1).reverse()]).includes(d))
  assert.deepEqual(stellarSupportGearSources(d.order),[])
  assert.equal(sourcedRosters(members[0],inv.characters).filter(x=>members.every(k=>x.members.includes(k))).length,1)
  assert.equal(findTeams({characters:inv.characters,carry:members[0],locked:members.slice(1)}).teams.length,1)
  assert.equal(builtinRotations({characters:inv.characters.slice(0,3)},members).filter(x=>x.id===id).length,0)
 }
 assert.equal(originals.size,37)
})
