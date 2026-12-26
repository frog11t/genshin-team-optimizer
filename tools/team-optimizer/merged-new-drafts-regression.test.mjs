import test from 'node:test'
import assert from 'node:assert/strict'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {readEquipped,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const cases={
 ayaka:{members:['KamisatoAyaka','Charlotte','Furina','KaedeharaKazuha'],weaponKeys:['HarbingerOfDawn','FavoniusCodex','FavoniusSword','SacrificialSword'],types:['sword','catalyst','sword','sword'],source:'source-ayaka-guide-charlotte-furina-kazuha',weight:[4,6,6,6]},
 durin:{members:['Durin','Dehya','Fischl','Chevreuse'],weaponKeys:['HarbingerOfDawn','SacrificialGreatsword','FavoniusWarbow','FavoniusLance'],types:['sword','claymore','bow','polearm'],source:'source-MhJdmBjBdHGc',weight:[5,6,6,6]},
 chiori:{members:['Chiori','Durin','Xilonen','Nicole'],weaponKeys:['HarbingerOfDawn','SacrificialSword','FavoniusSword','FavoniusCodex'],types:['sword','sword','sword','catalyst'],source:'source-wFFBCQR8hQnG',weight:[4,4,4,4]},
}
function fixture(cfg,{cons=0,sigLock=false}={}){
 const {members,weaponKeys}=cfg
 const characters=[...members,'Kaeya'].map(key=>({key,constellation:key==='Chiori'?cons:0,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}}))
 const weapons=members.map((location,i)=>({id:'w'+i,key:weaponKeys[i],location,lock:true,level:90,ascension:6,refinement:1}))
 const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,lock:true,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[]})))
 const er=members.map((_,i)=>({...artifacts[i*5+2],id:'er'+i,location:'',lock:false,mainStatKey:'enerRech_'}))
 if(cfg===cases.chiori)weapons.push({id:'sig',key:'UrakuMisugiri',location:sigLock?'Kaeya':'',lock:sigLock,level:90,ascension:6,refinement:1})
 return {characters,weapons,artifacts:[...artifacts,...er]}
}
async function run(cfg,{rounds=4,cons=0,sigLock=false,ordinaryWorks=false,teamOverride}={}){
 const inv=fixture(cfg,{cons,sigLock}),members=teamOverride??cfg.members,carry=cfg.members[0]
 const profile=availableRotations(inv,null,cfg.members).find(x=>x.id===cfg.source)
 assert(profile)
 const base=readEquipped(inv,cfg.members).assignments
 const changed=Object.fromEntries(cfg.members.map((k,i)=>[k,{...base[k],artifactIds:base[k].artifactIds.map((x,j)=>j===2?'er'+i:x),artifacts:{...base[k].artifacts,sands:inv.artifacts.find(x=>x.id==='er'+i)}}]))
 if(cfg===cases.chiori){changed.Chiori={...changed.Chiori,weaponId:'sig',weapon:inv.weapons.find(w=>w.id==='sig')}}
 const gearCalls=[],simCalls=[]
 const gear={searchGear(_inv,ms,o){let special=cfg.members.every((k,i)=>(o.profiles?.[k]?.weights?.enerRech_??0)>=cfg.weight[i]&&o.profiles?.[k]?.mainStats?.sands?.[0]==='enerRech_')&&o.seedLayouts===false
  if(cfg===cases.chiori)special&&=o.fixedWeapons?.Chiori==='sig'
  if(special){assert.equal(o.respectLocks,true);assert.equal(o.maxBuilds,cfg===cases.chiori?3:1);assert.equal(o.teamBuilds,cfg===cases.chiori?3:1)}
  gearCalls.push({special,limit:o.maxBuilds,fixed:o.fixedWeapons?.Chiori})
  return {builds:[{assignments:special?changed:base,score:10}],diagnostics:[]}
 }}
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const sim={supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,availableRotations:()=>[profile],knownWeaponTypes:Object.fromEntries([...cfg.weaponKeys.map((x,i)=>[x,cfg.types[i]]),['UrakuMisugiri','sword']]),knownCharacterWeaponTypes:Object.fromEntries(cfg.members.map((x,i)=>[x,cfg.types[i]])),
 async simulateTeam(args){const loadout=args.loadout,ready=cfg.members.every((k,i)=>loadout[k]?.artifactIds?.[2]==='er'+i)
 simCalls.push({ready,it:args.iterations,strict:args.requireNativeRoundProof,profile:args.fixedProfile.id})
 if(!ready&&!ordinaryWorks)return {supported:false,reason:'Симуляция недоступна: Истекло время расчёта.'}
 return {supported:true,profileId:profile.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,dps:ready?40000:30000,cumulativePeak:{dps:ready?42000:33000},duration:66,memberDps:Object.fromEntries(cfg.members.map((k,i)=>[k,i===0?(ready?28000:21000):(ready?4000:3000)])),burstCasts:Object.fromEntries(cfg.members.map(k=>[k,args.rounds])),...(args.iterations===96?{roundProof:{complete:true,qualifiedTrials:96,trials:96}}:{})}
 }}
 const result=await runSearch({inventory:inv,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average',rounds,gearPolicy:{respectLocks:true}},{modules:{gear,teams,sim,rotations:{}},executable:'fixture',concurrency:1,screenPerRoster:8})
 return {result,gearCalls,simCalls,profile}
}
for(const kind of ['ayaka'])test(kind+' exact four-round ER challenger reserves one legal draft and strict final proof',async()=>{
 const cfg=cases[kind],x=await run(cfg)
 assert(x.gearCalls.some(v=>v.special))
 assert(x.simCalls.some(v=>!v.ready&&v.it===24))
 assert(x.simCalls.some(v=>v.ready&&v.it===24&&v.profile===cfg.source))
 assert(x.simCalls.some(v=>v.ready&&v.it===96&&v.strict))
 assert.equal(x.result.results[0].simulation.dps,40000)
 // Old 2-round search does not get this source-specific all-ER draft.
 const y=await run(cfg,{rounds:2,ordinaryWorks:true})
 assert(!y.gearCalls.some(v=>v.special))
})
test('Chiori C6 source gate and no recovery on already-verified or locked-away signature',async()=>{
 const cfg=cases.chiori
 for(let cons=0;cons<6;cons++)assert(!availableRotations(fixture(cfg,{cons}),null,cfg.members).some(p=>p.id===cfg.source))
 assert(availableRotations(fixture(cfg,{cons:6}),null,cfg.members).some(p=>p.id===cfg.source))
 const x=await run(cfg,{cons:6})
 assert(x.gearCalls.some(v=>v.special&&v.fixed==='sig'&&v.limit===3))
 assert(x.simCalls.some(v=>v.ready&&v.it===96&&v.strict&&v.profile===cfg.source))
 assert.equal(x.result.results[0].simulation.dps,40000)
 const ok=await run(cfg,{cons:6,ordinaryWorks:true});assert(!ok.gearCalls.some(v=>v.special))
 const locked=await run(cfg,{cons:6,sigLock:true});assert(!locked.gearCalls.some(v=>v.special));assert.equal(locked.result.results.length,0)
})
test('source cadence remains authored; Ayaka explicit required Q preserved and C6 Chiori hard casts present',()=>{
 const a=availableRotations(fixture(cases.ayaka),null,cases.ayaka.members).find(x=>x.id===cases.ayaka.source)
 assert.deepEqual(a.requiredBursts,{KamisatoAyaka:1,Charlotte:1,Furina:1})
 const c=availableRotations(fixture(cases.chiori,{cons:6}),null,cases.chiori.members).find(x=>x.id===cases.chiori.source)
 for(const literal of [/durin burst/,/nicole burst/,/chiori skill,attack,burst/])assert.match(c.body,literal)
})
test('nearby but different Ayaka/Durin rosters do not trigger reviewed four-round ER drafts',async()=>{
 const a={...cases.ayaka,members:['KamisatoAyaka','Charlotte','Furina','Lynette'],source:'source-ayaka-guide-charlotte-furina-lynette'}
 const d={...cases.durin,members:['Durin','Furina','Fischl','Bennett'],weaponKeys:['HarbingerOfDawn','FavoniusSword','FavoniusWarbow','SacrificialSword'],types:['sword','sword','bow','sword'],source:'source-BQJGmBhWGr8r'}
 for(const cfg of [a,d]){const r=await run(cfg,{ordinaryWorks:true});assert(!r.gearCalls.some(x=>x.special));assert.equal(r.result.results[0].simulation.dps,30000)}
})
