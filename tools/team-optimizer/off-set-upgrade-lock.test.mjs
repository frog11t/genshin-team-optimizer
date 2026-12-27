import assert from 'node:assert/strict'
import test from 'node:test'
import {prepareOffSetUpgrade,proposeOffSetUpgrade} from '../../libs/gi/team-optimizer-core/off-set-upgrade.mjs'

test('off-set upgrade respects explicit physical locks without changing default advice',()=>{
 const members=['Neuvillette','Furina','KaedeharaKazuha','Xilonen']
 const characterKeys=[...members,'Bennett']
 const specs=[['flower','hp'],['plume','atk'],['sands','hp_'],['goblet','hydro_dmg_'],['circlet','critRate_']]
 const pieces=specs.map(([slotKey,mainStatKey],i)=>({id:'slot'+i,slotKey,mainStatKey,
  setKey:i===3?'HeartOfDepth':'MarechausseeHunter',location:i===3?'Bennett':'Neuvillette',
  rarity:5,level:20,substats:[{key:'critDMG_',value:10}],lock:false}))
 const spare={id:'spare',setKey:'HeartOfDepth',slotKey:'goblet',rarity:5,mainStatKey:'hydro_dmg_',
  level:4,location:'',lock:true,substats:[{key:'critRate_',value:7}]}
 const inventory={characters:characterKeys.map(key=>({key,level:90,ascension:6,constellation:0})),artifacts:[...pieces,spare],weapons:[]}
 const assignments=Object.fromEntries(members.map(k=>[k,{artifactIds:k===members[0]?pieces.map(a=>a.id):[null,null,null,null,null]}]))
 const prepared=prepareOffSetUpgrade(inventory,members[0])
 assert.equal(proposeOffSetUpgrade(prepared,members,assignments)?.candidate.id,'spare')
 assert.equal(proposeOffSetUpgrade(prepared,members,assignments,{respectLocks:false})?.candidate.id,'spare')
 assert.equal(proposeOffSetUpgrade(prepared,members,assignments,{respectLocks:true}),null)
 const owned={...inventory,artifacts:[...pieces,{...spare,location:members[0]}]}
 assert.equal(proposeOffSetUpgrade(prepareOffSetUpgrade(owned,members[0]),members,assignments,{respectLocks:true})?.candidate.id,'spare')
})
