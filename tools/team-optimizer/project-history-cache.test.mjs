import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {webcrypto} from 'node:crypto'
import {mkdtemp,readFile,rm,readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createProjectHistoryStore} from '../../libs/gi/team-optimizer-core/history-store.mjs'
import {createProjectHistoryClient} from '../../team-optimizer/project-history.js'

const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
function between(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b)}
const cacheCode=between('function createTeamTabResultCache(', '// Team optimizer capability / no-op setting guards')
const validate=between('function completeTeamResultProof(','function finishTeamRunStatus(')
const ranking=between('function resultMetric(','function emptySearchStatus(')
const revision='a'.repeat(64), oldRevision='b'.repeat(64)
const buildFor=rev=>'test-build|code:'+rev+'|native-round-proof-v1'
const goodA={characters:[{key:'Nefer'},{key:'Bennett'},{key:'Sucrose'},{key:'Xingqiu'}],weapons:[{key:'MagicGuide'}],artifacts:[]}
const goodB={...goodA,weapons:[{key:'FavoniusCodex'}]}
const settings={carry:'Nefer',locked:[],excluded:[],rounds:2,objective:'average',mode:'search',targetLevel:100,targetResistancePct:10}
function result(dps=1000,extra={}){
 const opts={...settings,...extra}
 const row={members:goodA.characters.map(x=>x.key),rotation:{id:'A',body:'nefer skill;'},assignments:{},
  simulation:{supported:true,method:'gcsim',profileId:'A',iterations:96,rounds:opts.rounds,dps,seed:254123,targetLevel:opts.targetLevel,targetResistance:opts.targetResistancePct/100,
   memberDps:{Nefer:dps*.6,Bennett:dps*.2,Sucrose:dps*.1,Xingqiu:dps*.1},
   cumulativePeak:{dps:dps*1.25,atSeconds:20},
   roundProof:{schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'254123',configSha256:'c'.repeat(64),
   failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[{index:0,markerTrials:96,combatTrials:96},{index:1,markerTrials:96,combatTrials:96}]}}}
 return {results:[row],meta:{objective:opts.objective,nativeRoundProof:true,rounds:opts.rounds,targetLevel:opts.targetLevel,targetResistance:opts.targetResistancePct/100,freezable:opts.freezable??true,searchContext:{mode:opts.mode,locked:opts.locked,excluded:opts.excluded}}}
}
function freshCache(client,rev=revision){
 const storage=new Map()
 const ctx=vm.createContext({crypto:webcrypto,TextEncoder,structuredClone,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  list:x=>Array.isArray(x)?x:[],memberKeys:row=>row.members.map(x=>typeof x==='string'?x:x.key),validPeak:x=>Number.isFinite(x?.cumulativePeak?.dps)&&Number.isFinite(x?.cumulativePeak?.atSeconds),
  projectHistory:client,projectHistoryClient:client,historyRevision:()=>rev,teamRecentBuild:()=>buildFor(rev),caps:{historyRevision:rev,projectHistory:true,nativeRoundProof:true}})
 vm.runInContext(validate+'\n'+ranking+'\n'+cacheCode+'\nthis.create=createTeamTabResultCache;',ctx)
 return ctx.create({projectHistory:client,projectHistoryClient:client})
}
function transport(store,rev=revision,gate){
 return async(url,opts)=>{
  const scope=url.split('/').at(-1)
  if(gate&&opts.method==='GET')await gate(scope)
  if(opts.headers['X-Optimizer-History-Revision']!==rev)return new Response('{}',{status:409,headers:{'X-Optimizer-History-Revision':rev,'Content-Type':'application/json'}})
  const data=opts.method==='GET'?await store.read(scope):await store.put(scope,JSON.parse(opts.body),{mode:opts.headers['X-Optimizer-History-Mode']})
  return new Response(JSON.stringify(data),{headers:{'X-Optimizer-History-Revision':rev,'Content-Type':'application/json'}})
 }
}
const client=(store,rev=revision,gate)=>createProjectHistoryClient({request:transport(store,rev,gate),revision:()=>rev,enabled:()=>true})
async function setup(t){const root=await mkdtemp(join(tmpdir(),'optimizer-history-qa-'));t.after(()=>rm(root,{recursive:true,force:true}));return root}
function remember(cache,dps,rev=revision,extra={}){
 const key=cache.key({inventory:true,...settings,...extra},buildFor(rev))
 assert.ok(cache.remember(key,result(dps,extra),'average',['','','']))
 return key
}
test('fresh browser/session restores persisted exact inventory after server restart; same settings replace rather than duplicate',async t=>{
 const root=await setup(t),c1=client(createProjectHistoryStore(root)),one=freshCache(c1)
 await one.bindInventory(goodA,'standalone-inventory:alpha')
 remember(one,1000);remember(one,1200)
 await c1.flush(one.scopeId())
 const c2=client(createProjectHistoryStore(root)),two=freshCache(c2)
 assert.equal(await two.bindInventory(goodA,'standalone-inventory:alpha'),true)
 assert.equal(two.recent(buildFor(revision)).length,1)
 const row=two.read(two.recent(buildFor(revision))[0].id)
 assert.equal(row.results[0].simulation.dps,1200)
 assert.equal((await readdir(join(root,'optimizer-history'))).length,1)
})
test('distinct inventory contents, ordering, and identical GOOD in distinct profile never restore each other',async t=>{
 const root=await setup(t),c=client(createProjectHistoryStore(root)),one=freshCache(c)
 await one.bindInventory(goodA,'standalone-inventory:alpha')
 remember(one,1000);await c.flush(one.scopeId())
 const scope=one.scopeId()
 for(const [good,profile] of [[goodB,'standalone-inventory:alpha'],[goodA,'standalone-inventory:beta'],[{...goodA,characters:[...goodA.characters].reverse()},'standalone-inventory:alpha']]){
  const two=freshCache(c);assert.equal(await two.bindInventory(good,profile),false)
  assert.notEqual(two.scopeId(),scope);assert.equal(two.hasRecent(buildFor(revision)),false)
 }
 const two=freshCache(c);assert.equal(await two.bindInventory(goodA,'standalone-inventory:alpha'),true)
})
test('stale score revision cannot restore as current; current computation can replace and survive restart',async t=>{
 const root=await setup(t),old=client(createProjectHistoryStore(root),oldRevision),one=freshCache(old,oldRevision)
 await one.bindInventory(goodA,'standalone-inventory:alpha');remember(one,900,oldRevision);await old.flush(one.scopeId())
 const newer=client(createProjectHistoryStore(root)),two=freshCache(newer)
 await two.bindInventory(goodA,'standalone-inventory:alpha')
 assert.equal(two.hasRecent(buildFor(revision)),false)
 remember(two,1000);await newer.flush(two.scopeId())
 const three=freshCache(newer);await three.bindInventory(goodA,'standalone-inventory:alpha')
 assert.equal(three.recent(buildFor(revision)).length,1)
 assert.equal(three.read(three.recent(buildFor(revision))[0].id).results[0].simulation.dps,1000)
})
test('in-flight hydration from A cannot contaminate B after an inventory switch',async t=>{
 const root=await setup(t),store=createProjectHistoryStore(root),c1=client(store),one=freshCache(c1)
 await one.bindInventory(goodA,'standalone-inventory:alpha');remember(one,1000);await c1.flush(one.scopeId())
 const scopeA=one.scopeId();let resolveGate,entered
 const entrance=new Promise(r=>entered=r),gate=new Promise(r=>resolveGate=r)
 const c2=client(store,revision,scope=>scope===scopeA?(entered(),gate):undefined),two=freshCache(c2)
 const stale=two.bindInventory(goodA,'standalone-inventory:alpha')
 await entrance
 two.beginInventory()
 assert.equal(await two.bindInventory(goodB,'standalone-inventory:beta'),false)
 resolveGate();assert.equal(await stale,false)
 assert.notEqual(two.scopeId(),scopeA);assert.equal(two.hasRecent(buildFor(revision)),false)
})
test('seven measured settings restore only five exact measurements, and incomplete proof is never durable',async t=>{
 const root=await setup(t),c=client(createProjectHistoryStore(root)),one=freshCache(c)
 await one.bindInventory(goodA,'standalone-inventory:alpha')
 for(let n=0;n<7;n++)remember(one,1000+n,revision,{targetLevel:90+n})
 await c.flush(one.scopeId())
 const two=freshCache(c);await two.bindInventory(goodA,'standalone-inventory:alpha')
 assert.equal(two.recent(buildFor(revision)).length,5)
 assert.deepEqual(Array.from(two.recent(buildFor(revision)),x=>x.settings.targetLevel),[96,95,94,93,92])
 const row=result(9999,{targetLevel:99});row.results[0].simulation.roundProof.qualifiedTrials=95
 const badKey=two.key({inventory:true,...settings,targetLevel:99},buildFor(revision))
 two.remember(badKey,row,'average',['','','']);await c.flush(two.scopeId())
 const three=freshCache(c);await three.bindInventory(goodA,'standalone-inventory:alpha')
 assert.equal(three.recent(buildFor(revision)).some(x=>x.settings.targetLevel===99),false)
})
test('actual loopback server restart preserves cache snapshot and wrong revision stops retrieval',async t=>{
 const {makeServer,scoreHistoryRevision}=await import('../../libs/gi/team-optimizer-core/server.mjs')
 const root=await setup(t),rev=await scoreHistoryRevision()
 assert.match(rev,/^[a-f0-9]{64}$/)
 async function boot(){
  const server=makeServer({staticRoot:root})
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
  const base='http://127.0.0.1:'+server.address().port
  const stop=()=>new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()))
  const makeClient=(r=rev)=>createProjectHistoryClient({request:(url,opts)=>fetch(base+url,opts),revision:()=>r,enabled:()=>true})
  return {makeClient,stop,server}
 }
 let s=await boot()
 try{
  const c=s.makeClient(),one=freshCache(c,rev)
  await one.bindInventory(goodA,'standalone-inventory:alpha');remember(one,1150,rev);await c.flush(one.scopeId())
  const scope=one.scopeId()
  await s.stop();s=await boot()
  const wrong=s.makeClient(oldRevision===rev?'e'.repeat(64):oldRevision)
  assert.equal(await wrong.read(scope),null)
  const two=freshCache(s.makeClient(),rev)
  assert.equal(await two.bindInventory(goodA,'standalone-inventory:alpha'),true)
  assert.equal(two.read(two.recent(buildFor(rev))[0].id).results[0].simulation.dps,1150)
 }finally{if(s.server.listening)await s.stop()}
})
test('a stale tab writing a different setting cannot overwrite the newer same-setting measurement in another tab',async t=>{
 const root=await setup(t),store=createProjectHistoryStore(root)
 const a=client(store),b=client(store),tabA=freshCache(a),tabB=freshCache(b)
 await tabA.bindInventory(goodA,'standalone-inventory:alpha')
 remember(tabA,1000);await a.flush(tabA.scopeId())
 await tabB.bindInventory(goodA,'standalone-inventory:alpha')
 remember(tabB,1200);await b.flush(tabB.scopeId())
 remember(tabA,900,revision,{targetLevel:97});await a.flush(tabA.scopeId())
 const c=client(store),fresh=freshCache(c);await fresh.bindInventory(goodA,'standalone-inventory:alpha')
 const values=Object.fromEntries(Array.from(fresh.recent(buildFor(revision)),x=>[x.settings.targetLevel,fresh.read(x.id).results[0].simulation.dps]))
 assert.equal(values[100],1200);assert.equal(values[97],900)
})

