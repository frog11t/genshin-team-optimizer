// KQM guide routes, adapted to the pinned gcsim. The ordinary personal-DPS
// gate still ranks the selected Traveler against every allied damage source.
const g='travelergeo', d='travelerdendro'
const geoSource='https://keqingmains.com/geo-traveler/#Team_Examples'
const geoRockfellSource='https://library.keqingmains.com/characters/geo/traveler-geo#additional-talent'
const dendroSource='https://keqingmains.com/q/dendro-traveler-quickguide/#Quicken'
const act=(a,b)=>a+' '+b+'; '
const ready=(a,b,seq=b)=>'if .'+a+'.'+b+'.ready { '+act(a,seq)+'} '
const e=(a,seq='skill')=>ready(a,'skill',seq)
const q=a=>ready(a,'burst')
const filler=(a,n=2)=>act(a,'attack:'+n)
const catchOn=(a,b,seq='skill')=>e(a,seq)+act(b,'attack')+'delay(35); '
const key=m=>[...m].sort().join('+')
const tags=(members,tag,source,label,body)=>({members,tag,source,label,body})
const geo=(label,tag,team,setup,mid,tail)=>tags(['TravelerGeo',...team],tag,tag==='shield-buff'?'https://keqingmains.com/geo-traveler/#Synergies':geoSource,label,
 setup+e(g)+filler(g)+q(g)+'delay(95); '+mid+'delay(115); '+e(g)+filler(g)+'delay(135); '+tail+'delay(90); '+e(g)+act(g,'attack')+'delay(85); ')
const geoDoublePyroTag='double-pyro-xilonen'
const geoDoublePyroBody=(first,middle,last)=>
  q('bennett')+e('xilonen','skill,attack:2')+catchOn('bennett','xiangling')+q('xiangling')+e('xiangling')+
  e(g)+filler(g)+q(g)+act(g,first)+'delay(70); '+
  e(g)+act(g,middle)+catchOn('bennett','xiangling')+'delay(75); '+
  e('xilonen','skill,attack:2')+e(g)+act(g,last)+e('xiangling')+
  catchOn('bennett','xiangling')+'delay(130); '
