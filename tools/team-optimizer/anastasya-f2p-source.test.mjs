import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {honorF2pRows} from '../../libs/gi/team-optimizer-core/sourced-anastasya-f2p.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
import {energyDraftSource,proposeExactOwnedEnergy} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
for(const r of honorF2pRows){const roster=r.members,id='source-'+r.id
 test(id+' is a sourced sequence on actual constellations, not an assumed C6 support buff',()=>{
  const inventory={characters:roster.map(key=>({key,constellation:0}))},p=builtinRotations(inventory,roster).find(p=>p.id===id)
  assert.ok(p);assert.equal(validateRotationBody(p.body,roster),r.body);assert.equal(p.requiredBursts.Alyosha,1);assert.equal(p.requiredBursts.Anastasya,1)
  assert.match(p.body,/anastasya skill\[hold=1\],attack:3,burst; anastasya attack:3,dash,attack:3,dash,attack:3,skill,attack:3,skill,attack:3;/)
  if(roster.includes('Fischl')){assert.equal(p.requiredBursts.Fischl,.5);assert.equal(p.requiredBursts.Diona,1);assert.match(p.body,/if \.fischl\.skill\.ready/)}
  else{assert.equal(p.requiredBursts.Diona,undefined);assert.doesNotMatch(p.body,/diona[^;]*burst/)}
 })
 test(id+' owned Favonius rescue is exact, unique, bounded and leaves ordinary profiles untouched',()=>{
  const hasSucrose=roster.includes('Sucrose'),keys=['FavoniusWarbow','FavoniusLance','FavoniusWarbow',...(hasSucrose?['FavoniusCodex']:['TheStringless'])], inventory={weapons:keys.map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:1,location:''}))}
  assert.equal(energyDraftSource(roster),id);assert.equal(energyDraftSource([roster[0],...roster.slice(1,3),'Bennett']),undefined)
  let calls=0, expected={Anastasya:'w0',Alyosha:'w1',Diona:'w2',...(hasSucrose?{Sucrose:'w3'}:{})}
  const search=(inv,keys,o)=>{calls++;assert.equal(inv,inventory);assert.deepEqual(keys,roster);assert.deepEqual(o.fixedWeapons,expected)
   for(const k of Object.keys(expected)){assert.equal(o.profiles[k].weights.enerRech_,6);assert.equal(o.profiles[k].weights.critRate_,4);assert.equal(o.profiles[k].softMains,true)}
   const assignments=Object.fromEntries(keys.map((k,i)=>[k,{weaponId:expected[k]??'w3',artifactIds:Array.from({length:5},(_,j)=>'a'+i+j)}]));return{builds:[{assignments},{assignments}]}}
  const out=proposeExactOwnedEnergy(inventory,roster,{id},search);assert.equal(calls,1);assert.equal(out.length,1);assert.equal(out[0].gearSource,'anastasya-f2p-owned-fav-er')
  assert.deepEqual(proposeExactOwnedEnergy({...inventory,weapons:inventory.weapons.filter(x=>x.id!=='w2')},roster,{id},()=>{throw Error('a missing bow must not be invented')}),[])
 })
}
test('budget caveats are localized, no claim that C0 support energy was proven',async()=>{
 const src=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8'),ctx=vm.createContext({window:{}});vm.runInContext(src,ctx);const dict=ctx.window.GO_I18N_DICTIONARIES[0].exact
 for(const r of honorF2pRows){assert.ok(dict[r.title]);assert.ok(dict[r.description]);assert.match(r.description,/меньших созвездиях саппортов может потребоваться больше ВЭ/)}
})
