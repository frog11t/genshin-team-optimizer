import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {makeComparisonSnapshot,comparisonPair} from '../../team-optimizer/profile-comparison.js'
import {createComparisonQueue,runComparisonJob} from '../../team-optimizer/comparison-queue.js'

// Genuine shape of application result/proof rows, synthetic numbers only.
// Exercise the same strict proof validator the UI uses, without a simulator.
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const validation=source.slice(source.indexOf('function completeTeamResultProof('),source.indexOf('function finishTeamRunStatus('))
const proofContext=vm.createContext({list:x=>Array.isArray(x)?x:[]})
const physicalIndexes=source.slice(source.indexOf('function indexUiPhysicalItems('),source.indexOf('function validateTeamInventory('))
vm.runInContext(physicalIndexes+'\n'+validation+'\nthis.valid=validTeamSearchResponse;this.live=validLiveTeamSearchResponse;this.proof=completeTeamResultProof;',proofContext)
const rosterA=['Nefer','Bennett','Sucrose','Xingqiu'],rosterB=['Flins','Columbina','Fischl','Sucrose']
const profileA={id:'account-a',name:'Alpha'},profileB={id:'account-b',name:'Beta'}
const build='test-history-revision'
function proof(seed=254123,rounds=2){
 return {schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:String(seed),
  configSha256:'b'.repeat(64),
  failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},
  rounds:Array.from({length:rounds},(_,index)=>({index,markerTrials:96,combatTrials:96}))}
}
function measured({members=rosterA,average=100000,peak=150000,rounds=2,targetResistance=.1,targetLevel=100,seed=254123,stepSeconds=.5,fromSeconds=10,tailWaitPolicy='30-55f'}={}){
 return {members:[...members],rotation:{id:'test',label:'Test rotation'},
 simulation:{supported:true,method:'gcsim',rounds,iterations:96,dps:average,seed,targetLevel,targetResistance,tailWaitPolicy,
  duration:36,cumulativePeak:peak===null?null:{method:'mean-cumulative',dps:peak,atSeconds:20,fromSeconds,stepSeconds,untilSeconds:36},
  roundProof:proof(seed,rounds),memberDps:Object.fromEntries(members.map(k=>[k,average/4]))}}
}
function out(row,overrides={}){
 return {results:[row],meta:{nativeRoundProof:true,freezable:false,objective:'average',targetResistance:.1,targetLevel:100,...overrides}}
}
function snapshot(row,profile=profileA,overrides={},revision=build){
 const o=out(row,overrides)
 return makeComparisonSnapshot(row,o.meta,{profile,build:revision,proofValid:proofContext.valid(o)&&proofContext.proof(o,true)})
}
test('exact measured rows from two GOOD profile IDs compare their own DPS and preserve immutability',()=>{
 const a=measured(),b=measured({members:rosterB,average:125000,peak:135000})
 const snapA=snapshot(a,profileA),snapB=snapshot(b,profileB)
 assert.equal(snapA.profileId,profileA.id)
 assert.equal(snapB.profileId,profileB.id)
 assert.deepEqual(snapA.members,rosterA)
 assert.deepEqual(snapB.members,rosterB)
 a.members[0]='Amber';a.simulation.dps=999999
 assert.equal(snapA.average,100000);assert.equal(snapA.members[0],'Nefer')
 assert.ok(Object.isFrozen(snapA)&&Object.isFrozen(snapA.members)&&Object.isFrozen(snapA.conditions))
 assert.equal(Object.hasOwn(snapA,'inventory'),false)
 const pair=comparisonPair(snapA,snapB)
 assert.equal(pair.compatible,true)
 assert.equal(pair.average.absolute,25000)
 assert.equal(pair.average.percent,25)
 assert.equal(pair.peak.absolute,-15000)
 assert.ok(Math.abs(pair.peak.percent+10)<1e-9)
 assert.equal(comparisonPair(snapA,snapshot(measured({members:rosterB}),profileA)),null)
})
test('unverified, preview, failed, malformed and incomplete-proof rows never become comparison snapshots',()=>{
 const cases=[
  [measured(),{nativeRoundProof:false}],
  [measured({average:0}),{}],
  [{...measured(),simulation:{...measured().simulation,iterations:24}},{}],
  [{...measured(),simulation:{...measured().simulation,supported:false}},{}],
  [{...measured(),simulation:{...measured().simulation,method:'estimate'}},{}],
  [{...measured(),simulation:{...measured().simulation,roundProof:{...proof(),qualifiedTrials:95}}},{}],
  [{...measured(),members:['Nefer','Nefer','Bennett','Sucrose']},{}],
  [{...measured(),members:['Nefer','Bennett','Sucrose']},{}]
 ]
 for(const [row,meta] of cases)assert.equal(snapshot(row,profileA,meta),null)
 assert.equal(makeComparisonSnapshot(measured(),out(measured()).meta,{profile:profileA,build,proofValid:false}),null)
})
test('DPS deltas suppressed when encounter conditions or build revisions differ',()=>{
 const a=snapshot(measured())
 for(const [row,meta,revision,expected] of [
  [measured({targetLevel:90}),{},build,'targetLevel'],
  [measured({targetResistance:.3}),{},build,'targetResistance'],
  [measured({rounds:3}),{},build,'rounds'],
  [measured(),{freezable:true},build,'freezable'],
  [measured(),{},'different-build','build'],
  [measured(),{objective:'peak'},build,'objective'],
  [measured({tailWaitPolicy:'fixed'}),{},build,'tailWaitPolicy']
 ]){
  const pair=comparisonPair(a,snapshot(row,profileB,meta,revision))
  assert.ok(pair.mismatches.includes(expected),expected)
  assert.equal(pair.compatible,false)
  assert.equal(pair.average,null);assert.equal(pair.peak,null)
 }
 const unknown=comparisonPair(a,snapshot(measured(),profileB,{freezable:undefined}))
 assert.ok(unknown.missing.includes('freezable'))
 assert.equal(unknown.average,null)
})
test('peak requires comparable interval definitions; missing peak does not invalidate verified average',()=>{
 const a=snapshot(measured()),b=snapshot(measured({average:120000,peak:160000,stepSeconds:1}),profileB)
 const mismatch=comparisonPair(a,b)
 assert.equal(mismatch.compatible,true)
 assert.equal(mismatch.average.absolute,20000)
 assert.equal(mismatch.peak,null)
 assert.ok(mismatch.peakMismatches.includes('peakStep'))
 const noPeak=comparisonPair(a,snapshot(measured({peak:null}),profileB))
 assert.equal(noPeak.average.absolute,0)
 assert.equal(noPeak.peak,null)
 assert.ok(noPeak.peakMissing.length)
})

