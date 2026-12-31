import test from 'node:test';import assert from 'node:assert/strict'
import {cmcYaeAlyoshaDionaRows} from '../../libs/gi/team-optimizer-core/sourced-cmc-yae-alyosha-diona.mjs'
import {cmcAlyYaeBurstGearProfile,sameCmcAlyYaeCadence,proposeCmcAlyYaeBurstGear,cmcAlyYaeBurstGearSource} from '../../libs/gi/team-optimizer-core/cmc-alyosha-yae-burst-gear.mjs'
const s=cmcYaeAlyoshaDionaRows.find(r=>r.id.includes('short')),m=s.members,c='YaeMiko',carry='TravelerCryo',ten='TenacityOfTheMillelith',shadow='DisenchantmentInDeepShadow',sl=['flower','plume','sands','goblet','circlet'],p={id:'source-'+s.id,members:m,body:s.body}
const mk=(prefix,set,location)=>sl.map((slotKey,i)=>({id:prefix+i,slotKey,setKey:set,mainStatKey:['hp','atk','atk_','atk_','critRate_'][i],rarity:5,level:20,substats:[],location}))
const old=mk('old',ten,c),alt=mk('alt',shadow,c),third=mk('third',ten,c),carryOld=mk('co',shadow,carry),carryNew=mk('cn',shadow,carry),weapon={id:'wY',key:'TheWidsith',location:c,level:90,ascension:6,refinement:5},signature={id:carry+'w',key:'ExaiphanesBlade',location:carry,level:90,ascension:6,refinement:5}
const inventory={characters:m.map(key=>({key,constellation:6})),weapons:[weapon,signature],artifacts:[...old,...alt,...third,...carryOld,...carryNew]}
const a=Object.fromEntries(m.map(k=>[k,{weaponId:k===c?'wY':k+'w',artifactIds:k===c?old.map(x=>x.id):k===carry?carryOld.map(x=>x.id):sl.map((_,i)=>k+i),sets:k===c?{[ten]:5}:k===carry?{[shadow]:5}:{},stats:k===carry?{enerRech_:33}:{}}]))
const row={members:m,assignments:a,rotation:p,simulation:{burstCasts:{TravelerCryo:4,YaeMiko:2,Alyosha:2,Diona:2}}}
const change=(set,ids)=>({...a,[c]:{...a[c],artifactIds:ids.map(x=>x.id),sets:{[set]:5}}})
const recovered=(mid,er)=>({...mid,[carry]:{...a[carry],artifactIds:carryNew.map(x=>x.id),stats:{enerRech_:er}}})
test('only exact short C2+ source with positive Yae Q, existing Tenacity and real carry ER enters',()=>{
 const fail=()=>{throw Error('unexpected search')}
 for(const r of cmcYaeAlyoshaDionaRows)assert.equal(cmcAlyYaeBurstGearProfile({id:'source-'+r.id,body:r.body,members:m},m),r===s)
 assert.ok(!cmcAlyYaeBurstGearProfile({...p,body:s.body+' yaemiko burst;'},m))
 assert.deepEqual(proposeCmcAlyYaeBurstGear({...inventory,characters:m.map(key=>({key,constellation:0}))},row,fail),[])
 assert.deepEqual(proposeCmcAlyYaeBurstGear(inventory,{...row,simulation:{burstCasts:{...row.simulation.burstCasts,YaeMiko:0}}},fail),[])
 assert.deepEqual(proposeCmcAlyYaeBurstGear(inventory,row,fail,{options:{requiredSets:{[c]:'Other'}}}),[])
 assert.deepEqual(proposeCmcAlyYaeBurstGear(inventory,{...row,assignments:{...a,[carry]:{...a[carry],stats:{}}}},fail),[])
})
test('at most two complete recovered builds, no intermediate, all weapons and other two teammates preserved',()=>{
 const before=JSON.stringify([inventory,row]),seen=[]
 const find=(_i,roster,o)=>{
  seen.push(o);assert.deepEqual(roster,m);for(const k of m)assert.equal(o.fixedWeapons[k],a[k].weaponId)
  if(o.requiredSets[c]){
   for(const k of m.filter(k=>k!==c))assert.deepEqual(Object.values(o.fixedArtifacts[k]),a[k].artifactIds)
   const set=o.requiredSets[c],changed=change(set,set===shadow?alt:third),fake={...changed,[c]:{...changed[c],artifactIds:['fake',...changed[c].artifactIds.slice(1)]}},swap={...changed,[c]:{...changed[c],weaponId:'foreign'}}
   return {builds:[{assignments:fake},{assignments:swap},{assignments:changed}]}
  }
  const set=Object.values(o.fixedArtifacts[c])[0].startsWith('alt')?shadow:ten,mid=change(set,set===shadow?alt:third),noEr=recovered(mid,33),legal=recovered(mid,44.7),fake={...legal,[carry]:{...legal[carry],artifactIds:['fake',...legal[carry].artifactIds.slice(1)]}},other={...legal,Diona:{...a.Diona,weaponId:'other'}}
  assert.equal(o.requiredSets[carry],shadow);assert.deepEqual(Object.values(o.fixedArtifacts[c]),mid[c].artifactIds)
  return {builds:[{assignments:noEr},{assignments:fake},{assignments:other},{assignments:legal}]}
 }
 const result=proposeCmcAlyYaeBurstGear(inventory,row,find)
 assert.equal(seen.length,4);assert.equal(result.length,2);assert.ok(result.every(x=>x.gearSource===cmcAlyYaeBurstGearSource&&x.assignments[carry].stats.enerRech_===44.7))
 assert.equal(JSON.stringify([inventory,row]),before)
 assert.deepEqual(proposeCmcAlyYaeBurstGear(inventory,row,find,{options:{fixedArtifacts:{[carry]:{flower:carryOld[0].id}}}}),[])
 assert.deepEqual(proposeCmcAlyYaeBurstGear(inventory,row,()=>{throw Error('unexpected search')},{options:{fixedWeapons:{Diona:'other'}}}),[])
})
test('source recovery must maintain every paid Q, including optional Yae count',()=>{
 assert.ok(sameCmcAlyYaeCadence(row,row))
 for(const key of m)assert.ok(!sameCmcAlyYaeCadence({...row,simulation:{burstCasts:{...row.simulation.burstCasts,[key]:0}}},row))
 assert.ok(!sameCmcAlyYaeCadence({...row,simulation:{burstCasts:{...row.simulation.burstCasts,YaeMiko:3}}},row))
 assert.ok(!sameCmcAlyYaeCadence({...row,simulation:{burstCasts:{TravelerCryo:4,Alyosha:2,Diona:2}}},row))
})
