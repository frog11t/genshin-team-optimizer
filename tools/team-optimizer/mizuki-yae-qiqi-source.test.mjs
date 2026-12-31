import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations,conditionalBuiltinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
const members=['YumemizukiMizuki','Odette','YaeMiko','Qiqi']
const source='source-guide-cross-mizuki-odette-yae-qiqi'
const c6Ready=source+'-c6-ready',c6Burst=source+'-c6-burst'
const fixture=cons=>({characters:members.map(key=>({key,constellation:key==='Qiqi'?cons:0}))})
test('Mizuki/Yae/Odette/Qiqi KQM example is a normal roster at C0–6; Q-dependent variants never on C0–5',()=>{
 for(let c=0;c<=6;c++){
  const inv=fixture(c),rows=builtinRotations(inv,members),ids=rows.map(p=>p.id)
  assert.ok(ids.includes(source))
  assert.equal(ids.includes(c6Ready),c===6)
  assert.equal(ids.includes(c6Burst),c===6)
  const teams=findTeams({carry:members[0],inventory:inv,locked:members.slice(1)})
  assert.equal(teams.teams.filter(t=>members.every(k=>t.members.includes(k))).length,1)
  if(c<6){
   const conditional=conditionalBuiltinRotations(inv,members).filter(p=>p.id===c6Ready||p.id===c6Burst)
   assert.equal(conditional.length,2)
   for(const p of conditional)assert.deepEqual(p.unmetConstellations,[{character:'Qiqi',current:c,required:6}])
  }else{
   const [eOnly,ready,burst]=[source,c6Ready,c6Burst].map(id=>rows.find(p=>p.id===id))
   for(const p of [eOnly,ready,burst]){
    assert.ok(availableRotations(inv,null,members).some(x=>x.id===p.id))
    assert.equal(p.active,'yaemiko')
    assert.equal(p.settleFrames,180)
   }
   assert.ok(!eOnly.body.includes('qiqi burst'))
   assert.ok(ready.body.includes('if .qiqi.burst.ready { qiqi burst; }'))
   assert.deepEqual(burst.requiredBursts,{Qiqi:1})
  }
 }
})
