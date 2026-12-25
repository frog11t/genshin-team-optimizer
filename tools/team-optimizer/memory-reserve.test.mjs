import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  hasMemoryReserve,
  MEMORY_PRESSURE,
  START_MEMORY_RESERVE_GIB,
  RUNNING_MEMORY_RESERVE_GIB,
} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'

const GiB=1024**3

test('Windows simulation starts at exactly 2 GiB free RAM',()=>{
  assert.equal(START_MEMORY_RESERVE_GIB,2)
  assert.equal(hasMemoryReserve('win32',2*GiB-1),false)
  assert.equal(hasMemoryReserve('win32',2*GiB),true)
  assert.equal(hasMemoryReserve('win32',2.5*GiB),true)
  assert.equal(hasMemoryReserve('win32',0),false)
})

test('running Windows simulation retains 1.5 GiB emergency reserve',()=>{
  assert.equal(RUNNING_MEMORY_RESERVE_GIB,1.5)
  const running=(bytes)=>hasMemoryReserve('win32',bytes,RUNNING_MEMORY_RESERVE_GIB)
  assert.equal(running(1.5*GiB-1),false)
  assert.equal(running(1.5*GiB),true)
  assert.equal(running(1.75*GiB),true)
  assert.equal(hasMemoryReserve('win32',1.75*GiB),false)
})

test('cloud platforms remain unrestricted and explicit safety floors still work',()=>{
  assert.equal(hasMemoryReserve('linux',0),true)
  assert.equal(hasMemoryReserve('darwin',0),true)
  assert.equal(hasMemoryReserve('win32',3*GiB-1,3),false)
  assert.equal(hasMemoryReserve('win32',3*GiB,3),true)
  assert.match(MEMORY_PRESSURE,/2 ГБ/)
  assert.doesNotMatch(MEMORY_PRESSURE,/4 ГБ/)
})
