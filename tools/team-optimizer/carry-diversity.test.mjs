import test from 'node:test'
import assert from 'node:assert/strict'
import {carryDiversityPlans,proposeCarryDiversity} from '../../libs/gi/team-optimizer-core/carry-diversity.mjs'
import {EQUIPPED_SLOTS,checkAssignment,gearKey,readEquipped} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'

const carry='KamisatoAyaka', members=[carry,'Bennett','Furina','Jean']
const mains=['hp','atk','atk_','cryo_dmg_','critRate_']
const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9},weaponType:'sword'}))
const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({
 id:'a'+i+j,location,slotKey,setKey:i===0?'BlizzardStrayer':i===1?'NoblesseOblige':i===2?'GoldenTroupe':'ViridescentVenerer',
 rarity:5,level:20,mainStatKey:mains[j],substats:[{key:'critDMG_',value:15.5},{key:'enerRech_',value:5.8}]
})))
const weapons=members.map((location,i)=>({id:'w'+i,location,key:'DullBlade',level:20,ascension:0,refinement:1,weaponType:'sword'}))
const alt={...artifacts[4],id:'alt-circlet',location:'',mainStatKey:'critDMG_',substats:[{key:'critRate_',value:19.5}]}
const low={...alt,id:'low-circlet',level:18,substats:[{key:'critRate_',value:90}]}
const inventory={characters,artifacts:[...artifacts,alt],weapons}
const original=readEquipped(inventory,members).assignments
const anchor={members,assignments:original,heuristicScore:5,rotation:{id:'r',body:'ayaka attack;'}}
const options={weaponTypes:{DullBlade:'sword'},characterWeaponTypes:Object.fromEntries(members.map(k=>[k,'sword'])),respectLocks:true}
const carryKey=gearKey(original,[carry])
const primary=r=>r?.simulation?.dps??-1
const secondary=r=>r?.simulation?.cumulativePeak?.dps??-1
const rosterKey=r=>r.members.slice().sort().join('|')
const altered=(assignments,slotId,slot=4)=>({...assignments,[carry]:{...assignments[carry],artifactIds:assignments[carry].artifactIds.map((id,i)=>i===slot?slotId:id)}})
const measured=(assignments,avg,pk,rotation='r',team=members)=>({members:team,assignments,rotation:{id:rotation},simulation:{dps:avg,cumulativePeak:{dps:pk}},heuristicScore:5})

test('real gear search returns a new carry candidate without moving support gear or weapons',()=>{
 const a=proposeCarryDiversity(inventory,anchor,carry,searchGear,{options,seen:new Set([carryKey])})
 assert.ok(a)
 assert.equal(a.assignments[carry].artifactIds[4],alt.id)
 assert.deepEqual(a.assignments[carry].artifactIds.slice(0,4),original[carry].artifactIds.slice(0,4))
 assert.deepEqual(checkAssignment(a.assignments,members),[])
 assert.equal(gearKey(a.assignments,members.slice(1)),gearKey(original,members.slice(1)))
 for(const k of members)assert.equal(a.assignments[k].weaponId,original[k].weaponId)
 const b=proposeCarryDiversity(inventory,anchor,carry,searchGear,{options,seen:new Set([carryKey,gearKey(a.assignments,[carry])])})
 assert.equal(b,null)
 assert.deepEqual(proposeCarryDiversity(inventory,anchor,carry,searchGear,{options}),a)
})

test('pins all supports and all weapons, skips known, shared or modified support gear',()=>{
 const expected=altered(original,alt.id)
 const invalid=altered(original,original.Bennett.artifactIds[4])
 const changed={...original,Bennett:{...original.Bennett,artifactIds:[...original.Bennett.artifactIds.slice(0,4),alt.id]}}
 const changedWeapon={...expected,[carry]:{...expected[carry],weaponId:'another'}}
 let calls=0
 const search=(inv,team,opts)=>{
  ++calls
  assert.equal(inv,inventory);assert.equal(opts.seedLayouts,false)
  assert.equal(opts.respectLocks,true);assert.equal(opts.maxBuilds,8)
  for(const k of members)assert.equal(opts.fixedWeapons[k],original[k].weaponId)
  for(const k of members.slice(1))assert.deepEqual(Object.values(opts.fixedArtifacts[k]),original[k].artifactIds)
  return {builds:[original,invalid,changed,changedWeapon,expected].map(assignments=>({assignments,score:10}))}
 }
 assert.deepEqual(proposeCarryDiversity(inventory,anchor,carry,search,{options}).assignments,expected)
 assert.equal(calls,1)
 assert.equal(proposeCarryDiversity(inventory,anchor,carry,search,{options,seen:new Set([gearKey(expected,[carry])])}),null)
 assert.equal(calls,3) // one preferred + one legal-main fallback, bounded
})

