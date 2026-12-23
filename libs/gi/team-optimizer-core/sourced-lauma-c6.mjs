// Exact KQM "Nilou — Xingqiu — Baizhu" on-field variant. C6 makes Lauma's
// normal attacks deal Lunar-Bloom damage while Pale Hymn stacks remain.
// This does not grant a constellation, invent a proc, or change other Lauma roles.
const members = ['Lauma','Nilou','Xingqiu','Baizhu']
export const laumaC6SourceRows = [{
 id:'lauma-c6-baizhu-nilou-xq',carry:'Lauma',role:'main',members,
 active:'lauma',chooserSourceOnly:true,requiresConstellations:{Lauma:6},distance:2.4,
 title:'Лаума C6: Цветение с Нилу, Син Цю и Бай Чжу',
 link:'https://keqingmains.com/q/lauma-quickguide/#Nilou_Bloom',
 author:'KQM, Lauma Quickguide, вариант с Бай Чжу',
 requiredBursts:{Lauma:1,Baizhu:1,Xingqiu:1},
 body:[
   'if i==0 { lauma skill; } else { lauma skill[hold=1]; }',
   'nilou skill,attack:2,skill;',
   'baizhu skill,burst;', 'xingqiu skill,dash,burst,attack;',
   'lauma attack,burst,attack,skill[hold=1];',
   'for let n=0; n<2; n=n+1 { lauma attack:3; }',
   'baizhu skill;',
   'for let n=0; n<3; n=n+1 { lauma attack:3; }',
 ].join(' '),
 moves:[['Lauma','Е; со второго круга удержание'],['Nilou','E, N2, E'],
   ['Baizhu','E, Q'],['Xingqiu','E, рывок, Q, N1'],['Lauma','N1, Q, N1, удержание E, 2×N3'],
   ['Baizhu','E'],['Lauma','3×N3']],
}]
