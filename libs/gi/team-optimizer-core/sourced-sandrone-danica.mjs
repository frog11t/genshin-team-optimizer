// Community source posted Dec 25 2026. Adapt only the author's exact order:
// https://www.reddit.com/r/SandroneMains/comments/1yt1z1r/team_rotation_help/
// Independent same-roster route: https://www.reddit.com/r/SandroneMains/comments/1ymdpbf/my_team_is_currently_sandrone_danica_odette/
// KQM mechanics: https://library.keqingmains.com/characters/electro/danica
// C0 Sandrone 3[C E]: https://keqingmains.com/q/sandrone-quickguide/#Combos
// Exact order on ordinary 181f beam model, no assumed frame-perfect cancels.
// Entry nuke is the native Will to Protect swap-in, not a second Skill cast.
// Both sources use C6 Alyosha; native C1-6 checks prove C6 is not a hard gate.
// C0 may need more ER. Actual constellation/gear and strict Q proofs decide.
// Danica timing, particles and Guard duration remain experimental native estimates.
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
const members=['Sandrone','Odette','Alyosha','Danica']
export const sandroneDanicaSource='https://www.reddit.com/r/SandroneMains/comments/1yt1z1r/team_rotation_help/'
export const sandroneDanicaId='source-community-sandrone-odette-alyosha-danica'
export const sandroneDanicaRows=[{
 id:sandroneDanicaId.slice(7),carry:'Sandrone',role:'main',members,active:'danica',link:sandroneDanicaSource,
 author:'wqfr · r/SandroneMains · 25.12.2026',
 title:'Сандроне / Одетта / Алёша / Даника — вход Даники перед Q',
 body:'if i==0 { danica skill; } odette skill:2; alyosha skill,burst; danica burst; sandrone skill,charge[frames=181],skill,burst,charge[frames=181],skill,charge[frames=181],skill;',
 requiredBursts:{Danica:1,Alyosha:1,Sandrone:1},gearCoverage:'all-drafts',distance:2.1,
 moves:[['Danica','E только в первом круге'],['Odette','EE'],['Alyosha','EQ'],['Danica','Вход с полной волей, Q'],['Sandrone','E CE Q 2[CE]']],
 description:'Ротация сообщества от 25.12.2026. В оригинале Алёша C6; расчёт использует текущие созвездия. Проверен вход Даники и обязательные Q на каждом круге; модель Даники экспериментальная, реальные задержки и энергия могут отличаться.'
}]
export function proposeSandroneDanicaGear(inventory,roster,searchGear,{options={}}={}){
 if(roster?.length!==4||roster[0]!=='Sandrone'||new Set(roster).size!==4||!members.every(k=>roster.includes(k))||typeof searchGear!=='function')return []
 const targets={Danica:'FavoniusGreatsword',Alyosha:'FavoniusLance',Odette:'FavoniusSword'}
 const fixed={...options.fixedWeapons},owned=indexOwnedPhysicalItems(inventory.weapons,'weapon')
 const legal=(w,k)=>!weaponDataIssue(w)&&(!w.location||samePhysicalOwner(w.location,k)||!(options.allowBorrow===false||options.respectLocks&&w.lock||hasPhysicalOwner(options.protectedCharacters,w.location)))
 for(const [k,key] of Object.entries(targets)){
  if(fixed[k]!=null){const w=owned.get(String(fixed[k]));if(w?.key!==key||!legal(w,k))return [];continue}
  const candidate=[...owned].filter(([,w])=>w.key===key&&legal(w,k)).sort(([ia,a],[ib,b])=>b.refinement-a.refinement||b.level-a.level||b.ascension-a.ascension||ia.localeCompare(ib))[0]
  if(!candidate)return []
  fixed[k]=candidate[0]
 }
 const out=[],seen=new Set()
 for(const er of [5,10]){
  const custom={Danica:{enerRech_:er,critRate_:2},Alyosha:{enerRech_:er,critRate_:2},Sandrone:{enerRech_:1.5},Odette:{enerRech_:.1,critRate_:2}}
  const profiles=Object.fromEntries(roster.map(k=>[k,{...options.profiles?.[k],weights:{...options.profiles?.[k]?.weights,...custom[k]},softMains:true}]))
  const drafts=searchGear(inventory,roster,{...options,seedLayouts:false,maxBuilds:2,teamBuilds:2,beamWidth:40,fixedWeapons:fixed,profiles}).builds??[]
  for(const draft of drafts){if(!draft?.assignments||checkAssignment(draft.assignments,roster).length||Object.entries(fixed).some(([k,id])=>String(draft.assignments[k]?.weaponId)!==String(id)))continue
   const key=gearKey(draft.assignments,roster);if(!seen.has(key)){seen.add(key);out.push({...draft,gearSource:'sandrone-danica-fav-er'})}}
  // A bounded high-ER challenger. Never evict normal search or force a result.
  if((inventory.characters.find(x=>x.key==='Alyosha')?.constellation??0)>=1)break
 }
 return out
}
