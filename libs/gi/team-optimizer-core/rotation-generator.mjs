import {rotationBehaviorKey} from './rotation-behavior.mjs'
import { carryCombosFor } from './carry-combos.mjs'
// Composed rotation candidates for the local experimental gcsim adapter.
// Action text is built exclusively from checked literals. Inventory/loadout
// may change ordering and toggles, never contribute gcsim syntax.
const a = (who, acts) => who + ' ' + acts + '; ';
const ready = (who, button, acts = button) => 'if .' + who + '.' + button + '.ready { ' + a(who,acts) + '} ';
const q = (who)=>ready(who,'burst');
const e = (who, acts='skill')=>ready(who,'skill',acts);
const module = (sim,late,body,label) => Object.freeze({sim,late,body,label});
// Each entry owns a complete support window. Yae's Q would consume totems;
// this simple module intentionally does not use it without recasting E.
const supports = Object.freeze({
  // C6 Xiao drafts actually rely on Q. Recover with a real Hurricane Arrow
  // if needed; allow its vortex and generated particles time to arrive.
  // https://keqingmains.com/q/xiao-quickguide/#Notable_Teammates
  Faruzan: module('faruzan',8,({faruzanCons,carry})=>faruzanCons>=6?
    (carry==='Xiao'?'if !.faruzan.burst.ready && .faruzan.skill.ready { faruzan skill,aim; '+
      'if !.faruzan.burst.ready { wait(110); } if !.faruzan.burst.ready { wait(100); } } ':'')+q('faruzan'):
    e('faruzan','skill,aim')+q('faruzan'),'Q; до C6 также E и прицельный выстрел'),
  Xianyun: module('xianyun',58,()=>e('xianyun','skill,high_plunge')+q('xianyun'),'E, атака в падении, Q при готовности'),
  Jean: module('jean',54,()=>e('jean')+q('jean'),'E, Q при готовности'),
  Zhongli: module('zhongli',32,()=>e('zhongli','skill[hold=1]'),'удержание E при готовности'),
  YunJin: module('yunjin',75,()=>e('yunjin','skill[hold=2]')+q('yunjin'),'удержание E, Q при готовности'),
  Alyosha: module('alyosha',84,()=>e('alyosha')+q('alyosha'),'E, Q при готовности'),
  Anastasya: module('anastasya',55,()=>e('anastasya')+q('anastasya'),'E, Q при готовности'),
  Danica: module('danica',60,()=>e('danica')+q('danica'),'E, Q при готовности'),
  Beidou: module('beidou',62,()=>e('beidou')+q('beidou'),'E, Q при готовности'),
  Fischl: module('fischl',58,()=> 'if .fischl.skill.ready { fischl skill; } else { '+q('fischl')+'} ','E или Q для Оза'),
  YaeMiko: module('yaemiko',20,()=>e('yaemiko','skill:3'),'три E, если готовы'),
  KukiShinobu: module('kuki',62,()=>e('kuki'),'E при готовности'),
  Odette: module('odette',32,()=>e('odette')+e('odette'),'до двух E по доступным зарядам'),
  TravelerCryo: module('travelercryo',48,()=>e('travelercryo')+q('travelercryo'),'E, Q при готовности'),
  TravelerDendro: module('travelerdendro',35,()=>e('travelerdendro')+q('travelerdendro'),'E, Q при готовности'),
  Vodyanitsa: module('vodyanitsa',77,({optionalQ})=>e('vodyanitsa')+(optionalQ?q('vodyanitsa'):''),'E при готовности'),
  Escoffier: module('escoffier',46,()=>e('escoffier')+q('escoffier'),'E, Q при готовности'),
  Qiqi: module('qiqi',53,()=>e('qiqi')+q('qiqi'),'E, Q при готовности'),
  Sucrose: module('sucrose',80,({carry,optionalQ})=>carry==='Xiao'?e('sucrose')+e('sucrose'):a('sucrose','attack')+e('sucrose','skill,dash')+(optionalQ && carry!=='Mavuika'?q('sucrose'):''),'N1, E с отменой рывком при готовности'),
  Lauma: module('lauma',45,({variant})=>a('lauma','attack')+
    (variant==='catch'? '' : q('lauma'))+
    'if .lauma.skill.ready { if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } } '+
    (variant==='catch'?q('lauma'):''),'N1, Q при готовности и E (удержание при Росе)'),
  Columbina: module('columbina',23,({carry,variant})=>e('columbina')+
    (carry==='Nefer' && variant==='short' ? 'if phase==0 { '+q('columbina')+'} ' : q('columbina'))+
    a('columbina','attack'),'E и Q при готовности, N1'),
  Aino: module('aino',31,()=>e('aino')+q('aino'),'E, Q при готовности'),
  Nahida: module('nahida',39,()=>e('nahida')+q('nahida'),'E, Q при готовности'),
  Baizhu: module('baizhu',51,()=>e('baizhu')+q('baizhu'),'E, Q при готовности'),
  Yaoyao: module('yaoyao',47,()=>e('yaoyao'),'E при готовности; Q не тратим на смену'),
  Collei: module('collei',54,()=>e('collei')+q('collei'),'E, Q при готовности'),
  Kirara: module('kirara',55,()=>e('kirara')+q('kirara'),'E, Q при готовности'),
  Jahoda: module('jahoda',59,()=>e('jahoda')+q('jahoda'),'E, Q при готовности'),
  KaedeharaKazuha: module('kazuha',70,({carry})=>e('kazuha','skill,high_plunge')+(carry==='Mavuika'?'':q('kazuha')),'E и атака в падении; Q при готовности, кроме Мавуики'),
  Furina: module('furina',16,({carry})=>e('furina')+(carry==='Nefer'?'':q('furina')),'E, Q при готовности, кроме Нефер'),
  Yelan: module('yelan',49,({soleYelan})=>e('yelan')+
    (soleYelan?'if i>0 && !.yelan.burst.ready { yelan attack:2; wait(70); } if i>0 && !.yelan.burst.ready { wait(45); } ':'')+
    q('yelan')+a('yelan','attack'),'E и Q при готовности, N1'),
  Xingqiu: module('xingqiu',43,()=>q('xingqiu')+e('xingqiu')+a('xingqiu','attack'),'Q и E при готовности, N1'),
  Mona: module('mona',78,()=>e('mona')+q('mona'),'E, Q при готовности'),
  SangonomiyaKokomi: module('kokomi',39,()=>e('kokomi'),'E при готовности; Q не тратим на мгновенную смену'),
  Nilou: module('nilou',13,()=>e('nilou','skill:4'),'четыре E для Гидро-кольца при готовности'),
  Shenhe: module('shenhe',68,()=>e('shenhe')+q('shenhe'),'E, Q при готовности'),
  Charlotte: module('charlotte',66,()=>e('charlotte')+q('charlotte'),'E, Q при готовности'),
  Mika: module('mika',73,()=>e('mika')+q('mika'),'E, Q при готовности'),
  Rosaria: module('rosaria',82,()=>e('rosaria')+q('rosaria'),'E, Q при готовности'),
  Dahlia: module('dahlia',70,()=>e('dahlia')+q('dahlia'),'E, Q при готовности'),
  Layla: module('layla',66,()=>q('layla')+e('layla'),'Q, E при готовности'),
  Diona: module('diona',67,()=>e('diona','skill[hold=1]')+q('diona'),'удержание E, Q при готовности'),
  Citlali: module('citlali',89,()=>e('citlali')+q('citlali')+a('citlali','attack'),'E и Q при готовности, N1'),
  Xilonen: module('xilonen',31,({optionalQ})=>e('xilonen','skill,attack:2')+(optionalQ?q('xilonen'):''),'E и две обычные атаки при готовности'),
  Bennett: module('bennett',72,()=>e('bennett')+q('bennett'),'E, Q при готовности'),
  Iansan: module('iansan',45,()=>e('iansan','skill,attack')+q('iansan'),'E → N1, Q при готовности'),
  Kaeya: module('kaeya',82,()=>e('kaeya')+q('kaeya'),'E, Q при готовности'),
  Kachina: module('kachina',35,()=>e('kachina'),'E при готовности'),
  Nicole: module('nicole',42,()=>e('nicole')+q('nicole'),'E, Q при готовности'),
  Ororon: module('ororon',46,()=>e('ororon')+q('ororon'),'E, Q при готовности'),
  Chevreuse: module('chevreuse',50,()=>q('chevreuse')+e('chevreuse','skill[hold=1]'),'Q, удержание E при готовности'),
  Xiangling: module('xiangling',82,()=>e('xiangling')+q('xiangling'),'E, Q при готовности'),
});
const normalTriggered = new Set(['Xingqiu','Yelan','Beidou']);
const electro = new Set(['YaeMiko','Fischl','Alyosha','Danica','Ororon','Iansan','KukiShinobu','Beidou']);
const cryo = new Set(['Escoffier','Diona','Layla','Shenhe','Rosaria','Charlotte','Mika','Kaeya','Odette','Anastasya','Citlali']);
const hydro = new Set(['Vodyanitsa','Columbina','Aino','Furina','Yelan','Xingqiu','Mona','SangonomiyaKokomi','Nilou']);
const dendro = new Set(['Lauma','Nahida','Baizhu','Yaoyao','Collei','Kirara','TravelerDendro']);
const neferFlex = new Set([...hydro,...dendro,'Sucrose','Fischl','YaeMiko','KukiShinobu','KaedeharaKazuha','Jahoda','Diona']);
const mavuikaSupports = new Set(['Bennett','Xilonen','Citlali','Iansan','Kachina','Ororon','Fischl','YaeMiko','Chevreuse','Xiangling','Nicole','Rosaria','Escoffier','Kaeya','Diona','Layla','Sucrose','KaedeharaKazuha','Furina','Yelan','Xingqiu','Mona','Columbina','Odette','Vodyanitsa']);
const sandroneSupports = new Set(['TravelerCryo','Alyosha','Anastasya','Danica','Beidou','Fischl','YaeMiko','Odette','Escoffier','Qiqi','Vodyanitsa','Sucrose','Diona']);
const skirkCryo = new Set(['Escoffier','Shenhe','Mika','Charlotte','Rosaria','Layla','Diona','Dahlia']);
const skirkHydro = new Set(['Vodyanitsa','Furina','Yelan','Xingqiu','Mona','SangonomiyaKokomi','Columbina']);
// The second loop can otherwise skip every support action on cooldown,
// leaving Skirk in Seven-Phase Flash. Scope this to four reproduced teams;
// the existing carry actions and all other profiles remain unchanged.
const skirkExitCandidates = new Set([
  'Escoffier|Furina|SangonomiyaKokomi',
  'Furina|Mika|SangonomiyaKokomi',
  'Diona|Furina|Mika',
  'Diona|Mika|SangonomiyaKokomi',
]);

