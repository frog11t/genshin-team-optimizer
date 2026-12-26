const guard=(actor,action,combo=action)=>'if .'+actor+'.'+action+'.ready { '+actor+' '+combo+'; } '
const e=(actor,combo)=>guard(actor,'skill',combo)
const q=actor=>guard(actor,'burst')
const oz='if .fischl.skill.ready { fischl skill; } else { '+q('fischl')+'} '
const ozQ='if .fischl.burst.ready { fischl burst; } else { '+e('fischl')+'} '
const p=(id,carry,members,active,body,title,link,moves)=>({id,carry,role:'main',members:[carry,...members],active,body,title,link,moves,distance:2.4,author:'KQM — адаптация'})
const clorindeSource='https://keqingmains.com/q/clorinde-quickguide/#Teams'
const n3e='clorinde attack:3; '+e('clorinde')
const clorinde=(fromBurst=false)=>e('clorinde','skill')+(fromBurst?e('clorinde'):'')+n3e.repeat(fromBurst?5:6)
const refresh=e('nahida')+q('nahida')+oz+'kazuha attack; if .kazuha.burst.ready { kazuha burst; } else { '+e('kazuha','skill,high_plunge')+'} '
const aggravate='if i==0 { '+ozQ+q('kazuha')+e('nahida')+'if .clorinde.skill.ready { '+clorinde()+'} } else { '+e('kazuha','skill,high_plunge')+'if .clorinde.burst.ready { clorinde burst; '+refresh+'if .clorinde.skill.ready { '+clorinde(true)+'} } else { '+refresh+'if .clorinde.skill.ready { '+clorinde()+'} } } delay(36); '
const cooldown=(actor,frames=[60,90,120,120])=>frames.map(n=>'if !.'+actor+'.skill.ready { wait('+n+'); } ').join('')
const overload='if i==0 { '+ozQ+q('chevreuse')+e('chevreuse','skill[hold=1]')+'} else { '+q('chevreuse')+e('chevreuse','skill[hold=1]')+oz+'} '+q('xiangling')+e('xiangling','skill,dash')+cooldown('clorinde')+'if .clorinde.skill.ready { '+clorinde()+'} '+q('clorinde')+'delay(60); '
// KQM's overload sample uses Clorinde and Chevreuse Q each round;
// Xiangling (N2/Q) is explicitly allowed to alternate. The current guide
// also discusses a relaxed ER build, retained separately and labeled.
const overloadExact='let cycleStart=f(); if i==0 { '+ozQ+q('chevreuse')+e('chevreuse','skill[hold=1]')+'} else { '+q('chevreuse')+e('chevreuse','skill[hold=1]')+oz+'} '+
 'if i==0 { '+q('xiangling')+'} else { if .xiangling.burst.ready { xiangling burst; } else { xiangling attack:2; } } '+
 e('xiangling','skill,dash')+cooldown('clorinde')+'if .clorinde.skill.ready { '+clorinde()+'} '+q('clorinde')+
 'let cycleElapsed=f()-cycleStart; if cycleElapsed<960 { wait(960-cycleElapsed); } '
const zibaiSource='https://keqingmains.com/q/zibai-quickguide/#Teams'
const n4e='zibai attack:4; '+e('zibai')
const zibai='if .zibai.skill.ready { zibai skill; '+n4e.repeat(4)+'if .zibai.burst.ready { zibai attack,burst; } } delay(120); '
const aino=e('aino')+e('illuga')+q('illuga')+q('aino')+q('gorou')+e('gorou')+zibai
const yelan=e('illuga')+q('illuga')+e('yelan')+q('yelan')+'yelan attack; '+q('gorou')+e('gorou')+zibai
// KQM's exact Super-mode team. The native Linnea model does not reliably
// open her alternate multi-E mode; this route intentionally uses one E.
const fastCooldown=actor=>cooldown(actor,[60,90,120])
const zibaiLinneaSuper=e('columbina')+q('columbina')+fastCooldown('linnea')+e('linnea','attack,skill')+
 q('illuga')+e('illuga')+fastCooldown('zibai')+'if .zibai.skill.ready { zibai skill; '+n4e.repeat(4)+
 'if .zibai.burst.ready { zibai attack,burst; } } wait(36); '
