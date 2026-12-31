import {createHash} from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'

const members=['Navia','Bennett','Xilonen','Fischl']
const keys=['Whiteblind','FavoniusSword','FluteOfEzpitzal','FavoniusWarbow','SerpentSpine','FesteringDesire','SkywardBlade','TheStringless']
const weapons=keys.map((key,i)=>({key,id:`w\",\uD800|${i}\\`,location:i<4?members[i]:'',lock:i<4,level:90,ascension:6,refinement:1}))
const slots=['flower','plume','sands','goblet','circlet']
const sets=['NighttimeWhispersInTheEchoingWoods','NoblesseOblige','ScrollOfTheHeroOfCinderCity','GoldenTroupe','DeepwoodMemories','GladiatorsFinale']
const artifacts=sets.flatMap((setKey,i)=>slots.flatMap((slotKey,j)=>[0,1,2].map(k=>({id:`a\",|${i}${j}${k}\\`,setKey,slotKey,
 location:k===0?members[i%4]:'',lock:k===0,rarity:5,level:k===2?19:20,
 mainStatKey:j===0?'hp':j===1?'atk':j===2?(k===0?'atk_':k===1?'enerRech_':'def_'):j===3?(k===0?'geo_dmg_':k===1?'atk_':'hp_'):(k===0?'critRate_':k===1?'critDMG_':'atk_'),
 substats:[{key:'eleMas',value:19},{key:j===4&&k===0?'critDMG_':'critRate_',value:7.8}]}))))
const good={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts}
const defaults={seedLayouts:false,maxBuilds:4,teamBuilds:4}
const variants=[defaults,{...defaults,respectLocks:true},{...defaults,allowBorrow:false},{...defaults,protectedCharacters:['Bennett','Xilonen']},
 {...defaults,requiredSets:{Navia:'NighttimeWhispersInTheEchoingWoods'}},{...defaults,requiredSets:{Navia:['NighttimeWhispersInTheEchoingWoods','GladiatorsFinale']}},
 {...defaults,uncreditedSetsByCharacter:{Navia:['NighttimeWhispersInTheEchoingWoods']}},{...defaults,profiles:{Navia:{weights:{enerRech_:2.5},mainStats:{sands:['enerRech_']}}}},
 {...defaults,minArtifactLevel:20},{...defaults,slotWidth:6,partialWidth:10,artLimit:48},{...defaults,rvWeights:{Navia:{critRate_:100,critDMG_:50,eleMas:0}},rvCache:new Map()},
 {...defaults,slotWidth:10,partialWidth:8,beamWidth:128,personalLimit:240},{...defaults,slotWidth:1,partialWidth:1,beamWidth:1,personalLimit:4,artLimit:2},
 {...defaults,profiles:{Navia:{weights:{enerRech_:Infinity}}}},{...defaults,profiles:{Navia:{weights:{enerRech_:NaN}}}}
]
test('deferred beam materialization retains legacy exact candidate order, stats and physical IDs',()=>{
// All ordinary candidate lists retain their original exact hashes. Pin-bearing
// requests now reserve items for the named wearer before the beam expands;
// only those corrected sequences intentionally have new hashes.
const expectedOrdinary=["5b42786059592f5ee0fa06339f6cce8e91f101c9a3890624995afce46109a50b", "a42aa4afce947b3b31ab7e07cf59c580c624a3f6820256336b7d6e13771d7c57", "a1d4f8ef38e31085b532e2ee07f2a1429ecfe2c854a8000b95ab438d7248a712", "5a38ad1142f2f37c3e6aa751db472faed76ecb2dbff7b4868afa0b2ac3b51b8f"]
const expectedPinned=["b7e3f5da07801d524d34daf2f14fb465f240bef252b3418c4feb714b5e85f61f", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "7b2e7a4457d3b53a2323f34ab5d1a32c1bf7d505a2a3f5acf4acae93ac87487f", "5b50eb5656e1bfc4341e62dc58d44f326d82cbd67232a6147de96142853f191f"]
let checked=0, fixtureIndex=0
for(const inp of [good,{...good,artifacts:artifacts.filter(a=>a.slotKey!=='circlet'||a.id.includes('040'))},{...good,artifacts:artifacts.map((a,i)=>i%4===0?{...a,id:undefined}:a)},{...good,artifacts:artifacts.map(a=>({...a,substats:[]}))}]){
 const bMemo=new WeakMap(),ordinary=createHash('sha256'),pinned=createHash('sha256');let pinBuilds=0,pinQueries=0
 const run=(o)=>{const a=searchGear(inp,members,{...o,_gearPreparation:bMemo});if(o.fixedArtifacts||o.fixedWeapons){pinned.update(JSON.stringify(a));pinQueries++;pinBuilds+=a.builds.length;for(const b of a.builds){for(const [c,slots] of Object.entries(o.fixedArtifacts??{}))for(const [slot,id] of Object.entries(slots))assert.equal(b.assignments[c].artifactIds[['flower','plume','sands','goblet','circlet'].indexOf(slot)],id);for(const [c,id] of Object.entries(o.fixedWeapons??{}))assert.equal(b.assignments[c].weaponId,id)}}else ordinary.update(JSON.stringify(a));checked++;return a}
 for(const o of [...variants,...variants.slice().reverse()])run(inp===good?o:{...o,allowPartialArtifacts:true})
 const row=run(defaults).builds[0]
 if(row)for(const c of members){const v=row.assignments[c],fixedArtifacts=Object.fromEntries(slots.map((s,i)=>[s,v.artifactIds[i]]));run({...defaults,fixedWeapons:{[c]:v.weaponId},fixedArtifacts:{[c]:fixedArtifacts}});run({...defaults,fixedArtifacts:{[c]:{circlet:v.artifactIds[4]}}})}
 assert.equal(ordinary.digest('hex'),expectedOrdinary[fixtureIndex])
 assert.equal(pinned.digest('hex'),expectedPinned[fixtureIndex++])
 assert.equal(pinBuilds,pinQueries*4)
}
assert.equal(checked,148)
})