const any = (roster, group)=>roster.some(x=>group.has(x));
const nefer = 'skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge';
const neferWithNormal = 'skill,attack,charge,dash,attack,charge,dash,attack,charge,dash,skill,attack,charge,dash,attack,charge,dash,attack,charge';
const skirkLong = 'skill,attack:2,burst,attack:2,dash,attack:2,dash,attack:3,walk,attack:2,dash,attack:2,dash,attack:2,charge,attack:2,dash,attack:2,dash,attack:3,walk,attack:2,charge,attack:2,dash,attack:2';
const skirkShort = 'skill,attack:2,burst,attack:5,dash,attack:5,dash,attack:5';
const mavuikaLong = 'jump,charge,charge:7,charge[final=1]';
const mavuikaFlip = a('mavuika','charge,dash[charge_cancel=1],charge[final=1]')+
  ('delay(8); '+a('mavuika','dash[charge_cancel=1],charge[final=1]')).repeat(3);
const mavuikaNormal = 'charge,charge:2,charge[final=1],dash,attack,charge,charge:2,charge[final=1]';
const mavuikaAction = body => 'if .mavuika.fightingspirit>=100 { mavuika burst; '+body+
  '} else { mavuika skill[recast=1],attack:3; } delay(34); delay(45); ';
