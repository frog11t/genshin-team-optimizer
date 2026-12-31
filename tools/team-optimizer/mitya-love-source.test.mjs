import assert from 'node:assert/strict';import test from 'node:test'
import {mityaLoveRows} from '../../libs/gi/team-optimizer-core/sourced-mitya-love.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {needsAnastasyaSealEngine} from '../../libs/gi/team-optimizer-core/sourced-anastasya-honor.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('two separate Mitya Love teams with a single opener and mandatory current-build burst cadence',()=>{
 for(const src of mityaLoveRows)for(const cons of [0,2,6]){
  const i={characters:src.members.map(key=>({key,constellation:key==='Mitya'?cons:0}))}
  const rows=builtinRotations(i,src.members).filter(x=>x.id==='source-'+src.id);assert.equal(rows.length,1)
  const p=rows[0];assert.ok(p.body.startsWith('if i==0 { mitya skill[hold=1]; }'))
  assert.ok(needsAnastasyaSealEngine({id:'custom-local',baseId:p.id}));assert.deepEqual(Object.values(p.requiredBursts),[1,1,1]);assert.ok(p.requiredBursts.Anastasya&&p.requiredBursts.Mitya)
  assert.doesNotThrow(()=>validateRotationBody(p.body,src.members));if(p.members.includes('Danica')){assert.match(p.body,/if .mitya.cons<6 \{ mitya charge; \} danica burst;/);assert.equal(p.settleFrames,9)}else{assert.ok(p.body.includes('mitya charge,burst,charge,dash; valeriy burst; mitya skill[hold=1],charge;'))}
 }
})

import {needsMityaFieldEngine,supportsMityaFieldEngine} from '../../libs/gi/team-optimizer-core/sourced-mitya-love.mjs'
test('Mitya new Field rows reject legacy v9 for regular and user-edited replays',()=>{
 for(const src of mityaLoveRows){
  const id='source-'+src.id;for(const p of [{id},{id:'custom-local',baseId:id},{id:id+'-support-q-ready'}])assert.ok(needsMityaFieldEngine(p))
 }
 assert.equal(needsMityaFieldEngine({id:'source-mitya-gamewith-yam-val-odette'}),false)
 const r=n=>'x-paired-seed1-roundproof1-buffaudit'+n+'-qa20261228'
 for(const n of [6,7,8,9,18])assert.equal(supportsMityaFieldEngine(r(n),'x'),false)
 for(const n of [10,11,12,13,14,15,16,17])assert.ok(supportsMityaFieldEngine(r(n),'x'));assert.ok(supportsMityaFieldEngine(r(18).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(19).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(20).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(21).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(22).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(23).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(24).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(25).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(26).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(27).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(28).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(29).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(30).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(31).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(32).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(33).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(34).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(35).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(36).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(37).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(38).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(39).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(40).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(41).replace('20261228','20261229'),'x'));assert.ok(supportsMityaFieldEngine(r(42).replace('20261228','20261229'),'x'));assert.equal(supportsMityaFieldEngine(r(43).replace('20261228','20261229'),'x'),false)
})
