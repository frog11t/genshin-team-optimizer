import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {webcrypto} from 'node:crypto'
import vm from 'node:vm'
import {createInventoryStore, inventoryName, uniqueInventoryName, MAX_INVENTORIES} from '../../team-optimizer/inventory-profiles.js'

const profile=(id,name=id,created=0)=>({id,name,created})
const good=(key,n)=>({format:'GOOD',version:1,source:'test',characters:[{key,level:n}],weapons:[{key:'DullBlade',level:n}],artifacts:[]})

test('names are safe, distinct for identical filenames, and preserve profile ID',()=>{
 assert.equal(inventoryName('Альт.good'),'Альт')
 assert.equal(inventoryName('account.JSON'),'account')
 assert.equal(uniqueInventoryName('account.good',[profile('a','account')]),'account (2)')
 assert.equal(uniqueInventoryName('account',[profile('a','account')],'a'),'account')
 assert.ok(uniqueInventoryName('x'.repeat(100),[]).length<=80)
})
test('local fallback supports independent snapshots, rename, switch, remove',async()=>{
 const store=await createInventoryStore({factory:null})
 assert.equal(store.persistent,false)
 const a=good('Nefer',50), b=good('Nefer',70)
 await store.add(profile('a','same',1),a)
 await store.add(profile('b','same (2)',2),b)
 a.characters[0].level=99
 assert.deepEqual((await store.list()).profiles.map(p=>p.id),['a','b'])
 assert.equal((await store.list()).active,'b')
 const copy=await store.read('a')
 assert.equal(copy.characters[0].level,50)
 copy.characters[0].level=1
 assert.equal((await store.read('a')).characters[0].level,50)
 await store.select('a')
 await store.rename('a','renamed')
 assert.equal((await store.list()).active,'a')
 assert.equal((await store.list()).profiles[0].name,'renamed')
 await store.remove('a','b')
 assert.equal(await store.read('a'),null)
 assert.equal((await store.list()).active,'b')
 await store.remove('b')
 assert.deepEqual(await store.list(),{profiles:[],active:null})
})
test('fallback caps entries; rejected add preserves prior active profile',async()=>{
 const store=await createInventoryStore({factory:null})
 for(let i=0;i<MAX_INVENTORIES;i++)await store.add(profile(String(i)),good('Nefer',i))
 await assert.rejects(store.add(profile('extra'),good('Nefer',99)),/Лимит/)
 assert.equal((await store.list()).active,String(MAX_INVENTORIES-1))
 assert.equal((await store.list()).profiles.length,MAX_INVENTORIES)
 await assert.rejects(store.select('missing'))
 assert.equal((await store.list()).active,String(MAX_INVENTORIES-1))
})
test('unavailable IndexedDB factory degrades without throwing or exposing data',async()=>{
 const store=await createInventoryStore({factory:{open(){throw Error('blocked')}}})
 assert.equal(store.persistent,false)
 await store.add(profile('a'),good('Nefer',50))
 assert.equal((await store.read('a')).characters[0].level,50)
})

// Isolated controller integration harness: exercise actual standalone event
// handlers and async operation guard with synthetic inventories, no native sim.
const code=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const standalone=code.slice(code.indexOf('// Standalone profiles:'), code.indexOf('if(embedded){',code.indexOf('// Standalone profiles:')))
function option(label,value){this.label=label;this.value=value}
function makeNode(){
 const node={value:'',hidden:false,disabled:false,options:[],listeners:{},classList:{toggle(){}},
  setAttribute(){},replaceChildren(...args){this.options=args},addEventListener(type,fn){this.listeners[type]=fn}}
 return node
}
async function harness(store,opts={}){
 const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,makeNode());return nodes.get(id)}
 const seen=[],statuses=[],restored=[]
 let activeInventory=null
 const ctx=vm.createContext({$,Option:option,crypto:webcrypto,embedded:false,isLocal:true,localInventoryBusy:false,
  comparisonRunning:false,renderCrossProfileComparison(){},clearComparisonProfile(){},teamImportSequence:0,generation:0,inventory:null,lastResults:null,teamRenderedKey:null,running:null,teamPendingKey:null,teamCapabilitiesSettled:true,
  teamRecentBuild:()=> 'build',historyRevision:()=> 'x',teamResultCache:{
   recentRequest:()=>null,scopeId:()=> 'scope',recent:()=>[],key:()=> 'key'
  },
  MAX_INVENTORIES,uniqueInventoryName,createInventoryStore:async()=>store,
  validateTeamInventory:g=>{if(!g?.characters?.length||!g?.weapons?.length||!Array.isArray(g.artifacts))throw Error('invalid')},
  acceptInventory(g,key,profile){seen.push({key,profile,level:g.characters[0].level});activeInventory=g;ctx.inventory=g},
  resetInventoryState(){activeInventory=null},options(){},locks:[],fillCarryOptions(){},refreshLocks(){},
  refreshSearchState(){},status:(s,bad)=>statuses.push({s,bad}),restoreTeamRecent:id=>{restored.push(id);return true},
  window:{prompt:()=>opts.prompt??'renamed',confirm:()=>true}
 })
 vm.runInContext(standalone+'\nthis.initLocalProfiles=initLocalProfiles;this.isBusy=()=>localInventoryBusy;this.getActive=()=>localActive;this.resume=resumeStandaloneProfileView;this.getProfiles=()=>localProfiles;',ctx)
 const settle=async()=>{for(let i=0;i<200&&ctx.isBusy();i++)await new Promise(r=>setImmediate(r));assert.equal(ctx.isBusy(),false)}
 await ctx.initLocalProfiles()
 return {ctx,seen,statuses,restored,$,settle,get active(){return activeInventory},async import(...files){
  $('upload').listeners.change({currentTarget:{files,value:'selected'}});await settle()
 },async switch(id){$('inventory-profile').value=id;$('inventory-profile').listeners.change();await settle()}}
}
const file=(name,g)=>({name,size:JSON.stringify(g).length,text:async()=>JSON.stringify(g)})

