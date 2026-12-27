import test from 'node:test'
import assert from 'node:assert/strict'
import {validateInput,runRotationReplay,runSearch} from '../../libs/gi/team-optimizer-core/server.mjs'
import {sourceRows} from '../../libs/gi/team-optimizer-core/dps-registry-data.mjs'
import {customBaseUnmetConstellations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
const src=sourceRows.find(r=>r.id==='WqtrwpLdmNW8')
const members=src.members,carry=src.carry
const inventory=(chev)=>({characters:members.map(key=>({key,level:90,ascension:6,constellation:key==='Chevreuse'?chev:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:[]})
const raw=(chev,baseId='source-'+src.id,body=src.body)=>({inventory:inventory(chev),members,carry,locked:members.slice(1),mode:'gear',customRotation:{members,baseId,body}})
test('explicit stale authored source and inherited optional-Q base cannot be reclassified as ordinary custom',async()=>{
 for(const baseId of ['source-'+src.id,'source-'+src.id+'-support-q-ready','source-'+src.id+'-oz-q-ready']){
  assert.deepEqual(customBaseUnmetConstellations(inventory(3),members,baseId),[{character:'Chevreuse',current:3,required:4}])
  assert.throws(()=>validateInput(raw(3,baseId)),/Chevreuse C3→C4/)
 }
 await assert.rejects(runRotationReplay(raw(0)),/Chevreuse C0→C4/)
 await assert.rejects(runSearch(raw(0)),/Chevreuse C0→C4/)
})
test('eligible source and independently entered manual scripts remain valid; incorrect roster never borrows gate',()=>{
 assert.equal(validateInput(raw(4)).customRotation.baseId,'source-'+src.id)
 assert.equal(validateInput(raw(0,'','keqing skill;')).customRotation.baseId,null)
 assert.equal(validateInput(raw(0,'custom-fixture','keqing skill;')).customRotation.baseId,'custom-fixture')
 assert.deepEqual(customBaseUnmetConstellations(inventory(0),[carry,'Chevreuse','Fischl','Xiangling'],'source-'+src.id),[])
})
test('selected carry gate is likewise not weakened by explicit stale source ID',()=>{
 const source=sourceRows.find(r=>r.id==='guide-lauma-c6-nilou-xq-baizhu')??sourceRows.find(r=>r.carry==='Lauma'&&r.requiresConstellations?.Lauma===6)
 assert.ok(source)
 const inv={characters:source.members.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:[]}
 assert.throws(()=>validateInput({inventory:inv,members:source.members,carry:source.carry,locked:source.members.slice(1),mode:'gear',customRotation:{members:source.members,baseId:'source-'+source.id,body:source.body}}),/Lauma C0→C6/)
})
