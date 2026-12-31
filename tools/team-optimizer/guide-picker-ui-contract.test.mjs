import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {webcrypto} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {conductChoices,getConductProfile} from '../../libs/gi/team-optimizer-core/sandrone-conduct-picker.mjs'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const choice=conductChoices[0],m=['YaeMiko','Sandrone','Odette','Alyosha'],payload={carry:m[0],locked:m.slice(1),rounds:4,targetLevel:100,targetResistancePct:10,objective:'peak'}
const slots=['flower','plume','sands','goblet','circlet'],assignments=Object.fromEntries(m.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:slots.map(s=>k+s)}]));
const actual={weapons:new Map(m.map((k,i)=>['w'+i,{key:k}])),artifacts:new Map(m.flatMap(k=>slots.map(s=>[k+s,{slotKey:s}])))}
const sim={method:'gcsim',profileId:choice.id,rounds:4,targetLevel:100,targetResistance:.1,seed:254123,supported:true,iterations:96,duration:72,dps:100,cumulativePeak:{dps:110},memberDps:{Sandrone:70,YaeMiko:10,Odette:15,Alyosha:5},roundProof:{schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'254123',configSha256:'a'.repeat(64),failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1,2,3].map(index=>({index,markerTrials:96,combatTrials:96}))}}
const result=()=>({guideId:choice.id,objective:'peak',tried:12,verified:1,selected:{members:m,rotation:getConductProfile(choice.id,m),simulation:sim,assignments,role:'other',score:110}})
class E{constructor(tag,text='',cls=''){this.tag=tag;this.text=text??'';this.cls=cls;this.children=[];this.attrs={};this.isConnected=true;this.hidden=false;this.disabled=false}
 append(...nodes){this.children.push(...nodes);if(this.tag==='select'&&!this.value&&nodes[0]?.value)this.value=nodes[0].value}
 replaceChildren(...nodes){this.text='';this.children=nodes} setAttribute(k,v){this.attrs[k]=v}
 get textContent(){return this.text+this.children.map(x=>x.textContent??String(x)).join(' ')} set textContent(t){this.text=t;this.children=[]}}
function harness(fetchImpl){const called=[],storage=new Map()
 const host=new E('div');host.dataset={}
 const nodes={'fixed-guide-picker':host,carry:{value:m[0]},mode:{value:'gear'},'dps-goal':{value:'peak'},rounds:{value:'4'},'target-level':{value:'100'},'target-resistance':{value:'10'},freezable:{value:'false'},'artifact-level-filter':{checked:true}}
 const validNumber=(id,min,max)=>nodes[id].value.trim()!==''&&Number.isFinite(Number(nodes[id].value))&&Number(nodes[id].value)>=min&&Number(nodes[id].value)<=max
 nodes.query={checkValidity:()=>validNumber('target-level',1,120)&&validNumber('target-resistance',-100,100)}
 const ctx=vm.createContext({
  $:id=>nodes[id],locks:m.slice(1).map(value=>({value})),
  crypto:webcrypto,TextEncoder,structuredClone,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  memberKeys:r=>r.members.map(k=>typeof k==='string'?k:k.key),validPeak:s=>Number.isFinite(s?.cumulativePeak?.dps)&&Number.isFinite(s.cumulativePeak.atSeconds),
  list:x=>Array.isArray(x)?x:[],uiInventoryIndexes:()=>actual,inventory:{characters:m.map(key=>({key,constellation:0})),weapons:[...actual.weapons].map(([id,w])=>({...w,id})),artifacts:[...actual.artifacts].map(([id,a])=>({...a,id}))},isLocal:true,sharedInventoryFresh:true,caps:{guideGearOptions:conductChoices,nativeRoundProof:true},excludedKeys:()=>[],
  localInventoryBusy:false,teamHistoryLoading:false,scoreServiceChanged:false,running:null,comparisonRunning:false,liveReplays:new Set(),guideReplays:new Set(),resultReplays:new Set(),AbortController,refreshSearchState:()=>{},
  el:(...args)=>new E(...args),Option:class{constructor(label,value){this.textContent=label;this.value=value}},goodForRequest:()=>({characters:m.map(key=>({key}))}),scoreFetch:fetchImpl??(async()=>({ok:true,json:async()=>structuredClone(result())})),fmt:String,
  damageLeaderLabel:(...args)=>{called.push(['leader',...args]);return new E('span','Damage leader '+args[1])},appendRotationCode:(...args)=>called.push(['rotation',args[1].id]),gearCard:(...args)=>{called.push(['gear',args[0],args[1]]);return new E('div',args[0])}
 });vm.runInContext(slice('function abortResultReplays(', 'function prettySeconds(')+'\n'+slice('function completeTeamResultProof(','function finishTeamRunStatus(')+'\n'+slice('function guideChoicesForRoster(','function resultBody(')+'\n'+slice('function resultMetric(','function emptySearchStatus(')+'\n'+slice('function createTeamTabResultCache(','// Team optimizer capability / no-op setting guards')+'\nthis.api={guideChoicesForRoster,guideChoiceEligible,validGuideResult,sourceGearPicker,abortResultReplays,createTeamTabResultCache,refreshGuideForm};',ctx);return{ctx,api:ctx.api,called,storage,nodes,host}}
