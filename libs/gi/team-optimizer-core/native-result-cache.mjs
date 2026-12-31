// Process-local, bounded reuse of seeded native measurements and proven rejections.
// No disk persistence, inventory IDs, or reuse across changed input/engine identity.
import {createHash} from 'node:crypto'
import {serialize,deserialize} from 'node:v8'
import {freemem} from 'node:os'
import {stat} from 'node:fs/promises'
import {resolve} from 'node:path'
const MiB=1024**2
export async function nativeMeasurementKey(executable,cfg,flags){
  try{
    const path=resolve(executable), s=await stat(path,{bigint:true})
    const stamp=[path,s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].map(String)
    return createHash('sha256').update(serialize([stamp,cfg,flags])).digest('hex')
  }catch{return null}
}
export function createNativeResultCache({maxBytes=32*MiB,maxEntries=1024,maxEntryBytes=1*MiB,available=()=>Math.min(freemem(),process.availableMemory?.()??Infinity)}={}){
  const entries=new Map(),failures=new Set()
  const maxFailures=Math.min(128,Math.floor(maxEntries/4))
  let bytes=0,hits=0,misses=0,evictions=0,failureHits=0
  const remove=k=>{const x=entries.get(k);if(x){bytes-=x.length;entries.delete(k);failures.delete(k);++evictions}}
  function lowMemory(){
    // Leave the full user reserve plus our cache allocation margin. Never
    // retain cache merely because a native lane is not presently active.
    if(available()<2*1024**3+Math.max(128*MiB,4*maxBytes)){for(const k of entries.keys())remove(k);return true}
    return false
  }
  return {
    get(k){
      if(!k||lowMemory()){misses++;return undefined}
      const x=entries.get(k)
      if(!x){misses++;return undefined}
      let result
      try{result=deserialize(x)}catch{remove(k);misses++;return undefined}
      if(lowMemory()){misses++;return undefined}
      entries.delete(k);entries.set(k,x);hits++
      if(failures.delete(k)){failures.add(k);failureHits++}
      return result
    },
    set(k,r){
      if(!k||r?.supported!==true||lowMemory())return
      let x
      try{x=serialize(r)}catch{return}
      if(x.length>Math.min(maxBytes,maxEntryBytes)||maxEntries<1||lowMemory())return
      remove(k)
      while(entries.size>=maxEntries||bytes+x.length>maxBytes)remove(failures.size?failures.values().next().value:entries.keys().next().value)
      entries.set(k,x);bytes+=x.length
    },
    // A scored native measurement is more valuable than a failed candidate;
    // verified negative entries may evict each other, never a positive one.
    setVerifiedFailure(k,r){
      if(!k||!maxFailures||r?.supported!==false||r.resourceBlocked||r.conditional||Object.hasOwn(r,'dps')||Object.hasOwn(r,'roundProof')||lowMemory())return
      const required=r.reasonCode==='required-burst-missing'&&typeof r.requiredBurstActor==='string'&&
        ['ensemble-minimum-count','hidden-energy-wait','control-cadence-marker'].includes(r.requiredBurstEvidence)
      if(!required&&r.reasonCode!=='optimizer-frame-cap'||entries.has(k)&&!failures.has(k))return
      let x
      try{x=serialize(r)}catch{return}
      if(x.length>Math.min(maxBytes,maxEntryBytes,4096)||lowMemory())return
      remove(k)
      while(failures.size&&(failures.size>=maxFailures||entries.size>=maxEntries||bytes+x.length>maxBytes))remove(failures.values().next().value)
      if(entries.size>=maxEntries||bytes+x.length>maxBytes)return
      entries.set(k,x);failures.add(k);bytes+=x.length
    },
    stats(){return {bytes,entries:entries.size,hits,misses,evictions,failureHits,failureEntries:failures.size}}
  }
}
