// Seeded, two-round native verification follows separately; source actions are independently normalized.
// Exact team examples in KQM guides and specific theorycrafting references.
const arle='arlecchino skill; '
const arleTail='arlecchino charge,'+Array(5).fill('attack:3,dash').join(',')+',attack:3; '
const arleOLTail='arlecchino attack,charge,'+Array(5).fill('attack:3,dash').join(',')+',attack:3; '
const white='durin skill:2,burst; '
const dark='durin skill,attack,burst; '
const chev='chevreuse skill[hold=1]; if .chevreuse.burst.ready { chevreuse burst; } '
const oz='if .fischl.skill.ready { fischl attack,skill; } else { fischl attack,burst; } '
const arleLink='https://keqingmains.com/q/arlecchino-quickguide/'
const durinLink='https://keqingmains.com/q/durin-quickguide/'
function row(id,carry,team,active,body,requiredBursts,link,title,moves,description,extras={}){
 return {id:'guide-cross-'+id,carry,role:'main',members:[carry,...team],active,body,requiredBursts,link,author:link.includes('keqingmains.com')?'KQM Guide':'Sudloh — Anastasya Guide',title,moves,description,distance:2.4,...extras}
}
const arleDesc='Порядок KQM: белая форма Дурина, затем окно атак Арлекино. Не гарантированный DPS в игре; экипировка берётся из текущего инвентаря.'
const arleMoves=[['Arlecchino','C → 5N3D → N3']]
const arleRows=[
 row('arle-durin-overload','Arlecchino',['Chevreuse','Fischl','Durin'],'arlecchino',arle+white+'if i==0 { '+oz+chev+'} else { '+chev+oz+'} '+arleOLTail,{Durin:1},arleLink,'Арлекино: Перегрузка с Дурином',[['Arlecchino','E'],['Durin','EEQ (White)'],['Fischl','N1 E/Q'],['Chevreuse','hE, Q по готовности (со 2-го круга до Фишль)'],['Arlecchino','N1 C → 5N3D → N3']],arleDesc),
 row('arle-durin-albedo-nicole','Arlecchino',['Durin','Albedo','Nicole'],'arlecchino',arle+white+'nicole skill,burst; albedo skill,attack; if .albedo.burst.ready { albedo burst; } '+arleTail,{Durin:1,Nicole:1},arleLink,'Арлекино: Дурин, Альбедо, Николь',[['Arlecchino','E'],['Durin','EEQ (White)'],['Nicole','EQ'],['Albedo','EN1, Q по готовности'],...arleMoves],arleDesc),
 row('arle-durin-albedo-xilonen','Arlecchino',['Durin','Xilonen','Albedo'],'arlecchino',arle+white+'xilonen skill,attack:2; albedo skill; '+arleTail,{Durin:1},arleLink,'Арлекино: Дурин, Шилонен, Альбедо',[['Arlecchino','E'],['Durin','EEQ (White)'],['Xilonen','EN2'],['Albedo','E'],...arleMoves],arleDesc),
 row('arle-durin-nicole-prune','Arlecchino',['Durin','Nicole','Prune'],'arlecchino',arle+white+'nicole skill,burst; arlecchino attack:2; prune skill,burst; '+arleTail,{Durin:1,Nicole:1,Prune:1},arleLink,'Арлекино: Дурин, Николь, Прюн',[['Arlecchino','E'],['Durin','EEQ (White)'],['Nicole','EQ'],['Arlecchino','N2'],['Prune','EQ'],...arleMoves],arleDesc),
 row('arle-durin-albedo-chiori','Arlecchino',['Durin','Albedo','Chiori'],'arlecchino',arle+white+'albedo skill; chiori skill:2; '+arleTail,{Durin:1},'https://keqingmains.com/q/albedo-quickguide/','Арлекино: Дурин и двойной Гео',[['Arlecchino','E'],['Durin','EEQ (White)'],['Albedo','E'],['Chiori','EE'],...arleMoves],arleDesc)
]
const neuvTail='furina burst; neuvillette charge,skill,charge,burst; '
const neuvRows=[
 row('neuv-durin-xilonen-furina','Neuvillette',['Furina','Xilonen','Durin'],'neuvillette','neuvillette skill; furina skill; xilonen skill,burst,attack:2; '+dark+neuvTail+'xilonen skill,attack:2; durin skill,attack; neuvillette charge:2; ',{Durin:1,Furina:1,Neuvillette:1,Xilonen:1},durinLink,'Нёвиллет: Дурин, Шилонен, Фурина',[['Neuvillette','E'],['Furina','E'],['Xilonen','EQN2'],['Durin','EN1Q (Dark)'],['Furina','Q'],['Neuvillette','C E C Q'],['Xilonen','EN2'],['Durin','EN1'],['Neuvillette','2C']],'KQM: тёмный Дурин. Вторая E N1 для энергии; при Фавонии Шилонен источник разрешает пропустить её.'),
 row('neuv-durin-albedo-furina','Neuvillette',['Furina','Albedo','Durin'],'neuvillette','neuvillette skill; furina skill; albedo attack,skill,dash; '+dark+neuvTail+'durin skill,attack; neuvillette charge:2; ',{Durin:1,Furina:1,Neuvillette:1},durinLink,'Нёвиллет: Дурин, Альбедо, Фурина',[['Neuvillette','E'],['Furina','E'],['Albedo','N1ED'],['Durin','EN1Q (Dark)'],['Furina','Q'],['Neuvillette','C E C Q'],['Durin','EN1'],['Neuvillette','2C']],'Ротация KQM из примера с тёмным Дурином; вторая E N1 используется для энергии.')
]
const noelleRow=row('noelle-durin-gorou-traveler','Noelle',['Gorou','TravelerGeo','Durin'],'gorou','gorou skill,burst; travelergeo skill,burst; '+white+'noelle skill,burst,attack:3,dash,attack:3; gorou skill; noelle '+Array(3).fill('attack:3,dash').join(',')+',attack:2; ',{Gorou:1,TravelerGeo:1,Durin:1,Noelle:1},durinLink,'Ноэлль: Дурин и тройной Гео',[['Gorou','EQ'],['TravelerGeo','EQ'],['Durin','EEQ (White)'],['Noelle','EQ N3D N3'],['Gorou','E'],['Noelle','3N3D N2']],'Точное окно атак Ноэлль из примера KQM.')
const keqTail='keqing skill,burst,skill,'+Array(5).fill('attack,charge').join(',')+',skill:2,'+Array(3).fill('attack,charge').join(',')+'; fischl burst; keqing burst,skill:2,'+Array(3).fill('attack,charge').join(',')+',attack; '
const keqRows=[
 row('keqing-durin-emilie-fischl','Keqing',['Fischl','Emilie','Durin'],'durin',white+'emilie skill,attack; fischl skill; '+keqTail,{Durin:1,Keqing:2},'https://keqingmains.com/keqing/','Кэ Цин: Дурин, Эмилия, Фишль',[['Durin','EEQ'],['Emilie','EN1'],['Fischl','E'],['Keqing','EQE 5N1C EE 3N1C'],['Fischl','Q'],['Keqing','QEE 3N1C N1']],'Белый Дурин; вариант KQM.'),
 row('keqing-durin-nahida-fischl','Keqing',['Fischl','Nahida','Durin'],'durin',white+'nahida skill; if .nahida.burst.ready { nahida burst; } fischl skill; '+keqTail,{Durin:1,Keqing:2},'https://keqingmains.com/keqing/','Кэ Цин: Дурин, Нахида, Фишль',[['Durin','EEQ'],['Nahida','E, Q по готовности'],['Fischl','E'],['Keqing','EQE 5N1C EE 3N1C'],['Fischl','Q'],['Keqing','QEE 3N1C N1']],'Белый Дурин; вариант KQM для одной волны.')
]
const naviaRow=row('navia-durin-albedo-bennett','Navia',['Durin','Albedo','Bennett'],'durin',white+'albedo skill; navia burst; bennett skill,burst; navia skill,attack:3,dash,attack:2; bennett skill; navia skill[hold=1],attack:3,dash,attack:2; ',{Durin:1,Navia:1,Bennett:1},'https://keqingmains.com/navia/','Навия: Дурин, Альбедо, Беннет',[['Durin','EEQ'],['Albedo','E'],['Navia','Q'],['Bennett','EQ'],['Navia','E N3D N2'],['Bennett','E'],['Navia','hE N3D N2']],'KQM: две E Навии, две E Беннета.')
const kazuha='kaedeharakazuha skill,high_plunge; '
const kazuQ='if .kaedeharakazuha.burst.ready { kaedeharakazuha burst; } else { '+kazuha+'} '
const kazuLink='https://keqingmains.com/q/kazuha-quickguide/'
const arleKazuRows=[
 row('arle-durin-nicole-kazuha','Arlecchino',['Durin','Nicole','KaedeharaKazuha'],'nicole','nicole skill,burst; '+arle+'durin skill,burst,skill; '+kazuQ+arleTail+kazuha+'arlecchino attack:3,dash,attack:3; ',{Nicole:1,Durin:1},kazuLink,'Арлекино: Дурин, Николь, Кадзуха',[['Nicole','EQ'],['Arlecchino','E'],['Durin','EQE (White)'],['KaedeharaKazuha','Q или tEP'],...arleMoves,['KaedeharaKazuha','tEP'],['Arlecchino','N3D N3']],arleDesc),
 row('arle-durin-bennett-kazuha','Arlecchino',['Durin','Bennett','KaedeharaKazuha'],'arlecchino',arle+'durin skill,burst,skill; bennett skill,burst; '+kazuQ+arleTail+kazuha+'arlecchino attack:3,dash,attack:3; ',{Durin:1,Bennett:1},kazuLink,'Арлекино: Дурин, Беннет, Кадзуха',[['Arlecchino','E'],['Durin','EQE (White)'],['Bennett','EQ'],['KaedeharaKazuha','Q или tEP'],...arleMoves,['KaedeharaKazuha','tEP'],['Arlecchino','N3D N3']],arleDesc)
]
const kleeLink='https://keqingmains.com/q/klee-quickguide/'
const kleeBasic='klee attack,skill[release=0],burst,attack:3,skill,attack:3,attack:3,attack:3,attack:3,attack:3; '
const kleeOL='if i==0 { fischl skill; } durin skill:2; '+oz+'durin burst; chevreuse burst,skill[hold=1]; '
const kleeRows=[
 row('klee-durin-chev-fischl','Klee',['Chevreuse','Durin','Fischl'],'fischl',kleeOL+kleeBasic,{Durin:1,Klee:1,Chevreuse:1},kleeLink,'Кли: Перегрузка с Дурином',[['Fischl','E в первом круге'],['Durin','EE'],['Fischl','N1 Q/E'],['Durin','Q'],['Chevreuse','Q hE'],['Klee','N1 sEQ N3 E 5N3']],'Простая цепочка обычных атак KQM, отмена E через Q.'),
 row('klee-durin-emilie-bennett','Klee',['Emilie','Durin','Bennett'],'durin',white+'if i>0 && .emilie.burst.ready { emilie burst; } else { emilie skill; } bennett burst,skill; '+kleeBasic+'bennett skill; ',{Durin:1,Klee:1,Bennett:1},kleeLink,'Кли: Горение с Дурином',[['Durin','EEQ'],['Emilie','E/Q'],['Bennett','QE'],['Klee','N1 sEQ N3 E 5N3'],['Bennett','E']],'Простая цепочка обычных атак KQM.')
]
const varkaBasic='varka skill,attack:5,skill,attack:5,skill,attack:2; '
const varkaFast='varka skill,attack:5,skill,attack:4,skill,attack:3; '
const varkaRows=[]
for(const x of [
 ['venti','Venti','venti skill,burst,attack:2; ','venti skill,attack; ',[['Venti','EQN2']],[['Venti','EN1']]],
 ['prune','Prune','prune skill,burst; ','',[['Prune','EQ']],[]]
]){
 const [id,key,setup,tail,sm,tm]=x;
 for(const [style,combo,label,txt] of [['basic',varkaBasic,'обычная','E 2N5sE N2'],['short',varkaFast,'короткая','E N5sE N4sE N3']]){
  varkaRows.push(row('varka-durin-nicole-'+id+'-'+style,'Varka',['Durin','Nicole',key],'durin',white+'nicole skill,burst; '+setup+combo+tail,{Durin:1,Nicole:1,[key]:1},durinLink,'Варка: Дурин и '+key+' ('+label+')',[['Durin','EEQ'],['Nicole','EQ'],...sm,['Varka',txt],...tm],'Два базовых варианта комбо Varka Quick Guide. При TTDS Николь должна быть непосредственно перед Варкой.'))
 }
}
const lohenCombo='lohen skill,attack,charge,attack,charge; if .lohen.burst.ready { lohen burst; } else { lohen skill; } lohen '+Array(4).fill('attack,charge').join(',')+',skill,'+Array(5).fill('attack,charge').join(',')+',skill; '
const lohenLink='https://keqingmains.com/q/lohen-quickguide/'
const lohenRows=[
 row('lohen-durin-nicole-citlali','Lohen',['Durin','Nicole','Citlali'],'nicole','nicole skill,burst; citlali skill,burst; '+dark+lohenCombo,{Nicole:1,Citlali:1,Durin:1},lohenLink,'Лохен: Дурин, Николь, Ситлали',[['Nicole','EQ'],['Citlali','EQ'],['Durin','EN1Q'],['Lohen','E 2N1C E/Q 4N1C E 5N1C E']],'Средняя по сложности комбинация KQM, тёмный Дурин. В этом составе доля Дурина может оказаться выше.'),
 row('lohen-durin-nicole-xilonen','Lohen',['Durin','Nicole','Xilonen'],'nicole','nicole skill,burst; xilonen skill,attack:2; if .xilonen.burst.ready { xilonen burst; } '+dark+lohenCombo,{Nicole:1,Durin:1},lohenLink,'Лохен: Дурин, Николь, Шилонен',[['Nicole','EQ'],['Xilonen','EN2, Q по готовности'],['Durin','EN1Q'],['Lohen','E 2N1C E/Q 4N1C E 5N1C E']],'Средняя по сложности комбинация KQM, тёмный Дурин.'),
 row('lohen-durin-nicole-mona','Lohen',['Durin','Nicole','Mona'],'mona','mona skill; nicole skill,burst; '+dark+'mona burst,attack:4; '+lohenCombo,{Nicole:1,Durin:1,Mona:1},lohenLink,'Лохен: Дурин, Николь, Мона C4+',[['Mona','E'],['Nicole','EQ'],['Durin','EN1Q'],['Mona','QN4'],['Lohen','E 2N1C E/Q 4N1C E 5N1C E']],'Средняя по сложности комбинация KQM, тёмный Дурин; требуется Мона C4.',{requiresConstellations:{Mona:4}}),
 row('lohen-durin-nicole-sucrose','Lohen',['Durin','Nicole','Sucrose'],'nicole','nicole skill,burst; '+dark+'sucrose skill,dash,attack; '+lohenCombo,{Nicole:1,Durin:1},lohenLink,'Лохен: Дурин, Николь, Сахароза',[['Nicole','EQ'],['Durin','EN1Q'],['Sucrose','EDN1'],['Lohen','E 2N1C E/Q 4N1C E 5N1C E']],'Средняя по сложности комбинация KQM, тёмный Дурин.')
]
const albedoRow=row('albedo-columbina-mona-xilonen','Albedo',['Columbina','Mona','Xilonen'],'columbina','columbina skill,burst; albedo skill,attack; xilonen skill,attack:2,burst; mona burst,attack:3,skill,attack:3; xilonen skill,attack:2; albedo burst; '+Array(6).fill('if !.columbina.skill.ready { columbina attack:3,dash; } ').join(''),{Albedo:1,Columbina:1,Mona:1,Xilonen:1},'https://keqingmains.com/q/albedo-quickguide/','Альбедо: Коломбина, Мона и Шилонен',[['Columbina','EQ'],['Albedo','EN1'],['Xilonen','EN2Q'],['Mona','QN3EN3'],['Xilonen','EN2'],['Albedo','Q'],['Columbina','N3D повтор до E']],'Быстрая смена персонажей; порядок KQM.')
const flinsRow=row('flins-durin-columbina-ineffa','Flins',['Durin','Columbina','Ineffa'],'ineffa','if .ineffa.burst.ready { ineffa burst; } ineffa skill; columbina skill,burst; '+white+'flins skill,attack,skill,burst,attack:4,dash,attack:4,dash,attack:2,skill,burst,attack:4,dash,attack:5; ',{Flins:2,Durin:1,Columbina:1},durinLink,'Флинс: Дурин, Коломбина, Инеффа',[['Ineffa','Q по готовности, E'],['Columbina','EQ'],['Durin','EEQ'],['Flins','EN1E sQ 2N4D N2 E sQ N4D N5']],'Вариант KQM: две короткие Q Флинса C0, Q Коломбины для минимум 18 секунд.')
const varesaECP='varesa skill,charge,high_plunge; '
const varesaQ='if .varesa.burst.ready { varesa burst; } '
const varesaCombo=varesaECP+varesaQ+varesaECP+varesaECP+varesaQ+varesaECP+varesaECP+varesaQ+'varesa charge,high_plunge,charge,high_plunge; '
const vOpener='if i==0 { '+varesaECP+'} '
const varesaLink='https://keqingmains.com/q/varesa-quickguide/'
const varRows=[
 row('varesa-durin-nicole-iansan','Varesa',['Durin','Nicole','Iansan'],'varesa',vOpener+'nicole skill; '+white+'iansan skill,burst; '+varesaCombo,{Durin:1,Iansan:1},varesaLink,'Вареса: Дурин, Николь, Иансан',[['Varesa','ECP в первом круге'],['Nicole','E'],['Durin','EEQ'],['Iansan','EQ'],['Varesa','ECP (Q) 2[ECP ECP (Q)] 2CP']],'Короткие Q по готовности.'),
 row('varesa-durin-nicole-chevreuse','Varesa',['Durin','Nicole','Chevreuse'],'varesa',vOpener+'if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]; nicole skill; '+white+varesaCombo,{Durin:1},varesaLink,'Вареса: Дурин, Николь, Шеврёз',[['Varesa','ECP в первом круге'],['Chevreuse','Q по готовности hE'],['Nicole','E'],['Durin','EEQ'],['Varesa','ECP (Q) 2[ECP ECP (Q)] 2CP']],'Короткие Q по готовности.'),
 row('varesa-durin-iansan-xilonen','Varesa',['Durin','Iansan','Xilonen'],'varesa',vOpener+'xilonen skill; if .xilonen.burst.ready { xilonen burst; } xilonen attack:2; '+white+'iansan skill,burst; '+varesaCombo,{Durin:1,Iansan:1},varesaLink,'Вареса: Дурин, Иансан, Шилонен',[['Varesa','ECP в первом круге'],['Xilonen','E (Q) N2'],['Durin','EEQ'],['Iansan','EQ'],['Varesa','ECP (Q) 2[ECP ECP (Q)] 2CP']],'Короткие Q по готовности.'),
 row('varesa-durin-chev-fischl','Varesa',['Durin','Chevreuse','Fischl'],'fischl','if i==0 { fischl skill; } chevreuse burst,skill[hold=1]; '+white+oz+varesaECP+varesaECP+varesaQ+varesaECP+varesaECP+varesaQ+'varesa charge,high_plunge,charge,high_plunge; ',{Durin:1,Chevreuse:1},durinLink,'Вареса: Дурин, Шеврёз, Фишль',[['Fischl','E в первом круге'],['Chevreuse','Q hE'],['Durin','EEQ'],['Fischl','Q/E'],['Varesa','2[ECP ECP (Q)] 2CP']],'Комбо C0 из руководства Варесы.')
]
const wanderer='wanderer skill; '+Array(4).fill('wanderer attack:2,charge; ').join('')+'if .wanderer.burst.ready { wanderer burst; } '
const faruzan='faruzan skill,aim,burst; '
const wandererRows=[
 row('wanderer-faruzan-bennett-zhongli','Wanderer',['Faruzan','Bennett','Zhongli'],'zhongli','zhongli skill[hold=1],dash; '+faruzan+'bennett skill,burst; '+wanderer+'bennett skill; ',{Faruzan:1,Bennett:1},'https://keqingmains.com/q/wanderer-quickguide/','Странник: Чжун Ли, Фарузан, Беннет',[['Zhongli','hED'],['Faruzan','ECQ'],['Bennett','EQ'],['Wanderer','E 4N2C (Q)'],['Bennett','E']],'Пример KQM с Фарузан C2+.',{requiresConstellations:{Faruzan:2}}),
 row('wanderer-faruzan-bennett-mika','Wanderer',['Faruzan','Bennett','Mika'],'faruzan',faruzan+'mika skill; if .mika.burst.ready { mika burst; } bennett skill,burst; '+wanderer+'bennett skill; ',{Faruzan:1,Bennett:1},'https://keqingmains.com/q/wanderer-quickguide/','Странник: Мика, Фарузан, Беннет',[['Faruzan','ECQ'],['Mika','E (Q)'],['Bennett','EQ'],['Wanderer','E 4N2C (Q)'],['Bennett','E']],'Пример KQM с Фарузан C2+.',{requiresConstellations:{Faruzan:2}}),
 row('wanderer-faruzan-bennett-thoma','Wanderer',['Faruzan','Bennett','Thoma'],'faruzan',faruzan+'thoma skill,burst; bennett skill,burst; '+wanderer+'bennett skill; ',{Faruzan:1,Bennett:1,Thoma:1},'https://keqingmains.com/q/wanderer-quickguide/','Странник: Тома C6, Фарузан, Беннет',[['Faruzan','ECQ'],['Thoma','EQ'],['Bennett','EQ'],['Wanderer','E 4N2C (Q)'],['Bennett','E']],'Пример KQM с Фарузан C2+ и Тома C6.',{requiresConstellations:{Faruzan:2,Thoma:6}})
]
const mizuki='yumemizukimizuki skill; if .yumemizukimizuki.burst.ready { yumemizukimizuki burst; } wait(180); wait(180); wait(120); '
const traveler='travelercryo skill; if i>0 { travelercryo attack,charge,burst; } '
const mzLink='https://keqingmains.com/q/mizuki-quickguide/'
// Exact KQM Mizuki team example (https://keqingmains.com/q/mizuki-quickguide/).
// GameWith (2026-11-16, https://gamewith.net/genshin-impact/article/show/52315)
// independently confirms the four-unit Swirl/Conduct combination; its four-Yae-E
// instruction is not used. KQM Qiqi's guide discusses Q on each rotation at C6
// for Stellar-Conduct; in shorter fights Q by readiness is a distinct option.
const mzYaeQiqiStart='yaemiko skill:3; odette skill:2; qiqi skill; '
const mzYaeQiqiTail='if .yumemizukimizuki.burst.ready { yumemizukimizuki burst; } yumemizukimizuki skill; wait(180); wait(180); wait(180); wait(60); '
const mzYaeQiqiTeam=['Odette','YaeMiko','Qiqi']
const mzYaeQiqiMoves=q=>[['YaeMiko','EEE'],['Odette','EE'],['Qiqi',q],['YumemizukiMizuki','(Q) E, полное окно парения']]
const mzYaeQiqiDesc='KQM: Звёздное рассеивание и сверхпроводимость, Яэ даёт внеполевой урон. Ульта Ци Ци рекомендована при C6; бонусы и DPS рассчитываются по фактической экипировке. Длительность парения и отложенного вихря учтена в расчёте, кадры не измерялись в игре. Расчёт предполагает завершённые задания Witch’s Revelation у Мидзуки, Ци Ци и Яэ Мико; GOOD не содержит состояние этих заданий.'
const mzRows=[
  row('mizuki-odette-yae-qiqi','YumemizukiMizuki',mzYaeQiqiTeam,'yaemiko',mzYaeQiqiStart+mzYaeQiqiTail,{},mzLink,'Мидзуки: Яэ Мико, Одетта и Ци Ци',mzYaeQiqiMoves('E'),mzYaeQiqiDesc,{settleFrames:180}),
  row('mizuki-odette-yae-qiqi-c6-ready','YumemizukiMizuki',mzYaeQiqiTeam,'yaemiko',mzYaeQiqiStart+'if .qiqi.burst.ready { qiqi burst; } '+mzYaeQiqiTail,{},mzLink,'Мидзуки: Яэ, Одетта, Ци Ци C6 — Q по готовности',mzYaeQiqiMoves('E (Q по готовности)'),mzYaeQiqiDesc+' Для непрерывного урона на коротком цикле Q Ци Ци используется только если готова.',{requiresConstellations:{Qiqi:6},settleFrames:180,gearCoverage:'all-drafts'}),
  row('mizuki-odette-yae-qiqi-c6-burst','YumemizukiMizuki',mzYaeQiqiTeam,'yaemiko',mzYaeQiqiStart+'qiqi burst; '+mzYaeQiqiTail,{Qiqi:1},mzLink,'Мидзуки: Яэ, Одетта, Ци Ци C6 — Q каждый круг',mzYaeQiqiMoves('EQ'),mzYaeQiqiDesc+' Вариант обязательной Q Ци Ци каждый цикл по её гайду KQM: https://keqingmains.com/q/qiqi-quickguide/. Требуется подтверждённая энергия на каждом круге; длительность ожидания входит в DPS.',{requiresConstellations:{Qiqi:6},settleFrames:180,gearCoverage:'all-drafts'}),
  row('mizuki-odette-traveler-sucrose','YumemizukiMizuki',['Odette','TravelerCryo','Sucrose'],'odette','odette skill:2; sucrose attack,skill,dash; if .sucrose.burst.ready { sucrose burst; } '+traveler+mizuki,{},mzLink,'Мидзуки: Звёздное рассеивание, Сахароза',[['Odette','EE'],['Sucrose','N1ED(Q)'],['TravelerCryo','E; со второго круга EN1CQ'],['YumemizukiMizuki','E(Q), удержание поля']],'KQM: после E Мидзуки остаётся на поле; ожидание отражает окно навыка, не время реального боя.'),
  row('mizuki-odette-traveler-faruzan','YumemizukiMizuki',['Odette','TravelerCryo','Faruzan'],'odette','odette skill:2; if .faruzan.burst.ready { faruzan burst; } else { faruzan skill,aim; } '+traveler+mizuki,{},mzLink,'Мидзуки: Звёздное рассеивание, Фарузан',[['Odette','EE'],['Faruzan','Q или EC'],['TravelerCryo','E; со второго круга EN1CQ'],['YumemizukiMizuki','E(Q), удержание поля']],'Фарузан C6 рекомендована KQM.',{requiresConstellations:{Faruzan:6}}),
  // KQM Mizuki Quick Guide, Example Teams: invert Odette and Traveler when
  // Odette is better invested; remaining support/carry instructions unchanged.
  row('mizuki-traveler-faruzan-odette','YumemizukiMizuki',['Odette','TravelerCryo','Faruzan'],'travelercryo',traveler+'if .faruzan.burst.ready { faruzan burst; } else { faruzan skill,aim; } odette skill:2; '+mizuki,{},mzLink,'Мидзуки: Крио Путешественник перед Одеттой',[['TravelerCryo','E; со второго круга EN1CQ'],['Faruzan','Q или EC'],['Odette','EE'],['YumemizukiMizuki','E(Q), удержание поля']],'KQM: отдельная последовательность для лучше прокачанной Одетты. Перед её E сначала Крио Путешественник и Фарузан, чтобы получить доступные баффы. Исходный порядок также остаётся доступен.',{requiresConstellations:{Faruzan:6},gearCoverage:'all-drafts'}),
  row('mizuki-odette-traveler-diona','YumemizukiMizuki',['Odette','TravelerCryo','Diona'],'odette','odette skill:2; diona skill[hold=1]; if .diona.burst.ready { diona burst; } '+traveler+mizuki,{},mzLink,'Мидзуки: Диона C6',[['Odette','EE'],['Diona','hE (Q)'],['TravelerCryo','E; со второго круга EN1CQ'],['YumemizukiMizuki','E(Q), удержание поля']],'Источник требует Диона C6.',{requiresConstellations:{Diona:6}}),
  row('mizuki-odette-traveler-qiqi','YumemizukiMizuki',['Odette','TravelerCryo','Qiqi'],'qiqi','qiqi skill; odette skill:2; '+traveler+mizuki,{},mzLink,'Мидзуки: Ци Ци, Одетта, Путешественник',[['Qiqi','E'],['Odette','EE'],['TravelerCryo','E; со второго круга EN1CQ'],['YumemizukiMizuki','E(Q), удержание поля']],'Последовательность KQM.'),
  row('mizuki-odette-traveler-lanyan','YumemizukiMizuki',['Odette','TravelerCryo','LanYan'],'odette','odette skill:2; lanyan skill:2; '+traveler+mizuki,{},mzLink,'Мидзуки: Лань Янь, Одетта, Путешественник',[['Odette','EE'],['LanYan','EE'],['TravelerCryo','E; со второго круга EN1CQ'],['YumemizukiMizuki','E(Q), удержание поля']],'Последовательность KQM.'),
  row('mizuki-odette-traveler-zhongli','YumemizukiMizuki',['Odette','TravelerCryo','Zhongli'],'odette','odette skill:2; zhongli skill[hold=1],dash; '+traveler+mizuki,{},mzLink,'Мидзуки: Чжун Ли, Одетта, Путешественник',[['Odette','EE'],['Zhongli','hED'],['TravelerCryo','E; со второго круга EN1CQ'],['YumemizukiMizuki','E(Q), удержание поля']],'Последовательность KQM.')
]
const lyney='lyney aim:2; if .lyney.burst.ready { lyney burst,skill; } lyney aim:2,skill; '
const lyneyRows=[
 row('lyney-durin-bennett-kazuha','Lyney',['Durin','Bennett','KaedeharaKazuha'],'durin','durin skill,burst,skill; bennett skill,burst; kaedeharakazuha skill[hold=1],high_plunge,burst; '+lyney,{Durin:1,Bennett:1,KaedeharaKazuha:1},kazuLink,'Лини: Дурин, Беннет, Кадзуха',[['Durin','EQE (White)'],['Bennett','EQ'],['KaedeharaKazuha','hEPQ'],['Lyney','2A (QE cancel) 2A E']],'Q раньше для окна VV, по KQM.'),
 row('lyney-durin-nicole-kazuha','Lyney',['Durin','Nicole','KaedeharaKazuha'],'nicole','nicole skill,burst; durin skill,burst,skill; kaedeharakazuha skill[hold=1],high_plunge,burst; '+lyney,{Durin:1,Nicole:1,KaedeharaKazuha:1},kazuLink,'Лини: Дурин, Николь, Кадзуха',[['Nicole','EQ'],['Durin','EQE (White)'],['KaedeharaKazuha','hEPQ'],['Lyney','2A (QE cancel) 2A E']],'Q раньше для окна VV, по KQM.')
]
const raid='raidenshogun burst,attack:4,charge,attack:4,charge,attack:2,charge; '
const raidRow=row('raiden-durin-chev-fischl','RaidenShogun',['Durin','Chevreuse','Fischl'],'raidenshogun','raidenshogun skill; chevreuse burst,skill[hold=1]; '+white+'fischl attack:2,burst; '+raid+'if i==0 { fischl skill; } ',{RaidenShogun:1,Durin:1,Chevreuse:1,Fischl:1},durinLink,'Райдэн: Дурин, Шеврёз, Фишль',[['RaidenShogun','E'],['Chevreuse','Q hE'],['Durin','EEQ'],['Fischl','N2Q'],['RaidenShogun','Q 2N4C N2C'],['Fischl','E через круг']],'Простой комбо-вариант Райдэн из KQM.')
const heizouRow=row('heizou-faruzan-bennett-xiangling','ShikanoinHeizou',['Faruzan','Bennett','Xiangling'],'faruzan','faruzan burst; bennett skill,burst; shikanoinheizou attack,skill; bennett skill; xiangling burst; bennett skill; xiangling swap; if .xiangling.skill.ready { xiangling skill; } shikanoinheizou attack,charge,burst,skill,attack,charge; bennett skill; xiangling swap; ',{Faruzan:1,Bennett:1,Xiangling:1},'https://keqingmains.com/heizou/','Хэйдзо: Фарузан, Беннет, Сян Лин',[['Faruzan','Q'],['Bennett','EQ'],['ShikanoinHeizou','N1E'],['Bennett','E'],['Xiangling','Q'],['Bennett','E'],['Xiangling','поймать частицы, E по готовности'],['ShikanoinHeizou','N1CQEN1C'],['Bennett','E'],['Xiangling','поймать частицы']],'KQM quickswap; роль DD определяется результатом симуляции.')
export const crossCharacterRows=[...arleRows,...neuvRows,noelleRow,...keqRows,naviaRow,...arleKazuRows,...kleeRows,...varkaRows,...lohenRows,albedoRow,flinsRow,...varRows,...wandererRows,...mzRows,...lyneyRows,raidRow,heizouRow]
export const neferValeriyRows=[{
 id:'guide-cross-nefer-valeriy-c2',carry:'Nefer',role:'main',members:['Nefer','Lauma','Columbina','Valeriy'],active:'lauma',distance:2.4,
 body:'if .lauma.burst.ready { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } columbina skill; if .columbina.burst.ready { columbina burst; } valeriy skill; nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if .nefer.burst.ready { nefer burst; } delay(18);',
 requiresConstellations:{Valeriy:2},link:'https://mobalytics.gg/genshin-impact/characters/valeriy-build-guide',author:'Mobalytics / KQM TCL',
 title:'Нефер: Валерий C2 (щит и МС)',description:'Состав Mobalytics, адаптация уже имеющегося комбо Нефер. Валерий использует только E; его C2 даёт 100 МС на 18 секунд (KQM TCL). Q Валерия не моделируем из-за непроверенной механики. Активация Инструктора не гарантирована.',
 moves:[['Lauma','Q по готовности, E/hE'],['Columbina','E, Q по готовности'],['Valeriy','E'],['Nefer','E 3CD E 2CD C, Q по готовности']]
}]

