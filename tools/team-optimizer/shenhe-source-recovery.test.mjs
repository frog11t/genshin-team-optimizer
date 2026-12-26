import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeRequiredBurstRecovery} from '../../libs/gi/team-optimizer-core/required-burst-recovery.mjs'
import {readEquipped,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Shenhe','Ganyu','Escoffier','Furina'],team={members}
const weapons=members.map((location,i)=>({id:'w'+i,key:['FavoniusLance','FavoniusWarbow','Deathmatch','FavoniusSword'][i],location,level:90,ascension:6,refinement:1}))
const artifacts=members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:15.5}]})))
const extras=[{...artifacts[2],id:'s1',location:''},{...artifacts[7],id:'s2',location:''}]
const inventory={characters:members.map(key=>({key,level:90,ascension:6,talent:{auto:9,skill:9,burst:9},constellation:0})),weapons,artifacts:[...artifacts,...extras]}
const base=readEquipped(inventory,members).assignments
const swap=(c,id)=>({...base,[c]:{...base[c],artifactIds:base[c].artifactIds.map((x,i)=>i===2?id:x)}})
const profile={id:'source-cycle2-shenhe-ganyu-escoffier-furina',kind:'curated',members,requiredBursts:{Shenhe:1,Ganyu:1,Escoffier:1,Furina:1}}
const row={assignments:base,rotation:profile,simulation:{supported:false,reasonCode:'required-burst-missing',requiredBurstActor:'Ganyu',requiredBurstEvidence:'hidden-energy-wait'}}
test('bounded stronger owned ER recovery only for failed exact Shenhe freeze source',()=>{
 const calls=[],draft=(inv,ms,o)=>{calls.push(o);assert.equal(inv,inventory);assert.deepEqual(ms,members);return {builds:[{assignments:o.profiles.Furina.weights.enerRech_>=10?swap('Ganyu','s2'):swap('Shenhe','s1'),score:1}]}}
 const got=proposeRequiredBurstRecovery(inventory,team,[row],draft)
 assert.equal(calls.length,2);assert.equal(calls[0].maxBuilds,2);assert.equal(calls[1].maxBuilds,2)
 assert.equal(calls[1].profiles.Ganyu.weights.enerRech_,6);assert.equal(calls[1].profiles.Furina.weights.enerRech_,10)
 assert.deepEqual(calls[1].profiles.Furina.sets,[]);assert.deepEqual(calls[1].profiles.Furina.mainStats.sands,['enerRech_'])
 assert.equal(got.length,2);assert.ok(got.every(x=>x.p===profile))
 calls.length=0
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[{...row,simulation:{supported:true}}],draft).length,0);assert.equal(calls.length,0)
 const unknown={...row,rotation:{...profile,id:'different-source'}}
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[unknown],draft).length,1);assert.equal(calls.length,1);assert.equal(calls[0].maxBuilds,4)
 calls.length=0
 assert.equal(proposeRequiredBurstRecovery(inventory,team,[row],draft,{options:{fixedArtifacts:{Shenhe:{sands:'a02'},Ganyu:{sands:'a12'}}}}).length,0)
})
