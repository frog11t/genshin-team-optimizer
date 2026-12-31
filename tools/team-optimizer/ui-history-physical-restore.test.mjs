import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createProjectHistoryStore} from '../../libs/gi/team-optimizer-core/history-store.mjs'
import {createProjectHistoryClient} from '../../team-optimizer/project-history.js'
import {webcrypto} from 'node:crypto'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const fragment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const revision='a'.repeat(64),build='qa|code:'+revision+'|native-round-proof-v1',members=['Nefer','Bennett','Sucrose','Xingqiu'],slots=['flower','plume','sands','goblet','circlet']
const inv={characters:members.map(key=>({key})),weapons:members.map((k,i)=>({key:'MagicGuide',id:'w-'+i})),
 artifacts:members.flatMap((k,i)=>slots.map((slotKey,j)=>({id:'a-'+i+'-'+j,slotKey,setKey:'NoblesseOblige'})))}
const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'1',configSha256:'a'.repeat(64),
 failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}
const settings={carry:'Nefer',locked:[],excluded:[],mode:'search',objective:'average',rounds:2,targetLevel:100,targetResistancePct:10,freezable:true}
function result(){
 const assignments=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w-'+i,weapon:{id:'w-'+i},artifactIds:slots.map((s,j)=>'a-'+i+'-'+j),artifacts:Object.fromEntries(slots.map((slotKey,j)=>[slotKey,{id:'a-'+i+'-'+j,slotKey}]))}]))
 return {meta:{nativeRoundProof:true,roleTabsVersion:1,objective:'average',rounds:2,targetLevel:100,targetResistance:.1,freezable:true,searchContext:{mode:'search',locked:[],excluded:[]}},
  results:[{members,assignments,rotation:{id:'source-fixture',body:'nefer skill;'},simulation:{method:'gcsim',supported:true,iterations:96,seed:1,rounds:2,targetLevel:100,targetResistance:.1,dps:1000,memberDps:{Nefer:700,Bennett:100,Sucrose:100,Xingqiu:100},roundProof:proof,cumulativePeak:{dps:1300,atSeconds:15}}}],otherCarryResults:[]}
}
function harness(){
 const storage=new Map(),h=vm.createContext({crypto:webcrypto,TextEncoder,structuredClone,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.map(x=>typeof x==='string'?x:x.key),validPeak:x=>Number.isFinite(x?.cumulativePeak?.dps)&&Number.isFinite(x?.cumulativePeak?.atSeconds)})
 vm.runInContext([fragment('function indexUiPhysicalItems(','function validateTeamInventory('),fragment('function completeTeamResultProof(','function finishTeamRunStatus('),fragment('function resultMetric(','function emptySearchStatus('),fragment('function createTeamTabResultCache(','// Team optimizer capability / no-op setting guards'),'this.create=createTeamTabResultCache'].join('\n'),h)
 return {h,storage}
}
async function roundTrip(mutate,good=inv){
 const {h,storage}=harness(),one=h.create()
 await one.bindInventory(good,'profile');const key=one.key({...settings,inventory:true},build)
 assert.ok(one.remember(key,result(),'average',['','','']))
 const slot='go-team-result-history-v2',serialized=JSON.parse(storage.get(slot));mutate(serialized.rows[0][2].results[0])
 storage.set(slot,JSON.stringify(serialized))
 const two=h.create();const restored=await two.bindInventory(good,'profile')
 return {restored,recent:two.recent(build),row:two.read(two.key({...settings,inventory:true},build))?.results[0]}
}
test('browser fallback never restores duplicate shared weapons/artifacts, embedded IDs from another item, or wrong slot under complete old proof',async()=>{
 for(const mutate of [
  r=>{r.assignments.Bennett.weaponId='w-0';r.assignments.Bennett.weapon.id='w-0'},
  r=>{r.assignments.Bennett.artifactIds[0]='a-0-0';r.assignments.Bennett.artifacts.flower.id='a-0-0'},
  r=>{r.assignments.Bennett.artifacts.plume.id='a-0-1'},
  r=>{r.assignments.Bennett.artifacts.sands.slotKey='goblet'},
  r=>{r.assignments.Bennett.weaponId=7;r.assignments.Bennett.weapon.id=7;r.assignments.Nefer.weaponId='7';r.assignments.Nefer.weapon.id='7'}
 ]){
  const x=await roundTrip(mutate);assert.equal(x.restored,false);assert.equal(x.recent.length,0);assert.equal(x.row,undefined)
 }
})
test('verified exact physical rows, explicit empty slots, old score-only histories still restore',async()=>{
 for(const mutate of [
  ()=>{},r=>{r.assignments.Bennett.artifactIds[0]=null;delete r.assignments.Bennett.artifacts.flower},r=>delete r.assignments,r=>r.assignments={}
 ]){
  const x=await roundTrip(mutate);assert.equal(x.restored,true);assert.equal(x.recent.length,1);assert.equal(x.row.simulation.dps,1000)
 }
})

