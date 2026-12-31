import test from 'node:test'
import assert from 'node:assert/strict'
import {runArtifactReroll} from '../../libs/gi/team-optimizer-core/server.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const executable=process.env.GTO_ARTIFACT_REROLL_TEST_ENGINE
const slots=['flower','plume','sands','goblet','circlet']
const sourceFixtures=[
 {members:['YumemizukiMizuki','Furina','Sucrose','Ororon'],weapons:['SacrificialFragments','FavoniusSword','FavoniusCodex','FavoniusWarbow'],
  profileId:'source-guide-mizuki-furina-sucrose-ororon',sets:['ViridescentVenerer','EmblemOfSeveredFate','ViridescentVenerer','EmblemOfSeveredFate'],
  carryMains:['hp','atk','eleMas','eleMas','eleMas'],pair:['eleMas','enerRech_']},
 {members:['Arlecchino','Sucrose','Bennett','Fischl'],weapons:['WhiteTassel','FavoniusCodex','FavoniusSword','FavoniusWarbow'],
  profileId:'source-7jbngGwKWzTT',sets:['GladiatorsFinale','ViridescentVenerer','NoblesseOblige','GoldenTroupe'],
  carryMains:['hp','atk','atk_','pyro_dmg_','critRate_'],pair:['critRate_','critDMG_']}
]
const legalMax={critRate_:3.89,critDMG_:7.77,atk_:5.83,enerRech_:6.48,eleMas:23.31,hp_:5.83,def_:7.29}
function legalSubs(main,upgraded='enerRech_'){
 const keys=[upgraded,'critRate_','critDMG_','atk_','eleMas','hp_','def_'].filter((x,i,a)=>x!==main&&a.indexOf(x)===i).slice(0,4)
 return keys.map((key,index)=>({key,value:Math.round(legalMax[key]*(index===0?5:1)*100)/100,initialValue:legalMax[key]}))
}
function request(def,negative=false){
 const {members,weapons,sets,carryMains,pair,profileId}=def,carry=members[0]
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:weapons.map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:5})),artifacts:[]}
 const loadout={}
 for(let i=0;i<4;i++){
  const ids=[]
  for(let j=0;j<5;j++){
   const id='a'+i+j,mainStatKey=(i===0?carryMains:['hp','atk','enerRech_','hp_','critRate_'])[j]
   let substats=legalSubs(mainStatKey,mainStatKey==='enerRech_'?'critRate_':'enerRech_')
   if(i===0&&j===1&&carry==='YumemizukiMizuki')substats=legalSubs(mainStatKey,negative?'eleMas':'enerRech_').map((s,k)=>k===3?{key:negative?'enerRech_':'eleMas',value:negative?6.48:23.31,initialValue:negative?6.48:23.31}:s)
   inventory.artifacts.push({id,slotKey:slots[j],mainStatKey,setKey:sets[i],rarity:5,level:20,totalRolls:8,elixirCrafted:false,substats});ids.push(id)
  }
  loadout[members[i]]={weaponId:'w'+i,artifactIds:ids}
 }
 const p=availableRotations(inventory,loadout,members).find(p=>p.id===profileId);assert.ok(p)
 return {inventory,carry,members,loadout,customRotation:{members,baseId:p.id,body:p.body},rounds:4,objective:'average',targetLevel:100,targetResistancePct:10,freezable:false,
  rerollObjective:'team',budget:1,pityProgress:17,candidateScope:'equipped',candidateArtifactId:'a01',candidateMember:carry,lockedPair:negative?['critRate_','critDMG_']:pair}
}
function validate(out,raw){
 assert.equal(out.supported,true,out.reason)
 assert.equal(out.baseline.roundProof.complete,true);assert.equal(out.baseline.roundProof.qualifiedTrials,96)
 assert.equal(out.baseline.roundProof.rounds.length,4);assert.equal(out.meta.seed,254123)
 assert.deepEqual(out.meta.members,raw.members);assert.equal(out.meta.targetResistance,.1);assert.equal(out.meta.targetLevel,100)
 const r=out.recommendations.find(r=>r.status==='complete')
 assert.ok(r,JSON.stringify(out.recommendations));assert.equal(r.pity.guaranteed,4);assert.equal(r.cost,1)
 assert.ok(out.coverage.nativeCalls<=9);assert.equal(r.unknownProbability.max,0)
 return r
}
test('native QA49: two independent rosters, team and character DPS, legal synthetic gear, no inventory mutation', {skip:!executable},async()=>{
 for(const def of sourceFixtures){
  const raw=request(def),before=JSON.stringify(raw)
  const team=await runArtifactReroll(raw,{executable}),r=validate(team,raw)
  assert.ok(r.expectedGain.max>0,JSON.stringify(r))
  const character=await runArtifactReroll({...raw,rerollObjective:'character',objectiveCharacter:raw.carry},{executable}),cr=validate(character,raw)
  assert.equal(character.baseline.score,character.baseline.memberDps[raw.carry]);assert.equal(team.baseline.score,team.baseline.dps)
  assert.equal(JSON.stringify(raw),before)
  console.log(JSON.stringify({roster:raw.members,synthetic:true,teamDps:team.baseline.score,teamExpectedGain:r.expectedGain,characterDps:character.baseline.score,characterExpectedGain:cr.expectedGain,nativeCalls:team.coverage.nativeCalls+character.coverage.nativeCalls}))
 }
})
test('native QA49: losing reroll retains existing artifact score; abort leaves input unchanged', {skip:!executable},async()=>{
 const raw={...request(sourceFixtures[0],true),rerollObjective:'character',objectiveCharacter:sourceFixtures[0].members[0]},before=JSON.stringify(raw)
 const out=await runArtifactReroll(raw,{executable}),r=validate(out,raw)
 assert.equal(r.expectedGain.max,0,JSON.stringify(r));assert.equal(r.improvementProbability.max,0);assert.equal(r.example,undefined)
 assert.equal(r.expectedScore.max,out.baseline.score)
 const c=new AbortController();c.abort()
 await assert.rejects(runArtifactReroll(raw,{executable,signal:c.signal}),e=>e.status===499)
 assert.equal(JSON.stringify(raw),before)
 console.log(JSON.stringify({roster:raw.members,synthetic:true,losingPair:raw.lockedPair,baselineScore:out.baseline.score,expectedGain:r.expectedGain,nativeCalls:out.coverage.nativeCalls,aborted:true}))
})
