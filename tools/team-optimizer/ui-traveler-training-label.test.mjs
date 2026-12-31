import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const dict=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8')
const fragment=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)))
class E{
 constructor(tag,text){this.text=text||'';this.children=[]}
 append(...nodes){this.children.push(...nodes)}
 get textContent(){return [this.text,...this.children.map(n=>n.textContent)].join(' ')}
}
function ui(inventory){
 const h=vm.createContext({inventory,list:x=>Array.isArray(x)?x:[],el:(...args)=>new E(...args),person:k=>new E('span',k),weaponIcon:()=>new E('span'),relicIcon:()=>new E('span'),artifactRvPanel:()=>null,fmt:String,window:{}})
 vm.runInContext([fragment('const statNames =','const searchNameOf='),fragment('const teamInventoryBounds=','// Enforce the same strict-round'),fragment(' function historySweepSummary(',' function remember('),fragment('const teamCopyIdLike','function teamCopyControl'),fragment('function offSetUpgradeView','function appendRotationCode'),'this.app={teamCopyLoadout,gearCard,compactHistory}'].join('\n'),h);vm.runInContext(dict,h);return h
}
const traveler='TravelerCryo',mates=['Furina','Bennett','Xilonen']
const inv={characters:[traveler,...mates].map(key=>({key,level:80,ascension:6,constellation:0,talent:{auto:1,skill:3,burst:5}})),artifacts:[],weapons:[traveler,...mates].map(key=>({id:'w-'+key,key:'FavoniusSword',location:key,level:90,ascension:6,refinement:1}))}
const notice='Симуляция: C6, базовые таланты 9/9/9, открыто 7 элементов, включены сюжетные бонусы. Инвентарь не изменён.'
function row(members){
 const assignments=Object.fromEntries(members.map(k=>[k,{weaponId:'w-'+k,artifactIds:[null,null,null,null,null]}]))
 const config=buildSimConfig({inventory:inv,members,loadout:assignments,iterations:1,fixedProfile:{id:'qa-ui-training',label:'fixture',kind:'generated',members,active:members[0],body:'wait(60);'}})
 assert.equal(config.supported,true,config.reason);assert.equal(config.travelerTraining.character,traveler)
 return {members,assignments,simulation:{supported:true,method:'gcsim',dps:12345,travelerTraining:config.travelerTraining}}
}
function views(h,r){
 return {cards:Object.fromEntries(r.members.map(k=>[k,h.app.gearCard(k,r.assignments[k],r.simulation,r.members).textContent])),copy:h.app.teamCopyLoadout(r,r.members,inv)}
}
for(const members of [[traveler,...mates],[mates[0],traveler,...mates.slice(1)]])test('actual engine training assumption appears only for Traveler as '+(members[0]===traveler?'main':'ally')+', live and saved',()=>{
 const original=JSON.stringify(inv),h=ui(inv),r=row(members)
 const restored=JSON.parse(JSON.stringify(h.app.compactHistory({results:[r],meta:{}}))).results[0]
 assert.equal(restored.simulation.travelerTraining?.character,traveler)
 for(const result of [r,restored]){
  const v=views(h,result);assert.ok(v.cards[traveler].includes(notice));assert.ok(mates.every(k=>!v.cards[k].includes(notice)))
  assert.equal(v.copy.split(notice).length,2);assert.ok(v.copy.includes('Путешественник · Крио\n'+notice+'\n'))
  assert.equal(result.simulation.dps,12345)
 }
 assert.equal(JSON.stringify(inv),original)
})
test('malformed, mismatched, and missing historical training markers have no invented notice; language toggle has a translation',()=>{
 const h=ui(inv),r=row([traveler,...mates])
 for(const marker of [undefined,{...r.simulation.travelerTraining,character:'Furina'},{...r.simulation.travelerTraining,character:'TravelerAnemo'},{...r.simulation.travelerTraining,baseTalents:[9,8,9]}]){
  const x={...r,simulation:{...r.simulation,travelerTraining:marker}},v=views(h,x)
  assert.ok(!v.copy.includes(notice));assert.ok(Object.values(v.cards).every(s=>!s.includes(notice)))
 }
 assert.match(h.window.GO_I18N_DICTIONARIES[0].exact[notice]??'',/C6.*9\/9\/9.*inventory/i)
})