for(const [name,mutate] of [
 ['foreign unique weapon',r=>{r.assignments.Bennett.weaponId='foreign-w';r.assignments.Bennett.weapon.id='foreign-w'}],
 ['foreign unique artifact',r=>{r.assignments.Bennett.artifactIds[0]='foreign-a';r.assignments.Bennett.artifacts.flower.id='foreign-a'}],
 ['owned wrong slot',r=>{const g=r.assignments.Bennett;g.artifactIds[0]=g.artifactIds[1];g.artifacts.flower.id=g.artifactIds[1];g.artifactIds[1]=null;delete g.artifacts.plume}],
 ['foreign metric leader',r=>{const alt=structuredClone(r);alt.assignments.Bennett.weaponId='foreign-w';alt.assignments.Bennett.weapon.id='foreign-w';r.metricLeaders={peak:alt}}]
])test('a strict history session restore rejects '+name,async()=>{
 const x=await roundTrip(mutate)
 assert.equal(x.restored,false);assert.equal(x.recent.length,0);assert.equal(x.row,undefined)
})
test('strict owned null slots, numeric and idless physical handles remain eligible after history restoration',async()=>{
 const good=structuredClone(inv);delete good.weapons[0].id;good.weapons[1].id=17;delete good.artifacts[0].id;good.artifacts[1].id=23
 const x=await roundTrip(r=>{
  const a=r.assignments.Nefer,b=r.assignments.Bennett
  a.weaponId='weapon@0';a.weapon.id='weapon@0';b.weaponId='17';b.weapon.id=17
  a.artifactIds[0]='artifact@0';a.artifacts.flower.id='artifact@0'
  a.artifactIds[1]='23';a.artifacts.plume.id=23
  a.artifactIds[3]=null;delete a.artifacts.goblet
 },good)
 assert.equal(x.restored,true);assert.equal(x.row.simulation.dps,1000)
})
test('actual project-folder history stored under the correct scope cannot restore a foreign build; valid independent key stays',async t=>{
 const h=harness(),one=h.h.create(),scopeProfile='physical-disk'
 await one.bindInventory(inv,scopeProfile);const scope=one.scopeId()
 const root=await mkdtemp(join(tmpdir(),'history-owner-proof-'));t.after(()=>rm(root,{recursive:true,force:true}))
 const store=createProjectHistoryStore(root),good=result(),bad=result(),g=bad.results[0].assignments.Bennett
 g.weaponId='wrong-profile-copy';g.weapon.id='wrong-profile-copy'
 const altSettings={...settings,objective:'peak'}
 good.meta.objective='peak'
 await store.put(scope,{scope,rows:[[build,settings,bad,['','','']],[build,altSettings,good,['','','']]]})
 const disk=await store.read(scope);assert.equal(disk.rows.length,2,'backend cannot know the raw GOOD from the hash alone')
 const client=createProjectHistoryClient({revision:()=>revision,enabled:()=>true,request:async(url,opts)=>{
  assert.equal(opts.method,'GET')
  const data=await store.read(url.split('/').at(-1))
  return new Response(JSON.stringify(data),{headers:{'X-Optimizer-History-Revision':revision,'Content-Type':'application/json'}})
 }})
 const fresh=harness().h.create({projectHistory:client})
 assert.equal(await fresh.bindInventory(inv,scopeProfile),true)
 assert.equal(fresh.read(fresh.key({...settings,inventory:true},build)),null)
 assert.equal(fresh.read(fresh.key({...altSettings,inventory:true},build)).results[0].simulation.dps,1000)
 assert.equal(fresh.recent(build).length,1)
})
