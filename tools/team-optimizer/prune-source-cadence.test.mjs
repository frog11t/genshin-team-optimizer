import test from 'node:test'
import assert from 'node:assert/strict'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const m=['Varka','Prune','Nicole','Bennett']
test('Varka Prune source uses documented particle delay and two sE',()=>{
 const p=builtinRotations({characters:m.map(key=>({key,constellation:0}))},m).find(p=>p.id==='source-guide-varka-prune-nicole-bennett')
 assert(p);assert.deepEqual(p.requiredBursts,{Prune:1,Nicole:1,Bennett:1})
 assert.match(p.body,/prune burst; wait\(30\);/)
 assert.equal((p.body.match(/varka attack:2,skill;/g)||[]).length,2)
})
test('Prune exact source reserves distinct energy gear only from owned inventory',()=>{
 const good={characters:m.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:['AThousandBlazingSuns','FavoniusCodex','PrototypeAmber','FavoniusSword'].map((key,i)=>({key,id:'w'+i,level:90,ascension:6,refinement:1,location:m[i]})),artifacts:m.flatMap((location,i)=>{
 const base=['flower','plume','sands','goblet','circlet'].map((slotKey,j)=>({id:'a'+i+j,slotKey,location,setKey:['GladiatorsFinale','ViridescentVenerer','CelestialGift','NoblesseOblige'][i],rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:31.2},{key:'enerRech_',value:11.7}]}));
 return [...base,{...base[2],id:'er'+i,location:'',mainStatKey:'enerRech_',substats:[{key:'critDMG_',value:31.2},{key:'atk_',value:11.7}]},{...base[3],id:'hp'+i,location:'',mainStatKey:'hp_'}]
 })}
 const gs=searchGear(good,m,{maxBuilds:4}),s=gs.builds.find(b=>b.seed==='source burst-cadence energy package')
 assert(s,JSON.stringify({diagnostics:gs.diagnostics,builds:gs.builds.map(b=>({seed:b.seed,sands:Object.fromEntries(m.map(k=>[k,b.assignments[k].artifacts.sands.mainStatKey]))}))}));assert.equal(checkAssignment(s.assignments,m).length,0)
 for(const k of m.slice(1))assert.equal(s.assignments[k].artifacts.sands.mainStatKey,'enerRech_')
})