const sandroneAction = ({short,triggerNorm}) => {
  const ca=(short?'charge[frames=142]':'charge[frames=181]')+',skill';
  const proc=triggerNorm?a('sandrone','attack'):'';
  return a('sandrone','skill')+proc+a('sandrone',ca)+q('sandrone')+proc+a('sandrone',ca)+proc+a('sandrone',ca)+'delay(18); ';
};
const xiaoSupports=new Set(['Faruzan','Xianyun','Furina','Bennett','Jean','Zhongli','Sucrose','Fischl','Layla','Iansan','YunJin','Escoffier'])
const xiaoBattery=new Set(['Faruzan','Xianyun','Jean','Sucrose'])
const xiaoSustain=new Set(['Xianyun','Jean','Bennett','Escoffier'])
const xiaoPlunges=count=>Array.from({length:count},()=> 'jump,high_plunge').join(',')
const rotations = Object.freeze({
  Xiao:{
    source:'https://keqingmains.com/q/xiao-quickguide/#Teams',distance:2.4,requiredBursts:{Xiao:1},
    allowed:s=>s.every(x=>xiaoSupports.has(x))&&any(s,xiaoBattery)&&any(s,xiaoSustain),
    variants:[
      {id:'plunge-11',label:'Сяо: 11 высоких атак в падении',variant:'long',plunges:11},
      {id:'plunge-10',label:'Сяо: 10 высоких атак в падении',variant:'short',plunges:10},
    ],
    core:o=>e('xiao')+e('xiao')+'if !.xiao.burst.ready { wait(92); } '+ready('xiao','burst','burst,'+xiaoPlunges(o.plunges))+'delay('+ (o.plunges===11?90:150) +'); ',
    display:o=>'До двух E до Q → '+o.plunges+' высоких атак в падении, без смены героя',
  },
  Sandrone:{
    source:'https://keqingmains.com/q/sandrone-quickguide/#Teams',distance:2.1,
    allowed:s=>s.every(x=>sandroneSupports.has(x))&&any(s,electro)&&s.some(x=>['Odette','Anastasya','Escoffier','Qiqi','Vodyanitsa','Diona','TravelerCryo'].includes(x)),
    variants:[
      {id:'standard',label:'Три окна луча, поддержка перед Сандроне',variant:'standard'},
      {id:'electro-late',label:'Позднее Электро перед лучом',variant:'electro-late'},
      {id:'traveler-late',label:'Крио Путешественник перед Сандроне',variant:'traveler-late',needs:'TravelerCryo'},
      {id:'short-with-q',label:'Короткие лучи, Q Водяницы при готовности',variant:'short',optionalQ:true,needs:'Vodyanitsa'},
      {id:'short',label:'Более короткие окна луча',variant:'short',without:'Vodyanitsa'},
    ],
    core:(o)=>sandroneAction({short:o.variant==='short',triggerNorm:o.triggerNorm}),
    display:o=>'E → '+(o.triggerNorm?'N1 для выпуска разрядов союзника → ':'')+'заряженная → E → Q при готовности → ещё два окна заряженных с E',
  },
  Nefer:{
    source:'https://keqingmains.com/q/nefer-quickguide/#Teams',distance:2.4,
    allowed:s=>s.every(x=>neferFlex.has(x))&&any(s,hydro)&&any(s,dendro)&&s.some(x=>['Lauma','Aino','Columbina','Jahoda'].includes(x))&&
      (!s.includes('Nilou') || s.every(x=>dendro.has(x)||hydro.has(x))),
    variants:[
      {id:'standard',label:'Два окна заряженных Нефер',variant:'standard'},
      {id:'catch',label:'Лаума ловит частицы после E',variant:'catch',needs:'Lauma'},
      {id:'columbina-alt',label:'Q Коломбины только через круг',variant:'short',needs:'Columbina'},
    ],
    core:o=>a('nefer',o.triggerNorm?neferWithNormal:nefer)+'if phase==1 { '+q('nefer')+'} phase=1-phase; delay(18); ',
    display:o=>'Два окна E + три заряженные (отмена рывком)'+(o.triggerNorm?' с N1 для Гидро':'')+'; Q при готовности через круг',
  },
  Skirk:{
    source:'https://keqingmains.com/q/skirk-quickguide/#Teams',distance:2.4,requiredBursts:{Skirk:1},
    allowed:s=>any(s,skirkHydro)&&s.every(x=>skirkCryo.has(x)||skirkHydro.has(x)),
    variants:[
      {id:'no-n5',label:'Скирк: два коротких блока без N5',variant:'standard'},
      {id:'n5-control',label:'Скирк: три N5 для контрольного замера',variant:'short'},
      {id:'late-hydro',label:'Скирк: Гидро непосредственно перед выходом',variant:'late-hydro'},
    ],
    core:o=>a('skirk',o.combo?.actions??(o.variant==='short'?skirkShort:skirkLong))+'delay(18); ',
    display:o=>o.variant==='short'?'E → N2 Q → три N5, рывки между сериями':'E → N2 Q → N2D/N3W, заряженные для осколков, без заключительного N3',
  },
  Mavuika:{
    source:'https://keqingmains.com/q/mavuika-quickguide/#Teams',distance:2.4,
    allowed:s=>s.every(x=>mavuikaSupports.has(x))&&s.some(x=>['Citlali','Xilonen','Iansan','Kachina','Ororon'].includes(x))&&
      (!s.includes('Chevreuse') || s.every(x=>x==='Bennett'||x==='Chevreuse'||x==='Xiangling'||electro.has(x))),
    variants:[
      {id:'hold',label:'Мавуика: непрерывные заряженные',variant:'standard'},
      {id:'flip',label:'Мавуика: финальные удары с отменой рывком',variant:'flip'},
      {id:'setup-order',label:'Мавуика: другой порядок активации саппортов',variant:'setup-order'},
    ],
    core:o=>mavuikaAction(o.combo?a('mavuika',o.combo.actions):o.triggerNorm?a('mavuika',mavuikaNormal):o.variant==='flip'?'delay(45); '+mavuikaFlip:a('mavuika',mavuikaLong)),
    opener:'mavuika skill; ',
    start:{character:'Mavuika',actions:'короткая E перед поддержкой'},
    display:o=>o.triggerNorm?'Q при 100+ Боевого духа → заряженные с обычной атакой для Гидро; иначе E и N3':o.variant==='flip'?'Q при 100+ Боевого духа → финальные заряженные с отменой рывком; иначе E и N3':'Q при 100+ Боевого духа → непрерывные заряженные и финальный удар; иначе E и N3',
  },
});

