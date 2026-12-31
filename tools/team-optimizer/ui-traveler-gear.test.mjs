import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {readEquipped,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const section=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)))
class E{
 constructor(tag,text,cls){this.tag=tag;this.cls=cls;this.text=text||'';this.children=[]}
 append(...children){this.children.push(...children)}
 get textContent(){return [this.text,...this.children.map(c=>c.textContent)].join(' ')}
}
function setup(){
 const env=vm.createContext({el:(...args)=>new E(...args),person:k=>new E('span',k),weaponIcon:()=>new E('span'),relicIcon:()=>new E('span'),artifactRvPanel:()=>null,fmt:String})
 vm.runInContext([section('const statNames =','const searchNameOf='),section('const teamInventoryBounds=','// Enforce the same strict-round'),section('const teamCopyIdLike','function teamCopyControl'),section('function offSetUpgradeView','function appendRotationCode'),'this.app={validateTeamInventory,teamCopyLoadout,gearCard,offSetUpgradeView}'].join('\n'),env);return env
}
const form='TravelerCryo',members=[form,'Furina','Bennett','Xilonen']
const inventory={format:'GOOD',version:3,source:'fixture',characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:members.map((key,i)=>({key:'FavoniusSword',id:i?'w'+i:'FavoniusSword',level:90,ascension:6,refinement:1,location:i?key:'TravelerM'})),
 artifacts:members.flatMap((key,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({setKey:'NoblesseOblige',id:!i&&!j?'NoblesseOblige':'a'+i+j,slotKey,rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[],location:i?key:'Traveler'})))}
const original=JSON.stringify(inventory)
function output(formKey=form,custom=()=>{}){
 const h=setup(),team=[formKey,...members.slice(1)];h.inventory=structuredClone(inventory)
 h.app.validateTeamInventory(h.inventory)
 const r=readEquipped(h.inventory,team);assert.equal(r.available,true)
 custom(r.assignments[formKey],h.inventory)
 const text=h.app.gearCard(formKey,r.assignments[formKey],null,team,null,null).textContent
 const copied=h.app.teamCopyLoadout({assignments:r.assignments},team,h.inventory).split('\n\n')[1]
 return {text,copied}
}
test('both result card and copied loadout recognize already-equipped weapon and five pieces for every projected Traveler',()=>{
 for(const element of ['Anemo','Geo','Electro','Dendro','Hydro','Pyro','Cryo']){
  const {text,copied}=output('Traveler'+element)
  assert.doesNotMatch(text,/снять с/);assert.doesNotMatch(copied,/снять с/)
 }
 assert.equal(JSON.stringify(inventory),original)
})
test('real borrow remains labelled; similarly named non-Traveler is not an alias',()=>{
 for(const owner of ['Furina','TravelerManekin']){
  const {text,copied}=output(form,g=>{g.weapon.location=owner;g.artifacts.flower.location=owner})
  assert.equal((text.match(/снять с/g)||[]).length,2);assert.equal((copied.match(/снять с/g)||[]).length,2)
 }
})
test('legitimate catalog keys equal to physical item IDs still display their names in result and clipboard',()=>{
 const {text,copied}=output()
 assert.match(text,/Меч Фавония/);assert.match(copied,/Меч Фавония/);assert.match(copied,/Цветок: Церемония древней знати/)
 assert.doesNotMatch(copied,/FavoniusSword|NoblesseOblige/)
})
