import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile, writeFile, readdir, mkdir, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { createProjectHistoryStore, HISTORY_MAX_BYTES } from '../../libs/gi/team-optimizer-core/history-store.mjs'
import { makeServer } from '../../libs/gi/team-optimizer-core/server.mjs'

const A='a'.repeat(64), B='b'.repeat(64)
const build='combat-audit-v2-ayaka-itto1|code:'+'c'.repeat(64)
const names=['Ayaka','Kazuha','Bennett','Xiangling']
function row({score=35000,target=100,strict=false,resistance=10}={}){
 const settings={carry:names[0],locked:[],excluded:[],rounds:2,objective:'average',mode:'search',
  targetLevel:target,targetResistancePct:resistance,freezable:true}
 const simulation={supported:true,dps:score,iterations:96,rounds:2,targetLevel:target,targetResistance:resistance/100}
 if(strict){
  const seed=123; simulation.seed=seed
  simulation.roundProof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:String(seed),configSha256:'d'.repeat(64),
    failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},
    rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}
 }
 return [build+(strict?'|native-round-proof-v1':''),settings,{meta:{objective:'average',nativeRoundProof:strict,
  rounds:2,targetLevel:target,targetResistance:resistance/100,freezable:true,
  searchContext:{mode:settings.mode,locked:settings.locked,excluded:settings.excluded}},results:[{members:names,simulation}],additionalResults:[]},null]
}
const snapshot=(scope,rows)=>({scope,rows})
const score=s=>s.rows[0][2].results[0].simulation.dps
async function fixture(t){
 const path=await mkdtemp(resolve(tmpdir(),'go-history-test-'))
 t.after(()=>rm(path,{recursive:true,force:true}))
 return {path,dir:resolve(path,'optimizer-history'),store:createProjectHistoryStore(path)}
}
test('GET absent; exact key overwrites one project file without creating copies',async t=>{
 const {path,dir,store}=await fixture(t)
 assert.deepEqual(await store.read(A),snapshot(A,[]))
 await store.put(A,snapshot(A,[row()]))
 await store.put(A,snapshot(A,[row({score:55000})]))
 const reopened=createProjectHistoryStore(path)
 assert.equal(score(await reopened.read(A)),55000)
 assert.deepEqual(await readdir(dir),[A+'.json'])
})
test('different inventory scopes and changed settings remain separate; five-most-recent bound',async t=>{
 const {store,dir}=await fixture(t)
 await store.put(B,snapshot(B,[row({score:99000})]))
 for(let i=0;i<7;i++)await store.put(A,snapshot(A,[row({target:90+i,score:10000+i})]))
 const a=await store.read(A),b=await store.read(B)
 assert.deepEqual(a.rows.map(x=>x[1].targetLevel),[96,95,94,93,92])
 assert.equal(score(b),99000)
 assert.equal((await readdir(dir)).length,2)
})
test('canonical object order and exclusion order deduplicate; concurrent distinct writes merge',async t=>{
 const {store}=await fixture(t)
 const r1=row(),r2=row({score:50000}); r1[1].excluded=['Barbara','Aino'];r2[1].excluded=['Aino','Barbara']
 r1[2].meta.searchContext.excluded=r1[1].excluded;r2[2].meta.searchContext.excluded=r2[1].excluded
 r2[1]=Object.fromEntries(Object.entries(r2[1]).reverse())
 await store.put(A,snapshot(A,[r1]))
 await store.put(A,snapshot(A,[r2]))
 assert.equal((await store.read(A)).rows.length,1)
 assert.equal(score(await store.read(A)),50000)
 await Promise.all([store.put(A,snapshot(A,[row({target:102})])),store.put(A,snapshot(A,[row({target:103})]))])
 assert.deepEqual((await store.read(A)).rows.map(x=>x[1].targetLevel),[103,102,100])
})
test('insert-only migration preserves a newer exact key and full existing history',async t=>{
 const {store}=await fixture(t)
 await store.put(A,snapshot(A,[row({score:99999})]))
 await store.put(A,snapshot(A,[row({score:11111}),row({target:91})]),{mode:'migrate'})
 const migrated=await store.read(A)
 assert.equal(score(migrated),99999)
 assert.deepEqual(migrated.rows.map(r=>r[1].targetLevel),[100,91])
 for(let target=92;target<=94;target++)await store.put(A,snapshot(A,[row({target})]))
 const before=await store.read(A)
 await store.put(A,snapshot(A,[row({target:96})]),{mode:'migrate'})
 assert.deepEqual(await store.read(A),before)
 await assert.rejects(()=>store.put(A,snapshot(A,[row()]),{mode:'replace'}),{status:400})
})
test('rejects invalid scope, nested inventory, duplicate rows, shape, invalid strict proof; preserves prior file',async t=>{
 const {store,dir}=await fixture(t)
 await store.put(A,snapshot(A,[row()]))
 const original=await readFile(resolve(dir,A+'.json'),'utf8')
 await assert.rejects(()=>store.put('../bad',snapshot(A,[row()])),{status:400})
 const bad=row();bad[1].inventory={characters:[]}
 await assert.rejects(()=>store.put(A,snapshot(A,[bad])),{status:400})
 const nested=row();nested[2].results[0].hidden={inventory:{characters:[]}}
 await assert.rejects(()=>store.put(A,snapshot(A,[nested])),{status:400})
 await assert.rejects(()=>store.put(A,snapshot(A,[row(),row()])),{status:400})
 const strict=row({strict:true});strict[2].results[0].simulation.roundProof.complete=false
 await assert.rejects(()=>store.put(A,snapshot(A,[strict])),{status:400})
 const wrongCarry=row({strict:true});wrongCarry[1].carry='Barbara'
 await assert.rejects(()=>store.put(A,snapshot(A,[wrongCarry])),{status:400})
 const wrongTarget=row({strict:true});wrongTarget[2].results[0].simulation.targetLevel=91
 await assert.rejects(()=>store.put(A,snapshot(A,[wrongTarget])),{status:400})
 const wrongRound=row({strict:true});wrongRound[2].meta.rounds=3
 await assert.rejects(()=>store.put(A,snapshot(A,[wrongRound])),{status:400})
 const wrongLock=row({strict:true});wrongLock[1].locked=['Barbara'];wrongLock[2].meta.searchContext.locked=['Barbara']
 await assert.rejects(()=>store.put(A,snapshot(A,[wrongLock])),{status:400})
 assert.equal(await readFile(resolve(dir,A+'.json'),'utf8'),original)
 await store.put(B,snapshot(B,[row({strict:true})]))
 assert.equal((await store.read(B)).rows[0][2].meta.nativeRoundProof,true)
})
test('size bound and corrupt existing file never silently overwritten; empty PUT is not deletion',async t=>{
 const {store,dir}=await fixture(t)
 await store.put(A,snapshot(A,[row()]))
 const huge=row();huge[2].warnings=['x'.repeat(HISTORY_MAX_BYTES)]
 await assert.rejects(()=>store.put(A,snapshot(A,[huge])),{status:413})
 assert.equal(score(await store.put(A,snapshot(A,[]))),35000)
 const target=resolve(dir,A+'.json')
 await writeFile(target,'{bad json','utf8')
 await assert.rejects(()=>store.read(A),{status:409})
 await assert.rejects(()=>store.put(A,snapshot(A,[row()])),{status:409})
 assert.equal(await readFile(target,'utf8'),'{bad json')
})
test('reject history directory symlink/junction without following it',async t=>{
 const {path,dir,store}=await fixture(t)
 const outside=resolve(path,'outside');await mkdir(outside)
 try{await symlink(outside,dir,process.platform==='win32'?'junction':'dir')}
 catch(e){if(e.code==='EPERM'||e.code==='EACCES')return t.skip('symlink privilege unavailable');throw e}
 await assert.rejects(()=>store.put(A,snapshot(A,[row()])),{status:409})
 assert.deepEqual(await readdir(outside),[])
})
test('HTTP requires current revision, local origin, valid JSON; static route cannot expose files',async t=>{
 const {path}=await fixture(t)
 // Deliberately set frontend to project root to exercise the static-route guard.
 const server=makeServer({staticRoot:path,frontend:path})
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)})
 t.after(()=>new Promise(ok=>server.close(ok)))
 const base='http://127.0.0.1:'+server.address().port, route='/api/team-optimizer/history/'+A
 const caps=await fetch(base+'/api/team-optimizer/capabilities')
 const revision=caps.headers.get('X-Optimizer-History-Revision')
 assert.match(revision,/^[a-f0-9]{64}$/);assert.equal((await caps.json()).projectHistory,true)
 const h={'X-Optimizer-History-Revision':revision}
 assert.equal((await fetch(base+route)).status,409)
 assert.equal((await fetch(base+route,{headers:{...h,Origin:'http://example.org'}})).status,403)
 assert.equal((await fetch(base+route,{headers:{...h,Origin:'http://127.0.0.1:65530'}})).status,403)
 assert.equal((await fetch(base+route,{method:'PUT',headers:h,body:'{}'})).status,415)
 assert.deepEqual(await (await fetch(base+route,{headers:h})).json(),snapshot(A,[]))
 const response=await fetch(base+route,{method:'PUT',headers:{...h,'Content-Type':'application/json'},
  body:JSON.stringify(snapshot(A,[row()]))})
 assert.equal(response.status,200);assert.equal(score(await response.json()),35000)
 const migration=await fetch(base+route,{method:'PUT',headers:{...h,'Content-Type':'application/json','X-Optimizer-History-Mode':'migrate'},
  body:JSON.stringify(snapshot(A,[row({score:1}),row({target:91})]))})
 assert.equal(migration.status,200);assert.equal(score(await migration.json()),35000)
 assert.equal((await fetch(base+'/optimizer-history/'+A+'.json')).status,404)
 assert.equal((await fetch(base+route,{headers:{...h,'X-Optimizer-History-Revision':'f'.repeat(64)}})).status,409)
})

