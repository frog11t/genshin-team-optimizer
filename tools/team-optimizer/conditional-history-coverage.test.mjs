import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {webcrypto} from 'node:crypto'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const dict=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8')
const between=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i);return src.slice(i,j)}
const members=['Lyney','Chevreuse','Fischl','Nicole'],unmet=[{character:'Chevreuse',current:3,required:4}],required={Chevreuse:4}
const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'1',configSha256:'a'.repeat(64),
 failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}
function row(success){
 const diagnostic=success?{supported:true,dps:1500,method:'gcsim',iterations:96,rounds:2,seed:1,roundProof:proof,detail:{large:'x'.repeat(120000)}}:{supported:false,reason:'Frame cap'}
 return {members,conditional:true,intendedSourceValid:false,requiredConstellations:required,unmetConstellations:unmet,
  assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}])),
  rotation:{kind:'curated',id:'source-'+(success?'verified':'failed'),conditional:true,intendedSourceValid:false,unmetConstellations:unmet,requiredConstellations:required},
  simulation:{supported:false,conditional:true,intendedSourceValid:false,reasonCode:'conditional-source-unmet',requiredConstellations:required,unmetConstellations:unmet,diagnostic}}
}
class Node{
 constructor(text=''){this.text=text;this.children=[];this.hidden=false}
 append(...args){this.children.push(...args)} replaceChildren(){this.children=[]}
 get textContent(){return this.text+' '+this.children.map(x=>x.textContent??String(x)).join(' ')}
}
function harness(){
 const storage=new Map(),nodes={'conditional-section':new Node(),'conditional-results':new Node()}
 const ctx=vm.createContext({crypto:webcrypto,TextEncoder,structuredClone,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.map(k=>typeof k==='string'?k:k.key),validPeak:x=>Number.isFinite(x?.cumulativePeak?.dps)&&Number.isFinite(x?.cumulativePeak?.atSeconds),
  $:k=>nodes[k],el:(_,text)=>new Node(text??''),person:k=>new Node(k),nameOf:x=>x,fmt:x=>String(x)})
 vm.runInContext(between('function indexUiPhysicalItems(','function validateTeamInventory(')+'\n'+between('function completeTeamResultProof(','function finishTeamRunStatus(')+'\n'+between('function resultMetric(','function render(out)')+'\n'+between('function createTeamTabResultCache(','// Team optimizer capability / no-op setting guards')+'\nthis.create=createTeamTabResultCache;this.render=renderConditionalResults;',ctx)
 return {create:()=>ctx.create(),render:out=>ctx.render(out),nodes}
}
const build='qa|native-round-proof-v1',settings={carry:'Lyney',objective:'average',inventory:true},inv={characters:members.map(key=>({key})),weapons:members.map((k,i)=>({id:'w'+i,key:'MagicGuide'})),artifacts:[]}
test('compacted diagnostic history preserves explicit known counts and omitted rows without inventing DPS or double-counting',async()=>{
 const h=harness(),cache=h.create();await cache.bindInventory(inv,'qa-profile')
 const out={results:[],otherCarryResults:[],conditionalResults:[row(true),row(false)],meta:{nativeRoundProof:true,objective:'average',conditionalProfiles:5,conditionalComputed:1,conditionalUncomputed:3,conditionalTruncated:true}}
 const id=cache.key(settings,build);assert.ok(cache.remember(id,out,'average',['','','']))
 const saved=cache.read(id);assert.equal(saved.meta.historyCompact,true);assert.equal(saved.conditionalResults.length,1)
 assert.equal(saved.meta.conditionalProfiles,5);assert.equal(saved.meta.conditionalComputed,1);assert.equal(saved.meta.conditionalUncomputed,3);assert.equal(saved.meta.historyConditionalOmitted,1)
 assert.equal(saved.conditionalResults[0].simulation.dps,undefined);assert.equal(saved.conditionalResults[0].simulation.diagnostic.dps,1500)
 const reopened=h.create();assert.equal(await reopened.bindInventory(inv,'qa-profile'),true)
 const restored=reopened.read(reopened.recent(build)[0].id);assert.equal(restored.meta.historyConditionalOmitted,1);assert.equal(restored.meta.conditionalUncomputed,3)
})
test('legacy absent counts remain absent, and warnings with zero retained rows are visible without claiming diagnostics',async()=>{
 const h=harness(),c=h.create(),key=c.key(settings,build)
 assert.ok(c.remember(key,{results:[],conditionalResults:[row(true)],meta:{nativeRoundProof:true,objective:'average'}},'average',['','','']))
 const saved=c.read(key);assert.equal(saved.meta.conditionalProfiles,undefined);assert.equal(saved.meta.conditionalUncomputed,undefined);assert.equal(saved.meta.historyConditionalOmitted,undefined)
 assert.equal(h.render({conditionalResults:[],meta:{historyTopFive:true,conditionalUncomputed:2,historyConditionalOmitted:1}}),false)
 assert.equal(h.nodes['conditional-section'].hidden,false);assert.match(h.nodes['conditional-results'].textContent,/лимита проверки: 2/);assert.match(h.nodes['conditional-results'].textContent,/не сохранено условных расчётов: 1/)
 const window={};vm.runInNewContext(dict,{window});assert.ok(window.GO_I18N_DICTIONARIES[0].patterns.some(([p])=>p.test('В истории не сохранено условных расчётов: 1. Пересчитай для всех проверок.')))
})
