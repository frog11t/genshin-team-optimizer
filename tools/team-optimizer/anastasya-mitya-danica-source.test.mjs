import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {anaMityaDanicaRows,anaMityaDanicaIds} from '../../libs/gi/team-optimizer-core/sourced-anastasya-mitya-danica.mjs'
const members=anaMityaDanicaRows[0].members
const slots=['flower','plume','sands','goblet','circlet']
const sets=['DisenchantmentInDeepShadow','TenacityOfTheMillelith','HeartOfTheFurnace','NoblesseOblige']
const mains=[['hp','atk','enerRech_','atk_','critRate_'],['hp','atk','eleMas','eleMas','critRate_'],['hp','atk','atk_','atk_','critRate_'],['hp','atk','enerRech_','atk_','critRate_']]
// Synthetic fixtures. No player gear/constellations inferred from the guide.
export function anaMityaDanicaFixture(cons={},ttds=false){
 const ws=['FavoniusWarbow',ttds?'ThrillingTalesOfDragonSlayers':'FavoniusCodex','FavoniusSword','FavoniusGreatsword']
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:cons[key]??0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((location,i)=>({id:'w'+i,key:ws[i],location,level:90,ascension:6,refinement:5})),artifacts:members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:sets[i],rarity:5,level:20,mainStatKey:mains[i][j],substats:[{key:'critDMG_',value:15.5},...(mains[i][j]!=='enerRech_'?[{key:'enerRech_',value:18}]:[])]})))}
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:slots.map((_,j)=>'a'+i+j)}]))
 return {inventory,loadout,members}
}
test('two distinct source-backed main-DPS handoffs, Love/Mitya alternate remains available',()=>{
 const f=anaMityaDanicaFixture()
 const list=availableRotations(f.inventory,f.loadout,members)
 for(const [i,row] of anaMityaDanicaRows.entries()){
  const p=list.find(p=>p.id==='source-'+row.id)
  assert.equal(sourceRows.filter(x=>x.id===row.id).length,1)
  assert.ok(p);assert.equal(p.body,row.body);assert.equal(p.carryRole,'main');assert.deepEqual(p.requiredBursts,{Danica:1,Anastasya:1});assert.deepEqual(row.requiresConstellations,{})
  const cfg=buildSimConfig({...f,profileId:p.id,fixedProfile:p});assert.equal(cfg.supported,true,cfg.reason);assert.equal(cfg.requiresMityaFieldEngine,true);assert.equal(cfg.requiresAnastasyaSealEngine,true)
  assert.match(p.body,i===0?/danica burst; mitya skill; anastasya skill\[hold=1\]/:/mitya skill; danica burst; anastasya skill\[hold=1\]/)
 }
 assert.ok(list.some(p=>p.id.includes('mitya-love-odette-danica')))
 assert.equal(findTeams({characters:f.inventory.characters,carry:'Anastasya',locked:members.slice(1),excluded:[],limit:Infinity}).teams.length,1)
})
for(const [i,row] of anaMityaDanicaRows.entries())for(const cons of [{},{Mitya:2},{Anastasya:6}])test(row.id+' owned '+JSON.stringify(cons),{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const f=anaMityaDanicaFixture(cons,i===0),p=availableRotations(f.inventory,f.loadout,members).find(p=>p.id==='source-'+row.id)
 for(const seed of [819229,72619]){
  const r=await simulateTeam({...f,profileId:p.id,fixedProfile:p,executable:process.env.GTO_TEST_NATIVE,seed,rounds:4,iterations:96,audit:true,requireNativeRoundProof:true,timeoutMs:35000})
  assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96)
  assert.equal(r.burstCasts.Anastasya,4);assert.equal(r.burstCasts.Danica,4)
  const a=r.detail.ensemble.characters.find(c=>c.key==='Anastasya'),d=r.detail.ensemble.characters.find(c=>c.key==='Danica')
  assert.equal(a.damageInstances.find(x=>x.key==='Palestar Edict: Doom 1 (Stellar-Conduct)')?.value,4)
  assert.equal(a.damageInstances.find(x=>x.key==='Palestar Edict: Doom 2 (Stellar-Conduct)')?.value,4)
  assert.equal(a.damageInstances.find(x=>x.key==='Palestar Edict: Doom 3 (Stellar-Conduct)')?.value??0,0)
  assert.equal(a.damageInstances.find(x=>x.key==='Palestar Edict: Doom (C6) (Stellar-Conduct)')?.value??0,cons.Anastasya===6?4:0)
  assert.equal(d.damageInstances.find(x=>x.key==='Will to Protect (Stellar-Conduct)')?.value,4)
  console.log(JSON.stringify({team:row.id,cons,seed,dps:r.dps,qualified:r.roundProof.qualifiedTrials}))
 }
})
