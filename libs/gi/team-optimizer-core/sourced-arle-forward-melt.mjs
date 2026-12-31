// Original normalization of credited KQM action facts, not copied sim configurations.
// Keep the C0 double-Cryo charged hit: KQM marks its pre-hit cancel as a C2+ option.
const arle='Arlecchino',cit='Citlali',ben='Bennett'
const catchQ=(actor,cost)=>actor+' skill; '+[30,30,25].map(f=>'if i>0 && .'+actor+'.energy<'+cost+' { wait('+f+'); }').join(' ')+' '+actor+' burst; '
const b=catchQ('bennett',60), c=catchQ('citlali',60), l=catchQ('layla',40)
const common={carry:arle,role:'main',distance:2.4,settleFrames:0,gearCoverage:'all-drafts'}
const energyNote='В расчёте со второго круга герой может задержаться после E до 1,42 с, чтобы поймать частицы. Это адаптация тайминга, а не бесплатная энергия. Обязательные Q нужны в каждом круге.'
const support='E → поймать частицы, если не хватает энергии → Q'
const dash='charge[early_cancel=1],dash,'
const suc={...common,id:'arle-forward-melt-sucrose-6n3d',members:[arle,cit,'Sucrose',ben],active:'arlecchino',
 title:'Арлекино: Таяние с Сахарозой, Ситлали и Беннетом',author:'KQM · Sucrose Quickguide · Luna VI',
 link:'https://keqingmains.com/q/sucrose-quickguide/#Vaporize_Forward_Melt',
 description:'Одна E Ситлали. Рывок Арлекино забирает метку, не нанося урон самой заряженной атакой; затем шесть серий по три обычные атаки. '+energyNote,
 requiredBursts:{Bennett:1,Citlali:1},body:'arlecchino skill; '+b+'sucrose skill,dash; '+c+'arlecchino '+dash+Array(6).fill('attack:3,dash').join(',')+';',
 moves:[[arle,'E'],[ben,support],['Sucrose','E → рывок'],[cit,support],[arle,'Отменить заряженную до удара рывком → 6 раз: три обычных, рывок']]}
function doubleCryo(ally,cancel){
 const layla=ally==='Layla',name=layla?'Лайлой':'Эскофье',label=cancel?'C2+, отмена заряженной':'полная заряженная'
 const setup=layla?l+'arlecchino skill; '+b:'arlecchino skill; '+b+'escoffier skill; '
 const moves=layla?[[ally,support],[arle,'E'],[ben,support]]:[[arle,'E'],[ben,support],[ally,'E']]
 return {...common,id:'arle-forward-melt-'+ally.toLowerCase()+(cancel?'-c2dash':'-full'),members:[arle,cit,ally,ben],active:layla?'layla':'arlecchino',
  title:'Арлекино: двойное Крио с '+name+' ('+label+')',author:'KQM · Arlecchino Quick Guide · Luna VIII',
  link:'https://keqingmains.com/q/arlecchino-quickguide/#Forward_Melt',
  ...(cancel?{requiresConstellations:{Arlecchino:2}}:{}),requiredBursts:{Bennett:1,Citlali:1,...(layla?{Layla:1}:{})},
  description:'Два Крио-героя: Ситлали и '+(layla?'Лайла':'Эскофье')+'. '+energyNote,
  body:setup+c+'arlecchino '+(cancel?dash:'charge,')+'attack:6,attack:6,attack:3;',
  moves:[...moves,[cit,support],[arle,(cancel?'Отменить заряженную до удара рывком':'Полная заряженная атака')+' → две серии по шесть обычных, затем три обычных']]}
}
export const arleForwardMeltRows=Object.freeze([suc,...['Escoffier','Layla'].flatMap(k=>[doubleCryo(k,false),doubleCryo(k,true)])])
