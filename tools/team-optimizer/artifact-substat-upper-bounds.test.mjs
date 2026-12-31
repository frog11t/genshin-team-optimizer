import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {artifactDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {artifactSubstatCap} from '../../team-optimizer/artifact-rv.mjs'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const from=src.indexOf('function countUiInvalidGear('),to=src.indexOf('// Enforce the same strict-round',from)
const ctx=vm.createContext({})
vm.runInContext(await readFile(new URL('../../team-optimizer/artifact-rv.js',import.meta.url),'utf8'),ctx)
vm.runInContext(src.slice(from,to)+';this.count=countUiInvalidGear;',ctx)
const piece=(key,value,rarity=5,level=20)=>({id:'p',slotKey:key==='hp'?'plume':'flower',mainStatKey:key==='hp'?'atk':'hp',setKey:'NoblesseOblige',rarity,level,substats:[{key,value}]})
for(const [key,max] of Object.entries({hp:1793,atk:117,def:139,hp_:35,atk_:35,def_:43.7,eleMas:140,enerRech_:38.9,critRate_:23.3,critDMG_:46.6})){
 test('5★ '+key+': legit rounded and full-precision boundary accepted; impossible line excluded equally in UI and core',()=>{
  for(const [v,invalid] of [[max,false],[artifactSubstatCap(5,20,key)-.0501,false],[max+100,true]]){
   const a=piece(key,v);assert.equal(!!artifactDataIssue(a),invalid)
   assert.equal(ctx.count({artifacts:[a],weapons:[]}).artifacts,Number(invalid))
  }
 })
}
test('level +0 and 4★ per-line caps, blank roll, old precision tolerated; bound does not demand exact roll lattice',()=>{
 for(const [a,bad] of [[piece('critRate_',3.9,5,0),false],[piece('atk_',5.83,5,0),false],[piece('critRate_',7.8,5,0),true],[piece('critRate_',12.4,4,16),false],[piece('critRate_',15.6,4,16),true],[piece('enerRech_',22,5,20),false],[piece('critRate_',999,1,4),true],[{...piece('critRate_',0),substats:[{key:'',value:0}]},false]]){
  assert.equal(!!artifactDataIssue(a),bad,JSON.stringify(a));assert.equal(ctx.count({artifacts:[a],weapons:[]}).artifacts,Number(bad))
 }
})
test('impossible line cannot produce a native strict score while the rounded legal maximum can',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const members=['Neuvillette','Furina','Xilonen','Durin'],carry=members[0]
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((k,i)=>({id:'w'+i,key:i===0?'FavoniusCodex':'FavoniusSword',level:90,ascension:6,refinement:1})),artifacts:[]}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[i===0?'p':null,null,null,null,null]}]))
 const raw={inventory,members,carry,loadout,rounds:2,customRotation:{members,body:'neuvillette attack; wait(120);'}}
 for(const [value,legal] of [[35,true],[999,false]]){
  inventory.artifacts=[piece('atk_',value)]
  const {custom:r}=await runRotationReplay(raw,{executable:process.env.GTO_TEST_NATIVE})
  assert.equal(r.supported,legal)
  if(legal)assert.equal(r.roundProof.qualifiedTrials,96)
  else {assert.equal(r.dps,undefined);assert.match(r.reason,/допстат/)}
 }
})
