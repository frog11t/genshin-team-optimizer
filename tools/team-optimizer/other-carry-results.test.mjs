import test from 'node:test'
import assert from 'node:assert/strict'
import {finalTailPolicy,finalRotationIdentity,planFinalRotationSweep,finalConfirmQueues,sweepEvidence} from '../../libs/gi/team-optimizer-core/final-rotation-sweep.mjs'
import {gearKey,EQUIPPED_SLOTS,readEquipped} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

const context={seed:254123,rounds:2,targetLevel:100,targetResistance:.1}
const carry='KamisatoAyaka', members=[carry,'Bennett','Furina','Jean']
const profile=(id,n=0,extra={})=>({id,label:id,kind:'generated',members,active:'ayaka',body:'ayaka attack; wait('+n+');',description:'Context for '+id,sourceAuthor:'Fixture author',...extra})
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

async function mockServer({mixed=false,flippedPrimary=false,limit=undefined,rvPrior=false}={}){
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
  hasRunnableRotation:()=>true,availableRotations:()=>profiles,
  knownWeaponTypes:{DullBlade:'sword'},knownCharacterWeaponTypes:Object.fromEntries(members.map(k=>[k,'sword'])),
  async simulateTeam(args){
   const next=args.loadout[carry].artifactIds[4]===alt.id,id=args.fixedProfile.id
   calls.push({args,next,id})

   if(id==='new24'&&args.iterations===96&&!flippedPrimary)return {supported:false,reason:'strict proof failed'}
   const k=args.rollProbe?.key
   const dps=(id==='new24'?160:id==='new17'?155:id==='new23'?145:next?125:100)*(k==='critRate_'?1.10:k==='critDMG_'?1.02:1)
   const pk=(id==='new24'?240:id==='new23'?235:id==='new17'?180:next?150:120)*(k==='critRate_'?1.02:k==='critDMG_'?1.10:1)
   const r=simulation(args.fixedProfile,args.iterations,dps,pk)
   r.method='gcsim'
   if(!mixed||id!=='base')r.memberDps={[carry]:dps*.15,Bennett:dps*.05,Furina:dps*.75,Jean:dps*.05}
   if(flippedPrimary&&id==='new24'&&args.iterations===96)r.memberDps={[carry]:dps*.8,Bennett:dps*.05,Furina:dps*.1,Jean:dps*.05}
   if(id==='new23')delete r.memberDps.Jean
   return r
  }
 }
 const teams={findTeams:()=>({teams:[{members,roles:{},priority:0}],warnings:[]})}
 const output=await runSearch({inventory,carry,locked:members.slice(1),mode:'gear',rvPrior,objective:'average',...(limit===undefined?{}:{limit})},{
   modules:{gear,teams,sim,rotations:{}},executable:'fixture',screenPerRoster:8,concurrency:1
 })
 return {output,calls}
}


test('server independently sweeps and confirms secondary-only native results',async()=>{
 const {output,calls}=await mockServer()
 assert.equal(output.results.length,0);assert.equal(output.additionalResults.length,0)
 assert.ok(output.otherCarryResults.length)
 assert.ok(output.otherCarryResults.every(r=>r.highestDpsCharacter==='Furina'&&r.rankedCarryRole==='other'&&r.simulation.roundProof.complete&&r.simulation.iterations===96))
 assert.ok(output.otherCarryResults.some(r=>r.rotation.id==='new17'),JSON.stringify({rows:output.otherCarryResults.map(r=>[r.rotation.id,r.simulation.dps]),sweep:output.meta.otherCarrySweep}))
 assert.ok(output.meta.otherCarrySweep.loadouts>0&&output.meta.otherCarrySweep.profiles>=25)
 // A valid result in the independent secondary tab must be counted in coverage.
 assert.equal(output.meta.teamCandidates,1)
 assert.equal(output.meta.rostersConfirmed,1)
 assert.equal(output.meta.verified,1)
 assert.equal(output.meta.primaryVerified,0)
 assert.equal(output.meta.otherCarryRosters,1)
 assert.equal(output.meta.rostersWithoutDps,0)
 assert.equal(output.meta.rostersWithoutResult,0)
 assert.equal(output.unavailableRosters.length,0)
 assert.ok(!output.otherCarryResults.some(r=>r.rotation.id==='new23'||r.rotation.id==='new24'))
})
test('same roster may have independently qualified primary and secondary rotations',async()=>{
 const {output}=await mockServer({mixed:true})
 assert.ok(output.results.some(r=>r.rotation.id==='base'))
 assert.ok(output.otherCarryResults.some(r=>r.rotation.id==='new17'),JSON.stringify({rows:output.otherCarryResults.map(r=>[r.rotation.id,r.simulation.dps]),sweep:output.meta.otherCarrySweep}))
 assert.ok(output.otherCarryResults.every(r=>r.rotation.id!=='base'&&r.simulation.method==='gcsim'))
 // A roster present in both tabs is one confirmed team, not two.
 assert.equal(output.meta.rostersConfirmed,1)
 assert.equal(output.meta.primaryVerified,1)
 assert.equal(output.meta.otherCarryRosters,1)
 assert.equal(output.meta.rostersWithoutDps,0)
})

test('a strict 96-run confirmation from the secondary lane can promote the chosen hero into the primary tab',async()=>{
 for(const [mixed,limit] of [[false,undefined],[false,1],[true,1]]){
  const {output,calls}=await mockServer({mixed,flippedPrimary:true,limit})
  assert.ok(calls.some(c=>c.id==='new24'&&c.args.iterations===24))
  assert.ok(calls.some(c=>c.id==='new24'&&c.args.iterations===96))
  assert.equal(output.results[0]?.rotation.id,'new24')
  assert.equal(output.results[0]?.simulation.roundProof.qualifiedTrials,96)
  assert.ok(output.results[0].simulation.memberDps[carry]>output.results[0].simulation.memberDps.Furina)
  assert.ok(output.otherCarryResults.some(r=>r.rotation.id==='new17'))
  assert.ok(!output.otherCarryResults.some(r=>r.rotation.id==='new24'))
  assert.equal(output.meta.rostersConfirmed,1)
  assert.equal(output.meta.primaryVerified,1)
  assert.equal(output.meta.rostersWithoutDps,0)
 }
})

test('published RV weights retain both already-measured objectives without repeating roll probes',async()=>{
 const {output,calls}=await mockServer({mixed:true,rvPrior:true})
 assert.equal(output.meta.rvCalibration.status,'ready')
 const c=output.meta.rvCalibrations
 assert.equal(c?.average?.status,'ready');assert.equal(c?.peak?.status,'ready')
 assert.equal(c.average.objective,'average');assert.equal(c.peak.objective,'peak')
 assert.equal(c.average.weights.critRate_,100);assert.equal(c.peak.weights.critDMG_,100)
 assert.ok(c.average.weights.critDMG_<100);assert.ok(c.peak.weights.critRate_<100)
 assert.equal(calls.filter(x=>x.args.rollProbe).length,10,'same reference must reuse all probes across both metrics')
 assert.deepEqual(output.meta.rvCalibration,c.average)
})

test('strict measured alternative retains the actual rotation source context from the server',async()=>{
 const {output}=await mockServer()
 const alternatives=output.otherCarryResults.flatMap(r=>r.alternatives??[])
 assert.ok(alternatives.length)
 for(const a of alternatives){assert.equal(a.description,'Context for '+a.id);assert.equal(a.sourceAuthor,'Fixture author')}
})
