import test from 'node:test'
import assert from 'node:assert/strict'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'
const slots=['flower','plume','sands','goblet','circlet']
const mk=(members,weapons,sets)=>({characters:members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),weapons:weapons.map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:1,location:members[i]})),artifacts:members.flatMap((location,i)=>{
 const base=slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:sets[i],rarity:5,level:20,mainStatKey:['hp','atk','atk_','atk_','critRate_'][j],substats:[{key:'critDMG_',value:31.2},{key:'enerRech_',value:11.7}]}));
 return [...base,{...base[2],id:'er'+i,mainStatKey:'enerRech_',substats:[{key:'critDMG_',value:31.2},{key:'atk_',value:11.7}],location:''}, {...base[3],id:'hp'+i,mainStatKey:'hp_',location:''}]
})})
const cases=[
 [['Varka','Venti','Nicole','Bennett'],['AThousandBlazingSuns','FavoniusWarbow','FavoniusCodex','SkywardBlade'],['GladiatorsFinale','ViridescentVenerer','CelestialGift','NoblesseOblige'],['Venti','Nicole','Bennett']],
 [['Yelan','Xianyun','Furina','Fischl'],['FavoniusWarbow','FavoniusCodex','FavoniusSword','AquaSimulacra'],['EmblemOfSeveredFate','NoblesseOblige','GoldenTroupe','GoldenTroupe'],['Yelan','Xianyun','Furina']]
]
for(const [m,w,sets,energy]of cases)test(m.join('/')+' alternate source energy gear retains ordinary and legal owned copies',()=>{
 const good=mk(m,w,sets)
 const gs=searchGear(good,m,{maxBuilds:4})
 assert(gs.builds.length>=2)
 const seed=gs.builds.find(b=>b.seed==='source burst-cadence energy package')
 assert(seed,JSON.stringify(gs.diagnostics))
 assert.notEqual(gs.builds[0].seed,'source burst-cadence energy package')
 assert.equal(checkAssignment(seed.assignments,m).length,0)
 for(const c of energy)assert.equal(seed.assignments[c].artifacts.sands.mainStatKey,'enerRech_')
 assert.equal(searchGear(good,m,{maxBuilds:4,seedLayouts:false}).builds.some(b=>b.seed==='source burst-cadence energy package'),false)
 assert.equal(searchGear(good,m,{maxBuilds:4,profiles:{[energy[0]]:{weights:{enerRech_:0}}}}).builds.some(b=>b.seed==='source burst-cadence energy package'),false)
})
