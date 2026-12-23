// A bounded typed matcher/compiler for Zibai + Aino + 2 named Geo blocks.
// Team enumeration and script generation use the same canonical shape.
// It never guesses actions for characters without an explicitly sourced block.
import {rotationBehaviorKey} from './rotation-behavior.mjs'
import {defineCompositionFamily} from './composition-family.mjs'

const teamGuide='https://keqingmains.com/q/zibai-quickguide/#Limited_Roster_Alternatives'
const comboGuide='https://keqingmains.com/q/zibai-quickguide/#Combos'
const illugaGuide='https://keqingmains.com/q/illuga-quickguide/#Example_Teams'
const kachinaGuide='https://keqingmains.com/q/kachina-quickguide/'
const when=(actor,action,moves=action)=>'if .'+actor+'.'+action+'.ready { '+actor+' '+moves+'; } '
const e=(actor,moves)=>when(actor,'skill',moves)
const q=actor=>when(actor,'burst')
const reserve=(actor,frames)=>frames.map(n=>'if !.'+actor+'.skill.ready { wait('+n+'); } ').join('')
const phase='zibai attack:4; '+e('zibai')
const scheduleCarry=c1=>reserve('zibai',[60,90,120])+'if .zibai.skill.ready { zibai skill; '+
 (c1?'wait(24); '+e('zibai'):'')+phase+'if .zibai.burst.ready { zibai attack,burst; } '+phase.repeat(3)+'} wait(36); '
const carryStep=c1=>({character:'Zibai',actions:c1?'E → ранний усиленный E, до четырёх N4E; Q по готовности':'E, до четырёх N4E; Q по готовности'})

const hydroE={character:'Aino',actor:'aino',stage:'hydro',action:'E',source:teamGuide,body:e('aino')}
const hydroQ={character:'Aino',actor:'aino',stage:'hydro',action:'Q по готовности',source:teamGuide,body:q('aino')}
const geoBlocks=Object.freeze({
 Zhongli:{actor:'zhongli',stage:'shield',body:e('zhongli','skill[hold=1],dash'),action:'Удержание E → рывок',source:illugaGuide},
 // While the turret is active, native E means mount, not summon. Leave
 // the independent turret attacking instead of disabling its off-field hits.
 Kachina:{actor:'kachina',stage:'turret',body:'if !.kachina.nightsoul.state { '+reserve('kachina',[60,90,90])+e('kachina')+'} '+q('kachina'),
  action:'Поставить бур E, если его нет; Q по готовности',source:teamGuide,mechanicSource:kachinaGuide},
 Illuga:{actor:'illuga',stage:'infusion',body:e('illuga')+q('illuga'),action:'E, Q по готовности после Гидро',source:illugaGuide},
 Gorou:{actor:'gorou',stage:'buff',body:q('gorou')+e('gorou'),action:'Q по готовности, E перед Цзы Бай',source:teamGuide},
})
const geoOrder=Object.keys(geoBlocks)
const expectedCarry='Zibai', expectedHydro='Aino'
const stages={shield:0,turret:1,infusion:2,buff:3}
const characterKey=x=>typeof x==='string'?x.trim():typeof x?.key==='string'?x.key.trim():''
const family=defineCompositionFamily(expectedCarry,[[expectedHydro],geoOrder,geoOrder])
function canonicalMatch(members,ownedRows) {
 const canonical=family.match(members,ownedRows)
 if(!canonical)return null
 const blocks=canonical.slice(2).map(character=>({character,...geoBlocks[character]})).sort((a,b)=>stages[a.stage]-stages[b.stage])
 return {members:canonical,blocks}
}

const roleNote='Совместимый состав по блокам: гидро вне поля, два проверенных Гео-слота, Цзы Бай на поле.'
export function zibaiComposedRosters(carry,characters){
 return family.discover(carry,characters).map(members=>({members,role:'main',source:teamGuide,archetype:'zibai-aino-blocks',reason:roleNote}))
}

// Only two orders for each unordered pair. Skill-ready alternatives are
// bounded conditionals, not artificial energy or unbounded waiting.
function schedules(blocks){
 const setup=blocks.filter(x=>x.stage==='shield'||x.stage==='turret')
 const infusion=blocks.filter(x=>x.stage==='infusion')
 const buff=blocks.filter(x=>x.stage==='buff')
 // The published Kachina/Gorou example specifically uses E → Q.
 const exactBuff=blocks.some(x=>x.character==='Kachina')?buff.map(x=>({
  ...x,body:e('gorou')+q('gorou'),action:'E, Q по готовности',
 })):buff
 return [
  {id:'geo-setup',label:'Гео-подготовка',parts:[...setup,hydroE,...infusion,hydroQ,...exactBuff]},
  {id:'hydro-first',label:'Гидро в начале',parts:[hydroE,...setup,...infusion,...buff,hydroQ]},
 ]
}

function compile(hit,schedule,c1){
 const body=schedule.parts.map(x=>x.body).join('')+scheduleCarry(c1)
 const steps=[...schedule.parts.map(x=>({character:x.character,actions:x.action})),carryStep(c1)]
 const sourceComponents=[...new Map(schedule.parts.map(x=>[x.character,{
   character:x.character,source:x.source,...(x.mechanicSource?{mechanicSource:x.mechanicSource}:{}),
 }])).values(),{character:'Zibai',source:comboGuide}]
 return {members:hit.members,active:schedule.parts[0].actor,body,steps,sourceComponents,distance:2.4,settleFrames:60}
}

export function zibaiComposedRotations(inventory,members){
 const hit=canonicalMatch(members,inventory?.characters)
 if(!hit)return []
 const constellation=inventory?.characters?.find(x=>characterKey(x)===expectedCarry)?.constellation??0
 const c1=Number.isInteger(constellation)&&constellation>=1
 const rosterId=hit.blocks.map(x=>x.actor).join('-')
 const seen=new Set()
 return schedules(hit.blocks).flatMap(schedule=>{
  const profile=compile(hit,schedule,c1)
  const key=rotationBehaviorKey(profile)
  if(seen.has(key))return []
  seen.add(key)
  return [{
   ...profile,id:'composed-zibai-aino-'+rosterId+'-'+schedule.id+(c1?'-c1plus':''),
   kind:'composed',carryRole:'main',source:teamGuide,
   sourceAuthor:'Оптимизатор: блоки KQM',
   label:'Цзы Бай · подбор ротации: '+schedule.label,
   description:'Собрано из действий отдельных персонажей по источникам. Порядок проверяет симуляция, а не сила по гайду.',
  }]
 })
}

// The exact KQM order remains independently selectable as a curated prior.
// Behavior identical to this row is deduplicated in the simulator entry point.
const baseline=canonicalMatch(['Zibai','Aino','Kachina','Gorou'])
const published=compile(baseline,schedules(baseline.blocks)[0],false)
export const zibaiAinoSourceRows=Object.freeze([{
 id:'guide-zibai-aino-kachina-gorou',
 carry:expectedCarry,role:'main',members:published.members,active:published.active,body:published.body,
 title:'Цзы Бай: Айно, Качина и Горо · ротация KQM',author:'KQM — адаптация',link:teamGuide,
 distance:published.distance,settleFrames:published.settleFrames,
 moves:published.steps.map(x=>[x.character,x.actions]),
}])

