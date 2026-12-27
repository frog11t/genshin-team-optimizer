import test from 'node:test'
import assert from 'node:assert/strict'
import {logicalWorkerLimit,searchWorkerLimit,runSearchQueue} from '../../libs/gi/team-optimizer-core/search-worker-policy.mjs'
const G=1024**3
const w=(free,cpu=12,option)=>searchWorkerLimit(option,{cpu,free})
test('all 12 logical threads when free memory permits; preserve 2 GiB reserve',()=>{
 assert.equal(logicalWorkerLimit(undefined,12),12);assert.equal(w(8*G),12);assert.equal(w(12*G),12)
 assert.equal(w(7*G),10);assert.equal(w(6*G),8);assert.equal(w(4*G),4);assert.equal(w(3*G),2);assert.equal(w(2*G),1)
 assert.equal(w(8*G,6),6);assert.equal(w(8*G,1),1);assert.equal(w(NaN),1);assert.equal(w(Infinity),1)
 assert.equal(w(8*G,12,1),1);assert.equal(w(8*G,12,3),3);assert.equal(w(4*G,12,12),4)
 assert.equal(w(18*G,32),32)
})
const defer=()=>{let resolve;return {promise:new Promise(r=>resolve=r),resolve}}
const turn=()=>new Promise(resolve=>setImmediate(resolve))
test('adaptive downgrade: primary finishes first and waits for surplus before any new claim',async()=>{
 let cap=3;const gates=[defer(),defer(),defer()],started=[]
 const p=runSearchQueue([0,1,2,3,4,5],3,async n=>{started.push(n);if(n<3)await gates[n].promise;return n*2},{currentLimit:()=>cap})
 assert.deepEqual(started,[0,1,2]);cap=1
 gates[0].resolve();await turn();assert.deepEqual(started,[0,1,2])
 gates[1].resolve();await turn();assert.deepEqual(started,[0,1,2])
 gates[2].resolve();assert.deepEqual(await p,[0,2,4,6,8,10]);assert.deepEqual(started,[0,1,2,3,4,5])
})
test('failure drains all in-flight tasks and prevents new work',async()=>{
 const gates=[defer(),defer(),defer()],started=[];let done=false
 const p=runSearchQueue([0,1,2,3,4],3,async n=>{started.push(n);await gates[n].promise;if(n===1)throw Error('pressure');return n}).then(()=>{done=true;throw Error('expected failure')},e=>{done=true;return e})
 gates[1].resolve();await turn();assert.equal(done,false);assert.deepEqual(started,[0,1,2])
 gates[0].resolve();gates[2].resolve();assert.match((await p).message,/pressure/);assert.deepEqual(started,[0,1,2])
})
test('every task executes once with 12 active workers and results stay indexed',async()=>{
 const started=[],finished=[]
 const output=await runSearchQueue(Array.from({length:36},(_,i)=>i),12,async n=>{started.push(n);await new Promise(r=>setTimeout(r,12-n%12));finished.push(n);return n})
 assert.deepEqual(output,Array.from({length:36},(_,i)=>i));assert.equal(new Set(started).size,36);assert.notDeepEqual(finished,started)
})

test('transient memory pressure restores all lanes during the same stage',async()=>{
  let cap=3,active=0,maxAfterRecovery=0,recovered=false;
  const gates=Array.from({length:9},defer),started=[];
  const p=runSearchQueue(gates.map((_,i)=>i),3,async n=>{
    started.push(n);active++;
    if(recovered)maxAfterRecovery=Math.max(maxAfterRecovery,active)
    await gates[n].promise;active--;return n
  },{currentLimit:()=>cap});
  assert.deepEqual(started,[0,1,2]);cap=1
  gates[0].resolve();await turn();gates[1].resolve();await turn();
  assert.deepEqual(started,[0,1,2]);gates[2].resolve();await turn()
  assert.deepEqual(started,[0,1,2,3]);assert.equal(active,1)
  cap=3;recovered=true;gates[3].resolve();await turn()
  assert.deepEqual(started,[0,1,2,3,4,5,6]);assert.equal(active,3)
  for(const gate of gates)gate.resolve()
  assert.deepEqual(await p,[0,1,2,3,4,5,6,7,8]);assert.equal(maxAfterRecovery,3)
})

test('stage starts at live memory cap and can grow without reducing logical max',async()=>{
 let cap=1,active=0;const gates=Array.from({length:6},defer),started=[]
 const p=runSearchQueue(gates.map((_,i)=>i),3,async n=>{started.push(n);active++;await gates[n].promise;active--;return n},{currentLimit:()=>cap})
 assert.deepEqual(started,[0]);cap=3;gates[0].resolve();await turn()
 assert.deepEqual(started,[0,1,2,3]);assert.equal(active,3)
 gates.forEach(x=>x.resolve())
 assert.deepEqual(await p,[0,1,2,3,4,5])
})
