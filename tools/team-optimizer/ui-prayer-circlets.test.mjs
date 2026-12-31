import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const images=await readFile(new URL('../../team-optimizer/icons.js',import.meta.url),'utf8')
const section=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)))
class E{
 constructor(tag,text,cls){this.cls=cls;this.text=text||'';this.children=[]}
 append(...nodes){this.children.push(...nodes)}
 get textContent(){return [this.text,...this.children.map(n=>n.textContent)].join(' ')}
 walk(){return [this,...this.children.flatMap(n=>n.walk())]}
}
const h=vm.createContext({el:(...args)=>new E(...args),person:k=>new E('b',k),weaponIcon:()=>new E('i'),artifactRvPanel:()=>null,fmt:String})
vm.runInContext(images,h);h.relicIcon=(set,slot)=>new E('i',h.GO_TEAM_ICONS?.set?.[set]?.[slot]??'')
vm.runInContext([section('const statNames =','const searchNameOf='),section('const teamInventoryBounds=','// Enforce the same strict-round'),section('function offSetUpgradeView','function appendRotationCode'),'this.app={gearCard,countUiInvalidGear};'].join('\n'),h)
const onePiece=['PrayersForDestiny','PrayersForIllumination','PrayersForWisdom','PrayersToSpringtime']
const stats={flower:'hp',plume:'atk',sands:'atk_',goblet:'hp_',circlet:'critRate_'}
const piece=(setKey,slotKey)=>({id:slotKey,setKey,slotKey,mainStatKey:stats[slotKey],rarity:4,level:0,substats:[]})
test('all four prayer tiaras generate a one-piece badge with the real circlet icon beside a four-piece set',()=>{
 for(const key of onePiece){
  assert.deepEqual(Object.keys(h.GO_TEAM_ICONS.set[key]),['circlet'])
  const arts=Object.keys(stats).map(slot=>piece(slot==='circlet'?key:'NoblesseOblige',slot))
  h.inventory={artifacts:arts,weapons:[]}
  const gear={artifacts:Object.fromEntries(arts.map(a=>[a.slotKey,a]))}
  const all=h.app.gearCard('Bennett',gear,null,['Bennett']).walk(),badges=all.filter(n=>n.cls==='set-badge')
  assert.equal(badges.length,2,key)
  assert.match(badges[0].textContent,/4× /);assert.match(badges[1].textContent,/1× /)
  assert.ok(badges[1].textContent.includes(h.GO_TEAM_ICONS.set[key].circlet))
 }
})
test('import warns about impossible prayer flowers/plumes/sands/goblets without touching valid inventory',()=>{
 for(const key of onePiece){
  for(const slot of Object.keys(stats)){
   const inv={artifacts:[piece(key,slot)],weapons:[]},snapshot=JSON.stringify(inv)
   assert.equal(h.app.countUiInvalidGear(inv).artifacts,Number(slot!=='circlet'),key+' '+slot)
   assert.equal(JSON.stringify(inv),snapshot)
  }
 }
 assert.equal(h.app.countUiInvalidGear({artifacts:[piece('FutureValidSet','flower')],weapons:[]}).artifacts,0)
})
