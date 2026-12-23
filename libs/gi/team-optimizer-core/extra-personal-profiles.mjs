const data={
 Venti:{link:'https://keqingmains.com/q/venti-quickguide/#On-Field_DPS',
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
  const faruzan=inventory?.characters?.find(x=>x?.key==='Faruzan');
  const f=(faruzan?.constellation??0)>=6?ready('faruzan','skill'):ready('faruzan','skill','skill,aim');
  const albedo=members.includes('Albedo');
  const situ=albedo?eq('albedo'): 'if .fischl.skill.ready { fischl skill; } else { '+ready('fischl','burst')+'} ';
  const base=f+ready('faruzan','burst')+(albedo?situ+eq('bennett'):eq('bennett')+situ)+eq('venti');
  return [
   make('attack-long','Венти: три серии усиленных обычных','faruzan',base+'venti attack:5,dash,attack:5; '+ready('venti','skill')+'venti attack:5; '+ready('bennett','skill')+'delay(40); '),
   make('attack-short','Венти: две серии усиленных обычных','faruzan',base+'venti attack:5,dash,attack:5; '+ready('bennett','skill')+'delay(120); '),
  ];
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
