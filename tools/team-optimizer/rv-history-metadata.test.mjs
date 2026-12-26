import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {artifactRollValue} from '../../team-optimizer/artifact-rv.mjs'

const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const fragment=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)))
const ctx=vm.createContext({list:x=>Array.isArray(x)?x:[]})
vm.runInContext(fragment(' function historySweepSummary(',' function remember(')+fragment('function displayedArtifact(','function gearCard(')+';this.pack=compactHistory;this.resolve=displayedArtifact',ctx)
const artifact={id:'artifact-test',setKey:'HeartOfTheFurnace',slotKey:'flower',mainStatKey:'hp',rarity:5,level:20,totalRolls:8,
 substats:[{key:'atk',value:14,initialValue:14},{key:'critDMG_',value:7.8,initialValue:7.8},
  {key:'critRate_',value:17.5,initialValue:3.5},{key:'enerRech_',value:6.5,initialValue:6.5}]}
const row={members:['Odette','Qiqi','Bennett','Jean'],assignments:{Odette:{artifactIds:[artifact.id,null,null,null,null],artifacts:{flower:artifact}}},rotation:{id:'fixture'},simulation:{}}
test('compacted history preserves exact roll count needed by RV',()=>{
 const cached=ctx.pack({results:[row],meta:{}}).results[0].assignments.Odette.artifacts.flower
 assert.equal(cached.totalRolls,8)
 assert.deepEqual(JSON.parse(JSON.stringify(artifactRollValue(cached))),artifactRollValue(artifact))
 assert.equal(artifactRollValue(cached).status,'exact')
})
test('old compact history recovers omitted roll metadata from identical physical artifact only',()=>{
 const {totalRolls,...old}=artifact
 assert.equal(artifactRollValue(old).status,'range')
 const displayed=ctx.resolve(old,artifact.id,new Map([['other-copy',{...artifact,id:'other-copy',totalRolls:9}],[artifact.id,artifact]]))
 assert.equal(displayed.totalRolls,8)
 assert.equal(artifactRollValue(displayed).status,'exact')
 const unknown=ctx.resolve({...old,id:'missing'},artifact.id,new Map([[artifact.id,artifact]]))
 assert.equal(unknown.totalRolls,undefined)
 assert.equal(artifactRollValue(unknown).status,'range')
})
