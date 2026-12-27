import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {isNoelleSourceDriver,proposeNoelleSourceDriver,noelleSourceDriverId} from '../../libs/gi/team-optimizer-core/noelle-source-driver-gear.mjs'
const members=['Noelle','Furina','Yelan','Xilonen'],slots=EQUIPPED_SLOTS
const sets=['HuskOfOpulentDreams','GoldenTroupe','EmblemOfSeveredFate','ScrollOfTheHeroOfCinderCity']
function buildFixture(){
 const weapons=['FavoniusGreatsword','FavoniusSword','FavoniusWarbow','FluteOfEzpitzal'].map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:1,location:members[i],lock:true}))
 const artifacts=members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:sets[i],rarity:5,level:20,
  mainStatKey:['hp','atk',i===0?'enerRech_':'hp_',i===0?'def_':'hp_','critRate_'][j],substats:[{key:'critDMG_',value:23.3}],lock:true})))
 const mh=slots.map((slotKey,j)=>({id:'mh'+j,location:'',slotKey,setKey:'MarechausseeHunter',rarity:5,level:20,
  mainStatKey:['hp','atk','def_','geo_dmg_','critDMG_'][j],substats:[{key:'enerRech_',value:11.7},{key:'hp_',value:5.8}]}))
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts:[...artifacts,...mh]}
 const assignments=Object.fromEntries(members.map((c,i)=>[c,{weapon:weapons[i],weaponId:weapons[i].id,
  artifactIds:artifacts.slice(i*5,i*5+5).map(a=>a.id),artifacts:Object.fromEntries(artifacts.slice(i*5,i*5+5).map(a=>[a.slotKey,a]))}]))
 return {inventory,row:{members,assignments,rotation:{id:noelleSourceDriverId}}}
}
test('exact-source driver challenger changes only Noelle artifacts, reserves 4MH and keeps real locks',()=>{
 const {inventory,row}=buildFixture(),before=JSON.stringify(row)
 const drafts=proposeNoelleSourceDriver(inventory,row,searchGear,{respectLocks:true})
 assert(drafts.length>0&&drafts.length<=2)
 for(const d of drafts){
  assert.equal(checkAssignment(d.assignments,members).length,0)
  assert(d.assignments.Noelle.sets.MarechausseeHunter>=4)
  assert.notEqual(gearKey(d.assignments,members),gearKey(row.assignments,members))
  for(const c of members){assert.equal(d.assignments[c].weaponId,row.assignments[c].weaponId);if(c!=='Noelle')assert.deepEqual(d.assignments[c].artifactIds,row.assignments[c].artifactIds)}
 }
 assert.equal(before,JSON.stringify(row))
})
test('no challenger for unrelated source or explicit incompatible gear, locked outsider stays unavailable',()=>{
 const {inventory,row}=buildFixture()
 assert(!isNoelleSourceDriver({...row,rotation:{id:'unrelated'}}))
 assert.equal(proposeNoelleSourceDriver(inventory,row,searchGear,{fixedArtifacts:{Noelle:{sands:'a02'}}}).length,0)
 assert.equal(proposeNoelleSourceDriver(inventory,row,searchGear,{requiredSets:{Noelle:'HuskOfOpulentDreams'}}).length,0)
 const locked={...inventory,artifacts:inventory.artifacts.map(a=>a.setKey==='MarechausseeHunter'?{...a,lock:true,location:'Bennett'}:a)}
 assert.equal(proposeNoelleSourceDriver(locked,row,searchGear,{respectLocks:true}).length,0)
})
