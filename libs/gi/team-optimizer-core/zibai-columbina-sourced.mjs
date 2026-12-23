// Independently sourced Zibai compositions that do not require Linnea.
// Captured from the guides below, adapted for the engine's actual cooldowns
// and particle availability. Scripts never invent energy or repeat full E.
const illugaGuide='https://keqingmains.com/q/illuga-quickguide/#Example_Teams'
const zibaiGuide='https://keqingmains.com/q/zibai-quickguide/#Example_Teams'
const guard=(actor,action,combo=action)=>'if .'+actor+'.'+action+'.ready { '+actor+' '+combo+'; } '
const e=(actor,combo)=>guard(actor,'skill',combo)
const q=actor=>guard(actor,'burst')
const waitForE=actor=>[60,90,120].map(n=>'if !.'+actor+'.skill.ready { wait('+n+'); } ').join('')
const col='if i>0 { '+waitForE('columbina')+'} '+e('columbina')+q('columbina')
const ill=e('illuga')+q('illuga')
const xilo=e('xilonen','skill,attack:2')
const n4='zibai attack:4; '+e('zibai')
const inStanceQ='if .zibai.burst.ready { zibai attack,burst; } '
const combo=c1=>waitForE('zibai')+'if .zibai.skill.ready { zibai skill; '+
 (c1?'wait(24); '+e('zibai'):'')+n4+inStanceQ+n4.repeat(3)+'} wait(36); '

const colStep=['Columbina','E, затем Q по готовности']
const illStep=['Illuga','E, затем Q по готовности; без энергии перейти к следующему герою']
const xiloStep=['Xilonen','E и N2; Q по готовности, если указано']
const rosters=[
 {id:'gorou',with:['Illuga','Gorou'],title:'Коломбина, Иллуга и Горо',opening:col+ill+q('gorou')+e('gorou'),
  steps:[colStep,illStep,['Gorou','Q по энергии, затем E']]},
 {id:'zhongli',with:['Illuga','Zhongli'],title:'Коломбина, Иллуга и Чжун Ли',opening:col+ill+e('zhongli','skill[hold=1],dash'),
  steps:[colStep,illStep,['Zhongli','Удержание E, рывок']]},
 {id:'chiori',with:['Illuga','Chiori'],title:'Коломбина, Иллуга и Тиори',opening:col+e('chiori','skill:2')+ill,
  steps:[colStep,['Chiori','Два E, без Q'],illStep]},
 {id:'xilonen-c2',with:['Illuga','Xilonen'],title:'Коломбина, Иллуга и Шилонен C2+',opening:col+xilo+ill,
  steps:[colStep,xiloStep,illStep],requires:{Xilonen:2}},
 {id:'yelan',with:['Illuga','Yelan'],title:'Коломбина, Иллуга и Е Лань',opening:col+ill+e('yelan')+q('yelan')+'yelan attack; ',
  steps:[colStep,illStep,['Yelan','E и Q по готовности, N1']]},
 {id:'aino-c6',with:['Illuga','Aino'],title:'Коломбина, Иллуга и Айно C6',opening:e('aino')+col+ill+q('aino'),
  active:'aino',steps:[['Aino','E'],colStep,illStep,['Aino','Q по готовности']],requires:{Aino:6}},
 {id:'xilonen-furina',with:['Xilonen','Furina'],title:'Коломбина, Шилонен и Фурина',
  opening:'if i>0 { '+xilo+q('xilonen')+'} '+e('furina','skill,dash')+q('furina')+col+xilo,active:'furina',
  steps:[['Xilonen','Со второго круга E → N2 → Q по готовности'],['Furina','E → рывок, Q по готовности'],colStep,xiloStep],link:zibaiGuide},
 {id:'xilonen-aino',with:['Xilonen','Aino'],title:'Коломбина, Шилонен и Айно',
  opening:col+e('aino')+q('aino')+q('xilonen')+xilo,
  steps:[colStep,['Aino','E и Q по готовности'],['Xilonen','Q по готовности для лечения, E → N2']],link:zibaiGuide},
 {id:'xilonen-ineffa',with:['Xilonen','Ineffa'],title:'Коломбина, Шилонен и Инеффа',
  opening:col+e('ineffa')+'if i>0 { '+q('ineffa')+'} '+xilo,
  steps:[colStep,['Ineffa','E, со второго круга Q по готовности'],xiloStep],link:zibaiGuide},
]