test('guide availability is exact roster and explicit support capability only',()=>{const {api}=harness();assert.equal(api.guideChoicesForRoster(conductChoices,m).length,2);assert.equal(api.guideChoicesForRoster(conductChoices,[...m.slice(0,3),'Bennett']).length,0);const diona=api.guideChoicesForRoster(conductChoices,[...m.slice(0,3),'Diona']);assert.equal(diona.length,1);assert.deepEqual(diona[0].requiresConstellations,{Diona:6});assert.equal(api.guideChoiceEligible(diona[0],{characters:[{key:'Diona',constellation:5}]}),false);assert.equal(api.guideChoiceEligible(diona[0],{characters:[{key:'Diona',constellation:6}]}),true);assert.equal(api.guideChoicesForRoster(conductChoices,[...m.slice(0,3),m[0]]).length,0);assert.equal(api.guideChoicesForRoster(conductChoices.map(({anySelected,...c})=>c),m).length,0)})
test('guide result validates full receipt, source/actor order, selected role, own full physical items and context',()=>{const {api}=harness(),valid=r=>api.validGuideResult(r,choice,payload,{});assert.equal(valid(result()),true)
 for(const mutate of [r=>r.selected.simulation.seed=2,r=>r.selected.simulation.roundProof.qualifiedTrials=95,r=>r.selected.simulation.targetLevel=90,r=>r.selected.rotation.source='https://elsewhere.invalid/',r=>r.selected.rotation.members=m,r=>r.selected.role='main',r=>r.selected.score=999,r=>r.selected.assignments.Odette.weaponId='foreign',r=>r.selected.assignments.Odette.artifactIds[0]='Odetteplume',r=>r.selected.assignments.Odette.artifactIds[0]=null,r=>r.selected.members=['Diona',...m.slice(1)],r=>r.verified=13]){const r=structuredClone(result());mutate(r);assert.equal(valid(r),false)}
 const empty={guideId:choice.id,objective:'peak',tried:12,verified:0,selected:null};assert.equal(valid(empty),true);assert.equal(valid({...empty,verified:1}),false)
})
test('successful support view identifies actual damage leader with verified own gear; no fake selected carry',async()=>{const {api,called}=harness(),panel=api.sourceGearPicker({members:m},{rounds:4,targetLevel:100,targetResistance:.1,freezable:false},'peak');assert.ok(panel);const button=panel.children.find(x=>x.tag==='button'),status=panel.children.at(-1);await button.onclick();assert.ok(called.some(x=>x[0]==='leader'&&x[1]===m[0]&&x[2]==='Sandrone'));assert.equal(called.filter(x=>x[0]==='gear').length,4);assert.match(status.textContent,/100/);assert.equal(button.textContent,'Подобрать вещи по гайду')})
test('cancel a guide locally without waiting for an obsolete calculation or corrupting normal state',async()=>{const {api,ctx}=harness((_url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}))),panel=api.sourceGearPicker({members:m},{rounds:4,targetLevel:100,targetResistance:.1},'peak');const button=panel.children.find(x=>x.tag==='button'),status=panel.children.at(-1);const p=button.onclick();assert.equal(button.textContent,'Остановить проверку');assert.equal(ctx.liveReplays.size,1);await button.onclick();await p;assert.equal(ctx.liveReplays.size,0);assert.equal(ctx.guideReplays.size,0);assert.match(status.textContent,/Проверка остановлена/);assert.equal(button.textContent,'Подобрать вещи по гайду')})

