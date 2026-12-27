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
const expected=['d9d971723c50805420e41f643b8ef5e836e1343a0e8a6b2b8969a112d8dfd8ba','a42aa4afce947b3b31ab7e07cf59c580c624a3f6820256336b7d6e13771d7c57','bbeae7424037ba43b29a0ff977944ac9cc031b7243c47acbe1ec6c5367f2801f','d72379563fe882c5a622b7882c03acacbd10301d7942a943a6764c5819e76641']
let checked=0, fixtureIndex=0
for(const inp of [good,{...good,artifacts:artifacts.filter(a=>a.slotKey!=='circlet'||a.id.includes('040'))},{...good,artifacts:artifacts.map((a,i)=>i%4===0?{...a,id:undefined}:a)},{...good,artifacts:artifacts.map(a=>({...a,substats:[]}))}]){
 const bMemo=new WeakMap(),hash=createHash('sha256')
 const run=(o)=>{const a=searchGear(inp,members,{...o,_gearPreparation:bMemo});hash.update(JSON.stringify(a));checked++;return a}
 for(const o of [...variants,...variants.slice().reverse()])run(inp===good?o:{...o,allowPartialArtifacts:true})
 const row=run(defaults).builds[0]
 if(row)for(const c of members){const v=row.assignments[c],fixedArtifacts=Object.fromEntries(slots.map((s,i)=>[s,v.artifactIds[i]]));run({...defaults,fixedWeapons:{[c]:v.weaponId},fixedArtifacts:{[c]:fixedArtifacts}});run({...defaults,fixedArtifacts:{[c]:{circlet:v.artifactIds[4]}}})}
 assert.equal(hash.digest('hex'),expected[fixtureIndex++])
}
assert.equal(checked,148)
})