// The Zibai and Linnea quick guides document different Gorou orders for this
// exact team. Use Linnea's one-skill Super Mode; assume no damage to heal.
const linneaGorouGuide='https://keqingmains.com/q/linnea-quickguide/#Example_Teams'
const zibaiTripleGeo='https://keqingmains.com/q/zibai-quickguide/#Triple_Geo'
const strideBlock='zibai attack:4,skill; '
const shortStride='if .zibai.burst.ready { zibai attack,burst,skill; } else { '+strideBlock+'} '
const zCombo=(c1,full)=>'zibai skill'+(c1?',skill':'')+'; '+strideBlock+
 (full?'if .zibai.burst.ready { zibai attack,burst; } '+strideBlock:shortStride)+strideBlock.repeat(2)
const linneaGorouRows=[
 {id:'qe',link:zibaiTripleGeo,open:'linnea attack,skill; if .gorou.burst.ready { gorou burst; } gorou skill; ',steps:[['Linnea','N1 → E'],['Gorou','Q при готовности → E']]},
 {id:'eq',link:linneaGorouGuide,open:'linnea skill; gorou skill,burst; ',steps:[['Linnea','E'],['Gorou','E → Q']],requiredBursts:{Gorou:1}},
].flatMap(x=>[false,true].map(c1=>({
 id:'guide-zibai-linnea-columbina-gorou-'+x.id+(c1?'-c1':'-c0'),carry:'Zibai',role:'main',members:['Zibai','Columbina','Linnea','Gorou'],
 active:'columbina',link:x.link,author:'KQM · Zibai & Linnea Quick Guides',distance:2.4,
 title:'Цзы Бай: Коломбина, Линнея, Горо · '+(c1?'ранний E, C1+':'четыре усиленных E')+' · '+x.id.toUpperCase(),
 body:'columbina skill; if .columbina.burst.ready { columbina burst; } '+x.open+zCombo(c1,!c1&&x.id==='qe'),
 requiresConstellations:c1?{Zibai:1}:{},...(x.requiredBursts?{requiredBursts:x.requiredBursts}:{}),
 description:'Три Гео. Линнея использует E без лечения. Заряды усиленного E и реакции не заданы заранее и должны появиться в симуляции.',
 moves:[['Columbina','E → Q при готовности'],...x.steps,['Zibai',c1?'EE, затем четыре N4E; N1Q вместо одного N4 при готовности':'E → четыре N4E; Q внутри стойки при готовности']],
})))
export const zibaiColumbinaSourceRows=Object.freeze([...rosters.flatMap(row=>[false,true].map(c1=>({
 id:'guide-zibai-columbina-'+row.id+(c1?'-early-stride':''),
 carry:'Zibai',role:'main',members:['Zibai','Columbina',...row.with],
 link:row.link??illugaGuide,author:'KQM — адаптация',active:row.active??'columbina',
 title:'Цзы Бай: '+row.title+(c1?' · ранний усиленный E C1+':''),
 body:row.opening+combo(c1),distance:2.4,settleFrames:60,
 moves:[...row.steps,['Zibai',c1
  ?'Вход в стойку E → сразу усиленный E → до четырёх N4E; Q по готовности'
  :'Стойка E → до четырёх N4E; Q по готовности внутри стойки']],
 requiresConstellations:{...row.requires,...(c1?{Zibai:1}:{})},
}))),...linneaGorouRows])
