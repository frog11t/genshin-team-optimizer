import test from 'node:test';import assert from 'node:assert/strict'
import {conditionalSourcedRosters,conditionalBuiltinRotations,builtinRotations,sourcedRosters,getCarryCapability} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const inv=(members,cs={})=>({characters:members.map(key=>({key,constellation:cs[key]??0,level:80,ascension:5,talent:{auto:1,skill:6,burst:6}}))})
const durin=['Durin','Dehya','Fischl','Chevreuse'],chiori=['Chiori','Durin','Xilonen','Nicole'],yae=['YaeMiko','Bennett','Chevreuse','KujouSara']
test('Chevreuse C3 in otherwise-owned exact team exposes a conditional authored row only',()=>{
 const inventory=inv(durin,{Chevreuse:3}),snapshot=structuredClone(inventory)
 const roster=conditionalSourcedRosters('Durin',inventory.characters)
 assert.equal(roster.length,1);assert.deepEqual(roster[0].members,durin)
 assert.equal(roster[0].sourceProfiles,1);assert.equal(roster[0].conditional,true);assert.equal(roster[0].intendedSourceValid,false)
 assert.equal(roster[0].unmetProfiles[0].id,'source-MhJdmBjBdHGc')
 assert.deepEqual(roster[0].unmetProfiles[0].unmetConstellations,[{character:'Chevreuse',current:3,required:4}])
 const [p,...rest]=conditionalBuiltinRotations(inventory,durin)
 assert.equal(rest.length,0);assert.equal(p.id,'source-MhJdmBjBdHGc')
 assert.deepEqual(p.requiredConstellations,{Chevreuse:4})
 assert.deepEqual(p.unmetConstellations,[{character:'Chevreuse',current:3,required:4}])
 assert.equal(p.conditional,true);assert.equal(p.intendedSourceValid,false)
 const legal=builtinRotations(inv(durin,{Chevreuse:4}),durin).find(r=>r.id===p.id)
 assert.equal(p.body,legal.body);assert.deepEqual(p.requiredBursts,legal.requiredBursts);assert.deepEqual(p.steps,legal.steps)
 assert(!builtinRotations(inventory,durin).some(r=>r.id===p.id))
 assert(!sourcedRosters('Durin',inventory.characters).some(r=>r.members.every(c=>durin.includes(c))))
 assert.deepEqual(inventory,snapshot)
 p.unmetConstellations[0].current=6;p.requiredConstellations.Chevreuse=6
 assert.deepEqual(conditionalBuiltinRotations(inventory,durin)[0].unmetConstellations,[{character:'Chevreuse',current:3,required:4}])
})
test('actual C4 satisfies source and remains ordinary, no conditional clone',()=>{
 const inventory=inv(durin,{Chevreuse:4});assert.equal(conditionalBuiltinRotations(inventory,durin).length,0);assert.equal(conditionalSourcedRosters('Durin',inventory.characters).length,0)
 const p=builtinRotations(inventory,durin).find(r=>r.id==='source-MhJdmBjBdHGc');assert(p);assert.equal(p.conditional,undefined)
})
test('selected carry C6 gate never bypassed, even when full roster is owned',()=>{
 for(let c=0;c<6;c++){const inventory=inv(chiori,{Chiori:c});assert.equal(conditionalBuiltinRotations(inventory,chiori).length,0);assert(!conditionalSourcedRosters('Chiori',inventory.characters).some(r=>r.members.every(k=>chiori.includes(k))))}
 const inventory=inv(chiori,{Chiori:6});assert(conditionalBuiltinRotations(inventory,chiori).length===0);assert(builtinRotations(inventory,chiori).some(r=>r.id==='source-wFFBCQR8hQnG'))
})
test('multiple unmet ally minima independently represented, fulfilled allies excluded',()=>{
 const low=inv(yae,{Chevreuse:3,KujouSara:4})
 const p=conditionalBuiltinRotations(low,yae).find(r=>r.id==='source-guide-yae-db-sara-chev-bennett')
 assert(p);assert.deepEqual(p.unmetConstellations,[{character:'Chevreuse',current:3,required:4},{character:'KujouSara',current:4,required:6}])
 const mid=inv(yae,{Chevreuse:4,KujouSara:4});assert.deepEqual(conditionalBuiltinRotations(mid,yae).find(r=>r.id===p.id).unmetConstellations,[{character:'KujouSara',current:4,required:6}])
 assert(!conditionalBuiltinRotations(inv(yae,{Chevreuse:4,KujouSara:6}),yae).some(r=>r.id===p.id))
})
test('missing ally / malformed roster / no actual character inventory rejected',()=>{
 const missing=inv(durin.slice(0,3));assert.equal(conditionalBuiltinRotations(missing,durin).length,0);assert.equal(conditionalSourcedRosters('Durin',missing.characters).length,0)
 assert.equal(conditionalBuiltinRotations({},durin).length,0);assert.equal(conditionalSourcedRosters('Durin',undefined).length,0)
 assert.equal(conditionalBuiltinRotations(inv(durin),[durin[0],durin[1],durin[1],durin[3]]).length,0)
})
test('mixed selected+ally gates: only ally deficit after selected own minimum met',()=>{
 const members=['Zibai','Columbina','Illuga','Xilonen'],id='source-guide-zibai-columbina-xilonen-c2-early-stride'
 const low=inv(members,{Zibai:0,Xilonen:1})
 assert(!conditionalBuiltinRotations(low,members).some(x=>x.id===id))
 const current=inv(members,{Zibai:1,Xilonen:1})
 const p=conditionalBuiltinRotations(current,members).find(x=>x.id===id)
 assert(p);assert.deepEqual(p.requiredConstellations,{Xilonen:2,Zibai:1});assert.deepEqual(p.unmetConstellations,[{character:'Xilonen',current:1,required:2}])
 assert(!conditionalBuiltinRotations(inv(members,{Zibai:1,Xilonen:2}),members).some(x=>x.id===id))
})
