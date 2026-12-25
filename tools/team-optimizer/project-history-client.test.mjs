import test from 'node:test'
import assert from 'node:assert/strict'
import {createProjectHistoryClient} from '../../team-optimizer/project-history.js'

const rev='a'.repeat(64),scope='b'.repeat(64),other='c'.repeat(64)
const row=(n=1)=>['build|code:'+rev,{carry:'Nefer',mode:'search',objective:'peak',rounds:2,locked:[],excluded:[]},{results:[{dps:n}]},null]
const response=(scope,rows,{status=200,revision=rev}={})=>new Response(JSON.stringify({scope,rows}),{status,headers:{'content-type':'application/json','X-Optimizer-History-Revision':revision}})
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}
function client(request,more={}){return createProjectHistoryClient({request,revision:()=>rev,enabled:()=>true,...more})}

test('write sends only supplied rows and exact scope/revision; migration header is separate',async()=>{
 const calls=[],c=client(async(url,o)=>{
  calls.push([url,o.method,o.headers,JSON.parse(o.body)])
  return response(scope,JSON.parse(o.body).rows)
 })
 assert.equal(await c.write(scope,[row(1)]),true)
 assert.equal(await c.migrate(scope,[row(2)]),true)
 assert.equal(calls[0][0],'/api/team-optimizer/history/'+scope)
 assert.equal(calls[0][2]['X-Optimizer-History-Revision'],rev)
 assert.equal(calls[0][2]['X-Optimizer-History-Mode'],undefined)
 assert.equal(calls[1][2]['X-Optimizer-History-Mode'],'migrate')
 assert.deepEqual(calls.map(c=>c[3]),[{scope,rows:[row(1)]},{scope,rows:[row(2)]}])
})

test('serialized same-scope writes and reads wait for acknowledgement; another scope proceeds independently',async()=>{
 const first=defer(), started=defer(), calls=[]
 const c=client(async(url,o)=>{
  const s=url.slice(-64)
  calls.push([s,o.method,o.body?JSON.parse(o.body).rows[0][2].results[0].dps:null])
  if(s===scope&&o.method==='PUT'&&calls.length===1){started.resolve();await first.promise}
  return response(s,o.body?JSON.parse(o.body).rows:[row(9)])
 })
 const a=c.write(scope,[row(1)])
 await started.promise
 const b=c.write(scope,[row(2)]),load=c.read(scope),flush=c.flush(scope)
 assert.deepEqual(calls,[[scope,'PUT',1]])
 assert.deepEqual(await c.read(other),[row(9)])
 assert.deepEqual(calls,[[scope,'PUT',1],[other,'GET',null]])
 first.resolve()
 assert.equal(await a,true);assert.equal(await b,true);assert.deepEqual(await load,[row(9)]);assert.deepEqual(await flush,[row(9)])
 assert.deepEqual(calls,[[scope,'PUT',1],[other,'GET',null],[scope,'PUT',2],[scope,'GET',null]])
})

test('invalid scope/disabled capability sends nothing; mismatched response scope and revision fail closed',async()=>{
 let calls=0;const errors=[]
 const c=client(async(url,o)=>{
  calls++
  return calls===1?response(other,[]):response(scope,[],{status:409,revision:'d'.repeat(64)})
 },{onError:(...a)=>errors.push(a)})
 assert.equal(await c.read('../bad'),null)
 assert.equal(await c.read(scope),null)
 assert.equal(await c.write(scope,[row(1)]),false)
 assert.equal(calls,2)
 assert.deepEqual(errors,[[scope,'GET'],[scope,'PUT','revision']])
 const disabled=client(async()=>{throw Error('must not be called')},{enabled:()=>false})
 assert.equal(await disabled.read(scope),null)
 assert.equal(await disabled.write(scope,[row(1)]),false)
})

test('write rejects raw inventory, oversized snapshots and malformed/failed responses',async()=>{
 const errors=[];let calls=0
 const c=client(async()=>{calls++;return response(scope,[],{status:507})},{onError:(...a)=>errors.push(a)})
 const r=row();r[1].inventory={characters:[]}
 assert.equal(await c.write(scope,[r]),false)
 const huge=row();huge[2].oversize='x'.repeat(8*1024*1024)
 assert.equal(await c.write(scope,[huge]),false)
 assert.equal(calls,0)
 assert.equal(await c.write(scope,[row()]),false)
 assert.equal(calls,1)
 assert.equal(errors.length,3)
})

test('read failure preserves null distinction from a valid empty disk history',async()=>{
 let count=0;const c=client(async()=>{if(++count===1)throw Error('offline');return response(scope,[])})
 assert.equal(await c.read(scope),null)
 assert.deepEqual(await c.read(scope),[])
})
