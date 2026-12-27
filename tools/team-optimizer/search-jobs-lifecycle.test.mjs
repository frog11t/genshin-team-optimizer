import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as tick} from 'node:timers/promises'
import {createSearchJobs} from '../../libs/gi/team-optimizer-core/search-jobs.mjs'
test('finished job duration is frozen, and cancelled job releases active capacity',async()=>{
 let now=1000,active=0,nextId=0,resolveRun
 const jobs=createSearchJobs({activeLimit:1,canStart:()=>active===0,onStart:()=>active++,onFinish:()=>active--,
  id:()=>String(++nextId),clock:()=>now,run:(_,life)=>new Promise((res,rej)=>{
   resolveRun=res
   life.signal.addEventListener('abort',()=>rej(life.signal.reason),{once:true})
  })})
 const first=jobs.start({});await tick();assert.equal(active,1)
 assert.equal(jobs.start({}).status,429)
 now=4750;resolveRun({proof:true});await tick()
 const done=jobs.read(first.id);assert.equal(done.state,'done');assert.equal(done.elapsed,3);assert.equal(active,0)
 now=9000;assert.equal(jobs.read(first.id).elapsed,3)
 const second=jobs.start({});await tick();now=11500;jobs.cancel(second.id);await tick()
 assert.equal(jobs.read(second.id).state,'cancelled');assert.equal(jobs.read(second.id).elapsed,2);assert.equal(active,0)
 now=25000;assert.equal(jobs.read(second.id).elapsed,2)
})
