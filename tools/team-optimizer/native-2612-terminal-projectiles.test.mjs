import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {verifiedTerminalFrames,withVerifiedTerminalSettlement} from '../../libs/gi/team-optimizer-core/terminal-settlement.mjs'
const cases={'guide-cross-neuv-durin-xilonen-furina':180,'guide-cross-neuv-durin-albedo-furina':180,'7GcTCcMQKhqN':40,'rgkntWQdGHzw':40,WrBDMrqRLHtD:50,bT8Wd6rGg7mN:50,zh6pJTNH7Jmb:50,kwkK9dtnBrMn:12,M7FR6fGJzzt7:12,GbBbjQPzhPgf:12}
for(const [id,frames] of Object.entries(cases))test(id+' exact terminal projectile settlement',()=>{
 const rr=sourceRows.filter(r=>r.id===id);assert.ok(rr.length)
 for(const r of rr){const p={...r,id:'source-'+id,kind:'curated'};assert.equal(verifiedTerminalFrames(p),frames,r.carry);assert.equal(withVerifiedTerminalSettlement(p).body,p.body);assert.equal(verifiedTerminalFrames({...p,id:p.id+'-support-q-ready'}),frames);assert.equal(verifiedTerminalFrames({...p,id:'source-unrelated'}),null);assert.equal(verifiedTerminalFrames({...p,body:p.body+' wait(1);'}),null);assert.equal(verifiedTerminalFrames({...p,members:['Amber',...p.members.slice(1)]}),null)}
})
