import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
// https://keqingmains.com/navia/ — Navia should Q each rotation;
// exact KQM DB profiles separately specify which supports use Q.
test('audited Navia exact sources require planned Bursts, not optional ally Q',()=>{
 const byId=new Map(sourceRows.map(r=>[r.id,r]))
 const gates={
   LPdH6J8b8FKj:{Navia:1,Bennett:1,Rosaria:1},
   '69MChrBgdDz8':{Navia:1,Furina:1,Yelan:1,Xilonen:1},
   nBnMRQRCpCWw:{Navia:1,Furina:1,Yelan:1,Xilonen:1},
   bqmgCcMwNQPn:{Navia:1,Furina:1,Bennett:1,Xilonen:1},
   tHb7mDcpmtKk:{Navia:1,Furina:1,Bennett:1,Xilonen:1},
   KLFtfPP6WLWB:{Navia:1,Furina:1,Bennett:1},
 }
 for(const [id,g] of Object.entries(gates))assert.deepEqual(byId.get(id).requiredBursts,g)
 assert.ok(!byId.get('TLkwktPDJKkk').requiredBursts,'source explicitly conditions Navia Q, no fabricated hard gate')
})
