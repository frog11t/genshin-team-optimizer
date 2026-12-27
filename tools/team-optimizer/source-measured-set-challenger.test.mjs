import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeSourceMeasuredSetChallenger,strictMeasuredSetResult} from '../../libs/gi/team-optimizer-core/source-measured-set-challenger.mjs'
const members=['Lyney','Durin','Fischl','Bennett'],roles=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{WanderersTroupe:4}}]))
const proof={supported:true,iterations:96,roundProof:{complete:true,qualifiedTrials:96},dps:1000}
const anchor={members,assignments:roles,rotation:{id:'source-wPkrNGTz7BnF',body:'lyney aim;'},simulation:proof}
const changed={...roles,Lyney:{...roles.Lyney,sets:{MarechausseeHunter:4},artifactIds:['new0','new1','new2','new3','new4']}}
const options={respectLocks:true,allowBorrow:false,protectedCharacters:['Amber'],fixedWeapons:{Lyney:'w0'},fixedArtifacts:{Lyney:{flower:'new0'}}}
const base={carry:'Lyney',confirmed:[anchor],perTeam:[{team:{members},options}],inventory:{},score:r=>r.simulation?.dps??-1}
test('exact source only; candidate pins every weapon and support artifact and is unranked until simulation',()=>{
 let called=0
 const row=proposeSourceMeasuredSetChallenger({...base,searchGear:(_,team,o)=>{
   called++;assert.deepEqual(team,members);assert.deepEqual(o.fixedWeapons,Object.fromEntries(members.map(k=>[k,roles[k].weaponId])));assert.equal(o.requiredSets.Lyney,'MarechausseeHunter');assert.equal(o.respectLocks,true);assert.equal(o.allowBorrow,false);assert.deepEqual(o.protectedCharacters,['Amber']);assert.equal(o.fixedArtifacts.Lyney.flower,'new0');assert.equal(o.maxBuilds,1)
   for(let k of members.slice(1))assert.deepEqual(Object.values(o.fixedArtifacts[k]),roles[k].artifactIds)
   return {builds:[{assignments:changed,score:1}]}
 }})
 assert.equal(called,1);assert.equal(row.rotation,anchor.rotation);assert.equal(row.gearSource,'source-measured-set-challenger');assert.equal(row.simulation,undefined);assert.equal(strictMeasuredSetResult(row),false)
 assert.equal(strictMeasuredSetResult({...row,simulation:{...proof,iterations:24}}),false)
 assert.equal(strictMeasuredSetResult({...row,simulation:{...proof,roundProof:{complete:false,qualifiedTrials:96}}}),false)
 assert.equal(strictMeasuredSetResult({...row,simulation:{...proof,supported:false}}),false)
 assert.equal(strictMeasuredSetResult({...row,simulation:{...proof,roundProof:{complete:true,qualifiedTrials:95}}}),false)
 assert.equal(strictMeasuredSetResult({...row,simulation:proof}),true)
})
test('unrelated source or roster, existing set, explicit required set, and incomplete native proof make no proposal',()=>{
 const never=()=>{throw Error('unrelated search invoked')}
 assert.equal(proposeSourceMeasuredSetChallenger({...base,carry:'Ganyu',searchGear:never}),null)
 assert.equal(proposeSourceMeasuredSetChallenger({...base,confirmed:[{...anchor,rotation:{id:'source-other'}}],searchGear:never}),null)
 assert.equal(proposeSourceMeasuredSetChallenger({...base,confirmed:[{...anchor,members:['Lyney','Durin','Fischl','Amber']}],searchGear:never}),null)
 assert.equal(proposeSourceMeasuredSetChallenger({...base,confirmed:[{...anchor,assignments:changed}],searchGear:never}),null)
 assert.equal(proposeSourceMeasuredSetChallenger({...base,confirmed:[{...anchor,simulation:{...proof,iterations:24}}],searchGear:never}),null)
 assert.equal(proposeSourceMeasuredSetChallenger({...base,perTeam:[{team:{members},options:{...options,requiredSets:{Lyney:'WanderersTroupe'}}}],searchGear:never}),null)
})
test('refuse changed support artifact, weapon or duplicate physical assignment',()=>{
 for(const invalid of [
  {...changed,Fischl:{...changed.Fischl,artifactIds:['other',...changed.Fischl.artifactIds.slice(1)]}},
  {...changed,Lyney:{...changed.Lyney,weaponId:'other'}},
  {...changed,Lyney:{...changed.Lyney,artifactIds:[roles.Fischl.artifactIds[0],...changed.Lyney.artifactIds.slice(1)]}},
 ]){
  assert.equal(proposeSourceMeasuredSetChallenger({...base,searchGear:()=>({builds:[{assignments:invalid,score:1}]})}),null)
 }
})
test('Cyno exact source variants reserve TF4 with default carry profile and fixed supports/weapons',()=>{
 const roster=['Cyno','Furina','Dori','Nahida'],a=Object.fromEntries(roster.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{GladiatorsFinale:4}}]))
 const z={...a,Cyno:{...a.Cyno,sets:{ThunderingFury:4},artifactIds:['t0','t1','t2','t3','t4']}}
 const common={carry:'Cyno',inventory:{},score:r=>r.simulation?.dps??-1,perTeam:[{team:{members:roster},options:{profiles:{Cyno:{weights:{enerRech_:99}}},respectLocks:true}}]}
 for(const id of ['source-W9cb7tnMQB66','source-W9cb7tnMQB66-support-q-ready']){
  const r=proposeSourceMeasuredSetChallenger({...common,confirmed:[{members:roster,rotation:{id},assignments:a,simulation:proof}],searchGear:(_,team,o)=>{
   assert.equal(o.requiredSets.Cyno,'ThunderingFury');assert.equal(o.profiles.Cyno,undefined);assert.deepEqual(o.profiles.Furina.mainStats,{sands:[],goblet:[],circlet:[]});assert.equal(o.maxBuilds,3);assert.equal(o.respectLocks,true)
   for(let k of roster){assert.equal(o.fixedWeapons[k],a[k].weaponId);if(k!=='Cyno')assert.deepEqual(Object.values(o.fixedArtifacts[k]),a[k].artifactIds)}
   return {builds:[{assignments:z,score:1}]}
  }});assert(r);assert.equal(r.rotation.id,id);assert.equal(r.simulation,undefined)
 }
 assert.equal(proposeSourceMeasuredSetChallenger({...common,confirmed:[{members:roster,rotation:{id:'source-other'},assignments:a,simulation:proof}],searchGear:()=>{throw Error('unrelated source')}}),null)
})
test('Furina exact Candace plunge strips only specialist and picks novel legal artifact draft without forcing set',()=>{
 const roster=['Furina','Candace','Xianyun','Xilonen'],a=Object.fromEntries(roster.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{MarechausseeHunter:4}}]))
 const z={...a,Furina:{...a.Furina,artifactIds:['f0','f1','f2','f3','f4']}}
 const specialist={weights:{hp_:99}}
 const common={carry:'Furina',inventory:{},score:r=>r.simulation?.dps??-1,perTeam:[{team:{members:roster},options:{profiles:{Furina:specialist,Candace:{weights:{hp_:3}}},respectLocks:true}}]}
 for(const id of ['source-guide-furina-candace-plunge-high','source-guide-furina-candace-plunge-low']){
  const r=proposeSourceMeasuredSetChallenger({...common,confirmed:[{members:roster,rotation:{id},assignments:a,simulation:proof}],searchGear:(_,team,o)=>{
   assert.equal(o.requiredSets,undefined);assert.equal(o.profiles.Furina,undefined);assert.deepEqual(o.profiles.Candace,{weights:{hp_:3}});assert.equal(o.maxBuilds,3);assert.equal(o.beamWidth,32);assert.equal(o.respectLocks,true)
   return {builds:[{assignments:a,score:2},{assignments:z,score:1}]}
  }});assert(r);assert.equal(r.rotation.id,id);assert.deepEqual(r.assignments.Furina.artifactIds,z.Furina.artifactIds);assert.equal(r.simulation,undefined)
 }
 assert.equal(proposeSourceMeasuredSetChallenger({...common,confirmed:[{members:roster,rotation:{id:'source-other'},assignments:a,simulation:proof}],searchGear:()=>{throw Error('unrelated source')}}),null)
})
test('Mualani exact Codex source reserves real HP goblet and circlet only on overcap reference',()=>{
 const roster=['Mualani','Yelan','Emilie','Xiangling'],a=Object.fromEntries(roster.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{ObsidianCodex:4},stats:{critRate_:62}}]))
 const z={...a,Mualani:{...a.Mualani,artifactIds:['m0','m1','m2','m3','m4'],artifacts:{goblet:{mainStatKey:'hp_'},circlet:{mainStatKey:'hp_'}}}}
 const wrong={...z,Mualani:{...z.Mualani,artifacts:{...z.Mualani.artifacts,circlet:{mainStatKey:'critRate_'}}}}
 const anchor={members:roster,rotation:{id:'source-DWBHgJtWkfgp'},assignments:a,simulation:proof}
 const common={carry:'Mualani',inventory:{},score:r=>r.simulation?.dps??-1,perTeam:[{team:{members:roster},options:{respectLocks:true}}]}
 const r=proposeSourceMeasuredSetChallenger({...common,confirmed:[anchor],searchGear:(_,team,o)=>{
   assert.equal(o.requiredSets,undefined);assert.deepEqual(o.profiles.Mualani.mainStats.goblet,['hp_']);assert.deepEqual(o.profiles.Mualani.mainStats.circlet,['hp_']);assert.equal(o.profiles.Mualani.softMains,false);assert.equal(o.maxBuilds,4)
   return {builds:[{assignments:wrong,score:2},{assignments:z,score:1}]}
 }});assert(r);assert.equal(r.simulation,undefined);assert.equal(r.assignments.Mualani.artifacts.circlet.mainStatKey,'hp_')
 const lowCrit={...a,Mualani:{...a.Mualani,stats:{critRate_:59}}}
 assert.equal(proposeSourceMeasuredSetChallenger({...common,confirmed:[{...anchor,assignments:lowCrit}],searchGear:()=>{throw Error('not overcap')}}),null)
})

