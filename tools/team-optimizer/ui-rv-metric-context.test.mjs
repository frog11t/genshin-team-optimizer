import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8'),dict=await readFile(new URL('../../team-optimizer/i18n-app-controls.js',import.meta.url),'utf8')
const fragment=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const members=['Nefer','Bennett','Sucrose','Xingqiu'],newRoster=['Nefer','Lauma','Nahida','Columbina']
const calibrations=Object.fromEntries(['average','peak'].map((objective,i)=>[objective,{status:'ready',objective,carry:'Nefer',members:newRoster,profileLabel:'Reference rotation',profileId:'source-reference',weights:{critRate_:i?20:100,critDMG_:i?100:20},probes:[{stat:'critRate_',gain:i?2:10,weight:i?20:100}],baseline:10000,iterations:24}]))
const meta={objective:'average',rvCalibration:calibrations.average,rvCalibrations:calibrations}
const row={members,assignments:{},rotation:{id:'another-profile'},simulation:{supported:true,dps:1000}}
class E{constructor(tag,text,cls){this.text=text||'';this.children=[];this.cls=cls}append(...nodes){this.children.push(...nodes)}get textContent(){return [this.text,...this.children.map(n=>n.textContent)].join(' ')}}
function harness(){
 const reads=[],h=vm.createContext({list:x=>Array.isArray(x)?x:[],memberKeys:r=>r.members,fmt:String,el:(...args)=>new E(...args),$:()=>({value:'Nefer'}),
  renderRotation:()=>new E('div'),renderAlternatives:()=>null,crossComparisonActions:()=>null,draftFromMeasuredRoster:()=>null,teamCopyControl:()=>new E('button'),
  gearCard:(k,g,sim,m,cal)=>{reads.push({k,cal});return new E('div')},window:{}})
 vm.runInContext([fragment('const statNames =','const searchNameOf='),fragment(' function historySweepSummary(',' function remember('),fragment('function calibratedStatPanel(','function artifactRvPanel('),fragment('function resultBody(','// Cross-profile comparison:'),'this.body=resultBody;this.panel=calibratedStatPanel;this.pack=compactHistory'].join('\n'),h);vm.runInContext(dict,h);return {h,reads}
}
test('average/peak UI sorting selects its own existing RV calibration and keeps exact reference context',()=>{
 const {h,reads}=harness()
 h.body(row,meta,'average',{});h.body(row,meta,'peak',{})
 assert.deepEqual(reads.filter(x=>x.k==='Nefer').map(x=>x.cal?.objective),['average','peak'])
 assert.ok(reads.filter(x=>x.k!=='Nefer').every(x=>!x.cal))
 const panel=h.panel(calibrations.peak).textContent
 assert.match(panel,/Калибровка по пиковому DPS/)
 assert.match(panel,/Контрольный состав: Нефер · Лаума · Нахида · Коломбина/)
 assert.match(panel,/Контрольная ротация: Reference rotation/)
 assert.match(panel,/не индивидуальные веса/)
})
test('old single-metric history never masquerades as the other metric; new compact history keeps both',()=>{
 const {h,reads}=harness(),old={objective:'average',rvCalibration:calibrations.average}
 h.body(row,old,'peak',{})
 assert.equal(reads[0].cal?.status,'unavailable');assert.equal(reads[0].cal?.reason,'metric-not-stored')
 const packed=h.pack({results:[row],meta})
 assert.deepEqual(JSON.parse(JSON.stringify(packed.meta.rvCalibrations??null)),calibrations)
 h.body(row,packed.meta,'peak',{})
 assert.equal(reads.filter(x=>x.k==='Nefer').at(-1).cal.objective,'peak')
 assert.match(h.panel(reads[0].cal).textContent,/В истории нет весов для выбранного DPS/)
})