test('controller multi-import, same filename, switch, reload, rename, invalid data',async()=>{
 const store=await createInventoryStore({factory:null})
 const h=await harness(store)
 await h.import(file('same.good',good('Nefer',30)),file('same.good',good('Nefer',80)))
 assert.equal(h.active.characters[0].level,80)
 const {profiles}=await store.list()
 assert.equal(profiles.length,2)
 const a=profiles.find(p=>p.name==='same'),b=profiles.find(p=>p.name==='same (2)')
 assert.notEqual(a.id,b.id)
 await h.switch(a.id)
 assert.equal(h.active.characters[0].level,30)
 assert.ok(h.seen[2].profile.endsWith(a.id))
 await h.import(file('invalid.json',{characters:[]}))
 assert.equal(h.active.characters[0].level,30)
 assert.ok(h.statuses.at(-1).bad)
 assert.equal((await store.list()).profiles.length,2)
 const reload=await harness(store)
 assert.equal(reload.active.characters[0].level,30)
 reload.$('inventory-rename').onclick();await reload.settle()
 assert.equal(reload.ctx.getActive(),a.id)
 assert.equal((await store.list()).profiles.find(p=>p.id===a.id).name,'renamed')
 await reload.switch(b.id)
 assert.equal(reload.active.characters[0].level,80)
 reload.$('inventory-remove').onclick();await reload.settle()
 assert.equal(reload.active.characters[0].level,30)
 assert.equal((await store.list()).profiles.length,1)
})
test('controller leaves old profile active when storage write fails',async()=>{
 const backing=await createInventoryStore({factory:null})
 await backing.add(profile('saved','saved',1),good('Nefer',22))
 const failed={...backing,add:async()=>{throw Error('quota')}}
 const h=await harness(failed)
 await h.import(file('new.json',good('Nefer',88)))
 assert.equal(h.active.characters[0].level,22)
 assert.equal(h.ctx.getActive(),'saved')
 assert.ok(h.statuses.at(-1).bad)
})
test('controller ignores concurrent selection while file read pending',async()=>{
 const store=await createInventoryStore({factory:null})
 await store.add(profile('a','A',1),good('Nefer',20))
 await store.add(profile('b','B',2),good('Nefer',60))
 const h=await harness(store)
 let release
 const slow={name:'C.good',size:100,text:()=>new Promise(r=>{release=r})}
 h.$('upload').listeners.change({currentTarget:{files:[slow],value:'selected'}})
 assert.equal(h.ctx.isBusy(),true)
 h.$('inventory-profile').value='a'
 h.$('inventory-profile').listeners.change()
 assert.equal(h.active.characters[0].level,60)
 release(JSON.stringify(good('Nefer',90)))
 await h.settle()
 assert.equal(h.active.characters[0].level,90)
 await h.switch('a')
 assert.equal(h.active.characters[0].level,20)
})
test('switch reset retains existing cancellation and generation fail-closed guards',()=>{
 const reset=code.slice(code.indexOf('function resetInventoryState(){'),code.indexOf('// Only a pointer'))
 assert.match(reset,/stopSearch\(\)/)
 assert.match(reset,/liveReplays\)c\.abort\(\)/)
 assert.match(reset,/generation\+\+;teamResultCache\.beginInventory\(\)/)
 assert.match(reset,/clearResult\(\)/)
 assert.match(code,/if\(g===generation&&exactNow\)/)
})
const idbModule=process.env.GO_TEST_IDB_MODULE
test('IndexedDB adapter persists exact snapshots across reopening; rename/switch/delete atomic', {skip:!idbModule},async()=>{
 const {IDBFactory}=await import(idbModule),factory=new IDBFactory()
 const store=await createInventoryStore({factory})
 assert.equal(store.persistent,true)
 const a=good('Nefer',50),b=good('Nefer',70)
 await store.add(profile('a','same',1),a)
 await store.add(profile('b','same (2)',2),b)
 assert.deepEqual((await store.list()).profiles.map(p=>p.id),['a','b'])
 assert.equal((await store.list()).active,'b')
 a.characters[0].level=99
 assert.equal((await store.read('a')).characters[0].level,50)
 await store.select('a')
 await store.rename('a','other')
 const reopened=await createInventoryStore({factory})
 assert.equal(reopened.persistent,true)
 assert.equal((await reopened.list()).active,'a')
 assert.equal((await reopened.list()).profiles[0].name,'other')
 assert.equal((await reopened.read('a')).characters[0].level,50)
 assert.equal((await reopened.read('b')).characters[0].level,70)
 await assert.rejects(reopened.add(profile('a','duplicate'),good('Nefer',11)))
 assert.equal((await reopened.list()).active,'a')
 assert.equal((await reopened.read('a')).characters[0].level,50)
 await assert.rejects(reopened.select('missing'))
 await assert.rejects(reopened.rename('missing','x'))
 await assert.rejects(reopened.remove('a','missing'))
 assert.equal((await reopened.list()).active,'a')
 assert.equal((await reopened.read('a')).characters[0].level,50)
 await reopened.remove('a','b')
 assert.equal(await reopened.read('a'),null)
 assert.equal((await reopened.list()).active,'b')
 await reopened.remove('b')
 assert.deepEqual(await reopened.list(),{profiles:[],active:null})
})
test('IndexedDB adapter supports >5 MiB, enforces cap and rollback', {skip:!idbModule},async()=>{
 const {IDBFactory}=await import(idbModule),store=await createInventoryStore({factory:new IDBFactory()})
 const large=good('Nefer',20);large.synthetic='x'.repeat(6*1024*1024)
 await store.add(profile('large'),large)
 assert.equal((await store.read('large')).synthetic.length,6*1024*1024)
 for(let i=1;i<MAX_INVENTORIES;i++)await store.add(profile('id'+i),good('Nefer',i))
 const before=await store.list()
 await assert.rejects(store.add(profile('extra'),good('Nefer',99)))
 assert.deepEqual(await store.list(),before)
 assert.equal(await store.read('extra'),null)
})
test('actual history scope retains A and B separately with identical GOOD and restores each',async()=>{
 const block=code.slice(code.indexOf('function createTeamTabResultCache'),code.indexOf('// Team optimizer capability / no-op setting guards'))
 const physical=code.slice(code.indexOf('function historyPhysicalRowsValid('),code.indexOf('// Personal DPS is the native full-run mean'))
 const saved=new Map()
 const context=vm.createContext({
  crypto:webcrypto,TextEncoder,Uint8Array,sessionStorage:{getItem:key=>saved.get(key)??null,setItem:(k,v)=>saved.set(k,v)},
  validTeamSearchResponse:r=>Array.isArray(r?.results),completeTeamResultProof:()=>true,conditionalRows:o=>o.conditionalResults??[],
  rankedResultGroups:o=>o.results.map((row,i)=>({order:i,leaders:{average:row,peak:row}})),
  rankResultGroups:g=>g,resultMetric:r=>r?.simulation?.dps??0,variantKey:r=>JSON.stringify(r),list:v=>v??[]
 })
 vm.runInContext(physical+'\n'+block+'\nthis.cache=createTeamTabResultCache()',context)
 const cache=context.cache, snapshot=good('Nefer',80)
 const request={inventory:true,carry:'Nefer',mode:'search',objective:'average',locked:[],excluded:[]}
 const makeResult=dps=>({results:[{members:['Nefer','Bennett','Sucrose','Xingqiu'],simulation:{dps}}],meta:{nativeRoundProof:false}})
 cache.beginInventory();assert.equal(await cache.bindInventory(snapshot,'standalone-inventory:a'),false)
 const scopeA=cache.scopeId(), idA=cache.key(request,'build')
 assert.equal(cache.remember(idA,makeResult(111),'average',[]),true)
 cache.beginInventory();assert.equal(await cache.bindInventory(snapshot,'standalone-inventory:b'),false)
 assert.notEqual(cache.scopeId(),scopeA)
 const idB=cache.key(request,'build')
 assert.equal(cache.read(idB),null)
 assert.equal(cache.remember(idB,makeResult(222),'average',[]),true)
 cache.beginInventory();assert.equal(await cache.bindInventory(snapshot,'standalone-inventory:a'),true)
 const newA=cache.key(request,'build')
 assert.equal(cache.read(newA).results[0].simulation.dps,111)
 cache.beginInventory();assert.equal(await cache.bindInventory(snapshot,'standalone-inventory:b'),true)
 assert.equal(cache.read(cache.key(request,'build')).results[0].simulation.dps,222)
})