// Xiangling is a primary damage dealer even though Pyronado deals its
// damage off field. Fischl candidates include documented on-field windows.
// All are simulations to try, not grounds to bypass the measured DD gate.
const national='https://keqingmains.com/misc/team-building/#Bennett__Sucrose__Xiangling__Xingqiu';
const furina='https://keqingmains.com/q/furina-quickguide/#Vaporize';
const overload='https://keqingmains.com/q/xiangling-quickguide/#Overloaded';
const fischl='https://keqingmains.com/q/fischl-quickguide/#On-Field_DPS';
const mika='https://keqingmains.com/q/mika-quickguide/';
const a=(who,actions)=>who+' '+actions+'; ';
const ready=(who,action,actions=action)=>'if .'+who+'.'+action+'.ready { '+a(who,actions)+'} ';
const q=who=>ready(who,'burst'),e=(who,actions='skill')=>ready(who,'skill',actions);
const oz='if .fischl.skill.ready { fischl skill; } else { '+q('fischl')+'} ';
const funnel=(frames=42)=>e('bennett')+a('xiangling','attack:2')+(frames>180?'delay(180); delay('+(frames-180)+'); ':'delay('+frames+'); ');
const pyronado=q('xiangling')+a('xiangling','attack')+e('xiangling');
const xingqiu=q('xingqiu')+e('xingqiu')+a('xingqiu','attack');
const plans=[
 {members:['Xiangling','Bennett','Xingqiu','Sucrose'],id:'national-sucrose',source:national,active:'bennett',
  title:'Сян Лин: Пиро-вихрь под Паром',own:'E → Q после Рассеивания; поймать частицы от Беннета',
  make:short=>e('bennett')+q('bennett')+xingqiu+e('xiangling')+a('xiangling','attack')+
   e('sucrose')+a('sucrose','attack')+q('xiangling')+a('sucrose','attack:3,dash,attack:3,dash,attack:3')+
   (short?'delay(75); ':e('sucrose')+a('sucrose','attack:3,dash,attack:2'))+
   funnel()+a('sucrose','attack:3,dash,attack:3')+funnel(125)},
 {members:['Xiangling','Bennett','Xingqiu','Furina'],id:'national-furina',source:furina,active:'furina',
  title:'Сян Лин: Пар с двумя Гидро',own:'Q → N1 → E; ловить Пиро-частицы',
  make:short=>e('furina','skill,dash')+q('furina')+q('xingqiu')+a('xingqiu','attack')+
   a('bennett','attack')+q('bennett')+e('bennett')+a('xiangling','attack')+pyronado+
   a('furina','attack:2,dash,attack:3')+funnel()+e('xingqiu','skill,dash')+
   a('xingqiu','attack:3,dash,attack:3')+funnel()+a('furina',short?'attack:3':'attack:3,dash,attack:3')+funnel(105)},
 {members:['Xiangling','Bennett','Fischl','Chevreuse'],id:'chevreuse',source:overload,active:'fischl',
  title:'Сян Лин: Пиро-вихрь с Шеврёз',own:'Q и Гоба под усилениями; добрать энергию',
  make:short=>oz+e('bennett')+e('chevreuse','skill[hold=1]')+q('chevreuse')+q('bennett')+pyronado+
   a('bennett','attack:3,dash,attack:3')+funnel()+a('xiangling','attack:4,dash,attack:4')+
   (short?'delay(110); ':e('chevreuse')+a('bennett','attack:4'))+funnel(215)},
 {members:['Fischl','Beidou','Xingqiu','Kaeya'],id:'physical-freeze',source:fischl,active:'kaeya',
  title:'Фишль: обычные атаки и Сверхпроводник',own:'Оз и N2AS / N5AS',
  open:e('kaeya')+q('kaeya')+xingqiu+e('beidou')+q('beidou')},
 {members:['Fischl','Beidou','KaedeharaKazuha','Bennett'],id:'electro',source:fischl,active:'fischl',
  title:'Фишль: усиленный Оз и обычные атаки',own:'Оз под усилениями и N2AS / N5AS',
  // Electro needs to be present for the opening Swirl, but the second Oz
  // cast is kept for uptime rather than being spent simply to force Pyro aura.
  before:'if i==0 { fischl aim[hold=1]; } ',
  open:e('kazuha','skill,high_plunge')+q('bennett')+e('bennett')+e('beidou')+q('beidou')},
 {members:['Fischl','Mika','YunJin','Layla'],id:'physical-mika-layla',source:mika,active:'layla',
  title:'Фишль: физический урон с Микой и Юнь Цзинь',own:'Оз, затем окно обычных атак',
  open:e('layla')+q('layla')+q('mika')+e('mika')+e('yunjin','skill[hold=2]')+q('yunjin')},
];
const key=members=>[...members].sort().join('+');
const ownedFor=input=>new Set((Array.isArray(input)?input:[]).map(x=>typeof x==='string'?x:x?.key));
export const offFieldLeadCarries=Object.freeze(['Xiangling','Fischl']);
export function offFieldLeadRosters(carry,characters){
 const owned=Array.isArray(characters)?ownedFor(characters):null;
 return plans.filter(p=>p.members[0]===carry&&(!owned||p.members.every(c=>owned.has(c))))
  .map(p=>({members:[...p.members],source:p.source,role:'main',sourceProfiles:2}));
}
export function offFieldLeadRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return [];
 const p=plans.find(x=>x.members[0]===members[0]&&key(x.members)===key(members));
 if(!p||!offFieldLeadRosters(members[0],inventory?.characters).some(x=>key(x.members)===key(members)))return [];
 const isXiangling=members[0]==='Xiangling';
 return [0,1].map((short)=>{
  const combo=(short?'attack:2,aim[hold=0],':'attack:5,aim[hold=0],').repeat(short?8:5).slice(0,-1);
  // One iteration finishes before the next loop; no assumption that a
  // different hero’s burst is a substitute for Xiangling’s Pyronado.
  const body=isXiangling?p.make(short):(p.before??'')+p.open+oz+a('fischl',combo)+'delay(150); ';
  return {id:'generated-lead-'+members[0].toLowerCase()+'-'+p.id+'-'+short,
   label:p.title+(isXiangling?(short?' (короткий цикл)':' (длинный цикл)'):(short?' (N2AS)':' (N5AS)')),kind:'generated',carryRole:'main',source:p.source,members:[...p.members],active:p.active,distance:2.3,
   body, ...(isXiangling?{requiredBursts:{Xiangling:1}}:{}),
   steps:[...p.members.slice(1).map(character=>({character,actions:'Подготовка реакции, усилений и энергии'})),
    {character:members[0],actions:p.own}],
   instructions:'Сценарий использует только выбранный состав. Личного лидера по урону определяет полная симуляция.',
  };
 });
}
export function offFieldLeadGear(members){
 if(members?.[0]==='Xiangling')return {softMains:true,contextualWeapon:true,
  weights:{enerRech_:1.45,critRate_:2.05,critDMG_:1.04,atk_:.86,eleMas:members.includes('Chevreuse')?.14:.48,pyro_dmg_:1.5},
  sets:['EmblemOfSeveredFate','CrimsonWitchOfFlames','GildedDreams'],
  mainStats:{sands:['enerRech_','atk_','eleMas'],goblet:['pyro_dmg_'],circlet:['critRate_','critDMG_']},
  weapons:['EngulfingLightning','TheCatch','StaffOfTheScarletSands','WavebreakersFin','DragonsBane','FavoniusLance','KitainCrossSpear']};
 if(members?.[0]==='Fischl'){
  const physical=members.includes('Kaeya')||members.includes('Mika');
  return {softMains:true,contextualWeapon:true,
   weights:{atk_:1.05,critRate_:2.05,critDMG_:1.05,enerRech_:.34,physical_dmg_:physical?1.45:.4,electro_dmg_:physical?.95:1.5},
   sets:physical?['PaleFlame','BloodstainedChivalry','GoldenTroupe']:['GoldenTroupe','ThunderingFury','GladiatorsFinale'],
   mainStats:{sands:['atk_'],goblet:physical?['physical_dmg_','electro_dmg_','atk_']:['electro_dmg_','atk_'],circlet:['critRate_','critDMG_']},
   weapons:physical?['PolarStar','ThunderingPulse','SkywardHarp','Rust','MitternachtsWaltz','PrototypeCrescent']:['PolarStar','TheFirstGreatMagic','SkywardHarp','AlleyHunter','TheStringless','SongOfStillness']};
 }
}
