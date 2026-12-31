import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {weaponDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
const members=['Mona','Bennett','Fischl','Jean']
const slots=['flower','plume','sands','goblet','circlet']
function inventory(){
 return {characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
  weapons:[
   {id:'w-fake',key:'QuantumCatalyst',level:90,ascension:6,refinement:5,location:'Somnia'},
   {id:'w0',key:'MagicGuide',level:20,ascension:0,refinement:1,location:''},
   {id:'w1',key:'SkywardBlade',level:90,ascension:6,refinement:1,location:'Bennett'},
   {id:'w2',key:'FavoniusWarbow',level:90,ascension:6,refinement:1,location:'Fischl'},
   {id:'w3',key:'SacrificialSword',level:90,ascension:6,refinement:1,location:'Jean'}],
  artifacts:members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,
    mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[]})))}
}
const profiles=Object.fromEntries(members.map(k=>[k,{mainStats:{sands:[],goblet:[],circlet:[]}}]))
test('GO-only QuantumCatalyst cannot outrank an actually owned real weapon in any candidate',()=>{
 const good=inventory(),before=JSON.stringify(good)
 const {builds}=searchGear(good,members,{profiles,maxBuilds:12,seedLayouts:false})
 assert.ok(builds.length)
 assert.ok(builds.every(b=>b.assignments.Mona.weaponId==='w0'),JSON.stringify(builds.map(x=>x.assignments.Mona.weaponId)))
 assert.equal(JSON.stringify(good),before,'original GOOD including Somnia stays untouched')
})
test('direct saved-loadout replay explicitly rejects the custom fan-made weapon before spawning native',()=>{
 const good=inventory(),loadout=Object.fromEntries(members.map((m,i)=>[m,{weaponId:i===0?'w-fake':'w'+i,artifactIds:slots.map((_,j)=>'a'+i+j)}]))
 const fixedProfile={id:'qa-fake',kind:'custom',members,active:'mona',body:'mona skill; bennett skill; fischl skill; jean skill;'}
 const result=buildSimConfig({inventory:good,loadout,members,fixedProfile,rounds:2,iterations:96})
 assert.equal(result.supported,false)
 assert.match(result.reason,/QuantumCatalyst/)
 assert.match(weaponDataIssue(good.weapons[0]),/QuantumCatalyst/)
 assert.equal(weaponDataIssue(good.weapons[1]),null)
})
