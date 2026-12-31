import test from 'node:test'
import assert from 'node:assert/strict'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {readEquipped,gearKey,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {proposeCarryWeaponDiversity} from '../../libs/gi/team-optimizer-core/carry-weapon-diversity.mjs'
const carry='Danica',members=[carry,'Odette','YaeMiko','Diona']
const weapon=(key,id,location='')=>({id,key,location,lock:false,level:90,ascension:6,refinement:1})
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:[weapon('BlackcliffSlasher','stock',carry),weapon('FavoniusSword','o','Odette'),weapon('FavoniusCodex','y','YaeMiko'),weapon('FavoniusWarbow','d','Diona'),
 ...['ForgedByTheGoldenMelody','SerpentSpine','WolfsGravestone','AThousandBlazingSuns','PrototypeArchaic'].map(k=>weapon(k,k))],
 artifacts:members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'GladiatorsFinale',rarity:5,level:20,mainStatKey:['hp','atk','atk_','electro_dmg_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))}
const stock=readEquipped(inventory,members).assignments
const options={characterWeaponTypes:{Danica:'claymore',Odette:'sword',YaeMiko:'catalyst',Diona:'bow'}}
const target='AThousandBlazingSuns'
test('bounded base-ATK probe retains all physical supports and honors locks and weapon pins',()=>{
 const row={members,assignments:stock},probe=(inv,opts)=>proposeCarryWeaponDiversity(inv,row,carry,{options:{...options,...opts},limit:3,recoverLead:true})
 const rs=probe(inventory,{})
 assert.equal(rs.length,3)
 assert(rs.some(r=>r.assignments[carry].weaponId===target))
 for(const r of rs){
  assert.equal(gearKey(r.assignments,members.slice(1)),gearKey(stock,members.slice(1)))
  assert.deepEqual(r.assignments[carry].artifactIds,stock[carry].artifactIds)
 }
 assert.deepEqual(probe(inventory,{fixedWeapons:{[carry]:'stock'}}),[])
 const locked={...inventory,weapons:inventory.weapons.map(w=>w.id===target?{...w,lock:true}:w)}
 assert(!probe(locked,{respectLocks:true}).some(r=>r.assignments[carry].weaponId===target))
})
const profile={id:'example-lead',label:'test',kind:'curated',body:'danica skill;',members,carryRole:'main'}
async function search({ratio=.85,role='main',dropProof=false,noProofCap=false,badScreen=false}={}){
 const carryProfile={...profile,carryRole:role}
 const records=[]
 const sim={knownCharacterWeaponTypes:options.characterWeaponTypes,
  hasNativeRoundProof:async()=>!noProofCap,supportsSeed:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,availableRotations:()=>[carryProfile],
  async simulateTeam(q){
   const id=q.loadout[carry].weaponId,personal=id===target?130:100*ratio
   const strict={schema:'optimizer-round-proof/v1',seed:String(q.seed),trials:96,qualifiedTrials:96,complete:!(id===target&&dropProof),configSha256:'a'.repeat(64),
     failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:Array.from({length:q.rounds},(_,index)=>({index,markerTrials:96,combatTrials:96}))}
   records.push({id,it:q.iterations,strict:q.requireNativeRoundProof})
   return {supported:true,method:'gcsim',profileId:q.fixedProfile.id,seed:q.seed,iterations:q.iterations,rounds:q.rounds,targetLevel:q.targetLevel,targetResistance:q.targetResistance,
    tailWaitPolicy:badScreen&&q.iterations===24?'wrong':null,duration:30,dps:personal+150,cumulativePeak:{dps:personal+200},memberDps:{Danica:personal,Odette:40,YaeMiko:100,Diona:10},
    burstCasts:Object.fromEntries(members.map(k=>[k,q.rounds])),...(q.iterations===96?{roundProof:strict}:{})}
  }}
 const mods={sim,gear:{searchGear:()=>({builds:[{assignments:stock,score:100}],diagnostics:[]})},teams:{findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})},rotations:{}}
 const result=await runSearch({inventory,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average'},{modules:mods,executable:'fixture',concurrency:1,screenPerRoster:8})
 return {result,records}
}
test('no initial main: one intended near-lead is recovered, fully confirmed, and the real off-role result stays separate',async()=>{
 const {result:r,records}=await search()
 assert.equal(r.results[0]?.assignments[carry].weaponId,target)
 assert.equal(r.results[0].simulation.iterations,96)
 assert.equal(r.results[0].simulation.roundProof.qualifiedTrials,96)
 assert(r.otherCarryResults.some(row=>row.highestDpsCharacter==='YaeMiko'))
 assert.equal(r.meta.carryWeaponProposed,3)
 assert(records.some(x=>x.id===target&&x.it===24))
 assert(records.some(x=>x.id===target&&x.it===96&&x.strict))
})
test('a plausible 24-trial lead can never publish an incomplete or absent 96-trial proof',async()=>{
 const {result,records}=await search({dropProof:true})
 assert(records.some(x=>x.id===target&&x.it===96&&x.strict))
 assert.equal(result.results.length,0)
 assert(result.otherCarryResults.length)
})
test('intentional driver, distant secondary, stale 24-trial evidence or unsupported native do not trigger rescue',async()=>{
 for(const options of [{role:'driver'},{ratio:.6},{badScreen:true},{noProofCap:true}]){
  const {result}=await search(options)
  assert.equal(result.meta.carryWeaponProposed,0,JSON.stringify(options))
 }
})
