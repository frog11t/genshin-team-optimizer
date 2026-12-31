import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeQiqiConduct,qiqiSourceProfile, qiqiGearSource} from '../../libs/gi/team-optimizer-core/qiqi-conduct-gear.mjs'
const members=['YumemizukiMizuki','Odette','YaeMiko','Qiqi']
const mk=c=>({weaponId:'w'+c,artifactIds:[0,1,2,3,4].map(i=>c+i)})
const assignments=Object.fromEntries(members.map(c=>[c,mk(c)])),roster={members,assignments,rotation:{id:'source-guide-cross-mizuki-odette-yae-qiqi-c6-ready'}}
const inventory={characters:members.map(key=>({key,constellation:6})),weapons:[{id:'wQiqi',key:'SkywardBlade',level:90,ascension:6,refinement:1},{id:'borrowed',key:'FavoniusSword',level:90,ascension:6,refinement:4,location:'Bennett',lock:true}]}
const changed=(slot=1)=>({...assignments,Qiqi:{...assignments.Qiqi,artifactIds:assignments.Qiqi.artifactIds.map((id,i)=>i===slot?'owned-alt':id)}})
test('owned C6 and exact squad/source gate; lower support constellations never get the C6 challenger',()=>{
 const fail=()=>{throw Error('not expected')}
 for(const c of [0,1,2,3,4,5])assert.deepEqual(proposeQiqiConduct({...inventory,characters:[{key:'Qiqi',constellation:c}]},roster,fail),[])
 assert.deepEqual(proposeQiqiConduct(inventory,{...roster,rotation:{id:'arbitrary'}},fail),[])
 assert.deepEqual(proposeQiqiConduct(inventory,{...roster,members:['Furina',...members.slice(1)]},fail),[])
 assert.ok(qiqiSourceProfile({baseId:'source-guide-cross-mizuki-odette-yae-qiqi-c6-burst'}))
})
test('source role preserves three complete owned loadouts and caller pins; no illegal Favonius loan',()=>{
 const seen=[];const options={fixedWeapons:{Qiqi:'wQiqi'},fixedArtifacts:{Qiqi:{flower:'Qiqi0'}},protectedCharacters:['Bennett'],respectLocks:true}
 const before=JSON.stringify([inventory,roster,options])
 const result=proposeQiqiConduct(inventory,roster,(_i,m,o)=>{
  seen.push(o);assert.deepEqual(m,members);assert.equal(o.fixedWeapons.Qiqi,'wQiqi');assert.equal(o.fixedArtifacts.Qiqi.flower,'Qiqi0')
  for(const c of members.slice(0,3)){assert.equal(o.fixedWeapons[c],assignments[c].weaponId);assert.deepEqual(Object.values(o.fixedArtifacts[c]),assignments[c].artifactIds)}
  assert.ok(o.profiles.Qiqi.usefulKeys.includes('atk_'));assert.deepEqual(o.profiles.Qiqi.mainStats.goblet,['atk_']);assert.match(o.profiles.Qiqi.source,/keqingmains/)
  return {builds:[{assignments:changed(0)},{assignments:changed(1)}]}
 },{options})
 assert.ok(seen.length>0);assert.equal(result.length,1);assert.equal(result[0].gearSource,qiqiGearSource);assert.equal(result[0].assignments.Qiqi.artifactIds[0],'Qiqi0')
 assert.equal(JSON.stringify([inventory,roster,options]),before)
})
test('user teammate lock mismatch or duplicate physical IDs cannot silently rewrite another member',()=>{
 assert.deepEqual(proposeQiqiConduct(inventory,roster,()=>{throw Error('no search')},{options:{fixedWeapons:{Odette:'other'}}}),[])
 const broken=changed(1);broken.Odette={...broken.Odette,weaponId:'wQiqi'}
 assert.deepEqual(proposeQiqiConduct(inventory,roster,()=>({builds:[{assignments:broken}]})),[])
 const swap=changed(1);swap.YaeMiko={...swap.YaeMiko,weaponId:'unrelated'}
 assert.deepEqual(proposeQiqiConduct(inventory,roster,()=>({builds:[{assignments:swap}]})),[])
})

