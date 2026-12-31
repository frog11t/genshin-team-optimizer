import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
class E{
 constructor(tag,text='',cls=''){this.tag=tag;this.text=text??'';this.cls=cls;this.children=[];this.handlers={};this.isConnected=true;this.disabled=false;this.value=''}
 append(...n){this.children.push(...n)}
 replaceChildren(...n){this.text='';this.children=n}
 get textContent(){return this.text+' '+this.children.map(x=>x.textContent??'').join(' ')}
 set textContent(t){this.text=t;this.children=[]}
 setAttribute(){} focus(){}
 addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
 fire(k){for(const f of this.handlers[k]??[])f({target:this});this['on'+k]?.({target:this})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}
function validReceipt(body,strict=true){
 const {members,rounds,objective,targetLevel,targetResistancePct,freezable,customRotation}=body,baseId=customRotation.baseId||null,seed=strict?254123:null
 const rotation={id:baseId??'custom-local',baseId,kind:'custom',members:[...customRotation.members],body:customRotation.body.trim()}
 const sim={supported:true,method:'gcsim',dps:123,duration:40,profileId:rotation.id,iterations:96,rounds,seed,targetLevel,targetResistance:targetResistancePct/100,
  memberDps:Object.fromEntries(members.map(k=>[k,123/4])),
  ...(strict?{roundProof:{schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:String(seed),configSha256:'a'.repeat(64),
   failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},
   rounds:Array.from({length:rounds},(_,index)=>({index,markerTrials:96,combatTrials:96}))}}:{})}
 return {custom:sim,reference:null,rotation,meta:{members:[...members],rounds,objective,nativeRoundProof:strict,seed,targetLevel,targetResistance:targetResistancePct/100,freezable}}
}
function harness({strict=true}={}){
 const calls=[],pending=[],members=['Arlecchino','Alyosha','Chevreuse','Bennett']
 const ctx=vm.createContext({inventory:{},caps:{customRotation:true,nativeRoundProof:strict},comparisonRunning:false,running:null,teamPendingKey:null,localInventoryBusy:false,teamHistoryLoading:false,liveReplays:new Set(),resultReplays:new Set(),sharedInventoryFresh:true,scoreServiceChanged:false,AbortController,el:(...args)=>new E(...args),Option:class{constructor(label,value){this.textContent=label;this.value=value}},$:_=>({value:'average'}),refreshSearchState(){},goodForRequest:()=>({}),
 scoreFetch:(url,opts)=>{calls.push({url,opts});return new Promise(resolve=>pending.push(mutate=>{
  const body=JSON.parse(opts.body),reply=validReceipt(body,strict);mutate?.(reply,body)
  resolve({ok:true,headers:{get:()=> 'application/json'},json:async()=>reply})
 }))},
 replayCard:(name,sim,objective,reference)=>new E('p',name+' '+sim.dps+(reference?' delta':' ')),
 list:x=>Array.isArray(x)?x:[]})
 vm.runInContext(slice('function abortResultReplays(', 'function prettySeconds(')+'\n'+slice('function completeTeamResultProof(','function finishTeamRunStatus(')+'\n'+
 slice('function verifiedReplayReceipt(','function rotationEditor(')+'\n'+
 slice('function rotationEditor(','function renderRotation(')+'\nthis.editor=rotationEditor;this.abortResultReplays=abortResultReplays',ctx)
 const panel=ctx.editor({id:'original',body:'arlecchino attack;',members},{members,assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))},{rounds:4})
 const all=panel.walk(),button=all.find(x=>x.tag==='button'&&x.cls==='primary'),reset=all.find(x=>x.tag==='button'&&x.textContent.trim()==='Очистить код'),area=all.find(x=>x.tag==='textarea'),rounds=all.find(x=>x.tag==='select'),out=all.find(x=>x.cls==='rotation-replay')
 return {ctx,panel,button,reset,area,rounds,out,calls,finish:mutate=>pending.splice(0).forEach(f=>f(mutate))}
}
test('editing the code while a replay is in flight cancels its request and never renders the obsolete response',async()=>{
 const h=harness(),p=h.button.onclick()
 assert.equal(h.calls.length,1);assert.match(h.out.textContent,/Проверяю/)
 h.area.value='arlecchino charge;';h.area.fire('input')
 // Fake a transport that ignores cancellation, to prove UI guard too.
 h.finish();await p
 assert.equal(h.calls[0].opts.signal.aborted,true)
 assert.doesNotMatch(h.out.textContent,/123/)
 assert.equal(h.ctx.liveReplays.size,0);assert.equal(h.button.disabled,false)
})
test('editing rounds removes an old successful replay; reset and content edits cannot label old DPS as current',async()=>{
 const h=harness(),p=h.button.onclick();h.finish();await p
 assert.match(h.out.textContent,/123/)
 h.rounds.value='5';h.rounds.fire('change')
 assert.doesNotMatch(h.out.textContent,/123/)
 const p2=h.button.onclick();assert.equal(JSON.parse(h.calls[1].opts.body).rounds,5)
 h.finish();await p2;assert.match(h.out.textContent,/123/)
 h.reset.onclick();assert.equal(h.area.value,'');assert.doesNotMatch(h.out.textContent,/123/)
})