const plans=()=>[
 {profileId:profileA.id,profile:profileA,request:{inventory:{characters:[{key:'Nefer',level:50}],weapons:[{key:'DullBlade'}],artifacts:[]},carry:'Nefer',objective:'average',rounds:2,targetLevel:100,targetResistancePct:10,freezable:false}},
 {profileId:profileB.id,profile:profileB,request:{inventory:{characters:[{key:'Flins',level:80}],weapons:[{key:'DullBlade'}],artifacts:[]},carry:'Flins',objective:'average',rounds:2,targetLevel:100,targetResistancePct:10,freezable:false}}
]
test('sequential runner uses captured account inputs; only measured output yields cross-account comparison',async()=>{
 const captured=plans(),seen=[],active=new Set()
 const queue=createComparisonQueue(captured,{async run(plan,{signal,index}){
  assert.equal(signal.aborted,false);assert.equal(active.size,0)
  active.add(plan.profileId);seen.push([plan.profileId,plan.request.carry,plan.request.inventory.characters[0].level])
  await new Promise(r=>setImmediate(r));active.delete(plan.profileId)
  return out(measured({members:index===0?rosterA:rosterB,average:index===0?80000:120000,peak:index===0?100000:150000}))
 }})
 captured[0].request.inventory.characters[0].level=1;captured[1].request.carry='Amber'
 const report=await queue.start()
 assert.equal(report.status,'completed')
 assert.deepEqual(seen,[[profileA.id,'Nefer',50],[profileB.id,'Flins',80]])
 assert.equal(report.results.length,2)
 const [a,b]=report.results.map(({plan,result})=>{
  assert.equal(proofContext.valid(result),true);assert.equal(proofContext.proof(result,true),true)
  return snapshot(result.results[0],plan.profile,result.meta)
 })
 const pair=comparisonPair(a,b)
 assert.equal(pair.average.absolute,40000);assert.equal(pair.average.percent,50)
 assert.equal(pair.peak.absolute,50000);assert.equal(pair.peak.percent,50)
})
test('unverified/failing B preserves A but cannot fabricate a completed cross-account pair',async()=>{
 const captured=plans()
 const queue=createComparisonQueue(captured,{async run(plan,{index}){
  if(index===1)throw Error('simulation rejected')
  return out(measured())
 }})
 const report=await queue.start()
 assert.equal(report.status,'failed');assert.equal(report.results.length,1);assert.equal(report.results[0].plan.profileId,profileA.id)
 assert.equal(comparisonPair(snapshot(report.results[0].result.results[0]),null),null)
})
test('cancelling active A discards late result and B is never started',async()=>{
 let release,started,startedPromise=new Promise(r=>{started=r}),invocations=[]
 const queue=createComparisonQueue(plans(),{async run(plan){invocations.push(plan.profileId);started();return await new Promise(r=>{release=r})}})
 const pending=queue.start();await startedPromise
 assert.equal(queue.cancel(),true)
 release(out(measured()))
 const report=await pending
 assert.equal(report.status,'cancelled');assert.equal(report.results.length,0)
 assert.deepEqual(invocations,[profileA.id])
})

