import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const body=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const a=body.indexOf('async function searchWithJob('),b=body.indexOf('const locks=',a)
assert.ok(a>=0&&b>a)
const code=body.slice(a,b)
function harness(){
 const requests=[],revoked=[]
 let resolvePost,acceptPost
 const posted=new Promise(r=>acceptPost=r)
 const ctx=vm.createContext({
  DOMException,JSON,generation:1,activeJobId:null,
  scoreFetch:(url,options)=>{
   requests.push({url,options})
   if(url.endsWith('/jobs')){
    acceptPost()
    // Request is committed server-side but JS hasn't received its response.
    // An aborted fetch loses the returned job ID.
    return new Promise((resolve,reject)=>{
     resolvePost=()=>resolve({ok:true,headers:{get:()=> 'application/json'},json:async()=>({id:'created-job',state:'queued'})})
     options.signal?.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true})
    })
   }
   throw Error('Cancelled job must never be polled')
  },
  revokeJob:id=>revoked.push(id),renderJob:()=>{throw Error('Cancelled job must never render')},setTimeout
 })
 vm.runInContext(code+'\nthis.search=searchWithJob;',ctx)
 return {ctx,posted,respond:()=>resolvePost?.(),requests,revoked}
}
test('ordinary search cancellation just after server creates a job still revokes its ID',async()=>{
 const h=harness(),controller=new AbortController()
 const running=h.ctx.search({carry:'Navia'},controller.signal,1)
 await h.posted
 controller.abort();h.ctx.generation++
 h.respond()
 await assert.rejects(running,e=>e.name==='AbortError')
 assert.deepEqual(h.revoked,['created-job'])
 assert.equal(h.requests.length,1)
 assert.equal(h.ctx.activeJobId,null)
})
test('already-cancelled/superseded ordinary request never creates a new server job',async()=>{
 for(const mode of ['abort','generation']){
  const h=harness(),controller=new AbortController()
  if(mode==='abort')controller.abort()
  else h.ctx.generation++
  const running=h.ctx.search({carry:'Navia'},controller.signal,1)
  // The old code would still reach the POST; settle it so regression fails
  // immediately rather than leaving a pending promise in the test runner.
  h.respond()
  await assert.rejects(running,e=>e.name==='AbortError')
  assert.equal(h.requests.length,0)
 }
})
