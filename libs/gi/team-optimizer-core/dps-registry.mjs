import {furinaPlungeGuide} from './sourced-furina-c6.mjs'
import {rotationBehaviorKey} from './rotation-behavior.mjs'
// Offline catalog: independently normalized and native-checked rotation snippets.
// No network activity and no imported weapons, talents, targets or stats at runtime.
import { sourceRows } from './dps-registry-data.mjs'
import { ENGINE_CARRIES } from './engine-catalog.mjs'
import {expandedPersonalCarries} from './expanded-personal-packs.mjs'
// Specific source pages verified during the December 26 QA. Never fetch at runtime.
const additionalVerifiedSources=new Set([
  'https://gscouter.net/teams/wriothesley-furina-escoffier-citlali',
  'https://sites.google.com/view/childeguide/teams/freeze-furina/citlali',
  'https://sites.google.com/view/childeguide/teams/freeze-vodyanitsa/rosaria',
  'https://gamewith.net/genshin-impact/article/show/72186',
  'https://gamewith.net/genshin-impact/article/show/72975',
  'https://gamewith.net/genshin-impact/article/show/73615',
  'https://mobalytics.gg/genshin-impact/characters/varka-build-guide',
  'https://mobalytics.gg/genshin-impact/characters/lohen-build-guide',
])
const own=(k)=>typeof k==='string'&&/^[A-Za-z][A-Za-z0-9]{1,75}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k)
const focused=['Nefer','Mavuika','Skirk','Sandrone','Columbina',...expandedPersonalCarries]
const baseSources=Object.freeze({
  Nefer:'https://keqingmains.com/q/nefer-quickguide/#Teams',
  Mavuika:'https://keqingmains.com/q/mavuika-quickguide/#Teams',
  Skirk:'https://keqingmains.com/q/skirk-quickguide/#Teams',
  Sandrone:'https://keqingmains.com/q/sandrone-quickguide/#Teams',
  'Columbina':'https://keqingmains.com/q/columbina-quickguide/#Lunar-Bloom',
  TravelerAnemo:'https://keqingmains.com/anemo-traveler/',
  TravelerCryo:'https://keqingmains.com/q/odette-quickguide/#Stellar-Conduct',
  TravelerDendro:'https://keqingmains.com/q/dendro-traveler-quickguide/',
  TravelerElectro:'https://keqingmains.com/electro-traveler/#On-Field_DPS',
  TravelerGeo:'https://keqingmains.com/geo-traveler/',
  TravelerHydro:'https://keqingmains.com/q/hydro-traveler-quickguide/',
  TravelerPyro:'https://keqingmains.com/q/pyro-traveler-quickguide/#On-Field_DPS',
})
const byCarry=new Map(), nativeKeys=new Set(ENGINE_CARRIES);
const rosterName=members=>[...members].sort().join('|')
const ownedConstellations=characters=>Array.isArray(characters)?new Map(characters.map(c=>
 [typeof c==='string'?c:c?.key,Number.isInteger(c?.constellation)?c.constellation:0])):null
