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
