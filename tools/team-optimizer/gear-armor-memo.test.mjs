import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
const members=['Navia','Bennett','Xilonen','Fischl']
const weapons=['Whiteblind','FavoniusSword','FluteOfEzpitzal','FavoniusWarbow','SerpentSpine','FesteringDesire','SkywardBlade','TheStringless'].map((key,i)=>({key,id:'w'+i,location:i<4?members[i]:'',lock:i<4,level:90,ascension:6,refinement:1}))
const slots=['flower','plume','sands','goblet','circlet']
const sets=['NighttimeWhispersInTheEchoingWoods','NoblesseOblige','ScrollOfTheHeroOfCinderCity','GoldenTroupe','DeepwoodMemories','GladiatorsFinale']
const artifacts=sets.flatMap((setKey,i)=>slots.flatMap((slotKey,j)=>[0,1,2].map(k=>({id:'a'+i+j+k,setKey,slotKey,
 location:k===0?members[i%4]:'',lock:k===0,rarity:5,level:k===2?19:20,
 mainStatKey:j===0?'hp':j===1?'atk':j===2?(k===0?'atk_':k===1?'enerRech_':'def_'):j===3?(k===0?'geo_dmg_':k===1?'atk_':'hp_'):(k===0?'critRate_':k===1?'critDMG_':'atk_'),
 substats:[{key:'eleMas',value:19},{key:j===4&&k===0?'critDMG_':'critRate_',value:7.8}]}))))
const good={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons,artifacts}
const opts={seedLayouts:false,maxBuilds:4,teamBuilds:4}
test('per-request armor memo preserves exact full outputs across changed profile/lock/set/slot constraints',()=>{
 const memo=new WeakMap()
 const variants=[
  opts,
  {...opts,respectLocks:true},
  {...opts,allowBorrow:false},
  {...opts,protectedCharacters:['Bennett']},
  {...opts,requiredSets:{Navia:'NighttimeWhispersInTheEchoingWoods'}},
  {...opts,requiredSets:{Navia:['NighttimeWhispersInTheEchoingWoods','GladiatorsFinale']}},
  {...opts,uncreditedSetsByCharacter:{Navia:['NighttimeWhispersInTheEchoingWoods']}},
  {...opts,profiles:{Navia:{weights:{enerRech_:2.5},mainStats:{sands:['enerRech_']}}}},
  {...opts,minArtifactLevel:20},
  {...opts,slotWidth:6,partialWidth:10,artLimit:48},
  {...opts,rvWeights:{Navia:{critRate_:100,critDMG_:50,eleMas:0}},rvCache:new Map()},
 ]
 for(const o of [...variants,...variants.slice().reverse()]){
  const baseline=searchGear(good,members,o),cached=searchGear(good,members,{...o,_gearPreparation:memo})
  assert.deepEqual(cached,baseline)
 }
 const fixed=searchGear(good,members,opts).builds[0]
 const pinned={...opts,fixedArtifacts:{Navia:{sands:fixed.assignments.Navia.artifactIds[2]}},fixedWeapons:{Navia:fixed.assignments.Navia.weaponId}}
 assert.deepEqual(searchGear(good,members,{...pinned,_gearPreparation:memo}),searchGear(good,members,pinned))
})
test('a cached returned assignment cannot mutate subsequent request candidates',()=>{
 const memo=new WeakMap(),first=searchGear(good,members,{...opts,_gearPreparation:memo})
 assert(first.builds.length)
 const a=first.builds[0].assignments.Navia
 a.artifactIds[0]='bad';a.stats.atk_=99999;a.sets.GladiatorsFinale=99;delete a.artifacts.flower
 const cached=searchGear(good,members,{...opts,_gearPreparation:memo})
 assert.deepEqual(cached,searchGear(good,members,opts))
})

test('memo differentiates team-dependent set credit and reused support profiles across roster changes',()=>{
 const expanded={...good,characters:[...good.characters,{key:'Nahida',level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}],
  weapons:[...weapons,{key:'SacrificialFragments',id:'wNahida',location:'',lock:false,level:90,ascension:6,refinement:1}]}
 const dendro=['Navia','Bennett','Xilonen','Nahida'],memo=new WeakMap()
 for(const team of [members,dendro,members,dendro]){
  const options={...opts,requiredSets:{Navia:'DeepwoodMemories'}}
  assert.deepEqual(searchGear(expanded,team,{...options,_gearPreparation:memo}),searchGear(expanded,team,options))
 }
})
test('preparation and armor scoring memo never reuses caller custom main-stat values',()=>{
 const memo=new WeakMap()
 const options={...opts,mainStatValue:a=>a.mainStatKey==='hp'?3000:24}
 const a=searchGear(good,members,{...options,_gearPreparation:memo}),b=searchGear(good,members,options)
 assert.deepEqual(a,b)
 const other={...options,mainStatValue:a=>a.mainStatKey==='hp'?1500:44}
 assert.deepEqual(searchGear(good,members,{...other,_gearPreparation:memo}),searchGear(good,members,other))
})

test('memo is per inventory/job and bounded when a large sweep varies role priorities',()=>{
 // Small fixture intentionally exercises eviction without a costly real inventory.
 const small={...good,artifacts:artifacts.filter(a=>a.id.endsWith('1'))}
 const memo=new WeakMap()
 for(let i=0;i<165;i++){
  searchGear(small,members,{...opts,maxBuilds:1,slotWidth:1,partialWidth:1,artLimit:4,personalLimit:8,beamWidth:2,
   profiles:{Navia:{weights:{enerRech_:i/100+1}}},_gearPreparation:memo})
 }
 const prepared=memo.get(small).get(0)
 assert(prepared.armorMemo.size<=160)
 assert(prepared.artifactScoreMemo.size<=96)
 const independent=new WeakMap()
 const a=searchGear(small,members,{...opts,_gearPreparation:memo}),b=searchGear(small,members,{...opts,_gearPreparation:independent})
 assert.deepEqual(a,b)
 assert.notEqual(prepared,independent.get(small).get(0))
})