test('queued requests travel through actual job transport with separate job IDs and no overlap',async()=>{
 const captured=plans(),calls=[],jobs=new Map()
 const response=job=>new Response(JSON.stringify(job),{headers:{'content-type':'application/json'}})
 let running=0
 const scoreFetch=async(url,opts)=>{
  calls.push([opts.method,url])
  if(opts.method==='POST'){
   assert.equal(running,0)
   const req=JSON.parse(opts.body)
   const index=req.carry==='Nefer'?0:1,id='job-'+index
   assert.equal(req.inventory.characters[0].level,index===0?50:80)
   jobs.set(id,{id,index});running++
   return response({id,state:'queued'})
  }
  assert.equal(opts.method,'GET')
  const id=url.split('/').at(-1),job=jobs.get(id)
  assert.equal(running,1);running--
  return response({id,state:'done',result:out(measured({members:job.index===0?rosterA:rosterB,average:job.index===0?90000:110000}))})
 }
 const q=createComparisonQueue(captured,{async run(plan,{signal,index}){
  const result=await runComparisonJob(plan,{signal,index,scoreFetch,pollInterval:0})
  if(!proofContext.valid(result)||!proofContext.proof(result,true))throw Error('unverified')
  return result
 }})
 const report=await q.start()
 assert.equal(report.status,'completed')
 assert.deepEqual(calls,[['POST','/api/team-optimizer/jobs'],['GET','/api/team-optimizer/jobs/job-0'],['POST','/api/team-optimizer/jobs'],['GET','/api/team-optimizer/jobs/job-1']])
 const [a,b]=report.results.map(({plan,result})=>snapshot(result.results[0],plan.profile,result.meta))
 assert.equal(comparisonPair(a,b).average.absolute,20000)
})
test('cancel during POST revokes the returned job instead of starting the second account',async()=>{
 let releasePost,startPost;const posted=new Promise(r=>{startPost=r}),calls=[]
 const response=job=>new Response(JSON.stringify(job),{headers:{'content-type':'application/json'}})
 const scoreFetch=async(url,opts)=>{
  calls.push([opts.method,url])
  if(opts.method==='POST'){startPost();return await new Promise(r=>{releasePost=r})}
  assert.equal(opts.method,'DELETE')
  assert.equal(opts.signal,undefined)
  return response({id:'late-created-A',state:'cancelled'})
 }
 const queue=createComparisonQueue(plans(),{run:(plan,{signal,index})=>runComparisonJob(plan,{signal,index,scoreFetch,pollInterval:0})})
 const pending=queue.start();await posted;queue.cancel()
 releasePost(response({id:'late-created-A',state:'queued'}))
 const report=await pending
 assert.equal(report.status,'cancelled');assert.equal(report.results.length,0)
 assert.deepEqual(calls,[['POST','/api/team-optimizer/jobs'],['DELETE','/api/team-optimizer/jobs/late-created-A']])
})
test('poll for wrong job identity cannot expose or combine another profile result',async()=>{
 const calls=[],response=job=>new Response(JSON.stringify(job),{headers:{'content-type':'application/json'}})
 const scoreFetch=async(url,opts)=>{
  calls.push([opts.method,url])
  if(opts.method==='POST')return response({id:'expected-A',state:'queued'})
  if(opts.method==='GET')return response({id:'other-B',state:'done',result:out(measured({members:rosterB}))})
  assert.equal(opts.method,'DELETE');return response({id:'expected-A',state:'cancelled'})
 }
 const queue=createComparisonQueue(plans(),{run:(plan,{signal,index})=>runComparisonJob(plan,{signal,index,scoreFetch,pollInterval:0})})
 const report=await queue.start()
 assert.equal(report.status,'failed');assert.equal(report.results.length,0)
 assert.deepEqual(calls,[['POST','/api/team-optimizer/jobs'],['GET','/api/team-optimizer/jobs/expected-A'],['DELETE','/api/team-optimizer/jobs/expected-A']])
})