test('Wriothesley exact Stellar source tests 4 Disenchantment with fixed gear',()=>{
 const roster=['Wriothesley','Sucrose','YaeMiko','Odette'],a=Object.fromEntries(roster.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{MarechausseeHunter:4}}]))
 const z={...a,Wriothesley:{...a.Wriothesley,sets:{DisenchantmentInDeepShadow:4},artifactIds:['x0','x1','x2','x3','x4']}}
 const common={carry:'Wriothesley',inventory:{},score:r=>r.simulation?.dps??-1,perTeam:[{team:{members:roster},options:{}}]}
 const row=proposeSourceMeasuredSetChallenger({...common,confirmed:[{members:roster,rotation:{id:'source-qa26-wrio-stellar-sucrose'},assignments:a,simulation:proof}],searchGear:(_,team,o)=>{
  assert.equal(o.requiredSets.Wriothesley,'DisenchantmentInDeepShadow');assert.equal(o.profiles.Wriothesley.weights.atk_,1.4)
  assert.equal(o.beamWidth,52);assert.equal(o.maxBuilds,3)
  for(const k of roster){assert.equal(o.fixedWeapons[k],a[k].weaponId);if(k!=='Wriothesley')assert.deepEqual(Object.values(o.fixedArtifacts[k]),a[k].artifactIds)}
  return {builds:[{assignments:z,score:1}]}
 }})
 assert(row);assert.equal(row.simulation,undefined)
 assert.equal(proposeSourceMeasuredSetChallenger({...common,confirmed:[{members:roster,rotation:{id:'source-other'},assignments:a,simulation:proof}],searchGear:()=>{throw Error('unrelated source')}}),null)
})

