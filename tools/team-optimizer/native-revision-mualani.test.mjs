import test from 'node:test'
import assert from 'node:assert/strict'
import {strictNativeRevision,NATIVE_ROUND_PROOF_ENGINE_REVISION} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {ENGINE_BASE_REVISION} from '../../libs/gi/team-optimizer-core/engine-catalog.mjs'
test('all exact verified proof protocol revisions work; unknown builds remain untrusted',()=>{
 const old=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit4'
 assert.equal(strictNativeRevision(old),true)
 assert.equal(strictNativeRevision(NATIVE_ROUND_PROOF_ENGINE_REVISION),true)
 assert.equal(strictNativeRevision(ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit5'),true)
 assert.match(NATIVE_ROUND_PROOF_ENGINE_REVISION,/buffaudit6$/)
 for(const x of ['',ENGINE_BASE_REVISION,ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit3',NATIVE_ROUND_PROOF_ENGINE_REVISION+'-extra',null])assert.equal(strictNativeRevision(x),false)
})
