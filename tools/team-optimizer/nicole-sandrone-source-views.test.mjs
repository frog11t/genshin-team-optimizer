import test from 'node:test'
import assert from 'node:assert/strict'
import {sandNicoleRows,sandNicoleIds} from '../../libs/gi/team-optimizer-core/sourced-sandrone-nicole-qq.mjs'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {stellarSupportOrigin,stellarSupportGearSources} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {proposeQiqiConduct,qiqiSourceProfile,qiqiSourceRoster,qiqiGearSource} from '../../libs/gi/team-optimizer-core/qiqi-conduct-gear.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
const canon=sandNicoleRows[0].members,m=['Nicole',...canon.filter(k=>k!=='Nicole')],keys=['FavoniusGreatsword','FavoniusCodex','FavoniusSword','FavoniusCodex']
const inv=(qc=6,sc=0)=>({characters:canon.map(key=>({key,level:90,ascension:6,constellation:key==='Qiqi'?qc:key==='Sandrone'?sc:0,talent:{auto:9,skill:9,burst:9}})),weapons:keys.map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:5,location:canon[i]})),artifacts:[]})
const ids=stellarSupportGearSources(m).filter(d=>sandNicoleIds.includes(d.sourceId.replace('source-',''))).map(d=>d.id)
const load=(art=false)=>Object.fromEntries(canon.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>art?k+j:null)}]))
test('Nicole gains one exact owned roster with four source orders; preserve Qiqi C6, exact native beams and Sandrone higher-C tail',()=>{
 assert.equal(ids.length,4);assert.equal(stellarSupportGearSources(['Qiqi',...canon.filter(k=>k!=='Qiqi')]).filter(d=>sandNicoleIds.includes(d.sourceId.replace('source-',''))).length,0)
 for(const qc of [0,5,6])for(const sc of [0,4,6]){
  const inventory=inv(qc,sc),views=builtinRotations(inventory,m).filter(p=>ids.includes(p.id)),original=builtinRotations(inventory,canon),conditional=conditionalBuiltinRotations(inventory,m).filter(p=>ids.includes(p.id));assert.equal(views.length,qc===6?4:1);assert.equal(conditional.length,qc===6?0:3)
  for(const p of conditional)assert.deepEqual(p.unmetConstellations,[{character:'Qiqi',current:qc,required:6}])
  assert.equal(findTeams({characters:inventory.characters,carry:'Nicole',locked:m.slice(1)}).teams.length,1)
  for(const p of views){const o=original.find(x=>x.id===stellarSupportOrigin(p)?.sourceId);assert.ok(o);const opts={inventory,loadout:load(),rounds:4,iterations:96};const a=buildSimConfig({...opts,members:canon,fixedProfile:o}),b=buildSimConfig({...opts,members:m,fixedProfile:p});assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason);assert.equal(a.config,b.config);assert.deepEqual(a.requiredBursts,b.requiredBursts);assert.equal(a.tailWaitPolicy,b.tailWaitPolicy);assert.equal(b.tailWaitPolicy,sc>=4?'93f':'78f');assert.equal(b.requireSandNicoleHits,true);assert.equal(p.carryRole,'driver')}
 }
})
test('four exact rotation proposals share one canonical physical gear search',()=>{const a=load(true),calls=[];const out=proposeSelectedSupportSourceGear(inv(),m,(_i,order,opts)=>{calls.push(opts);assert.deepEqual(order,canon);return{builds:[{assignments:a},{assignments:a}]}},{options:{respectLocks:true}});assert.equal(calls.length,1);assert.equal(out.length,4);assert.equal(new Set(out.map(d=>d.sourceId)).size,4);assert.ok(out.every(d=>d.assignments===a))})
test('Nicole selected receives the existing bounded physical Qiqi C6 ATK/ER challenger for paid/ready-Q variants only',()=>{
 const inventory=inv(),a=load(true),p=builtinRotations(inventory,m).find(r=>r.id===ids[3]),row={members:m,rotation:p,assignments:a};assert.ok(qiqiSourceRoster(m));assert.ok(qiqiSourceProfile(p,m));assert.equal(qiqiSourceProfile({...p,members:['Nicole','Sandrone','Diona','Qiqi']},m),false)
 const changed={...a,Qiqi:{...a.Qiqi,artifactIds:['alt',...a.Qiqi.artifactIds.slice(1)]}},calls=[]
 const out=proposeQiqiConduct(inventory,row,(_i,order,opts)=>{calls.push(opts);assert.deepEqual(order,canon);for(const k of canon.filter(c=>c!=='Qiqi'))assert.deepEqual(Object.values(opts.fixedArtifacts[k]),a[k].artifactIds);return{builds:[{assignments:changed}]}},{options:{respectLocks:true}})
 assert.ok(calls.length>0);assert.equal(out.length,1);assert.equal(out[0].gearSource,qiqiGearSource);assert.deepEqual(out[0].assignments.Nicole,a.Nicole);assert.equal(out[0].assignments.Qiqi.roleProfile.family,'healer-hybrid')
 const noQ=builtinRotations(inventory,m).find(r=>r.id===ids[0]);assert.deepEqual(proposeQiqiConduct(inventory,{...row,rotation:noQ},()=>{throw Error('no challenger') }),[]);assert.deepEqual(proposeQiqiConduct(inv(5),row,()=>{throw Error('no challenger')}),[])
})