test('same profile cannot occupy two queued comparison slots, regardless of display names',()=>{
 const same=plans()
 same[1].profileId=same[0].profileId
 assert.throws(()=>createComparisonQueue(same,{run:async()=>out(measured())}),/different inventories/i)
 // Distinct IDs with coincident names remain independent.
 const a=snapshot(measured(),{id:'a',name:'same'})
 const b=snapshot(measured({average:110000}),{id:'b',name:'same'})
 assert.equal(comparisonPair(a,b).average.absolute,10000)
})

function appComparisonHarness(){
 const block=source.slice(source.indexOf('// Cross-profile comparison:'),source.indexOf('// Rank only complete confirmed runs'))
 assert.ok(block.includes('function startCrossComparison'))
 const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,{disabled:false,scrollIntoView(){},textContent:''});return nodes.get(id)}
 const requests=plans(),a=measured(),b=measured({members:rosterB,average:130000,peak:160000})
 // Full strict measured fixture for the actual queued UI path. Different
 // accounts can have the same characters/item keys but different copies.
 const slots=['flower','plume','sands','goblet','circlet']
 const profileData=new Map([a,b].map((row,i)=>{
  const {profile,request}=requests[i],prefix=profile.id
  Object.assign(request,{locked:[],excluded:[],mode:'search',artifactLevelFilter:true})
  request.inventory.weapons=row.members.map((_,j)=>({id:prefix+'-w'+j,key:'FavoniusSword'}))
  request.inventory.artifacts=row.members.flatMap((_,j)=>slots.map((slotKey,k)=>({id:prefix+'-a'+j+'-'+k,slotKey,setKey:'NoblesseOblige'})))
  row.assignments=Object.fromEntries(row.members.map((k,j)=>[k,{weaponId:prefix+'-w'+j,weapon:{id:prefix+'-w'+j},
   artifactIds:slots.map((_,n)=>prefix+'-a'+j+'-'+n),
   artifacts:Object.fromEntries(slots.map((slotKey,n)=>[slotKey,{id:prefix+'-a'+j+'-'+n,slotKey}]))}]))
  return [profile.id,{inventory:request.inventory,result:out(row,{rounds:2,artifactLevelFilter:true,searchContext:{mode:'search',locked:[],excluded:[]}})}]
 }))
 const seen=[],statusLog=[],store=new Map(),diskWrites=[]
 const cache={key:body=>JSON.stringify({...body,inventory:true}),remember(key,o){store.set(key,o);return true},read:key=>store.get(key),recentRequest:key=>store.get(key),scopeId:()=>ctx.localActive===profileA.id?'a'.repeat(64):'b'.repeat(64)}
 const ctx=vm.createContext({
  $, embedded:false,isLocal:true,comparisonRunning:false,localInventoryBusy:false,running:null,teamPendingKey:null,liveReplays:new Set(),
  scoreServiceChanged:false,inventory:profileData.get(profileA.id).inventory,localActive:profileA.id,
  manualActive:()=>false,carryMode:()=> 'automatic',
  lastResults:profileData.get(profileA.id).result,teamRenderedKey:'keyA',localProfiles:[profileA,profileB],
  comparisonSlots:{A:null,B:null},comparisonPlans:{A:null,B:null},comparisonQueuedResults:new Map(),
  comparisonProgress:'',activeComparisonQueue:null,caps:{nativeRoundProof:true,jobProgress:true},locks:[],
  makeComparisonSnapshot,comparisonPair,createComparisonQueue,runComparisonJob,structuredClone,fmt:String,
  teamRecentBuild:()=>build,historyRevision:()=>build,completeTeamResultProof:proofContext.proof,validTeamSearchResponse:proofContext.valid,validLiveTeamSearchResponse:proofContext.live,
  memberKeys:r=>r.members.map(x=>typeof x==='string'?x:x.key),resultMetric:(r,m)=>m==='peak'?r.simulation.cumulativePeak.dps:r.simulation.dps,
  rankedResultGroups:o=>o.results.map(r=>({leaders:{average:r,peak:r}})),rankResultGroups:g=>g,
  teamSearchRequest:()=>({...requests.find(x=>x.profileId===ctx.localActive).request,locked:[],excluded:[],mode:'search'}),
  createTeamTabResultCache:()=>{let o;return {key:()=> 'scratch',remember(_k,x){o=x},read:()=>o}},
  projectHistory:{available:()=>true,write:async(scope,rows)=>{diskWrites.push({scope,rows});return true}},teamResultCache:cache,restoreTeamRecent:()=>true,renderLocalProfiles(){},status:(text,bad)=>statusLog.push({text,bad}),
  fetch:async(url,opts)=>{
   assert.equal(url,'/api/team-optimizer/jobs');assert.equal(opts.method,'POST')
   assert.equal(opts.headers['X-Optimizer-History-Revision'],build)
   const parsed=JSON.parse(opts.body);seen.push(parsed)
   const id=parsed.carry==='Nefer'?profileA.id:profileB.id
   return new Response(JSON.stringify({id,state:'done',result:profileData.get(id).result}),{headers:{'content-type':'application/json','X-Optimizer-History-Revision':build}})
  }
 })
 vm.runInContext(block+'\nrenderCrossProfileComparison=()=>{};this.pin=pinComparisonResult;this.plan=queueComparisonPlan;this.start=startCrossComparison;this.queueControls=renderComparisonQueueControls;',ctx)
 const origin=()=>({inventory:ctx.inventory,profileId:ctx.localActive,key:ctx.teamRenderedKey,build})
 const switchTo=id=>{
  ctx.localActive=id;ctx.inventory=profileData.get(id).inventory;ctx.lastResults=profileData.get(id).result
  ctx.teamRenderedKey='key-'+id
 }
 return {ctx,seen,statusLog,origin,switchTo,profileData,diskWrites,nodes,$}
}
test('actual UI pin rejects stale card even after switching account and preserves exact A/B identity',()=>{
 const h=appComparisonHarness(),{ctx}=h
 const staleOrigin=h.origin(),old=ctx.lastResults,oldRow=old.results[0]
 assert.equal(ctx.pin('A',oldRow,old.meta,old,staleOrigin),true)
 assert.equal(ctx.pin('B',oldRow,old.meta,old,staleOrigin),false)
 h.switchTo(profileB.id)
 assert.equal(ctx.pin('B',oldRow,old.meta,old,staleOrigin),false)
 assert.equal(ctx.comparisonSlots.B,null)
 assert.equal(ctx.pin('B',ctx.lastResults.results[0],ctx.lastResults.meta,ctx.lastResults,h.origin()),true)
 assert.equal(ctx.comparisonSlots.A.profileId,profileA.id)
 assert.equal(ctx.comparisonSlots.B.profileId,profileB.id)
 assert.equal(comparisonPair(ctx.comparisonSlots.A,ctx.comparisonSlots.B).average.absolute,30000)
})
test('actual UI queue captures two profiles, completes both transport jobs and maps verified results to own IDs',async()=>{
 const h=appComparisonHarness(),{ctx,seen}=h
 ctx.plan('A')
 assert.equal(ctx.comparisonPlans.A.profileId,profileA.id)
 ctx.plan('B');assert.equal(ctx.comparisonPlans.B,null)
 h.switchTo(profileB.id);ctx.plan('B')
 assert.equal(ctx.comparisonPlans.B.profileId,profileB.id)
 await ctx.start()
 assert.deepEqual(seen.map(x=>x.carry),['Nefer','Flins'])
 assert.deepEqual(seen.map(x=>x.inventory.characters[0].level),[50,80])
 assert.equal(ctx.comparisonSlots.A.profileId,profileA.id)
 assert.equal(ctx.comparisonSlots.B.profileId,profileB.id)
 assert.equal(ctx.comparisonSlots.A.average,100000)
 assert.equal(ctx.comparisonSlots.B.average,130000)
 assert.equal(ctx.comparisonRunning,false)
 assert.equal(ctx.activeComparisonQueue,null)
 assert.deepEqual(h.diskWrites.map(x=>x.scope),['a'.repeat(64),'b'.repeat(64)])
 assert.deepEqual(h.diskWrites.map(x=>x.rows[0][2].results[0].simulation.dps),[100000,130000])
 assert.ok(h.diskWrites.every(x=>!Object.hasOwn(x.rows[0][1],'inventory')))
})

