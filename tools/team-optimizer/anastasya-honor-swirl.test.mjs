import test from 'node:test'
import assert from 'node:assert/strict'
import {honorSwirlRow as row,honorSwirlBody,checkHonorSwirl,provesHonorSwirl} from '../../libs/gi/team-optimizer-core/sourced-honor-swirl.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {energyDraftSource,proposeExactOwnedEnergy} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
const p={id:'source-'+row.id},m=row.members
test('7.3 Honor Swirl: unique exact party; four mandatory bursts, correct handoff, C6-only extra skill',()=>{
 const inventory={characters:m.map(key=>({key,constellation:0}))}
 const src=builtinRotations(inventory,m).filter(r=>r.id===p.id)
 assert.equal(src.length,1);assert.equal(energyDraftSource(m),p.id)
 assert.equal(energyDraftSource([...m.slice(0,3),'Diona']),undefined)
 assert.deepEqual(src[0].requiredBursts,{Anastasya:1,Sucrose:1,Faruzan:1,Vodyanitsa:1})
 assert.match(src[0].body,/sucrose skill,burst; faruzan skill,burst; anastasya burst;/)
 assert.match(src[0].body,/if \.anastasya.cons>=6 \{ anastasya skill; \}/)
 assert.ok(checkHonorSwirl({id:'custom-local',baseId:p.id},src[0].body))
 assert.equal(checkHonorSwirl(p,honorSwirlBody+' anastasya attack;'),false)
})
test('proof requires native exact hit counts across trials, does not mistake boss fallback for freeze',()=>{
 const n=4,ssw=' (Stellar Swirl)',d='Palestar Edict: Doom ',e=n=>({min:n,max:n})
 const hits={[d+'1']:e(5*n),[d+'1'+ssw]:e(n),[d+'2'+ssw]:e(n),[d+'3'+ssw]:e(n)}
 const stats={source_damage_instances:[{sources:hits}]}
 assert.equal(provesHonorSwirl(stats,m,n,true),true)
 hits[d+'1'+ssw].min=0;assert.equal(provesHonorSwirl(stats,m,n,true),false);assert.equal(provesHonorSwirl(stats,m,n,false),true)
 hits[d+'3'+ssw].min=3;assert.equal(provesHonorSwirl(stats,m,n,false),false)
})
test('extra draft never mints a missing second bow or overrides weapon locks',()=>{
 const item=(key,id)=>({key,id,refinement:1,level:80,ascension:5})
 const inventory={weapons:[item('FavoniusCodex','w1'),item('PrototypeAmber','w2'),item('FavoniusWarbow','w3')]}
 assert.deepEqual(proposeExactOwnedEnergy(inventory,m,p,()=>{throw Error('must not run')}),[])
 inventory.weapons.push(item('FavoniusWarbow','w4'))
 assert.deepEqual(proposeExactOwnedEnergy(inventory,m,p,()=>{throw Error('must not run')},{options:{fixedWeapons:{Sucrose:'other'}}}),[])
})
