import {webcrypto} from 'node:crypto';import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../../team-optimizer/app.js',import.meta.url),'utf8');
const dict=fs.readFileSync(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8');
const between=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i);return src.slice(i,j)};
class E{
 constructor(tag,text='',cls=''){this.tag=tag;this.text=text??'';this.cls=cls??'';this.children=[];this.attrs={};this.hidden=false;this.open=false}
 append(...n){this.children.push(...n)}
 replaceChildren(...n){this.children=[...n]}
 before(n){this.beforeNodes??=[];this.beforeNodes.push(n)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(){}
 remove(){this.removed=true}
 get textContent(){return this.text+this.children.map(x=>x.textContent??String(x)).join(' ')}
 set textContent(v){this.text=v;this.children=[]}
}
const members=['Lyney','Chevreuse','Fischl','Nicole'];
const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'254123',configSha256:'a'.repeat(64),failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[{index:0,markerTrials:96,combatTrials:96},{index:1,markerTrials:96,combatTrials:96}]};
const diagnostic={supported:true,dps:123456,iterations:96,method:'gcsim',rounds:2,seed:254123,roundProof:proof,duration:32};
const row=(diag=diagnostic)=>({members,assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'weapon-'+i,artifactIds:[null,null,null,null,null]}])),rotation:{kind:'curated',conditional:true,intendedSourceValid:false,requiredConstellations:{Chevreuse:4},unmetConstellations:[{character:'Chevreuse',current:3,required:4}],label:'Conditional source',body:'chevreuse burst,skill[hold=1]:2;',source:'https://db.kqm.gg/db/example'},conditional:true,intendedSourceValid:false,requiredConstellations:{Chevreuse:4},unmetConstellations:[{character:'Chevreuse',current:3,required:4}],simulation:{supported:false,conditional:true,intendedSourceValid:false,reasonCode:'conditional-source-unmet',requiredConstellations:{Chevreuse:4},unmetConstellations:[{character:'Chevreuse',current:3,required:4}],diagnostic:diag}});
function harness(){
 const ids=Object.fromEntries(['conditional-section','conditional-results','result-area','results','job-progress','result-coverage','show-more','save','carry'].map(id=>[id,new E('div')]));ids.carry.value='Lyney';
 const statuses=[];const storage=new Map();const el=(tag,text,cls)=>new E(tag,text,cls);const ctx=vm.createContext({
  crypto:webcrypto,TextEncoder,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},structuredClone,$:id=>ids[id],el,person:(k,t,c)=>el('span',k,c),nameOf:k=>k,fmt:n=>String(n),list:x=>Array.isArray(x)?x:[],memberKeys:r=>(r.members||[]).map(x=>typeof x==='string'?x:x.key),
  validPeak:s=>Number.isFinite(s?.cumulativePeak?.dps)&&Number.isFinite(s.cumulativePeak.atSeconds),
  caps:{supportedCarries:['Lyney'],engineCarries:['Lyney'],customRotation:true,conditionalCarryOptions:{Lyney:[{members,requiresConstellations:{Chevreuse:4}}]},simulationAvailable:true},
  inventory:{characters:members.map(key=>({key,constellation:key==='Chevreuse'?3:0}))},manualActive:()=>false,
  gearCard:(k)=>el('div','Conditional gear '+k),
  status:(text,bad)=>statuses.push({text,bad}),saveVisibleGoView:()=>{},dpsLabels:s=>el('span','Verified '+s.dps),otherDamageLeaderLabel:()=>null,renderSimplerRotation:()=>null,resultBody:()=>el('div','Normal body'),activeResultRole:null,activeResultMetric:null,lastResults:null,resultReplays:new Set()
 });
 vm.runInContext(between('function indexUiPhysicalItems(','function validateTeamInventory(')+'\n'+between('function abortResultReplays(','function prettySeconds(')+'\n'+between('const travelerLabels=','// GOOD stores a single physical Traveler')+'\n'+between('const supportsManual=','const manualActive=')+'\n'+between('function completeTeamResultProof(','function finishTeamRunStatus(')+'\n'+between('function appendRotationContext(','function appendRotationCode(')+'\n'+between('function resultMetric(','// Team optimizer recent calculations v1.')+'\nthis.api={render,validTeamSearchResponse,conditionalRows,historyConditionalRows,rankedResultGroups,carryMode,accountConditional,sourceSearchState};',ctx)
 return {ctx,api:ctx.api,ids,statuses,storage};
}
test('support gate allows only diagnostic chooser, not own constellation, and preserves automatic status',()=>{
 const {api,ctx}=harness();assert.equal(api.carryMode('Lyney'),'conditional');assert.equal(api.sourceSearchState('conditional'),true);
 ctx.inventory.characters[1].constellation=4;assert.equal(api.carryMode('Lyney'),'automatic');
 ctx.caps.conditionalCarryOptions.Lyney[0].requiresConstellations={Lyney:1,Chevreuse:5};assert.equal(api.carryMode('Lyney'),'manual');
});
test('conditional-only diagnostic and failure remain visible, separate from normal ranking',()=>{
 const {api,ids,statuses}=harness();const failure=row({supported:false,reason:'Required Burst missing'});
 const response={results:[],otherCarryResults:[],conditionalResults:[row(),failure],meta:{nativeRoundProof:true}};
 assert.equal(api.validTeamSearchResponse(response),true);api.render(response);
 assert.equal(ids['conditional-section'].hidden,false);assert.equal(ids['conditional-results'].children.length,2);
 const text=ids['conditional-results'].textContent;
 assert.match(text,/C3 → C4/);assert.match(text,/Требуется C4 для ротации/);assert.match(text,/123456 DPS/);assert.match(text,/Без DPS/);assert.match(text,/Required Burst missing/);
 assert.equal((text.match(/Conditional gear /g)||[]).length,4);
 assert.doesNotMatch(ids.results.textContent,/123456/);assert.equal(ids.save.hidden,false);assert.equal(statuses.at(-1).bad,undefined);assert.match(statuses.at(-1).text,/условные ротации/);
 assert.equal(api.rankedResultGroups(response).length,0);assert.equal(api.rankedResultGroups(response,'other').length,0);
});
test('mixed ordinary result remains ranked; conditional rows never cross ranking lanes',()=>{
 const {api,ids}=harness();const normal={members,simulation:{...diagnostic,dps:1000,memberDps:{Lyney:800,Chevreuse:50,Fischl:100,Nicole:50}}};
 const mixed={results:[normal],otherCarryResults:[],conditionalResults:[row()]};
 assert.equal(api.validTeamSearchResponse(mixed),true);api.render(mixed);
 assert.match(ids.results.textContent,/Verified 1000/);assert.doesNotMatch(ids.results.textContent,/123456/);
 assert.equal(api.rankedResultGroups(mixed).length,1);
 assert.equal(api.validTeamSearchResponse({results:[row()]}),false);
 api.render({results:[normal]});assert.equal(ids['conditional-section'].hidden,true);assert.equal(ids['conditional-results'].children.length,0);
});
test('history only accepts strict nested diagnostic proof, support-only gate, at most ten',()=>{
 const {api}=harness();
 const failed=row({supported:false,reason:'cap'}),bad=row({...diagnostic,roundProof:{...proof,complete:false}}),own=row();
 own.unmetConstellations=[{character:'Lyney',current:0,required:1}];
 assert.equal(api.conditionalRows({conditionalResults:[own]}).length,0);
 assert.equal(api.historyConditionalRows({conditionalResults:[failed,bad,own,row()]}).length,1);
 assert.equal(api.historyConditionalRows({conditionalResults:Array(12).fill(row())}).length,10);
 assert.match(src,/if\(!hasMeasured&&!conditionalRows\(out\)\.length&&teamResultCache\.read\(requestKey\)\)/);
});
test('EN strings and dynamic required constellation translation available',()=>{
 const window={};vm.runInNewContext(dict,{window});const d=window.GO_I18N_DICTIONARIES[0];
 assert.equal(d.exact['Условный DPS на текущих созвездиях:'],'Conditional DPS at current constellations:');
 assert.equal(d.exact['Условные ротации'],'Conditional rotations');
 const rule=d.patterns.find(([p])=>p.test('Требуется C4 для ротации'));assert.ok(rule);assert.equal('Требуется C4 для ротации'.replace(...rule),'Requires C4 for this rotation');
});

