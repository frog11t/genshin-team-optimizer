import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSimConfig,createSimulationMemo,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const members=['Neuvillette','Furina','Fischl','Jean']
const slots=['flower','plume','sands','goblet','circlet']
const other=['Instructor','TheExile','Berserker','MartialArtist','Gambler']
const profile={id:'qa-starter-sets',kind:'custom',members,active:'neuvillette',body:'neuvillette skill, charge; furina attack; fischl attack; jean attack; wait(60);'}
function inputs(key,count){
 const weapons=['PrototypeAmber','FavoniusSword','FavoniusWarbow','SacrificialSword'].map((key,i)=>({id:'w'+i,key,ascension:6,level:90,refinement:1}))
 const artifacts=slots.map((slotKey,i)=>({id:'a'+i,slotKey,setKey:i<count?key:other[i],location:members[0],rarity:3,level:0,mainStatKey:['hp','atk','hp_','hydro_dmg_','critRate_'][i],substats:[]}))
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts}
 const loadout=Object.fromEntries(members.map((m,i)=>[m,{weaponId:'w'+i,artifactIds:i===0?artifacts.map(a=>a.id):slots.map(()=>null)}]))
 return {inventory,loadout,members,fixedProfile:profile,rounds:2,iterations:96,simMemo:createSimulationMemo(inventory)}
}
const cfg=opts=>{const a=buildSimConfig(opts);assert.equal(a.supported,true,a.reason);return a.config}
const wearerStat=(config,k)=>Number(config.split('\n').find(s=>s.startsWith('neuvillette add stats ')).match(new RegExp('(?: |^)'+k+'=([0-9.]+)'))?.[1]??0)
test('starter sets in the combat-only profile apply the verified 2pc stat once, never to teammates, and need no unsupported native set key',()=>{
 for(const [set,stat,bonus] of [['Adventurer','hp',1000],['LuckyDog','def',100]])for(const n of [0,1,2,3,4,5]){
  const opts=inputs(set,n),before=JSON.stringify(opts.inventory)
  const x=cfg(opts), base=cfg(inputs(set,0))
  assert.equal(wearerStat(x,stat)-wearerStat(base,stat),n>=2?bonus:0,set+' count '+n)
  assert(!x.toLowerCase().includes('add set="'+set.toLowerCase()+'"'))
  assert.equal(x.split('\n').filter(s=>/^(?:furina|fischl|jean) add stats /.test(s)).length,0)
  assert.equal(cfg(opts),x,'cached repeat must not stack the set')
  assert.equal(JSON.stringify(opts.inventory),before)
 }
})
test('a mixed 2+2 build receives both stat bonuses but split teammate pieces never combine',()=>{
 const a=inputs('Adventurer',2), baseline=cfg(inputs('Adventurer',0))
 a.inventory.artifacts[2].setKey='LuckyDog';a.inventory.artifacts[3].setKey='LuckyDog'
 const mixed=cfg(a)
 assert.equal(wearerStat(mixed,'hp')-wearerStat(baseline,'hp'),1000)
 assert.equal(wearerStat(mixed,'def')-wearerStat(baseline,'def'),100)
 const b=inputs('Adventurer',2)
 b.loadout.Furina.artifactIds[1]=b.loadout.Neuvillette.artifactIds[1]
 b.loadout.Neuvillette.artifactIds[1]=null
 const split=cfg(b)
 assert.equal(wearerStat(split,'hp'),wearerStat(baseline,'hp'))
 assert(!split.split('\n').some(s=>s.startsWith('furina add stats ')&&/ hp=/.test(s)))
})
const binary=process.env.GTO_STARTER_SET_TEST_ENGINE
test('native 96/96: both legitimate starter sets complete the paired two-round test',{skip:!binary},async()=>{
 for(const [set,seed] of [['Adventurer',40412],['LuckyDog',27632]]){
  const result=await simulateTeam({...inputs(set,4),executable:binary,seed,audit:true,requireNativeRoundProof:true})
  assert.equal(result.supported,true,result.reason);assert.equal(result.roundProof.complete,true)
  assert.equal(result.roundProof.qualifiedTrials,96)
 }
})
