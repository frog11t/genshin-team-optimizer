import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,sourcedRosters} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {proposeRequiredBurstRecovery} from '../../libs/gi/team-optimizer-core/required-burst-recovery.mjs'
import {readEquipped,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const inventory=(members,carryC=0)=>({characters:members.map((key,i)=>({key,constellation:i===0?carryC:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}}))})
test('C6-fast Skill spam source rows are unavailable below Chiori C6; unrelated geo row preserved',()=>{
 for(const [id,members] of [['tKPR7Ccmbzt7',['Chiori','Xilonen','Furina','Citlali']],['mpHgWcpBRHn9',['Chiori','Nicole','Xilonen','Durin']]]){
  for(let c=0;c<=5;c++){
   assert(!builtinRotations(inventory(members,c),members).some(p=>p.id==='source-'+id))
   assert(!sourcedRosters('Chiori',inventory(members,c).characters).some(x=>x.members.every(k=>members.includes(k))))
  }
  assert(builtinRotations(inventory(members,6),members).some(p=>p.id==='source-'+id))
 }
 const other=['Chiori','Gorou','Zhongli','Albedo']
 assert.deepEqual(builtinRotations(inventory(other),other).find(p=>p.id==='source-mJTKggHtDndC').requiredBursts,{Chiori:2,Gorou:1,Zhongli:2,Albedo:2})
})
test('hard-Q source registry gates every actual mandatory burst, rejects silent optional rewriting',()=>{
 for(const [members,id,required] of [
  [['Alhaitham','Furina','Lauma','Dori'],'cBRjMjkcf7RR',{Alhaitham:1,Furina:1,Dori:1}],
  [['Alhaitham','Nahida','Furina','KukiShinobu'],'RJJnTHh8MLQB',{Alhaitham:1,Furina:1,Nahida:1}],
  [['Cyno','Furina','Nahida','Xilonen'],'pRFPr6C9PpK6',{Cyno:1,Furina:1,Nahida:1,Xilonen:1}],
  [['Cyno','Furina','Nahida','Xilonen'],'RjFkGFTmbJqz',{Cyno:1,Furina:1,Nahida:1,Xilonen:1}],
 ]){
  const inv=inventory(members),p=builtinRotations(inv,members).find(p=>p.id==='source-'+id)
  assert.deepEqual(p.requiredBursts,required)
  assert(!availableRotations(inv,{},members).some(p=>p.id==='source-'+id+'-support-q-ready'))
 }
})
test('Chasca specific C0 source supports mandatory Q but own Q/short shot mutually exclusive',()=>{
 const members=['Chasca','Mavuika','Bennett','Citlali']
 const p=builtinRotations(inventory(members),members).find(p=>p.id==='source-guide-chasca-mavuika-bennett-citlali-melt')
 assert.deepEqual(p.requiredBursts,{Bennett:1,Citlali:1,Mavuika:1})
 assert.match(p.body,/chasca skill,aim:4; if \.chasca\.burst\.ready \{ chasca burst; \} else \{ chasca aim\[bullets=4\]; \}/)
 assert(!Object.hasOwn(p.requiredBursts,'Chasca'))
})
test('exact Clorinde sample and guide-permitted flexible variant stay distinct and clearly labeled',()=>{
 const members=['Clorinde','Chevreuse','Fischl','Xiangling'],ps=builtinRotations(inventory(members),members)
 const p=ps.find(p=>p.id==='source-guide-clorinde-chevreuse-fischl-xiangling-exact'),flex=ps.find(p=>p.id==='source-guide-clorinde-chevreuse-fischl-xiangling')
 assert.deepEqual(p.requiredBursts,{Chevreuse:1,Clorinde:1,Fischl:0.5,Xiangling:0.5})
 assert.match(p.body,/if cycleElapsed<960 \{ wait\(960-cycleElapsed\); \}/)
 assert.match(p.body,/else \{ xiangling attack:2; \}/)
 assert.equal(flex.requiredBursts,undefined)
 assert.match(flex.description,/Ульты могут пропускаться/)
})
test('reviewed source only: uncertain horizon may accompany diagnosed actor, never stand alone or cross profile',()=>{
 const members=['Clorinde','Chevreuse','Fischl','Xiangling']
 const weapons=members.map((location,i)=>({id:'w'+i,key:['SkywardBlade','FavoniusLance','FavoniusWarbow','TheCatch'][i],location,level:90,ascension:6,refinement:1}))
 const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[]})))
 const er={...artifacts[2],id:'er',mainStatKey:'enerRech_',location:''}
 const inv={...inventory(members),weapons,artifacts:[...artifacts,er]}
 const base=readEquipped(inv,members).assignments
 const changed={...base,Clorinde:{...base.Clorinde,artifactIds:base.Clorinde.artifactIds.map((x,i)=>i===2?'er':x),artifacts:{...base.Clorinde.artifacts,sands:er}}}
 const p=builtinRotations(inv,members).find(p=>p.id==='source-guide-clorinde-chevreuse-fischl-xiangling-exact')
 const bad={members,assignments:base,rotation:p,simulation:{supported:false,reasonCode:'required-burst-missing',requiredBurstActor:'Chevreuse',requiredBurstEvidence:'control-cadence-marker'}}
 const horizon={...bad,simulation:{supported:false,reason:'Симуляция недоступна: Симулятор не подтвердил полное окно ротации.'}}
 const opts={options:{}},search=()=>({builds:[{assignments:changed,score:10}]}),team={members}
 assert.equal(proposeRequiredBurstRecovery(inv,team,[bad,horizon],search,opts).length,1)
 assert.equal(proposeRequiredBurstRecovery(inv,team,[horizon],search,opts).length,0)
 assert.equal(proposeRequiredBurstRecovery(inv,team,[bad,{...horizon,rotation:{...p,id:'source-unknown'}}],search,opts).length,0)
 assert.equal(proposeRequiredBurstRecovery(inv,team,[bad,{...horizon,simulation:{supported:true}}],search,opts).length,0)
})

