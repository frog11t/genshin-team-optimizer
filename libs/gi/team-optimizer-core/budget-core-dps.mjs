// Starter-account adaptations from authored rotations; no borrowed stats,
// required constellations, signature weapons or five-star artifacts.
const act=(n,a)=>n+' '+a+'; '
const ready=(n,a,m=a)=>'if .'+n+'.'+a+'.ready { '+act(n,m)+'} '
const skill=n=>ready(n,'skill'),burst=n=>ready(n,'burst')
const eq=n=>skill(n)+burst(n)
const tryCatch=(from,to,acts='skill')=>ready(from,'skill',acts)+act(to,'attack')+'delay(36); '
const niceFischl='if .fischl.skill.ready { fischl skill; } else { '+burst('fischl')+'} '
const energy=(who,step)=>'if .'+who+'.burst.ready { delay(1); } else { '+step+'} '
const hydroRecovery=energy('xingqiu',
 act('xingqiu','attack:4,dash,attack:4,dash,attack:4')+skill('xingqiu')+act('xingqiu','attack:3')+'delay(58); ')
const gamingRecovery=()=>energy('gaming',
 tryCatch('bennett','gaming')+act('gaming','attack:4,dash,attack:3')+
 tryCatch('bennett','gaming')+act('gaming','attack:4,dash,attack:3')+gamingPlunge()+'delay(42); ')
const vapeSetup=(preBennett='')=>skill('xingqiu')+act('xingqiu','attack')+
 (preBennett?gamingRecovery():hydroRecovery)+
 'if .xingqiu.burst.ready { delay(1); } else { delay(69); } '+burst('xingqiu')+
 eq('bennett')+act('sucrose','attack:2')+skill('sucrose')
const vapeTail=n=>tryCatch('bennett',n)+skill('xingqiu')+'delay(75); '
const gamingPlunge=()=>ready('gaming','skill','skill,high_plunge')
const gamingWindow=()=>Array.from({length:3},()=>act('gaming','attack:2')+
 'if .gaming.skill.ready { delay(1); } else { delay(44); } '+gamingPlunge()).join('')
const noelleWindow=(geo,flex)=> (flex==='Fischl'?niceFischl:skill('ningguang'))+
 burst('gorou')+burst(geo)+tryCatch(geo,'noelle',geo==='yunjin'?'skill[hold=2]':'skill')+
 tryCatch('gorou','noelle')+skill('noelle')+
 energy('noelle',act('noelle','attack:4,dash,attack:4,dash,attack:4')+
 tryCatch('gorou','noelle')+tryCatch(geo,'noelle',geo==='yunjin'?'skill[hold=2]':'skill')+
 act('noelle','attack:3')+'delay(92); ')+
 ready('noelle','burst','burst,attack:3,dash,attack:3,dash,attack:3')+
 tryCatch('gorou','noelle')+act('noelle','attack:3,dash,attack:3,dash,attack:4')+
 tryCatch(geo,'noelle',geo==='yunjin'?'skill[hold=2]':'skill')+'delay(105); '
