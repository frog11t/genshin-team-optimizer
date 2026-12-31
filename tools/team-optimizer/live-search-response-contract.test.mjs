import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const members=['Arlecchino','Alyosha','Chevreuse','Bennett'],slots=['flower','plume','sands','goblet','circlet']
const fixture=()=>{
 const inventory={characters:members.map(key=>({key})),weapons:members.map((_,i)=>({id:'w'+i,key:'FavoniusLance'})),artifacts:members.flatMap((k,i)=>slots.map((slotKey,j)=>({id:'a'+i+'-'+j,slotKey,setKey:'NoblesseOblige'})))}
 const request={inventory,carry:members[0],locked:members.slice(1),excluded:['Fischl'],rounds:4,targetLevel:100,targetResistancePct:10,freezable:false,objective:'average',artifactLevelFilter:true,mode:'gear'}
 const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'254123',configSha256:'a'.repeat(64),failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1,2,3].map(index=>({index,markerTrials:96,combatTrials:96}))}
 const assignments=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,weapon:{id:'w'+i},artifactIds:slots.map((s,j)=>'a'+i+'-'+j),artifacts:Object.fromEntries(slots.map((slotKey,j)=>[slotKey,{id:'a'+i+'-'+j,slotKey}]))}]))
 const response={results:[{members:[...members],rotation:{id:'source-fixture'},assignments,simulation:{method:'gcsim',supported:true,dps:100000,seed:254123,rounds:4,targetLevel:100,targetResistance:.1,iterations:96,roundProof:proof,memberDps:{Arlecchino:60000,Alyosha:20000,Chevreuse:10000,Bennett:10000}}}],otherCarryResults:[],meta:{nativeRoundProof:true,objective:'average',rounds:4,targetLevel:100,targetResistance:.1,artifactLevelFilter:true,freezable:false,searchContext:{mode:'gear',locked:members.slice(1),excluded:['Fischl']}}}
 return {request,response}
}
const ctx=vm.createContext({list:x=>Array.isArray(x)?x:[]})
vm.runInContext(slice('function indexUiPhysicalItems(', 'function validateTeamInventory(')+'\n'+slice('function completeTeamResultProof(','function finishTeamRunStatus(')+'\nthis.valid=validTeamSearchResponse;this.proof=completeTeamResultProof;this.live=typeof validLiveTeamSearchResponse===\'function\'?validLiveTeamSearchResponse:null;',ctx)
test('a valid native receipt does not excuse duplicated or mismatched physical item IDs in fresh live results',()=>{
 const {response}=fixture();assert.equal(ctx.valid(response),true);assert.equal(ctx.proof(response,true),true)
 for(const mutate of [
  a=>{a.Alyosha.weaponId='w0';a.Alyosha.weapon.id='w0'},
  a=>{a.Alyosha.artifactIds[0]='a0-0';a.Alyosha.artifacts.flower.id='a0-0'},
  a=>{a.Alyosha.artifacts.flower.slotKey='plume'},
  a=>{a.Alyosha.artifacts.flower.id='a0-0'}
 ]){
  const {response:r}=fixture();mutate(r.results[0].assignments)
  assert.equal(ctx.proof(r,true),true)
  assert.equal(ctx.valid(r),false)
 }
})
test('legacy score-only result structure remains acceptable, and each metric variant may reuse gear independently',()=>{
 const {response}=fixture();delete response.results[0].assignments
 assert.equal(ctx.valid(response),true)
 const {response:r}=fixture();r.results[0].metricLeaders={peak:structuredClone(r.results[0])}
 assert.equal(ctx.valid(r),true)
 r.results[0].metricLeaders.peak.assignments.Alyosha.weaponId='w0';r.results[0].metricLeaders.peak.assignments.Alyosha.weapon.id='w0'
 assert.equal(ctx.valid(r),false)
})
test('fresh strict response matches exact request, supports partial gear and canonical source actor order',()=>{
 const {request,response}=fixture()
 assert.equal(ctx.live(response,request),true)
 // A source-view order may differ from the displayed selected-support roster.
 response.results[0].rotation.members=['Alyosha','Arlecchino','Chevreuse','Bennett']
 response.results[0].assignments.Alyosha.artifactIds[0]=null;delete response.results[0].assignments.Alyosha.artifacts.flower
 response.meta.searchContext.locked.reverse()
 assert.equal(ctx.live(response,request),true)
 // Independently measured peak gear may reuse the same physical inventory.
 response.results[0].metricLeaders={peak:structuredClone(response.results[0])}
 assert.equal(ctx.live(response,request),true)
})
test('foreign physical IDs or wrong-slot owned IDs cannot display as a measured live build even with consistent embedded labels',()=>{
 for(const mutate of [
  r=>{const g=r.results[0].assignments.Alyosha;g.weaponId='unknown';g.weapon.id='unknown'},
  r=>{const g=r.results[0].assignments.Alyosha;g.artifactIds[0]='unknown';g.artifacts.flower.id='unknown'},
  r=>{const g=r.results[0].assignments.Alyosha;g.artifactIds[0]='other-plume';g.artifacts.flower.id='other-plume'},
  r=>delete r.results[0].assignments
 ]){
  const {request,response}=fixture();request.inventory.artifacts.push({id:'other-plume',slotKey:'plume'})
  mutate(response);assert.equal(ctx.proof(response,true),true);assert.equal(ctx.valid(response),true);assert.equal(ctx.live(response,request),false)
 }
})
test('complete proof from different roster/settings, pins or wrong target cannot be accepted by fresh request',()=>{
 for(const mutate of [
  r=>r.meta.rounds=5,r=>r.meta.objective='peak',r=>r.meta.freezable=true,r=>r.meta.targetLevel=90,r=>r.meta.targetResistance=.2,
  r=>r.meta.artifactLevelFilter=false,r=>r.meta.searchContext.mode='search',r=>r.meta.searchContext.locked=['Bennett','Chevreuse','Fischl'],
  r=>r.meta.searchContext.excluded=[],r=>r.results[0].simulation.targetLevel=90,
  r=>{const row=r.results[0];row.members=['Arlecchino','Fischl','Chevreuse','Bennett'];row.simulation.memberDps.Fischl=row.simulation.memberDps.Alyosha;delete row.simulation.memberDps.Alyosha;row.assignments.Fischl=row.assignments.Alyosha;delete row.assignments.Alyosha},
  r=>{const row=r.results[0];row.members=['Alyosha','Arlecchino','Chevreuse','Bennett'];row.simulation.memberDps.Alyosha=70000}
 ]){
  const {request,response}=fixture();mutate(response);assert.equal(ctx.proof(response,true),true);assert.equal(ctx.valid(response),true);assert.equal(ctx.live(response,request),false)
 }
})
test('empty measured response and old unversioned score-only shape retain their existing contracts',()=>{
 const {request,response}=fixture();response.results=[];assert.equal(ctx.live(response,request),true)
 const {response:r}=fixture();r.meta.nativeRoundProof=false;delete r.results[0].assignments
 assert.equal(ctx.live(r,request),true)
})
test('idless and numeric physical IDs use the same canonical index as simulation',()=>{
 const {request,response}=fixture(),g=response.results[0].assignments.Arlecchino
 delete request.inventory.weapons[0].id;g.weaponId='weapon@0';g.weapon.id='weapon@0'
 delete request.inventory.artifacts[0].id;g.artifactIds[0]='artifact@0';g.artifacts.flower.id='artifact@0'
 request.inventory.artifacts[1].id=7;g.artifactIds[1]='7';g.artifacts.plume.id=7
 assert.equal(ctx.live(response,request),true)
})
test('conditional support lane retains genuine diagnostic and failed rows without claiming invented gear',()=>{
 const {request,response}=fixture(),row=response.results.pop()
 const conditional={conditional:true,intendedSourceValid:false,unmetConstellations:[{character:'Alyosha',current:1,required:2}],requiredConstellations:{Alyosha:2}}
 Object.assign(row,conditional,{simulation:{...conditional,supported:false,diagnostic:row.simulation}})
 response.conditionalResults=[row]
 assert.equal(ctx.live(response,request),true)
 const bad=structuredClone(response);bad.conditionalResults[0].simulation.diagnostic.rounds=5
 assert.equal(ctx.live(bad,request),false)
 const failed=structuredClone(response);failed.conditionalResults[0].simulation.diagnostic={supported:false,reason:'not enough Energy'};failed.conditionalResults[0].assignments={}
 assert.equal(ctx.live(failed,request),true)
})
test('ordinary submit validates the live envelope before history/cache/render',()=>{
 const submit=slice("$('query').addEventListener('submit',async e=>{","$('save').onclick=")
 assert.match(submit,/if\(!validLiveTeamSearchResponse\(out,body\)\)/)
 assert.ok(submit.indexOf('validLiveTeamSearchResponse(out,body)')<submit.indexOf('teamResultCache.remember(requestKey,out'))
 assert.ok(submit.indexOf('validLiveTeamSearchResponse(out,body)')<submit.indexOf('render(out)'))
})
