// Parallel independent native configurations, not fewer trials or teams.
// One shared search job, with an estimated half-GiB allowance per native
// process above the user's 2-GiB system reserve. Windows retains the
// independent memory-pressure monitor on every active native process.
import {availableParallelism,freemem} from 'node:os'
export const SYSTEM_RESERVE_BYTES=2*1024**3
export const NATIVE_LANE_BUDGET_BYTES=512*1024**2
export function logicalWorkerLimit(option,cpu=availableParallelism()){
 const logical=Number.isFinite(cpu)?Math.max(1,Math.floor(cpu)):1
 return Number.isFinite(option)?Math.max(1,Math.min(logical,Math.trunc(option))):logical
}
export function searchWorkerLimit(option,{cpu=availableParallelism(),free=Math.min(freemem(),process.availableMemory?.()??Infinity)}={}){
 const logical=logicalWorkerLimit(option,cpu)
 const byMemory=Number.isFinite(free)?Math.max(1,Math.floor((free-SYSTEM_RESERVE_BYTES)/NATIVE_LANE_BUDGET_BYTES)):1
 return Math.min(logical,byMemory)
}
// Preserve input order and never drop an evaluation. Surplus lanes wait
// under pressure; no new claims until old in-flight calls have drained.
// A later recovery of memory can re-enable any waiting lane.
// A rejected native call stops new claims and all started lanes settle before
// the server releases its active job slot.
export async function runSearchQueue(list,pool,fn,{currentLimit=()=>pool}={}){
 let cursor=0,active=0,failed=false,firstError
 const values=Array(list.length),waiters=new Set()
 const notify=()=>{for(const wake of waiters)wake();waiters.clear()}
 const changed=()=>new Promise(resolve=>waiters.add(resolve))
 const fail=error=>{if(!failed){failed=true;firstError=error};notify()}
 await Promise.all(Array.from({length:Math.min(list.length,pool)},async ()=>{
  while(!failed&&cursor<list.length){
   let cap
   try {cap=Math.max(1,Math.min(pool,Math.trunc(currentLimit())||1))}
   catch(error){fail(error);return}
   if(active>=cap){await changed();continue}
   const i=cursor++;active++
   try{values[i]=await fn(list[i],i)}
   catch(error){fail(error);return}
   finally{active--;notify()}
  }
 }))
 if(failed)throw firstError
 return values
}