test('a hidden/detached editor and round change during a request never show late DPS',async()=>{
 const h=harness(),p=h.button.onclick();h.rounds.value='6';h.rounds.fire('change');h.finish();await p
 assert.equal(h.calls[0].opts.signal.aborted,true);assert.doesNotMatch(h.out.textContent,/123/)
 const p2=h.button.onclick();assert.equal(h.ctx.resultReplays.size,1)
 h.ctx.abortResultReplays();h.panel.isConnected=false;h.finish();await p2
 assert.equal(h.calls[1].opts.signal.aborted,true);assert.doesNotMatch(h.out.textContent,/123/)
 assert.equal(h.ctx.resultReplays.size,0);assert.equal(h.ctx.liveReplays.size,0)
})
test('response guard rejects silently changed commands even when no input event fires',async()=>{
 const h=harness(),p=h.button.onclick();h.area.value='arlecchino skill;';h.finish();await p
 assert.doesNotMatch(h.out.textContent,/123|Проверяю/)
 assert.equal(h.ctx.liveReplays.size,0);assert.equal(h.button.disabled,false)
})
test('whole result invalidation aborts both result and form replays; sorting only discards result-bound controllers',()=>{
 const a=new AbortController(),b=new AbortController(),nodes=new Map(),el=()=>({replaceChildren(){},remove(){},removeAttribute(){}})
 const ctx=vm.createContext({liveReplays:new Set([a,b]),resultReplays:new Set([a]),teamRenderedKey:null,lastResults:{},$:id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)}})
 vm.runInContext(slice('function abortResultReplays(', 'function prettySeconds(')+'\n'+slice('function clearResult(', 'function charKeys(')+'\nthis.clear=clearResult;this.abort=abortResultReplays',ctx)
 ctx.abort();assert.equal(a.signal.aborted,true);assert.equal(b.signal.aborted,false)
 ctx.clear();assert.equal(b.signal.aborted,true);assert.equal(ctx.lastResults,null)
 const render=slice('function render(out){','// Team optimizer recent calculations v1.')
 assert.match(render,/function render\(out\)\{\s*abortResultReplays\(\)/)
 assert.equal([...render.matchAll(/abortResultReplays\(\);\$\('results'\).replaceChildren\(\)/g)].length,2)
})

for(const [name,mutate] of [
 ['missing proof',r=>delete r.custom.roundProof],
 ['incomplete proof',r=>r.custom.roundProof.qualifiedTrials=95],
 ['wrong rounds',r=>r.custom.rounds=5],
 ['wrong target',r=>r.custom.targetResistance=.35],
 ['wrong seed',r=>r.custom.seed=1],
 ['wrong mode',r=>r.meta.nativeRoundProof=false],
 ['wrong freeze flag',r=>r.meta.freezable=true],
 ['wrong objective',r=>r.meta.objective='peak'],
 ['wrong roster',r=>r.meta.members.reverse()],
 ['wrong body',r=>r.rotation.body='arlecchino charge;'],
 ['wrong profile',r=>r.custom.profileId='unrelated'],
 ['unmeasured DPS',r=>r.custom.iterations=24]
])test('strict replay rejects '+name+' rather than displaying a measured DPS',async()=>{
 const h=harness(),p=h.button.onclick();h.finish(mutate);await p
 assert.doesNotMatch(h.out.textContent,/123/)
 assert.match(h.out.textContent,/Проверка не завершилась/)
 assert.equal(h.ctx.liveReplays.size,0)
})
test('an unverified comparison reference is hidden while the valid custom result is shown',async()=>{
 const h=harness(),p=h.button.onclick();h.finish(r=>{
  r.reference={...structuredClone(r.custom),dps:456,roundProof:{...r.custom.roundProof,qualifiedTrials:95}}
 });await p
 assert.match(h.out.textContent,/Моя ротация 123/)
 assert.doesNotMatch(h.out.textContent,/456|delta/)
 assert.match(h.out.textContent,/Исходная ротация не подтверждена/)
})
test('an exact matching measured reference yields the normal comparison',async()=>{
 const h=harness(),p=h.button.onclick();h.finish(r=>{r.reference={...structuredClone(r.custom),dps:456}});await p
 assert.match(h.out.textContent,/Исходная ротация 456/)
 assert.match(h.out.textContent,/Моя ротация 123 delta/)
})
test('known old native contract still renders its measured sample-only result with a caveat',async()=>{
 const h=harness({strict:false}),p=h.button.onclick();h.finish();await p
 assert.match(h.out.textContent,/Моя ротация 123/)
 assert.match(h.out.textContent,/Старый движок: все круги 96 прогонов не подтверждены/)
})
test('accepted native normalization of comments and repeat syntax retains the current custom result',async()=>{
 const h=harness()
 h.area.value='arlecchino attack:2[hold=1]; // copied comment'
 const p=h.button.onclick()
 h.finish(r=>{r.rotation.body='arlecchino attack[hold=1]:2;';r.rotation.id='custom-local';r.custom.profileId='custom-local'})
 await p;assert.match(h.out.textContent,/Моя ротация 123/)
})
test('canonical actor order can differ from UI selection without changing the replay roster',async()=>{
 const h=harness(),p=h.button.onclick();h.finish(r=>r.rotation.members.reverse());await p
 assert.match(h.out.textContent,/Моя ротация 123/)
})
