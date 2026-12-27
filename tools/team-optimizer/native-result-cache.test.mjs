import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createNativeResultCache,nativeMeasurementKey} from '../../libs/gi/team-optimizer-core/native-result-cache.mjs'
test('cache is bounded, process-local, successful-only and returns independent copies',()=>{
 const cache=createNativeResultCache({maxBytes:2000,maxEntries:2,available:()=>9*1024**3})
 cache.set('failed',{supported:false})
 assert.equal(cache.get('failed'),undefined)
 const row={supported:true,x:{data:[1,2]},undefinedValue:undefined}
 cache.set('a',row);cache.set('b',row)
 const hit=cache.get('a')
 assert.deepEqual(hit,row);hit.x.data[0]=99
 assert.equal(cache.get('a').x.data[0],1)
 cache.set('c',row)
 assert.equal(cache.get('b'),undefined)
 assert.equal(cache.stats().entries,2)
 assert.ok(cache.stats().bytes<=2000)
 cache.set('large',{supported:true,data:'a'.repeat(3000)})
 assert.equal(cache.get('large'),undefined)
 assert.equal(cache.stats().entries,2)
})
test('memory pressure purges and disables cache without crossing reserve',()=>{
 let available=4*1024**3
 const cache=createNativeResultCache({maxBytes:1024,available:()=>available})
 cache.set('a',{supported:true})
 available=2*1024**3
 assert.equal(cache.get('a'),undefined)
 cache.set('b',{supported:true})
 assert.equal(cache.stats().entries,0)
 available=4*1024**3
 cache.set('c',{supported:true})
 assert.deepEqual(cache.get('c'),{supported:true})
})
test('key separates exact configuration, native executable revisions, seed/proof and target',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gto-cache-test-'))
 try{
 const f=join(dir,'engine')
 await writeFile(f,'engine1')
 const cfg={config:'abc',iterations:96,profileId:'id',targetLevel:100,requiredBursts:{A:1}}
 const flags={seed:254123,audit:true,requireNativeRoundProof:true,timeout:3200}
 const a=await nativeMeasurementKey(f,cfg,flags)
 assert.equal(a,await nativeMeasurementKey(f,structuredClone(cfg),structuredClone(flags)))
 for(const changed of [{config:'abd'},{iterations:24},{profileId:'new'},{targetLevel:99},{requiredBursts:{A:0}}]){
  assert.notEqual(a,await nativeMeasurementKey(f,{...cfg,...changed},flags))
 }
 for(const changed of [{seed:1},{audit:false},{requireNativeRoundProof:false},{timeout:3000}])assert.notEqual(a,await nativeMeasurementKey(f,cfg,{...flags,...changed}))
 await writeFile(f,'engine2')
 assert.notEqual(a,await nativeMeasurementKey(f,cfg,flags))
 }finally{await rm(dir,{recursive:true,force:true})}
})
