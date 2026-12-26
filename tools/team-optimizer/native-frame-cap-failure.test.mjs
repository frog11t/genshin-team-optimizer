import test from 'node:test'
import assert from 'node:assert/strict'
import {optimizerFrameCapFailure} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const cfg={profileId:'gaming',engineNames:['gaming','yelan','xingqiu','bennett'],members:['Gaming','Yelan','Xingqiu','Bennett'],requiredBursts:{Yelan:1}}
test('native frame cap is a failed rotation, never a partial DPS result or inferred energy cause',()=>{
 const e=optimizerFrameCapFailure(cfg,'2026/12/26 optimizer frame cap reached at frame 13080: incomplete rotation, pending yelan burst')
 assert.equal(e.supported,false)
 assert.equal(e.requiredBurstActor,'Yelan')
 assert.equal(e.requiredBurstEvidence,'control-cadence-marker')
 assert.equal(e.reasonCode,'required-burst-missing')
 assert.equal(Object.hasOwn(e,'dps'),false)
 const other=optimizerFrameCapFailure(cfg,'optimizer frame cap reached at frame 13080: incomplete rotation, pending gaming skill')
 assert.equal(other.reasonCode,'optimizer-frame-cap')
 assert.equal(other.supported,false)
 assert.equal(optimizerFrameCapFailure(cfg,'ETIMEDOUT'),null)
})
test('only explicit native insufficient_energy readiness marks an energy failure',()=>{
 const e=optimizerFrameCapFailure(cfg,'optimizer frame cap reached at frame 13080: incomplete rotation, pending yelan burst; insufficient_energy have=48.681000 max=70.000000')
 assert.equal(e.requiredBurstEvidence,'hidden-energy-wait')
 assert.equal(e.requiredBurstActor,'Yelan')
 assert.equal(e.supported,false)
 const no=optimizerFrameCapFailure(cfg,'optimizer frame cap reached at frame 13080: incomplete rotation, pending yelan burst')
 assert.equal(no.requiredBurstEvidence,'control-cadence-marker')
})
test('exact authored Klee Furina cadence marker is a rejected result, other marker remains generic',()=>{
 const cfg={profileId:'source-kqm-klee-fischl-furina-bennett',members:['Klee','Fischl','Furina','Bennett'],engineNames:['klee','fischl','furina','bennett'],requiredBursts:{Furina:1,Klee:1}}
 const e=optimizerFrameCapFailure(cfg,'optimizer frame cap reached at frame 13080: incomplete rotation; cadence_marker=Furina')
 assert.equal(e.supported,false);assert.equal(e.requiredBurstEvidence,'control-cadence-marker');assert.equal(e.requiredBurstActor,'Furina');assert.equal(Object.hasOwn(e,'dps'),false)
 assert.equal(optimizerFrameCapFailure({...cfg,profileId:'different-profile'},'optimizer frame cap reached at frame 13080: incomplete rotation; cadence_marker=Furina').reasonCode,'optimizer-frame-cap')
 assert.equal(optimizerFrameCapFailure(cfg,'optimizer frame cap reached at frame 13080: incomplete rotation; cadence_marker=Klee').reasonCode,'optimizer-frame-cap')
})
