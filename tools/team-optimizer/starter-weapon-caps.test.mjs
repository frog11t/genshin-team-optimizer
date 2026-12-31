import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponMeta} from '../../libs/gi/team-optimizer-core/gear-catalog-data.mjs'
import {weaponDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const keys=['DullBlade','SilverSword','WasterGreatsword','OldMercsPal','BeginnersProtector','IronPoint','ApprenticesNotes','PocketGrimoire','HuntersBow','SeasonedHuntersBow']
const starter=(key,level=70,ascension=4,refinement=1)=>({key,level,ascension,refinement})
test('the five 1-star and five 2-star weapons are capped at 70/70 A4 with no refinements',()=>{
 assert.deepEqual([...Object.entries(weaponMeta).filter(([,meta])=>meta[3].length===5).map(([k])=>k)].sort(),keys.map(k=>k.toLowerCase()).sort())
 for(const k of keys){
  for(const w of [starter(k,1,0),starter(k,60,3),starter(k,60,4),starter(k)])assert.equal(weaponDataIssue(w),null)
  for(const r of [2,3,4,5])assert.ok(weaponDataIssue(starter(k,1,0,r)),k+': R'+r)
  for(const w of [starter(k,70,5),starter(k,80,5),starter(k,90,6)])assert.ok(weaponDataIssue(w),k+': '+w.level+'/'+w.ascension)
 }
 assert.equal(weaponDataIssue(starter('CoolSteel',90,6,5)),null)
})
test('bad starter rank does not enter a native config; legal owned 70/70 and other ordinary R5 weapons are preserved',()=>{
 const members=['KaedeharaKazuha','Bennett','Fischl','Jean'], fixedProfile={id:'starter-cap',kind:'custom',members,active:'kazuha',body:'kazuha skill; bennett skill; fischl attack; jean attack; wait(60);'}
 const good={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:[starter('DullBlade'),starter('FavoniusSword',90,6,5),starter('FavoniusWarbow',90,6,5),starter('SilverSword')].map((w,i)=>({...w,id:'w'+i}))}
 const assignments=Object.fromEntries(members.map((c,i)=>[c,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
 const cfg=()=>buildSimConfig({inventory:good,loadout:assignments,members,fixedProfile,rounds:2,iterations:96})
 assert.equal(cfg().supported,true,cfg().reason)
 for(const w of [starter('DullBlade',90,6,1),starter('DullBlade',70,4,5)]){
  good.weapons[0]={...w,id:'w0'};assert.equal(cfg().supported,false)
 }
})
