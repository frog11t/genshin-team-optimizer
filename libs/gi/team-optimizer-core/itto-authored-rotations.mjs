import {weaponMeta} from './gear-catalog-data.mjs'
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
import {artifactDataIssue} from './gear-inventory-validation.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {proposeSameSetSupportErSands} from './support-set-neighbors.mjs'

// Exact KQM triple-Geo rosters. Equipment and usable buffs come from owned
// account data; only the documented action order and native conditions live here.
const guide='https://keqingmains.com/itto/'
const itto='aratakiitto'
const action=(actor,combo)=>actor+' '+combo+'; '
const ready=(actor,kind,combo=kind)=>'if .'+actor+'.'+kind+'.ready { '+action(actor,combo)+'} '
const e=(actor,combo)=>ready(actor,'skill',combo)
const q=actor=>ready(actor,'burst')
const gorou=e('gorou')+q('gorou')
const albedo=e('albedo')

// KQM's practical 1PS N1 Finisher, with N1Q's cast-timed stack implemented
// by the engine. It does not preset stacks or simulate being hit by enemies.
// The second throw and final hits are conditional on Ushi actually being ready.
const window='if !.'+itto+'.burst.ready { wait(65); } '+
 'if .'+itto+'.burst.ready { '+action(itto,'attack,burst[prestack=1],attack,skill,attack:2,charge:5,dash,attack:3,charge:4,attack')+
 e(itto,'skill,charge:2')+'} delay(110); '
const cases=[
 ['zhongli','Zhongli',guide+'#Itto_Gorou_Albedo_Zhongli',e('zhongli','skill[hold=1]'),'Удержание E'],
 ['diona','Diona',guide+'#Itto_Gorou_Albedo_Diona',e('diona')+q('diona'),'Короткая E → Q по готовности'],
]
const keyOf=x=>typeof x==='string'?x:x?.key
function owns(characters,members){
 return !Array.isArray(characters)||members.every(k=>characters.some(c=>keyOf(c)===k))
}
const rosterWith=support=>['AratakiItto','Gorou','Albedo',support]
export function ittoAuthoredRosters(carry,characters){
 if(carry!=='AratakiItto')return []
 return [...cases.flatMap(([,support,source])=>{
  const members=rosterWith(support)
  return owns(characters,members)?[{members,role:'main',source,sourceProfiles:support==='Diona'?3:1}]:[]
 }),...budgetRosters(characters),...(owns(characters,geoTravelerTeam)?[{members:[...geoTravelerTeam],role:'main',source:trioGuide,sourceProfiles:1}]:[])]
}
export function ittoAuthoredRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members[0]!=='AratakiItto')return []
 return [...cases.flatMap(([actor,support,source,prep,label])=>{
  const key=rosterWith(support)
  if(!key.every(k=>members.includes(k))||!owns(inventory?.characters,key))return []
  const standard={id:'generated-itto-gorou-albedo-'+actor,kind:'generated',carryRole:'main',members:key,active:actor,
   label:'Итто: Горо, Альбедо и '+(actor==='diona'?'Диона, короткая E':'Чжун Ли'),distance:2.4,source,sourceAuthor:'KQM — адаптация',
   body:prep+gorou+albedo+window,requiredBursts:{AratakiItto:1},
   description:'Отряд из гайда KQM: щит, бафф Горо, цветок Альбедо и основное окно Итто в Q.',
   steps:[{character:support,actions:label},{character:'Gorou',actions:'E → Q по готовности'},
    {character:'Albedo',actions:'E'},{character:'AratakiItto',actions:'N1Q → N1 E N2 N3 → серии Кэсагири и повторное E по готовности'}],
  }
  if(support!=='Diona')return [standard]
  // Both support orders are in this exact KQM team example. Diona's quick
  // guide recommends hold E for the longer shield and extra particles.
  const held=e('diona','skill[hold=1]')+q('diona')
  const dionaStep={character:'Diona',actions:'Удержание E → Q по готовности'}
  return [standard,{...standard,id:standard.id+'-hold',
   label:'Итто: сначала длинный щит Дионы',body:held+gorou+albedo+window,
   steps:[dionaStep,...standard.steps.slice(1)],
  },{...standard,id:standard.id+'-gorou-first',active:'gorou',
   label:'Итто: Горо и Альбедо перед щитом Дионы',body:gorou+albedo+held+window,
   steps:[standard.steps[1],standard.steps[2],dionaStep,standard.steps[3]],
  }]
 }),...budgetRotations(inventory,members),...geoTravelerRotation(inventory,members)]
}