test('a matching Diona roster below C6 displays only the prerequisite; imported C6 exposes the exact guide',()=>{const {api,ctx}=harness(),d=['Diona','YaeMiko','Sandrone','Odette'];ctx.inventory={characters:d.map(key=>({key,constellation:key==='Diona'?5:0}))};const note=api.sourceGearPicker({members:d},{rounds:4},'average');assert.equal(note.tag,'p');assert.match(note.textContent,/Диона C6/);ctx.inventory.characters[0].constellation=6;const panel=api.sourceGearPicker({members:d},{rounds:4},'average');assert.equal(panel.tag,'details');assert.ok(panel.children.find(x=>x.tag==='button'))})

test('rerendering result cards cancels only their guide, not the separate fixed-roster form guide',async()=>{
 let signal,resolve
 const {api,ctx,called}=harness((_url,opts)=>{signal=opts.signal;return new Promise(r=>resolve=r)})
 const card=api.sourceGearPicker({members:m},{rounds:4,targetLevel:100,targetResistance:.1},'peak',true)
 const b=card.children.find(x=>x.tag==='button'),p=b.onclick()
 assert.equal(ctx.resultReplays.size,1);assert.equal(ctx.liveReplays.size,1)
 api.abortResultReplays();assert.equal(signal.aborted,true)
 // Fake late response: cancellation still suppresses all obsolete gear output.
 resolve({ok:true,json:async()=>structuredClone(result())});await p
 assert.equal(called.length,0);assert.equal(ctx.resultReplays.size,0);assert.equal(ctx.liveReplays.size,0)
 const form=api.sourceGearPicker({members:m},{rounds:4,targetLevel:100,targetResistance:.1},'peak')
 const f=form.children.find(x=>x.tag==='button'),q=f.onclick()
 assert.equal(ctx.resultReplays.size,0);assert.equal(ctx.liveReplays.size,1)
 api.abortResultReplays();assert.equal(signal.aborted,false)
 resolve({ok:true,json:async()=>structuredClone(result())});await q
 assert.equal(called.filter(x=>x[0]==='gear').length,4);assert.equal(ctx.liveReplays.size,0)
})

test('new Qiqi/Diona exact source is available on this roster only and honors imported Diona C6, including support-selected view',()=>{
 const {api,ctx}=harness(),q=['Qiqi','Sandrone','YaeMiko','Diona'],opts=api.guideChoicesForRoster(conductChoices,q)
 assert.equal(opts.length,1);assert.match(opts[0].id,/qiqi-diona-c6-kqm/)
 assert.equal(api.guideChoicesForRoster(conductChoices,['Qiqi','Sandrone','YaeMiko','Bennett']).length,0)
 ctx.inventory={characters:q.map(key=>({key,constellation:key==='Diona'?5:0}))}
 const below=api.sourceGearPicker({members:q},{rounds:4},'average');assert.equal(below.tag,'p');assert.match(below.textContent,/Диона C6/)
 ctx.inventory.characters.find(c=>c.key==='Diona').constellation=6
 const panel=api.sourceGearPicker({members:q},{rounds:4},'average');assert.equal(panel.tag,'details');assert.ok(panel.children.find(x=>x.tag==='button'))
})

