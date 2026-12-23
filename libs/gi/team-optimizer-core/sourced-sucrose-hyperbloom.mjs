// KQM's authored single-target core, no alternative slot inference.
// Beidou's Q bounces on enemies only; Sucrose's Electro Swirls can hit seeds.
// The adapter must still prove who led via native personal damage attribution.
const members = ['Sucrose','TravelerDendro','Xingqiu','Beidou']
export const sucroseHyperbloomSourceRows = [{
 id:'sucrose-dendro-traveler-xq-beidou-n4',carry:'Sucrose',role:'main',members,
 active:'xingqiu',distance:2.4,settleFrames:75,
 title:'Сахароза: Вегетация с Путешественником, Син Цю и Бэй Доу',
 link:'https://keqingmains.com/q/sucrose-quickguide/#Hyperbloom',
 author:'KQM, Sucrose Quick Guide, вариант N4',
 requiredBursts:{TravelerDendro:1,Xingqiu:1,Beidou:1},
 body:[
   'if .xingqiu.skill.ready { xingqiu skill,dash; }',
   'if .xingqiu.burst.ready { xingqiu burst; } xingqiu attack;',
   'if .travelerdendro.skill.ready { travelerdendro skill; }',
   'if .travelerdendro.burst.ready { travelerdendro burst,dash; } travelerdendro attack;',
   'if .beidou.skill.ready { beidou skill; for let pickup=0; pickup<32; pickup=pickup+1 { if .beidou.energy>=.beidou.energymax { break; } wait(4); } } if .beidou.burst.ready { beidou burst; }',
   'if .sucrose.skill.ready { sucrose skill,dash; } if .sucrose.burst.ready { sucrose burst; }',
   'for let n=0; n<4; n=n+1 { sucrose attack:4; } if .travelerdendro.skill.ready && .travelerdendro.energy<.travelerdendro.energymax { travelerdendro skill,attack:2; } for let n=0; n<4; n=n+1 { sucrose attack:4; }',
 ].join(' '),
 moves:[['Xingqiu','E, рывок, Q, N1'],['TravelerDendro','E, Q, рывок, N1; при нехватке энергии ещё E, N2 в середине ротации'],
   ['Beidou','E, собрать частицы при нехватке энергии, Q'],['Sucrose','E, рывок, Q если готова, 4×N4 до смены и 4×N4 после']],
}]