test('exact construct roster reserves bounded real ER gear without removing ordinary candidates',async()=>{
 const members=['Chiori','Gorou','Zhongli','Albedo'],carry=members[0]
 const weapons=members.map((location,i)=>({id:'w'+i,key:['CinnabarSpindle','FavoniusWarbow','FavoniusLance','FavoniusSword'][i],location,level:90,ascension:6,refinement:1}))
 const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','def_','geo_dmg_','critRate_'][j],substats:[]})))
 const er={...artifacts[2],id:'er',location:'',mainStatKey:'enerRech_'}
 const inv={...inventory(members),weapons,artifacts:[...artifacts,er]}
 const base=readEquipped(inv,members).assignments
 const changed={...base,Chiori:{...base.Chiori,artifactIds:base.Chiori.artifactIds.map((x,i)=>i===2?'er':x),artifacts:{...base.Chiori.artifacts,sands:er}}}
 const profile=builtinRotations(inv,members).find(p=>p.id==='source-mJTKggHtDndC')
 const calls=[],gearCalls=[]
 const gear={searchGear(inv,ms,o){const ready=ms.every(k=>o.profiles?.[k]?.weights?.enerRech_>=2.5);gearCalls.push({ready,limit:o.maxBuilds});return {builds:[{assignments:ready?changed:base,score:10}],diagnostics:[]}}}
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const sim={supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,availableRotations:()=>[profile],
  knownWeaponTypes:{CinnabarSpindle:'sword',FavoniusWarbow:'bow',FavoniusLance:'polearm',FavoniusSword:'sword'},knownCharacterWeaponTypes:{Chiori:'sword',Gorou:'bow',Zhongli:'polearm',Albedo:'sword'},
  async simulateTeam(args){
   const ready=args.loadout.Chiori.artifactIds[2]==='er';calls.push({ready,it:args.iterations,strict:args.requireNativeRoundProof})
   if(!ready)return {supported:false,reason:'Симуляция недоступна: Истекло время расчёта.'}
   return {supported:true,profileId:profile.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,
    dps:26000,cumulativePeak:{dps:30000},duration:66,memberDps:{Chiori:17000,Gorou:1000,Zhongli:3000,Albedo:5000},burstCasts:{Chiori:4,Gorou:2,Zhongli:4,Albedo:4},...(args.iterations===96?{roundProof:{complete:true}}:{})}
  }}
 const result=await runSearch({inventory:inv,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average'},
  {modules:{gear,teams,sim,rotations:{}},executable:'fixture',concurrency:1,screenPerRoster:8})
 assert(gearCalls.some(x=>x.ready&&x.limit===4))
 assert(calls.some(x=>!x.ready&&x.it===24))
 assert(calls.some(x=>x.ready&&x.it===24))
 assert(calls.some(x=>x.ready&&x.it===96&&x.strict))
 assert.equal(result.results[0].simulation.dps,26000)
})
