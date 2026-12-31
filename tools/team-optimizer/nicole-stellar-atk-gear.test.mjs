import {test} from 'node:test';import assert from 'node:assert/strict'
import {nicoleStellarRoster,nicoleStellarProfile,proposeNicoleStellarAtk,nicoleStellarGearSource} from '../../libs/gi/team-optimizer-core/nicole-stellar-atk-gear.mjs'
import {sandNicoleRows} from '../../libs/gi/team-optimizer-core/sourced-sandrone-nicole-qq.mjs'
const m=['Sandrone','YaeMiko','Qiqi','Nicole'],sl=['flower','plume','sands','goblet','circlet'],sets=['ShimenawasReminiscence','GladiatorsFinale']
const newrow=(id,slotKey,setKey)=>({id,slotKey,setKey,mainStatKey:slotKey==='flower'?'hp':slotKey==='plume'?'atk':'atk_',rarity:5,level:20,substats:[]})
const stock=sets.flatMap((setKey,i)=>sl.map((s,j)=>newrow('a'+i+j,s,setKey)))
const inventory={artifacts:stock}
const a=Object.fromEntries(m.map(c=>[c,{weaponId:c+'w',artifactIds:sl.map((_,j)=>c+j),stats:{atk_:10},sets:{}}]))
const row={members:m,rotation:{id:'source-'+sandNicoleRows[2].id,body:sandNicoleRows[2].body},assignments:a}
const changed={...a,Nicole:{...a.Nicole,artifactIds:['a00','a01','a12','a13','a04'],sets:Object.fromEntries(sets.map(k=>[k,2])),stats:{atk_:150,atk:300}}}
test('only source-backed exact no-Q Nicole Stellar-Conduct roster is eligible',()=>{
 const fail=()=>{throw Error('unexpected search')}
 assert.ok(nicoleStellarRoster(m));assert.ok(nicoleStellarProfile(row.rotation))
 assert.deepEqual(proposeNicoleStellarAtk(inventory,{...row,members:['Sandrone','YaeMiko','Odette','Nicole']},fail),[])
 assert.deepEqual(proposeNicoleStellarAtk(inventory,{...row,rotation:{id:'generated-sandrone-standard'}},fail),[])
 assert.deepEqual(proposeNicoleStellarAtk(inventory,{...row,rotation:{...row.rotation,body:row.rotation.body+' nicole burst;'}},fail),[])
 assert.deepEqual(proposeNicoleStellarAtk(inventory,row,fail,{options:{requiredSets:{Nicole:'CelestialGift'}}}),[])
})
test('fixed physical teammates and weapons preserved; only 2+2 ATK candidate item IDs pass',()=>{
 const seen=[],before=JSON.stringify([row,inventory])
 const result=proposeNicoleStellarAtk(inventory,row,(_i,roster,opts)=>{
  seen.push(opts)
  assert.deepEqual(roster,m)
  for(const c of m){
   assert.equal(opts.fixedWeapons[c],a[c].weaponId)
   if(c!=='Nicole')assert.deepEqual(Object.values(opts.fixedArtifacts[c]),a[c].artifactIds)
  }
  assert.equal(opts.profiles.Nicole.weights.enerRech_,0)
  const wrong={...a,Nicole:{...changed.Nicole,sets:{}}}
  const moved={...changed,Qiqi:{...a.Qiqi,weaponId:'wrong'}}
  return {builds:[{assignments:wrong},{assignments:moved},{assignments:changed}]}
 })
 assert.ok(seen.length);assert.equal(result.length,1)
 assert.equal(result[0].gearSource,nicoleStellarGearSource)
 assert.deepEqual(result[0].assignments.Nicole.roleProfile.usefulKeys,['atk_','atk'])
 assert.equal(JSON.stringify([row,inventory]),before)
})
test('explicit pins, lock restrictions and set-pairs with insufficient distinct slots never borrow or bypass constraints',()=>{
 const fail=()=>{throw Error('unexpected search')}
 assert.deepEqual(proposeNicoleStellarAtk(inventory,row,fail,{options:{fixedWeapons:{Nicole:'wrong'}}}),[])
 assert.deepEqual(proposeNicoleStellarAtk(inventory,row,fail,{options:{fixedArtifacts:{Qiqi:{flower:'wrong'}}}}),[])
 assert.deepEqual(proposeNicoleStellarAtk({artifacts:stock.map(a=>({...a,location:'Bennett',lock:true}))},row,fail,{options:{respectLocks:true}}),[])
 assert.deepEqual(proposeNicoleStellarAtk({artifacts:stock.filter(a=>a.slotKey==='flower'||a.slotKey==='plume')},row,fail),[])
})

test('Escoffier canonical E-only Nicole source is eligible but foreign source/roster combinations are not',async()=>{
 const {sandEscoNicoleRows}=await import('../../libs/gi/team-optimizer-core/sourced-sandrone-esco-nicole.mjs')
 const e=sandEscoNicoleRows[2],members=e.members,p={id:'source-'+e.id,body:e.body,members}
 assert.ok(nicoleStellarRoster(members));assert.ok(nicoleStellarProfile(p,members))
 assert.ok(!nicoleStellarProfile(p,m));assert.ok(!nicoleStellarProfile(row.rotation,members))
 assert.ok(!nicoleStellarProfile({...p,body:p.body+' nicole burst;'},members))
})

test('only the exact energy-recovered Honor Nicole hybrid source shares the E-only role',async()=>{
 const {honorFlexRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-honor-flex.mjs')
 const {nicoleStellarProfile}=await import('../../libs/gi/team-optimizer-core/nicole-stellar-atk-gear.mjs')
 for(const r of honorFlexRows){
  const p={id:'source-'+r.id,body:r.body,members:r.members}
  assert.equal(nicoleStellarProfile(p,r.members),r.id==='anastasya-honor-yae-odette-nicole-hybrid-e')
  assert.ok(!nicoleStellarProfile({...p,body:r.body+' nicole burst;'},r.members))
 }
})
