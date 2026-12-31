import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
const members=['Kaeya','Bennett','Furina','Jean'], slots=['flower','plume','sands','goblet','circlet'], sets=['GladiatorsFinale','NoblesseOblige','EmblemOfSeveredFate']
const fixture=seed=>{
 let state=seed|0; const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)|0)>>>0)/2**32, pick=a=>a[Math.floor(rnd()*a.length)]
 const characters=members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}))
 const artifacts=Array.from({length:30},(_,i)=>slots.map((slotKey,j)=>({id:(i===6?['__proto__','constructor','toString','0','9'][j]:'a'+i+','+j),slotKey,rarity:5,level:20,setKey:pick(sets),mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],location:i>=7?pick(members):'',lock:i===8,substats:[{key:'critDMG_',value:pick([7,14,21,28])}, {key:'eleMas',value:pick([21,42])}]}))).flat()
 const weapons=Array.from({length:8},(_,i)=>({id:i===4?'__proto__':i===5?'constructor':i===6?'toString':'w'+i,key:'FavoniusSword',location:i===7?pick(members):'',level:90,ascension:6,refinement:1}))
 return {characters,artifacts,weapons}
}

test('exact shortlist sharing spans different parties/locks but never different post-filter slots or score profiles',()=>{
 const inv=fixture(6391),memo=new WeakMap(),before=JSON.stringify(inv)
 const opts={seedLayouts:false,slotWidth:2,partialWidth:3,artLimit:4,personalLimit:5,weaponLimit:4,beamWidth:18,maxBuilds:4}
 let positive=0,misses=0
 for(let i=0;i<72;i++){
  const reversed=i%2!==0,team=reversed?[members[0],members[2],members[1],members[3]]:members
  const profiles=Object.fromEntries(team.map((c,j)=>[c,{sets:i%3===0?[]:sets,weapons:['FavoniusSword'],softMains:i%5!==0,
   mainStats:{sands:['atk_'],goblet:['atk_'],circlet:['critRate_']},weights:{critDMG_:i%11===0?1e307:1,eleMas:j===0?.3:.2}}]))
  const o={...opts,profiles,respectLocks:i%2===0,allowBorrow:i%7!==0,allowPartialArtifacts:i%4===0,
   protectedCharacters:i%8===0?['Kaeya']:[],uncreditedSetsByCharacter:i%5===0?{Jean:['GladiatorsFinale']}:{}}
  if(i%6===1)o.requiredSets={Jean:sets[1]}
  if(i%6===2)o.requiredSets={Jean:[sets[0],sets[1]]}
  if(i%7===1)o.fixedArtifacts={Bennett:{sands:inv.artifacts[3*5+2].id}}
  if(i%9===2)o.fixedWeapons={Jean:'constructor'}
  if(i%13===0)o.rvWeights={Jean:{critRate_:1,critDMG_:1}}
  const expected=searchGear(inv,team,o),actual=searchGear(inv,team,{...o,_gearPreparation:memo})
  assert.deepEqual(actual,expected,'selection '+i)
  if(actual.builds.length){
   positive++
   const x=actual.builds[0].assignments[team[0]]
   // Public result containers must not contaminate copies served by either cache.
   x.stats.atk=123456789;x.artifactIds[0]='MUTATED';x.sets.marker=7
   assert.deepEqual(searchGear(inv,team,{...o,_gearPreparation:memo}),expected,'mutable copy '+i)
  }else misses++
 }
 const p=memo.get(inv).get(0)
 assert.ok(positive>0&&misses>=0)
 assert.ok(p.resolvedArmor.size>0&&p.resolvedArmor.size<=64&&p.rankByScore.size>0&&p.rankByScore.size<=12)
 assert.equal(JSON.stringify(inv),before)
})
