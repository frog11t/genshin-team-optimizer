import test from 'node:test'
import assert from 'node:assert/strict'
import {conditionalBuiltinRotations,builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {buildSimConfig,simulateTeam} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
import {readEquipped,EQUIPPED_SLOTS} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['Durin','Dehya','Fischl','Chevreuse']
const id='source-MhJdmBjBdHGc'
const fixture=c=>({
 characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Chevreuse'?c:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:members.map((location,i)=>({id:'w'+i,key:['FavoniusSword','FavoniusGreatsword','FavoniusWarbow','FavoniusLance'][i],location,level:90,ascension:6,refinement:1})),
 artifacts:members.flatMap((location,i)=>EQUIPPED_SLOTS.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:'NoblesseOblige',rarity:5,level:20,mainStatKey:['hp','atk','enerRech_','atk_','critRate_'][j],substats:[]})))
})
test('diagnostic executes the exact source with actual C3; ordinary config rejects conditional source',()=>{
 const inventory=fixture(3),loadout=readEquipped(inventory,members).assignments
 const p=conditionalBuiltinRotations(inventory,members).find(x=>x.id===id)
 const args={inventory,loadout,members,rounds:2,iterations:24,fixedProfile:p}
 assert(p)
 assert.equal(buildSimConfig(args).supported,false)
 const out=buildSimConfig({...args,conditionalDiagnostic:true})
 assert.equal(out.supported,true)
 assert.match(out.config??out.text??'',/chevreuse char[^;]*cons=3\b/)
 assert(!/chevreuse char[^;]*cons=4\b/.test(out.config??out.text??''))
 const forged={...p,body:'durin attack;'}
 assert.equal(buildSimConfig({...args,fixedProfile:forged,conditionalDiagnostic:true}).supported,false)
 const stripped=Object.fromEntries(Object.entries(p).filter(([k])=>!['conditional','intendedSourceValid','unmetConstellations'].includes(k)))
 assert.equal(buildSimConfig({...args,fixedProfile:stripped}).supported,false)
})
test('conditional failure with no native runtime remains explicitly nonranking, no invented DPS',async()=>{
 const inventory=fixture(3),loadout=readEquipped(inventory,members).assignments
 const p=conditionalBuiltinRotations(inventory,members).find(x=>x.id===id)
 const out=await simulateTeam({inventory,loadout,members,rounds:2,iterations:24,fixedProfile:p,conditionalDiagnostic:true})
 assert.equal(out.supported,false)
 assert.equal(out.conditional,true)
 assert.equal(out.intendedSourceValid,false)
 assert.equal(out.diagnostic.supported,false)
 assert.equal(out.dps,undefined)
 assert.deepEqual(out.unmetConstellations,[{character:'Chevreuse',current:3,required:4}])
 const valid=fixture(4),z=builtinRotations(valid,members).find(x=>x.id===id)
 assert.equal(buildSimConfig({inventory:valid,loadout:readEquipped(valid,members).assignments,members,rounds:2,iterations:24,fixedProfile:z}).supported,true)
})
