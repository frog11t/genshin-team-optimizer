import test from 'node:test'
import assert from 'node:assert/strict'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
import {withRequiredBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'

function profiles(members,{cons=0,holders=[]}={}){
  return generatedProfiles(members,{inventory:{characters:members.map(key=>({key,constellation:key==='Skirk'?cons:0})),
    weapons:holders.map(key=>({id:key,key:'ThrillingTalesOfDragonSlayers'}))},loadout:Object.fromEntries(holders.map(key=>[key,{weaponId:key}]))})
}
const guide=p=>/-guide(?:-high|-low)?$/.test(p.id)
const guides=all=>all.filter(guide)
const byId=(all,suffix)=>all.find(x=>x.id.endsWith(suffix))

test('premium provides source-exact direct support orders, retains originals and strict guarded lanes',()=>{
  const m=['Skirk','Furina','Escoffier','Vodyanitsa'],all=profiles(m,{cons:2,holders:['Vodyanitsa']})
  const variants=guides(all)
  assert.equal(variants.length,3)
  assert.ok(byId(all,'-sustained-q'))
  assert.ok(byId(all,'-ttds-vodyanitsa'))
  const high=byId(all,'no-n5-ttds-vodyanitsa-guide-high'),low=byId(all,'no-n5-ttds-vodyanitsa-guide-low')
  assert.ok(high.body.startsWith('furina skill,dash,burst; escoffier skill,burst; vodyanitsa skill; skirk skill,'))
  assert.ok(low.body.startsWith('if i>0 && f()<phase+1260 { wait(phase+1260-f()); } phase=f(); escoffier skill,attack; furina skill,dash,burst; escoffier burst; vodyanitsa skill; skirk skill,'))
  for(const p of variants){
    assert.equal(p.active,'skirk')
    assert.deepEqual(p.requiredBursts,{Skirk:1,Furina:1,Escoffier:1})
    assert.ok(!p.body.includes('.burst.ready'))
    const original=all.find(q=>q.id===p.id.replace(/-guide(?:-high|-low)?$/,''))
    assert.notEqual(rotationBehaviorKey(original),rotationBehaviorKey(p))
    assert.ok(p.body.endsWith(original.body.slice(original.body.indexOf('skirk skill,')).replace(/delay\(18\);\s*$/,'')))
  }
})

test('TTDS alignment is not fabricated and the paced variant is optional without TTDS',()=>{
  const m=['Skirk','Furina','Escoffier','Vodyanitsa']
  const noBook=guides(profiles(m))
  assert.equal(noBook.length,2)
  assert.ok(noBook.every(p=>!p.body.includes('phase+1260')&&!p.ttdsHolder))
  // Invalid TTDS weapon usage still never yields an invented aligned plan.
  assert.equal(guides(profiles(m,{holders:['Furina']})).length,0)
})

test('exact other guide team cadence has no hidden mandatory E-only/alternating Q',()=>{
  const p=guides(profiles(['Skirk','Mona','Vodyanitsa','Escoffier'],{holders:['Mona']}))[0]
  assert.ok(p.body.startsWith('vodyanitsa skill; escoffier skill,attack; mona skill,burst;'))
  assert.deepEqual(p.requiredBursts,{Skirk:1,Mona:1})
  const s=guides(profiles(['Skirk','Furina','Escoffier','Shenhe']))[0]
  assert.ok(s.body.includes('shenhe skill[hold=1],burst;'))
  assert.deepEqual(s.requiredBursts,{Skirk:1,Furina:1,Escoffier:1,Shenhe:1})
  const p2=guides(profiles(['Skirk','Xingqiu','Escoffier','Charlotte'],{holders:['Charlotte']}))
  assert.equal(p2.length,0) // requires a separate gear-aware alternating profile, left unchanged
})

test('diagnostic export rosters get composed direct Q lanes with individual source attribution',()=>{
  for(const hydro of ['Xingqiu','Yelan']){
    const p=guides(profiles(['Skirk','Furina','Vodyanitsa',hydro],{holders:['Vodyanitsa']}))[0]
    assert.ok(p.id.endsWith('composed-guide'))
    assert.deepEqual(p.requiredBursts,{Skirk:1,Furina:1,[hydro]:1})
    assert.ok(p.sources.some(s=>s.includes(hydro.toLowerCase()+'-quickguide')))
    const actors=Object.fromEntries(p.members.map(c=>[c,c.toLowerCase()]))
    const z=withRequiredBurstCadence(p.body,p.requiredBursts,actors,120)
    assert.match(z,/go-team-q-short:Furina/)
    assert.ok(z.includes('go-team-q-short:'+hydro))
    assert.ok(!z.includes('go-team-q-short:Vodyanitsa'))
  }
})
