import test from 'node:test'
import assert from 'node:assert/strict'
import { sourceRows } from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import { findTeams } from '../../libs/gi/team-optimizer-core/team-search.mjs'
import { availableRotations,buildSimConfig,simulateTeam } from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import { mityaDanicaAkelarreId,mityaDanicaAkelarreSource } from '../../libs/gi/team-optimizer-core/sourced-mitya-danica-akelarre.mjs'
const members=['Mitya','Danica','YaeMiko','Odette']
const id='source-'+mityaDanicaAkelarreId
const slots=['flower','plume','sands','goblet','circlet']
const sets=['GildedDreams','TenacityOfTheMillelith','GoldenTroupe','HeartOfTheFurnace']
const ws=['FavoniusCodex','FavoniusGreatsword','FavoniusCodex','FavoniusSword']
const mains={Mitya:['hp','atk','enerRech_','eleMas','critRate_'],Danica:['hp','atk','enerRech_','atk_','critRate_'],YaeMiko:['hp','atk','atk_','atk_','critRate_'],Odette:['hp','atk','atk_','atk_','critRate_']}
// Synthetic high ER fixture, not a claimed owner build.
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:members.map((location,i)=>({id:'w'+i,key:ws[i],location,level:90,ascension:6,refinement:5})),
 artifacts:members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:sets[i],rarity:5,level:20,mainStatKey:mains[location][j],substats:[{key:'critDMG_',value:15.5},...(mains[location][j]!=='enerRech_'?[{key:'enerRech_',value:18.0}]:[])]})))}
const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:slots.map((_,j)=>'a'+i+j)}]))
const profile=()=>availableRotations(inventory,loadout,members).find(p=>p.id===id)
test('new source Mitya/Danica/Yae/Odette is an ordinary C0 roster, not duplicate or constellation-gated',()=>{
 assert.equal(sourceRows.filter(x=>x.id===mityaDanicaAkelarreId).length,1)
 assert.equal(sourceRows.filter(x=>x.carry==='Mitya'&&x.members.slice().sort().join('|')===members.slice().sort().join('|')).length,1)
 const list=findTeams({characters:inventory.characters,carry:members[0],locked:members.slice(1),excluded:[],limit:Infinity})
 assert.equal(list.teams.length,1)
 const p=profile()
 assert.ok(p)
 assert.equal(p.source,mityaDanicaAkelarreSource)
 assert.equal(p.kind,'curated')
 assert.deepEqual(p.requiredBursts,{Mitya:1,Danica:1})
 assert.ok(p.body.startsWith('if i==0 { danica skill; }'))
 // Test ordinary native actor gate, not hidden test-only source.
 const cfg=buildSimConfig({inventory,loadout,members,profileId:id,fixedProfile:p})
 assert.equal(cfg.supported,true,cfg.reason)
 assert.equal(cfg.requiresMityaFieldEngine,true)
})
test('new Mitya source has 96/96 complete native trials with four guards and three charged attacks per round',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const p=profile()
 for(const seed of [254123,819229]){
  const r=await simulateTeam({inventory,loadout,members,profileId:id,fixedProfile:p,executable:process.env.GTO_TEST_NATIVE,seed,rounds:4,iterations:96,audit:true,requireNativeRoundProof:true,timeoutMs:25000})
  assert.equal(r.supported,true,r.reason)
  assert.equal(r.roundProof.qualifiedTrials,96)
  assert.equal(r.burstCasts.Mitya,4)
  assert.equal(r.burstCasts.Danica,4)
  const m=r.detail.ensemble.characters.find(x=>x.key==='Mitya')
  const d=r.detail.ensemble.characters.find(x=>x.key==='Danica')
  assert.equal(m.actions.find(a=>a.key==='charge').value,12)
  assert.equal(d.damageInstances.find(a=>a.key==='Will to Protect (Stellar-Conduct)').value,4)
  assert.equal(d.actions.find(a=>a.key==='skill').value,1)
 }
})
