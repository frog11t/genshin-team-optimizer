import test from 'node:test'
import assert from 'node:assert/strict'
import {auditRequiredBurstRecovery,proposeRequiredBurstRecovery} from '../../libs/gi/team-optimizer-core/required-burst-recovery.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {readEquipped,EQUIPPED_SLOTS,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const carry='Venti',members=[carry,'Faruzan','Fischl','Bennett']
const characters=members.map(key=>({key,level:90,ascension:6,talent:{auto:9,skill:9,burst:9},constellation:6}))
const weapons=members.map((location,i)=>({id:'w'+i,key:i===3?'FavoniusSword':'FavoniusWarbow',location,level:90,ascension:6,refinement:5}))
const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
const er={...artifacts[7],id:'er',location:'',mainStatKey:'enerRech_'}
const low={...er,id:'low',level:18}
const inventory={characters,weapons,artifacts:[...artifacts,er,low]}
const base=readEquipped(inventory,members).assignments
const better={...base,Faruzan:{...base.Faruzan,artifactIds:base.Faruzan.artifactIds.map((x,i)=>i===2?'er':x),artifacts:{...base.Faruzan.artifacts,sands:er}}}
const profile={id:'source-qa26-venti-faru-fischl-bennett-c6-20s',kind:'curated',members,requiredBursts:{Venti:1,Faruzan:1,Bennett:1},body:'venti attack;'}
const generated={id:'generated-fixture',kind:'generated',members,body:'venti skill;'}
const team={members,roles:{},priority:0}
const failure=actor=>({members,assignments:base,rotation:profile,simulation:{supported:false,reasonCode:'required-burst-missing',requiredBurstActor:actor,requiredBurstEvidence:'control-cadence-marker'}})
const found=()=>({builds:[{assignments:better,score:90}]})
test('recovery requires all exact reviewed source failures, not unproven cooldown or unrelated profile',()=>{
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[failure('Faruzan')],found).length,1)
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[failure('Venti')],found).length,0)
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[failure('Faruzan'),{...failure('Faruzan'),simulation:{supported:true}}],found).length,0)
 const unknown={...failure('Faruzan'),rotation:{...profile,id:'source-other'}}
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[unknown],found).length,0)
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[{...unknown,simulation:{...unknown.simulation,requiredBurstEvidence:'hidden-energy-wait'}}],found).length,1)
 assert.equal(auditRequiredBurstRecovery({...failure('Faruzan'),simulation:{supported:false,reason:'Симуляция недоступна: Симулятор не подтвердил полное окно ротации.'}}),true)
 assert.equal(auditRequiredBurstRecovery({...unknown,simulation:{supported:false,reason:'Симуляция недоступна: Симулятор не подтвердил полное окно ротации.'}}),false)
})
test('preserves fixed physical gear and refuses shared items',()=>{
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[failure('Faruzan')],found,{options:{fixedArtifacts:{Faruzan:{sands:'a12'}}}}).length,0)
 const bad={...better,Venti:{...better.Venti,artifactIds:better.Venti.artifactIds.map((x,i)=>i===2?'er':x)}}
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[failure('Faruzan')],()=>({builds:[{assignments:bad}]})).length,0)
})
test('audits only failed reviewed source, finds ER gear, retains generated result and exposes strict source alternate',async()=>{
 const calls=[]
 const gear={searchGear(inv,_,opts){assert(!inv.artifacts.some(a=>a.id==='low'));return {builds:[{assignments:opts.profiles?.Faruzan?.weights?.enerRech_>=2.5?better:base,score:99}],diagnostics:[]}}}
 const teams={findTeams:()=>({teams:[team],warnings:[]})}
 const sim={supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,availableRotations:()=>[generated,profile],
  knownWeaponTypes:{FavoniusWarbow:'bow',FavoniusSword:'sword'},knownCharacterWeaponTypes:{Venti:'bow',Faruzan:'bow',Fischl:'bow',Bennett:'sword'},
  async simulateTeam(args){
   const erReady=args.loadout.Faruzan.artifactIds[2]==='er',source=args.fixedProfile.id===profile.id
   calls.push({source,erReady,audit:args.audit,it:args.iterations,strict:args.requireNativeRoundProof})
   if(source&&!erReady)return args.audit?failure('Faruzan').simulation:{supported:false,reason:'Симуляция недоступна: Симулятор не подтвердил полное окно ротации.'}
   const dps=source?90000:100000
   return {supported:true,profileId:args.fixedProfile.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,dps,duration:40,
    cumulativePeak:{dps:dps*1.1},memberDps:{Venti:dps*.7,Faruzan:dps*.1,Fischl:dps*.15,Bennett:dps*.05},
    burstCasts:{Venti:2,Faruzan:2,Fischl:1,Bennett:2},...(args.iterations===96?{roundProof:{complete:true}}:{})}
  }}
 const r=await runSearch({inventory,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average'},{modules:{gear,teams,sim,rotations:{}},executable:'fixture',concurrency:1,screenPerRoster:8})
 assert(calls.some(c=>c.source&&!c.erReady&&!c.audit&&c.it===24))
 assert(calls.some(c=>c.source&&!c.erReady&&c.audit&&c.it===24))
 assert(calls.some(c=>c.source&&c.erReady&&c.it===24))
 assert(calls.some(c=>c.source&&c.erReady&&c.it===96&&c.strict))
 assert.equal(r.results[0].rotation.id,generated.id)
 const extra=r.additionalResults.find(x=>x.rotation.id===profile.id)
 assert(extra&&extra.assignments.Faruzan.artifactIds[2]==='er'&&extra.simulation.dps===90000)
 assert.equal(r.meta.requiredBurstRecoveryConfirmed,1)
})

test('Klee recovery reserves only compatible owned battery weapons and respects locks',()=>{
 const m=['Klee','Fischl','Furina','Bennett']
 const w=m.map((location,i)=>({id:'k'+i,key:['FavoniusCodex','FavoniusWarbow','FavoniusSword','FavoniusSword'][i],location,level:90,ascension:6,refinement:1}))
 const spare={...w[0],id:'k-swap',key:'SacrificialFragments',location:''}
 const inv={characters:m.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:[...w,spare],artifacts:[]}
 const a=readEquipped(inv,m).assignments
 const row={assignments:a,rotation:{id:'source-kqm-klee-fischl-furina-bennett',kind:'curated',requiredBursts:{Furina:1}},simulation:{reasonCode:'required-burst-missing',requiredBurstActor:'Furina',requiredBurstEvidence:'control-cadence-marker'}}
 let seen
 const search=(inv,m,opts)=>{seen=opts.fixedWeapons;return {builds:[]}}
 proposeRequiredBurstRecovery(inv,{members:m},[row],search)
 assert.deepEqual(seen,{Klee:'k0',Fischl:'k1'})
 proposeRequiredBurstRecovery(inv,{members:m},[row],search,{options:{fixedWeapons:{Klee:'k-swap'}}})
 assert.deepEqual(seen,{Klee:'k-swap'})
})
