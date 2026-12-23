// The exact premium/budget KQM shell, crossed with separately proven carry
// windows. Neither an arbitrary Hydro nor an arbitrary Electro is substituted.
import {defineCompositionFamily} from './composition-family.mjs'
import {flinsTwoSmallWindow,flinsFullOpener} from './flins-carry-profiles.mjs'

const source='https://keqingmains.com/q/flins-quickguide/#Example_Teams'
const carrySource='https://keqingmains.com/q/flins-quickguide/#Combos'
const ineffaSource='https://keqingmains.com/q/ineffa-quickguide/#Example_Teams'
const family=defineCompositionFamily('Flins',[['Ineffa'],['Columbina','Aino','Yelan','Mona'],['Sucrose']])
const when=(actor,action,moves=action)=>'if .'+actor+'.'+action+'.ready { '+actor+' '+moves+'; } '
const e=(actor,moves)=>when(actor,'skill',moves)
const q=actor=>when(actor,'burst')
const cooldown=(actor,frames=[30,60,90])=>frames.map(n=>'if !.'+actor+'.skill.ready { wait('+n+'); } ').join('')
const supportCooldown=actor=>'if i>0 { '+cooldown(actor)+'} '
const ineffaE=supportCooldown('ineffa')+e('ineffa')
const sucrose='if .sucrose.burst.ready { sucrose burst; } else { '+
 e('sucrose','skill,dash')+'} sucrose attack; '
const sucroseEdQ=e('sucrose','skill,dash')+q('sucrose')+'sucrose attack; '
const premium='if phase==1 { '+q('ineffa')+'} '+supportCooldown('columbina')+e('columbina')+
 'if phase==0 { '+q('columbina')+'} '
const budget=q('ineffa')+e('aino')+q('aino')
const shape={
 Columbina:{id:'columbina',label:'Коломбина',actions:'E; Коломбина и Инеффа чередуют доступные Q',body:premium},
 Aino:{id:'aino',label:'Айно',actions:'E и Q по готовности',body:budget},
 // Both are separately named KQM teams. Preserve their distinct Hydro
 // action order; no conversion of an optional Q into forced energy.
 Yelan:{id:'yelan',label:'Е Лань',actions:'E, Q по готовности, затем N1',
  body:q('ineffa')+e('yelan')+q('yelan')+'yelan attack; ',sucrose:sucroseEdQ},
 Mona:{id:'mona',label:'Мона',actions:'Q по готовности, N4 → E → N1',
  body:q('ineffa')+q('mona')+'mona attack:4; '+e('mona')+'mona attack; ',sucrose:sucroseEdQ},
}
const lanes=[
 {id:'two-mini',label:'две короткие Q',carryText:'Вход в стойку, две короткие Q по энергии',
  body:flinsTwoSmallWindow},
 {id:'full-then-mini',label:'большая Q → короткие',carryText:'В первом круге большая Q до стойки, во втором короткие Q по энергии',
  body:'if i==0 && .flins.burst.ready { '+flinsFullOpener+' } else { '+flinsTwoSmallWindow+' }'},
]

export function flinsComposedRosters(carry,characters){
 return family.discover(carry,characters).map(members=>({members,role:'main',source,archetype:'flins-ineffa-lunar-blocks',
  reason:'Проверенные роли: Инеффа и Гидро вне поля, Сахароза перед полем Флинса.'}))
}

export function flinsComposedRotations(inventory,members){
 const roster=family.match(members,inventory?.characters)
 if(!roster)return []
 const hydro=roster[2], plan=shape[hydro]
 return lanes.map(lane=>({
  id:'composed-flins-ineffa-'+plan.id+'-sucrose-'+lane.id,kind:'composed',carryRole:'main',
  comboId:lane.id,supportPlanId:plan.id+'-ineffa-sucrose',
  label:'Флинс и '+plan.label+' · '+lane.label,members:roster,active:'ineffa',
  body:ineffaE+plan.body+(plan.sucrose??sucrose)+cooldown('flins')+lane.body+' phase=1-phase;',
  source,sourceAuthor:'Оптимизатор: блоки KQM',
  sourceComponents:[
   {character:'Ineffa',source:ineffaSource},{character:hydro,source},
   {character:'Sucrose',source},{character:'Flins',source:carrySource},
  ],
  distance:2.4,settleFrames:60,
  steps:[{character:'Ineffa',actions:hydro==='Columbina'?'E; Q по готовности во втором круге':'E и Q по готовности'},
   {character:hydro,actions:plan.actions},{character:'Sucrose',actions:plan.sucrose?'E с рывком, Q по готовности, затем N1':'Q или E с рывком, затем N1'},
   {character:'Flins',actions:lane.carryText}],
 }))
}