export const lanYanRows=[{
 id:'guide-cross-lanyan-faruzan-bennett-furina-ready-second-e',carry:'LanYan',role:'main',members:['LanYan','Faruzan','Bennett','Furina'],active:'furina',distance:2.4,
 body:'furina skill,dash,burst; bennett skill,burst; faruzan skill,burst; lanyan skill,attack; faruzan aim:2,skill; phase=0; if .lanyan.skill.ready { lanyan skill,attack; phase=1; } lanyan burst; bennett skill; faruzan aim:2; if phase==0 { faruzan skill,aim:2; }',
 requiresConstellations:{LanYan:6},chooserSourceOnly:true,requiredBursts:{Bennett:1,Faruzan:1,Furina:1,LanYan:1},
 link:'https://keqingmains.com/q/lan-yan-quickguide/#Anemo_DPS_Support_/_Quickswap_DPS',author:'KQM Guide',
 title:'Лань Янь C6: Фарузан, Беннет и Фурина',description:'Быстрая смена: вторая E только по готовности, иначе дополнительная E и два заряженных выстрела Фарузан. Проверено с Сахарными мемуарами R5; экипировка выбирается из инвентаря и готовность навыка не предполагается.',
 moves:[['Furina','EDQ'],['Bennett','EQ'],['Faruzan','EQ'],['LanYan','EN1'],['Faruzan','2A E'],['LanYan','E N1 по готовности, Q'],['Bennett','E'],['Faruzan','2A; если второй E Лань Янь нет, E 2A']]
}]