test('malformed member field is rejected without throwing; mismatched seed prevents direct delta',()=>{
 const row={...measured(),members:'not-array'}
 assert.equal(makeComparisonSnapshot(row,out(measured()).meta,{profile:profileA,build,proofValid:true}),null)
 const pair=comparisonPair(snapshot(measured()),snapshot(measured({seed:254124}),profileB))
 assert.ok(pair.mismatches.includes('seed'))
 assert.equal(pair.average,null)
})

test('actual UI can pin a measured A and calculate only the queued B; A remains exact',async()=>{
 const h=appComparisonHarness(),{ctx,seen}=h
 assert.equal(ctx.pin('A',ctx.lastResults.results[0],ctx.lastResults.meta,ctx.lastResults,h.origin()),true)
 const priorA=ctx.comparisonSlots.A
 h.switchTo(profileB.id);ctx.plan('B')
 ctx.queueControls();assert.equal(h.$('cross-compare-run').disabled,false);assert.equal(h.$('cross-compare-run').textContent,'Рассчитать оставшийся отряд')
 await ctx.start()
 assert.deepEqual(seen.map(x=>x.carry),['Flins'])
 assert.strictEqual(ctx.comparisonSlots.A,priorA)
 assert.equal(ctx.comparisonSlots.B.average,130000)
 assert.equal(ctx.comparisonPlans.B,null,'completed request no longer retains raw inventory')
 assert.deepEqual(h.diskWrites.map(x=>x.scope),['b'.repeat(64)])
 assert.equal(comparisonPair(ctx.comparisonSlots.A,ctx.comparisonSlots.B).average.absolute,30000)
})
test('after B fails, retry resumes the outstanding B only; untouched confirmed A is not re-run',async()=>{
 const h=appComparisonHarness(),{ctx,seen}=h
 ctx.plan('A');h.switchTo(profileB.id);ctx.plan('B')
 const transport=ctx.fetch,attempts=[]
 ctx.fetch=async(url,opts)=>{
  const carry=JSON.parse(opts.body).carry;attempts.push(carry)
  if(carry==='Flins'&&attempts.filter(c=>c==='Flins').length===1)throw Error('transient failure')
  return transport(url,opts)
 }
 await ctx.start()
 assert.deepEqual(attempts,['Nefer','Flins'])
 const first=ctx.comparisonSlots.A
 assert.ok(first)
 assert.equal(ctx.comparisonSlots.B,null)
 assert.equal(ctx.comparisonPlans.A,null)
 await ctx.start()
 assert.deepEqual(attempts,['Nefer','Flins','Flins'])
 assert.strictEqual(ctx.comparisonSlots.A,first)
 assert.equal(ctx.comparisonSlots.B.average,130000)
 assert.deepEqual(h.diskWrites.map(x=>x.scope),['a'.repeat(64),'b'.repeat(64)])
 // No pending work after both verified results.
 await ctx.start()
 assert.deepEqual(attempts,['Nefer','Flins','Flins'])
})