// One bounded physical ER challenger for the documented exact Diona team.
// Both the weapons and other 19 owned artifacts stay as they were.
export function proposeIttoErSands(inventory,members,searchGear,{options={},anchor}={}){
 if(members?.[0]!=='AratakiItto'||members.length!==4||new Set(members).size!==4||
    !rosterWith('Diona').every(k=>members.includes(k))||!anchor||checkAssignment(anchor,members).length)return []
 const prior=anchor.AratakiItto.artifacts?.sands
 if(!prior||prior.mainStatKey==='enerRech_'||options.fixedArtifacts?.AratakiItto?.sands!=null)return []
 const occupied=new Set(members.flatMap(k=>anchor[k].artifactIds).map(String))
 const boost=[...indexOwnedPhysicalItems(inventory.artifacts,'artifact')]
  .filter(([id,a])=>a.slotKey==='sands'&&a.mainStatKey==='enerRech_'&&!artifactDataIssue(a)&&!occupied.has(id)&&
    (!a.location||a.location==='AratakiItto'||!(options.allowBorrow===false||options.respectLocks&&a.lock||
     options.protectedCharacters?.includes(a.location))))
  .sort(([ia,a],[ib,b])=>Number(b.setKey===prior.setKey)-Number(a.setKey===prior.setKey)||
    b.rarity-a.rarity||b.level-a.level||
    Number(b.location==='AratakiItto')-Number(a.location==='AratakiItto')||ia.localeCompare(ib))[0]
 if(!boost)return []
 const fixedArtifacts=Object.fromEntries(members.map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,
  k==='AratakiItto'&&slot==='sands'?boost[0]:anchor[k].artifactIds[i]
 ]))]))
 const fixedWeapons=Object.fromEntries(members.map(k=>[k,anchor[k].weaponId]))
 const replacement=searchGear(inventory,members,{...options,seedLayouts:false,maxBuilds:1,
  fixedArtifacts,fixedWeapons}).builds.find(x=>!checkAssignment(x.assignments,members).length&&
   x.assignments.AratakiItto.artifactIds[2]===boost[0]&&gearKey(x.assignments,members)!==gearKey(anchor,members))
 return replacement?[{...replacement,gearSource:'itto-er-sands'}]:[]
}

const trioGuide='https://keqingmains.com/q/itto-quickguide/#Triple_and_Mono_Geo'
// KQM's accessible triple Geo setup, with Fischl's explicit sample and the
// Pyro/Electro/Hydro/Cryo flex instantiated here with Bennett as the healer.
const kachina='if !.kachina.nightsoul.state { '+e('kachina')+'} '
const earlyGorou=q('gorou')+e('gorou')
const alternative=[
 {id:'fischl',support:'Fischl',active:'fischl',label:'Фишль',
  prep:'if .fischl.skill.ready { fischl skill; } else { '+q('fischl')+'} ',supportSteps:'Поставить Оза через E или Q'},
 {id:'bennett',support:'Bennett',active:'bennett',label:'Беннет',
  prep:e('bennett')+q('bennett'),supportSteps:'E → Q по готовности'},
]
const budgetRoster=support=>['AratakiItto','Gorou','Kachina',support]
function budgetRosters(characters){
 return alternative.flatMap(({support})=>{
  const members=budgetRoster(support)
  return owns(characters,members)?[{members,role:'main',source:trioGuide,sourceProfiles:1}]:[]
 })
}
function budgetRotations(inventory,members){
 return alternative.flatMap(({id,support,active,label,prep,supportSteps})=>{
  const roster=budgetRoster(support)
  if(!roster.every(k=>members.includes(k))||!owns(inventory?.characters,roster))return []
  return [{id:'generated-itto-gorou-kachina-'+id,kind:'generated',carryRole:'main',members:roster,active,
   label:'Итто: Горо, Качина и '+label,distance:2.4,source:trioGuide,sourceAuthor:'KQM — адаптация',
   body:prep+kachina+earlyGorou+window,requiredBursts:{AratakiItto:1},
   description:'Доступное тройное Гео: Качина ставит бур без повторной посадки, Горо баффает, Итто проводит основное окно в Q.',
   steps:[{character:support,actions:supportSteps},{character:'Kachina',actions:'Нажать E, если предыдущий бур закончился'},
    {character:'Gorou',actions:'Q по готовности → E'},
    {character:'AratakiItto',actions:'N1Q → N1 E N2 N3 → серии Кэсагири и повторное E по готовности'}],
  }]
 })
}