test('exact Sandrone/Nicole C6 sources can recover ATK/ER, but not no-Q or foreign-rotation sharing',()=>{
 const m=['Sandrone','YaeMiko','Qiqi','Nicole'],a=Object.fromEntries(m.map(c=>[c,mk(c)]))
 const input={...inventory,characters:m.map(key=>({key,constellation:key==='Qiqi'?6:0}))}
 const row={members:m,assignments:a,rotation:{id:'source-sandrone-yae-qiqi-nicole-c6-ready-7-3'}}
 const noSearch=()=>{throw Error('must not search')}
 assert.deepEqual(proposeQiqiConduct(input,{...row,rotation:{id:'source-sandrone-yae-qiqi-nicole-7-3'}},noSearch),[])
 assert.deepEqual(proposeQiqiConduct(input,{...row,rotation:roster.rotation},noSearch),[])
 assert.deepEqual(proposeQiqiConduct(inventory,{...roster,rotation:row.rotation},noSearch),[])
 assert.ok(qiqiSourceProfile({id:'source-sandrone-yae-qiqi-nicole-c6-all-q-7-3'},m))
 assert.ok(qiqiSourceProfile({id:'source-sandrone-nicole-yae-qiqi-c6-ready-7-3'},m))
 const proposed={...a,Qiqi:{...a.Qiqi,artifactIds:['extra',...a.Qiqi.artifactIds.slice(1)]}}
 const found=proposeQiqiConduct(input,row,(_i,roster,options)=>{
  for(const k of roster.filter(c=>c!=='Qiqi'))assert.deepEqual(Object.values(options.fixedArtifacts[k]),a[k].artifactIds)
  return {builds:[{assignments:proposed}]}
 })
 assert.equal(found.length,1)
 assert.equal(found[0].assignments.Qiqi.roleProfile.family,'healer-hybrid')
 assert.deepEqual(found[0].assignments.Nicole,a.Nicole)
 assert.deepEqual(found[0].assignments.Sandrone,a.Sandrone)
})

test('exact Honor Qiqi burst profiles require owner C6 and preserve the Queen/Yae/Odette items',async()=>{
 const {honorQiqiRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-qiqi-honor.mjs')
 const q=honorQiqiRows.find(r=>r.requiredBursts.Qiqi===1),m=q.members
 const input={...inventory,characters:m.map(key=>({key,constellation:key==='Qiqi'?6:0}))}
 const a=Object.fromEntries(m.map(c=>[c,mk(c)])),p={id:'source-'+q.id,body:q.body,members:m},row={members:m,assignments:a,rotation:p}
 const fail=()=>{throw Error('unexpected search')}
 for(const r of honorQiqiRows){
   const profile={id:'source-'+r.id,body:r.body,members:m}
   assert.equal(qiqiSourceProfile(profile,m),r.requiredBursts.Qiqi===1)
   assert.equal(qiqiSourceProfile({...profile,body:r.body+' qiqi burst;'},m),false)
   assert.equal(qiqiSourceProfile(profile,members),false)
 }
 assert.deepEqual(proposeQiqiConduct({...input,characters:[{key:'Qiqi',constellation:0}]},row,fail),[])
 assert.deepEqual(proposeQiqiConduct(input,{...row,rotation:{...p,body:'qiqi burst;'}},fail),[])
 const candidate={...a,Qiqi:{...a.Qiqi,artifactIds:['owned-extra',...a.Qiqi.artifactIds.slice(1)]}}
 const found=proposeQiqiConduct(input,row,(_i,roster,options)=>{
   assert.deepEqual(roster,m)
   for(const c of m.filter(c=>c!=='Qiqi')){
     assert.equal(options.fixedWeapons[c],a[c].weaponId)
     assert.deepEqual(Object.values(options.fixedArtifacts[c]),a[c].artifactIds)
   }
   return {builds:[{assignments:candidate}]}
 })
 assert.equal(found.length,1)
 for(const c of m.filter(c=>c!=='Qiqi'))assert.deepEqual(found[0].assignments[c],a[c])
})
