import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {artifactDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {artifactRollBudgetExceeded,artifactSubstatCap} from '../../team-optimizer/artifact-rv.mjs'
import {runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
const read=n=>readFile(new URL('../../team-optimizer/'+n,import.meta.url),'utf8')
const app=await read('app.js'),ctx=vm.createContext({})
vm.runInContext(await read('artifact-rv.js'),ctx)
vm.runInContext(app.slice(app.indexOf('function countUiInvalidGear('),app.indexOf('// Enforce the same strict-round'))+';this.count=countUiInvalidGear;',ctx)
const piece=(vals,rarity=5,level=20)=>({id:'p',slotKey:'plume',mainStatKey:'atk',setKey:'NoblesseOblige',rarity,level,substats:vals.map(([key,value])=>({key,value}))})
const four=v=>[['critRate_',19.4],['critDMG_',15.5],['atk_',v],['enerRech_',6.5]]
for(const [title,a,bad] of [
 ['perfect 5+2+1+1 rolls at 5 stars',piece(four(5.8)),false],
 ['impossible 5+2+2+1 rolls despite each legal line',piece(four(11.7)),true],
 ['ten flat-stat rolls including normal display rounding',piece([['hp',1494],['def',46],['eleMas',47],['critRate_',3.9]]),true],
 ['nine flat-stat rolls including normal display rounding',piece([['hp',1494],['def',46],['eleMas',23],['critRate_',3.9]]),false],
 ['four-star at +12 can have six rolls',piece([['critRate_',9.3],['critDMG_',6.2],['atk_',4.7],['enerRech_',5.2]],4,12),false],
 ['four-star at +12 cannot have seven rolls',piece([['critRate_',9.3],['critDMG_',12.4],['atk_',4.7],['enerRech_',5.2]],4,12),true],
 ['incomplete export remains usable, not projected',piece([['critRate_',0],['',0],['atk_',5.8]]),false],
 ['previewed fourth line outside GOOD.substats not counted',{...piece(four(5.8)),unactivatedSubstats:[{key:'def_',value:31}]},false],
]){
 test(title,()=>{
  assert.equal(artifactRollBudgetExceeded(a.rarity,a.level,a.substats),bad)
  assert.equal(Boolean(artifactDataIssue(a)),bad)
  assert.equal(ctx.count({artifacts:[a],weapons:[]}).artifacts,Number(bad))
  for(const {key,value} of a.substats)if(key)assert.ok(value<=artifactSubstatCap(a.rarity,a.level,key),'every single line is permitted')
 })
}
test('native proof cannot be obtained by adding an impossible tenth roll',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const members=['Neuvillette','Furina','Xilonen','Durin'],carry=members[0]
 const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((k,i)=>({id:'w'+i,key:i===0?'FavoniusCodex':'FavoniusSword',level:90,ascension:6,refinement:1})),artifacts:[]}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:[null,i===0?'p':null,null,null,null]}]))
 const raw={inventory,members,carry,loadout,rounds:2,customRotation:{members,body:'neuvillette attack; wait(120);'}}
 for(const [value,legal] of [[5.8,true],[11.7,false]]){
  inventory.artifacts=[piece(four(value))]
  const {custom:r}=await runRotationReplay(raw,{executable:process.env.GTO_TEST_NATIVE})
  assert.equal(r.supported,legal)
  if(legal)assert.equal(r.roundProof.qualifiedTrials,96)
  else {assert.equal(r.dps,undefined);assert.match(r.reason,/Сумма допстатов/)}
 }
})
