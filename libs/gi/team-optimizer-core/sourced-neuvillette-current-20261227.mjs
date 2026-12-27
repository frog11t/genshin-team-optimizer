// Independently normalized exact teams from KQM's Luna IV quick guide.
// Current standard four-CA source teams; not a dedicated C6 optimization.
const link='https://keqingmains.com/q/neuvillette-quickguide/'
const make=(id,members,body,requiredBursts,moves,title,extras={})=>({id,carry:'Neuvillette',role:'main',members,active:'neuvillette',body,requiredBursts,moves,title,link,author:'KQM · Luna IV',distance:2.4,settleFrames:173,
 description:'Точный состав и порядок действий из указанного руководства. Урон и энергия проверяются на выбранных предметах.',...extras})
export const neuvilletteCurrentRows=[
 make('guide-neuv-furina-xilonen-kazuha-luna4',['Neuvillette','Furina','Xilonen','KaedeharaKazuha'],
  'neuvillette skill; furina skill,dash,attack; xilonen skill,burst,attack:2; kaedeharakazuha skill,high_plunge,burst; furina burst; neuvillette charge,skill,charge,burst; xilonen skill,attack:2; kaedeharakazuha skill,high_plunge; neuvillette charge:2;',
  {Neuvillette:1,Furina:1,Xilonen:1,KaedeharaKazuha:1},[['Neuvillette','E'],['Furina','E D N1'],['Xilonen','EQ N2'],['KaedeharaKazuha','tEPQ'],['Furina','Q'],['Neuvillette','C E C Q'],['Xilonen','E N2'],['KaedeharaKazuha','tEP'],['Neuvillette','2C']],'Нёвиллет: Фурина, Шилонен, Кадзуха'),
 make('guide-neuv-columbina-ineffa-kazuha-luna4',['Neuvillette','Columbina','Ineffa','KaedeharaKazuha'],
  'neuvillette skill,attack; columbina skill,burst; ineffa skill; if .ineffa.burst.ready { ineffa burst; } kaedeharakazuha skill,high_plunge,burst; neuvillette charge,skill,charge,burst; kaedeharakazuha skill,high_plunge; neuvillette charge:2;',
  {Neuvillette:1,Columbina:1,KaedeharaKazuha:1},[['Neuvillette','E N1'],['Columbina','EQ'],['Ineffa','E, Q по готовности'],['KaedeharaKazuha','tEPQ'],['Neuvillette','C E C Q'],['KaedeharaKazuha','tEP'],['Neuvillette','2C']],'Нёвиллет: Коломбина, Инеффа, Кадзуха'),
 make('guide-neuv-lauma-ineffa-columbina-luna4',['Neuvillette','Lauma','Ineffa','Columbina'],
  'neuvillette skill,attack; columbina skill,attack:2; ineffa skill,attack; lauma attack,burst,attack; for let dw=0; dw<30; dw=dw+1 { if .dew>0 { break; } wait(1); } lauma skill[hold=1],attack; columbina attack,burst; neuvillette charge,skill,charge,burst; for let dw=0; dw<30; dw=dw+1 { if .dew>0 { break; } wait(1); } lauma skill[hold=1],attack; ineffa burst; neuvillette charge:2;',
  {Neuvillette:1,Lauma:1,Ineffa:1,Columbina:1},[['Neuvillette','E N1'],['Columbina','E N2'],['Ineffa','E N1'],['Lauma','N1 Q N1 → hE при появлении Росы (до 30 кадров) → N1'],['Columbina','N1 Q'],['Neuvillette','C E C Q'],['Lauma','hE (Роса, до 30 кадров) N1'],['Ineffa','Q'],['Neuvillette','2C']],'Нёвиллет: Лаума, Инеффа, Коломбина',{description:'Готовый порядок KQM. Удержание E Лаумы ждёт реально накопленную Росу не более 30 кадров; без Росы сценарий отклоняется. Без добавления энергии или ресурсов.'}),
]
