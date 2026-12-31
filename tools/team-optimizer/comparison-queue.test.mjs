import test from 'node:test'
import assert from 'node:assert/strict'
import { createComparisonQueue, runComparisonJob } from '../../team-optimizer/comparison-queue.js'

const plans = () => [
  { profileId:'A', name:'Account A', request:{carry:'HuTao', inventory:{weapons:[{key:'A'}]}} },
  { profileId:'B', name:'Account B', request:{carry:'Skirk', inventory:{weapons:[{key:'B'}]}} },
]
const deferred = () => {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve=yes; reject=no })
  return { promise,resolve,reject }
}
const tick = () => new Promise(resolve=>setImmediate(resolve))
const answer = (body, {ok=true,status=200,type='application/json'}={}) => ({
  ok,status,headers:{get: key => key.toLowerCase()==='content-type'?type:null},
  json:async()=>body,
})
const planFor = id => plans().find(p=>p.profileId===id)

test('exactly two distinct profiles and plain request objects required', () => {
  const opts={run:async()=>({dps:1})}
  assert.throws(()=>createComparisonQueue([],opts),/two/)
  assert.throws(()=>createComparisonQueue([planFor('A'),planFor('A')],opts),/different/)
  assert.throws(()=>createComparisonQueue([{profileId:'A',request:null},planFor('B')],opts),/snapshot/)
  assert.throws(()=>createComparisonQueue(plans()),/runner/)
})

test('snapshot is isolated and frozen, start is idempotent, jobs never overlap', async () => {
  const p=plans(), a=deferred(), b=deferred(), events=[], calls=[]
  let active=0,maxActive=0
  const q=createComparisonQueue(p,{
    onProgress:e=>events.push(e),
    run:async(plan,{signal,index})=>{
      calls.push({id:plan.profileId, weapon:plan.request.inventory.weapons[0].key,index,signal})
      assert.ok(Object.isFrozen(plan.request.inventory.weapons[0]))
      assert.ok(Object.isFrozen(plan.request))
      active++;maxActive=Math.max(maxActive,active)
      try{return await (index ? b.promise : a.promise)}finally{active--}
    },
  })
  p[0].name='not applied';p[0].request.inventory.weapons[0].key='B'
  const started=q.start()
  assert.strictEqual(q.start(),started)
  assert.equal(q.status,'running')
  await tick()
  assert.deepEqual(calls.map(({id,weapon})=>({id,weapon})),[{id:'A',weapon:'A'}])
  const first={stats:{dps:20}}
  a.resolve(first)
  await tick()
  assert.deepEqual(calls.map(({id,weapon})=>({id,weapon})),[{id:'A',weapon:'A'},{id:'B',weapon:'B'}])
  first.stats.dps=999
  b.resolve({stats:{dps:30}})
  const out=await started
  assert.equal(out.status,'completed')
  assert.equal(maxActive,1)
  assert.deepEqual(out.results.map(({plan,result})=>[plan.profileId,plan.name,result.stats.dps]),[
    ['A','Account A',20],['B','Account B',30],
  ])
  assert.ok(Object.isFrozen(out.results))
  assert.ok(Object.isFrozen(out.results[0].result.stats))
  assert.deepEqual(events.map(({status,index,results})=>[status,index,results.length]),[
    ['running',0,0],['running',1,1],['completed',1,2]
  ])
  assert.equal(q.cancel(),false)
})

test('cancel in A waits for cooperative transport, discards late A result, prevents B', async () => {
  const a=deferred(), calls=[], events=[]
  let observedSignal
  const q=createComparisonQueue(plans(),{
    run:(plan,{signal})=>{calls.push(plan.profileId);observedSignal=signal;return a.promise},
    onProgress:e=>events.push(e.status),
  })
  const done=q.start()
  await tick()
  assert.equal(q.cancel(),true)
  assert.equal(q.cancel(),false)
  assert.equal(observedSignal.aborted,true)
  assert.equal(q.status,'cancelling')
  a.resolve({dps:33})
  assert.deepEqual(await done,{status:'cancelled',results:[]})
  assert.deepEqual(calls,['A'])
  assert.deepEqual(events,['running','cancelling','cancelled'])
})

test('cancel before start or synchronously from progress does not run any work', async () => {
  let calls=0
  const idle=createComparisonQueue(plans(),{run:async()=>{calls++;return {dps:1}}})
  assert.equal(idle.cancel(),true)
  assert.equal((await idle.start()).status,'cancelled')
  let q
  q=createComparisonQueue(plans(),{
    run:async()=>{calls++;return {dps:1}},
    onProgress:e=>{if(e.status==='running')q.cancel()},
  })
  assert.equal((await q.start()).status,'cancelled')
  assert.equal(calls,0)
})

