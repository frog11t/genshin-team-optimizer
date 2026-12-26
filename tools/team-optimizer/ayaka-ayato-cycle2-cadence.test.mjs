import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
test('two exact raw-source cooldown/energy-gated rotations preserve required Q on source variants',()=>{
 for(const [id,required] of [['RmDNLghj8jqh',{KamisatoAyaka:1,Furina:1,Escoffier:1}],['RPjcTRNtbBNq',{KamisatoAyato:1,Durin:1,Fischl:1,Nicole:1}]]){
  const r=sourceRows.find(x=>x.id===id)
  assert.deepEqual(r.requiredBursts,required)
  const inv={characters:r.members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:10,skill:10,burst:10}})),weapons:[],artifacts:[]}
  const p=availableRotations(inv,null,r.members).find(x=>x.id==='source-'+id)
  assert.ok(p,id);assert.deepEqual(p.requiredBursts,required)
 }
})
