import test from 'node:test'
import assert from 'node:assert/strict'
import {honorF2pRows} from '../../libs/gi/team-optimizer-core/sourced-anastasya-f2p.mjs'
import {sandQueenRow} from '../../libs/gi/team-optimizer-core/sourced-sandrone-queen-swirl.mjs'
import {sandVodyRow} from '../../libs/gi/team-optimizer-core/sourced-sandrone-vodyanitsa.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {findTeams} from '../../libs/gi/team-optimizer-core/team-search.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {stellarSupportOrigin} from '../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs'
import {proposeSelectedSupportSourceGear} from '../../libs/gi/team-optimizer-core/selected-support-source-gear.mjs'
const rows=[...honorF2pRows,sandQueenRow,sandVodyRow]
const types={Anastasya:'FavoniusWarbow',Alyosha:'FavoniusLance',Fischl:'FavoniusWarbow',Diona:'FavoniusWarbow',Sucrose:'FavoniusCodex',Sandrone:'FavoniusGreatsword',Odette:'FavoniusSword',Vodyanitsa:'FavoniusCodex'}
const fixture=(members,c=0)=>({characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Sucrose'?c:0,talent:{auto:9,skill:9,burst:9}})),weapons:members.map((k,i)=>({key:types[k],id:'w'+i,level:90,ascension:6,refinement:5,location:k})),artifacts:[]})
const load=(m,art=false,p='x')=>Object.fromEntries(m.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array.from({length:5},(_,j)=>art?p+i+j:null)}]))
for(const r of rows)test('exact support source, preserved native combat order, burst/beam constraints and gear: '+r.id,()=>{
 const m=r.members
 for(const cs of [0,1,6]){const inventory=fixture(m,cs),loadout=load(m),original=builtinRotations(inventory,m).find(p=>p.id==='source-'+r.id)
  assert.ok(original)
  for(const who of m.slice(1)){
   const selected=[who,...m.filter(k=>k!==who)],p=builtinRotations(inventory,selected).find(x=>stellarSupportOrigin(x)?.sourceId===original.id)
   assert.ok(p);assert.equal(p.carryRole,'driver');assert.equal(findTeams({characters:inventory.characters,carry:who,locked:selected.slice(1)}).teams.length,1)
   assert.equal(p.source,original.source);assert.deepEqual(p.requiredBursts,original.requiredBursts)
   for(const rounds of [3,4,5]){
    const opts={inventory,loadout,rounds,iterations:96,freezable:true,targetLevel:100,targetResistance:.1}
    const a=buildSimConfig({...opts,members:m,fixedProfile:original}),b=buildSimConfig({...opts,members:selected,fixedProfile:p})
    assert.ok(a.supported,a.reason);assert.ok(b.supported,b.reason);assert.equal(a.config,b.config)
    assert.deepEqual(a.requiredBursts,b.requiredBursts)
    for(const k of ['requiresAnastasyaSealEngine','requireSandQueen','requireSandQueenHits','requireSandVody','requireSandVodyBeams','tailWaitPolicy'])assert.equal(a[k],b[k],k)
    if(r===honorF2pRows[0])assert.equal(b.requiredBursts.Fischl,Math.floor(rounds/2)/rounds)
    if(r===sandQueenRow||r===sandVodyRow)assert.equal(b.requiredBursts.Sucrose,cs===0?1:undefined)
   }
  }
 }
 const inventory=fixture(m),selected=[m[1],...m.filter(k=>k!==m[1])],ordinary=load(m,true),energy=load(m,true,'y');const calls=[]
 const opts={respectLocks:true,fixedWeapons:{[selected[0]]:ordinary[selected[0]].weaponId}}
 const out=proposeSelectedSupportSourceGear(inventory,selected,(_g,order,o)=>{calls.push(o);assert.deepEqual(order,m);assert.ok(o.respectLocks);return {builds:[{assignments:calls.length===1?ordinary:energy}]}},{options:opts})
 assert.equal(calls.length,2);assert.equal(out.length,2);assert.equal(out[0].assignments,ordinary);assert.equal(out[1].assignments,energy);assert.ok(out.every(d=>d.sourceId==='source-stellar-as-'+selected[0].toLowerCase()+'-'+r.id))
})
