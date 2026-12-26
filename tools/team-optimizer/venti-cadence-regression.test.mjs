import test from 'node:test'
import assert from 'node:assert/strict'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {extraPersonalRotations} from '../../libs/gi/team-optimizer-core/extra-personal-profiles.mjs'
const fish=['Venti','Faruzan','Fischl','Bennett'],alb=['Venti','Faruzan','Albedo','Bennett']
const input=(members,cons)=>({characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Faruzan'?cons:0,talent:{auto:9,skill:9,burst:9}})),weapons:[],artifacts:[]})
const mandatory={Venti:1,Faruzan:1,Bennett:1}
const source='source-qa26-venti-faru-fischl-bennett-c6-20s'

test('C6 Faruzan + Fischl uses only the registered complete KQM personal cycle, not shorter Q-skipping duplicates',()=>{
 const profiles=availableRotations(input(fish,6),null,fish)
 assert.ok(profiles.some(p=>p.id===source))
 assert.ok(!profiles.some(p=>p.id.startsWith('generated-venti-personal-attack-')))
 const p=profiles.find(p=>p.id===source)
 assert.deepEqual(p.requiredBursts,mandatory)
 assert.match(p.body,/cycleElapsed<1200/)
 assert.match(p.body,/venti attack:5,dash,attack:5,skill,attack:5/)
})
test('pre-C6 Fischl and Albedo fallbacks preserve source order, full burst cadence and actual 20s recharge interval',()=>{
 for(const cons of [0,1,2,5,6]){
  for(const roster of [fish,alb]){
   const inv=input(roster,cons),fallbacks=extraPersonalRotations(inv,roster)
   if(roster===fish&&cons===6){assert.equal(fallbacks.length,0);continue}
   assert.equal(fallbacks.length,1)
   const [p]=fallbacks
   assert.deepEqual(p.requiredBursts,mandatory)
   assert.match(p.id,/attack-sustained$/)
   assert.match(p.source,/#Example_Teams-2$/)
   assert.match(p.body,/^let cycleStart=f\(\);/)
   assert.match(p.body,/cycleElapsed<1200 \{ wait\(1200-cycleElapsed\); \}/)
   assert.match(p.body,/venti attack:5,dash,attack:5,skill,attack:5;/)
   if(cons<6)assert.match(p.body,/faruzan skill,aim;/)
   else assert.match(p.body,/faruzan skill;/)
   if(roster===alb){
    assert.equal(p.active,cons<2?'albedo':'faruzan')
    const fa=p.body.indexOf('faruzan skill'),al=p.body.indexOf('albedo skill')
    assert.equal(fa<al,cons>=2)
    const ventiQ=p.body.indexOf('venti burst'),bennetAfter=p.body.indexOf('bennett skill;',ventiQ)
    assert.ok(bennetAfter>ventiQ&&bennetAfter<p.body.indexOf('venti attack:5'))
    if(cons===6)assert.match(p.body,/if \.albedo\.burst\.ready \{ albedo burst; \} else \{ albedo attack:2; \}/)
    else assert.match(p.body,/albedo skill,attack;/)
   }else{
    assert.match(p.body,/if \.fischl\.skill\.ready \{ fischl skill; \} else \{ fischl burst; \}/)
    assert.match(p.body,/venti attack:5,dash,attack:5,skill,attack:5; bennett skill,attack:2;/)
   }
   assert.ok(!availableRotations(inv,null,roster).some(p=>p.id===source))
  }
 }
})
test('unrelated Venti source and Kaeya fallback remain available',()=>{
 const members=['Venti','Durin','Furina','Bennett']
 const p=availableRotations(input(members,6),null,members).find(x=>x.id==='source-qa26-venti-durin-furina-bennett')
 assert.ok(p)
 assert.deepEqual(p.requiredBursts,{Venti:1,Durin:1,Furina:1,Bennett:1})
 assert.equal(p.settleFrames,30)
 const kaeya=['Kaeya','Chongyun','Aino','LanYan']
 assert.deepEqual(extraPersonalRotations(input(kaeya,6),kaeya).map(p=>p.id),['generated-kaeya-personal-cryo-infusion','generated-kaeya-personal-cryo-short'])
})
