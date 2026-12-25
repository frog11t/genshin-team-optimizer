import test from 'node:test'
import assert from 'node:assert/strict'
import {ayakaReadySourceRows} from '../../libs/gi/team-optimizer-core/sourced-ayaka-ready.mjs'
import {availableRotations} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const carry='KamisatoAyaka'
const members=[carry,'Charlotte','Furina','KaedeharaKazuha']
const other=[carry,'Charlotte','Furina','Lynette']
const suffix='ayaka-guide-charlotte-furina-kazuha'
const alt=suffix+'-furina-catch-charlotte-catch'
const inventory={characters:[...new Set([...members,...other])].map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:9,skill:9,burst:9}})),artifacts:[],weapons:[]}
test('exact Charlotte/Furina/Kazuha lineup retains its original and adds the measured recovery',()=>{
 const baseline=ayakaReadySourceRows.find(r=>r.id===suffix),variant=ayakaReadySourceRows.find(r=>r.id===alt)
 assert.ok(baseline);assert.ok(variant)
 assert.equal(baseline.body.includes('phase=1'),false)
 assert.deepEqual(variant.members,members)
 assert.deepEqual(variant.requiredBursts,{[carry]:1,Charlotte:1,Furina:1})
 assert.equal(variant.link,baseline.link)
 assert.match(variant.body,/if phase==1 \{ furina attack;/)
 assert.match(variant.body,/if !\.charlotte\.burst\.ready \{ charlotte skill; charlotte attack;/)
 assert.match(variant.body,/if !\.kamisatoayaka\.burst\.ready \{ wait\(55\); \}/)
 assert.equal((variant.body.match(/kamisatoayaka skill/g)??[]).length,(baseline.body.match(/kamisatoayaka skill/g)??[]).length)
 const rotations=availableRotations(inventory,null,members)
 for(const id of ['source-'+suffix,'source-'+alt])assert.ok(rotations.some(p=>p.id===id),id)
 assert.ok(!availableRotations(inventory,null,other).some(p=>p.id==='source-'+alt),'must not leak into Lynette variant')
})