export const clorindeZibaiSourceRows=Object.freeze([
 p('guide-clorinde-fischl-nahida-kazuha','Clorinde',['Fischl','Nahida','KaedeharaKazuha'],'fischl',aggravate,'Стимуляция Клоринды: Фишль, Нахида, Кадзуха',clorindeSource,[['Fischl','Оз: Q на входе, затем E/Q'],['KaedeharaKazuha','Рассеивание Электро'],['Nahida','Метка E; Q по готовности'],['Clorinde','Стойка E, повтор N3E; после Q — первый усиленный выпад']]),
 {...p('guide-clorinde-chevreuse-fischl-xiangling','Clorinde',['Chevreuse','Fischl','Xiangling'],'fischl',overload,'Перегрузка Клоринды: Q по готовности',clorindeSource,[['Chevreuse','Q и удержание E по готовности'],['Fischl','Оз: Q на входе, затем E/Q'],['Xiangling','Q по энергии, E и рывок'],['Clorinde','Стойка E, повтор N3E, Q по готовности']]),
  description:'Гибкая адаптация рекомендаций по ВЭ KQM, а не точное воспроизведение демонстрационного порядка. Ульты могут пропускаться.'},
 {...p('guide-clorinde-chevreuse-fischl-xiangling-exact','Clorinde',['Chevreuse','Fischl','Xiangling'],'fischl',overloadExact,'Перегрузка Клоринды: точная ротация KQM',clorindeSource,[['Chevreuse','Q и удержание E каждый круг'],['Fischl','Оз: Q на входе, затем E/Q'],['Xiangling','Q или N2, E и рывок'],['Clorinde','Стойка E, повтор N3E, Q каждый круг; при необходимости ожидание до 16 с']]),
  requiredBursts:{Chevreuse:1,Clorinde:1,Fischl:0.5,Xiangling:0.5},description:'Порядок из KQM: Q Шеврёз и Клоринды каждый круг, а Фишль и Сян Лин — с чередованием. Минимум 16 с на круг учитывает перезарядку E Клоринды.'},
 p('guide-zibai-illuga-gorou-aino','Zibai',['Illuga','Gorou','Aino'],'aino',aino,'Лунная кристаллизация Цзы Бай: Айно, Иллуга и Горо',zibaiSource,[['Aino','E'],['Illuga','E, Q по готовности'],['Aino','Q по готовности'],['Gorou','Q при наличии энергии, затем E'],['Zibai','Стойка E и до четырёх N4E; Q по готовности']]),
 p('guide-zibai-illuga-gorou-yelan','Zibai',['Illuga','Gorou','Yelan'],'illuga',yelan,'Лунная кристаллизация Цзы Бай: Е Лань, Иллуга и Горо',zibaiSource,[['Illuga','E и Q'],['Yelan','E, Q и N1'],['Gorou','Q при наличии энергии, затем E'],['Zibai','Стойка E и до четырёх N4E; Q по готовности']]),
 {...p('guide-zibai-linnea-columbina-illuga-super','Zibai',['Columbina','Linnea','Illuga'],'columbina',zibaiLinneaSuper,
   'Цзы Бай: Линнея в режиме «Супер»','https://keqingmains.com/q/zibai-quickguide/#Example_Teams',
   [['Columbina','E и Q по готовности'],['Linnea','N1 и одна E в режиме «Супер»'],
    ['Illuga','Q и E по готовности'],['Zibai','Стойка E, до четырёх N4E, Q по готовности']]),settleFrames:60},
])


// Prydwen's separate opening/ongoing Durin + Fischl plan. It is not labeled
// as a KQM sequence: the KQM DB uses a different support order for this team.
const clorindeDurinSource='https://www.prydwen.gg/genshin-impact/characters/clorinde'
const clorindeDurinMembers=['Clorinde','Durin','Chevreuse','Fischl']
const chevHold=e('chevreuse','skill[hold=1]')
const startDurinOverload='if i==0 { '+e('fischl')+q('chevreuse')+chevHold+
 '} else { '+chevHold+q('chevreuse')+'} '+e('durin','skill:2')
// The source explicitly specifies 18s and Durin, Chevreuse and Clorinde Q
// each rotation. The previous i==1 recovery made only two rounds reliable:
// later Durin Q could be skipped before its real 18s cooldown. Keep the
// sourced action order, let the engine wait for the real Q cooldown, and
// reject hidden energy waits via the mandatory Q cadence.
const clorindeDurinBody='let cycleStart=f(); '+startDurinOverload+'durin burst; '+ 'if i==0 { '+ozQ+'} else { '+oz+'} '+ cooldown('clorinde')+'if .clorinde.skill.ready { '+clorinde()+'} '+q('clorinde')+ 'let cycleElapsed=f()-cycleStart; if cycleElapsed<1080 { wait(1080-cycleElapsed); } '
const keyOf=row=>typeof row==='string'?row:row?.key

export function clorindeDurinRosters(carry,characters){
 if(carry!=='Clorinde'||Array.isArray(characters)&&!clorindeDurinMembers.every(k=>characters.some(c=>keyOf(c)===k)))return []
 return [{members:[...clorindeDurinMembers],role:'main',source:clorindeDurinSource,sourceProfiles:1}]
}
export function clorindeDurinRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members[0]!=='Clorinde'||
    !clorindeDurinMembers.every(k=>members.includes(k))||!clorindeDurinRosters('Clorinde',inventory?.characters).length)return []
 return [{id:'source-prydwen-clorinde-durin-chevreuse-fischl',kind:'curated',carryRole:'main',
   members:[...clorindeDurinMembers],active:'fischl',label:'Клоринда: Перегрузка с Дурином, Шеврёз и Фишль',
   source:clorindeDurinSource,sourceAuthor:'Prydwen — порядок действий и ротация 18 с',distance:2.4,body:clorindeDurinBody,requiredBursts:{Durin:1,Clorinde:1,Chevreuse:1},
   description:'В первом круге Оз перед Шеврёз. Каждый круг Дурин, Шеврёз и Клоринда используют Q; Фишль обновляет Оза через E или Q. Минимум 18 с учитывает перезарядку Дурина.',
   steps:[{character:'Fischl',actions:'E на старте, обновление Оза по откату'},
    {character:'Chevreuse',actions:'Q → удержание E на старте; затем обратный порядок'},
    {character:'Durin',actions:'Два E → Q в каждом круге; учитывается перезарядка 18 с'},
    {character:'Clorinde',actions:'E → серии из трёх выстрелов и выпада → Q в каждом круге'}],
 }]
}
