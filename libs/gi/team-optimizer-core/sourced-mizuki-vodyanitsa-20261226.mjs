const guide='https://keqingmains.com/q/vodyanitsa-quickguide/#Stellar_Swirl_Teams'
const dionaGuide='https://keqingmains.com/q/diona-quickguide/'
const mizukiGuide='https://keqingmains.com/q/mizuki-quickguide/'
const prydwen='https://www.prydwen.gg/genshin-impact/characters/yumemizuki-mizuki'
const alt='(i==1 || i==3 || i==5 || i==7 || i==9 || i==11)'
const v='vodyanitsa skill; '
const o='if '+alt+' && .odette.burst.ready { odette burst,skill; } else { odette skill:2; } '
const oSingle='odette skill; if '+alt+' && .odette.burst.ready { odette burst; } '
const t='travelercryo skill; if i>0 { travelercryo attack,charge,burst; } '
const d='diona skill[hold=1]; if '+alt+' && .diona.burst.ready { diona burst; } '
const suc='sucrose attack,skill,dash; if .sucrose.burst.ready { sucrose burst; } '
const mz='yumemizukimizuki skill; phase=0; if .yumemizukimizuki.burst.ready { yumemizukimizuki burst; phase=1; } wait(180); wait(180); wait(120); if phase==0 { wait(120); } '
const mzStep=['YumemizukiMizuki','E, Q по готовности, окно навыка до завершения']
const sourceCaveat='Гид KQM: Водяница накладывает Гидро и может снимать Крио-ауру с незамораживаемых врагов. Два Крио персонажа поддерживают Звёздное рассеивание. Время удержания поля адаптировано к текущему нативному движку; не измерение в игре.'
const row=(id,team,active,link,title,body,moves,description=sourceCaveat,extra={})=>({id:'guide-mizuki-vodya-'+id,carry:'YumemizukiMizuki',role:'main',members:['YumemizukiMizuki',...team],active,body,moves,link,author:link===prydwen?'Prydwen TC Guide':'KQM Guide',title,description,distance:2.4,...extra})
export const mizukiVodyanitsaRows=[
 row('odette-traveler',['Vodyanitsa','Odette','TravelerCryo'],'vodyanitsa',guide,'Мидзуки: Водяница, Одетта и Крио Путешественник',v+o+t+mz,[['Vodyanitsa','E'],['Odette','EE или QE через круг при готовности'],['TravelerCryo','E; со второго круга EN1CQ'],mzStep],sourceCaveat,{requiredBursts:{TravelerCryo:0.75}}),
 row('odette-diona',['Vodyanitsa','Odette','Diona'],'vodyanitsa',dionaGuide,'Мидзуки: Водяница, Одетта и Диона C6',v+oSingle+d+mz,[['Vodyanitsa','E'],['Odette','E (Q через круг)'],['Diona','hE (Q через круг)'],mzStep],sourceCaveat,{requiresConstellations:{Diona:6}}),
 row('odette-diona-enhanced',['Vodyanitsa','Odette','Diona'],'vodyanitsa',guide,'Мидзуки: Водяница, Одетта и Диона C6 — усиленный E Одетты',v+o+d+mz,[['Vodyanitsa','E'],['Odette','EE или QE через круг'],['Diona','hE (Q через круг)'],mzStep],sourceCaveat+' Вариант для усиленного E Одетты из руководства Водяницы, порядок поддержки из руководства Дионы: '+dionaGuide,{requiresConstellations:{Diona:6}}),
 row('traveler-diona',['Vodyanitsa','TravelerCryo','Diona'],'diona',guide,'Мидзуки: Водяница, Крио Путешественник и Диона',d+v+'travelercryo skill; if i>0 { travelercryo attack,charge; } travelercryo burst; '+mz,[['Diona','hE (Q через круг)'],['Vodyanitsa','E'],['TravelerCryo','EQ, N1C со второго круга'],mzStep],sourceCaveat,{requiredBursts:{TravelerCryo:1}}),
 row('odette-traveler-prydwen',['Vodyanitsa','Odette','TravelerCryo'],'travelercryo',prydwen,'Мидзуки: Водяница, Одетта и Крио Путешественник — Путешественник в конце', 'if i==0 { travelercryo skill; } odette skill:2; '+v+mz+'travelercryo skill,attack,charge,burst; ',[['TravelerCryo','E только первый круг'],['Odette','EE'],['Vodyanitsa','E'],mzStep,['TravelerCryo','EN1CQ']], 'Prydwen: порядок источника из варианта 7.1 (~17,5 с на сборке автора). Реальная длительность рассчитывается отдельно симулятором, не фиксирована.',{requiredBursts:{TravelerCryo:1}}),
 row('other-odette-diona-sucrose',['Odette','Diona','Sucrose'],'diona',mizukiGuide,'Мидзуки: Одетта, Диона C6, Сахароза',d+suc+'odette skill:2; '+mz,[['Diona','hE (Q через круг)'],['Sucrose','N1ED (Q)'],['Odette','EE'],mzStep],'Точный порядок из гайда Мидзуки; Q необязательны.',{requiresConstellations:{Diona:6}}),
 row('other-traveler-diona-sucrose',['TravelerCryo','Diona','Sucrose'],'diona',mizukiGuide,'Мидзуки: Крио Путешественник, Диона C6, Сахароза',d+suc+'travelercryo skill; if i>0 { travelercryo attack,charge; } travelercryo burst; '+mz,[['Diona','hE (Q через круг)'],['Sucrose','N1ED (Q)'],['TravelerCryo','E; N1C со второго круга; Q'],mzStep],'Точный порядок из гайда Мидзуки.',{requiresConstellations:{Diona:6},requiredBursts:{TravelerCryo:1}}),
 row('other-traveler-qiqi-sucrose',['TravelerCryo','Qiqi','Sucrose'],'qiqi',mizukiGuide,'Мидзуки: Крио Путешественник, Ци Ци, Сахароза','qiqi skill; '+suc+'travelercryo skill; if i>0 { travelercryo attack,charge; } travelercryo burst; '+mz,[['Qiqi','E'],['Sucrose','N1ED (Q)'],['TravelerCryo','E; N1C со второго круга; Q'],mzStep],'Точный порядок из гайда Мидзуки.',{requiredBursts:{TravelerCryo:1}}),
 row('other-odette-diona-faruzan',['Odette','Diona','Faruzan'],'odette',dionaGuide,'Мидзуки: Одетта, Диона C6, Фарузан C6','if i==0 && .odette.burst.ready { odette burst; } if .faruzan.burst.ready { faruzan burst; } else { faruzan skill,aim; } odette skill:2; '+d+mz,[['Odette','Q в первом круге, если готова'],['Faruzan','Q или EC'],['Odette','EE'],['Diona','hE (Q через круг)'],mzStep],'KQM: требуется две C6 поддержки.',{requiresConstellations:{Diona:6,Faruzan:6}})
 ,
 row('odette-qiqi',['Vodyanitsa','Odette','Qiqi'],'vodyanitsa',guide,'Мидзуки: Водяница, Одетта, Ци Ци',v+o+'if .qiqi.skill.ready { qiqi skill; } '+mz,[['Vodyanitsa','E'],['Odette','EE/QE'],['Qiqi','E по готовности'],mzStep],sourceCaveat+' Ци Ци перечислена в этом гайде как Крио-поддержка. Порядок адаптирован из состава с Диона C6, без обязательной Q.'),
 row('odette-escoffier',['Vodyanitsa','Odette','Escoffier'],'vodyanitsa',guide,'Мидзуки: Водяница, Одетта, Эскофье',v+o+'escoffier skill; if .escoffier.burst.ready { escoffier burst; } '+mz,[['Vodyanitsa','E'],['Odette','EE/QE'],['Escoffier','E (Q)'],mzStep],sourceCaveat+' Эскофье указана в списке Крио-поддержек; последовательность адаптирована.'),
 row('odette-layla',['Vodyanitsa','Odette','Layla'],'vodyanitsa',guide,'Мидзуки: Водяница, Одетта, Лайла',v+o+'layla skill; if .layla.burst.ready { layla burst; } '+mz,[['Vodyanitsa','E'],['Odette','EE/QE'],['Layla','E (Q)'],mzStep],sourceCaveat+' Лайла указана в списке Крио-поддержек; последовательность адаптирована.'),
 row('odette-rosaria',['Vodyanitsa','Odette','Rosaria'],'vodyanitsa',guide,'Мидзуки: Водяница, Одетта, Розария',v+o+'rosaria skill,burst; '+mz,[['Vodyanitsa','E'],['Odette','EE/QE'],['Rosaria','EQ'],mzStep],sourceCaveat+' Розария указана в списке Крио-поддержек; последовательность адаптирована.',{requiredBursts:{Rosaria:1}}),
 row('odette-citlali',['Vodyanitsa','Odette','Citlali'],'vodyanitsa',guide,'Мидзуки: Водяница, Одетта, Ситлали',v+o+'citlali skill,burst; '+mz,[['Vodyanitsa','E'],['Odette','EE/QE'],['Citlali','EQ'],mzStep],sourceCaveat+' Ситлали указана в списке Крио-поддержек; последовательность адаптирована.',{requiredBursts:{Citlali:1}})

]

// The exact KQM-adapted Vodyanitsa/Odette source deliberately uses only E
// in round 1, then N1C+Q in every following round. 0.75 is the nominal
// four-round policy used by gear planning; qualify the actual window.
export function mizukiTravelerWindowBursts(profile,rounds,bursts=profile?.requiredBursts){
 if(!Number.isInteger(rounds)||rounds<2||rounds>12||bursts?.TravelerCryo!==0.75)return bursts
 const source=mizukiVodyanitsaRows.find(r=>r.id==='guide-mizuki-vodya-odette-traveler')
 if(!source||![profile?.id,profile?.baseId].includes('source-'+source.id)||profile.body!==source.body||
    !Array.isArray(profile.members)||profile.members.length!==4||!source.members.every(k=>profile.members.includes(k)))return bursts
 return {...bursts,TravelerCryo:(rounds-1)/rounds}
}
