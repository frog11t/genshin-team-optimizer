import test from 'node:test'
import assert from 'node:assert/strict'
import {allDraftRecovery,missingAllDraftRecovery} from '../../libs/gi/team-optimizer-core/rotation-selection.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {EQUIPPED_SLOTS,readEquipped,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {finalTailPolicy} from '../../libs/gi/team-optimizer-core/final-rotation-sweep.mjs'
const members=['Neuvillette','Furina','Xilonen','Prune'],carry=members[0],id='source-neuv-prune-er-catch-kt6N6pCT8ndw'
const classes=['catalyst','sword','sword','catalyst']
const inventory={characters:members.map((key,i)=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9},weaponType:classes[i]})),
 weapons:members.map((location,i)=>({id:'w'+i,key:['PrototypeAmber','FavoniusSword','FavoniusSword','FavoniusCodex'][i],location,level:90,ascension:6,refinement:5,weaponType:classes[i]})),
 artifacts:members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,
 mainStatKey:['hp','atk','atk_','hp_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))}
const er={...inventory.artifacts.find(a=>a.id==='a32'),id:'er-sands',mainStatKey:'enerRech_',location:''};inventory.artifacts.push(er)
const baseline=readEquipped(inventory,members).assignments
const erGear={...baseline,Prune:{...baseline.Prune,artifacts:{...baseline.Prune.artifacts,sands:er},
 artifactIds:baseline.Prune.artifactIds.map((x,i)=>i===2?er.id:x)}}
const profiles=availableRotations(inventory,baseline,members)
const recovery=profiles.find(p=>p.id===id)
test('exact source-backed energy recovery is explicitly tagged and all other available profiles remain ordinary',()=>{
 assert.ok(recovery);assert.equal(recovery.kind,'curated')
 assert.deepEqual(recovery.requiredBursts,{Neuvillette:1,Prune:1})
 assert.equal(allDraftRecovery(recovery),true)
 assert.equal(profiles.filter(allDraftRecovery).length,1)
 assert.equal(allDraftRecovery({...recovery,kind:'custom'}),false)
 assert.equal(allDraftRecovery({...recovery,requiredBursts:{}}),false)
 assert.equal(allDraftRecovery({...recovery,source:undefined}),false)
})
test('reserve missing exact recovery on each unique physical gear without deleting or duplicating ordinary candidates',()=>{
 const rows=[baseline,erGear,erGear].map((assignments,i)=>({row:{members,assignments},p:recovery,i,j:2}))
 const ordinary=[rows[0],{...rows[1],p:profiles[0].id===id?profiles.find(p=>p.id!==id):profiles[0]}]
 const key=r=>gearKey(r.row.assignments,members)+'@'+r.p.id
 const extra=missingAllDraftRecovery(rows,ordinary,key)
 assert.equal(extra.length,1)
 assert.equal(key(extra[0]),key(rows[1]))
 assert.equal(new Set([...ordinary,...extra].map(key)).size,3)
})
async function mockSearch(tagged){
 const calls=[]
 const gear={searchGear:()=>({builds:[{assignments:baseline,score:10},{assignments:erGear,score:9}],diagnostics:[]})}
 const sim={supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,
  availableRotations:()=>profiles.map(p=>!tagged&&p.id===id?{...p,gearCoverage:undefined}:p),
  knownWeaponTypes:Object.fromEntries(inventory.weapons.map(w=>[w.key,w.weaponType])),knownCharacterWeaponTypes:Object.fromEntries(members.map((k,i)=>[k,classes[i]])),
  async simulateTeam(args){
   calls.push(args)
   if(args.fixedProfile.id!==id||args.loadout.Prune.artifactIds[2]!==er.id)
    return {supported:false,reason:'fixture strict rotation failed'}
   return {supported:true,profileId:id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,
    tailWaitPolicy:finalTailPolicy(args.fixedProfile),dps:65000,duration:52,cumulativePeak:{dps:66000},memberDps:{Neuvillette:50000,Furina:13000,Xilonen:1000,Prune:1000},
    burstCasts:{Neuvillette:2,Furina:2,Xilonen:2,Prune:2},...(args.iterations===96?{roundProof:{schema:'optimizer-round-proof/v1',seed:String(args.seed),trials:96,qualifiedTrials:96,complete:true,configSha256:'b'.repeat(64),
     failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[{index:0,markerTrials:96,combatTrials:96},{index:1,markerTrials:96,combatTrials:96}]}}:{})}
  }
 }
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const result=await runSearch({inventory,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'peak'},{modules:{gear,teams,sim,rotations:{}},executable:'fixture',screenPerRoster:8,concurrency:1})
 return {result,calls}
}
test('before/after server route: ordinary shortlist misses exact ER recovery, tagged coverage screens it and confirms strict 96',async()=>{
 const before=await mockSearch(false),after=await mockSearch(true)
 assert.equal(before.result.meta.verified,0)
 assert(!before.calls.some(a=>a.fixedProfile.id===id&&a.loadout.Prune.artifactIds[2]===er.id))
 assert.equal(after.result.meta.verified,1)
 const recoveryCalls=after.calls.filter(a=>a.fixedProfile.id===id&&a.loadout.Prune.artifactIds[2]===er.id)
 assert(recoveryCalls.some(a=>a.iterations===24))
 assert(recoveryCalls.some(a=>a.iterations===96&&a.requireNativeRoundProof))
 assert.equal(after.result.results[0].rotation.id,id)
 assert.equal(after.result.results[0].simulation.iterations,96)
 assert.equal(after.result.results[0].simulation.burstCasts.Prune,2)
 assert.equal(after.result.results[0].assignments.Prune.artifactIds[2],er.id)
 // The source-backed additional lane adds rather than removing old requests.
 for(const a of before.calls.filter(a=>a.iterations===24)){
  assert(after.calls.some(b=>b.iterations===24&&b.fixedProfile.id===a.fixedProfile.id&&gearKey(b.loadout,members)===gearKey(a.loadout,members)))
 }
})
