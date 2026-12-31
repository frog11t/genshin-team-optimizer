import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {clorindeStellarNicoleId,clorindeStellarNicoleRows} from '../../libs/gi/team-optimizer-core/sourced-clorinde-stellar-nicole.mjs'
const members=['Clorinde','YaeMiko','Odette','Nicole'],slots=['flower','plume','sands','goblet','circlet']
const specs={
 Clorinde:['TheBlackSword','FragmentOfHarmonicWhimsy',['hp','atk','atk_','electro_dmg_','critRate_']],
 YaeMiko:['TheWidsith','DisenchantmentInDeepShadow',['hp','atk','atk_','atk_','critRate_']],
 Odette:['ExaiphanesBlade','HeartOfTheFurnace',['hp','atk','atk_','atk_','critRate_']],
 Nicole:['OathswornEye','CelestialGift',['hp','atk','atk_','atk_','atk_']]
}
export function fixture(cons){
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:cons[key]??0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((location,i)=>({id:'w'+i,key:specs[location][0],location,level:90,ascension:6,refinement:5})),artifacts:members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:specs[location][1],rarity:5,level:20,mainStatKey:specs[location][2][j],substats:[{key:'critDMG_',value:15.5}]})))}
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:slots.map((_,j)=>'a'+i+j)}]))
 return {inventory,loadout,members}
}


const row=clorindeStellarNicoleRows[0],id='source-'+clorindeStellarNicoleId
test('Clorinde Stella-Conduct source registers exactly once, requires real roster, no forced constellations',()=>{
 const f=fixture({})
 assert.equal(sourceRows.filter(x=>x.id===row.id).length,1)
 assert.equal(sourceRows.filter(x=>x.carry===row.carry&&x.members.slice().sort().join('|')===members.slice().sort().join('|')).length,1)
 const p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 assert.ok(p);assert.equal(p.body,row.body);assert.equal(p.source,row.link)
 assert.deepEqual(p.requiredBursts,{Clorinde:0.5});assert.deepEqual(row.requiresConstellations,{})
 assert.equal(findTeams({characters:f.inventory.characters,carry:'Clorinde',locked:members.slice(1),excluded:[],limit:Infinity}).teams.length,1)
 const cfg=buildSimConfig({...f,profileId:id,fixedProfile:p});assert.equal(cfg.supported,true,cfg.reason)
})
for(const cons of [{},{Clorinde:1},{Clorinde:6}])test('Clorinde SSC: literal alternating Q and live BoL branch at '+JSON.stringify(cons),{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const f=fixture(cons),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 for(const seed of [819229,72619]){
  const r=await simulateTeam({...f,profileId:id,fixedProfile:p,executable:process.env.GTO_TEST_NATIVE,seed,rounds:4,iterations:96,audit:true,requireNativeRoundProof:true,timeoutMs:35000})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96)
  assert.deepEqual(r.burstCasts,{Clorinde:2,YaeMiko:0,Odette:0,Nicole:0})
  const c=r.detail.ensemble.characters.find(x=>x.key==='Clorinde')
  assert.equal(c.actions.find(x=>x.key==='attack').value,72);assert.equal(c.actions.find(x=>x.key==='skill').value,28)
  assert.equal(c.damageInstances.find(x=>x.key==='Impale the Night (100%+ BoL)').value,72)
  assert.equal(c.damageInstances.filter(x=>x.key.startsWith('Swift Hunt (Piercing Shot)')).reduce((a,x)=>a+x.value,0),72)
  assert.equal(c.damageInstances.filter(x=>x.key.startsWith('Swift Hunt (Normal shot)')).reduce((a,x)=>a+x.value,0),0)
  assert.deepEqual(r.sampleRoundActions.rounds.map(x=>x.byCharacter.Clorinde.burst),[1,0,1,0])
  assert.ok(r.sampleRoundActions.rounds.every(x=>x.byCharacter.Clorinde.skill===7&&x.byCharacter.YaeMiko.skill===3&&x.byCharacter.Odette.skill===2&&x.byCharacter.Nicole.skill===1))
  console.log(JSON.stringify({cons,seed,dps:r.dps,qualified:r.roundProof.qualifiedTrials,duration:r.duration,memberDps:r.memberDps}))
 }
})
