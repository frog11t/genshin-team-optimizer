import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {webcrypto} from 'node:crypto'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const dict=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8')
const fragment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const inv={characters:[{key:'Nefer'},{key:'Bennett'},{key:'Sucrose'},{key:'Xingqiu'}],weapons:[{key:'MagicGuide'}],artifacts:[]}
const members=inv.characters.map(c=>c.key),settings={carry:members[0],objective:'average',mode:'gear',rounds:2,locked:members.slice(1),excluded:[],targetLevel:100,targetResistancePct:10,freezable:true}
const build='qa|native-round-proof-v1'
const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'1',configSha256:'a'.repeat(64),
  failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}
function row(other=false){
 const memberDps=other?{Nefer:200,Bennett:600,Sucrose:100,Xingqiu:100}:{Nefer:700,Bennett:100,Sucrose:100,Xingqiu:100}
 return {members,rotation:{id:'source-chosen',kind:'curated',body:'nefer skill;'},
  simulation:{supported:true,method:'gcsim',iterations:96,rounds:2,dps:1000,seed:1,targetLevel:100,targetResistance:.1,memberDps,roundProof:proof,
   cumulativePeak:{dps:1125,atSeconds:16,fromSeconds:10,stepSeconds:.25},detail:{temporary:'x'.repeat(250000)}},
  ...(other?{rankedCarryRole:'other',highestDpsCharacter:'Bennett',highestCharacterDps:600,selectedCharacterDps:200}:{}),
  alternatives:[{id:'source-alt',kind:'curated',label:'Source alternative',body:'nefer skill,attack:3;',source:'https://keqingmains.com/',members,
    duration:44,dps:990,cumulativePeak:{dps:1140,atSeconds:15,fromSeconds:10,stepSeconds:.25},difference:-10,peakDifference:15,
    ...(other?{rankedCarryRole:'other',highestDpsCharacter:'Bennett',highestCharacterDps:600,selectedCharacterDps:200,memberDps:{...memberDps,Nefer:200}}:{})}]}
}
class E{
 constructor(tag,text){this.text=text||'';this.children=[]}
 append(...nodes){this.children.push(...nodes)}
 get textContent(){return [this.text,...this.children.map(x=>x.textContent)].join(' ')}
}
function harness(){
 const storage=new Map(),h=vm.createContext({crypto:webcrypto,TextEncoder,structuredClone,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.map(x=>typeof x==='string'?x:x.key),fmt:String,el:(...args)=>new E(...args),nameOf:String,
  rotationEditor:()=>null,appendRotationCode:(node,r)=>node.append(new E('pre',r.body)),damageLeaderLabel:()=>new E('span','other'),
  window:{}})
 vm.runInContext([fragment('function completeTeamResultProof(','function finishTeamRunStatus('),fragment('function resultMetric(','function emptySearchStatus('),fragment('function createTeamTabResultCache(','// Team optimizer capability / no-op setting guards'),fragment('function validPeak(','function replayCard('),'this.create=createTeamTabResultCache;this.render=renderAlternatives;'].join('\n'),h);vm.runInContext(dict,h);return h
}
const out=()=>({results:[row()],otherCarryResults:[row(true)],meta:{roleTabsVersion:1,nativeRoundProof:true,objective:'average',rounds:2,targetLevel:100,targetResistance:.1,freezable:true,searchContext:{mode:'gear',locked:settings.locked,excluded:[]}}})
test('compacted measured history retains exact source alternatives and role, including after reload',async()=>{
 const h=harness(),cache=h.create();await cache.bindInventory(inv,'qa')
 const live=out(),id=cache.key({...settings,inventory:true},build);assert.ok(cache.remember(id,live,'average',['Bennett','Sucrose','Xingqiu']))
 const cached=cache.read(id);assert.equal(cached.meta.historyCompact,true)
 const restored=h.create();assert.ok(await restored.bindInventory(inv,'qa'))
 const archived=restored.read(restored.recent(build)[0].id)
 for(const snapshot of [cached,archived]){
  for(const k of ['results','otherCarryResults']){
   const saved=snapshot[k][0],alt=live[k][0].alternatives[0]
   assert.deepEqual(JSON.parse(JSON.stringify(saved.alternatives?.[0]??null)),alt)
   assert.match(h.render(saved.alternatives,'average',saved,{}).textContent,/nefer skill,attack:3;/)
  }
 }
 assert.equal(live.results[0].simulation.detail.temporary.length,250000)
})
test('oversized fallback retains the measured DPS, states how many source alternatives were omitted, and translates the warning',async()=>{
 const h=harness(),cache=h.create({maxEntryBytes:35000,maxBytes:70000})
 const live=out()
 for(const row of [live.results[0],live.otherCarryResults[0]])row.alternatives[0].body='nefer wait(1); '.repeat(900)
 const id=cache.key({...settings,inventory:true},build);assert.ok(cache.remember(id,live,'average',['Bennett','Sucrose','Xingqiu']))
 const cached=cache.read(id)
 for(const k of ['results','otherCarryResults']){
  const saved=cached[k][0];assert.equal(saved.simulation.dps,1000)
  assert.equal(saved.historyAlternativesOmitted,1)
 }
 assert.ok(h.window.GO_I18N_DICTIONARIES[0].patterns.some(([re])=>re.test('В истории не сохранено других ротаций: 1. Пересчитай для полного списка.')))
})