const historyBuild='test-guide-history|native-round-proof-v1',historySlot='go-team-result-history-v2'
function historyGuideFixture(filter=false){
 const row=structuredClone(result().selected)
 Object.assign(row,{rankedCarryRole:'other',highestDpsCharacter:'Sandrone',selectedCharacterDps:10,highestCharacterDps:70})
 row.simulation.cumulativePeak.atSeconds=15
 // Force the same real compact-history path used by large final searches.
 row.simulation.transientDebug='x'.repeat(600000)
 const settings={carry:m[0],locked:m.slice(1),excluded:[],mode:'gear',objective:'peak',rounds:4,targetLevel:100,targetResistancePct:10,freezable:false,artifactLevelFilter:filter}
 const out={results:[],otherCarryResults:[row],meta:{nativeRoundProof:true,roleTabsVersion:1,objective:'peak',rounds:4,targetLevel:100,targetResistance:.1,freezable:false,
  artifactLevelFilter:filter,searchContext:{mode:'gear',locked:m.slice(1),excluded:[]}}}
 return {settings,out}
}
async function inspectRestoredGuide({filter=false,editStored}={}){
 const sent=[],h=harness(async(_url,opts)=>{sent.push(JSON.parse(opts.body));return {ok:true,json:async()=>structuredClone(result())}})
 const one=h.api.createTeamTabResultCache(),f=historyGuideFixture(filter)
 await one.bindInventory(h.ctx.inventory,'fixture-account');const key=one.key({...f.settings,inventory:true},historyBuild)
 assert.equal(one.remember(key,f.out,'peak',m.slice(1)),true)
 const compact=one.read(key);assert.equal(compact.meta.historyCompact,true)
 let restored=compact,loaded=true
 if(editStored){
  const old=JSON.parse(h.storage.get(historySlot));editStored(old.rows[0][2].meta);h.storage.set(historySlot,JSON.stringify(old))
  const two=h.api.createTeamTabResultCache();loaded=await two.bindInventory(h.ctx.inventory,'fixture-account')
  restored=two.read(two.key({...f.settings,inventory:true},historyBuild))
 }
 if(restored){
  assert.equal(restored.otherCarryResults[0].simulation.dps,100)
  const panel=h.api.sourceGearPicker(restored.otherCarryResults[0],restored.meta,'peak',true)
  await panel.children.find(x=>x.tag==='button').onclick()
 }
 return {compact,restored,loaded,sent}
}
test('large compact history guide sends exact disabled artifact-level filter instead of silently re-enabling it',async()=>{
 const r=await inspectRestoredGuide()
 assert.equal(r.sent.length,1)
 assert.equal(r.sent[0].artifactLevelFilter,false,'actual guide POST must keep the filter selected for the measured card')
 assert.equal(r.compact.meta.artifactLevelFilter,false)
})
test('older compact history without filter metadata recovers it from the exact stored request',async()=>{
 for(const filter of [false,true]){
  const r=await inspectRestoredGuide({filter,editStored:meta=>delete meta.artifactLevelFilter})
  assert.equal(r.loaded,true)
  assert.equal(r.sent[0].artifactLevelFilter,filter)
  assert.equal(r.restored.meta.artifactLevelFilter,filter)
 }
})
test('session fallback with an explicit contradiction to the stored artifact filter is not restored',async()=>{
 const r=await inspectRestoredGuide({filter:false,editStored:meta=>meta.artifactLevelFilter=true})
 assert.equal(r.loaded,false);assert.equal(r.restored,null);assert.equal(r.sent.length,0)
})

