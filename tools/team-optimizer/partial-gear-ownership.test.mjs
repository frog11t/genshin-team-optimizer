import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const team=['Neuvillette','Furina','Fischl','Jean']
const weapons=['PrototypeAmber','FavoniusSword','FavoniusWarbow','SacrificialSword'].map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:1}))
const flower={slotKey:'flower',rarity:5,level:20,mainStatKey:'hp',setKey:'MarechausseeHunter',substats:[]}
const good={characters:team.map(key=>({key,level:90,ascension:6,constellation:0})),weapons,artifacts:[]}
const opts={fixedWeapons:Object.fromEntries(team.map((t,i)=>[t,weapons[i].id])),allowPartialArtifacts:true,seedLayouts:false,beamWidth:128,maxBuilds:32}
test('budget gear can use legal empty slots if global stock counts four artifacts but an ownership policy leaves fewer assignable',()=>{
 for(const [policy,rows,n] of [
  [{respectLocks:true},[{location:team[0],lock:true},{location:'',lock:true},{location:'',lock:true},{location:'',lock:true}],1],
  [{allowBorrow:false},[{location:team[0]},{location:'Bennett'},{location:'Diona'},{location:''}],2],
  [{protectedCharacters:['Bennett']},[{location:'Bennett'},{location:''},{location:'Diona'},{location:team[0]}],3],
 ]){
  const inv={...good,artifacts:rows.map((r,i)=>({...flower,...r,id:'f'+i}))}
  const builds=searchGear(inv,team,{...opts,...policy}).builds
  assert.ok(builds.length,JSON.stringify(policy))
  const actual=builds.map(b=>{
   assert.deepEqual(checkAssignment(b.assignments,team,{allowPartial:true}),[])
   const assigned=team.map(c=>[c,b.assignments[c].artifactIds[0]]).filter(([,id])=>id!==null)
   for(const [c,id] of assigned){const a=inv.artifacts.find(x=>x.id===id);if(a.lock||policy.allowBorrow===false&&a.location||policy.protectedCharacters?.includes(a.location))assert.equal(a.location,c)}
   return assigned.length
  })
  assert.equal(Math.max(...actual),n)
 }
})
test('all four legal fixed-owner flowers are always used when enough distinct ones exist',()=>{
 const inv={...good,artifacts:team.map((location,i)=>({...flower,id:'f'+i,lock:true,location}))}
 for(const b of searchGear(inv,team,{...opts,respectLocks:true}).builds)assert.deepEqual(team.map(c=>b.assignments[c].artifactIds[0]),['f0','f1','f2','f3'])
 assert(searchGear(inv,team,{...opts,respectLocks:true}).builds.length)
})
