import test from 'node:test'
import assert from 'node:assert/strict'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {readEquipped,EQUIPPED_SLOTS,checkAssignment,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const carry='Lyney',members=[carry,'Durin','Fischl','Bennett']
const own=(key,id,location='',lock=false,level=90,refinement=1)=>({key,id,location,lock,level,ascension:6,refinement})
const weapons=[
 own('Hamayumi','lyney',carry),own('FesteringDesire','durin','Durin'),own('TheStringless','fischl','Fischl'),own('AquilaFavonia','bennett','Bennett'),
 own('FavoniusWarbow','locked-fav','Yelan',true,90,5),own('FavoniusWarbow','legal-fav','',false,90,1),
 own('SkywardHarp','locked-harp','Venti',true,90,5),own('SkywardHarp','legal-harp','',false,90,1),
 own('FavoniusSword','wrong-type',''),own('Slingshot','other-bow','')]
const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:['MarechausseeHunter','NoblesseOblige','GoldenTroupe','EmblemOfSeveredFate'][i],rarity:5,level:20,mainStatKey:['hp','atk','atk_','pyro_dmg_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
const inventory={characters:members.map(key=>({key,level:90,ascension:6,talent:{auto:9,skill:9,burst:9},constellation:0})),weapons,artifacts}
const baseline=readEquipped(inventory,members).assignments
const profile={id:'source-wPkrNGTz7BnF',members,label:'exact',kind:'curated',source:'https://db.kqm.gg/db/wPkrNGTz7BnF',body:'fischl attack,skill,attack;durin skill,skill,burst;bennett skill,burst;fischl attack:2,burst;lyney aim:3;',requiredBursts:{Fischl:1,Durin:1,Bennett:1}}
const team={members,roles:{},priority:0}
const gear={searchGear:()=>({builds:[{assignments:baseline,score:100}],diagnostics:[]})}
const teams={findTeams:()=>({teams:[team],warnings:[]})}
const characterWeaponTypes={Lyney:'bow',Fischl:'bow',Durin:'sword',Bennett:'sword'}
const weaponTypes=Object.fromEntries(weapons.map(w=>[w.key,['FesteringDesire','AquilaFavonia','FavoniusSword'].includes(w.key)?'sword':'bow']))
async function scenario({exact=true,locked=true,baselineWorks=false,onlyLockedFav=false,pretestedFav=false,allFail=false}={}){
 const raw=structuredClone(inventory)
 if(onlyLockedFav)raw.weapons=raw.weapons.filter(w=>w.id!=='legal-fav')
 const p={...profile,id:exact?profile.id:'source-other-fixture'}
 const records=[]
 const pretested={...baseline,Fischl:{...baseline.Fischl,weapon:weapons.find(w=>w.id==='legal-fav'),weaponId:'legal-fav'}}
 const scenarioGear=pretestedFav?{searchGear:()=>({builds:[{assignments:baseline,score:100},{assignments:pretested,score:99}],diagnostics:[]})}:gear
 const sim={knownCharacterWeaponTypes:characterWeaponTypes,knownWeaponTypes:weaponTypes,supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,hasRunnableRotation:()=>true,availableRotations:()=>[p],async simulateTeam(args){
  assert.deepEqual(checkAssignment(args.loadout,args.members),[])
  assert.deepEqual(args.fixedProfile,p)
  const ids=Object.fromEntries(members.map(k=>[k,args.loadout[k].weaponId]))
  records.push({ids,it:args.iterations,strict:args.requireNativeRoundProof,gear:gearKey(args.loadout,members)})
  for(const k of members)assert.deepEqual(args.loadout[k].artifactIds,baseline[k].artifactIds)
  const isFav=args.loadout.Fischl.weapon.key==='FavoniusWarbow',isHarp=args.loadout.Lyney.weapon.key==='SkywardHarp'
  if(allFail||!baselineWorks&&!isFav)return {supported:false,reason:'Симуляция остановлена: не завершено полное окно ротации.'}
  const dps=isFav&&isHarp?105000:isFav?90000:100000
  return {supported:true,profileId:p.id,seed:args.seed,rounds:args.rounds,iterations:args.iterations,targetLevel:args.targetLevel,targetResistance:args.targetResistance,dps,duration:40,method:'gcsim',cumulativePeak:{dps:dps*1.1},memberDps:{Lyney:dps*.7,Durin:dps*.1,Fischl:dps*.15,Bennett:dps*.05},burstCasts:{Lyney:0,Durin:2,Fischl:2,Bennett:2},...(args.iterations===96?{roundProof:{complete:true}}:{})}
 }}
 const result=await runSearch({inventory:raw,carry,locked:members.slice(1),mode:'gear',rvPrior:false,gearPolicy:{respectLocks:locked},objective:'average',compareEquipped:false},{modules:{gear:scenarioGear,teams,sim,rotations:{}},executable:'fixture',concurrency:1,screenPerRoster:8})
 return {records,result}
}
test('Lyney exact failed source recovers with legal distinct Favonius + carry weapon; strict confirmation required',async()=>{
 const {records,result}=await scenario()
 assert(records.some(r=>r.ids.Fischl==='fischl'&&r.it===24))
 assert(records.some(r=>r.ids.Fischl==='legal-fav'&&r.ids.Lyney==='legal-harp'&&r.it===24))
 assert(records.some(r=>r.ids.Fischl==='legal-fav'&&r.ids.Lyney==='legal-harp'&&r.it===96&&r.strict===true))
 assert(records.every(r=>!Object.values(r.ids).some(id=>id==='locked-fav'||id==='locked-harp')))
 assert(records.every(r=>r.ids.Fischl!=='wrong-type'&&r.ids.Lyney!=='wrong-type'))
 assert.equal(result.results[0].simulation.dps,105000)
 assert.equal(result.results[0].rotation.id,profile.id)
 assert.equal(result.results[0].gearSource,'lyney-source-fischl-fav-recovery')
})
test('failed unrelated source never activates the exact Lyney recovery',async()=>{
 const {records,result}=await scenario({exact:false})
 assert(records.length>0)
 assert(records.every(r=>r.ids.Fischl==='fischl'))
 assert(!result.results.some(r=>r.simulation?.supported))
})
test('respectLocks blocks all recovery when only spare Favonius belongs to another locked character',async()=>{
 const {records,result}=await scenario({onlyLockedFav:true})
 assert(records.length>0)
 assert(records.every(r=>r.ids.Fischl==='fischl'))
 assert(!result.results.some(r=>r.simulation?.supported))
})
test('already successful roster is not replaced by dedicated Lyney failed-source recovery',async()=>{
 const {result}=await scenario({baselineWorks:true})
 assert(result.results.some(r=>r.simulation?.supported))
 assert(![...result.results,...result.additionalResults,...result.otherCarryResults].some(r=>r.gearSource==='lyney-source-fischl-fav-recovery'))
})

test('already-screened failed exact physical draft is not simulated twice',async()=>{
 const {records,result}=await scenario({pretestedFav:true,allFail:true})
 assert(records.some(r=>r.ids.Fischl==='legal-fav'&&r.ids.Lyney==='lyney'&&r.it===24))
 const screens=records.filter(r=>r.it===24).map(r=>r.gear)
 assert.equal(new Set(screens).size,screens.length)
 assert(!result.results.some(r=>r.simulation?.supported))
})
