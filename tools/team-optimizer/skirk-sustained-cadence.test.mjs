import test from 'node:test'
import assert from 'node:assert/strict'
import {generatedProfiles} from '../../libs/gi/team-optimizer-core/rotation-generator.mjs'
import {rotationBehaviorKey} from '../../libs/gi/team-optimizer-core/rotation-behavior.mjs'
import {withRequiredBurstCadence} from '../../libs/gi/team-optimizer-core/required-burst-cadence.mjs'

function profiles(members,{cons=0}={}){
  return generatedProfiles(members,{inventory:{characters:members.map(key=>({key,constellation:key==='Skirk'?cons:0})),weapons:[]},loadout:{}})
}
function assertStrict(members,expected,cons=0){
  const all=profiles(members,{cons}), strict=all.filter(p=>p.id.endsWith('-sustained-q'))
  assert.equal(strict.length,cons>=2?2:1)
  for(const p of strict){
    const base=all.find(x=>x.id===p.id.replace(/-sustained-q$/,''))
    assert.ok(base)
    assert.equal(base.body,p.body)
    assert.deepEqual(base.requiredBursts,{Skirk:1})
    assert.deepEqual(p.requiredBursts,{Skirk:1,...Object.fromEntries(expected.map(k=>[k,1]))})
    assert.notEqual(rotationBehaviorKey(base),rotationBehaviorKey(p))
    assert.ok(p.sources.some(x=>x.includes('skirk-quickguide/#Example_Teams')))
    assert.ok(!p.requiredBursts.Vodyanitsa)
  }
  return strict[0]
}

test('Skirk burst-based Hydro supports get a strict sustained alternative without removing peak profile',()=>{
  const p=assertStrict(['Skirk','Xingqiu','Vodyanitsa','Furina'],['Xingqiu','Furina'],2)
  const actors={Skirk:'skirk',Furina:'furina',Xingqiu:'xingqiu',Vodyanitsa:'vodyanitsa'}
  const compiled=withRequiredBurstCadence(p.body,p.requiredBursts,actors,120)
  for(const actor of ['Skirk','Furina','Xingqiu'])assert.ok(compiled.includes('go-team-q-short:'+actor))
  assert.ok(!compiled.includes('go-team-q-short:Vodyanitsa'))
  // The check stays inside the source branch; conditional Q is not blindly
  // credited when its readiness guard is false.
  assert.match(compiled,/if \.furina\.burst\.ready \{ furina burst;\s+if \.furina\.id==\.skirk\.id/)
  assert.match(compiled,/if goTeamCadence\d+<1 \{ print\("go-team-q-short:Furina"\)/)
})

test('Explicit guide team cadence accounts for support burst-based buff windows',()=>{
  assertStrict(['Skirk','Furina','Escoffier','Vodyanitsa'],['Furina','Escoffier'])
  assertStrict(['Skirk','Furina','Escoffier','Shenhe'],['Furina','Escoffier','Shenhe'])
  assertStrict(['Skirk','Furina','Charlotte','Vodyanitsa'],['Furina','Charlotte'])
  assertStrict(['Skirk','Xingqiu','Rosaria','Vodyanitsa'],['Xingqiu','Rosaria'])
  assertStrict(['Skirk','Vodyanitsa','Rosaria','Dahlia'],['Rosaria','Dahlia'])
})

test('Alternating and E-only support burst requirements are not accidentally enforced',()=>{
  assertStrict(['Skirk','Vodyanitsa','Escoffier','Mona'],['Mona'])
  assertStrict(['Skirk','Xingqiu','Escoffier','Charlotte'],['Xingqiu'])
  const all=profiles(['Skirk','Escoffier','Vodyanitsa','Mika'])
  assert.ok(all.length>0)
  assert.ok(all.every(p=>!p.id.endsWith('-sustained-q')))
  const nonSkirk=profiles(['Nefer','Columbina','Lauma','Sucrose'])
  assert.ok(nonSkirk.length>0)
  assert.ok(nonSkirk.every(p=>!p.id.endsWith('-sustained-q')))
})

test('TTDS sender selection is preserved, strict variants follow all unchanged original profiles',()=>{
  const m=['Skirk','Mona','Vodyanitsa','Escoffier']
  const opts={inventory:{characters:m.map(key=>({key,constellation:key==='Skirk'?2:0})),weapons:[
    {key:'ThrillingTalesOfDragonSlayers',id:'mona-book'},
    {key:'ThrillingTalesOfDragonSlayers',id:'vodyanitsa-book'},
  ]},loadout:{Mona:{weaponId:'mona-book'},Vodyanitsa:{weaponId:'vodyanitsa-book'}}}
  const all=generatedProfiles(m,opts)
  const firstStrict=all.findIndex(p=>p.id.endsWith('-sustained-q'))
  assert.ok(firstStrict>0)
  const strict=all.filter(p=>p.id.endsWith('-sustained-q'))
  assert.ok(all.slice(0,firstStrict).every(p=>!p.id.endsWith('-sustained-q')))
  assert.equal(strict.length,4)
  assert.deepEqual([...new Set(strict.map(p=>p.ttdsHolder))].sort(),['Mona','Vodyanitsa'])
  for(const p of strict){
    const base=all.find(q=>q.id===p.id.replace(/-sustained-q$/,''))
    assert.equal(p.body,base.body)
    assert.deepEqual(p.requiredBursts,{Skirk:1,Mona:1})
  }
})
