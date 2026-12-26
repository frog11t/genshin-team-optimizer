import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
const members=['Aloy','Bennett','Fischl','Jean']
const weapon=(key,id,refinement=1)=>({key,id,refinement,level:90,ascension:6})
const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}]))
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:[weapon('Predator','w0'),weapon('SwordOfDescension','w1'),weapon('FavoniusWarbow','w2',5),weapon('FavoniusSword','w3',5)],artifacts:[]}
const p={id:'fixture',kind:'custom',members,active:'aloy',body:'aloy skill,attack:3; bennett attack:3; fischl attack; jean attack; wait(60);'}
const build=inv=>buildSimConfig({inventory:inv,loadout,members,fixedProfile:p,iterations:96,rounds:2})
test('PlayStation weapon passives are disabled in ordinary PC optimizer configuration only',()=>{
 const r=build(inventory);assert.equal(r.supported,true,r.reason)
 assert.match(r.config,/aloy add weapon="predator" refine=1 lvl=90\/90 \+params=\[passive=0\];/)
 assert.match(r.config,/bennett add weapon="swordofdescension" refine=1 lvl=90\/90 \+params=\[passive=0\];/)
 assert.match(r.config,/fischl add weapon="favoniuswarbow" refine=5 lvl=90\/90;/)
 assert.match(r.config,/jean add weapon="favoniussword" refine=5 lvl=90\/90;/)
})
test('unrefinable platform-exclusive R2–R5 are rejected before native config while normal R5 remains valid',()=>{
 for(let i=0;i<2;i++)for(let refine=2;refine<=5;refine++){
  const inv=structuredClone(inventory);inv.weapons[i].refinement=refine
  assert.ok(weaponDataIssue(inv.weapons[i]))
  const r=build(inv);assert.equal(r.supported,false);assert.match(r.reason,/R1/)
 }
 assert.equal(weaponDataIssue(inventory.weapons[0]),null);assert.equal(weaponDataIssue(inventory.weapons[1]),null)
 assert.equal(weaponDataIssue(inventory.weapons[2]),null)
})
test('invalid exclusive copies are removed from physical gear shortlist, but their legal R1 counterparts may be used',()=>{
 const inv=structuredClone(inventory)
 inv.weapons.push(weapon('Predator','invalid-bow',5),weapon('SwordOfDescension','invalid-sword',5))
 inv.artifacts=members.flatMap((k,i)=>['flower','plume','sands','goblet','circlet'].map((slotKey,j)=>({id:'a'+i+j,setKey:'GladiatorsFinale',slotKey,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],level:20,rarity:5,substats:[]})))
 const g=searchGear(inv,members,{maxBuilds:4,teamBuilds:4,profiles:Object.fromEntries(members.map(k=>[k,{mainStats:{sands:[],goblet:[],circlet:[]}}]))})
 assert.ok(g.builds.length)
 assert.ok(g.builds.every(b=>Object.values(b.assignments).every(a=>!['invalid-bow','invalid-sword'].includes(a.weaponId))))
})
