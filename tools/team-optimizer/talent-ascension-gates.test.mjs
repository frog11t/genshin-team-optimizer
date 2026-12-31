import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {validateInput,runRotationReplay} from '../../libs/gi/team-optimizer-core/server.mjs'
import {buildSimConfig} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const from=src.indexOf('function indexUiPhysicalItems('),to=src.indexOf('// Enforce the same strict-round',from)
const ctx=vm.createContext({})
vm.runInContext('const teamInventoryBounds={characters:400,weapons:2500,artifacts:12000};'+src.slice(from,to)+';this.check=validateTeamInventory',ctx)
const caps=[1,1,2,4,6,8,10],levels=[1,20,40,50,60,70,80]
const roster=['Neuvillette','Furina','Xilonen','Durin']
function make(asc,level,talent,slot){const members=[...roster],carry=members[0]
 const inventory={characters:members.map(key=>({key,level:key===carry?level:90,ascension:key===carry?asc:6,constellation:6,talent:{auto:1,skill:1,burst:1,...(key===carry?{[slot]:talent}:{})}})),weapons:members.map((k,i)=>({key:i===0?'FavoniusCodex':'FavoniusSword',id:'w'+i,level:90,ascension:6,refinement:1})),artifacts:[]}
 const loadout=Object.fromEntries(members.map((k,i)=>[k,{weaponId:'w'+i,artifactIds:Array(5).fill(null)}]))
 const body='neuvillette attack; wait(120);'
 const fixedProfile={id:'custom-local',kind:'custom',active:'neuvillette',body,members}
 return {inventory,loadout,fixedProfile,members,carry,locked:members.slice(1),rounds:2,mode:'gear',customRotation:{members,baseId:'',body}}
}
for(let a=0;a<7;a++)test('all three interfaces enforce native base talent cap at Ascension '+a,()=>{
 for(const k of ['auto','skill','burst']){
   const ok=make(a,levels[a],caps[a],k);assert.doesNotThrow(()=>validateInput(ok));assert.doesNotThrow(()=>ctx.check(ok.inventory));assert.ok(buildSimConfig(ok).supported)
   if(caps[a]<10){
    const invalid=make(a,levels[a],caps[a]+1,k);assert.throws(()=>validateInput(invalid),/Базовый талант выше доступного/);assert.throws(()=>ctx.check(invalid.inventory),/Базовый талант выше доступного/);assert.match(buildSimConfig(invalid).reason,/Базовый талант выше доступного/)
   }
 }
})
test('pre/post ascension at same level are different; no-op projections preserve low-level Traveler inventory',()=>{
 const before=make(5,80,10,'skill'),after=make(6,80,10,'skill');assert.throws(()=>validateInput(before),/максимум 8/);assert.doesNotThrow(()=>validateInput(after))
 const plain=make(0,1,1,'skill')
 plain.inventory.characters[1]={key:'TravelerGeo',level:1,ascension:0,constellation:0,talent:{auto:1,skill:1,burst:1}}
 plain.locked=['TravelerGeo','Xilonen','Durin'];delete plain.customRotation
 const normalized=validateInput(plain);assert.equal(normalized.inventory.characters.find(c=>c.key==='TravelerGeo').talent.skill,9);assert.equal(plain.inventory.characters[1].talent.skill,1)
})
test('native public replay keeps valid L1 build measurable and rejects inflated one before running',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const good=make(0,1,1,'auto'),bad=make(0,1,10,'auto'),deps={executable:process.env.GTO_TEST_NATIVE}
 const result=await runRotationReplay(good,deps);assert.equal(result.custom.supported,true,result.custom.reason);assert.equal(result.custom.roundProof.qualifiedTrials,96)
 await assert.rejects(runRotationReplay(bad,deps),/Neuvillette auto \(10\); максимум 1/)
})
test('GOOD import, API and direct simulation reject all eight unattainable levels between 90, 95 and 100',()=>{
 for(let level=90;level<=100;level++){
  const raw=make(6,level,9,'auto');raw.inventory.characters[0].constellation=0
  if([90,95,100].includes(level)){
   assert.doesNotThrow(()=>validateInput(raw));assert.doesNotThrow(()=>ctx.check(raw.inventory))
   const cfg=buildSimConfig(raw);assert.equal(cfg.supported,true,cfg.reason);assert.ok(cfg.config.includes('neuvillette char lvl='+level+'/'+level+' cons=0 '),cfg.config)
  }else{
   assert.throws(()=>validateInput(raw),/После 90-го уровня/);assert.throws(()=>ctx.check(raw.inventory),/После 90-го уровня/);assert.match(buildSimConfig(raw).reason,/После 90-го уровня/)
  }
 }
 const target=make(6,90,9,'auto');target.targetLevel=97
 assert.doesNotThrow(()=>validateInput(target));assert.equal(buildSimConfig(target).supported,true)
})
test('achievable post-90 levels remain measurable at C0 with native round proof',{skip:!process.env.GTO_TEST_NATIVE},async()=>{
 const values=[]
 for(const level of [90,95,100]){
  const raw=make(6,level,9,'auto');raw.inventory.characters[0].constellation=0
  const {custom:r}=await runRotationReplay(raw,{executable:process.env.GTO_TEST_NATIVE});assert.equal(r.supported,true,r.reason);assert.equal(r.roundProof.qualifiedTrials,96);values.push(r.dps)
 }
 assert.ok(values[2]>values[1]&&values[1]>values[0],values)
})
