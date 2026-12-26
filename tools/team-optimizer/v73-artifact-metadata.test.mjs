import test from 'node:test'
import assert from 'node:assert/strict'
import {knownSetKeys} from '../../libs/gi/team-optimizer-core/gear-catalog-data.mjs'
import {prepareOffSetUpgrade} from '../../libs/gi/team-optimizer-core/off-set-upgrade.mjs'

// Both sets are present in the 7.3 release notice and engine catalog.
// https://genshin.hoyoverse.com/en/news/detail/168359
test('7.3 artifacts are recognized for inventory upgrade advice',()=>{
  const sets=['EpochalAdvent','EmpyreanSojourn']
  const inventory={characters:[{key:'Anastasya'}],artifacts:sets.map(setKey=>({
    setKey,slotKey:'sands',mainStatKey:'atk_',rarity:5,level:4,location:'',
    substats:[{key:'critRate_',value:3.5}]}))}
  for(const k of sets) assert.ok(knownSetKeys.has(k))
  const prepared=prepareOffSetUpgrade(inventory,'Anastasya')
  assert.ok(prepared)
  assert.deepEqual(prepared.options.get('sands|atk_').map(([,a])=>a.setKey),sets)
})
