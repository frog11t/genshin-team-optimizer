import test from 'node:test';
import assert from 'node:assert/strict';
import {yaeRoleRows} from '../../libs/gi/team-optimizer-core/sourced-yae-role-20261226.mjs';
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs';
import {supportedEngineRoster,ENGINE_ACTORS} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs';
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs';
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs';
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs';
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs';
const rk=m=>[...m].sort().join('|');
test('yae source profiles are unique and selectable with exact roster and constellation gates',()=>{
 assert.equal(yaeRoleRows.length,3);
 for(const row of yaeRoleRows){
  assert.ok(supportedEngineRoster(row.members));assert.equal(row.members[0],row.carry);assert.ok(row.members.map(k=>ENGINE_ACTORS[k]).includes(row.active));
  assert.equal(sourceRows.filter(r=>r.id===row.id).length,1);
  assert.equal(sourceRows.filter(r=>r.carry===row.carry&&rk(r.members)===rk(row.members)&&rotationBehaviorKey(r)===rotationBehaviorKey(row)).length,1);
  const inventory={characters:row.members.map(key=>({key,constellation:row.requiresConstellations?.[key]??0}))};
  assert.equal(findTeams({carry:row.carry,inventory,locked:row.members.slice(1)}).teams.filter(r=>rk(r.members)===rk(row.members)).length,1);
  const p=builtinRotations(inventory,row.members).find(r=>r.id==='source-'+row.id);assert.equal(p.body,row.body);assert.deepEqual(p.requiredBursts,row.requiredBursts);assert.equal(p.settleFrames,row.settleFrames);
  assert.ok(availableRotations(inventory,null,row.members).some(r=>r.id===p.id));assert.ok(!builtinRotations({characters:inventory.characters.slice(0,3)},row.members).some(r=>r.id===p.id));
  assert.deepEqual(row.requiredBursts,{Bennett:1,Chevreuse:1});
  for(const [key,min] of Object.entries(row.requiresConstellations??{})) {const below={characters:inventory.characters.map(c=>c.key===key?{...c,constellation:min-1}:c)};assert.ok(!builtinRotations(below,row.members).some(r=>r.id===p.id));}
 }
});
