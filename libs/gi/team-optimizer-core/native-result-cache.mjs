// Process-local, bounded reuse of successful deterministic native measurements.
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
  const entries=new Map()
  let bytes=0,hits=0,misses=0,evictions=0
  const remove=k=>{const x=entries.get(k);if(x){bytes-=x.length;entries.delete(k);++evictions}}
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
      return result
    },
    set(k,r){
      if(!k||r?.supported!==true||lowMemory())return
      let x
      try{x=serialize(r)}catch{return}
      if(x.length>Math.min(maxBytes,maxEntryBytes)||maxEntries<1||lowMemory())return
      remove(k)
      while(entries.size>=maxEntries||bytes+x.length>maxBytes)remove(entries.keys().next().value)
      entries.set(k,x);bytes+=x.length
    },
    stats(){return {bytes,entries:entries.size,hits,misses,evictions}}
  }
}
