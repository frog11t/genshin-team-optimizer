import test from 'node:test'
import assert from 'node:assert/strict'
import {sandLoveId,sandLoveRow,needsSandroneLoveEngine,supportsSandroneLoveEngine} from '../../libs/gi/team-optimizer-core/sourced-sandrone-love.mjs'
import {builtinRotations} from '../../libs/gi/team-optimizer-core/dps-registry.mjs'
import {energyDraftSource,proposeExactOwnedEnergy} from '../../libs/gi/team-optimizer-core/mizuki-love-energy.mjs'
import {validateRotationBody} from '../../libs/gi/team-optimizer-core/custom-rotation.mjs'
test('Sandrone with Guard and Love: literal two full beams strings, 3 real Q, linked final shot',()=>{
 const m=sandLoveRow.members,id='source-'+sandLoveId,i={characters:m.map(key=>({key,constellation:0}))}
 const r=builtinRotations(i,m).filter(p=>p.id===id);assert.equal(r.length,1)
 const p=r[0];assert.equal(p.body,'danica skill; anastasya skill,burst; odette skill:2; danica burst; sandrone charge,skill,burst,charge,skill;')
 assert.deepEqual(p.requiredBursts,{Sandrone:1,Anastasya:1,Danica:1});assert.equal(p.settleFrames,39);assert.doesNotThrow(()=>validateRotationBody(p.body,m))
 assert.equal(p.source,'https://www.hoyolab.com/article/47872043')
 assert.ok(needsSandroneLoveEngine(p));assert.ok(needsSandroneLoveEngine({id:'custom-local',baseId:p.id}));assert.equal(needsSandroneLoveEngine({id:p.id+'-not-this-source'}),false)
 const rev=n=>'q-paired-seed1-roundproof1-buffaudit'+n+'-qa20261228'
 assert.ok(supportsSandroneLoveEngine(rev(12),'q'));assert.equal(supportsSandroneLoveEngine(rev(11),'q'),false);assert.equal(supportsSandroneLoveEngine(rev(12)+'-no','q'),false)
 assert.equal(energyDraftSource(m),id);assert.equal(energyDraftSource([m[0],m[1],m[2],'YaeMiko']),undefined)
 const shouldNotSearch=()=>assert.fail('no fictitious equipment or changes to already successful C1+')
 assert.deepEqual(proposeExactOwnedEnergy({...i,weapons:[]},m,p,shouldNotSearch),[])
 assert.deepEqual(proposeExactOwnedEnergy({characters:m.map(key=>({key,constellation:key==='Danica'?1:0})),weapons:[]},m,p,shouldNotSearch),[])
})
