import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeNeferYelanFavEr} from '../../libs/gi/team-optimizer-core/nefer-yelan-fav-er-recovery.mjs'
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'

const members=['Nefer','Lauma','Yelan','Diona']
function fixture(){
 const weapon=(id,key,location='',refinement=5,level=90,lock=false)=>({id,key,location,refinement,level,ascension:level===90?6:5,lock})
 const chars=members.map(key=>({key,constellation:key==='Diona'?6:0}))
 const weapons=[weapon('n','ReliquaryOfTruth','Nefer',1),weapon('l','FavoniusCodex','Lauma'),weapon('a','AquaSimulacra','Yelan',1),weapon('d','FavoniusWarbow','Diona'),weapon('free','FavoniusWarbow','Other',5,80,true),weapon('free-lower-refine','FavoniusWarbow','Other',3,90,true)]
 const artifacts=members.flatMap(c=>EQUIPPED_SLOTS.map((slotKey,i)=>({id:c+i,slotKey,mainStatKey:i===0?'hp':i===1?'atk':i===2&&c==='Yelan'?'enerRech_':'hp_',rarity:5,level:20,setKey:'NoblesseOblige',substats:[]})))
 const assignments=Object.fromEntries(members.map((c,j)=>[c,{weapon:weapons[j],weaponId:weapons[j].id,artifactIds:EQUIPPED_SLOTS.map((_,i)=>c+i)}]))
 const good={characters:chars,weapons,artifacts}
 const row={members,assignments,rotation:{id:'generated-nefer-catch',requiredBursts:{Yelan:1},body:'existing-source-profile'},simulation:{supported:false,reasonCode:'required-burst-missing'}}
 return {good,row}
}

test('crosses owned spare Favonius bow and measured ER-sands candidate',()=>{
 const {good,row}=fixture(),before=JSON.stringify({good,row}),a=proposeNeferYelanFavEr(good,[row]),b=proposeNeferYelanFavEr(good,[row]);assert.deepEqual(a,b)
 assert.equal(a.p,row.rotation);assert.equal(a.p.requiredBursts.Yelan,1)
 assert.equal(a.row.gearSource,'nefer-yelan-fav-er-recovery')
 assert.equal(a.row.assignments.Yelan.weaponId,'free') // R5 over R3, original occupied R5 untouched
 assert.equal(a.row.assignments.Yelan.weapon.refinement,5)
 assert.deepEqual(a.row.assignments.Yelan.artifactIds,row.assignments.Yelan.artifactIds)
 for(const c of members.filter(x=>x!=='Yelan'))assert.equal(gearKey(a.row.assignments,[c]),gearKey(row.assignments,[c]))
 assert.deepEqual(checkAssignment(a.row.assignments,members),[])
 assert.equal(JSON.stringify({good,row}),before)
})

test('no proposal if any roster result already succeeded, telemetry not measured or optional Q',()=>{
 const {good,row}=fixture()
 assert.equal(proposeNeferYelanFavEr(good,[row,{...row,simulation:{supported:true}}]),null)
 assert.equal(proposeNeferYelanFavEr(good,[{...row,simulation:{}}]),null)
 assert.equal(proposeNeferYelanFavEr(good,[{...row,rotation:{...row.rotation,requiredBursts:{}}}]),null)
 assert.equal(proposeNeferYelanFavEr(good,[{...row,rotation:{...row.rotation,id:'generated-nefer-standard'}}]),null)
})

test('no off-roster/low-constellation assumptions, no fake HP-to-ER conversion',()=>{
 const {good,row}=fixture()
 assert.equal(proposeNeferYelanFavEr(good,[{...row,members:['Nefer','Lauma','Yelan','Barbara']}]),null)
 good.characters.find(c=>c.key==='Diona').constellation=5
 assert.equal(proposeNeferYelanFavEr(good,[row]),null)
 good.characters.find(c=>c.key==='Diona').constellation=6
 good.artifacts.find(a=>a.id==='Yelan2').mainStatKey='hp_'
 assert.equal(proposeNeferYelanFavEr(good,[row]),null)
})

test('protect fixed weapons, borrowed/tracked weapon locks and unavailable or duplicate IDs',()=>{
 const {good,row}=fixture()
 for(const options of [{respectLocks:true},{allowBorrow:false},{protectedCharacters:['Other']},{fixedWeapons:{Yelan:'a'}}])assert.equal(proposeNeferYelanFavEr(good,[row],{options}),null)
 const noSpare={...good,weapons:good.weapons.slice(0,4)};assert.equal(proposeNeferYelanFavEr(noSpare,[row]),null)
 const noOwnedArt={...good,artifacts:good.artifacts.filter(a=>a.id!=='Diona3')};assert.equal(proposeNeferYelanFavEr(noOwnedArt,[row]),null)
 assert.equal(proposeNeferYelanFavEr({...good,weapons:[...good.weapons,{...good.weapons[0]}]},[row]),null)
})

test('recovery cannot equip a locked unassigned bow and must use the legal spare even when weaker',()=>{
 const {good,row}=fixture()
 Object.assign(good.weapons.find(w=>w.id==='free'),{location:'',lock:true})
 Object.assign(good.weapons.find(w=>w.id==='free-lower-refine'),{location:'',lock:false})
 const select=options=>proposeNeferYelanFavEr(good,[row],{options})?.row.assignments.Yelan.weaponId
 assert.equal(select({respectLocks:true}),'free-lower-refine')
 assert.equal(select({respectLocks:false}),'free')
 // A protected Traveler refers to one physical owner, regardless of element.
 Object.assign(good.weapons.find(w=>w.id==='free'),{location:'TravelerF',lock:false})
 assert.equal(select({protectedCharacters:['TravelerCryo']}),'free-lower-refine')
 Object.assign(good.weapons.find(w=>w.id==='free'),{location:'Yelan',lock:true})
 assert.equal(select({respectLocks:true,allowBorrow:false}),'free')
})
