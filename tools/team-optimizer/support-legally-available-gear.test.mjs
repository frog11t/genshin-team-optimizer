import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeMonaGift,proposeSameSetSupportErSands} from '../../libs/gi/team-optimizer-core/support-set-neighbors.mjs'
import {EQUIPPED_SLOTS,readEquipped} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
const roster=['Ganyu','Mona','Fischl','Bennett']
function fixture(){
 const good={characters:roster.map(key=>({key,level:90,ascension:6,talent:{auto:9,skill:9,burst:9}})),
  weapons:roster.map((location,i)=>({id:'w'+i,key:['AmosBow','TheWidsith','TheStringless','SkywardBlade'][i],level:90,ascension:6,refinement:1,location})),
  artifacts:roster.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:i===1?'CelestialGift':'GladiatorsFinale',rarity:5,level:20,
  mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[]})))}
 return {good, equipped:readEquipped(good,roster).assignments}
}
const rotation={id:'fixture',body:'mona skill; fischl skill;'}
const profiles=Object.fromEntries(roster.map(k=>[k,{mainStats:{sands:[],goblet:[],circlet:[]}}]))
for(const mode of ['noBorrow','protectedAlias']){
 test('Mona chooses an available Favonius copy instead of a stronger ineligible copy: '+mode,()=>{
  const {good,equipped}=fixture()
  const opt=mode==='noBorrow'?{allowBorrow:false}:{protectedCharacters:['TravelerCryo']}
  good.weapons.push({id:'better-but-protected',key:'FavoniusCodex',level:90,ascension:6,refinement:5,location:mode==='noBorrow'?'Lisa':'Traveler'},
    {id:'available-r1',key:'FavoniusCodex',level:90,ascension:6,refinement:1,location:''})
  const rows=proposeMonaGift(good,{members:roster,rotation,assignments:equipped},searchGear,{options:{profiles,...opt}})
  assert.ok(rows.some(x=>x.assignments.Mona.weaponId==='available-r1'),JSON.stringify(rows.map(x=>x.assignments.Mona.weaponId)))
  assert.ok(rows.every(x=>x.assignments.Mona.weaponId!=='better-but-protected'))
 })
}
for(const mode of ['lockedBag','protectedAlias']){
 test('strict energy draft does not lose an available same-set ER sands to a protected first pick: '+mode,()=>{
  const {good,equipped}=fixture(),base=equipped.Fischl.artifacts.sands
  good.artifacts.push({...base,id:'01-ineligible',mainStatKey:'enerRech_',location:mode==='lockedBag'?'':'Traveler',lock:mode==='lockedBag'},
    {...base,id:'02-available',mainStatKey:'enerRech_',location:''})
  const options={profiles,...(mode==='lockedBag'?{respectLocks:true}:{protectedCharacters:['TravelerCryo']})}
  const next=proposeSameSetSupportErSands(good,roster,['Fischl'],searchGear,{options,anchor:equipped})
  assert.equal(next?.assignments.Fischl.artifactIds[2],'02-available')
 })
}
