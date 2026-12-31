import test from 'node:test'
import assert from 'node:assert/strict'
import {artifactDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
const keys=['PrayersForDestiny','PrayersForIllumination','PrayersForWisdom','PrayersToSpringtime']
const mk=(setKey,slotKey,mainStatKey)=>({id:setKey+slotKey,setKey,slotKey,mainStatKey,rarity:4,level:16,substats:[]})
test('four elemental Prayer sets only have circlets; wrong slots are never admitted to shortlist, legal circlets remain usable',()=>{
 const badSlots=[['flower','hp'],['plume','atk'],['sands','atk_'],['goblet','dendro_dmg_']]
 const items=keys.flatMap(key=>[mk(key,'circlet','critRate_'),...badSlots.map(([s,m])=>mk(key,s,m))])
 for(const a of items){if(a.slotKey==='circlet')assert.equal(artifactDataIssue(a),null);else assert.ok(artifactDataIssue(a),a.id)}
 assert.equal(artifactDataIssue(mk('NoblesseOblige','flower','hp')),null)
 const team=['Neuvillette','Furina','Fischl','Jean']
 const good={characters:team.map(key=>({key,level:90,ascension:6,constellation:0})),weapons:['PrototypeAmber','FavoniusSword','FavoniusWarbow','SacrificialSword'].map((key,i)=>({id:'w'+i,key,level:90,ascension:6,refinement:1})),artifacts:items}
 const res=searchGear(good,team,{seedLayouts:false,allowPartialArtifacts:true,maxBuilds:3})
 assert.equal(res.stats.inventoryArtifacts,4);assert.ok(res.builds.length)
 for(const b of res.builds)for(const who of team){assert.deepEqual(b.assignments[who].artifactIds.slice(0,4),[null,null,null,null]);assert(b.assignments[who].artifactIds[4])}
})