test('large conditional-only history compacts and restores without losing envelope or nested proof',async()=>{
 const {ctx,api,storage}=harness();const build='test|native-round-proof-v1';const inv={characters:members.map(key=>({key})),artifacts:[],weapons:members.map((k,i)=>({id:'weapon-'+i,key:'MagicGuide'}))};
 const cacheCode=between('function createTeamTabResultCache(', '// Team optimizer capability / no-op setting guards');
 vm.runInContext(cacheCode+'\nthis.create=createTeamTabResultCache;',ctx);
 const cache=ctx.create();await cache.bindInventory(inv,'standalone-inventory:test');
 const testRow=row({...diagnostic,detail:{data:'x'.repeat(120000)}});
 const res={results:[],conditionalResults:[testRow],meta:{nativeRoundProof:true,objective:'average'}};
 const key=cache.key({carry:'Lyney',inventory:true,objective:'average'},build);
 assert.equal(cache.remember(key,res,'average',['','','']),true);
 const saved=cache.read(key);assert.equal(saved.meta.historyCompact,true);assert.equal(saved.results.length,0);
 const r=saved.conditionalResults[0];assert.equal(r.simulation.reasonCode,'conditional-source-unmet');assert.deepEqual(r.simulation.requiredConstellations,r.requiredConstellations);assert.deepEqual(r.rotation.unmetConstellations,r.unmetConstellations);assert.equal(r.simulation.diagnostic.roundProof.complete,true);
 assert.equal(r.simulation.dps,undefined);assert.equal(api.historyConditionalRows(saved).length,1);
 const second=ctx.create();assert.equal(await second.bindInventory(inv,'standalone-inventory:test'),true);const hydrated=second.read(second.recent(build)[0].id);assert.equal(hydrated.conditionalResults.length,1);assert.equal(api.historyConditionalRows(hydrated).length,1);
});
test('malformed diagnostic proof cannot display a number; omitted profiles warning remains visible',()=>{
 const {api,ids}=harness()
 const bad=row({...diagnostic,dps:987654,roundProof:{...proof,complete:false}})
 api.render({results:[],otherCarryResults:[],conditionalResults:[bad],meta:{nativeRoundProof:true,conditionalUncomputed:3}})
 assert.doesNotMatch(ids['conditional-results'].textContent,/987654/)
 assert.match(ids['conditional-results'].textContent,/Без DPS/)
 assert.match(ids['conditional-results'].textContent,/Не рассчитано из-за лимита проверки: 3/)
})
