const data={
 Venti:{link:'https://keqingmains.com/q/venti-quickguide/#Example_Teams-2',
  teams:[['Venti','Faruzan','Fischl','Bennett'],['Venti','Faruzan','Albedo','Bennett']]},
 Kaeya:{link:'https://keqingmains.com/q/kaeya-quickguide/',
  teams:[['Kaeya','Chongyun','Aino','LanYan'],['Kaeya','Rosaria','Xiangling','Bennett']]},
};
const eq=(n)=>'if .'+n+'.skill.ready { '+n+' skill; } if .'+n+'.burst.ready { '+n+' burst; } ';
const ready=(n,spell,act=spell)=>'if .'+n+'.'+spell+'.ready { '+n+' '+act+'; } ';
export function extraPersonalRosters(carry){
 const p=data[carry];return p?p.teams.map(members=>({members:[...members],source:p.link,role:'main'})):[]
}
export function extraPersonalRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const c=members[0],p=data[c]
 if(!p||!p.teams.some(t=>t.every(k=>members.includes(k)))||
   Array.isArray(inventory?.characters)&&members.some(k=>!inventory.characters.some(x=>x?.key===k)))return []
 const make=(key,label,active,body)=>({id:'generated-'+c.toLowerCase()+'-personal-'+key,label,
  source:p.link,kind:'generated',carryRole:'main',members:[...members],active,distance:2.4,body});
 if(c==='Venti'){
  const faruzan=inventory?.characters?.find(x=>x?.key==='Faruzan'),cons=faruzan?.constellation??0;
  const albedo=members.includes('Albedo');
  // KQM Luna V gives a full three-string personal rotation, not the old
  // arbitrary two-string short variant. With C6 Faruzan + Fischl, the exact
  // sourced 20s profile already exists in sourced-venti-qa-20261226.mjs; do
  // not let a shorter generated duplicate bypass its mandatory Q evidence.
  if(!albedo&&cons>=6)return [];
  // Same KQM section also provides the pre-C6 Fischl and both Albedo orders.
  // Preserve those supported fallback rosters, but use their stated action
  // order and Faruzan's actual 20s Q cooldown. Dynamic idle is elapsed time,
  // not extra attacks or damage. All three essential Q must cast each round.
  const f=(cons>=6?'faruzan skill; ':'faruzan skill,aim; ')+ready('faruzan','burst');
  const b=eq('bennett'),v=eq('venti'),norm='venti attack:5,dash,attack:5,skill,attack:5; ';
  const a=cons>=6?'albedo skill; if .albedo.burst.ready { albedo burst; } else { albedo attack:2; } ':'albedo skill,attack; ';
  const oz='if .fischl.skill.ready { fischl skill; } else { fischl burst; } ';
  const start=albedo&&cons<2?'albedo':'faruzan';
  const sequence=albedo?(cons<2?a+f:f+a)+b+v+'bennett skill; '+norm
    :f+b+oz+v+norm+'bennett skill,attack:2; ';
  const result=make('attack-sustained','Венти: цикл KQM с полной ультой',start,
    'let cycleStart=f(); '+sequence+'let cycleElapsed=f()-cycleStart; if cycleElapsed<1200 { wait(1200-cycleElapsed); }');
  return [{...result,requiredBursts:{Venti:1,Faruzan:1,Bennett:1},
    description:'Порядок действий KQM (Луна V). Венти, Фарузан и Беннет должны использовать ульту в каждом круге; остаток 20 секунд до следующей ульты Фарузан учитывается как ожидание.'}];
 }
 if(members.includes('Chongyun')){
  const base=eq('chongyun')+eq('aino')+'aino attack; '+ready('lanyan','skill','skill,skill')+ready('lanyan','burst')+eq('kaeya');
  return [
   make('cryo-infusion','Кэйа: окно Крио инфузии','chongyun',base+'kaeya attack:4,dash,attack:4,dash,attack:4; '+ready('kaeya','skill')+'kaeya attack:4; delay(45); '),
   make('cryo-short','Кэйа: Крио инфузия, короткое окно','chongyun',base+'kaeya attack:4,dash,attack:4; '+ready('kaeya','skill')+'kaeya attack:4; delay(110); '),
  ];
 }
 // Reverse Melt is a dual-damage composition; it enters Kaeya's results only
 // when the simulator actually measures him as the highest contributor.
 const melt=ready('kaeya','skill')+eq('bennett')+eq('rosaria')+ready('xiangling','burst')+ready('xiangling','skill')+eq('kaeya');
 return [make('reverse-melt','Кэйа: обратное Таяние','kaeya',
  melt+'kaeya attack:4,dash,attack:4; '+ready('bennett','skill')+ready('rosaria','skill')+ready('kaeya','skill')+'kaeya attack:4; delay(50); ')];
}
