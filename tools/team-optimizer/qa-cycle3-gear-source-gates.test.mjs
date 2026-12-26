import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {readEquipped,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const inventory=members=>({characters:members.map(key=>({key,constellation:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}}))})
test('exact Cyno Escoffier source gates hard Q, preserves optional Nahida Q',()=>{
 const members=['Cyno','Furina','Nahida','Escoffier'], inv=inventory(members)
 const p=builtinRotations(inv,members).find(p=>p.id==='source-LJrcnwqtjqcW')
 assert.deepEqual(p.requiredBursts,{Cyno:1,Furina:1,Escoffier:1})
 assert.match(p.body,/if i > 0 && \.nahida\.burst\.ready/)
 assert(!availableRotations(inv,{},members).some(x=>x.id===p.id+'-support-q-ready'))
})
test('exact Alhaitham Varesa source hard Q preserves four gates, no support-Q omission',()=>{
 const members=['Alhaitham','Nahida','Varesa','Fischl'],inv=inventory(members)
 const p=builtinRotations(inv,members).find(p=>p.id==='source-BbLzqqnkNGRg')
 assert.deepEqual(p.requiredBursts,{Alhaitham:1,Nahida:1,Varesa:1,Fischl:1})
 assert(!availableRotations(inv,{},members).some(x=>x.id===p.id+'-support-q-ready'))
})
test('Prydwen Durin + Fischl Clorinde rotation follows repeated 18s source, no i==1-only recovery',()=>{
 const members=['Clorinde','Durin','Chevreuse','Fischl'],inv=inventory(members)
 const ps=availableRotations(inv,{},members)
 const p=ps.find(p=>p.id==='source-prydwen-clorinde-durin-chevreuse-fischl')
 assert(p)
 assert.equal(p.kind,'curated')
 assert.deepEqual(p.requiredBursts,{Durin:1,Clorinde:1,Chevreuse:1})
 assert.match(p.source,/prydwen\.gg/)
 assert.match(p.body,/durin burst;/)
 assert.match(p.body,/if cycleElapsed<1080 \{ wait\(1080-cycleElapsed\); \}/)
 assert(!/i==1 && !\.durin\.burst\.ready/.test(p.body))
 assert(!ps.some(x=>x.id==='generated-clorinde-durin-chevreuse-fischl'))
})
test('Alhaitham Varesa actual entry point reserves bounded ER drafts without discarding ordinary gear',async()=>{
 const members=['Alhaitham','Nahida','Varesa','Fischl'],carry=members[0]
 const weapons=members.map((location,i)=>({id:'w'+i,key:['FavoniusSword','FavoniusCodex','SacrificialFragments','FavoniusWarbow'][i],location,level:90,ascension:6,refinement:1}))
 const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','eleMas','dendro_dmg_','critRate_'][j],substats:[]})))
 const er={...artifacts[2],id:'er',location:'',mainStatKey:'enerRech_'}
 const inv={...inventory(members),weapons,artifacts:[...artifacts,er]}
 const base=readEquipped(inv,members).assignments
 const changed={...base,Alhaitham:{...base.Alhaitham,artifactIds:base.Alhaitham.artifactIds.map((x,i)=>i===2?'er':x),artifacts:{...base.Alhaitham.artifacts,sands:er}}}
 const profile=builtinRotations(inv,members).find(p=>p.id==='source-BbLzqqnkNGRg')
 const calls=[],gearCalls=[]
 const gear={searchGear(inv,ms,o){const ready=ms.every(k=>o.profiles?.[k]?.weights?.enerRech_>=2.5);gearCalls.push({ready,limit:o.maxBuilds});return {builds:[{assignments:ready?changed:base,score:10}],diagnostics:[]}}}
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const sim={supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,availableRotations:()=>[profile],
  knownWeaponTypes:{FavoniusSword:'sword',FavoniusCodex:'catalyst',SacrificialFragments:'catalyst',FavoniusWarbow:'bow'},knownCharacterWeaponTypes:{Alhaitham:'sword',Nahida:'catalyst',Varesa:'catalyst',Fischl:'bow'},
  async simulateTeam(args){
   const ready=args.loadout.Alhaitham.artifactIds[2]==='er';calls.push({ready,it:args.iterations,strict:args.requireNativeRoundProof})
   if(!ready)return {supported:false,reason:'Симуляция недоступна: Истекло время расчёта.'}
   return {supported:true,profileId:profile.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,
    dps:30000,cumulativePeak:{dps:33000},duration:66,memberDps:{Alhaitham:17000,Nahida:5000,Varesa:4000,Fischl:4000},burstCasts:{Alhaitham:2,Nahida:2,Varesa:2,Fischl:2},...(args.iterations===96?{roundProof:{complete:true}}:{})}
  }}
 const result=await runSearch({inventory:inv,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average'},
  {modules:{gear,teams,sim,rotations:{}},executable:'fixture',concurrency:1,screenPerRoster:8})
 assert(gearCalls.some(x=>x.ready&&x.limit===4))
 assert(calls.some(x=>!x.ready&&x.it===24))
 assert(calls.some(x=>x.ready&&x.it===24))
 assert(calls.some(x=>x.ready&&x.it===96&&x.strict))
 assert.equal(result.results[0].simulation.dps,30000)
})
