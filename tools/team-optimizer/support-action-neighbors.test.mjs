import test from 'node:test'
import assert from 'node:assert/strict'
import {inactiveBurstEffects,proposeInactiveBurstNeighbors} from '../../libs/gi/team-optimizer-core/support-action-neighbors.mjs'
import {searchGear,gearProfiles} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {readEquipped,checkAssignment,gearKey,EQUIPPED_SLOTS as slots} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {ENGINE_ACTORS,ENGINE_CHARACTER_WEAPONS} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'

const members=['Skirk','Furina','Escoffier','Vodyanitsa'],m='Vodyanitsa'
const sets=['FinaleOfTheDeepGalleries','GoldenTroupe','ScrollOfTheHeroOfCinderCity','NoblesseOblige']
const mains={Skirk:['hp','atk','atk_','cryo_dmg_','critDMG_'],Furina:['hp','atk','enerRech_','hp_','critDMG_'],Escoffier:['hp','atk','enerRech_','cryo_dmg_','critRate_'],[m]:['hp','atk','hp_','hp_','hp_']}
const weapon=(id,key,location='',lock=false)=>({id,key,location,lock,level:90,ascension:6,refinement:1})
const pieces=(member,set,location=member,level=20)=>slots.map((slotKey,i)=>({id:member+'-'+set+'-'+slotKey,setKey:set,slotKey,level,rarity:5,mainStatKey:mains[member][i],substats:[{key:'def',value:21}],location,lock:false}))
function fixture({additions=true}={}){
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
  artifacts:members.flatMap((c,i)=>pieces(c,sets[i])),
  weapons:['Azurelight','FesteringDesire','CalamityQueller','PrototypeAmber'].map((key,i)=>weapon('w'+i,key,members[i]))}
 if(additions){inventory.artifacts.push(...pieces(m,'TenacityOfTheMillelith',''));inventory.weapons.push(weapon('fav','FavoniusCodex'),weapon('ttds','ThrillingTalesOfDragonSlayers'))}
 const worn=readEquipped(inventory,members);assert.equal(worn.available,true)
 const row={members,rotation:{id:'fixture',body:'vodyanitsa skill; skirk skill,attack;'},assignments:worn.assignments,
  simulation:{supported:true,iterations:24,burstCasts:{Skirk:2,Furina:1,Escoffier:1,[m]:0},burstCastsObserved:{Skirk:true,Furina:true,Escoffier:true,[m]:true}}}
 return {inventory,row}
}
const propose=(inventory,row,options={})=>proposeInactiveBurstNeighbors(inventory,row,searchGear,{roleProfiles:gearProfiles,options})

test('detects actual four pieces and Amber only for an observed zero-Q support',()=>{
 const {row}=fixture()
 assert.deepEqual(inactiveBurstEffects(row),[{member:m,kind:'set',key:'NoblesseOblige'},{member:m,kind:'weapon',key:'PrototypeAmber'}])
 // The worn reader doesn't populate a `sets` field. Count physical artifacts,
 // not the heuristic active label (which might be stale/uncredited).
 row.assignments[m].active='NoblesseOblige'
 row.assignments[m].sets={NoblesseOblige:5}
 row.assignments[m].artifacts.flower={...row.assignments[m].artifacts.flower,setKey:'TenacityOfTheMillelith'}
 row.assignments[m].artifacts.plume={...row.assignments[m].artifacts.plume,setKey:'TenacityOfTheMillelith'}
 assert.deepEqual(inactiveBurstEffects(row),[{member:m,kind:'weapon',key:'PrototypeAmber'}])
})

test('positive/partial Q, missing telemetry, unsupported and unknown observations are not zero evidence',()=>{
 const {row}=fixture()
 for(const q of [1,1/96,null,undefined,NaN]){
  row.simulation.burstCasts[m]=q
  assert.deepEqual(inactiveBurstEffects(row),[])
 }
 row.simulation.burstCasts[m]=0
 for(const known of [undefined,false,null]){
  row.simulation.burstCastsObserved[m]=known
  assert.deepEqual(inactiveBurstEffects(row),[])
 }
 delete row.simulation.burstCastsObserved
 assert.deepEqual(inactiveBurstEffects(row),[])
 row.simulation.burstCastsObserved={[m]:true}
 row.simulation.supported=false
 assert.deepEqual(inactiveBurstEffects(row),[])
})

