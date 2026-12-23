// KQM, Plenilune Gaze, Ganyu–Xiangling Melt Teams / Zhongli:
// two distinct published orderings, not every possible team or rotation.
// Both entry points need the actual Pyro bursts; never assume particles,
// Frozen status, weak points, a free instant shot, or pre-applied Pyro.
const shared={carry:'Ganyu',role:'main',members:['Ganyu','Bennett','Xiangling','Zhongli'],link:'https://keqingmains.com/ganyu/',
 author:'KQM · Plenilune Gaze: Ganyu–Xiangling Melt Teams, Zhongli',chooserSourceOnly:true,requiredBursts:{Bennett:1,Xiangling:1},distance:2.4}
const melt=['Ganyu','Пять полностью заряженных выстрелов, E, ещё один полностью заряженный выстрел']
export const ganyuShieldMeltRows=Object.freeze([
 {...shared,id:'kqm-ganyu-shield-melt-long',active:'xiangling',title:'Гань Юй: Таяние с Чжун Ли, длинное окно',
  body:'xiangling skill; zhongli skill[hold=1]; bennett burst,skill; xiangling burst; ganyu aim:5,skill,aim; bennett skill; ',
  moves:[['Xiangling','Сначала E'],['Zhongli','Удержать E'],['Bennett','Q, E'],['Xiangling','Q'],melt,['Bennett','E']]},
 {...shared,id:'kqm-ganyu-shield-melt-short',active:'zhongli',title:'Гань Юй: Таяние с Чжун Ли, короткое окно',
  body:'zhongli skill[hold=1]; bennett burst,skill; xiangling burst,skill; ganyu aim:5,skill,aim; bennett skill; xiangling attack:2; ',
  moves:[['Zhongli','Удержать E'],['Bennett','Q, E'],['Xiangling','Q, E'],melt,['Bennett','E'],['Xiangling','Две обычные атаки, поймать частицы']]}
])
