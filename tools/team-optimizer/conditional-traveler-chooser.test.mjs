import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {conditionalCarryOptions,getCarryCapability} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {travelerTrainingInventory} from '../../libs/gi/team-optimizer-core/good-character-identity.mjs'

const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const slice=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const ctl=new Set(Object.keys(conditionalCarryOptions)),caps={supportedCarries:[...ctl],engineCarries:[...ctl],conditionalCarryOptions,customRotation:true}
function fixture(keys,levels={}){
 return {characters:keys.map(key=>({key,level:90,ascension:6,constellation:levels[key]??0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]}
}
function ui(inventory,options=caps){
 const ctx=vm.createContext({inventory,caps:options})
 vm.runInContext(slice('const travelerLabels=','// GOOD stores a single physical Traveler')+'\n'+slice('const supportsManual=','const manualActive=')+'\nthis.mode=carryMode;this.automatic=accountAutomatic;this.conditional=accountConditional;',ctx)
 return ctx
}
const actual=[
 {carry:'Anastasya',members:['Anastasya','Odette','Venti','TravelerCryo'],cs:{}},
 {carry:'Diona',members:['Diona','YumemizukiMizuki','Anastasya','TravelerCryo'],cs:{}},
 {carry:'Alyosha',members:['Alyosha','TravelerCryo','Escoffier','Sucrose'],cs:{Alyosha:2}}
]
for(const {carry,members,cs} of actual)test(carry+': actual source roster remains automatically selectable for any owned Traveler alias',()=>{
 // A real existing source descriptor, not an invented rotation.
 assert.ok(conditionalCarryOptions[carry].some(r=>members.every(k=>r.members.includes(k))))
 for(const form of ['TravelerM','TravelerF','TravelerPyro','TravelerGeoF','TravelerCryoM','TravelerCryo']){
  const inv=fixture(members.map(k=>k==='TravelerCryo'?form:k),cs),raw=JSON.stringify(inv),trained=travelerTrainingInventory(inv)
  assert.equal(getCarryCapability(carry,trained).automatic,true,form)
  const h=ui(inv)
  assert.equal(h.automatic(carry),true,form+' must match backend canonical training roster')
  assert.equal(h.mode(carry),'automatic',form)
  assert.equal(JSON.stringify(inv),raw,'not a mutation of the real inventory')
 }
})
test('no owned Traveler is never granted a new member and own non-Traveler constellation remains mandatory',()=>{
 for(const {carry,members,cs} of actual){
  const inv=fixture(members.map(k=>k==='TravelerCryo'?'Amber':k),cs)
  assert.equal(ui(inv).mode(carry),'manual')
  assert.equal(getCarryCapability(carry,travelerTrainingInventory(inv)).automatic,false)
 }
 const aly=actual[2],inv=fixture(aly.members.map(k=>k==='TravelerCryo'?'TravelerPyro':k),{Alyosha:1})
 assert.equal(ui(inv).mode('Alyosha'),'manual','cannot propose an unmet selected-carry constellation')
 assert.equal(getCarryCapability('Alyosha',travelerTrainingInventory(inv)).automatic,false)
})
test('modeled Traveler C6 is an eligibility policy only; another support C gate stays conditional',()=>{
 // Test the chooser contract with a controlled descriptor, not a new source.
 const {carry,members}=actual[0]
 const options={...caps,conditionalCarryOptions:{[carry]:[{members,requiresConstellations:{TravelerCryo:6,Venti:2}}]}}
 const inv=fixture(members.map(k=>k==='TravelerCryo'?'TravelerF':k),{Venti:1})
 assert.equal(ui(inv,options).mode(carry),'conditional')
 inv.characters.find(c=>c.key==='Venti').constellation=2
 assert.equal(ui(inv,options).mode(carry),'automatic')
 assert.equal(inv.characters.find(c=>c.key==='TravelerF').constellation,0,'never writes C6 into GOOD')
 const no=fixture(members.map(k=>k==='TravelerCryo'?'Amber':k),{Venti:2})
 assert.equal(ui(no,options).mode(carry),'manual')
})

test('one physical Traveler never creates a roster containing two elemental forms',()=>{
 const carry='Anastasya',members=[carry,'TravelerCryo','TravelerPyro','Venti']
 const inv=fixture([carry,'TravelerM','Venti'],{Venti:6})
 const options={...caps,conditionalCarryOptions:{[carry]:[{members,requiresConstellations:{}}]}}
 assert.equal(ui(inv,options).mode(carry),'manual')
 options.conditionalCarryOptions[carry][0].requiresConstellations={Venti:6,TravelerCryo:6}
 assert.equal(ui(inv,options).mode(carry),'manual')
})
