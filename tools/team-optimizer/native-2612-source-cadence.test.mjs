import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {withAuditedBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const cases=[{"id":"source-DQhWHWcdbndL","body":"arlecchino skill;nicole skill,burst;xingqiu skill,dash,burst,attack;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} arlecchino attack:2,charge,attack:2,charge,attack:2,charge,attack:2,charge,attack:2,charge,attack:2;nicole attack:2;wait(24);arlecchino attack:2,charge,attack:2,charge,attack:2,charge,attack:3;","members":["Arlecchino","Xingqiu","Fischl","Nicole"],"requiredBursts":{"Nicole":1,"Xingqiu":1}},{"id":"source-7jbngGwKWzTT","body":"arlecchino skill;bennett burst;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} bennett skill,attack;sucrose attack,skill,dash;if .sucrose.burst.ready { sucrose burst;} else { sucrose attack;} arlecchino attack,charge,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3;","members":["Arlecchino","Sucrose","Bennett","Fischl"],"requiredBursts":{"Bennett":1}},{"id":"source-LHBQcwRFfTLG","body":"if i==0 { zhongli skill[hold=1],dash;} chiori skill:2;rosaria skill,burst;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} zhongli attack:5,dash,attack:5,dash,attack:5;rosaria skill;zhongli attack:5,skill[hold=1],dash;if .chiori.burst.ready { chiori burst;} else { zhongli attack:4;}","members":["Zhongli","Chiori","Rosaria","Fischl"],"requiredBursts":{"Rosaria":1}}]
for(const c of cases)test(c.id+' exact hard Q only',()=>{
 const inventory={characters:c.members.map(key=>({key,constellation:0})),weapons:[]}
 const old=sourceRows.find(r=>'source-'+r.id===c.id);assert.ok(old);assert.equal(old.body,c.body)
 const v=availableRotations(inventory,null,c.members);const p=v.find(r=>r.id===c.id);assert.ok(p);assert.equal(p.body,c.body);assert.deepEqual(p.requiredBursts,c.requiredBursts)
 assert.equal(v.find(r=>r.id===c.id+'-support-q-ready'),undefined)
 for(const altered of [{id:'source-other'},{body:c.body+' wait(1);'},{body:{}},{kind:'generated'},{members:c.members.slice().reverse()}])assert.equal(withAuditedBurstCadence({...p,requiredBursts:undefined,...altered}).requiredBursts,undefined)
})