// KQM Itto Quickguide, Triple and Mono Geo: Zhongli hED → Geo Traveler
// (E from rotation 2) Q → Gorou Q E → Itto N1 Q combo. The chosen target
// and actual energy still decide whether all three bursts complete.
const geoTravelerTeam=['AratakiItto','Gorou','TravelerGeo','Zhongli']
function geoTravelerRotation(inventory,members){
 if(!geoTravelerTeam.every(k=>members.includes(k))||!owns(inventory?.characters,geoTravelerTeam))return []
 return [{id:'generated-itto-gorou-travelergeo-zhongli',kind:'generated',carryRole:'main',members:[...geoTravelerTeam],
  active:'zhongli',distance:2.4,source:trioGuide,sourceAuthor:'KQM: рекомендованный состав и порядок действий',
  label:'Итто: Гео Путешественник, Горо и Чжун Ли',
  body:e('zhongli','skill[hold=1],dash')+'if i>0 { '+e('travelergeo')+'} '+q('travelergeo')+'if !.gorou.burst.ready { '+e('gorou')+'wait(90); } '+earlyGorou+window,
  requiredBursts:{TravelerGeo:1,Gorou:1,AratakiItto:1},
  description:'Состав и основной порядок взяты из примера KQM. Ранний E Горо и ожидание частиц, если его Q не готова, добавлены для симуляции.',
  steps:[{character:'Zhongli',actions:'Удержать E → рывок'},{character:'TravelerGeo',actions:'Q; со второго круга E → Q'},
   {character:'Gorou',actions:'Q → E; если Q не готова: E и поймать частицы перед Q'},{character:'AratakiItto',actions:'N1 → Q, Уси и серии Кэсагири'}],
  }]
}

// Exact authored double-Hydro Itto source. Preserve the stock peak build:
// this optional candidate changes only owned sands within existing sets.
const doubleHydroSupports=['Xilonen','Furina','Yelan']
export const ittoDoubleHydroEnergyProfile='source-RbwfzgQmJp6q'
export const ittoDoubleHydroEnergySource='itto-double-hydro-er-sands'
export function proposeIttoDoubleHydroErSands(inventory,members,searchGear,details){
 if(members?.[0]!=='AratakiItto'||members.length!==4||new Set(members).size!==4||
    !doubleHydroSupports.every(k=>members.includes(k)))return null
 const draft=proposeSameSetSupportErSands(inventory,members,doubleHydroSupports,searchGear,details)
 return draft?{...draft,gearSource:ittoDoubleHydroEnergySource}:null
}

// One additional physical candidate, not a rule to equip ER. The authored
// solo-Geo line needs all four bursts. No-Favonius, non-ER-weapon Itto can
// miss his second Q even after all three supports can cast twice.
export function proposeIttoSoloGeoEnergy(inventory,members,searchGear,{options={},anchor}={}){
 const carry=members?.[0], supports=['Escoffier','Yelan','Furina']
 if(carry!=='AratakiItto'||members.length!==4||!supports.every(k=>members.includes(k))||
    !anchor||checkAssignment(anchor,members).length||options.fixedArtifacts?.[carry]?.sands!=null)return null
 const carryWeapon=weaponMeta[String(anchor[carry].weapon?.key).toLowerCase()]
 if(!carryWeapon||carryWeapon[2]?.[0]==='enerRech_'||members.some(k=>/^Favonius/.test(anchor[k].weapon?.key)))return null
 const prior=anchor[carry].artifacts.sands
 if(!prior||prior.mainStatKey==='enerRech_')return null
 const occupied=new Set(members.flatMap(k=>anchor[k].artifactIds).map(String))
 const best=[...indexOwnedPhysicalItems(inventory.artifacts,'artifact')].filter(([id,a])=>!occupied.has(id)&&
    a.slotKey==='sands'&&a.mainStatKey==='enerRech_'&&a.setKey===prior.setKey&&!artifactDataIssue(a)&&a.level>=(options.minArtifactLevel??0)&&
    (!a.location||a.location===carry||!(options.allowBorrow===false||options.respectLocks&&a.lock||options.protectedCharacters?.includes(a.location))))
   .sort(([ia,a],[ib,b])=>b.level-a.level||b.rarity-a.rarity||Number(b.location===carry)-Number(a.location===carry)||ia.localeCompare(ib))[0]
 if(!best)return null
 const fixedWeapons=Object.fromEntries(members.map(k=>[k,anchor[k].weaponId]))
 if(members.some(k=>options.fixedWeapons?.[k]!=null&&String(options.fixedWeapons[k])!==String(fixedWeapons[k])))return null
 const profiles=Object.fromEntries(members.map(k=>{const p=options.profiles?.[k];return [k,{...p,
   weights:{...p?.weights,enerRech_:k===carry?1.25:1.8},mainStats:{...p?.mainStats,sands:['enerRech_','atk_','eleMas','def_','hp_']},softMains:true}]}))
 const z=searchGear(inventory,members,{...options,profiles,limit:1,maxBuilds:1,teamBuilds:1,fixedWeapons,
   fixedArtifacts:{...options.fixedArtifacts,[carry]:{...options.fixedArtifacts?.[carry],sands:best[0]}}}).builds[0]
 return z&&!checkAssignment(z.assignments,members).length&&String(z.assignments[carry].artifacts.sands?.id??z.assignments[carry].artifactIds[2])===best[0]&&
   members.every(k=>z.assignments[k].artifacts.sands?.mainStatKey==='enerRech_')?z:null
}