export const generatedCarries = Object.freeze(Object.keys(rotations));
export const generatedSupports = Object.freeze(Object.keys(supports));
const isEp = weapon => weapon === 'ThrillingTalesOfDragonSlayers';
const ttdsOwners = (s,{inventory,loadout}) => {
  const input=loadout?.assignments??loadout;
  if(!input||!Array.isArray(inventory?.weapons))return [];
  // Match simulator rule for deterministic physical IDs, including inventory
  // imports generated without explicit IDs and collisions with keyed weapons.
  const explicit=new Set(inventory.weapons.filter(x=>x?.id!=null&&x.id!=='').map(x=>String(x.id)));
  const map=new Map();
  inventory.weapons.forEach((w,i)=>{
    if(!w || typeof w!=='object')return;
    let id=w.id!=null&&w.id!==''?String(w.id):'weapon@'+i;
    if(w.id==null||w.id==='')while(explicit.has(id)||map.has(id))id+='@';
    map.set(id,w.key);
  });
  return s.filter(c=>isEp(map.get(String(input[c]?.weaponId ?? ''))));
};
const sort = (s, o, ep) => {
  const rank = c => supports[c].late+
    (o.carry==='Xiao'&&c==='Faruzan'&&o.faruzanCons<2?90:0)+
    (o.carry==='Sandrone' && o.variant==='electro-late' && electro.has(c)?100:0)+
    (o.carry==='Sandrone' && o.variant==='traveler-late' && c==='TravelerCryo'?120:0)+
    (o.carry==='Nefer'&&o.variant==='catch'&&c==='Columbina'?20:0)+
    (o.carry==='Skirk'&&o.variant==='late-hydro'&&hydro.has(c)?100:0)+
    (o.carry==='Mavuika'&&o.variant==='setup-order'&&cryo.has(c)?-30:0);
  return [...s].sort((a,b)=>(a===ep?1:0)-(b===ep?1:0)||rank(a)-rank(b)||(a>b?1:a<b?-1:0));
};

