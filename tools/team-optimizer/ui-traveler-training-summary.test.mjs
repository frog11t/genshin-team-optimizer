import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {travelerTrainingInventory} from '../../libs/gi/team-optimizer-core/good-character-identity.mjs'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const dict=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8')
const slice=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
class E{
 constructor(tag,text='',cls=''){this.tag=tag;this.text=text??'';this.cls=cls;this.children=[];this.attrs={};this.hidden=false;this.open=false;this.beforeNodes=[]}
 append(...n){this.children.push(...n)} replaceChildren(...n){this.children=n} before(n){this.beforeNodes.push(n)}
 setAttribute(k,v){this.attrs[k]=String(v)} removeAttribute(k){delete this.attrs[k]}
 addEventListener(){} remove(){this.removed=true}
 get textContent(){return this.text+' '+this.children.map(n=>n.textContent??'').join(' ')} set textContent(v){this.text=v;this.children=[]}
 walk(){return [this,...this.children.flatMap(n=>n.walk()),...this.beforeNodes.flatMap(n=>n.walk())].filter(n=>!n.removed)}
}
function harness(){
 const ids=Object.fromEntries(['conditional-section','conditional-results','result-area','results','job-progress','result-coverage','show-more','save','carry'].map(id=>[id,new E('div')]))
 const el=(...args)=>new E(...args),$=id=>ids[id]??ids.results.beforeNodes.flatMap(n=>n.walk()).find(n=>n.id===id&&!n.removed)
 const ctx=vm.createContext({$,el,person:(k,t,c)=>el('span',k,c),nameOf:String,fmt:String,list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.slice(),
  validPeak:s=>Number.isFinite(s?.cumulativePeak?.dps)&&Number.isFinite(s.cumulativePeak.atSeconds),window:{},resultReplays:new Set(),teamRenderedKey:'exact-fixture',
  status(){},saveVisibleGoView(){},dpsLabels:s=>el('span','Measured '+s.dps),otherDamageLeaderLabel:()=>null,renderSimplerRotation:()=>null,resultBody:()=>el('div','gear detail'),gearCard:()=>el('div','gear card'),activeResultRole:null,activeResultMetric:null,lastResults:null})
 vm.runInContext([
  slice('const travelerLabels=','// GOOD stores a single physical Traveler'),
  slice('const travelerTrainingNotice=','const nameOf ='),
  slice('function abortResultReplays(','function prettySeconds('),
  slice('function completeTeamResultProof(','function finishTeamRunStatus('),
  slice('function appendRotationContext(','function appendRotationCode('),
  slice('function resultMetric(','// Team optimizer recent calculations v1.'),
  'this.render=render'
 ].join('\n'),ctx);vm.runInContext(dict,ctx)
 return {ctx,ids}
}
const training={character:'TravelerCryo',constellation:6,baseTalents:[9,9,9],unlockedElements:7,storyRewards:['sumeru','skirk','true-moon'],weapon:{key:'FavoniusSword',level:90,refinement:5}}
const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'254123',configSha256:'a'.repeat(64),failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}
function sim(members,main=true){
 const leader=main?members[0]:members[1]
 return {method:'gcsim',supported:true,iterations:96,rounds:2,seed:254123,roundProof:structuredClone(proof),dps:10000,duration:40,targetLevel:100,targetResistance:.1,cumulativePeak:{dps:11000,atSeconds:20},
  memberDps:Object.fromEntries(members.map(k=>[k,k===leader?7000:1000])),travelerTraining:structuredClone(training)}
}
function ranked(main=true){
 const members=['YumemizukiMizuki','TravelerCryo','Anastasya','Odette'],simulation=sim(members,main)
 const row={members,rotation:{id:'fixture'},simulation,...(main?{}:{rankedCarryRole:'other',highestDpsCharacter:'TravelerCryo',selectedCharacterDps:1000,highestCharacterDps:7000})}
 return {results:main?[row]:[],otherCarryResults:main?[]:[row],meta:{nativeRoundProof:true,roleTabsVersion:1,objective:'average'}}
}
function conditional(){
 const members=['TravelerCryo','Alyosha','Escoffier','Sucrose']
 const inv={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:[]}
 const rotation=conditionalBuiltinRotations(travelerTrainingInventory(inv),members).find(p=>p.id==='source-cmc-alyosha-esco-suc-q-kqm')
 assert.ok(rotation,'real registered CMC source with Alyosha prerequisite')
 const flags={conditional:true,intendedSourceValid:false,requiredConstellations:rotation.requiredConstellations,unmetConstellations:rotation.unmetConstellations}
 return {results:[],otherCarryResults:[],meta:{nativeRoundProof:true,roleTabsVersion:1,objective:'average'},conditionalResults:[{
  members,rotation,...flags,assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}])),
  simulation:{supported:false,...flags,reasonCode:'conditional-source-unmet',diagnostic:sim(members)}
 }]}
}
const badges=node=>node.walk().filter(n=>n.cls.includes('traveler-training-badge'))
for(const main of [true,false])test('measured '+(main?'main':'other')+' roster shows a training badge inside the visible Traveler member',()=>{
 const {ctx,ids}=harness();ctx.render(ranked(main))
 const summary=ids.results.children[0].children[0]
 const tagged=summary.walk().find(n=>n.cls==='party-member'&&n.text==='TravelerCryo')
 assert.ok(tagged)
 assert.equal(badges(summary).length,1)
 assert.equal(badges(tagged).length,1)
 assert.match(badges(tagged)[0].title,/C6.*9\/9\/9/)
 assert.match(summary.textContent,/Measured 10000/)
})
test('conditional CMC diagnostic states training assumption alongside real Alyosha C0→C2 requirement',()=>{
 const {ctx,ids}=harness();ctx.render(conditional())
 const summary=ids['conditional-results'].children[0].children[0],text=summary.textContent
 assert.match(text,/C0 → C2/);assert.match(text,/Требуется C2 для ротации/)
 assert.match(text,/10000 DPS/);assert.match(text,/Условный DPS с моделью Путешественника C6/)
 assert.doesNotMatch(text,/Условный DPS на текущих созвездиях:/)
 assert.equal(badges(summary).length,1)
 assert.match(ids['conditional-results'].textContent,/Остальные герои на текущих созвездиях/)
})
test('missing or malformed training markers and incomplete diagnostic receipts do not invent a summary badge',()=>{
 const {ctx,ids}=harness()
 for(const marker of [undefined,{...training,character:'Furina'},{...training,baseTalents:[9,8,9]}]){
  const out=ranked();out.results[0].simulation.travelerTraining=marker;ctx.render(out)
  assert.equal(badges(ids.results).length,0)
 }
 const out=conditional();out.conditionalResults[0].simulation.diagnostic.roundProof.qualifiedTrials=95;ctx.render(out)
 assert.equal(badges(ids['conditional-results']).length,0)
 assert.doesNotMatch(ids['conditional-results'].textContent,/10000 DPS/)
 assert.match(ids['conditional-results'].textContent,/C0 → C2/)
})
test('visible training badge and conditional caveat have English translations',()=>{
 const {ctx}=harness(),map=ctx.window.GO_I18N_DICTIONARIES[0].exact
 assert.match(map['Модель C6']??'',/C6/)
 assert.match(map['Условный DPS с моделью Путешественника C6:']??'',/Traveler.*C6/)
})
