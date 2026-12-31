import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const start=src.indexOf(' runButton.onclick=async()=>{',src.indexOf('function rotationEditor(')),end=src.indexOf(' return wrapper',start)
assert.ok(start>=0&&end>start)
const replayCode=src.slice(start,end)
const allReady={teamCapabilitiesSettled:true,caps:{mainDpsRequired:true},inventory:{},sharedInventoryFresh:true,isLocal:true,running:null,localInventoryBusy:false,comparisonRunning:false,teamHistoryLoading:false,teamPendingKey:null}
function harness({running=null,liveReplays=new Set()}={}){
 const calls=[],pending=[],button={disabled:false},out={textContent:'',replaceChildren(){}},nodes={start:{},carry:{value:'Navia'},'manual-rotation':{value:'x'},'dps-goal':{value:'average'}}
 const ctx=vm.createContext({...allReady,running,liveReplays,AbortController,activeReplay:null,resultReplays:new Set(),scoreServiceChanged:false,wrapper:{isConnected:true},runButton:button,out,area:{value:'navia attack;'},
  members:['Navia','Furina','Bennett','Xilonen'],gear:{},meta:{},rounds:{value:2},make:()=>({body:'navia attack;'}),
  // This harness checks only concurrent request exclusion, not receipt validity.
  verifiedReplayReceipt:()=>({reference:null,strict:true}),
  goodForRequest:()=>({}),$:k=>nodes[k],el:()=>({append(){}}),replayCard:()=>({}),
  renderComparisonQueueControls(){},refreshTeamRecent(){},carryMode:()=> 'automatic',manualActive:()=>false,
  sourceSearchState:()=>true,fixedActive:()=>false,locks:[],refreshSearchState(){},
  scoreFetch:(url,opts)=>{calls.push({url,opts});return new Promise(resolve=>pending.push(()=>resolve({ok:true,headers:{get:()=> 'application/json'},json:async()=>({custom:{supported:true}})})))}
 })
 vm.runInContext(replayCode+'\nthis.replay=runButton.onclick;',ctx)
 return {ctx,calls,pending,button,out,nodes,finishAll:()=>{for(const f of pending.splice(0))f()}}
}
test('replay button cannot send another optimizer request while ordinary search is running',async()=>{
 const h=harness({running:new AbortController()}),run=h.ctx.replay()
 await Promise.resolve();h.finishAll();await run
 assert.equal(h.calls.length,0)
})
test('two result cards cannot execute replay concurrently; after completion a later replay can run',async()=>{
 const h=harness(),first=h.ctx.replay();await Promise.resolve()
 const second=h.ctx.replay();await Promise.resolve();h.finishAll()
 await Promise.all([first,second]);assert.equal(h.calls.length,1)
 assert.equal(h.ctx.liveReplays.size,0)
 const later=h.ctx.replay();await Promise.resolve();h.finishAll();await later
 assert.equal(h.calls.length,2)
})
test('ordinary search submit guard refuses a live replay, and start button reflects that busy state',()=>{
 const h=harness({liveReplays:new Set([new AbortController()])})
 const a=src.indexOf("$('query').addEventListener('submit',async e=>{"),b=src.indexOf(' const fixed=locks.map',a)
 const node={addEventListener:(_,fn)=>h.ctx.submit=fn}
 // Exercise the actual early guard with an observability sentinel immediately
 // after it; no real native request is necessary to detect the duplicate path.
 h.ctx.$=k=>k==='query'?node:h.nodes[k]
 vm.runInContext(src.slice(a,b)+'\nthis.wouldStart=true\n})',h.ctx)
 h.ctx.submit({preventDefault(){}})
 assert.equal(h.ctx.wouldStart,undefined)
 const r=src.indexOf('function refreshSearchState(){'),rEnd=src.indexOf("$('manual-rotation').addEventListener",r)
 vm.runInContext(src.slice(r,rEnd)+'\nrefreshSearchState()',h.ctx)
 assert.equal(h.nodes.start.disabled,true)
}) 