test('cancel when B becomes ready retains A without ever invoking B', async () => {
  const calls=[]
  let q
  q=createComparisonQueue(plans(),{
    run:async(plan)=>{calls.push(plan.profileId);return {dps:1}},
    onProgress:e=>{if(e.status==='running'&&e.index===1)q.cancel()},
  })
  const out=await q.start()
  assert.equal(out.status,'cancelled')
  assert.deepEqual(calls,['A'])
  assert.deepEqual(out.results.map(e=>e.plan.profileId),['A'])
})

test('A error prevents B; B failure retains measured A but not fake B', async () => {
  for(const failIndex of [0,1]){
    const calls=[], fault=Error('native failed')
    const q=createComparisonQueue(plans(),{
      run:async(plan,{index})=>{calls.push(plan.profileId);if(index===failIndex)throw fault;return {dps:5}},
    })
    const out=await q.start()
    assert.equal(out.status,'failed')
    assert.strictEqual(out.error,fault)
    assert.deepEqual(calls,failIndex?['A','B']:['A'])
    assert.equal(out.results.length,failIndex)
  }
})

test('empty and aborted callbacks cannot produce comparison success', async () => {
  for(const run of [async()=>null,async()=>{throw new DOMException('cancelled','AbortError')}]){
    const q=createComparisonQueue(plans(),{run})
    assert.notEqual((await q.start()).status,'completed')
  }
})

test('transport posts exact frozen body, polls job and returns actual done result', async () => {
  const calls=[], observed=[], c=new AbortController()
  const scoreFetch=async(url,opts)=>{
    calls.push([url,opts])
    return calls.length===1?answer({id:'job-A',state:'queued'},{status:202}):
      calls.length===2?answer({id:'job-A',state:'running',done:1,total:2}):
      answer({id:'job-A',state:'done',result:{results:[{dps:42}]}})
  }
  const plan=planFor('A')
  const out=await runComparisonJob(plan,{signal:c.signal,scoreFetch,pollInterval:0,onProgress:(j,i,p)=>observed.push([j.state,i,p.profileId])})
  assert.deepEqual(out,{results:[{dps:42}]})
  assert.equal(calls[0][0],'/api/team-optimizer/jobs')
  assert.equal(calls[0][1].method,'POST')
  assert.deepEqual(JSON.parse(calls[0][1].body),plan.request)
  assert.equal(calls[0][1].signal,undefined)
  assert.deepEqual(calls.slice(1).map(([url,opts])=>[url,opts.method,opts.signal]),[
    ['/api/team-optimizer/jobs/job-A','GET',c.signal],['/api/team-optimizer/jobs/job-A','GET',c.signal]
  ])
  assert.deepEqual(observed,[['queued',0,'A'],['running',0,'A'],['done',0,'A']])
})

test('abort during POST waits for known ID, revokes without an aborted signal; no poll', async () => {
  const post=deferred(), c=new AbortController(), calls=[]
  const scoreFetch=(url,opts)=>{
    calls.push([url,opts])
    if(opts.method==='POST')return post.promise
    return Promise.resolve(answer({id:'job-A',state:'cancelled'}))
  }
  const promise=runComparisonJob(planFor('A'),{signal:c.signal,scoreFetch,pollInterval:0})
  c.abort()
  assert.equal(calls.length,1)
  post.resolve(answer({id:'job-A',state:'queued'}))
  await assert.rejects(promise,{name:'AbortError'})
  assert.deepEqual(calls.map(([url,opts])=>[url,opts.method,opts.signal]),[
    ['/api/team-optimizer/jobs','POST',undefined],['/api/team-optimizer/jobs/job-A','DELETE',undefined],
  ])
})

test('abort during GET aborts polling and deletes known job before queue settles', async () => {
  const gotPoll=deferred(), c=new AbortController(), calls=[]
  const scoreFetch=(url,opts)=>{
    calls.push([url,opts.method])
    if(opts.method==='POST')return Promise.resolve(answer({id:'job-A',state:'running'}))
    if(opts.method==='DELETE')return Promise.resolve(answer({id:'job-A',state:'cancelled'}))
    gotPoll.resolve()
    return new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(new DOMException('abort','AbortError')),{once:true}))
  }
  const promise=runComparisonJob(planFor('A'),{signal:c.signal,scoreFetch,pollInterval:0})
  await gotPoll.promise
  c.abort()
  await assert.rejects(promise,{name:'AbortError'})
  assert.deepEqual(calls.map(c=>c[1]),['POST','GET','DELETE'])
})

