import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations,buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'

const id='source-qa26-eula-db-furina-esco-mika'
const members=['Eula','Furina','Escoffier','Mika']
const weapons=['WasterGreatsword','DullBlade','BeginnersProtector','BeginnersProtector']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:weapons.map((key,i)=>({id:'w'+i,key,level:1,ascension:0,refinement:1})),artifacts:[]}
const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,null,null,null,null]}]))
const p=availableRotations(inventory,loadout,members).find(p=>p.id===id)
assert.ok(p)
test('the exact two-cycle Eula source fails early for 3+ cycles instead of being misdiagnosed as low ER',async()=>{
 const r=sourceRows.find(x=>'source-'+x.id===id)
 assert.equal(r.maxRounds,2)
 assert.equal(p.maxRounds,2)
 assert.equal(p.body,r.body)
 assert.match(p.body,/if i \{ escoffier burst; \} if !i \{ mika burst; \}/)
 assert.deepEqual(p.requiredBursts,{Eula:1,Furina:1,Escoffier:.5,Mika:.5})
 const base={inventory,loadout,members,fixedProfile:p,iterations:96}
 assert.equal(buildSimConfig({...base,rounds:2}).supported,true)
 for(const rounds of [3,4,5,6]){
  const result=await simulateTeam({...base,rounds,executable:'/nonexistent-native-binary'})
  assert.equal(result.supported,false)
  assert.equal(result.reasonCode,'source-round-limit')
  assert.equal(result.maxSupportedRounds,2)
 }
 assert.notEqual(rotationBehaviorKey(p),rotationBehaviorKey({...p,maxRounds:undefined}))
})
test('an exact custom replay retains the source horizon, but unrelated Eula sources are not restricted',async()=>{
 const calls=[],deps={executable:'fixture',modules:{sim:{availableRotations:()=>[p],supportsSeed:async()=>true,hasNativeRoundProof:async()=>true,
   simulateTeam:async args=>{calls.push(args);return simulateTeam({...args,executable:'/nonexistent-native-binary'})}}}}
 const r=await runRotationReplay({inventory,carry:'Eula',members,loadout,customRotation:{members,baseId:id,body:p.body},rounds:4,objective:'average'},deps)
 assert.equal(r.custom.reasonCode,'source-round-limit')
 assert.equal(r.reference.reasonCode,'source-round-limit')
 assert.equal(calls.length,1)
 const otherMembers=['Eula','Furina','Rosaria','Mika'],otherInv={...inventory,characters:otherMembers.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}}))}
 const other=availableRotations(otherInv,null,otherMembers).find(p=>p.id==='source-qa26-eula-db-furina-rosaria-mika')
 assert.ok(other)
 assert.equal(other.maxRounds,undefined)
 assert.deepEqual(other.requiredBursts,{Eula:1,Furina:1,Rosaria:1,Mika:1})
})

test('the no-result UI distinguishes source horizon from missing energy',async()=>{
 const {readFile}=await import('node:fs/promises'),vm=await import('node:vm')
 const app=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
 const start=app.indexOf('function emptySearchStatus('),end=app.indexOf('function render(out)',start)
 assert.ok(start>=0&&end>start)
 const ctx={list:x=>Array.isArray(x)?x:[],nameOf:k=>k}
 vm.runInNewContext(app.slice(start,end)+'\nthis.status=emptySearchStatus;',ctx)
 const opts={engine:true,carry:'Eula',automatic:true,manual:true},meta={teamCandidates:1}
 const limit={members,reason:'source-round-limit',maxSupportedRounds:2}
 assert.match(ctx.status(meta,[limit],opts),/Выбери максимум 2/)
 assert.doesNotMatch(ctx.status(meta,[limit,{members,reason:'screen-failed'}],opts),/Выбери максимум 2/)
})
