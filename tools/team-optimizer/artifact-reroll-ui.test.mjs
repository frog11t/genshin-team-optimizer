import test from 'node:test'
import assert from 'node:assert/strict'
import { rerollAssignment, rerollCandidateList, makeArtifactRerollRequest, verifiedRerollReceipt, rerollRange, createArtifactRerollUI } from '../../team-optimizer/artifact-reroll-ui.mjs'

const members=['Mitya','YaeMiko','Odette','Danica'],slots=['flower','plume','sands','goblet','circlet']
const artifact=(id,slot='flower',level=20,rarity=5)=>({id,slotKey:slot,setKey:'Tracker',mainStatKey:slot==='flower'?'hp':'atk_',rarity,level,
 substats:[{key:'critRate_',value:10.5},{key:'critDMG_',value:21},{key:'enerRech_',value:11},{key:'eleMas',value:22}]})
const proof=(rounds=4,seed=254123)=>({schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:String(seed),configSha256:'a'.repeat(64),failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:Array.from({length:rounds},(_,index)=>({index,markerTrials:96,combatTrials:96}))})
function fixture(){
 const arts=new Map(),weapons=new Map(),assignments={}
 for(const k of members){
  const weaponId='w-'+k;weapons.set(weaponId,{id:weaponId})
  assignments[k]={weaponId,artifactIds:slots.map((s)=>{const id=k+'-'+s;arts.set(id,artifact(id,s));return id})}
 }
 arts.set('alt',artifact('alt'));arts.set('low',artifact('low','flower',19));arts.set('four',artifact('four','flower',20,4))
 const inventory={characters:members.map(key=>({key})),artifacts:[...arts.values()],weapons:[...weapons.values()]}
 const row={members:[...members],assignments,rotation:{id:'sourced-test',members:[...members],body:'mitya skill;'},simulation:{supported:true,iterations:96,dps:50000,rounds:4,seed:254123,roundProof:proof(),targetLevel:95,targetResistance:.1,freezable:false}}
 return {inventory,row,indexes:{artifacts:arts,weapons}}
}
const form={budget:2,pityProgress:5,rerollObjective:'character',objectiveCharacter:'Mitya',candidateScope:'equipped',deep:false}
const build=({row,inventory},extras={})=>makeArtifactRerollRequest({row,inventory,form:{...form,...extras}})
test('reroll must use exact physical gear and a measured non-conditional four-member result',()=>{
 const f=fixture(),gear=rerollAssignment(f.row)
 assert.equal(gear.Mitya.artifactIds.length,5);assert.equal(gear.Mitya.weaponId,'w-Mitya')
 assert.equal(rerollAssignment({...f.row,conditional:true}),null)
 assert.equal(rerollAssignment({...f.row,simulation:{...f.row.simulation,iterations:32}}),null)
 assert.equal(rerollAssignment({...f.row,rotation:null}),null)
 assert.equal(rerollAssignment({...f.row,simulation:{...f.row.simulation,roundProof:proof(3)}}),null)
 assert.equal(rerollAssignment({...f.row,simulation:{...f.row.simulation,roundProof:{complete:true}}}),null)
 f.row.assignments.YaeMiko.artifactIds[0]='Mitya-flower'
 assert.equal(rerollAssignment(f.row),null)
})
test('candidate list includes only legal artifacts, alternate same set/main/slot and never borrows an assigned artifact',()=>{
 const f=fixture(),equipped=rerollCandidateList(f.row,f.indexes),compatible=rerollCandidateList(f.row,f.indexes,'compatible')
 assert.equal(equipped.length,20);assert.equal(compatible.length,24)
 assert.ok(compatible.filter(x=>x.id==='alt').every(x=>!x.assigned&&x.cost===1))
 assert.ok(!compatible.some(x=>x.id==='low'||x.id==='four'))
 assert.ok(compatible.every(x=>x.id!=='YaeMiko-flower'||x.member==='YaeMiko'))
})
test('request uses average native DPS and immutable assignment, objective, budget, pity and explicit pair',()=>{
 const f=fixture(),before=JSON.stringify(f),c=rerollCandidateList(f.row,f.indexes).find(x=>x.id==='Mitya-flower')
 const r=makeArtifactRerollRequest({row:f.row,inventory:f.inventory,form:{...form,lockedPair:['critRate_','critDMG_'],deep:true},candidate:c})
 assert.equal(r.carry,'Mitya');assert.equal(r.customRotation.baseId,'sourced-test');assert.equal(r.objective,'average')
 assert.equal(r.targetLevel,95);assert.equal(r.targetResistancePct,10);assert.equal(r.rounds,4);assert.equal(r.freezable,false)
 assert.equal(r.objectiveCharacter,'Mitya');assert.equal(r.budget,2);assert.equal(r.pityProgress,5);assert.equal(r.candidateMember,'Mitya')
 assert.equal(r.candidateArtifactId,'Mitya-flower');assert.deepEqual(r.lockedPair,['critRate_','critDMG_']);assert.equal(r.deep,true)
 assert.equal(JSON.stringify(f),before)
 assert.throws(()=>build(f,{pityProgress:18}));assert.throws(()=>build(f,{budget:0}));assert.throws(()=>build(f,{objectiveCharacter:'Unknown'}))
 assert.throws(()=>makeArtifactRerollRequest({row:f.row,inventory:f.inventory,form:{...form,lockedPair:['critRate_','critRate_']},candidate:c}))
})
function response(request){
 const score=request.rerollObjective==='team'?50000:25000
 return {supported:true,objective:{mode:request.rerollObjective,character:request.objectiveCharacter},
  baseline:{score,dps:50000,memberDps:{Mitya:25000,YaeMiko:15000,Odette:5000,Danica:5000},rounds:4,iterations:96,roundProof:proof()},
  meta:{rounds:4,objective:'average',targetLevel:95,targetResistance:.1,freezable:false,members,seed:254123,nativeRoundProof:true},
  coverage:{eligibleArtifacts:20,screenedArtifacts:20,screenedPairs:120,nativeOutcomeEvaluations:12,nativeLimit:25,incomplete:true},
  recommendations:[{member:'Mitya',artifactId:'Mitya-flower',slotKey:'flower',setKey:'Tracker',mainStatKey:'hp',cost:1,
    selectedStats:['critRate_','critDMG_'],currentSubstats:artifact('x').substats,status:'partial',pity:{guaranteed:3,nextProgress:6},
    expectedGain:{min:50,max:90},gainPerDust:{min:50,max:90},expectedScore:{min:score+50,max:score+90},improvementProbability:{min:.25,max:.4},
    sampleCount:8,unknownCount:1,unknownProbability:{min:.125,max:.125},example:{substats:artifact('x').substats,score:score+100,gain:100}}]}
}
test('receipt must prove matching average objective and native baseline, ranges never invent numeric values',()=>{
 const f=fixture(),r=build(f),good=response(r)
 assert.ok(verifiedRerollReceipt(good,r))
 assert.equal(verifiedRerollReceipt({...good,meta:{...good.meta,targetLevel:100}},r),null)
 assert.equal(verifiedRerollReceipt({...good,baseline:{...good.baseline,score:999}},r),null)
 assert.equal(verifiedRerollReceipt({...good,baseline:{...good.baseline,roundProof:null}},r),null)
 assert.equal(verifiedRerollReceipt({...good,baseline:{...good.baseline,roundProof:{complete:true}}},r),null)
 assert.equal(verifiedRerollReceipt({...good,baseline:{...good.baseline,roundProof:proof(3)}},r),null)
 assert.equal(verifiedRerollReceipt({...good,baseline:{...good.baseline,roundProof:proof(4,254124)}},r),null)
 const broken=proof();broken.rounds[3].combatTrials=95
 assert.equal(verifiedRerollReceipt({...good,baseline:{...good.baseline,roundProof:broken}},r),null)
 assert.equal(rerollRange({min:.25,max:.4},{percent:true}),'25% — 40%')
 assert.equal(rerollRange({min:50,max:90},{sign:true}),'+50 — +90')
 assert.equal(rerollRange(null),'не определено')
 assert.equal(rerollRange({min:0,max:2},{percent:true}),'не определено')
})
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.hidden=false;this.open=false;this.value='';this.textContent='';this.attrs={};this.classList={add:()=>{}};this.events={};this.isConnected=true}
 append(...children){for(const child of children){if(this.tagName==='select'&&!this.children.length)this.value=child.value;this.children.push(child)}}
 replaceChildren(...c){this.children=[];this.append(...c)}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.events[k]=fn}
 querySelector(tag){return this.children.find(x=>x.tagName===tag)}
 get options(){return this.children}
 focus(){}
 scrollIntoView(){}
}
const find=(n,p)=>p(n)?n:n.children?.map(c=>find(c,p)).find(Boolean)
const flatten=n=>[n.textContent,...(n.children||[]).map(flatten)].join(' ')
function harness(f){
 const doc={createElement:tag=>new Element(tag)}
 const section=doc.createElement('details'),content=doc.createElement('div');section.append(doc.createElement('summary'),content)
 doc.getElementById=id=>id==='artifact-reroll-content'?content:null
 const pending=[],active=new Set()
 const ui=createArtifactRerollUI({section,document:doc,getInventory:()=>f.inventory,getRequestInventory:()=>f.inventory,getIndexes:()=>f.indexes,nameOf:k=>k,statName:k=>k,setName:k=>k,slotName:k=>k,relicIcon:()=>new Element('img'),available:()=>true,canRun:()=>active.size===0,isFresh:()=>true,
  begin:c=>active.add(c),end:c=>active.delete(c),
  scoreFetch:(url,options)=>new Promise(resolve=>pending.push({url,options,resolve}))})
 return {ui,section,content,pending,active}
}
test('visible result panel aborts stale requests on selecting another row and renders measured partial results without mutating the inventory',async()=>{
 const f=fixture(),before=JSON.stringify(f.inventory),h=harness(f)
 assert.equal(h.ui.setRow(f.row,{},true),true);assert.equal(h.section.hidden,false)
 const first=find(h.content,e=>e.tagName==='button'&&e.textContent==='Найти лучшие рероллы')
 const stale=first.onclick()
 assert.equal(h.pending.length,1);assert.equal(h.pending[0].url,'/api/team-optimizer/artifact-reroll');assert.equal(h.active.size,1)
 h.ui.setRow({...f.row},{});assert.equal(h.pending[0].options.signal.aborted,true)
 const payload0=JSON.parse(h.pending[0].options.body)
 h.pending[0].resolve({ok:true,headers:{get:()=> 'application/json'},json:async()=>response(payload0)})
 await stale
 assert.ok(!flatten(h.content).includes('Проверка завершена.'))
 const now=find(h.content,e=>e.tagName==='button'&&e.textContent==='Найти лучшие рероллы')
 const run=now.onclick();assert.equal(h.pending.length,2)
 const payload=JSON.parse(h.pending[1].options.body)
 h.pending[1].resolve({ok:true,headers:{get:()=> 'application/json'},json:async()=>response(payload)})
 await run
 assert.match(flatten(h.content),/Проверка завершена/)
 assert.match(flatten(h.content),/25% — 40%/)
 assert.match(flatten(h.content),/Неполная проверка/)
 assert.match(flatten(h.content),/Пример измеренного реролла/)
 assert.equal(JSON.stringify(f.inventory),before);assert.equal(h.active.size,0)
 h.ui.clear();assert.equal(h.section.hidden,true);assert.equal(h.content.children.length,0)
})
test('session settings persist only for the same imported inventory and manual picks obey budget and distinct pair',()=>{
 const f=fixture(),h=harness(f),control=type=>find(h.content,e=>e.tagName==='input'&&e.type===type),pity=()=>find(h.content,e=>e.tagName==='input'&&e.max==='17')
 h.ui.setRow(f.row)
 control('number').value='8';control('number').events.input();pity().value='17';pity().events.input();control('checkbox').checked=true;control('checkbox').events.change()
 h.ui.setRow({...f.row})
 assert.equal(control('number').value,'8');assert.equal(pity().value,'17');assert.equal(control('checkbox').checked,true)
 f.inventory={...f.inventory}
 h.ui.setRow({...f.row});assert.equal(control('number').value,'1');assert.equal(pity().value,'0');assert.equal(control('checkbox').checked,false)
 const candidate=rerollCandidateList(f.row,f.indexes).find(x=>x.id==='Mitya-sands')
 assert.throws(()=>makeArtifactRerollRequest({row:f.row,inventory:f.inventory,form:{...form,budget:1},candidate}),/не хватает пыли/)
 assert.throws(()=>makeArtifactRerollRequest({row:f.row,inventory:f.inventory,form:{...form,lockedPair:['critRate_','atk_']},candidate}),/существующих сабстата/)
})

test('an unpriced or unverified pair does not show fabricated gain and exposes missing GOOD provenance',async()=>{
 const f=fixture(),h=harness(f);h.ui.setRow(f.row)
 const run=find(h.content,e=>e.tagName==='button'&&e.textContent==='Найти лучшие рероллы').onclick()
 const payload=JSON.parse(h.pending[0].options.body),data=response(payload)
 Object.assign(data.recommendations[0],{status:'partial',sampleCount:0,expectedGain:undefined,requiresInGameVerification:true,reason:'Не хватает исходных данных.'})
 h.pending[0].resolve({ok:true,headers:{get:()=> 'application/json'},json:async()=>data});await run
 assert.match(flatten(h.content),/Пару допстатов проверьте в игре/)
 assert.match(flatten(h.content),/Не хватает исходных данных/)
 assert.doesNotMatch(flatten(h.content),/Ожидаемая прибавка DPS|Пример измеренного реролла/)
})
