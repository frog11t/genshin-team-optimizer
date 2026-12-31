import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeMityaDionaGear,mityaDionaGearSource,mityaDionaRoster} from '../../libs/gi/team-optimizer-core/mitya-diona-energy-gear.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const roster=['Mitya','Diona','Valeriy','Sucrose']
const weapon=(id,key,refinement=1,location='',lock=false)=>({id,key,refinement,level:90,ascension:6,location,lock})
function fixture(){
 const characters=roster.map(key=>({key,level:90,ascension:6,constellation:key==='Sucrose'?1:0,talent:{auto:9,skill:9,burst:9}}))
 const weapons=[weapon('sac','SacrificialFragments',1),weapon('locked-sac5','SacrificialFragments',5,'Lisa',true),weapon('fav-bow','FavoniusWarbow',1),weapon('locked-bow5','FavoniusWarbow',5,'Venti',true),weapon('fav-sword','FavoniusSword',1),weapon('fav-codex','FavoniusCodex',1),weapon('lute','EtherlightSpindlelute',1),weapon('forced-sacbow','SacrificialBow',1)]
 const artifacts=Array.from({length:6},(_,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:`a${i}_${j}`,location:'',slotKey,setKey:'EmblemOfSeveredFate',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','atk_','critRate_'][j],substats:(j===2?[]:[{key:'enerRech_',value:11.0}]).concat([{key:'critDMG_',value:14.0}])}))).flat()
 return {characters,weapons,artifacts}
}
test('Mitya/Diona advanced recovery uses actual eligible gear, exact members, two bounded packages, and no mutated inventory',()=>{
 const good=fixture(),before=JSON.stringify(good),calls=[]
 const options={respectLocks:true,allowBorrow:false,fixedWeapons:{Diona:'forced-sacbow',Mitya:null},fixedArtifacts:{Valeriy:{sands:'a5_2'}}}
 const out=proposeMityaDionaGear(good,roster,(inv,members,opt)=>{calls.push(opt);return searchGear(inv,members,opt)},{options})
 assert.ok(out.length>0&&out.length<=6,JSON.stringify(out))
 assert.equal(calls.length,2)
 assert.equal(calls[0].fixedWeapons.Sucrose,'sac')
 assert.equal(calls[0].fixedWeapons.Diona,'forced-sacbow')
 assert.equal(calls[0].fixedWeapons.Mitya,'fav-codex')
 assert.equal(calls[1].fixedWeapons.Mitya,'lute')
 for(const draft of out){
  assert.equal(draft.gearSource,mityaDionaGearSource)
  assert.deepEqual(checkAssignment(draft.assignments,roster),[])
  assert.equal(draft.assignments.Valeriy.artifactIds[2],'a5_2')
  assert.equal(draft.assignments.Diona.weaponId,'forced-sacbow')
  assert.equal(draft.assignments.Sucrose.weaponId,'sac')
  assert.equal(draft.assignments.Valeriy.weaponId,'fav-sword')
  assert.ok(['fav-codex','lute'].includes(draft.assignments.Mitya.weaponId))
 }
 assert.equal(JSON.stringify(good),before)
 assert.deepEqual(options.fixedWeapons,{Diona:'forced-sacbow',Mitya:null})
 assert.deepEqual(proposeMityaDionaGear(good,['Mitya','Diona','Valeriy','Kazuha'],()=>assert.fail('unrelated roster')),[])
 assert.equal(mityaDionaRoster(['Diona','Mitya','Valeriy','Sucrose']),false)
 assert.equal(mityaDionaRoster(['Mitya','Valeriy','Sucrose','Diona']),true)
 assert.deepEqual(proposeMityaDionaGear(good,roster,searchGear,{limit:0}),[])
 assert.ok(proposeMityaDionaGear(good,roster,searchGear,{options,limit:1}).length<=1)
})
test('source recovery never reuses a physical catalyst and preserves protected owners without inventing R5',()=>{
 const good=fixture();good.weapons.find(w=>w.id==='locked-sac5').lock=false
 good.weapons.find(w=>w.id==='sac').location='Mona'
 good.weapons=good.weapons.filter(w=>w.id!=='lute')
 const before=JSON.stringify(good),options={respectLocks:true,protectedCharacters:['Lisa','Mona']}
 const out=proposeMityaDionaGear(good,roster,searchGear,{options})
 // One available catalyst cannot be assigned to both actors. With two
 // protected Sacrificial copies and no spare carrier catalyst, there is no
 // complete build. The normal shortlist remains unchanged by this helper.
 assert.deepEqual(out,[])
 good.weapons.push(weapon('other-codex','FavoniusCodex',2))
 const found=proposeMityaDionaGear(good,roster,searchGear,{options})
 assert.ok(found.length)
 for(const d of found){
  assert.deepEqual(checkAssignment(d.assignments,roster),[])
  assert.equal(d.assignments.Sucrose.weaponId,'other-codex')
  assert.equal(d.assignments.Mitya.weaponId,'fav-codex')
  assert.equal(d.assignments.Sucrose.weapon.refinement,2)
  assert.equal(d.assignments.Mitya.weapon.refinement,1)
 }
 assert.equal(JSON.stringify({...good,weapons:good.weapons.filter(w=>w.id!=='other-codex')}),before)
})

test('missing C1 Sucrose uses an exact source-owned ER diagnostic, not a promoted C1 score',async()=>{
 const {conditionalSupportSearch}=await import('../../libs/gi/team-optimizer-core/conditional-support-search.mjs')
 const {conditionalBuiltinRotations}=await import('../../libs/gi/team-optimizer-core/dps-registry.mjs')
 const good=fixture()
 good.characters.find(c=>c.key==='Sucrose').constellation=0
 const before=JSON.stringify(good)
 const profile=conditionalBuiltinRotations(good,roster,null).find(p=>p.id==='source-mitya-advanced-diona-valeriy-sucrose-7-3')
 assert.ok(profile)
 const b={inventory:good,carry:'Mitya',locked:roster.slice(1),excluded:[],mode:'search',rounds:4,objective:'average'}
 const calls=[]
 const result=await conditionalSupportSearch({
  b,gearInventory:good,gearOptions:()=>({respectLocks:true,allowBorrow:false}),
  searchGear:(inv,ms,o)=>searchGear(inv,ms,o.fixedWeapons?.Mitya!=null?o:{...o,fixedWeapons:{Mitya:'lute',Diona:'forced-sacbow',Valeriy:'fav-sword',Sucrose:'sac'}}),
  executable:'mock',fixedSeed:254123,strictFinalEvidence:true,
  sim:{hasMemoryReserve:()=>true,simulateTeam:async x=>{
   assert.equal(x.inventory.characters.find(c=>c.key==='Sucrose').constellation,0)
   assert.equal(x.conditionalDiagnostic,true)
   assert.deepEqual(checkAssignment(x.loadout,roster),[])
   const qualified=x.loadout.Mitya.weaponId==='fav-codex'
   calls.push({qualified,trials:x.iterations})
   return {supported:false,conditional:true,intendedSourceValid:false,
    diagnostic:qualified?{supported:true,dps:18000,duration:80,iterations:x.iterations,rounds:4,
     roundProof:{complete:true,trials:96,qualifiedTrials:96,rounds:Array.from({length:4},(_,index)=>({index,markerTrials:96,combatTrials:96}))}}:
     {supported:false,reason:'Нет энергии',reasonCode:'required-burst-missing'}}
  }},
  registry:{conditionalSourcedRosters:()=>[{members:roster}],conditionalBuiltinRotations:()=>[profile]}
 })
 assert.deepEqual(calls,[{qualified:false,trials:24},{qualified:true,trials:24},{qualified:true,trials:96}])
 assert.equal(result.meta.conditionalScreened,2)
 assert.equal(result.meta.conditionalComputed,1)
 const row=result.rows[0]
 assert.equal(row.simulation.supported,false)
 assert.equal(row.simulation.intendedSourceValid,false)
 assert.equal(row.simulation.dps,undefined)
 assert.equal(row.simulation.diagnostic.dps,18000)
 assert.equal(row.simulation.diagnostic.roundProof.qualifiedTrials,96)
 assert.deepEqual(row.unmetConstellations,[{character:'Sucrose',current:0,required:1}])
 assert.equal(JSON.stringify(good),before)
})