test('late exact Yoimiya and Ayaka source cases pin all unchanged gear and are separate from earlier case',()=>{
 for(const [carry,roster,id,set] of [
  ['Yoimiya',['Yoimiya','Escoffier','Citlali','Bennett'],'source-TqkzrB8BrCQK','ShimenawasReminiscence'],
  ['KamisatoAyaka',['KamisatoAyaka','Diona','Mona','KaedeharaKazuha'],'source-ayaka-guide-diona-mona-kazuha','BlizzardStrayer']
 ]){
  const a=Object.fromEntries(roster.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{GladiatorsFinale:4}}]))
  const z={...a,[carry]:{...a[carry],sets:{[set]:4},artifactIds:['q0','q1','q2','q3','q4']}}
  const common={carry,inventory:{},score:r=>r.simulation?.dps??-1,perTeam:[{team:{members:roster},options:{respectLocks:true}}],
   confirmed:[{members:roster,rotation:{id},assignments:a,simulation:proof}]}
  const row=proposeSourceMeasuredSetChallenger({...common,late:true,searchGear:(_,team,o)=>{
   assert.deepEqual(team,roster);assert.equal(o.requiredSets[carry],set);assert.equal(o.respectLocks,true);assert.equal(o.maxBuilds,4)
   for(const k of roster){assert.equal(o.fixedWeapons[k],a[k].weaponId);if(k!==carry)assert.deepEqual(Object.values(o.fixedArtifacts[k]),a[k].artifactIds)}
   return {builds:[{assignments:z,score:1}]}
  }});assert(row);assert.equal(row.rotation.id,id);assert.equal(row.simulation,undefined)
  assert.equal(proposeSourceMeasuredSetChallenger({...common,searchGear:()=>{throw Error('wrong phase')}}),null)
 }
 const old=['Yoimiya','Furina','Yelan','Escoffier']
 const a=Object.fromEntries(old.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>'a'+i+'-'+j),sets:{GladiatorsFinale:4}}]))
 const z={...a,Yoimiya:{...a.Yoimiya,sets:{ShimenawasReminiscence:4},artifactIds:['q0','q1','q2','q3','q4']}}
 const common={carry:'Yoimiya',inventory:{},score:r=>r.simulation?.dps??-1,perTeam:[{team:{members:old},options:{}}],confirmed:[{members:old,rotation:{id:'source-zbnDQBWJWRKq'},assignments:a,simulation:proof}]}
 assert(proposeSourceMeasuredSetChallenger({...common,searchGear:()=>({builds:[{assignments:z,score:1}]})}))
 assert.equal(proposeSourceMeasuredSetChallenger({...common,late:true,searchGear:()=>{throw Error('old case') }}),null)
})
