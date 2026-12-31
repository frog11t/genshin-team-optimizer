import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {mityaQiqiValeriyId,mityaQiqiValeriyRows} from '../../libs/gi/team-optimizer-core/sourced-mitya-yae-qiqi-valeriy.mjs'
const members=['Mitya','YaeMiko','Qiqi','Valeriy'],slots=['flower','plume','sands','goblet','circlet']
const specs={
 Mitya:['SacrificialFragments','GildedDreams',['hp','atk','eleMas','eleMas','critRate_']],
 YaeMiko:['TheWidsith','DisenchantmentInDeepShadow',['hp','atk','atk_','atk_','critRate_']],
 Qiqi:['FavoniusSword','HeartOfTheFurnace',['hp','atk','atk_','atk_','critRate_']],
 Valeriy:['FavoniusSword','ADayCarvedFromRisingWinds',['hp','atk','enerRech_','eleMas','critRate_']]
}
export function fixture(cons){
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:cons[key]??0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((location,i)=>({id:'w'+i,key:specs[location][0],location,level:90,ascension:6,refinement:5})),artifacts:members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:specs[location][1],rarity:5,level:20,mainStatKey:specs[location][2][j],substats:[{key:'critDMG_',value:15.5},...(specs[location][2][j]!=='enerRech_'?[{key:'enerRech_',value:18}]:[])]})))}
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:slots.map((_,j)=>'a'+i+j)}]))
 return {inventory,loadout,members}
}

const row=mityaQiqiValeriyRows[0],id='source-'+mityaQiqiValeriyId
test('Mitya new Odette-less source accepts actual C0 support, separate C6 personal combo',()=>{
 const f=fixture({})
 assert.equal(sourceRows.filter(x=>x.id===row.id).length,1)
 assert.equal(sourceRows.filter(x=>x.carry===row.carry&&x.members.slice().sort().join('|')===members.slice().sort().join('|')).length,1)
 const p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 assert.ok(p);assert.equal(p.body,row.body);assert.equal(p.source,row.link)
 assert.deepEqual(p.requiredBursts,{Mitya:1,Valeriy:1})
 assert.deepEqual(row.requiresConstellations,{})
 assert.equal(findTeams({characters:f.inventory.characters,carry:'Mitya',locked:members.slice(1),excluded:[],limit:Infinity}).teams.length,1)
 const cfg=buildSimConfig({...f,profileId:id,fixedProfile:p});assert.equal(cfg.supported,true,cfg.reason);assert.equal(cfg.requiresMityaFieldEngine,true)
})
for(const cons of [{},{YaeMiko:1,Qiqi:2,Valeriy:6},{Mitya:1,YaeMiko:1,Qiqi:2,Valeriy:6},{Mitya:6,YaeMiko:1,Qiqi:2,Valeriy:6}])test('Mitya/Qiqi native exact owned '+JSON.stringify(cons),{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const f=fixture(cons),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id===id)
 for(const seed of [819229,72619]){
  const r=await simulateTeam({...f,profileId:id,fixedProfile:p,executable:process.env.GTO_TEST_NATIVE,seed,rounds:4,iterations:96,audit:true,requireNativeRoundProof:true,timeoutMs:35000})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96)
  assert.equal(r.burstCasts.Mitya,4);assert.equal(r.burstCasts.Valeriy,4);assert.equal(r.burstCasts.Qiqi,0);assert.equal(r.burstCasts.YaeMiko,0)
  const m=r.detail.ensemble.characters.find(x=>x.key==='Mitya'),q=r.detail.ensemble.characters.find(x=>x.key==='Qiqi')
  assert.equal(m.actions.find(x=>x.key==='charge')?.value,cons.Mitya===6?8:12)
  assert.equal(m.actions.find(x=>x.key==='skill')?.value,4)
  assert.equal(m.actions.find(x=>x.key==='attack')?.value??0,cons.Mitya===6?0:8)
  assert.equal(q.actions.find(x=>x.key==='skill')?.value,4);assert.equal(q.actions.find(x=>x.key==='attack')?.value,4)
  assert.equal(m.damageInstances.find(x=>x.key==='Gradient Detonation')?.value,cons.Mitya===6?8:12)
  console.log(JSON.stringify({cons,seed,dps:r.dps,qualified:r.roundProof.qualifiedTrials,duration:r.duration,memberDps:r.memberDps}))
 }
})
