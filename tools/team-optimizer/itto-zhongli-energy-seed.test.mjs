import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const members=['AratakiItto','Gorou','Albedo','Zhongli']
const slots=['flower','plume','sands','goblet','circlet'], sets=['HuskOfOpulentDreams','NoblesseOblige','GoldenTroupe','TenacityOfTheMillelith']
const good={characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),
 weapons:['Whiteblind','FavoniusWarbow','FavoniusSword','FavoniusLance','SkywardPride'].map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:1,location:members[i]??''})),
 artifacts:members.flatMap((location,i)=>slots.flatMap((slotKey,j)=>{
  const mainStatKey=['hp','atk','def_','def_','critRate_'][j],base={id:'a'+i+j,location,slotKey,setKey:sets[i],rarity:5,level:20,mainStatKey,substats:[{key:'critDMG_',value:31.2}]}
  const energy={...base,id:'e'+i+j,location:'',substats:[{key:'enerRech_',value:32.4}]}
  return [base,energy]
 }))}
const energy=b=>members.reduce((s,c)=>s+(b.assignments[c].stats.enerRech_??0),0)
test('Itto triple-Geo source reserves different legal ER build and preserves ordinary build',()=>{
 const base=searchGear(good,members,{maxBuilds:6,seedLayouts:false})
 const found=searchGear(good,members,{maxBuilds:6})
 const a=found.builds[0], e=found.builds.find(b=>b.seed==='source burst-cadence energy package')
 assert.deepEqual(a.assignments,base.builds[0].assignments)
 assert(e);assert(energy(e)>energy(a));assert.equal(checkAssignment(e.assignments,members).length,0)
 assert(!searchGear(good,members,{maxBuilds:6,profiles:{AratakiItto:{weights:{enerRech_:0}}}}).builds.some(b=>b.seed==='source burst-cadence energy package'))
 assert(!searchGear(good,members,{maxBuilds:6,seedLayouts:false}).builds.some(b=>b.seed==='source burst-cadence energy package'))
})
