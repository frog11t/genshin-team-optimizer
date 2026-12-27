import assert from 'node:assert/strict'
import test from 'node:test'
import {readEquipped,EQUIPPED_SLOTS,checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {validateInput} from '../../libs/gi/team-optimizer-core/server.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {ENGINE_TRAVELERS} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
import {samePhysicalOwner,hasPhysicalOwner} from '../../libs/gi/team-optimizer-core/physical-item-owner.mjs'
const other=['Furina','Bennett','Xilonen']
const names=['TravelerCryoF',...other]
const stats=['hp','atk','atk_','atk_','critRate_']
const gear=(key,index)=>EQUIPPED_SLOTS.map((slotKey,i)=>({id:'art-'+index+'-'+i,slotKey,
 setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:stats[i],substats:[{key:'critDMG_',value:7.8}],
 location:key,lock:true}))
const inventory={
 characters:names.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:names.map((key,i)=>({key:'FavoniusSword',level:90,ascension:6,refinement:1,id:'w-'+i,
  location:i===0?'TravelerM':key,lock:true})),
 artifacts:names.flatMap((key,i)=>gear(i===0?'Traveler':key,i))
}
test('every Traveler alias shares one worn physical loadout, preserving raw item ownership and identity',()=>{
 for(const form of ENGINE_TRAVELERS){
  const members=[form,...other],canonical=validateInput({inventory,carry:form,locked:other}).inventory
  const worn=readEquipped(canonical,members)
  assert.ok(worn.available,JSON.stringify(worn.issues))
  assert.equal(worn.assignments[form].weapon.id,'w-0')
  assert.equal(worn.assignments[form].weapon.location,'TravelerM')
  assert.deepEqual(worn.assignments[form].artifactIds,EQUIPPED_SLOTS.map((_,i)=>'art-0-'+i))
  assert.ok(Object.values(worn.assignments[form].artifacts).every(a=>a.location==='Traveler'))
  assert.deepEqual(checkAssignment(worn.assignments,members),[])
  const fixedWeapons=Object.fromEntries(members.map(c=>[c,worn.assignments[c].weaponId]))
  const fixedArtifacts=Object.fromEntries(members.map(c=>[c,Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,worn.assignments[c].artifactIds[i]]))]))
  const mains=Object.fromEntries(EQUIPPED_SLOTS.map(k=>[k,[]]))
  const found=searchGear(canonical,members,{fixedWeapons,fixedArtifacts,allowBorrow:false,respectLocks:true,
   profiles:Object.fromEntries(members.map(c=>[c,{mainStats:mains}])),maxBuilds:1,seedLayouts:false})
  assert.equal(found.builds.length,1,JSON.stringify(found.diagnostics))
  assert.deepEqual(checkAssignment(found.builds[0].assignments,members),[])
 }
})
test('ambiguous overlapping alias slots and multiple Traveler forms fail closed',()=>{
 const extra={...inventory,artifacts:[...inventory.artifacts,{...inventory.artifacts[0],id:'different-physical',location:'TravelerCryoF'}]}
 const ambiguous=readEquipped(extra,['TravelerCryo',...other])
 assert.equal(ambiguous.available,false)
 assert.ok(ambiguous.issues.some(x=>x.kind==='artifact-count'&&x.member==='TravelerCryo'&&x.count===2))
 // Server collects equipped lookup across many candidate rosters, including
 // different Traveler forms. Lookups can share IDs; simultaneous use cannot.
 const union=['TravelerCryo','TravelerAnemo','Bennett','Xilonen','Furina']
 const multi=readEquipped(inventory,union)
 assert.equal(multi.available,true);assert.equal(multi.assignments.TravelerCryo.weaponId,multi.assignments.TravelerAnemo.weaponId)
 assert.deepEqual(checkAssignment(multi.assignments,['TravelerAnemo','Bennett','Xilonen','Furina']),[])
 assert.ok(checkAssignment(multi.assignments,['TravelerCryo','TravelerAnemo','Bennett','Xilonen']).some(x=>x.kind==='shared-weapon'))
 assert.throws(()=>validateInput({inventory,carry:'TravelerCryo',locked:['TravelerAnemo']}),/одна стихия/)
})
test('alias protection applies to another wearer, while ordinary owners and blank item locations stay distinct',()=>{
 assert.ok(samePhysicalOwner('TravelerCryoF','TravelerAnemoM'))
 assert.ok(hasPhysicalOwner(['TravelerAnemo'],'Traveler'))
 assert.ok(!samePhysicalOwner('Traveler','Furina'))
 assert.ok(!samePhysicalOwner('TravelerManekin','Traveler'))
 assert.ok(!samePhysicalOwner('',''))
 assert.ok(!hasPhysicalOwner(['Furina'],'Traveler'))
 const canonical=validateInput({inventory,carry:'Furina',locked:['TravelerCryo','Bennett','Xilonen']}).inventory
 const members=['Furina','TravelerCryo','Bennett','Xilonen']
 const forced=searchGear(canonical,members,{fixedWeapons:{Furina:'w-0'},respectLocks:false,
   protectedCharacters:['TravelerAnemo'],maxBuilds:1,seedLayouts:false})
 assert.equal(forced.builds.length,0)
})