test('large final rotation ledger stays in live export but history persists bounded top-five summaries',async t=>{
 const root=await setup(t),store=createProjectHistoryStore(root),c=client(store),cache=freshCache(c)
 await cache.bindInventory(goodA,'standalone-inventory:alpha')
 const counters={status:'partial',rosters:128,loadouts:181,profiles:4000,reused96:300,reused24:1800,
  reusedFailed24:10,enumerationErrors:1,screened:1890,screenFailed:3,confirmAttempts:340,
  confirmed:335,confirmFailed:5,resourceBlocked:2,lateLoadouts:1}
 // Large ledger describes only native coverage, not a raw imported inventory.
 const anchors=Array.from({length:200},(_,i)=>({members:goodA.characters.map(c=>c.key),
  weaponArtifactIds:[['weapon@'+i,'artifact@'+i]],profiles:Array.from({length:20},(_,k)=>({
   id:'generated-rotation-'+i+'-'+k,behaviorHash:'a'.repeat(64),coverage:'screened',confirmation:'confirmed'
  }))}))
 assert.ok(JSON.stringify(anchors).length>500000)
 for(let i=0;i<7;i++){
  const targetLevel=90+i,live=result(1000+i,{targetLevel})
  live.meta.finalRotationSweep={...counters,anchors}
  // Exercise the compact fallback as well as the ordinary history path. The
  // oversized unrelated transient payload must be trimmed, not the verified
  // result or sweep counts. User's live out object is not changed.
  if(i===6)live.results[0].simulation.transientDebug='x'.repeat(600000)
  const key=cache.key({inventory:true,...settings,targetLevel},buildFor(revision))
  assert.ok(cache.remember(key,live,'average',['','','']))
  const remembered=cache.read(key)
  assert.deepEqual(JSON.parse(JSON.stringify(remembered.meta.finalRotationSweep)),counters)
  assert.equal(remembered.meta.finalRotationSweep.anchors,undefined)
  assert.equal(remembered.results[0].simulation.dps,1000+i)
  assert.ok(JSON.stringify(remembered).length<20000)
  assert.equal(live.meta.finalRotationSweep.anchors,anchors)
  assert.equal(JSON.parse(JSON.stringify({format:'GO-Team-Result',...live})).meta.finalRotationSweep.anchors.length,200)
  if(i===6)assert.equal(remembered.meta.historyCompact,true)
 }
 await c.flush(cache.scopeId())
 const disk=await store.read(cache.scopeId())
 assert.equal(disk.rows.length,5)
 assert.ok(JSON.stringify(disk).length<100000)
 for(const [,,out] of disk.rows)assert.deepEqual(out.meta.finalRotationSweep,counters)
 const restored=freshCache(c);await restored.bindInventory(goodA,'standalone-inventory:alpha')
 const recent=restored.recent(buildFor(revision))
 assert.equal(recent.length,5)
 assert.deepEqual(Array.from(recent,r=>r.settings.targetLevel),[96,95,94,93,92])
 for(const r of recent){
   const out=restored.read(r.id)
   assert.deepEqual(JSON.parse(JSON.stringify(out.meta.finalRotationSweep)),counters)
   assert.equal(out.results[0].simulation.dps,1000+r.settings.targetLevel-90)
 }
})

