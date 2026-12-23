// Mualani's personal forward-Vape teams from KQM sample rotations. These
// are candidate scripts: the native sim determines damage shares and auras.
const url='https://keqingmains.com/q/mualani-quickguide/#Example_Teams';
const e=(n,a=n+' skill; ')=>'if .'+n+'.skill.ready { '+a+'} ';
const q=n=>'if .'+n+'.burst.ready { '+n+' burst; } ';
const mavuikaBurst='if .mavuika.fightingspirit>=100 { mavuika burst; } ';
const p={
 Sucrose:e('sucrose'),Citlali:e('citlali','citlali skill,attack; '),
 Dehya:e('dehya','dehya skill,skill; '),Xilonen:e('xilonen','xilonen skill,attack:2; '),
 KaedeharaKazuha:e('kazuha','kazuha skill,high_plunge; '),
 Zhongli:e('zhongli','zhongli skill[hold=1],dash; '),
 Xiangling:q('xiangling')+e('xiangling'),
 Yelan:q('yelan')+e('yelan','yelan skill,attack; '),
 LanYan:e('lanyan','lanyan skill,attack; ')+q('lanyan'),
 Lynette:e('lynette','lynette skill,attack; ')+q('lynette'),
 Kachina:e('kachina'),Chiori:e('chiori','chiori skill,skill; '),
};
const raw=[
 ['Mavuika','Xilonen','Sucrose',['Xilonen','Sucrose','Mavuika']],
 ['Mavuika','Xilonen','Citlali',['Xilonen','Citlali','Mavuika']],
 ['Dehya','Xilonen','Sucrose',['Xilonen','Sucrose','Dehya']],
 ['Xiangling','KaedeharaKazuha','Zhongli',['Zhongli','KaedeharaKazuha','Xiangling']],
 ['Xiangling','Yelan','LanYan',['Yelan','LanYan','Xiangling']],
 ['Xiangling','Yelan','Zhongli',['Yelan','Zhongli','Xiangling']],
 ['Xiangling','Lynette','Kachina',['Kachina','Lynette','Xiangling']],
 ['Xiangling','LanYan','Kachina',['Kachina','LanYan','Xiangling']],
 ['Chiori','Mavuika','Xilonen',['Xilonen','Chiori','Mavuika']],
];
const key=r=>r.slice(0,3).join('-').toLowerCase();
export function mualaniCarryRosters(){
 return raw.map(r=>({members:['Mualani',...r.slice(0,3)],role:'main',source:url}))
}
export function mualaniCarryRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||members[0]!=='Mualani'||new Set(members).size!==4)return []
 const r=raw.find(r=>r.slice(0,3).every(k=>members.includes(k)))
 if(!r||Array.isArray(inventory?.characters)&&members.some(k=>!inventory.characters.some(c=>c?.key===k)))return []
 const order=r[3];
 const opener=order[0]==='Yelan'?'':'mualani attack; ';
 // 91-frame ride per fully built bite follows the simulator cadence present
 // in published KQM DB script. No borrowed stats or fabricated stack settings.
 const bites='mualani skill,walk[f=91],attack,walk[f=91],attack,walk[f=91],attack,walk[f=1]; ';
 const make=(useMavQ,biteCount)=>{
  const support=order.map(k=>k==='Mavuika'?e('mavuika')+(useMavQ?mavuikaBurst:''):p[k]).join('');
  const own=biteCount===3?bites:'mualani skill,walk[f=91],attack,walk[f=91],attack,walk[f=1]; ';
  return {
   id:'generated-mualani-vape-'+key(r)+'-'+biteCount+(useMavQ?'-mavuika-q':''),label:'Муалани: '+biteCount+' усиленных укуса через Пар',
   kind:'generated',carryRole:'main',source:url,members:['Mualani',...r.slice(0,3)],active:opener?'mualani':'yelan',distance:2.4,
   body:opener+support+own+q('mualani')+'delay(45); ',
   steps:[...order.map(character=>({character,actions:character==='Mavuika'&&!useMavQ?'Только короткая E, урон вне поля':'Подготовка ауры и баффов'})),
    {character:'Mualani',actions:biteCount+' усиленных укуса → Q при готовности'}],
   instructions:'Вейп и доля личного урона проверяются после симуляции; роль Мавуики не заменяет окно Муалани.',
  }
 }
 return [make(false,3),make(false,2),...(order.includes('Mavuika')?[make(true,3)]:[])]
}
