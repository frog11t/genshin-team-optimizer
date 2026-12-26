import test from 'node:test'
import assert from 'node:assert/strict'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
test('generic Sandrone Danica E/Q profile cannot masquerade as verified source',()=>{
 const members=['Sandrone','Odette','Danica','Vodyanitsa']
 const inventory={characters:members.map(key=>({key,constellation:0})),weapons:[]}
 assert.deepEqual(generatedProfiles(members,{inventory,loadout:{}}),[])
})
