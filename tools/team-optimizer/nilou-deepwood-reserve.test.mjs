import test from 'node:test';import assert from 'node:assert/strict'
import {proposeNilouSourceGear} from '../../libs/gi/team-optimizer-core/nilou-source-gear.mjs'
import {readEquipped,EQUIPPED_SLOTS,checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Nilou','SangonomiyaKokomi','Lauma','Nahida']
const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:members.map((location,i)=>({id:'w'+i,key:['TheDockhandsAssistant','PrototypeAmber','EtherlightSpindlelute','FavoniusCodex'][i],location,lock:true,level:90,ascension:6,refinement:1})),
 artifacts:members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,lock:true,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','eleMas','critRate_'][j],substats:[]})))}
inventory.artifacts.push(...EQUIPPED_SLOTS.map((slotKey,j)=>({id:'deep'+j,location:'',lock:false,slotKey,setKey:'DeepwoodMemories',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','eleMas','critRate_'][j],substats:[]})))
const base=readEquipped(inventory,members).assignments
const deep=inventory.artifacts.filter(a=>a.setKey==='DeepwoodMemories')
const alt={...base,Nahida:{...base.Nahida,artifactIds:deep.map(a=>a.id),artifacts:Object.fromEntries(deep.map(a=>[a.slotKey,a])),sets:{DeepwoodMemories:5}}}
function scenario({already=false,conflict=false,invalid=false,roster=members}={}){
 let calls=[];const ordinary=already?alt:base
 const search=(inv,order,opts)=>{calls.push(opts);if(opts.requiredSets?.Nahida==='DeepwoodMemories'){
  return {builds:[{assignments:invalid?base:alt,score:12}]}
 }return {builds:[{assignments:ordinary,score:10},{assignments:ordinary,score:9}]}}
 let fixedWeapons=Object.fromEntries(members.map(c=>[c,base[c].weaponId])),result=proposeNilouSourceGear(inventory,roster,search,{options:{respectLocks:true,fixedWeapons,...(conflict?{requiredSets:{Nahida:'GildedDreams'}}:{})}})
 return {calls,result,fixedWeapons}
}
test('single hard 4pc Deepwood challenger added without removing ordinary energy drafts',()=>{
 let {calls,result,fixedWeapons}=scenario();assert.equal(calls.length,2);assert.equal(calls[1].maxBuilds,1);assert.equal(calls[1].teamBuilds,1)
 assert.equal(calls[1].requiredSets.Nahida,'DeepwoodMemories');assert.equal(calls[1].respectLocks,true);assert.deepEqual(calls[1].fixedWeapons,fixedWeapons)
 assert.equal(result.length,3);assert.equal(result[0].gearSource,'nilou-source-energy');assert.equal(result[1].gearSource,'nilou-source-energy')
 assert.equal(result[2].gearSource,'nilou-source-deepwood-reserve');assert.deepEqual(checkAssignment(result[2].assignments,members),[])
 assert(result[2].assignments.Nahida.sets.DeepwoodMemories>=4)
})
test('no extra draft if Deepwood already present, conflicting fixed set or other roster; reject incomplete forced set',()=>{
 for(let o of [{already:true},{conflict:true}]){let x=scenario(o);assert.equal(x.calls.length,1);assert.equal(x.result.length,2)}
 let x=scenario({invalid:true});assert.equal(x.calls.length,2);assert.equal(x.result.length,2)
 let q=scenario({roster:['Nilou','SangonomiyaKokomi','Lauma','Furina']});assert.equal(q.calls.length,0);assert.equal(q.result.length,0)
})
