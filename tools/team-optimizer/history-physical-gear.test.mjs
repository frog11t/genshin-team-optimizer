import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createProjectHistoryStore} from '../../libs/gi/team-optimizer-core/history-store.mjs'
const members=['Navia','Furina','Bennett','Xilonen'],scope='a'.repeat(64)
const build='qa-role-tabs1|code:'+'b'.repeat(64)+'|native-round-proof-v1'
const slots=['flower','plume','sands','goblet','circlet']
const settings={carry:'Navia',locked:[],excluded:[],rounds:2,mode:'search',objective:'average'}
const make=()=>({scope,rows:[[build,settings,{meta:{nativeRoundProof:true,roleTabsVersion:1,rounds:2,objective:'average',freezable:true,
 targetLevel:100,targetResistance:.1,searchContext:{mode:'search',locked:[],excluded:[]}},
 results:[{members,assignments:Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,weapon:{id:'w'+i},
  artifactIds:slots.map((_,j)=>'a'+i+'-'+j),artifacts:Object.fromEntries(slots.map((slotKey,j)=>[slotKey,{id:'a'+i+'-'+j,slotKey}]))}])),
 simulation:{supported:true,method:'gcsim',iterations:96,rounds:2,dps:100,seed:1,targetLevel:100,targetResistance:.1,
  memberDps:{Navia:70,Furina:15,Bennett:10,Xilonen:5},
  roundProof:{schema:'optimizer-round-proof/v1',complete:true,trials:96,qualifiedTrials:96,seed:'1',configSha256:'c'.repeat(64),
   failures:{invalid_marker_trials:0,missing_evidence_trials:0,incomplete_marker_trials:0,no_successful_combat_trials:0},
   rounds:[0,1].map(index=>({index,markerTrials:96,combatTrials:96}))}}}],otherCarryResults:[],additionalResults:[]},null]]})
const row=x=>x.rows[0][2].results[0]
test('valid full and partial owned gear plus legacy score-only rows remain restorable',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'qa-history-gear-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const store=createProjectHistoryStore(dir)
 for(const mutation of [()=>{},x=>{const g=row(x).assignments.Navia;g.weaponId='x'.repeat(200);g.weapon.id=g.weaponId},x=>{const g=row(x).assignments.Navia;g.artifactIds[1]=null;delete g.artifacts.plume},x=>delete row(x).assignments,x=>row(x).assignments={}]){
  const data=make();mutation(data);await store.put(scope,data);assert.deepEqual(await store.read(scope),data)
 }
})
test('normal measured history and metric alternate cannot persist duplicate, inconsistent or malformed physical IDs',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'qa-history-gear-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const store=createProjectHistoryStore(dir),valid=make()
 await store.put(scope,valid);const file=join(dir,'optimizer-history',scope+'.json'),before=await readFile(file,'utf8')
 for(const mutate of [
  r=>r.assignments.Furina.weaponId=r.assignments.Navia.weaponId,
  r=>{r.assignments.Furina.artifactIds[0]=r.assignments.Navia.artifactIds[0];r.assignments.Furina.artifacts.flower.id=r.assignments.Navia.artifactIds[0]},
  r=>{r.assignments.Furina.artifactIds[0]=7;r.assignments.Furina.artifacts.flower.id=7;r.assignments.Navia.artifactIds[0]='7';r.assignments.Navia.artifacts.flower.id='7'},
  r=>{r.assignments.Furina.artifactIds[0]='x'.repeat(201);r.assignments.Furina.artifacts.flower.id=r.assignments.Furina.artifactIds[0]},
  r=>{r.assignments.Furina.weaponId='bad\nkey';r.assignments.Furina.weapon.id=r.assignments.Furina.weaponId},
  r=>delete r.assignments.Furina,
  r=>r.assignments.Furina.artifactIds.pop(),
  r=>r.assignments.Furina.artifacts.flower.id='mismatched',
  r=>r.assignments.Furina.artifacts.flower.slotKey='goblet',
  r=>{r.metricLeaders={average:structuredClone(r)};r.metricLeaders.average.assignments.Furina.artifactIds[0]=r.assignments.Navia.artifactIds[0]},
 ]){
  const data=make();mutate(row(data));await assert.rejects(()=>store.put(scope,data),{status:400});assert.equal(await readFile(file,'utf8'),before)
 }
 const invalid=make();row(invalid).assignments.Furina.weaponId='w0';await writeFile(file,JSON.stringify(invalid))
 await assert.rejects(()=>store.read(scope),{status:409})
 await assert.rejects(()=>store.put(scope,valid),{status:409})
 assert.equal(await readFile(file,'utf8'),JSON.stringify(invalid))
})