const guideButton=panel=>panel.children.find(x=>x.tag==='button')
function guideReply(opts){
 const body=JSON.parse(opts.body),r=structuredClone(result())
 r.selected.simulation.targetResistance=body.targetResistancePct/100
 return {ok:true,json:async()=>r}
}
test('invalid fixed-form resistance/target never creates a new guide job from empty or out-of-range input',async()=>{
 for(const [id,value] of [['target-resistance',''],['target-resistance','101'],['target-level',''],['target-level','121']]){
  const calls=[],h=harness(async(_url,opts)=>{calls.push(JSON.parse(opts.body));return guideReply(opts)})
  h.api.refreshGuideForm();assert.ok(h.host.guidePanel)
  h.nodes[id].value=value;h.api.refreshGuideForm()
  if(h.host.guidePanel)await guideButton(h.host.guidePanel).onclick()
  assert.equal(calls.length,0,id+' '+value)
  assert.equal(h.host.hidden,true)
  assert.equal(h.host.guidePanel,null)
 }
})
test('a fixed guide retained before blur cannot POST stale but otherwise valid encounter settings',async()=>{
 const calls=[],h=harness(async(_url,opts)=>{calls.push(JSON.parse(opts.body));return guideReply(opts)})
 h.api.refreshGuideForm();const panel=h.host.guidePanel
 h.nodes['target-resistance'].value='33.5'
 await guideButton(panel).onclick()
 assert.equal(calls.length,0)
 h.api.refreshGuideForm();await guideButton(h.host.guidePanel).onclick()
 assert.equal(calls.length,1);assert.equal(calls[0].targetResistancePct,33.5)
})
test('late fixed-form guide response after an encounter edit must not render obsolete DPS',async()=>{
 let finish,request
 const h=harness((_url,opts)=>{request=opts;return new Promise(r=>finish=()=>r(guideReply(opts)))})
 h.api.refreshGuideForm();const panel=h.host.guidePanel,p=guideButton(panel).onclick()
 h.nodes['target-resistance'].value='34';finish();await p
 assert.equal(JSON.parse(request.body).targetResistancePct,10)
 assert.doesNotMatch(panel.children.at(-1).textContent,/Средний DPS: 100/)
 assert.equal(h.ctx.liveReplays.size,0)
})
test('invalid fixed-form edit aborts a running guide without allowing a late response to reappear',async()=>{
 let finish,request
 const h=harness((_url,opts)=>{request=opts;return new Promise(r=>finish=()=>r(guideReply(opts)))})
 h.api.refreshGuideForm();const panel=h.host.guidePanel,p=guideButton(panel).onclick()
 h.nodes['target-resistance'].value='';h.api.refreshGuideForm()
 assert.equal(request.signal.aborted,true)
 finish();await p
 assert.doesNotMatch(panel.children.at(-1).textContent,/Средний DPS: 100/)
 assert.equal(h.host.hidden,true);assert.equal(h.ctx.liveReplays.size,0)
})
test('explicit 0% resistance is a valid fixed-form guide input, while result-card guides keep their measured context',async()=>{
 const calls=[],h=harness(async(_url,opts)=>{calls.push(JSON.parse(opts.body));return guideReply(opts)})
 h.nodes['target-resistance'].value='0';h.api.refreshGuideForm()
 await guideButton(h.host.guidePanel).onclick()
 assert.equal(calls[0].targetResistancePct,0)
 assert.match(h.host.guidePanel.children.at(-1).textContent,/Средний DPS: 100/)
 h.nodes['target-resistance'].value='';h.api.refreshGuideForm()
 const card=h.api.sourceGearPicker({members:m},{rounds:4,targetLevel:100,targetResistance:.1,freezable:false},'peak',true)
 await guideButton(card).onclick()
 assert.equal(calls[1].targetResistancePct,10)
 assert.match(card.children.at(-1).textContent,/Средний DPS: 100/)
})