test('new two-role schema accepts strict other-only and separate same roster; current unmarked or missing personal DPS fails closed',()=>{
 const ctx=vm.createContext({list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.map(x=>typeof x==='string'?x:x.key),validPeak:s=>Number.isFinite(s?.cumulativePeak?.dps)})
 vm.runInContext(validate+'\n'+ranking+'\nthis.valid=validTeamSearchResponse;this.groups=rankedResultGroups',ctx)
 const out=result(),row=out.results[0]
 row.simulation.memberDps={Nefer:600,Bennett:200,Sucrose:100,Xingqiu:100}
 const other=structuredClone(row)
 other.rotation.id='B';other.simulation.profileId='B';other.simulation.memberDps={Nefer:200,Bennett:600,Sucrose:100,Xingqiu:100}
 Object.assign(other,{rankedCarryRole:'other',highestDpsCharacter:'Bennett',selectedCharacterDps:200,highestCharacterDps:600})
 out.otherCarryResults=[other];out.meta.roleTabsVersion=1
 assert.equal(ctx.valid(out),true)
 assert.equal(ctx.groups(out,'main').length,1);assert.equal(ctx.groups(out,'other').length,1)
 const only={...out,results:[]}
 assert.equal(ctx.valid(only),true);assert.equal(ctx.groups(only).length,0)
 const missing=structuredClone(out);delete missing.results[0].simulation.memberDps
 assert.equal(ctx.valid(missing),false);assert.equal(ctx.groups(missing).length,0)
 const wrong=structuredClone(other);delete wrong.rankedCarryRole
 assert.equal(ctx.valid({...out,results:[wrong]}),false);assert.equal(ctx.groups({...out,results:[wrong]}).length,0)
 const fake=structuredClone(other);fake.highestDpsCharacter='Sucrose'
 assert.equal(ctx.valid({...out,otherCarryResults:[fake]}),false)
 const noProof=structuredClone(other);noProof.simulation.roundProof.qualifiedTrials=95
 assert.equal(ctx.valid({...out,otherCarryResults:[noProof]}),false)
})
test('secondary-only history retains exactly union of five top averages and five top peaks and restores truthful native member data',async t=>{
 const root=await setup(t),c=client(createProjectHistoryStore(root)),one=freshCache(c)
 await one.bindInventory(goodA,'standalone-inventory:role-test')
 const out=result(),base=out.results[0];out.results=[];out.otherCarryResults=[];out.meta.roleTabsVersion=1
 const actors=['Barbara','Kaeya','Lisa','Amber','Fischl','Collei','Beidou','KukiShinobu','Diona','Mona','Furina','Rosaria']
 for(let i=0;i<12;i++){
  const row=structuredClone(base),actor=actors[i]
  row.members=['Nefer',actor,'Sucrose','Xingqiu'];row.rotation.id='R'+i;row.simulation.profileId=row.rotation.id
  row.simulation.dps=1000+i;row.simulation.cumulativePeak.dps=2000-i
  row.simulation.memberDps={Nefer:200,[actor]:600+i,Sucrose:100,Xingqiu:100}
  Object.assign(row,{rankedCarryRole:'other',highestDpsCharacter:actor,selectedCharacterDps:200,highestCharacterDps:600+i})
  out.otherCarryResults.push(row)
 }
 const key=one.key({inventory:true,...settings},buildFor(revision))
 assert.equal(one.remember(key,out,'average',['','','']),true)
 await c.flush(one.scopeId())
 const two=freshCache(c)
 assert.equal(await two.bindInventory(goodA,'standalone-inventory:role-test'),true)
 const restored=two.read(two.recent(buildFor(revision))[0].id)
 assert.equal(restored.results.length,0);assert.equal(restored.otherCarryResults.length,10)
 assert.equal(restored.otherCarryResults[0].highestCharacterDps,611)
 assert.equal(restored.otherCarryResults[0].simulation.memberDps.Rosaria,611)
 assert.equal(restored.otherCarryResults.every(r=>r.rankedCarryRole==='other'),true)
 assert.equal(restored.meta.roleTabsVersion,1)
})