const eligibleProfile=(row,owned)=>!owned||(
 row.members.every(c=>owned.has(c))&&
 Object.entries(row.requiresConstellations??{}).every(([key,min])=>(owned.get(key)??0)>=min)
)
for(const r of sourceRows){
 if(!own(r.carry)||!Array.isArray(r.members)||r.members.length!==4||new Set(r.members).size!==4||r.members[0]!==r.carry)continue;
 if(!Array.isArray(r.moves)||typeof r.body!=='string'||!r.body||!(r.link===furinaPlungeGuide||additionalVerifiedSources.has(r.link)||r.link==="https://www.prydwen.gg/genshin-impact/characters/yumemizuki-mizuki"||r.link==="https://mobalytics.gg/genshin-impact/characters/valeriy-build-guide"||/^https:\/\/(?:db\.kqm\.gg|keqingmains\.com)\//.test(r.link)))continue;
 let rosters=byCarry.get(r.carry);if(!rosters)byCarry.set(r.carry,rosters=new Map())
 const key=rosterName(r.members)
 let list=rosters.get(key);if(!list)rosters.set(key,list=[])
 const keyOf=p=>rotationBehaviorKey({...p,distance:p.distance??2.4})
 if(!list.some(x=>keyOf(x)===keyOf(r)))list.push(r)
}
export const automaticCarries=Object.freeze([...focused,...[...byCarry.keys()].filter(x=>!focused.includes(x)).sort()])
// Opt in only when the source registry is that carry's ONLY automatic route.
// An unannotated source removes this restriction. An annotated row with an
// empty constellation map still requires ownership of its exact roster;
// legacy/ungated families publish no new descriptor at all.
export function conditionalSourceOptions(carry,rows,otherProvider=false){
 if(otherProvider||!rows.length)return null
 const known=rows.every(r=>{
  const min=r.requiresConstellations
  return r.chooserSourceOnly===true&&r.carry===carry&&Array.isArray(r.members)&&r.members[0]===carry&&
   r.members.length===4&&new Set(r.members).size===4&&min&&typeof min==='object'&&
   !Array.isArray(min)&&
   Object.entries(min).every(([k,v])=>r.members.includes(k)&&Number.isInteger(v)&&v>=1&&v<=6)
 })
 return known?rows.map(r=>({members:[...r.members],requiresConstellations:{...r.requiresConstellations}})):null
}
export const conditionalCarryOptions=Object.freeze(Object.fromEntries([...byCarry].flatMap(([carry,rosters])=>{
 const choices=conditionalSourceOptions(carry,[...rosters.values()].flat(),focused.includes(carry))
 return choices?[[carry,choices]]:[]
})))
export function getCarryCapability(key, inventory){
 const m=byCarry.get(key), rows=m?[...m.values()]:[];
 const owned=ownedConstellations(inventory?.characters);
 const srcCount=rows.reduce((a,b)=>a+b.length,0), eligible=owned?rows.filter(v=>v.some(row=>eligibleProfile(row,owned))).length:null
 const automatic=automaticCarries.includes(key)&&(!owned||!Object.hasOwn(conditionalCarryOptions,key)||eligible>0),manual=nativeKeys.has(key);
 return {key,tier:automatic?'automatic':manual?'manual':'unmodeled',automatic,manual,
   role:focused.includes(key)?'main':rows.some(x=>x.some(r=>r.role==='main'))?'main':'driver',
   sourcedRosters:rows.length,availableSourcedRosters:eligible,sourceProfiles:srcCount,
   source:rows[0]?.[0]?.link??baseSources[key]??null,
 }
}
export function sourcedRosters(carry,characters) {
 const owned=ownedConstellations(characters)
 return [...(byCarry.get(carry)?.values()??[])]
  .map(rows=>rows.filter(row=>eligibleProfile(row,owned))).filter(rows=>rows.length)
  .map(rows=>({members:[...rows[0].members],source:rows[0].link,sourceProfiles:rows.length,role:rows.some(r=>r.role==='main')?'main':'driver'}))
}
export function builtinRotations(inventory,members,_loadout){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members.some(k=>!own(k)))return []
 const owned=ownedConstellations(inventory?.characters)
 const [carry]=members, rows=byCarry.get(carry)?.get(rosterName(members))??[]
 return rows.filter(row=>eligibleProfile(row,owned)).map(r=>({
   id:'source-'+r.id, label:r.title??('Ротация KQM Sim DB · '+r.author), members:[...r.members],
   active:r.active, body:r.body, kind:'curated', source:r.link, sourceAuthor:r.author,carryRole:r.role,
   distance:r.distance??2.4, ...(Number.isInteger(r.settleFrames)&&r.settleFrames>=0&&r.settleFrames<=180?{settleFrames:r.settleFrames}:{}),
   ...(r.requiredBursts?{requiredBursts:r.requiredBursts}:{}),
   ...(r.gearCoverage==='all-drafts'?{gearCoverage:r.gearCoverage}:{}),
   steps:r.moves.map(x=>({character:x[0],actions:x[1]})),
   instructions:'Последовательность адаптирована из указанного источника; расчёт использует экипировку и параметры твоего отряда.',
   description:r.description??'Локально проверенный по двум кругам сценарий из открытого источника. Не замер в игре, эффекты контролируются симуляцией.',
 }))
}
