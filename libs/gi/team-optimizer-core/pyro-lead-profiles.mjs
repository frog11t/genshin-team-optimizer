// Practical bounded personal-DPS candidates. Optional bursts never block on
// Energy. These rotations do not override the measured main-DPS gate.
const sources={
 HuTao:'https://keqingmains.com/q/xilonen-quickguide/',
 Arlecchino:'https://keqingmains.com/q/arlecchino-quickguide/',
}
const rosters={
 HuTao:[
  ['HuTao','Furina','Yelan','Xilonen'],
  ['HuTao','Xingqiu','Yelan','Xilonen'],
  ['HuTao','Furina','Yelan','Jean'],
  ['HuTao','Furina','Yelan','Xianyun'],
  ['HuTao','Xingqiu','Yelan','Zhongli'],
 ],
 Arlecchino:[
  ['Arlecchino','Yelan','Bennett','Xilonen'],
  ['Arlecchino','Yelan','Bennett','KaedeharaKazuha'],
  ['Arlecchino','Yelan','Bennett','Sucrose'],
  ['Arlecchino','Bennett','Chevreuse','Fischl'],
  ['Arlecchino','Nicole','Chevreuse','Fischl'],
  ['Arlecchino','Mona','Nicole','Fischl'],
 ],
};
const ready=(n,k,actions=k)=>'if .'+n+'.'+k+'.ready { '+n+' '+actions+'; } ';
const e=(n,a)=>ready(n,'skill',a);
const q=(n,a)=>ready(n,'burst',a);
const eq=n=>e(n)+q(n);
export function pyroLeadRosters(carry){
 return (rosters[carry]??[]).map(members=>({members:[...members],role:'main',source:sources[carry]}));
}
export function pyroLeadRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return [];
 const carry=members[0], rows=rosters[carry];
 const team=rows?.find(r=>r.every(k=>members.includes(k)));
 if(!team||Array.isArray(inventory?.characters)&&members.some(k=>!inventory.characters.some(c=>c?.key===k)))return [];
 const tag=team.slice(1).join('-').toLowerCase();
 const create=(id,label,active,body,extras={})=>({id:'generated-'+carry.toLowerCase()+'-bounded-'+tag+'-'+id,
  members:[...team],kind:'generated',carryRole:'main',active,body,distance:2.4,label,source:sources[carry],...extras});
 const y=q('yelan','burst,attack')+e('yelan','skill,attack');
 const x=e('xilonen','skill,attack:2');
 const xq=q('xingqiu','burst,attack');
 const f=e('furina','skill,dash')+q('furina');
 const oz='fischl attack; if .fischl.skill.ready { fischl skill; } else { '+q('fischl')+'} ';
 if(carry==='HuTao'){
  const fur=team.includes('Furina'), fox=team.includes('Xilonen'), crane=team.includes('Xianyun');
  const src=fur?(fox?q('xilonen')+f+x+y:crane?f+y+e('xianyun','skill,high_plunge'):f+y+eq('jean')):
    (fox?xq+x+y+e('xingqiu','skill,attack'):xq+e('xingqiu')+e('zhongli','skill[hold=1]')+y);
  const starter=fur?(fox?'xilonen':'furina'):'xingqiu';
  const variants=[]
  for(const [key,cancel,n] of crane?[['plunge','jump,high_plunge',5],['jump','jump',6]]:
     [['jump','jump',6],...((inventory?.characters?.find(c=>c?.key==='HuTao')?.constellation??0)>=1?[['dash','dash',7]]:[])]){
   const combo=Array(n).fill('attack:2,charge,'+cancel).join(',');
   const tail=e('yelan','skill,attack:2')+(fox?x:'')+'delay(75); ';
   const plunge=crane&&key==='plunge'
   const field='hutao skill,'+combo+'; '
   // KQM pairs Starwicker with N2CJP. A normal jump can't produce a native
   // Hu Tao high plunge, and a Starwicker jump cannot be a grounded cancel.
   // Only the plunge draft requires Xianyun Q; its lack never queues an invalid
   // airborne move, and the separate grounded rotation remains available.
   const window=plunge?
    'if !.xianyun.burst.ready { wait(140); } if .xianyun.burst.ready { xianyun burst; '+field+
    '} else { hutao skill,attack:2,charge,attack:2,charge,attack:3; } ':field
   const source=crane?{source:'https://keqingmains.com/q/xianyun-quickguide/#Example_Teams',
    ...(!plunge?{description:'Наземный вариант с отменой прыжком, без Q Сянь Юнь.'}:{})}:{}
   variants.push(create(key,'Ху Тао: '+n+' N2C'+(cancel==='dash'?' с рывком':plunge?' в падении':' с прыжком'),starter,
    src+window+q('hutao')+tail,plunge?{...source,requiredBursts:{Xianyun:1}}:source));
  }
  return variants;
 }
 const n='arlecchino', be=team.includes('Nicole')?'nicole':'bennett';
 const opener=e(n);
 const base=team.includes('Mona')?opener+eq(be)+oz+q('mona','burst,attack')+
   n+' charge,attack:3; '+e('mona','attack,skill,attack'):
   team.includes('Chevreuse')?opener+eq(be)+oz+e('chevreuse','skill[hold=1]')+q('chevreuse'):
   team.includes('Xilonen')?opener+e('bennett')+x+y+q('bennett','burst,attack'):
   team.includes('Sucrose')?y+opener+eq('bennett')+e('sucrose','attack:3,skill,dash'):
   opener+e('bennett')+y+q('bennett','burst,attack')+e('kazuha','skill[hold=1],high_plunge');
 const collect=team.includes('Mona')?'':'attack:'+(team.includes('Chevreuse')?'1':'3')+',charge,';
 const active=team.includes('Sucrose')?'yelan':'arlecchino';
 return [5,4].map(steps=>create('n3d-'+steps,'Арлекино: '+steps+' N3D',active,
   base+n+' '+collect+Array(steps).fill('attack:3,dash').join(',')+',attack; delay(65); '));
}
