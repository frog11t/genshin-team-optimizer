import test from 'node:test'
import assert from 'node:assert/strict'
import {finalTailPolicy,finalRotationIdentity,planFinalRotationSweep,finalConfirmQueues,sweepEvidence} from '../../libs/gi/team-optimizer-core/final-rotation-sweep.mjs'
import {gearKey,EQUIPPED_SLOTS,readEquipped} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

const context={seed:254123,rounds:2,targetLevel:100,targetResistance:.1}
const carry='KamisatoAyaka', members=[carry,'Bennett','Furina','Jean']
const profile=(id,n=0,extra={})=>({id,label:id,kind:'generated',members,active:'ayaka',body:'ayaka attack; wait('+n+');',...extra})
const mains=['hp','atk','atk_','cryo_dmg_','critRate_']
const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9},weaponType:'sword'}))
const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({
 id:'a'+i+j,location,slotKey,setKey:i===0?'BlizzardStrayer':i===1?'NoblesseOblige':i===2?'GoldenTroupe':'ViridescentVenerer',
 rarity:5,level:20,mainStatKey:mains[j],substats:[{key:'critDMG_',value:15.5},{key:'enerRech_',value:5.8}]
})))
const weapons=members.map((location,i)=>({id:'w'+i,location,key:'DullBlade',level:20,ascension:0,refinement:1,weaponType:'sword'}))
const alt={...artifacts[4],id:'alt-circlet',location:'',mainStatKey:'critDMG_',substats:[{key:'critRate_',value:19.5}]}
const inventory={characters,artifacts:[...artifacts,alt],weapons}
const original=readEquipped(inventory,members).assignments
const challenger={...original,[carry]:{...original[carry],artifactIds:original[carry].artifactIds.map((id,i)=>i===4?alt.id:id),artifacts:{...original[carry].artifacts,circlet:alt}}}
const proof=()=>({schema:'optimizer-round-proof/v1',seed:String(context.seed),trials:96,qualifiedTrials:96,complete:true,configSha256:'a'.repeat(64),
 failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},rounds:[{index:0,markerTrials:96,combatTrials:96},{index:1,markerTrials:96,combatTrials:96}]})
function simulation(rotation,iterations,dps,peak){
 return {...context,supported:true,profileId:rotation.id,iterations,dps,cumulativePeak:{dps:peak},duration:40,
  tailWaitPolicy:finalTailPolicy(rotation),memberDps:{[carry]:dps*.8,Bennett:dps*.05,Furina:dps*.1,Jean:dps*.05},burstCasts:{[carry]:2,Bennett:0,Furina:0,Jean:0},...(iterations===96?{roundProof:proof()}:{})}
}
const row=(assignments,rotation,iterations,dps,peak)=>({members,assignments,rotation,heuristicScore:5,simulation:simulation(rotation,iterations,dps,peak)})
const mean=r=>r?.simulation?.supported?r.simulation.dps:-1
const peak=r=>r?.simulation?.supported?r.simulation.cumulativePeak.dps:-1
const primary=row(original,profile('main',1),96,150,170)
const secondary=row(challenger,profile('other',2),96,140,180)

test('every distinct profile is requested for both metric-specific physical gears, no old screen cap',()=>{
 const many=Array.from({length:40},(_,i)=>profile('r'+i,i+5))
 const alias={...many[0],id:'same-behavior-alias'}
 const profilesFor=anchor=>[anchor.rotation,...many,alias]
 const prior=row(original,many[1],24,170,190), otherPrior=row(challenger,many[2],24,130,150)
 const failed={...row(original,many[3],24,110,120),simulation:{supported:false,reason:'fixture'}}
 const wrongSeed=row(original,many[4],24,900,950);wrongSeed.simulation.seed=254124
 const plan=planFinalRotationSweep({confirmed:[primary,secondary],screened:[prior,otherPrior,failed,wrongSeed],profilesFor,mean,peak,context})
 assert.deepEqual(plan.stats,{rosters:1,loadouts:2,profiles:82,reused96:2,reused24:2,reusedFailed24:1,enumerationErrors:0})
 assert.equal(plan.requests.length,77)
 assert.equal(new Set(plan.requests.map(x=>x.key)).size,77)
 assert(plan.requests.some(x=>x.p.id===many[4].id&&x.anchor===primary))
 assert.equal(plan.groups.find(g=>g.anchor===primary).entries.get(finalRotationIdentity(prior)).screen,prior)
 assert.equal(plan.groups.find(g=>g.anchor===secondary).entries.get(finalRotationIdentity(otherPrior)).screen,otherPrior)
 const queues=finalConfirmQueues(plan.groups.find(g=>g.anchor===primary),{mean,peak,context})
 assert.deepEqual(queues.map(q=>q.map(x=>x.p.id)),[[many[1].id],[many[1].id]])
})

