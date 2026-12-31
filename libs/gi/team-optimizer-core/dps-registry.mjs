import {sandQueenOdetteGuide} from './sourced-sandrone-queen-odette.mjs'
import {mzQueenOdSuGuide} from './sourced-mizuki-queen-odette-sucrose.mjs'
import {mzTripleGuide} from './sourced-mizuki-triple-cryo.mjs'
import {mzQueenQiCmcGuide} from './sourced-mizuki-queen-qiqi-cmc.mjs'
import {cmcEscoAlyoshaGuide} from './sourced-cmc-esco-alyosha.mjs'
import {sandEscoNicoleGuide} from './sourced-sandrone-esco-nicole.mjs'
import {sandQiqiSwirlGuide,sandQiqiSwirlIds} from './sourced-sandrone-qiqi-swirl.mjs'
import {sandNicoleIds} from './sourced-sandrone-nicole-qq.mjs'
import {sandEscoId,sandEscoGuide} from './sourced-sandrone-prydwen.mjs'
import {vesnaN3cGuide} from './sourced-vesna-n3c.mjs'
import {sandQueenId,sandQueenGuide} from './sourced-sandrone-queen-swirl.mjs'
import {sandVodyId,sandVodyGuide} from './sourced-sandrone-vodyanitsa.mjs'
import {honorFischlSource,honorSucroseSource} from './sourced-anastasya-f2p.mjs'
import {honorNoDanicaSource} from './sourced-anastasya-yae-alyosha.mjs'
import {stellarConductGuide,sandOffMitya,sandLongId,sandOffTail} from './sourced-stellar-cross-7-3.mjs'
import {mityaValProof,mityaDanProof} from './sourced-mitya-love.mjs'
import {mityaDanicaAkelarreSource} from './sourced-mitya-danica-akelarre.mjs'
import {clorindeStellarNicoleSource} from './sourced-clorinde-stellar-nicole.mjs'
import {mityaQiqiValeriySource} from './sourced-mitya-yae-qiqi-valeriy.mjs'
import {danicaPrydwenAlyoshaSource} from './sourced-danica-prydwen-alyosha.mjs'
import {cmcDanicaAlyoshaSource} from './sourced-cmc-danica-alyosha.mjs'
import {honorSource,honorAlyoshaSource} from './sourced-anastasya-honor.mjs'
import {anaMityaDanicaSource} from './sourced-anastasya-mitya-danica.mjs'
import {vesnaVodyFaruzanSource} from './sourced-vesna-vodyanitsa-faruzan.mjs'
import {danicaGameWith,danicaCleanerSource} from './sourced-danica-7-3.mjs'
import {xiaoMainsSource} from './sourced-xiao-hexe.mjs'
import {mityaSucrosePrydwen,mityaSucroseMobalytics} from './sourced-mitya-sucrose.mjs'
import {sandroneDanicaSource} from './sourced-sandrone-danica.mjs'
import {furinaPlungeGuide} from './sourced-furina-c6.mjs'
import {rotationBehaviorKey} from './rotation-behavior.mjs'
// Offline catalog: independently normalized and native-checked rotation snippets.
// No network activity and no imported weapons, talents, targets or stats at runtime.
import { sourceRows } from './dps-registry-data.mjs'
import { ENGINE_CARRIES } from './engine-catalog.mjs'
import {expandedPersonalCarries} from './expanded-personal-packs.mjs'
// Specific source pages verified during the December 26 QA. Never fetch at runtime.
const additionalVerifiedSources=new Set([
  "https://www.prydwen.gg/genshin-impact/characters/vodyanitsa",
  "https://mobalytics.gg/genshin-impact/teams/cmc-sc",
  sandQueenOdetteGuide,
  "https://mobalytics.gg/genshin-impact/characters/beidou-build-guide",
  mzQueenOdSuGuide,
  mzTripleGuide,
  "https://mobalytics.gg/genshin-impact/guides/stellar-swirl",
  sandEscoGuide,
  "https://gamewith.net/genshin-impact/article/show/76359",
  "https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide",
  honorFischlSource,honorSucroseSource,
  honorNoDanicaSource,
  "https://mobalytics.gg/genshin-impact/teams/mizuki-ssw",
  stellarConductGuide,sandVodyGuide,sandQueenGuide,sandQiqiSwirlGuide,sandEscoNicoleGuide,cmcEscoAlyoshaGuide,mzQueenQiCmcGuide,vesnaN3cGuide,
  mityaValProof,mityaDanProof,mityaDanicaAkelarreSource,mityaQiqiValeriySource,clorindeStellarNicoleSource,danicaPrydwenAlyoshaSource,cmcDanicaAlyoshaSource,
  'https://gamewith.net/genshin-impact/article/show/78430',
  xiaoMainsSource,danicaGameWith,danicaCleanerSource,honorSource,honorAlyoshaSource,anaMityaDanicaSource,vesnaVodyFaruzanSource,
  mityaSucrosePrydwen,mityaSucroseMobalytics,
  sandroneDanicaSource,
  "https://gscouter.net/teams/jean-furina-yelan-fischl",
  "https://gscouter.net/teams/bennett-furina-jean-yelan",
  "https://gscouter.net/teams/jean-furina-yelan-candace",
  "https://www.prydwen.gg/genshin-impact/characters/raiden-shogun",
  'https://gscouter.net/teams/wriothesley-furina-escoffier-citlali',
  'https://sites.google.com/view/childeguide/teams/freeze-furina/citlali',
  'https://sites.google.com/view/childeguide/teams/freeze-vodyanitsa/rosaria',
  'https://gamewith.net/genshin-impact/article/show/72186',
  'https://gamewith.net/genshin-impact/article/show/72975',
  'https://gamewith.net/genshin-impact/article/show/73615',
  'https://gamewith.net/genshin-impact/article/show/78076',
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
// One formatter for both valid and explicitly conditional authored profiles.
// Do not mutate the user's actual inventory, or promote a conditional row
// to the normal source set because its required constellation is hypothetical.
const builtinProfile=(r,owned)=>({
   id:'source-'+r.id, label:r.title??('Ротация KQM Sim DB · '+r.author), members:[...r.members],
   active:r.active, body:r.body, kind:'curated', source:r.link, sourceAuthor:r.author,carryRole:r.role,
   distance:r.distance??2.4, ...(Number.isInteger(r.settleFrames)&&r.settleFrames>=0&&r.settleFrames<=180?{settleFrames:r.settleFrames}:{}),
   ...([sandOffMitya,sandLongId,sandEscoId,...sandNicoleIds].includes(r.sourceOriginId??r.id)?{settleFrames:sandOffTail(owned?.get('Sandrone')??0)}:{}),
   ...(r.requiredBursts?{requiredBursts:r.requiredBursts}:{}),
   ...((r.sourceOriginId??r.id)===sandEscoId?{swapDelayFrames:30}:{}),
   ...([sandVodyId,sandQueenId,...sandQiqiSwirlIds].includes(r.sourceOriginId??r.id) && (owned?.get('Sucrose')??0)===0?{requiredBursts:{...r.requiredBursts,Sucrose:1}}:{}),
   ...(Number.isInteger(r.maxRounds)&&r.maxRounds>=2&&r.maxRounds<=12?{maxRounds:r.maxRounds}:{}),
   ...(r.id==='cycle2-sige-furina-xl-bennett'&&r.terminalBurstConstellation===true?{terminalConstellation:owned?.get('Sigewinne')??0}:{}),
   ...(['bT8Wd6rGg7mN','zh6pJTNH7Jmb'].includes(r.id)?{terminalConstellation:owned?.get('Tighnari')??0}:{}),
   ...(r.gearCoverage==='all-drafts'?{gearCoverage:r.gearCoverage}:{}),
   ...(r.sourcedReadyFallback===true?{sourcedReadyFallback:true}:{}),
   steps:r.moves.map(x=>({character:x[0],actions:x[1]})),
   instructions:'Последовательность адаптирована из указанного источника; расчёт использует экипировку и параметры твоего отряда.',
   description:r.description??'Локально проверенный по двум кругам сценарий из открытого источника. Не замер в игре, эффекты контролируются симуляцией.',
 })
export function builtinRotations(inventory,members,_loadout){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members.some(k=>!own(k)))return []
 const owned=ownedConstellations(inventory?.characters)
 const [carry]=members, rows=byCarry.get(carry)?.get(rosterName(members))??[]
 return rows.filter(row=>eligibleProfile(row,owned)).map(r=>builtinProfile(r,owned))
}

// A custom edit must not silently turn an explicitly selected, gated source
// into an ordinary unqualified result. A free-standing user script (no source
// ID) remains supported; eligible source bases and unrelated IDs are unchanged.
export function customBaseUnmetConstellations(inventory,members,baseId){
 if(typeof baseId!=='string'||!baseId.startsWith('source-')||!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const owned=ownedConstellations(inventory?.characters)
 if(!owned||!members.every(k=>owned.has(k)))return []
 const rows=byCarry.get(members[0])?.get(rosterName(members))??[]
 // The two ready-Q variants inherit the exact authored row's gate.
 const matches=rows.filter(r=>['source-'+r.id,'source-'+r.id+'-support-q-ready','source-'+r.id+'-oz-q-ready'].includes(baseId))
 if(!matches.length||matches.some(r=>eligibleProfile(r,owned)))return []
 const unmet=Object.entries(matches[0].requiresConstellations??{}).filter(([k,min])=>(owned.get(k)??0)<min)
 return unmet.map(([character,required])=>({character,current:owned.get(character)??0,required}))
}

// A conditional source may miss ally constellation requirements ONLY. The
// selected character must satisfy its own requirements; missing characters
// and malformed/non-roster requirements are not hypothetical teams.
function unmetAllyRequirements(row,owned){
 if(!owned||!row.members.every(c=>owned.has(c)))return []
 const required=Object.entries(row.requiresConstellations??{})
 if(required.some(([c,min])=>!row.members.includes(c)||!Number.isInteger(min)||min<1||min>6))return []
 const unmet=required.filter(([c,min])=>(owned.get(c)??0)<min)
 if(unmet.some(([c])=>c===row.members[0]))return []
 return unmet.map(([character,required])=>({character,current:owned.get(character)??0,required}))
}
const conditionalMetadata=(row,unmet)=>({
 conditional:true,intendedSourceValid:false,
 requiredConstellations:{...row.requiresConstellations},
 unmetConstellations:unmet,
})
export function conditionalSourcedRosters(carry,characters){
 const owned=ownedConstellations(characters)
 if(!owned)return []
 return [...(byCarry.get(carry)?.values()??[])].flatMap(rows=>{
  const matches=rows.map(row=>({row,unmet:unmetAllyRequirements(row,owned)})).filter(x=>x.unmet.length)
  if(!matches.length)return []
  const first=matches[0].row
  return [{members:[...first.members],source:first.link,sourceProfiles:matches.length,
   role:matches.some(x=>x.row.role==='main')?'main':'driver',
   conditional:true,intendedSourceValid:false,
   unmetProfiles:matches.map(({row,unmet})=>({id:'source-'+row.id,source:row.link,
    ...conditionalMetadata(row,unmet)})),
  }]
 })
}
export function conditionalBuiltinRotations(inventory,members,_loadout){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members.some(k=>!own(k)))return []
 const owned=ownedConstellations(inventory?.characters)
 if(!owned)return []
 const [carry]=members,rows=byCarry.get(carry)?.get(rosterName(members))??[]
 return rows.flatMap(row=>{
  const unmet=unmetAllyRequirements(row,owned)
  return unmet.length?[{...builtinProfile(row,owned),...conditionalMetadata(row,unmet)}]:[]
 })
}
