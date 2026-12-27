import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeSourceMeasuredSetChallenger,strictMeasuredSetResult} from '../../libs/gi/team-optimizer-core/source-measured-set-challenger.mjs'
const members=['YaeMiko','Bennett','Fischl','Chevreuse'],a=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{GladiatorsFinale:4}}]))
const z={...a,Bennett:{...a.Bennett,sets:{Instructor:4},artifactIds:['b0','b1','b2','b3','b4']},Chevreuse:{...a.Chevreuse,sets:{NoblesseOblige:4},artifactIds:['c0','c1','c2','c3','c4']}}
const proof={supported:true,iterations:96,roundProof:{complete:true,qualifiedTrials:96},dps:1000}
const row={members,assignments:a,rotation:{id:'source-m87dCtnrwCcd'},simulation:proof}
const base={carry:'YaeMiko',confirmed:[row],perTeam:[{team:{members},options:{respectLocks:true,allowBorrow:false}}],inventory:{},score:r=>r.simulation?.dps??-1}
test('strict source support pair preserves carry and Fischl artifacts and all weapons',()=>{
 const res=proposeSourceMeasuredSetChallenger({...base,searchGear:(_,m,o)=>{
  assert.deepEqual(o.requiredSets,{Bennett:'Instructor',Chevreuse:'NoblesseOblige'})
  assert.equal(o.respectLocks,true);assert.equal(o.allowBorrow,false);assert.equal(o.maxBuilds,4)
  for(const k of members)assert.equal(o.fixedWeapons[k],a[k].weaponId)
  for(const k of ['YaeMiko','Fischl'])assert.deepEqual(Object.values(o.fixedArtifacts[k]),a[k].artifactIds)
  return {builds:[{assignments:z,score:1}]}
 }})
 assert(res);assert.equal(res.simulation,undefined);assert.equal(strictMeasuredSetResult(res),false)
})
test('no source, no strict proof, no override explicit set/gear; refuse invalid physical draft',()=>{
 const never=()=>{throw Error('unexpected search')}
 for(const confirmed of [[{...row,rotation:{id:'custom'}}],[{...row,simulation:{...proof,iterations:24}}],[{...row,assignments:z}]])assert.equal(proposeSourceMeasuredSetChallenger({...base,confirmed,searchGear:never}),null)
 for(const options of [{requiredSets:{Chevreuse:'ScrollOfTheHeroOfCinderCity'}},{fixedArtifacts:{Bennett:{flower:'a1-0'}}}])assert.equal(proposeSourceMeasuredSetChallenger({...base,perTeam:[{team:{members},options}],searchGear:never}),null)
 for(const invalid of [{...z,YaeMiko:{...z.YaeMiko,weaponId:'wrong'}},{...z,Fischl:{...z.Fischl,artifactIds:['wrong',...z.Fischl.artifactIds.slice(1)]}},{...z,Bennett:{...z.Bennett,artifactIds:[z.Chevreuse.artifactIds[0],...z.Bennett.artifactIds.slice(1)]}}])assert.equal(proposeSourceMeasuredSetChallenger({...base,searchGear:()=>({builds:[{assignments:invalid}]})}),null)
})


test('the exact C4+ source uses same physically measured support pair; no invented rotations',()=>{
 const c4={...row,rotation:{id:'source-JcTbbjqp6k6z'}}
 const r=proposeSourceMeasuredSetChallenger({...base,confirmed:[c4],searchGear:(_,m,o)=>{
  assert.deepEqual(o.requiredSets,{Bennett:'Instructor',Chevreuse:'NoblesseOblige'})
  for(const k of members)assert.equal(o.fixedWeapons[k],a[k].weaponId)
  return {builds:[{assignments:z,score:1}]}
 }})
 assert(r);assert.equal(r.rotation,c4.rotation);assert.equal(r.simulation,undefined)
})
