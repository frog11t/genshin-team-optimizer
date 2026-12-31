import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeCarryWeaponDiversity} from '../../libs/gi/team-optimizer-core/carry-weapon-diversity.mjs'
import {readEquipped,gearKey,EQUIPPED_SLOTS,checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
const members=['Neuvillette','Furina','Xilonen','Prune'],carry=members[0]
const makeWeapon=(key,id,location='',lock=false,level=90,ascension=6,refinement=1)=>({key,id,location,lock,level,ascension,refinement})
const weapons=[makeWeapon('SacrificialJade','jade',carry),makeWeapon('FesteringDesire','fest','Furina'),makeWeapon('FavoniusSword','fav','Xilonen'),makeWeapon('FavoniusCodex','codex','Prune'),
 makeWeapon('SurfsUp','surf','Nefer'),makeWeapon('NocturnesCurtainCall','curtain','Columbina',true),makeWeapon('SurfsUp','surf2','',false,80,5),
 makeWeapon('ReliquaryOfTruth','truth','Mizuki'),makeWeapon('AquaSimulacra','bow',''),makeWeapon('TheWidsith','broken','',false,90,0)]
const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:i===0?'MarechausseeHunter':i===1?'GoldenTroupe':'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','hp_','hydro_dmg_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts}
const baseline=readEquipped(inventory,members).assignments, anchor={members,assignments:baseline,heuristicScore:100}
const options={characterWeaponTypes:{Neuvillette:'catalyst',Furina:'sword',Xilonen:'sword',Prune:'catalyst'}}
test('tests off-list owned weapons, not occupied, invalid-class or invalid-level items; retains exact gear',()=>{
 const rs=proposeCarryWeaponDiversity(inventory,anchor,carry,{options})
 assert.equal(rs.length,3)
 assert(rs.some(r=>r.assignments[carry].weaponId==='surf'))
 assert(rs.some(r=>r.assignments[carry].weaponId==='curtain'))
 assert(rs.some(r=>r.assignments[carry].weaponId==='truth'))
 for(const r of rs){
  assert.deepEqual(r.assignments[carry].artifactIds,baseline[carry].artifactIds)
  assert.equal(gearKey(r.assignments,members.slice(1)),gearKey(baseline,members.slice(1)))
  assert.deepEqual(checkAssignment(r.assignments,members),[])
 }
})
test('respects fixed weapon, locked copy, no borrowing, protected characters and seen exact gear',()=>{
 const valid=proposeCarryWeaponDiversity(inventory,anchor,carry,{options:{...options,respectLocks:true,protectedCharacters:['Mizuki']}})
 assert(!valid.some(r=>['curtain','truth'].includes(r.assignments[carry].weaponId)))
 assert(valid.some(r=>r.assignments[carry].weaponId==='surf'))
 const frozen=proposeCarryWeaponDiversity(inventory,anchor,carry,{options:{...options,fixedWeapons:{[carry]:'jade'}}})
 assert.equal(frozen.length,0)
 const noBorrow=proposeCarryWeaponDiversity(inventory,anchor,carry,{options:{...options,allowBorrow:false}})
 assert.deepEqual(noBorrow.map(r=>r.assignments[carry].weaponId),['surf2'])
 const seen=new Set(valid.map(x=>gearKey(x.assignments,[carry])))
 const distinct=proposeCarryWeaponDiversity(inventory,anchor,carry,{options:{...options,respectLocks:true,protectedCharacters:['Mizuki']},seen})
 assert(distinct.every(r=>!seen.has(gearKey(r.assignments,[carry]))))
})
test('real search route promotes only 96-run confirmed legal main-weapon improvement',async()=>{
 const profile={id:'fixture',label:'fixture',kind:'generated',body:'neuvillette charge;'}
 const gear={searchGear:()=>({builds:[{assignments:baseline,score:100}],diagnostics:[]})}
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const records=[]
 const sim={knownCharacterWeaponTypes:options.characterWeaponTypes,knownWeaponTypes:{SacrificialJade:'catalyst',SurfsUp:'catalyst',NocturnesCurtainCall:'catalyst',ReliquaryOfTruth:'catalyst',FesteringDesire:'sword',FavoniusSword:'sword',FavoniusCodex:'catalyst'},supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,availableRotations:()=>[profile],
  async simulateTeam(args){
   const id=args.loadout[carry].weaponId;records.push({id,it:args.iterations,strict:args.requireNativeRoundProof})
   const dps=id==='surf'?114000:id==='curtain'?190000:100000
   return {supported:true,profileId:profile.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,
    dps,cumulativePeak:{dps:dps*1.1},duration:40,memberDps:{[carry]:dps*.8,Furina:dps*.1,Xilonen:dps*.05,Prune:dps*.05},
    burstCasts:{[carry]:2,Furina:2,Xilonen:2,Prune:2},...(args.iterations===96?{roundProof:{complete:true}}:{})}
  }}
 const result=await runSearch({inventory,carry,locked:members.slice(1),mode:'gear',rvPrior:false,gearPolicy:{respectLocks:true},objective:'average'},
  {modules:{gear,teams,sim,rotations:{}},executable:'fixture',concurrency:1,screenPerRoster:8})
 assert(!records.some(r=>r.id==='curtain'))
 for(const id of ['jade','surf']){
  assert(records.some(r=>r.id===id&&r.it===24))
  assert(records.some(r=>r.id===id&&r.it===96&&r.strict))
 }
 assert.equal(result.results[0].assignments[carry].weaponId,'surf')
 assert.equal(result.results[0].gearSource,'carry-weapon-diversity')
 assert.equal(result.results[0].simulation.dps,114000)
 assert(result.meta.carryWeaponProposed>0)
 assert(result.meta.carryWeaponConfirmed>0)
})

test('a second physical copy producing identical engine input cannot consume the last diversity probe',async()=>{
 const {buildSimConfig}=await import('../../libs/gi/team-optimizer-core/sim-adapter.mjs')
 const clone={...weapons[0],id:'jade-spare',location:''}
 const other=makeWeapon('ApprenticesNotes','distinct','',false,1,0)
 const inv={...inventory,weapons:[...weapons.slice(0,4),clone,other]}
 const swap=w=>({...baseline,[carry]:{...baseline[carry],weaponId:w.id,weapon:w}})
 const fixedProfile={id:'owned-weapon-sanity',members,active:'neuvillette',kind:'curated',body:'neuvillette skill;'}
 const config=loadout=>{const r=buildSimConfig({inventory:inv,loadout,members,fixedProfile,rounds:2,iterations:96});assert.equal(r.supported,true,r.reason);return r.config}
 assert.equal(config(baseline),config(swap(clone)))
 assert.notEqual(config(baseline),config(swap(other)))
 const candidates=()=>proposeCarryWeaponDiversity(inv,anchor,carry,{options,limit:1}).map(x=>x.assignments[carry].weaponId)
 assert.deepEqual(candidates(),['distinct'])
 // Distinct refinement and level/ascension are real test candidates. Do not
 // suppress a same-name R5 if the equipped copy is R1.
 clone.refinement=5;assert.deepEqual(candidates(),['jade-spare'])
 clone.refinement=1;clone.level=80;clone.ascension=5;assert.deepEqual(candidates(),['jade-spare'])
})
