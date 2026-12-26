// Exact team orders adapted from KQM and existing verified personal carry scripts.
const a=(actor,actions)=>`${actor} ${actions}; `;
const ready=(actor,kind,actions=kind)=>`if .${actor}.${kind}.ready { ${a(actor,actions)}} `;
const e=(actor,actions)=>ready(actor,'skill',actions),q=actor=>ready(actor,'burst');
const waitE=(actor)=>[60,90,120].map(n=>`if !.${actor}.skill.ready { wait(${n}); } `).join('');
const guide=(path)=>`https://keqingmains.com/${path}`;
const row=(id,members,active,link,title,body,moves,requiredBursts,extras={})=>({id:`guide-low-${id}`,carry:members[0],role:'main',members,active,link,author:'KQM Guide',title,body,moves,distance:2.4,requiredBursts,...extras});
const vpair=a('vesna','attack,charge,attack,charge');
const vesna='if .vesna.skill.ready { vesna skill:3; '+ 'if .vesna.burst.ready { vesna burst,skill; } else { '+vpair+e('vesna')+'} '+vpair+e('vesna')+vpair+e('vesna')+'} delay(90); ';
const vesnaMoves=['Vesna','E E E; Q/E or N1C twice, then N1C pairs and enhanced E'];
const diona=e('diona','skill[hold=1]')+q('diona');
const waitQ=(actor)=>[80,120].map(n=>'if !.'+actor+'.burst.ready { wait('+n+'); } ').join('');
const odette=e('odette','skill:2');
const ifa=waitE('ifa')+'if .ifa.skill.ready { ifa skill,charge:10,charge:3; '+q('ifa')+'} ';
export const lowCoverageRows=Object.freeze([
row('linnea-columbina-illuga-gorou',['Linnea','Columbina','Illuga','Gorou'],'linnea',guide('q/illuga-quickguide/#Example_Teams'),'Линнея: Коломбина, Иллуги и Горо C6',e('linnea')+e('columbina')+'if .columbina.burst.ready { columbina burst; } else { linnea aim; } '+e('gorou')+q('gorou')+e('illuga')+q('illuga')+a('linnea','aim:3')+waitE('gorou')+e('gorou')+a('linnea','aim:5'),[['Linnea','E'],['Columbina','E, Q when ready'],['Linnea','C if no Columbina Q'],['Gorou','EQ'],['Illuga','EQ'],['Linnea','3 Charged Shots'],['Gorou','E'],['Linnea','5 Charged Shots']],{Illuga:1,Gorou:1},{requiresConstellations:{Gorou:6}}),
row('vesna-odette-diona-faruzan',['Vesna','Odette','Diona','Faruzan'],'diona',guide('q/diona-quickguide/'),'Весна: Одетта, Диона C6, Фарузан C6',waitE('vesna')+waitQ('faruzan')+'if i==0 { '+q('odette')+'} '+q('faruzan')+odette+diona+vesna,[['Odette','Q first rotation only for Cryo aura'],['Faruzan','Q'],['Odette','EE'],['Diona','hEQ when ready'],vesnaMoves],{Faruzan:1,Diona:1},{requiresConstellations:{Diona:6,Faruzan:6}}),
row('vesna-odette-diona-vodyanitsa',['Vesna','Odette','Diona','Vodyanitsa'],'vodyanitsa',guide('q/diona-quickguide/'),'Весна: Одетта, Диона C6, Водяница',waitE('vodyanitsa')+e('vodyanitsa')+e('odette')+q('odette')+diona+vesna,[['Vodyanitsa','E'],['Odette','E, Q when ready'],['Diona','hE, Q when ready'],vesnaMoves],{},{requiresConstellations:{Diona:6}}),
row('ifa-furina-ororon-sayu',['Ifa','Furina','Ororon','Sayu'],'furina',guide('q/ifa-quickguide/'),'Ифа: Фурина, Оророн и Саю',e('furina','skill,dash')+q('furina')+e('ororon')+q('ororon')+e('sayu','skill[short_hold=1]')+waitQ('sayu')+q('sayu')+ifa+e('sayu','skill[short_hold=1]'),[['Furina','EDQ'],['Ororon','EQ'],['Sayu','short hold E Q'],['Ifa','E 13 Tonicshots, Q when ready'],['Sayu','short hold E when ready']],{Furina:1,Ororon:1,Sayu:1}),
row('heizou-faruzan-bennett-xiangling',['ShikanoinHeizou','Faruzan','Bennett','Xiangling'],'faruzan',guide('heizou/'),'Хэйдзо: Фарузан, Беннет и Сян Лин',waitQ('faruzan')+q('faruzan')+e('bennett')+q('bennett')+a('shikanoinheizou','attack')+'if !.shikanoinheizou.skill.ready { wait(90); } '+e('shikanoinheizou')+e('bennett')+q('xiangling')+e('bennett')+a('xiangling','attack:2')+a('shikanoinheizou','attack,charge')+q('shikanoinheizou')+waitE('shikanoinheizou')+e('shikanoinheizou')+a('shikanoinheizou','attack,charge')+e('bennett')+a('xiangling','attack:2')+e('xiangling'),[['Faruzan','Q'],['Bennett','EQ'],['ShikanoinHeizou','N1 E'],['Bennett','E'],['Xiangling','Q'],['Bennett','E'],['Xiangling','N2 catch'],['ShikanoinHeizou','N1C Q E N1C'],['Bennett','E'],['Xiangling','N2 catch; E when ready']],{Faruzan:1,Bennett:1,Xiangling:1,ShikanoinHeizou:1},{requiresConstellations:{Faruzan:6}}),
]);


