import test from 'node:test';
import assert from 'node:assert/strict';
import {qaEarlySourceRows} from '../../libs/gi/team-optimizer-core/sourced-qa-early-20261226.mjs';
import {qaLate20261226Rows} from '../../libs/gi/team-optimizer-core/sourced-qa-late-20261226.mjs';
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs';
import {supportedEngineRoster,ENGINE_ACTORS} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs';
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs';
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs';
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs';
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs';
const rk=m=>[...m].sort().join('|');
const rows=[...qaEarlySourceRows,...qaLate20261226Rows];
test('Dec 26 qualified source rotations have valid roster, exact gates, and no duplicate behavior',()=>{
  assert.ok(rows.length>=40);
  for(const r of rows){
    assert.ok(supportedEngineRoster(r.members),r.id);
    assert.equal(r.carry,r.members[0],r.id);
    assert.ok(r.members.map(k=>ENGINE_ACTORS[k]).includes(r.active),r.id);
    assert.equal(sourceRows.filter(x=>x.id===r.id).length,1,r.id);
    const behavior=rotationBehaviorKey({...r,distance:r.distance??2.4});
    assert.equal(sourceRows.filter(x=>x.carry===r.carry&&rk(x.members)===rk(r.members)&&rotationBehaviorKey({...x,distance:x.distance??2.4})===behavior).length,1,r.id);
    const inventory={characters:r.members.map(key=>({key,constellation:r.requiresConstellations?.[key]??0}))};
    const p=builtinRotations(inventory,r.members).find(x=>x.id==='source-'+r.id);
    assert.ok(p,r.id);
    assert.equal(p.body,r.body,r.id);
    assert.deepEqual(p.requiredBursts,r.requiredBursts,r.id);
    assert.equal(p.settleFrames,r.settleFrames,r.id);
    assert.ok(availableRotations(inventory,null,r.members).some(x=>x.id===p.id),r.id);
    assert.ok(findTeams({carry:r.carry,inventory,locked:r.members.slice(1)}).teams.some(x=>rk(x.members)===rk(r.members)),r.id);
    assert.ok(!builtinRotations({characters:inventory.characters.slice(0,3)},r.members).some(x=>x.id===p.id),r.id);
    assert.ok(Object.entries(r.requiredBursts??{}).every(([k,v])=>r.members.includes(k)&&Number.isFinite(v)&&v>0),r.id);
  }
});