/**
 * @param {string[]} members Selected carry first, followed by three supports in any order.
 * @param {{inventory?:object,loadout?:object}} opts Equipment context for TTDS.
 * @returns {Array} Candidate profiles. They are never damage estimates.
 */
export function generatedProfiles(members, opts={}) {
  if (!Array.isArray(members)||members.length!==4||new Set(members).size!==4) return [];
  // A profiled ally may be a sub-DPS; never promote it over the selected lead.
  const carry=members[0];
  const s=members.filter(c=>c!==carry);
  if (!Object.hasOwn(rotations,carry)||s.some(c=>!Object.hasOwn(supports,c))) return [];
  const plan=rotations[carry];
  if (!plan.allowed(s)) return [];
  if (opts.inventory?.characters && (!Array.isArray(opts.inventory.characters) ||
    members.some(c=>!opts.inventory.characters.some(x=>x?.key===c)))) return [];
  const ep=ttdsOwners(s,opts);
  // Only one direct handoff to the carry is possible. Where multiple owners
  // exist, test which owner gets the handoff instead of promising both buffs.
  const layouts=ep.length?ep.sort():[null];
  const triggerNorm=any(s,normalTriggered);
  const seen=new Set(), result=[];
  const supportOrders=carry==='Skirk'?['standard','late-hydro']:carry==='Mavuika'?['standard','setup-order']:[];
  // Interleave orders per main action block so a limited search does not take
  // every support order for one combo before touching another.
  const crossed=carryCombosFor(carry,members,opts).flatMap(combo=>supportOrders.map((variant,j)=>({
    id:'cross-'+combo.id+'-'+(j===0?'natural':'late'),
    label:combo.label+' · '+(j===0?'основной порядок':'другой порядок саппортов'),
    variant,combo
  })));
  for(const v of [...plan.variants,...crossed]) {
    if((v.needs&&!s.includes(v.needs))||(v.without&&s.includes(v.without)))continue;
    if(carry==='Mavuika'&&v.variant==='flip'&&triggerNorm)continue;
    for (const holder of layouts) {
      const soleYelan=carry==='Nefer'&&s.includes('Yelan')&&s.filter(who=>hydro.has(who)).length===1;
      const ctx={...v,carry,triggerNorm,soleYelan,...(carry==='Xiao'?{faruzanCons:opts.inventory?.characters?.find(c=>c?.key==='Faruzan')?.constellation??0}:{})};
      const order=sort(s,ctx,holder);
      let body=plan.opener??'';
      // This is a real in-game swap; gcsim starts Skirk E's cooldown on exit
      // and still waits for it normally. No carry attack or ability is removed.
      if(carry==='Skirk'&&skirkExitCandidates.has([...s].sort().join('|')))
        body+='if i>0 { '+a(supports[order[0]].sim,'swap')+'} ';
      const steps = plan.start?[plan.start]:[];
      for (const who of order) {
        const action=supports[who];
        body+=action.body(ctx);
        // This guaranteed transition is needed even if E/Q were on cooldown.
        if(who===holder)body+=a(action.sim,'attack');
        let actions=action.label;
        if(carry==='Xiao'&&who==='Sucrose')actions='До двух E по доступным зарядам';
        if(carry==='Xiao'&&who==='Faruzan')actions=ctx.faruzanCons>=6?'Q; если не хватает энергии, E и прицельный выстрел для частиц':'E и прицельный выстрел, Q при готовности';
        if(soleYelan&&who==='Yelan')actions='E → Q, N1; при необходимости N2 и короткое ожидание отката Q после первого круга';
        if(ctx.optionalQ&&who==='Vodyanitsa')actions+=', Q при готовности';
        if(carry==='Nefer'&&ctx.variant==='catch'&&who==='Lauma')actions='N1 → E при готовности (удержание с Росой) → Q при готовности';
        if(carry==='Nefer'&&ctx.variant==='short'&&who==='Columbina')actions='E при готовности, Q через круг при готовности, N1';
        if(who===holder) actions+=' → N1 и сразу смена на ' +carry+' (Эпос)';
        steps.push({character:who,actions});
      }
      // A conditional support setup can execute no action. Only perform this
      // field exit if the prior Skirk stance is *still active* just before E;
      // when any support actually took the field the engine cleared it already.
      if(carry==='Skirk'&&!skirkExitCandidates.has([...s].sort().join('|')))
        body+='if i>0 && .skirk.status.seven-phase-flash { '+a(supports[order[0]].sim,'swap')+'} ';
      body+=plan.core(ctx);
      // KQM Yelan's two-Skill battery variant. This E must really be ready and
      // hit; it is not an energy grant. Leave room for its travel/particle catch.
      if(soleYelan){
        body+='if i==0 && .yelan.skill.ready { yelan skill,attack; wait(30); } ';
      }
      steps.push({character:carry,actions:ctx.combo?(carry==='Mavuika'?'Q при 100+ Боевого духа → ':'')+ctx.combo.label:plan.display(ctx)});
      // Yelan's off-field Hydro needs Q and real Normal Attacks. Without a
      // second Hydro source, missing Q invalidates this Lunar-Bloom candidate.
      if(soleYelan)steps.push({character:'Yelan',actions:'После первой серии Нефер: E и N1 для частиц, если E готова'});
      const requiredBursts=soleYelan
        ? {...plan.requiredBursts,Yelan:1}
        : carry==='Xiao'&&ctx.faruzanCons>=6&&s.includes('Faruzan')
          ? {...plan.requiredBursts,Faruzan:1}:plan.requiredBursts;
      const candidate={
        id:'generated-'+carry.toLowerCase()+'-'+v.id+(holder?'-ttds-'+holder.toLowerCase():''),
        label:v.label,members:[carry,...s],active:plan.opener?carry.toLowerCase():supports[order[0]].sim,
        source:v.combo?.source??plan.source,kind:'generated',generated:true,steps,body,distance:plan.distance,
        ...(soleYelan?{sources:[plan.source,'https://keqingmains.com/q/yelan-quickguide/#ER_Requirements']}:{}),
        ...(v.combo?{carryComboId:v.combo.id,supportOrderId:v.variant,...(v.combo.settleFrames?{settleFrames:v.combo.settleFrames}:{})}:{}),
        ...(holder?{ttdsHolder:holder,ttDsAligned:true}:{}),
        ...(requiredBursts?{requiredBursts:{...requiredBursts}}:{}),
        description:'Экспериментальная ротация из командных действий; источник описывает принципы сборки, а не гарантирует точную последовательность или DPS.',
        instructions:steps.map(x=>x.character+': '+x.actions).join(' → '),
      };
      const key=rotationBehaviorKey(candidate);
      if(seen.has(key))continue;
      seen.add(key);result.push(candidate);
    }
  }
  // Exact source-informed, native-checked two-round recovery alternative.
  // The verified standard non-TTDS ordering remains separately selectable.
  if(carry==='Nefer'&&s.includes('Nahida')&&s.includes('Yelan')&&s.includes('Jahoda')){
    const original=result.find(p=>p.id==='generated-nefer-standard')
    const tail='if i==0 && .yelan.skill.ready { yelan skill,attack; wait(30); } '
    if(original?.requiredBursts?.Yelan===1&&original.body.split(tail).length===2){
      const steps=original.steps.slice(0,-1).concat([{
        character:'Yelan',actions:'После первого круга: E и N1, затем остаться на поле ещё около секунды, чтобы поймать частицы'
      }])
      const alternative={...original,id:'generated-nefer-standard-yelan-tail-catch',
        label:'Нефер: Е Лань остаётся поймать частицы первого круга',
        body:original.body.replace(tail,tail.replace('wait(30)','wait(90)')),
        steps, instructions:steps.map(x=>x.character+': '+x.actions).join(' → '),
        sources:[...original.sources,'https://keqingmains.com/q/yelan-quickguide/#Combos'],
        description:'Вариант на два круга с той же обязательной ультой Е Лань в каждом круге. При трёх кругах симулятор проверяет их отдельно.'
      }
      const key=rotationBehaviorKey(alternative);
      if(!seen.has(key))result.push(alternative)
    }
  }
  return result;
}