test('dedup accounts for actual dynamic Nefer tail, required bursts and exact native evidence',()=>{
 const n={...profile('nefer-simple',1),body:'nefer burst;'}
 const plain={...n,id:'generic'}
 assert.equal(finalTailPolicy(n),'30–55f')
 assert.notEqual(finalRotationIdentity(primary,n),finalRotationIdentity(primary,plain))
 const q={...n,id:'nefer-simple-q',requiredBursts:{KamisatoAyaka:1}}
 assert.notEqual(finalRotationIdentity(primary,n),finalRotationIdentity(primary,q))
 assert(!sweepEvidence({...primary,simulation:{...primary.simulation,roundProof:{...proof(),qualifiedTrials:95}}},96,context))
 assert(!sweepEvidence({...primary,simulation:{...primary.simulation,tailWaitPolicy:'5f'}},96,context))
 assert(sweepEvidence(primary,96,context))
})

test('actual registered Skirk profile enumeration is covered on verified exact gear',()=>{
 const realMembers=['Skirk','Furina','Escoffier','Vodyanitsa']
 const realInv={characters:realMembers.map((key,i)=>({key,constellation:i?0:2,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:[]}
 const gear=Object.fromEntries(realMembers.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:EQUIPPED_SLOTS.map((s,j)=>'a'+i+j),weapon:{key:i===3?'ThrillingTalesOfDragonSlayers':'DullBlade',refinement:5}}]))
 const realProfiles=availableRotations(realInv,gear,realMembers)
 assert(realProfiles.length>=5)
 const anchor={members:realMembers,assignments:gear,rotation:realProfiles[0],simulation:simulation(realProfiles[0],96,10000,20000)}
 const plan=planFinalRotationSweep({confirmed:[anchor],screened:[],profilesFor:r=>availableRotations(realInv,r.assignments,r.members),mean,peak,context})
 assert.equal(plan.stats.profiles,new Set(realProfiles.map(p=>finalRotationIdentity(anchor,p))).size)
 assert.equal(plan.requests.length,plan.stats.profiles-1)
})

async function mockServer({allNewFail=false,resourceBlocked=false,flippedRole=false}={}){
 const base=profile('base',1)
 const profiles=[base,...Array.from({length:24},(_,i)=>profile('new'+(i+1),i+2))]
 const gear={
  searchGear(inv,_,opts){
   const pinned=opts.fixedArtifacts&&opts.fixedWeapons&&members.slice(1).every(k=>Object.values(opts.fixedArtifacts[k]??{}).length===5)
   return {builds:pinned?[{assignments:original,score:100},{assignments:challenger,score:99}]:[{assignments:original,score:100}],diagnostics:[]}
  }
 }
 const calls=[]
 const sim={
  supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,hasMemoryReserve:()=>true,
  hasRunnableRotation:()=>true,availableRotations:(_inventory,loadout)=>loadout?.[carry]?.artifactIds[4]===alt.id?profiles:[base],
  knownWeaponTypes:{DullBlade:'sword'},knownCharacterWeaponTypes:Object.fromEntries(members.map(k=>[k,'sword'])),
  async simulateTeam(args){
   const next=args.loadout[carry].artifactIds[4]===alt.id,id=args.fixedProfile.id
   calls.push({args,next,id})
   if(id!=='base'&&resourceBlocked)return {resourceBlocked:true,reason:'fixture RAM unavailable'}
   if(id!=='base'&&allNewFail)return {supported:false,reason:'new fixture failed'}
   if(id==='new24'&&args.iterations===96&&!flippedRole)return {supported:false,reason:'strict proof failed'}
   const dps=id==='new24'?160:id==='new17'?155:id==='new23'?145:next?125:100
   const pk=id==='new24'?240:id==='new23'?235:id==='new17'?180:next?150:120
   const result=simulation(args.fixedProfile,args.iterations,dps,pk)
   if(flippedRole){
    result.method='gcsim'
    if(id==='new24'&&args.iterations===96)result.memberDps={[carry]:dps*.2,Bennett:dps*.025,Furina:dps*.75,Jean:dps*.025}
   }
   return result
  }
 }
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const output=await runSearch({inventory,carry,locked:members.slice(1),mode:'gear',rvPrior:false,objective:'average'},{
   modules:{gear,teams,sim,rotations:{}},executable:'fixture',screenPerRoster:8,concurrency:1
 })
 return {output,calls}
}

