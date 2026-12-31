import test from 'node:test'
import assert from 'node:assert/strict'
import {gearRoleProfile,weaponCatalogType} from '../../libs/gi/team-optimizer-core/gear-profile-registry.mjs'
import {searchGear} from '../../libs/gi/team-optimizer-core/gear-search.mjs'
import {checkAssignment} from '../../libs/gi/team-optimizer-core/equipped-baseline.mjs'

const guardTeam=['Anastasya','Danica','YaeMiko','Odette']
const cleanerTeam=['Danica','Odette','YaeMiko','Diona']
const legacyTeam=['Sandrone','Danica','Alyosha','Odette']
test('Danica released 7.3 gear priorities distinguish Cleaner and Royal Guard',()=>{
 const c=gearRoleProfile('Danica',{team:cleanerTeam}),g=gearRoleProfile('Danica',{team:guardTeam})
 assert.equal(c.family,'danica-cleaner');assert.equal(g.family,'danica-guard')
 assert.ok(!c.fallback&&!g.fallback)
 assert.ok(g.weights.enerRech_>c.weights.enerRech_)
 assert.ok(!('hp_' in g.weights)&&!('def_' in c.weights))
 assert.equal(g.mainStats.sands[0],'enerRech_')
 assert.equal(g.mainStats.goblet[0],'atk_')
 assert.equal(g.mainStats.circlet[0],'atk_')
 assert.ok(g.sets.includes('TenacityOfTheMillelith')&&g.sets.includes('HeartOfTheFurnace'))
 assert.ok(c.sets.includes('DisenchantmentInDeepShadow')&&c.sets.includes('HeartOfTheFurnace'))
 for(const r of [c,g]){
  assert.ok(r.weapons.includes('TorrentsOfSpring')&&r.weapons.includes('FavoniusGreatsword')&&r.weapons.includes('UltimateOverlordsMegaMagicSword'))
  assert.ok(r.weapons.every(k=>weaponCatalogType(k)==='claymore'))
  assert.equal(r.source,'https://mobalytics.gg/genshin-impact/characters/danica-build-guide')
 }
 assert.ok(c.weapons.includes('ForgedByTheGoldenMelody'))
})

function fixture(team){
 const weapons={Anastasya:'FavoniusWarbow',Danica:'FavoniusGreatsword',YaeMiko:'FavoniusCodex',Odette:'FavoniusSword',Diona:'FavoniusWarbow',Sandrone:'SerpentSpine',Alyosha:'FavoniusLance'}
 const slots=(key)=>[['flower','hp'],['plume','atk'],['sands',key==='Sandrone'?'atk_':'enerRech_'],['goblet',key==='Diona'?'hp_':'atk_'],['circlet',key==='Danica'||key==='Alyosha'?'atk_':key==='Diona'?'hp_':'critDMG_']]
 return {characters:team.map(key=>({key,level:90,ascension:6,constellation:0,talent:{auto:1,skill:10,burst:10}})),
  weapons:[...team.map((key,i)=>({id:'w'+i,key:weapons[key],level:90,ascension:6,refinement:1,location:''})),{id:'sig',key:'TorrentsOfSpring',level:90,ascension:6,refinement:1,location:''}],
  artifacts:team.flatMap((key,i)=>slots(key).map(([slotKey,mainStatKey],j)=>({id:'a'+i+'-'+j,setKey:key==='Danica'?'TenacityOfTheMillelith':key==='Sandrone'?'DisenchantmentInDeepShadow':'GladiatorsFinale',rarity:5,level:20,slotKey,mainStatKey,location:'',substats:[{key:'critRate_',value:10+i}]})))}
}
for(const team of [cleanerTeam,guardTeam,legacyTeam])test('Danica role and canonical signature remain legal in '+team.join('/'),()=>{
 const inv=fixture(team), fixedArtifacts=Object.fromEntries(team.map((k,i)=>[k,Object.fromEntries(['flower','plume','sands','goblet','circlet'].map((slot,j)=>[slot,'a'+i+'-'+j]))])),result=searchGear(inv,team,{fixedWeapons:{Danica:'sig'},fixedArtifacts,maxBuilds:2})
 assert.ok(result.builds.length,result.diagnostics?.join(';'))
 for(const b of result.builds){
  assert.equal(b.assignments.Danica.weaponId,'sig')
  assert.equal(b.assignments.Danica.roleProfile.family,team[0]==='Danica'?'danica-cleaner':'danica-guard')
  assert.equal(checkAssignment(b.assignments,team).length,0)
 }
})

test('old Guard controls remain available beside source-profile proposals',()=>{
 const old=gearRoleProfile('Danica',{team:guardTeam,legacyDanicaGuard:true})
 assert.equal(old.family,'flex');assert.ok(old.fallback)
 assert.equal(old.source,null);assert.deepEqual(old.weapons,[])
 for(const team of [guardTeam,legacyTeam]){
  const inv=fixture(team), fixedArtifacts=Object.fromEntries(team.map((k,i)=>[k,Object.fromEntries(['flower','plume','sands','goblet','circlet'].map((slot,j)=>[slot,'a'+i+'-'+j]))]))
  const fixed=inv.weapons.find(w=>w.key==='FavoniusGreatsword').id
  const control=searchGear(inv,team,{fixedWeapons:{Danica:fixed},fixedArtifacts,maxBuilds:2,_danicaLegacyGuard:true})
  const proposal=searchGear(inv,team,{fixedWeapons:{Danica:fixed},fixedArtifacts,maxBuilds:2,_danicaLegacyGuard:false})
  assert.ok(control.builds.length&&proposal.builds.length)
  assert.ok(control.builds.every(x=>x.assignments.Danica.weaponId===fixed&&!checkAssignment(x.assignments,team).length))
  assert.ok(proposal.builds.every(x=>x.assignments.Danica.roleProfile.family==='danica-guard'&&!checkAssignment(x.assignments,team).length))
  if(team===guardTeam)assert.ok(control.builds.every(x=>x.assignments.Danica.roleProfile.family==='flex'))
 }
})