test('invalid poll ID or malformed response aborts known job and rejects', async () => {
  for(const response of [answer({id:'job-B',state:'done',result:{dps:999}}),answer({}, {type:'text/html'})]){
    const c=new AbortController(), calls=[]
    const scoreFetch=async(url,opts)=>{
      calls.push([url,opts.method])
      if(opts.method==='POST')return answer({id:'job-A',state:'queued'})
      if(opts.method==='GET')return response
      return answer({id:'job-A',state:'cancelled'})
    }
    await assert.rejects(runComparisonJob(planFor('A'),{signal:c.signal,scoreFetch,pollInterval:0}))
    assert.deepEqual(calls.at(-1),['/api/team-optimizer/jobs/job-A','DELETE'])
  }
})

test('failed HTTP and server error never return result or launch a fallback search', async () => {
  for(const response of [
    answer({error:'limit'},{ok:false,status:429}),
    answer({id:'job-A',state:'error',error:'native error'}),
    answer({id:'job-A',state:'done'}),
  ]){
    const c=new AbortController(), calls=[]
    const scoreFetch=async(url,opts)=>{calls.push([url,opts.method]);return response}
    await assert.rejects(runComparisonJob(planFor('A'),{signal:c.signal,scoreFetch,pollInterval:0}))
    assert.equal(calls.length,1)
  }
})


test('integrated queue invokes A and B HTTP jobs serially, retains their exact bodies and measured results', async () => {
  const calls=[], requests=[]
  let active=null
  const scoreFetch=async(url,opts)=>{
    if(opts.method==='POST'){
      assert.equal(active,null,'POST B cannot overlap A')
      const request=JSON.parse(opts.body)
      requests.push(request)
      const profileId=request.inventory.weapons[0].key
      active=profileId
      calls.push('POST '+profileId)
      return answer({id:'job-'+profileId,state:'queued'})
    }
    assert.equal(url,'/api/team-optimizer/jobs/job-'+active)
    assert.equal(opts.method,'GET')
    const profileId=active
    calls.push('GET '+profileId)
    active=null
    return answer({id:'job-'+profileId,state:'done',result:{dps:profileId==='A'?10:20}})
  }
  const p=plans()
  const q=createComparisonQueue(p,{
    run:(plan,{signal,index})=>runComparisonJob(plan,{signal,index,scoreFetch,pollInterval:0}),
  })
  const result=await q.start()
  assert.equal(result.status,'completed')
  assert.deepEqual(calls,['POST A','GET A','POST B','GET B'])
  assert.deepEqual(requests,p.map(x=>x.request))
  assert.deepEqual(result.results.map(x=>[x.plan.profileId,x.result.dps]),[['A',10],['B',20]])
})

test('transport cancellation finishes DELETE before releasing A and never launches B', async () => {
  const calls=[], deleteStarted=deferred(), postStarted=deferred(), post=deferred(), del=deferred()
  const scoreFetch=(url,opts)=>{
    calls.push(opts.method)
    if(opts.method==='POST'){postStarted.resolve();return post.promise}
    if(opts.method==='DELETE'){deleteStarted.resolve();return del.promise}
    throw Error('Unexpected GET')
  }
  const q=createComparisonQueue(plans(),{run:(plan,{signal,index})=>
    runComparisonJob(plan,{signal,index,scoreFetch,pollInterval:0})
  })
  const done=q.start()
  await postStarted.promise
  q.cancel()
  post.resolve(answer({id:'job-A',state:'queued'}))
  await deleteStarted.promise
  assert.equal(q.status,'cancelling')
  assert.deepEqual(calls,['POST','DELETE'])
  del.resolve(answer({id:'job-A',state:'cancelled'}))
  assert.equal((await done).status,'cancelled')
  assert.equal(q.status,'cancelled')
  assert.deepEqual(calls,['POST','DELETE'])
})

test('single outstanding job requires explicit resume mode and retains all transport guards',async()=>{
 const lone=[planFor('B')],opts={run:async plan=>({carry:plan.request.carry})}
 assert.throws(()=>createComparisonQueue(lone,opts),/two/)
 const queue=createComparisonQueue(lone,{...opts,allowSingle:true})
 const result=await queue.start()
 assert.equal(result.status,'completed')
 assert.deepEqual(result.results.map(x=>[x.plan.profileId,x.result.carry]),[['B','Skirk']])
 assert.throws(()=>createComparisonQueue([],{...opts,allowSingle:true}),/two/)
 assert.throws(()=>createComparisonQueue([planFor('A'),planFor('A')],{...opts,allowSingle:true}),/different/)
})