const defs=[
 {members:['Gaming','Xingqiu','Bennett','Sucrose'],active:'xingqiu',id:'gaming-vape-sucrose',
  label:'Ка Мин: атаки в падении, Гидро-поддержка при готовности',source:'https://keqingmains.com/q/gaming-quickguide/#Teams',
  required:{Gaming:1},
  body:()=>vapeSetup('gaming')+gamingPlunge()+
   'if .gaming.burst.ready { delay(1); } else { delay(71); } '+
   'if .gaming.burst.ready { gaming burst; '+gamingWindow()+'} '+vapeTail('gaming')+
  act('gaming','attack:4,dash,attack:3')+gamingPlunge()+tryCatch('bennett','gaming')+
  act('gaming','attack:4,dash,attack:3')+gamingPlunge()+tryCatch('bennett','gaming')},
 {members:['Yanfei','Xingqiu','Bennett','Sucrose'],active:'xingqiu',id:'yanfei-vape-sucrose',
  label:'Янь Фэй: заряженные атаки с тремя печатями, Пар при Q Син Цю',source:'https://keqingmains.com/yanfei/',
  required:{Xingqiu:.5},
  body:()=>vapeSetup()+ready('yanfei','skill','skill,attack,charge')+
   ready('yanfei','burst','burst,attack,charge')+
   act('yanfei','attack:3,charge,jump,attack:3,charge,jump,attack:3,charge,jump')+
   ready('yanfei','skill','skill,attack,charge')+vapeTail('yanfei')},
 ...['Fischl','Ningguang'].map(flex=>({members:['Noelle','Gorou','YunJin',flex],active:flex.toLowerCase(),id:'noelle-yunjin-'+flex.toLowerCase(),
  label:'Ноэлль: Гео-инфузия и подпитка от Горо и Юнь Цзинь',source:'https://keqingmains.com/noelle/',
  required:{Noelle:1},body:()=>noelleWindow('yunjin',flex)})),
 // KQM documents Noelle + Geo Traveler with Fischl and separately the
 // Geo Traveler/Gorou core. This uses the existing budget window with the
 // published battery substitution, not an assertion of an exact guide sequence.
 {members:['Noelle','Gorou','TravelerGeo','Fischl'],active:'fischl',id:'noelle-travelergeo-fischl',
  label:'Ноэлль: Гео Путешественник даёт частицы Ноэлль',source:'https://keqingmains.com/geo-traveler/#Noelle',
  required:{Noelle:1},body:()=>noelleWindow('travelergeo','Fischl')}
]
const key=rows=>rows.slice().sort().join('+')
const known=new Map(defs.map(p=>[p.members[0]+'@'+key(p.members),p]))
const owned=rows=>new Set((Array.isArray(rows)?rows:[]).map(x=>typeof x==='string'?x:x?.key))
export function budgetCoreDpsRosters(carry,rows){
 if(!['Noelle','Yanfei','Gaming'].includes(carry))return []
 const keys=owned(rows)
 return defs.filter(p=>p.members[0]===carry&&p.members.every(k=>keys.has(k)))
 .map(p=>({members:[...p.members],source:p.source,sourceProfiles:1,role:'main'}))
}
export function budgetCoreDpsRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const p=known.get(members[0]+'@'+key(members))
 if(!p)return []
 const keys=owned(inventory?.characters)
 if(Array.isArray(inventory?.characters)&&!p.members.every(k=>keys.has(k)))return []
 return [{id:'generated-budget-'+p.id,kind:'generated',generated:true,carryRole:'main',members:[...p.members],
   label:p.label,source:p.source,active:p.active,distance:2.4,body:p.body(),requiredBursts:{...p.required},
   description:'Адаптация ротации по источнику. Прокачка, доступная экипировка и личный DPS проверяются симуляцией.',
   steps:p.members.slice(1).map(character=>({character,actions:'Подготовка'})).concat({character:p.members[0],actions:p.label.split(': ')[1]})}]
}
export function budgetCoreDpsGear(carry){
 if(carry==='Gaming')return {sets:['CrimsonWitchOfFlames','MarechausseeHunter','Berserker'],
  weapons:['Rainslasher','MailedFlower','SerpentSpine','FavoniusGreatsword','BloodtaintedGreatsword'],
  weights:{atk_:1.15,critRate_:2.05,critDMG_:1.05,enerRech_:2.4,pyro_dmg_:1.6,eleMas:.42},
  mainStats:{sands:['atk_','eleMas','enerRech_'],goblet:['pyro_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 if(carry==='Yanfei')return {sets:['WanderersTroupe','CrimsonWitchOfFlames','Berserker'],
  weapons:['TheWidsith','DodocoTales','MagicGuide','MappaMare','TwinNephrite'],
  weights:{atk_:1,critRate_:2.15,critDMG_:1.2,enerRech_:.55,pyro_dmg_:1.6,eleMas:.43},
  mainStats:{sands:['atk_','eleMas'],goblet:['pyro_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 if(carry==='Noelle')return {sets:['HuskOfOpulentDreams','MarechausseeHunter','GladiatorsFinale','TheExile'],
  weapons:['FavoniusGreatsword','RedhornStonethresher','SerpentSpine','Whiteblind'],
  weights:{def_:1.48,atk_:.45,critRate_:2.1,critDMG_:1.1,enerRech_:2.55,geo_dmg_:1.6},
  mainStats:{sands:['def_','enerRech_','atk_'],goblet:['geo_dmg_','def_'],circlet:['critRate_','critDMG_']},softMains:true}
 return null
}
