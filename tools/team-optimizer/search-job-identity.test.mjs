import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const code=src.slice(src.indexOf('async function searchWithJob('),src.indexOf('const locks=',src.indexOf('async function searchWithJob(')))
const stop=src.slice(src.indexOf('function stopSearch('),src.indexOf('// Role/metric rerenders',src.indexOf('function stopSearch(')))
const res=(job,ok=true)=>({ok,headers:{get:()=> 'application/json'},json:async()=>job})
function harness(responses,{delay}={}){
 const calls=[],rendered=[],revoked=[],controller=new AbortController()
 const ctx=vm.createContext({DOMException,JSON,generation:1,activeJobId:null,running:controller,
 scoreFetch:async(url,opts)=>{calls.push({url,opts});if(!responses.length)throw Error('unexpected poll');return responses.shift()},
 renderJob:j=>rendered.push({id:j.id,state:j.state}),revokeJob:id=>revoked.push(id),
 setTimeout:delay??(f=>queueMicrotask(f))})
 vm.runInContext(stop+'\n'+code+'\nthis.search=searchWithJob;this.stop=stopSearch;',ctx)
 return {ctx,calls,rendered,revoked,controller,run:()=>ctx.search({carry:'Navia'},controller.signal,1)}
}
test('ordinary search must reject a result with a different job ID and revoke only the original running job',async()=>{
 const h=harness([res({id:'job-A',state:'queued'}),res({id:'job-B',state:'done',result:{results:['other request']}})])
 await assert.rejects(h.run(),/идентификатор|статус/)
 assert.deepEqual(h.rendered,[{id:'job-A',state:'queued'}]);assert.deepEqual(h.revoked,['job-A']);assert.equal(h.ctx.activeJobId,null)
 assert.equal(h.calls[1].url,'/api/team-optimizer/jobs/job-A')
})
test('unexpected state is rejected before progress and cannot cause endless polling',async()=>{
 const h=harness([res({id:'job-A',state:'running'}),res({id:'job-A',state:'unknown'}),res({id:'job-A',state:'done',result:{results:[]}})])
 await assert.rejects(h.run(),/идентификатор|статус/)
 assert.deepEqual(h.rendered,[{id:'job-A',state:'running'}]);assert.equal(h.calls.length,2);assert.deepEqual(h.revoked,['job-A'])
})
test('valid same-ID queued/running/done results preserve job progress and no redundant revoke',async()=>{
 const result={results:[{hero:'Navia'}]},h=harness([res({id:'job-A',state:'queued'}),res({id:'job-A',state:'running'}),res({id:'job-A',state:'done',result})])
 assert.equal(await h.run(),result);assert.equal(h.calls.length,3);assert.equal(h.ctx.activeJobId,null)
 assert.deepEqual(h.rendered.map(j=>j.state),['queued','running','done']);assert.deepEqual(h.revoked,[])
})
test('known ID on invalid initial response is revoked before any progress, missing or null ID is rejected safely',async()=>{
 for(const r of [res({id:'job-A',state:'invalid'}),res({id:'job-A',state:'queued',error:'Server error'},false)]){
  const h=harness([r]);await assert.rejects(h.run());assert.deepEqual(h.rendered,[]);assert.deepEqual(h.revoked,['job-A']);assert.equal(h.calls.length,1)
 }
 for(const r of [res(null),res({id:'',state:'queued'}),res({id:'x'.repeat(129),state:'queued'})]){
  const h=harness([r]);await assert.rejects(h.run(),/идентификатор/);assert.deepEqual(h.revoked,[]);assert.equal(h.calls.length,1)
 }
})
test('matching terminal error/cancelled or malformed result never revokes an already-finished job',async()=>{
 for(const r of [res({id:'job-A',state:'done',result:null}),res({id:'job-A',state:'error',error:'failed'}),res({id:'job-A',state:'cancelled'})]){
  const h=harness([res({id:'job-A',state:'running'}),r]);await assert.rejects(h.run());assert.deepEqual(h.revoked,[]);assert.equal(h.ctx.activeJobId,null)
 }
})
test('cancellation during polling delay does not start an obsolete GET or revoke another job',async()=>{
 let release,waiting
 const delayed=new Promise(r=>waiting=r),h=harness([res({id:'job-A',state:'queued'})],{delay:f=>{release=f;waiting()}})
 const p=h.run();await delayed
 h.controller.abort();h.ctx.generation++;release();await assert.rejects(p,e=>e.name==='AbortError')
 assert.equal(h.calls.length,1);assert.deepEqual(h.revoked,['job-A']);assert.equal(h.ctx.activeJobId,null)
})
test('an HTTP error body cannot mark the original server job terminal or revoke a foreign ID',async()=>{
 const h=harness([res({id:'job-A',state:'queued'}),res({id:'job-B',state:'done',error:'not found'},false)])
 await assert.rejects(h.run(),/not found/);assert.deepEqual(h.revoked,['job-A']);assert.deepEqual(h.rendered,[{id:'job-A',state:'queued'}])
})

test('user stop revokes the active ID once, and finally does not revoke it again',async()=>{
 let release,entered
 const waiting=new Promise(r=>entered=r),h=harness([res({id:'job-A',state:'running'})],{delay:f=>{release=f;entered()}})
 const p=h.run();await waiting;h.ctx.generation++;h.ctx.stop();release();await assert.rejects(p,e=>e.name==='AbortError')
 assert.equal(h.calls.length,1);assert.deepEqual(h.revoked,['job-A']);assert.equal(h.ctx.activeJobId,null)
})
test('late cancelled POST revokes its own returned ID without clearing a newer active job',async()=>{
 let deliver,entered
 const waiting=new Promise(r=>entered=r),h=harness([{ok:true,headers:{get:()=> 'application/json'},json:()=>new Promise(r=>{deliver=r;entered()})}])
 const p=h.run();await waiting;h.ctx.generation++;h.controller.abort();h.ctx.activeJobId='job-new'
 deliver({id:'job-old',state:'queued'});await assert.rejects(p,e=>e.name==='AbortError')
 assert.deepEqual(h.revoked,['job-old']);assert.equal(h.ctx.activeJobId,'job-new');assert.equal(h.calls.length,1)
})
