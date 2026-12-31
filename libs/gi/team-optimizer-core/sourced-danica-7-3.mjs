// 7.3 gameplay facts, independently normalized and tested; no source build/stat templates.
// Guides: GameWith #78431, KQM Sandrone/C0-C1; community fifth-Purge handoff by Seyanne.
// C2 first-entry charged conversion is corroborated by HoYoWiki Danica C2.
export const danicaGameWith='https://gamewith.net/genshin-impact/article/show/78431'
export const danicaCleanerSource='https://www.reddit.com/r/DanicaMainsGI/comments/1ympx36/dps_danica_with_offfield_res_shred/'
const d='Danica',o='Odette',y='YaeMiko'
const opener=(delayed)=>'if i==0 && .danica.cons>=2 { danica charge; } else { '+(delayed?'if i>0 { danica skill; } ':'')+'danica skill,attack:4,skill; } '
const rest='danica burst,skill,attack:2,skill,attack,skill,attack'
const starts=[d,'На C0–1: E, четыре обычные, особая E. На C2+ только при первом входе: удержать обычную сразу после автоматической защиты.']
const cls={carry:d,role:'main',active:'odette',distance:2.1,settleFrames:0,requiredBursts:{Danica:1},chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts'}
const caveat='Расчёт версии 7.3: кадры, частицы и часть множителей Даники в симуляторе оценочные. Кто нанёс больше урона, определяется после расчёта на твоих вещах.'
export const danica73Rows=Object.freeze([
 {...cls,id:'danica-cleaner-deferred-purge-odette-yae-escoffier',members:[d,o,y,'Escoffier'],author:'Seyanne · r/DanicaMainsGI, версия 7.3',link:danicaCleanerSource,
  title:'Даника: пятая особая E после окна Одетты, Яэ и Эскофье',
  body:'odette skill:2; yaemiko skill:3; escoffier skill; '+opener(true)+rest+';',
  moves:[[o,'Две E'],[y,'Три E'],['Escoffier','E'],starts,[d,'После Q: особая E, две обычные → E, обычная → E, обычная. Пятую E перенести на следующий выход, затем поставить новый якорь.']],
  description:'Источник подтверждает порядок героев и перенос пятого удара. Для расчёта взяты только навыки саппортов, без их необязательных ульт. '+caveat},
 {...cls,id:'danica-cleaner-odette-yae-diona',members:[d,o,y,'Diona'],active:'diona',author:'GameWith · Best Teams for Danica, версия 7.3',link:danicaGameWith,
  title:'Даника с Дионой, Одеттой и Яэ: полное окно атак',
  body:'diona skill[hold=1]; if .diona.burst.ready { diona burst; } odette skill:2; yaemiko skill:3; if .yaemiko.burst.ready { yaemiko burst; } '+opener(false)+rest+',skill;',
  moves:[['Diona','Удержать E; Q по готовности'],[o,'Две E'],[y,'Три E; Q по готовности'],starts,[d,'Q, особая E, две обычные → E, обычная → E, обычная → E; пятая особая E завершает окно.']],
  description:'На поле Даника в форме Уборщицы. Полное окно с пятым ударом до смены героя; щит даёт Диона. '+caveat},
 {id:'sandrone-odette-yae-danica-guard',carry:'Sandrone',role:'main',members:['Sandrone',d,y,o],active:'odette',distance:2.1,settleFrames:0,requiredBursts:{Danica:1},gearCoverage:'all-drafts',
  author:'GameWith · Cryo On-Field Stellar-Conduct; KQM · Sandrone, Combos',link:danicaGameWith,title:'Сандроне с Яэ Мико, Одеттой и Даникой-защитницей',
  body:'odette skill:2; yaemiko skill:3; if .yaemiko.burst.ready { yaemiko burst; } if i==0 { danica skill; } sandrone skill; if .sandrone.cons>=1 { sandrone charge,skill; } else { sandrone charge[frames=181],skill; } if .sandrone.burst.ready { sandrone burst; } if .sandrone.cons>=1 { sandrone charge,skill; } else { sandrone charge[frames=181],skill,charge[frames=181],skill; } danica burst;',
  moves:[[o,'Две E'],[y,'Три E; Q по готовности'],[d,'В первом круге E: поставить якорь'],['Sandrone','E, чередовать заряженную и E (три серии на C0, две на C1+); Q между сериями по готовности'],[d,'Вернуться с полной волей для автоматической защиты, затем Q']],
  description:'Порядок поддержки по GameWith; число серий заряженных атак уточнено по KQM. На С0 удержание смоделировано без кадровой отмены. '+caveat}
])