const currentBuild='combat-audit-v2-ayaka-itto1-buffaudit1-role-tabs1|code:'+'c'.repeat(64)+'|native-round-proof-v1'
function roleRow(role='other',dps=35000){
 const a=row({strict:true,score:dps});a[0]=currentBuild
 const out=a[2],r=out.results[0];out.meta.roleTabsVersion=1;out.otherCarryResults=[]
 r.simulation.method='gcsim'
 r.simulation.memberDps=Object.fromEntries(names.map((k,i)=>[k,dps*(i===0?(role==='main'?.7:.1):i===1?(role==='other'?.7:.1):.1)]))
 if(role==='other'){
  Object.assign(r,{rankedCarryRole:'other',highestDpsCharacter:names[1],selectedCharacterDps:dps*.1,highestCharacterDps:dps*.7})
  out.results=[];out.otherCarryResults=[r]
 }
 return a
}
test('strict secondary-only history overwrites exact scope; wrong role or proof rejected',async t=>{
 const {store,dir}=await fixture(t)
 await store.put(A,snapshot(A,[roleRow('other',42000)]))
 await store.put(A,snapshot(A,[roleRow('other',45000)]))
 assert.equal((await store.read(A)).rows[0][2].otherCarryResults[0].simulation.dps,45000)
 assert.deepEqual(await readdir(dir),[A+'.json'])
 for(const mutate of [r=>r.simulation.method='estimate',r=>delete r.simulation.memberDps.Bennett,r=>r.highestDpsCharacter=names[0],r=>r.simulation.roundProof.complete=false]){
  const a=roleRow();mutate(a[2].otherCarryResults[0]);await assert.rejects(()=>store.put(A,snapshot(A,[a])),{status:400})
 }
})
test('current build strict primary history rejects missing role evidence; legacy old build preserved',async t=>{
 const {store}=await fixture(t)
 await store.put(A,snapshot(A,[row({strict:true})]))
 const a=roleRow('main');await store.put(B,snapshot(B,[a]))
 assert.equal((await store.read(A)).rows.length,1)
 delete a[2].results[0].simulation.memberDps
 await assert.rejects(()=>store.put(B,snapshot(B,[a])),{status:400})
 const b=roleRow('main');delete b[2].otherCarryResults;delete b[2].meta.roleTabsVersion
 await assert.rejects(()=>store.put(B,snapshot(B,[b])),{status:400})
})