test('server screens every fresh final-gear rotation once, falls back after failed 96, confirms mean and peak separately',async()=>{
 const {output,calls}=await mockServer()
 const sweep=output.meta.finalRotationSweep
 assert.equal(sweep.status,'complete')
 assert.equal(sweep.loadouts,1)
 assert.equal(sweep.profiles,25);assert.equal(sweep.reused96,1);assert.equal(sweep.screened,24)
 assert.equal(sweep.profiles,sweep.reused96+sweep.reused24+sweep.reusedFailed24+sweep.screened)
 assert.equal(sweep.confirmAttempts,3);assert.equal(sweep.confirmFailed,1);assert.equal(sweep.confirmed,2)
 assert.equal(sweep.anchors[0].profiles.length,25)
 assert.equal(new Set(sweep.anchors[0].profiles.map(p=>p.behaviorHash)).size,25)
 assert.equal(sweep.anchors[0].profiles.filter(p=>p.coverage==='screened').length,24)
 assert.equal(sweep.anchors[0].profiles.find(p=>p.id==='new24').confirmation,'failed')
 for(const id of Array.from({length:24},(_,i)=>'new'+(i+1))){
  const screens=calls.filter(c=>c.next&&c.id===id&&c.args.iterations===24)
  assert.equal(screens.length,1,id)
  assert.equal(gearKey(screens[0].args.loadout,members),gearKey(challenger,members))
 }
 const ranked=[...output.results,...output.additionalResults]
 assert.equal(output.results[0].rotation.id,'new17')
 assert.equal(output.results[0].simulation.iterations,96)
 assert.equal(Math.max(...ranked.map(r=>r.simulation.cumulativePeak.dps)),235)
 assert(!ranked.some(r=>r.rotation.id==='new24'))
})

test('server retains already verified gear and score even when every missing final rotation fails',async()=>{
 const {output}=await mockServer({allNewFail:true})
 assert.equal(output.meta.finalRotationSweep.screened,24)
 assert.equal(output.meta.finalRotationSweep.screenFailed,24)
 assert.equal(output.results[0].rotation.id,'base')
 assert.equal(output.results[0].simulation.dps,125)
 assert.equal(output.results[0].simulation.iterations,96)
})

test('identical proven primary and opposite-metric leader is exported once',async()=>{
 const {output}=await mockServer({allNewFail:true})
 assert.equal(output.results.length,1)
 assert.equal(output.results[0].simulation.dps,125)
 assert.equal(output.results[0].simulation.cumulativePeak.dps,150)
 assert.equal(output.results[0].simulation.roundProof.qualifiedTrials,96)
 assert.equal(output.additionalResults.length,0,'same exact gear/rotation/proof must not be exported again')
})

test('memory pressure during the added final sweep preserves earlier verified results and reports partial',async()=>{
 const {output}=await mockServer({resourceBlocked:true})
 assert.equal(output.meta.finalRotationSweep.status,'partial')
 assert.equal(output.meta.finalRotationSweep.resourceBlocked,24)
 assert.equal(output.results[0].rotation.id,'base')
 assert.equal(output.results[0].simulation.iterations,96)
})

test('a fully confirmed role flip during the primary final sweep reaches only the appropriate secondary tab',async()=>{
 const {output,calls}=await mockServer({flippedRole:true})
 assert.ok(calls.some(c=>c.id==='new24'&&c.args.iterations===24))
 assert.ok(calls.some(c=>c.id==='new24'&&c.args.iterations===96))
 assert.equal(output.results[0].rotation.id,'new17')
 assert.ok(![...output.results,...output.additionalResults].some(r=>r.rotation.id==='new24'))
 const other=output.otherCarryResults.find(r=>r.rotation.id==='new24')
 assert.equal(other?.simulation.roundProof.qualifiedTrials,96)
 assert.equal(other.highestDpsCharacter,'Furina')
 assert.equal(output.meta.finalRotationSweep.anchors[0].profiles.find(p=>p.id==='new24').confirmation,'confirmed')
})
