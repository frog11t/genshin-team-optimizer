// Budget extended loops rely only on action-generated particles, no injected energy.
const links={Xiangling:'https://keqingmains.com/q/xiangling-quickguide/',Xiao:'https://keqingmains.com/q/xiao-quickguide/'}
const e=(a,b='skill')=>'if .'+a+'.skill.ready { '+a+' '+b+'; } ';
const q=(a,b='burst')=>'if .'+a+'.burst.ready { '+a+' '+b+'; } ';
const ev=(a)=>e(a)+q(a);
const build=(m,id,name,body)=>({id:'generated-energy-'+m[0].toLowerCase()+'-'+id,label:name,kind:'generated',carryRole:'main',source:links[m[0]],active:m[0]==='Xiao'?'faruzan':'bennett',members:[...m],distance:2.4,requiredBursts:{[m[0]]:1},body});
const recovery=(a,blocks)=>blocks.map(x=>'if .'+a+'.burst.ready { delay(1); } else { '+x+' } ').join('');
export function budgetEnergyProfiles(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||
   Array.isArray(inventory?.characters)&&members.some(k=>!inventory.characters.some(c=>c?.key===k)))return [];
 const lead=members[0],own=new Set(members);
 if(lead==='Xiangling'&&['Bennett','Xingqiu','Sucrose'].every(k=>own.has(k))){
  // Bennett taps immediately before Xiangling catches. In downtime, stay on
  // Xiangling for at least the particle flight; collect Guoba particles too.
  const recoveryBlock=e('bennett')+'xiangling attack:3; '+e('xiangling')+'xiangling attack:4,dash,attack:4; ';
  const base=recovery('xiangling',Array(3).fill(recoveryBlock))+
    q('xingqiu')+e('xingqiu','skill,attack')+q('bennett')+e('bennett')+
    e('xiangling')+'xiangling attack; '+e('sucrose')+'sucrose attack; '+q('xiangling')+
    'sucrose attack:3,dash,attack:3,dash,attack:3; ';
  return [build(members,'funnel','Сян Лин: длинный цикл с подпиткой',base+'sucrose attack:3,dash,attack:3; delay(95); ')];
 }
 if(lead==='Xiao'&&own.has('Faruzan')&&own.has('Bennett')&&(own.has('Sucrose')||own.has('Layla')||own.has('Fischl'))){
  // Faruzan's skill then aimed shot creates her Anemo particles; Xiao catches.
  const farSet=e('faruzan','skill,aim')+'xiao attack:3,dash; ';
  const anemoSet=own.has('Sucrose')?e('sucrose')+'xiao attack:3; '+e('sucrose')+'xiao attack; delay(55); ':'';
  const doubleE=e('xiao')+e('xiao')+'xiao attack:3; ';
  const support=own.has('Layla')?ev('layla'):own.has('Fischl')?'if .fischl.skill.ready { fischl skill; } else { '+q('fischl')+'} ':'';
  const battery=own.has('Sucrose');
  const one=farSet+anemoSet+doubleE+(battery?'xiao attack:3; delay(60); ':'xiao attack:4; delay(93); ');
  const base=recovery('xiao',Array(battery?4:5).fill(one))+support+q('faruzan')+ev('bennett')+doubleE;
  const plunges=Array(10).fill('jump,high_plunge').join(',');
  return [build(members,'funnel','Сяо: цикл с передачей Анемо-частиц',base+q('xiao','burst,'+plunges)+'delay(125); ')];
 }
 return [];
}