test('counts distinct physical carry gear, not rotations or supports; keeps focused metrics independent',()=>{
 const sameCarryDifferentSupport={...original,Jean:{...original.Jean,weaponId:'other'}}
 const rows=[
  measured(original,100,400,'r1'), measured(sameCarryDifferentSupport,99,401,'r2'), measured(original,96,390,'r3'),
  measured(altered(original,'alt1'),105,398,'r4')
 ]
 const plans=carryDiversityPlans(rows,carry,{primary,secondary,rosterKey,minimum:3,focus:1})
 assert.equal(plans.length,1);assert.equal(plans[0].attempted.size,2)
 assert.equal(plans[0].anchors.length,2)
 assert.equal(plans[0].anchors[0].rotation.id,'r4')
 assert.equal(plans[0].anchors[1].rotation.id,'r2')
 const diverse=[...rows,measured(altered(original,'alt2'),103,399,'r5')]
 assert.deepEqual(carryDiversityPlans(diverse,carry,{primary,secondary,rosterKey,minimum:3,focus:0}),[])
})

test('full server route screens actual new carry gear and confirms both same-rotation sides at 96 runs',async()=>{
 const profile={id:'fixture-simple',label:'fixture',kind:'generated',body:'ayaka attack;'}
 const assignments=altered(original,alt.id)
 assignments[carry].artifacts={...original[carry].artifacts,circlet:alt}
 const gear={
  searchGear(inv,_,opts){
   assert.ok(!inv.artifacts.some(a=>a.id===low.id),'server must use filtered GOOD')
   const pinned=opts.fixedArtifacts&&opts.fixedWeapons&&members.slice(1).every(k=>Object.values(opts.fixedArtifacts[k]??{}).length===5)
   return {builds:pinned?[{assignments:original,score:100},{assignments,score:99}]:[{assignments:original,score:100}],diagnostics:[]}
  }
 }
 const calls=[]
 const sim={
  supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,
  hasRunnableRotation:()=>true,availableRotations:()=>[profile],knownWeaponTypes:{DullBlade:'sword'},knownCharacterWeaponTypes:options.characterWeaponTypes,
  async simulateTeam(args){
   calls.push(args)
   const newGear=args.loadout[carry].artifactIds[4]===alt.id
   const dps=newGear?125000:100000
   return {supported:true,profileId:args.fixedProfile.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,
     targetLevel:args.targetLevel,targetResistance:args.targetResistance,dps,duration:40,
     cumulativePeak:{dps:dps*1.2},memberDps:{[carry]:dps*.8,Bennett:dps*.05,Furina:dps*.1,Jean:dps*.05},
     burstCasts:{[carry]:2,Bennett:0,Furina:0,Jean:0},...(args.iterations===96?{roundProof:{complete:true}}:{})}
  }
 }
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const output=await runSearch({inventory:{...inventory,artifacts:[...inventory.artifacts,low]},carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average'},{
   modules:{gear,teams,sim,rotations:{}},executable:'fixture',screenPerRoster:8,concurrency:1
 })
 const newGear=calls.filter(a=>a.loadout[carry].artifactIds[4]===alt.id)
 const oldGear=calls.filter(a=>a.loadout[carry].artifactIds[4]===original[carry].artifactIds[4])
 for(const records of [newGear,oldGear])assert.deepEqual(new Set(records.map(a=>a.iterations)),new Set([24,96]))
 for(const row of newGear){
  assert.equal(row.fixedProfile.id,profile.id);assert.equal(row.seed,254123)
  assert.equal(row.targetLevel,100);assert.equal(row.rounds,2);assert.equal(row.targetResistance,.1)
  assert.equal(gearKey(row.loadout,members.slice(1)),gearKey(original,members.slice(1)))
  if(row.iterations===96)assert.equal(row.requireNativeRoundProof,true)
 }
 assert.equal(output.results[0].gearSource,'carry-diversity')
 assert.equal(output.results[0].simulation.dps,125000)
 assert.equal(output.results[0].carryBuildsTested,2)
 assert.equal(output.meta.carryDiversityProposed,1)
 assert.equal(output.meta.carryDiversityConfirmed,1)
 assert.equal(output.meta.nativeRoundProof,true)
})