// Conditional authored diagnostics are never ranked, even when the engine
// measured the actual roster. Only the nested native proof is score-bearing.
function conditionalRow({failed=false,score=31000}={}){
 const a=roleRow('main'),out=a[2],source=out.results[0]
 out.results=[]
 const unmet=[{character:names[1],current:1,required:4}],required={[names[1]]:4}
 const diagnostic=failed?{supported:false,reasonCode:'native-round-proof-incomplete',reason:'No complete proof',roundProof:{complete:false}}:
  {...source.simulation,dps:score}
 out.conditionalResults=[{
  members:names.slice(),assignments:Object.fromEntries(names.map((name,i)=>[name,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'_'+j)}])),
  rotation:{id:'source-conditional-example',kind:'curated',members:names.slice(),body:'example',source:'https://keqingmains.com/',conditional:true,intendedSourceValid:false,unmetConstellations:structuredClone(unmet),requiredConstellations:structuredClone(required)},
  conditional:true,intendedSourceValid:false,unmetConstellations:structuredClone(unmet),requiredConstellations:structuredClone(required),
  simulation:{supported:false,conditional:true,intendedSourceValid:false,unmetConstellations:structuredClone(unmet),requiredConstellations:structuredClone(required),reasonCode:'conditional-source-unmet',diagnostic}
 }]
 return a
}
test('conditional-only measured history remains isolated, persists native proof, and exact key updates',async t=>{
 const {store}=await fixture(t)
 const a=conditionalRow();await store.put(A,snapshot(A,[a]))
 const reopened=await store.read(A),out=reopened.rows[0][2]
 assert.deepEqual(out.results,[]);assert.deepEqual(out.additionalResults,[]);assert.deepEqual(out.otherCarryResults,[])
 assert.equal(out.conditionalResults[0].simulation.supported,false)
 assert.equal(out.conditionalResults[0].simulation.diagnostic.roundProof.qualifiedTrials,96)
 assert.equal(out.conditionalResults[0].simulation.dps,undefined)
 await store.put(A,snapshot(A,[conditionalRow({score:44000})]))
 assert.equal((await store.read(A)).rows[0][2].conditionalResults[0].simulation.diagnostic.dps,44000)
})
test('failed conditional diagnostics can accompany measured rows but cannot create measured history alone',async t=>{
 const {store}=await fixture(t)
 const fail=conditionalRow({failed:true})
 await assert.rejects(()=>store.put(A,snapshot(A,[fail])),{status:400})
 fail[2].results=roleRow('main')[2].results
 await store.put(A,snapshot(A,[fail]))
 assert.equal(score(await store.read(A)),35000)
 assert.equal((await store.read(A)).rows[0][2].conditionalResults[0].simulation.diagnostic.supported,false)
 const mixed=conditionalRow();const noGear=conditionalRow({failed:true})[2].conditionalResults[0];noGear.assignments={};mixed[2].conditionalResults.push(noGear)
 await store.put(B,snapshot(B,[mixed]))
 assert.equal((await store.read(B)).rows[0][2].conditionalResults.length,2)
})
test('conditional history rejects forged outer score, invalid requirement/gear/source or mismatched proof',async t=>{
 const {store}=await fixture(t)
 await store.put(A,snapshot(A,[conditionalRow()]))
 const before=await store.read(A)
 const changes=[
  r=>r.simulation.supported=true,
  r=>r.simulation.dps=99999,
  r=>r.simulation.cumulativePeak={dps:9e9},
  r=>r.conditional=false,
  r=>r.intendedSourceValid=true,
  r=>r.simulation.conditional=false,
  r=>r.simulation.reasonCode='other',
  r=>r.unmetConstellations[0].character=names[0],
  r=>{r.unmetConstellations[0].character=names[0];r.simulation.unmetConstellations[0].character=names[0]},
  r=>{r.unmetConstellations[0].current=4;r.simulation.unmetConstellations[0].current=4},
  r=>{r.unmetConstellations[0].required=7;r.simulation.unmetConstellations[0].required=7},
  r=>{r.unmetConstellations.push(r.unmetConstellations[0]);r.simulation.unmetConstellations.push(r.simulation.unmetConstellations[0])},
  r=>r.rotation.kind='generated',
  r=>r.rotation.conditional=false,
  r=>r.rotation.intendedSourceValid=true,
  r=>r.rotation.unmetConstellations=[],
  r=>r.rotation.requiredConstellations={},
  r=>r.simulation.requiredConstellations={},
  r=>r.requiredConstellations[names[1]]=3,
  r=>r.rotation.members=[names[1],names[0],names[2],names[3]],
  r=>r.assignments[names[1]].weaponId=r.assignments[names[0]].weaponId,
  r=>r.assignments[names[1]].artifactIds[0]=r.assignments[names[0]].artifactIds[0],
  r=>r.simulation.diagnostic.roundProof.complete=false,
  r=>r.simulation.diagnostic.targetLevel=99,
  r=>r.simulation.diagnostic.rounds=3,
  r=>r.simulation.diagnostic.method='estimate',
  r=>r.rankedCarryRole='other',
  r=>r.metricLeaders={average:roleRow('main')[2].results[0]},
 ]
 for(const change of changes){const a=conditionalRow();change(a[2].conditionalResults[0]);await assert.rejects(()=>store.put(A,snapshot(A,[a])),{status:400})}
 assert.deepEqual(await store.read(A),before)
 const many=conditionalRow();many[2].conditionalResults=Array.from({length:11},()=>structuredClone(many[2].conditionalResults[0]))
 await assert.rejects(()=>store.put(A,snapshot(A,[many])),{status:400})
 const legacy=conditionalRow();legacy[0]=build;legacy[2].meta.nativeRoundProof=false
 await assert.rejects(()=>store.put(A,snapshot(A,[legacy])),{status:400})
})
test('blocked diagnostics cannot be promoted to ranked result or hidden in alternate measured variants',async t=>{
 const {store}=await fixture(t)
 for(const bucket of ['results','additionalResults','otherCarryResults']){
  const a=roleRow(bucket==='otherCarryResults'?'other':'main')
  const r=a[2][bucket][0]??structuredClone(a[2].results[0])
  r.conditional=true;r.intendedSourceValid=false;r.unmetConstellations=[{character:names[1],current:1,required:4}]
  a[2][bucket]=[r]
  await assert.rejects(()=>store.put(A,snapshot(A,[a])),{status:400})
 }
 for(const flag of [{conditional:true},{intendedSourceValid:false},{unmetConstellations:[]}]){
  const a=roleRow('main');a[2].results[0].rotation=flag;await assert.rejects(()=>store.put(A,snapshot(A,[a])),{status:400})
 }
 const a=roleRow('main');a[2].results[0].simulation.diagnostic=conditionalRow()[2].conditionalResults[0].simulation.diagnostic
 await assert.rejects(()=>store.put(A,snapshot(A,[a])),{status:400})
 const b=roleRow('main'),s=structuredClone(b[2].results[0].simulation);s.conditional=true;s.intendedSourceValid=false
 b[2].results[0].simplerRotation={simulation:s}
 await assert.rejects(()=>store.put(A,snapshot(A,[b])),{status:400})
})
