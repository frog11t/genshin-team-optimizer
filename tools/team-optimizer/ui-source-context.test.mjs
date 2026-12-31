import {mizukiPremiumRow} from '../../libs/gi/team-optimizer-core/sourced-mizuki-premium.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {honorSourceId} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor.mjs'
import {honorNoDanicaRow} from '../../libs/gi/team-optimizer-core/sourced-anastasya-yae-alyosha.mjs'
import {mityaLoveRows} from '../../libs/gi/team-optimizer-core/sourced-mitya-love.mjs'
import {vesnaLoveRow} from '../../libs/gi/team-optimizer-core/sourced-vesna-love.mjs'
import {stellarSupportViews} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {mizukiLoveId} from '../../libs/gi/team-optimizer-core/sourced-mizuki-love.mjs'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const dict=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8')
const fragment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
class E{
 constructor(tag,text,cls){this.tag=tag;this.text=text||'';this.cls=cls;this.children=[];this.attrs={}}
 append(...n){this.children.push(...n)}
 setAttribute(k,v){this.attrs[k]=v}
 replaceChildren(){this.children=[]}
 get textContent(){return [this.text,...this.children.map(n=>n.textContent)].join(' ')}
 walk(){return [this,...this.children.flatMap(n=>n.walk())]}
}
const fixtures=[
 [['Anastasya','Danica','YaeMiko','Odette'],'source-'+honorSourceId],
 [['Danica','Odette','YaeMiko','Escoffier'],'source-danica-cleaner-deferred-purge-odette-yae-escoffier'],
 [['YumemizukiMizuki','Anastasya','TravelerCryo','Diona'],'source-'+mizukiLoveId],
 ...[...mityaLoveRows,vesnaLoveRow,honorNoDanicaRow,mizukiPremiumRow,...stellarSupportViews].map(r=>[r.members,'source-'+r.id,r.requiresConstellations??{}])
]
const inventory=(members,cs={})=>({characters:members.map(key=>({key,level:90,constellation:cs[key]??0,ascension:6,talent:{auto:9,skill:9,burst:9}}))})
function h(){
 const nodes={'conditional-section':new E('section'),'conditional-results':new E('div')},ctx=vm.createContext({window:{},el:(...args)=>new E(...args),list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members.slice(),fmt:String,$:k=>nodes[k],person:k=>new E('span',k),teamCopyControl:()=>new E('button'),rotationEditor:()=>null,gearCard:()=>new E('div')})
 vm.runInContext([fragment('const statNames =','const searchNameOf='),fragment('function completeTeamResultProof(','function finishTeamRunStatus('),fragment(' function historySweepSummary(',' function remember('),fragment('function appendRotationContext(','function rotationEditor('),fragment('function renderRotation(','function validPeak('),fragment('function renderConditionalResults(','// Keep only view preferences'),'this.render=renderRotation;this.conditional=renderConditionalResults;this.pack=compactHistory'].join('\n'),ctx);vm.runInContext(dict,ctx);return {ctx,nodes}
}
test('actual 7.3 Anastasya, Danica, Mizuki, Vesna and Mitya source labels, caveats, author and steps remain visible in live and compact history',()=>{
 const {ctx}=h()
 for(const [members,id,minimum={}] of fixtures){
  // Render only legal source metadata. Check the original gate just below its
  // boundary; an unmet ally source may appear only as a conditional diagnostic.
  for(const [key,min] of Object.entries(minimum)){
   const below=inventory(members,{...minimum,[key]:min-1})
   assert.ok(!builtinRotations(below,members).some(x=>x.id===id),id+' remains gated')
   const conditional=conditionalBuiltinRotations(below,members).find(x=>x.id===id)
   if(key===members[0])assert.equal(conditional,undefined,id+' never bypasses selected character gate')
   else assert.deepEqual(conditional?.unmetConstellations,[{character:key,current:min-1,required:min}],id)
  }
  const p=builtinRotations(inventory(members,minimum),members).find(x=>x.id===id)
  assert.ok(p,id);assert.match(p.source,/^https:\/\//);assert.ok(p.description&&p.sourceAuthor&&p.steps.length)
  const row={members,rotation:p,simulation:{},alternatives:[{...p,dps:42}]}
  const restored=ctx.pack({results:[row],meta:{}}).results[0]
  for(const r of [row,restored]){
   const visual=ctx.render(r.rotation,r,{})
   assert.ok(visual.textContent.includes(p.label),id)
   assert.ok(visual.textContent.includes(p.description),id)
   assert.ok(visual.textContent.includes(p.sourceAuthor),id)
   assert.ok(visual.textContent.includes(p.steps[0].actions),id)
   const link=visual.walk().find(n=>n.href===p.source)
   assert.equal(link?.rel,'noopener noreferrer')
   assert.equal(r.alternatives[0].description,p.description)
   assert.equal(r.alternatives[0].sourceAuthor,p.sourceAuthor)
  }
  const exact=ctx.window.GO_I18N_DICTIONARIES[0].exact
  assert.ok(exact[p.description],id+' has verified-context EN translation')
 }
})
test('conditional source caveat and author remain visible even if actual missing constellation is not simulated',()=>{
 const members=['YumemizukiMizuki','Vodyanitsa','Odette','Diona']
 const p=conditionalBuiltinRotations(inventory(members),members).find(x=>x.id.includes('odette-diona')&&!x.id.includes('enhanced'))
 assert.ok(p);assert.equal(p.unmetConstellations[0].character,'Diona')
 const row={members,rotation:p,conditional:true,intendedSourceValid:false,unmetConstellations:p.unmetConstellations,requiredConstellations:p.requiredConstellations,simulation:{supported:false,reasonCode:'conditional-source-unmet',diagnostic:{supported:false,reason:'No Q'}}}
 const {ctx,nodes}=h();ctx.conditional({results:[],conditionalResults:[row]})
 const text=nodes['conditional-results'].textContent
 assert.match(text,/C0 → C6/);assert.match(text,/Без DPS/)
 assert.ok(text.includes(p.description));assert.ok(text.includes(p.sourceAuthor));assert.ok(text.includes(p.steps[0].actions))
})

test('Mitya sources disclose author-only artificial crit and aura assumptions without claiming simulated DPS as measured',()=>{
 assert.match(mityaLoveRows[0].description,/C6.*100%.*не добавляет/);
 assert.match(mityaLoveRows[1].description,/постоянной Крио-аурой.*не подставляет/);
})
