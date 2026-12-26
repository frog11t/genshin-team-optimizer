import test from 'node:test'
import assert from 'node:assert/strict'
import {proposeNaviaSourceGear} from '../../libs/gi/team-optimizer-core/navia-source-gear.mjs'
const members=['Navia','Bennett','Xilonen','Rosaria']
const w=(key,id,location='',lock=false)=>({key,id,location,lock,level:90,ascension:6,refinement:1})
const inventory={weapons:[w('AThousandBlazingSuns','suns'),w('SkywardBlade','sky'),w('FavoniusSword','fav'),w('Deathmatch','pole'),w('Verdict','verdict','Other',true)]}
test('Navia source gear uses legal owned pair, honors locked/fixed physical copies, and leaves caller prior unchanged',()=>{
 const args=[];const search=(inv,m,o)=>{args.push(o);return{builds:[]}}
 const options={respectLocks:true,profiles:{Navia:{weights:{enerRech_:1.1}}}}
 proposeNaviaSourceGear(inventory,members,search,{options})
 assert.equal(args.length,2)
 for(const x of args){
  assert.deepEqual(x.fixedWeapons,{Navia:'suns',Bennett:'sky',Xilonen:'fav'})
  assert.equal(x.profiles.Navia.weights.enerRech_,1.1)
  assert.equal(x.seedLayouts,false)
 }
 assert.equal(options.fixedWeapons,undefined)
 assert.equal(args[0].profiles.Rosaria.weights.enerRech_,1.2)
 const fixed=[];proposeNaviaSourceGear(inventory,members,(i,m,o)=>{fixed.push(o);return{builds:[]}},{options:{fixedWeapons:{Bennett:'fav'}}})
 assert.equal(fixed[0].fixedWeapons.Bennett,'fav')
 assert.notEqual(fixed[0].fixedWeapons.Xilonen,'fav')
 assert.deepEqual(proposeNaviaSourceGear(inventory,['Navia','Bennett','Xilonen','Furina'],search),[])
})
