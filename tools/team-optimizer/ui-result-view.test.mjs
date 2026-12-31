import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const fragment=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
class E{
 constructor(tag,text='',cls=''){this.tag=tag;this.text=text??'';this.cls=cls??'';this.children=[];this.attrs={};this.hidden=false;this.open=false;this.beforeNodes=[]}
 append(...n){this.children.push(...n)}
 replaceChildren(...n){this.children=[...n]}
 before(n){this.beforeNodes.push(n)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(){}
 remove(){this.removed=true}
 focus(){}
 click(){this.onclick?.()}
 walk(){return [this,...this.children.flatMap(x=>x.walk()),...this.beforeNodes.flatMap(x=>x.walk())].filter(x=>!x.removed)}
 get textContent(){return this.text+' '+this.children.map(x=>x.textContent).join(' ')}
 set textContent(v){this.text=v;this.children=[]}
}
const members=['SangonomiyaKokomi','Furina','Fischl','Durin']
const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'1',configSha256:'a'.repeat(64),failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},
 rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}
function row({main=false,peak=42000}={}){
 const memberDps=main?{SangonomiyaKokomi:20000,Furina:9000,Fischl:6000,Durin:5000}:{SangonomiyaKokomi:7915,Furina:8000,Fischl:9315,Durin:12942}
 return {members,rotation:{id:main?'main':'other'},simulation:{method:'gcsim',supported:true,iterations:96,rounds:2,dps:Object.values(memberDps).reduce((s,x)=>s+x,0),memberDps,seed:1,roundProof:proof,cumulativePeak:{dps:peak,atSeconds:20}},
  ...(main?{}:{rankedCarryRole:'other',highestDpsCharacter:'Durin',selectedCharacterDps:7915,highestCharacterDps:12942})}
}
const out=(main=false)=>({results:main?[row({main:true})]:[],otherCarryResults:[row()],meta:{nativeRoundProof:true,roleTabsVersion:1,objective:'average'}})
function harness(){
 const ids=Object.fromEntries(['conditional-section','conditional-results','result-area','results','job-progress','result-coverage','show-more','save','carry'].map(id=>[id,new E('div')]))
 const el=(...args)=>new E(...args),lookup=id=>ids[id]??ids.results.beforeNodes.flatMap(x=>x.walk()).find(x=>x.id===id&&!x.removed)
 const h=vm.createContext({$:lookup,el,person:(k,t,c)=>el('span',k,c),fmt:String,nameOf:String,list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.slice(),validPeak:s=>Number.isFinite(s?.cumulativePeak?.dps)&&Number.isFinite(s.cumulativePeak.atSeconds),
  status(){},saveVisibleGoView(){},dpsLabels:s=>el('span','Measured '+s.dps),otherDamageLeaderLabel:()=>null,renderSimplerRotation:()=>null,resultBody:()=>el('div','build'),activeResultRole:null,activeResultMetric:null,lastResults:null,teamRenderedKey:'exact-a',resultReplays:new Set(),liveReplays:new Set()})
 vm.runInContext([fragment('function abortResultReplays(','function prettySeconds('),fragment('function completeTeamResultProof(','function finishTeamRunStatus('),fragment('function resultMetric(','// Team optimizer recent calculations v1.'),'this.render=render;'].join('\n'),h)
 const find=key=>lookup(key)
 return {h,ids,find}
}
test('strict other-only result opens its populated tab, rather than an empty main view',()=>{
 const {h,ids,find}=harness();h.render(out())
 assert.equal(h.activeResultRole,'other')
 assert.equal(find('result-role-other').attrs['aria-selected'],'true')
 assert.equal(find('result-role-main').attrs['aria-selected'],'false')
 assert.match(ids.results.textContent,/Measured 38172/)
})
test('role and metric are remembered on repeated exact request, not carried across different request keys',()=>{
 const {h,find}=harness();h.render(out(true))
 assert.equal(h.activeResultRole,'main')
 find('result-role-other').click()
 const ranking=find('result-ranking')
 ranking.walk().find(x=>x.cls==='result-ranking-button'&&x.text.includes('Пиковый')).click()
 assert.equal(h.activeResultRole,'other');assert.equal(h.activeResultMetric,'peak')
 h.render(out(true))
 assert.equal(h.activeResultRole,'other');assert.equal(h.activeResultMetric,'peak')
 h.teamRenderedKey='different-b';h.render(out(true))
 assert.equal(h.activeResultRole,'main');assert.equal(h.activeResultMetric,'average')
 h.teamRenderedKey='exact-a';h.render(out(true))
 assert.equal(h.activeResultRole,'other');assert.equal(h.activeResultMetric,'peak')
 // If a role no longer contains a measured team, prefer the nonempty one;
 // don't show an empty tab by default after a new measurement.
 h.render({results:[row({main:true})],otherCarryResults:[],meta:{objective:'average',roleTabsVersion:1,nativeRoundProof:true}})
 assert.equal(h.activeResultRole,'main')
})

test('role switch, metric switch and new render abort old result-card replays but preserve form guide',()=>{
 const {h,find}=harness();h.render(out(true))
 const form=new AbortController();h.liveReplays.add(form)
 const active=()=>{const c=new AbortController();h.resultReplays.add(c);h.liveReplays.add(c);return c}
 const a=active();find('result-role-other').click();assert.equal(a.signal.aborted,true);assert.equal(form.signal.aborted,false)
 const b=active();find('result-ranking').walk().find(x=>x.cls==='result-ranking-button'&&x.text.includes('Пиковый')).click();assert.equal(b.signal.aborted,true);assert.equal(form.signal.aborted,false)
 const c=active();h.render(out(true));assert.equal(c.signal.aborted,true);assert.equal(form.signal.aborted,false)
})
