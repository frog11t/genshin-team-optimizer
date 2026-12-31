import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const dict=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8')
const fragment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const members=['YaeMiko','Bennett','Fischl','Chevreuse'],unmet=[{character:'Chevreuse',current:0,required:4}],required={Chevreuse:4},weapons=['TheWidsith','FavoniusSword','AquaSimulacra','DialoguesOfTheDesertSages']
const slots=['flower','plume','sands','goblet','circlet']
const inventory={weapons:members.map((k,i)=>({key:weapons[i],id:'weapon-'+i,level:90,ascension:6,refinement:1,location:k})),
 artifacts:members.flatMap((k,i)=>slots.map((slotKey,j)=>({id:'art-'+i+'-'+j,slotKey,setKey:'NoblesseOblige',mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],rarity:5,level:20,substats:[],location:k})))}
class E{
 constructor(tag,text,cls){this.cls=cls;this.text=text||'';this.children=[]}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(){this.children=[]}
 get textContent(){return [this.text,...this.children.map(x=>x.textContent)].join(' ')}
 walk(){return [this,...this.children.flatMap(n=>n.walk())]}
}
const proof={schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'1',configSha256:'a'.repeat(64),
 failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}
function row(){
 return {members,conditional:true,intendedSourceValid:false,requiredConstellations:required,unmetConstellations:unmet,
  assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:inventory.weapons[i].id,weapon:inventory.weapons[i],artifactIds:slots.map((s,j)=>'art-'+i+'-'+j),artifacts:Object.fromEntries(slots.map((s,j)=>[s,inventory.artifacts[i*5+j]]))}])),
  rotation:{kind:'curated',id:'source-guide-yae-db-0q-fischl-chev',label:'source',members,body:'yaemiko skill:3;',conditional:true,intendedSourceValid:false,unmetConstellations:unmet,requiredConstellations:required},
  simulation:{supported:false,conditional:true,intendedSourceValid:false,reasonCode:'conditional-source-unmet',requiredConstellations:required,unmetConstellations:unmet,diagnostic:{supported:true,method:'gcsim',dps:10586,iterations:96,rounds:2,seed:1,roundProof:proof,memberDps:{YaeMiko:5000,Bennett:1000,Fischl:4500,Chevreuse:86}}}}
}
function harness(){
 const nodes={'conditional-section':new E('section'),'conditional-results':new E('div')},h=vm.createContext({inventory,list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.map(x=>typeof x==='string'?x:x.key),fmt:String,el:(...args)=>new E(...args),person:k=>new E('span',k),weaponIcon:()=>new E('i'),relicIcon:()=>new E('i'),artifactRvPanel:()=>null,$:k=>nodes[k],window:{}})
 vm.runInContext([fragment('const statNames =','const searchNameOf='),fragment('const teamInventoryBounds=','function finishTeamRunStatus('),fragment('function offSetUpgradeView','function appendRotationCode'),fragment('function renderConditionalResults(','function render(out)'),'this.render=renderConditionalResults;'].join('\n'),h);vm.runInContext(dict,h);return {h,nodes}
}
const notice='Экипировка условного расчёта'
test('conditional C0→C4 diagnosis discloses actual four loadouts, including personal DPS, but remains explicitly unranked',()=>{
 const {h,nodes}=harness(),r=row(),before=JSON.stringify(r)
 assert.ok(h.render({conditionalResults:[r],meta:{}}))
 const body=nodes['conditional-results'],text=body.textContent
 assert.match(text,/C0 → C4/);assert.match(text,/10586 DPS/)
 assert.ok(text.includes(notice))
 assert.match(text,/Личный DPS: 5000/)
 assert.match(text,/Диалог пустынных мудрецов R1/)
 assert.match(text,/Цветок.*Церемония древней знати/)
 assert.equal(body.walk().filter(n=>n.cls==='char').length,4)
 assert.ok(!body.walk().some(n=>n.cls==='cross-compare-pin-actions'))
 assert.equal(JSON.stringify(r),before)
 assert.ok(h.window.GO_I18N_DICTIONARIES[0].exact[notice])
})
test('failed proof or ambiguous same physical weapon gives no claimed diagnosis loadout',()=>{
 const {h,nodes}=harness()
 for(const change of [r=>r.simulation.diagnostic.roundProof={...proof,complete:false},r=>r.assignments.Chevreuse.weaponId=r.assignments.YaeMiko.weaponId,r=>delete r.assignments.Bennett]){
  const r=row();change(r);h.render({conditionalResults:[r],meta:{}})
  assert.ok(!nodes['conditional-results'].textContent.includes(notice))
  assert.ok(!nodes['conditional-results'].walk().some(n=>n.cls==='char'))
 }
})