for(const [name,mutate] of [
 ['foreign weapon',(r,a)=>{const g=r.results[0].assignments.Flins,w=a.results[0].assignments.Nefer;g.weaponId=w.weaponId;g.weapon.id=w.weapon.id}],
 ['foreign artifact',(r,a)=>{const g=r.results[0].assignments.Flins,w=a.results[0].assignments.Nefer;g.artifactIds[0]=w.artifactIds[0];g.artifacts.flower.id=w.artifacts.flower.id}],
 ['wrong physical slot',r=>{const g=r.results[0].assignments.Flins;g.artifactIds[0]=g.artifactIds[1];g.artifacts.flower.id=g.artifactIds[1];g.artifactIds[1]=null;delete g.artifacts.plume}],
 ['artifact filter',r=>r.meta.artifactLevelFilter=false],
 ['mode',r=>r.meta.searchContext.mode='gear'],
 ['locks',r=>r.meta.searchContext.locked=['Fischl']],
 ['exclusions',r=>r.meta.searchContext.excluded=['Bennett']],
 ['foreign metric leader',r=>{const best=r.results[0];const alt=structuredClone(best);alt.assignments.Flins.weaponId='foreign';alt.assignments.Flins.weapon.id='foreign';best.metricLeaders={peak:alt}}],
 ['foreign additional result',r=>{const best=r.results[0];const alt=structuredClone(best);alt.assignments.Flins.artifactIds[0]='foreign';alt.assignments.Flins.artifacts.flower.id='foreign';r.additionalResults=[alt]}],
 ['missing measured gear',r=>{delete r.results[0].assignments}]
])test('queued B rejects '+name+'; verified A stays saved',async()=>{
  const h=appComparisonHarness(),{ctx,seen}=h
  const a=h.profileData.get(profileA.id).result,b=h.profileData.get(profileB.id).result
  mutate(b,a)
  assert.equal(proofContext.valid(b),true,'valid structural/legacy gear contract')
  assert.equal(proofContext.proof(b,true),true,'strict native proof remains complete')
  ctx.plan('A');h.switchTo(profileB.id);ctx.plan('B')
  await ctx.start()
  assert.deepEqual(seen.map(x=>x.carry),['Nefer','Flins'])
  assert.equal(ctx.comparisonSlots.A.average,100000)
  assert.equal(ctx.comparisonSlots.B,null,'wrong result must not become a measured comparison')
  assert.ok(ctx.comparisonPlans.B,'B can be retried')
  assert.deepEqual(h.diskWrites.map(x=>x.scope),['a'.repeat(64)],'never persist wrong profile data')
})

test('queued valid partial physical gear and different source actor order remain accepted',async()=>{
 const h=appComparisonHarness(),{ctx}=h
 const b=h.profileData.get(profileB.id).result,row=b.results[0],g=row.assignments.Flins
 g.artifactIds[0]=null;delete g.artifacts.flower
 row.rotation.members=['Sucrose','Flins','Columbina','Fischl']
 row.metricLeaders={peak:structuredClone(row)}
 ctx.plan('A');h.switchTo(profileB.id);ctx.plan('B')
 await ctx.start()
 assert.equal(ctx.comparisonSlots.A.average,100000)
 assert.equal(ctx.comparisonSlots.B.average,130000)
 assert.equal(ctx.comparisonPlans.B,null)
 assert.deepEqual(h.diskWrites.map(x=>x.scope),['a'.repeat(64),'b'.repeat(64)])
})
