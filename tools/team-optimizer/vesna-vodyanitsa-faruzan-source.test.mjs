import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {conditionalBuiltinRotations,conditionalSourcedRosters,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {vesnaVodyFaruzanId,vesnaVodyFaruzanRows} from '../../libs/gi/team-optimizer-core/sourced-vesna-vodyanitsa-faruzan.mjs'
const row=vesnaVodyFaruzanRows[0],members=row.members,id='source-'+vesnaVodyFaruzanId
const slots=['flower','plume','sands','goblet','circlet']
const specs={
 Vesna:['FavoniusSword','ScarletProof',['hp','atk','enerRech_','atk_','critRate_']],
 Odette:['FavoniusSword','HeartOfTheFurnace',['hp','atk','atk_','atk_','critRate_']],
 Faruzan:['FavoniusWarbow','ViridescentVenerer',['hp','atk','enerRech_','atk_','critRate_']],
 Vodyanitsa:['ThrillingTalesOfDragonSlayers','TenacityOfTheMillelith',['hp','atk','hp_','hp_','hp_']]
}
// Synthetic gear for reproducible proof, not player gear.
export function fixture(cons){
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:cons[key]??0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((location,i)=>({id:'w'+i,key:specs[location][0],location,level:90,ascension:6,refinement:5})),artifacts:members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:specs[location][1],rarity:5,level:20,mainStatKey:specs[location][2][j],substats:[{key:'critDMG_',value:15.5},...(specs[location][2][j]!=='enerRech_'?[{key:'enerRech_',value:18}]:[])]})))}
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:slots.map((_,j)=>'a'+i+j)}]))
 return {inventory,loadout,members}
}
test('Vesna new sourced roster exact C6 Faruzan only, lower-owned cons conditional, no invented gear',()=>{
 assert.equal(sourceRows.filter(r=>r.id===row.id).length,1)
 const f=fixture({Faruzan:6}),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 assert.ok(p);assert.equal(p.source,row.link);assert.equal(p.body,row.body);assert.deepEqual(p.requiredBursts,{Faruzan:1,Vesna:1})
 assert.ok(buildSimConfig({...f,profileId:id,fixedProfile:p}).supported)
 assert.equal(findTeams({characters:f.inventory.characters,carry:'Vesna',locked:members.slice(1),excluded:[],limit:Infinity}).teams.length,1)
 for(const current of [0,2,4,5]){
  const inv=fixture({Faruzan:current}).inventory,before=structuredClone(inv)
  assert(!builtinRotations(inv,members).some(x=>x.id===id))
  const q=conditionalBuiltinRotations(inv,members).find(x=>x.id===id)
  assert.ok(q);assert.deepEqual(q.unmetConstellations,[{character:'Faruzan',current,required:6}]);assert.equal(q.intendedSourceValid,false)
  assert.deepEqual(conditionalSourcedRosters('Vesna',inv.characters).find(x=>x.members.slice().sort().join('|')===members.slice().sort().join('|')).unmetProfiles[0].unmetConstellations,q.unmetConstellations)
  assert.deepEqual(inv,before)
 }
 assert.match(row.body,/faruzan skill,burst; vodyanitsa skill; if/)
})
for(const Vesna of [0,1,6])test('Vesna sourced native C'+Vesna+' Faruzan C6',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const f=fixture({Vesna,Faruzan:6}),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 for(const seed of [819229,72619]){
  const r=await simulateTeam({...f,profileId:id,fixedProfile:p,executable:process.env.GTO_TEST_NATIVE,seed,rounds:4,iterations:96,audit:true,requireNativeRoundProof:true,timeoutMs:35000})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96)
  assert.equal(r.burstCasts.Faruzan,4);assert.equal(r.burstCasts.Vesna,4)
  const v=r.detail.ensemble.characters.find(x=>x.key==='Vesna'),fr=r.detail.ensemble.characters.find(x=>x.key==='Faruzan')
  assert.equal(v.damageInstances.find(x=>x.key==='Windborne Sword Lv3 Final Hit (Stellar Swirl)')?.value,Vesna===0?12:16)
  assert.equal(v.damageInstances.find(x=>x.key==='Transpose Spirit Blade (C6) (Stellar Swirl)')?.value??0,Vesna===6?16:0)
  assert.equal(fr.actions.find(x=>x.key==='skill')?.value,4)
  console.log(JSON.stringify({Vesna,seed,dps:r.dps,qualified:r.roundProof.qualifiedTrials,duration:r.duration}))
 }
})