const geoList=[
 // Game-play reference: the first-hand C6 double-Pyro clear uses this exact
 // party. The simulator inputs adapt the KQM E/Q/E playstyle, not a copied
 // frame script. Xilonen C0 has two converted Source Samples in this party.
 {
  members:['TravelerGeo','Xilonen','Bennett','Xiangling'],tag:geoDoublePyroTag,
  label:'Гео Путешественник: Шилонен и два Пиро',
  source:'https://www.youtube.com/watch?v=QVTMWUZCSW0',
  // Bennett Q applies Pyro before Xilonen's Crystallize. His next tap E
  // is caught by Xiangling before/through her Burst (KQM energy funnel).
  body:geoDoublePyroBody('attack:3,dash,attack:3','attack:3','attack:3'),
  requiredBursts:{TravelerGeo:1,Xiangling:1,Bennett:1},
 },
 geo('Гео Путешественник: камни и ульта под Беннетом','microwave-pyro',['Zhongli','Bennett','Xiangling'],
  e('zhongli','skill[hold=1]')+e('bennett')+q('bennett')+e('xiangling')+q('xiangling'),
  catchOn('bennett','xiangling')+q('zhongli'),
  e('xiangling')+catchOn('bennett',g)),
 geo('Гео Путешественник: камни, Горо и щит','shield-buff',['Zhongli','Gorou','Bennett'],
  e('zhongli','skill[hold=1]')+e('gorou')+q('gorou')+e('bennett')+q('bennett'),
  catchOn('gorou',g)+q('zhongli'),
  e('zhongli','skill[hold=1]')+catchOn('bennett',g)),

]
const dendro=(b,f)=>{
 const ba=b.toLowerCase(), setup=f==='Zhongli'?e('zhongli','skill[hold=1]'):e('sucrose')+q('sucrose')
 return tags(['TravelerDendro','KukiShinobu',b,f],'spread-'+ba+'-'+f.toLowerCase(),dendroSource,
 'Дендро Путешественник: Разрастание с Дендро-подзарядкой',
 setup+e('kuki')+catchOn(ba,d)+e(d)+filler(d)+
 'if .'+d+'.burst.ready { delay(1); } else { '+e('kuki')+catchOn(ba,d)+filler(d,4)+e(d)+filler(d)+'} '+
 q(d)+q('kuki')+'delay(135); '+catchOn(ba,d)+filler(d,4)+e(d)+'delay(125); '+
 e('kuki')+setup+catchOn(ba,d)+filler(d,4)+e(d)+filler(d)+'delay(135); ')
}
const variants=[...geoList,...['Kirara','Yaoyao'].flatMap(b=>['Zhongli','Sucrose'].map(f=>dendro(b,f)))]
const byRoster=new Map(variants.map(x=>[key(x.members),x]))
const owned=rows=>new Set((Array.isArray(rows)?rows:[]).map(x=>typeof x==='string'?x:x?.key))
export const travelerDendroGeoCarries=['TravelerDendro','TravelerGeo']
export function travelerDendroGeoRosters(carry,characters){
 const keys=owned(characters)
 return variants.filter(p=>p.members[0]===carry&&p.members.every(k=>keys.has(k)))
  .map(p=>({members:[...p.members],source:p.source,sourceProfiles:p.tag===geoDoublePyroTag?2:1,role:'main'}))
}
export function travelerDendroGeoRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const p=byRoster.get(key(members))
 if(!p||members[0]!==p.members[0]||Array.isArray(inventory?.characters)&&!p.members.every(k=>owned(inventory.characters).has(k)))return []
 const carry=members[0]
 const profile={id:'generated-'+carry.toLowerCase()+'-'+p.tag,kind:'generated',generated:true,carryRole:'main',
  members:[...p.members],label:p.label,source:p.source,body:p.body,active:carry===travelerDendroGeoCarries[0]?d:g,
  distance:2.4,requiredBursts:{...(p.requiredBursts??{[carry]:1})},
  description:'Ротация адаптирована для личного урона Путешественника; союзники наносят свой урон. Лидер определяется симуляцией.',
  steps:[...p.members.slice(1).map(character=>({character,actions:'Подготовка, баффы и частицы'})),{character:carry,actions:p.label.split(': ')[1]}]}
 if(p.tag!==geoDoublePyroTag)return [profile]
 // No stacks are assigned here. Real constructs and shields trigger the
 // engine's once-per-second condition; after 3 stacks a CA becomes Rockfell.
 const rockfell={...profile,id:profile.id+'-rockfell',label:profile.label+' • Заряженная атака',
  body:geoDoublePyroBody('attack:3,dash,attack:2,charge,dash','attack:2,charge,dash','attack:2,charge,dash'),
  source:geoRockfellSource,sources:[p.source,geoRockfellSource],
  description:'Та же команда и подзарядка. Заряженная атака усиливается, только если щиты и Гео конструкции дали три заряда.',
  steps:[...profile.steps.slice(0,-1),{character:carry,actions:'E / Q, N2C после Гео конструкций'}],
 }
 return [profile,rockfell]
}
export function travelerDendroGeoGear(carry){
 if(carry==='TravelerDendro')return {sets:['DeepwoodMemories','EmblemOfSeveredFate','GildedDreams'],
  weapons:['FavoniusSword','FleuveCendreFerryman','IronSting','WolfFang','PrimordialJadeCutter','MistsplitterReforged'],
  weights:{atk_:0.65,eleMas:0.4,critRate_:2.1,critDMG_:1.05,enerRech_:1.55,dendro_dmg_:1.9},
  mainStats:{sands:['enerRech_','eleMas','atk_'],goblet:['dendro_dmg_','eleMas','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 if(carry==='TravelerGeo')return {sets:['ArchaicPetra','GoldenTroupe','GladiatorsFinale','NoblesseOblige'],
  weapons:['AmenomaKageuchi','LionsRoar','MistsplitterReforged','PrimordialJadeCutter','ExaiphanesBlade','HarbingerOfDawn','FavoniusSword'],
  weights:{atk_:1.3,critRate_:2.15,critDMG_:1.07,enerRech_:0.8,geo_dmg_:1.9},
  mainStats:{sands:['atk_','enerRech_'],goblet:['geo_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 return null
}
