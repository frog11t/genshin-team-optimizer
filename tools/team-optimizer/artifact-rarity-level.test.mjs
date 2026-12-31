import test from 'node:test'
import assert from 'node:assert/strict'
import {artifactDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {prepareOffSetUpgrade,proposeOffSetUpgrade} from '../../libs/gi/team-optimizer-core/off-set-upgrade.mjs'
const flower={slotKey:'flower',mainStatKey:'hp',setKey:'Adventurer',substats:[]}
test('real cap for a two-star artifact is +4; all other boundaries remain legal',()=>{
 for(const lvl of [5,6,7,8])assert.match(artifactDataIssue({...flower,rarity:2,level:lvl})??'',/artifact level/)
 for(const [rarity,max] of [[1,4],[2,4],[3,12],[4,16],[5,20]]){
  for(const level of [0,max-1,max])assert.equal(artifactDataIssue({...flower,rarity,level}),null)
  assert.match(artifactDataIssue({...flower,rarity,level:max+1})??'',/artifact level/)
 }
})
test('off-set advice never marks a maxed 2-star upgradeable and recommends +4 for a lower copy',()=>{
 const members=['Neuvillette','Furina','KaedeharaKazuha','Xilonen']
 const specs=[['flower','hp'],['plume','atk'],['sands','hp_'],['goblet','hydro_dmg_'],['circlet','critRate_']]
 const pieces=specs.map(([slotKey,mainStatKey],i)=>({id:'worn'+i,setKey:i===3?'LuckyDog':'MarechausseeHunter',location:i===3?'Furina':'Neuvillette',slotKey,mainStatKey,substats:[],rarity:i===3?2:5,level:i===3?4:20}))
 const candidate={...pieces[3],id:'candidate',setKey:'Adventurer',location:'',substats:[{key:'hp',value:50}]}
 const assignments=Object.fromEntries(members.map((m,i)=>[m,{artifactIds:i===0?pieces.map(a=>a.id):specs.map(()=>null)}]))
 for(const level of [2,4,8]){
  const inventory={characters:members.map(key=>({key,level:90,ascension:6,constellation:0})),weapons:[],artifacts:[...pieces,{...candidate,level}]}
  const p=proposeOffSetUpgrade(prepareOffSetUpgrade(inventory,members[0]),members,assignments)
  if(level===2){assert.equal(p?.candidate.id,'candidate');assert.equal(p?.targetLevel,4)}else assert.equal(p,null)
 }
})