test('legacy full ensemble corroborates; one control sample or ambiguous telemetry does not',()=>{
 const {row}=fixture();delete row.simulation.burstCastsObserved
 row.simulation.sampleRoundActions={scope:'control-sample',rounds:[{byCharacter:{[m]:{burst:0}}}]}
 assert.deepEqual(inactiveBurstEffects(row),[])
 const e={scope:'ensemble',iterations:24,characters:[{key:m,actions:[{key:'skill',value:2}]}]}
 row.simulation.detail={ensemble:e}
 assert.equal(inactiveBurstEffects(row).length,2)
 e.iterations=96;assert.deepEqual(inactiveBurstEffects(row),[])
 e.iterations=24;e.characters[0].actions.push({key:'burst',value:1})
 assert.deepEqual(inactiveBurstEffects(row),[])
 e.characters[0].actions.pop();row.simulation.burstCastsObserved={[m]:false}
 assert.deepEqual(inactiveBurstEffects(row),[])
})

test('one physical set and one weapon challenger preserve baseline, same-role locks, and other gear',()=>{
 const {row,inventory}=fixture(),before=JSON.stringify({row,inventory})
 const variants=propose(inventory,row),again=propose(inventory,row)
 assert.deepEqual(variants,again)
 assert.equal(variants.length,2)
 const [art,book]=variants
 assert.equal(art.gearSource,'inactive-burst-set-neighbor');assert.equal(book.gearSource,'inactive-burst-weapon-neighbor')
 for(const variant of variants){
  assert.deepEqual(checkAssignment(variant.assignments,members),[])
  for(const k of members.slice(0,3))assert.equal(gearKey(variant.assignments,[k]),gearKey(row.assignments,[k]))
  assert.equal(variant.member,m)
  for(const id of variant.assignments[m].artifactIds)assert(inventory.artifacts.some(a=>a.id===id))
 }
 assert.equal(art.assignments[m].weaponId,row.assignments[m].weaponId)
 assert(Object.values(art.assignments[m].artifacts).filter(a=>a.setKey==='NoblesseOblige').length<4)
 assert.deepEqual(book.assignments[m].artifactIds,row.assignments[m].artifactIds)
 assert.notEqual(book.assignments[m].weapon.key,'PrototypeAmber')
 assert(inventory.weapons.some(w=>w.id===book.assignments[m].weaponId))
 assert.equal(JSON.stringify({row,inventory}),before)
})

test('explicit gear requirements, unavailable alternatives, and invalid assignments leave baseline intact',()=>{
 const {row,inventory}=fixture()
 assert.deepEqual(propose(inventory,row,{requiredSets:{[m]:'NoblesseOblige'},fixedWeapons:{[m]:row.assignments[m].weaponId}}),[])
 const scarce=fixture({additions:false})
 assert.deepEqual(propose(scarce.inventory,scarce.row),[])
 row.assignments[m].artifactIds[0]=row.assignments.Skirk.artifactIds[0]
 assert.deepEqual(propose(inventory,row),[])
})

test('respect locks, protected owners, level minimum and ambiguous inventory IDs',()=>{
 const {row,inventory}=fixture()
 for(const a of inventory.artifacts.filter(a=>a.setKey==='TenacityOfTheMillelith')){a.location='Other';a.lock=true}
 for(const w of inventory.weapons.filter(w=>!w.location)){w.location='Other';w.lock=true}
 assert.deepEqual(propose(inventory,row,{respectLocks:true}),[])
 assert.deepEqual(propose(inventory,row,{protectedCharacters:['Other']}),[])
 assert.deepEqual(propose(inventory,row,{allowBorrow:false}),[])
 for(const a of inventory.artifacts.filter(a=>a.setKey==='TenacityOfTheMillelith'))a.level=18
 const limited=propose(inventory,row,{minArtifactLevel:19})
 assert(limited.every(v=>v.effect.kind!=='set'))
 inventory.weapons.push({...inventory.weapons[0]})
 assert.deepEqual(propose(inventory,row),[])
})

test('Noblesse observation gate is roster-wide, not a Skirk/Vodyanitsa special case',()=>{
 for(const actor of Object.keys(ENGINE_ACTORS)){
  const {row}=fixture(),other=members.filter(k=>k!==actor).slice(0,3)
  row.members=[...other,actor]
  const support=row.assignments[m]
  row.assignments=Object.fromEntries(other.map(k=>[k,{...row.assignments[k],artifacts:{},weapon:{key:'unused'}}]).concat([[actor,support]]))
  // All characters can equip artifacts; only catalyst characters can equip
  // Amber. This test covers generic detection, not live DPS support roles.
  const catalyst=String(ENGINE_CHARACTER_WEAPONS[actor]).toLowerCase()==='catalyst'
  if(!catalyst)row.assignments[actor]={...support,weapon:{key:'UnusedWeapon'}}
  row.simulation.burstCasts={[actor]:0};row.simulation.burstCastsObserved={[actor]:true}
  assert.deepEqual(inactiveBurstEffects(row),[{member:actor,kind:'set',key:'NoblesseOblige'},...(catalyst?[{member:actor,kind:'weapon',key:'PrototypeAmber'}]:[])])
  row.simulation.burstCasts[actor]=1
  assert.deepEqual(inactiveBurstEffects(row),[])
 }
})
