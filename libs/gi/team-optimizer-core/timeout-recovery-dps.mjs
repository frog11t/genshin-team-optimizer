// Bounded replacement rotations for source scripts that can stall on real builds.
// The source describes the team and carry actions; execution remains measured.
const act=(name,actions)=>name+' '+actions+'; '
const ready=(name,action,actions=action)=>'if .'+name+'.'+action+'.ready { '+act(name,actions)+'} '
const skill=n=>ready(n,'skill')
const burst=n=>ready(n,'burst')
const eq=n=>skill(n)+burst(n)
const funnel=(from,to,sequence='skill')=>ready(from,'skill',sequence)+act(to,'attack')+'delay(38); '
const id=keys=>keys.slice().sort().join('+')
const noelleSource='https://keqingmains.com/noelle/'
const dilucSource='https://keqingmains.com/q/diluc-quickguide/#Teams'
const hydroRefill=(h,a,cc)=>{
 const anemo=ready(a,'skill',a==='kazuha'?'skill,high_plunge':'skill')
 const hydroHit=skill(h)+act(h,'attack')+'delay(28); '
 const swapCatch=anemo+act(h,'attack')+'delay(33); '
 const low=body=>'if .'+h+'.burst.ready { delay(1); } else { '+body+'} '
 // E particles are caught by their generator. Sacrificial's real reset, if it
 // happens, permits another E after Q. No energy is set or added by this script.
 const prefill=hydroHit+low(funnel('bennett',h)+swapCatch+act(h,'attack:3'))+
   low(funnel('bennett',h)+hydroHit+act(h,'attack:3'))+
   low(act(h,'attack:3')+hydroHit)
 const field=burst(h)+hydroHit+skill('bennett')+burst('bennett')+anemo+
   (cc.get('Bennett')>=6?'':burst('diluc'))+
   act('diluc','attack:2,skill,attack:2,skill,attack:2,skill,attack:4,dash,attack:3')
 // When short, catch other real particles instead of overloading the faster
 // template with permanent idle time. Keep Diluc fed in the normal exit step.
 const tail=funnel('bennett','diluc')+hydroHit+
   low(funnel('bennett',h)+swapCatch+act(h,'attack:3'))+
   low(funnel('bennett',h)+hydroHit+act(h,'attack:3'))+'delay(70); '
 return prefill+field+tail
}
const geoActor={YunJin:'yunjin',Kachina:'kachina',Navia:'navia',Albedo:'albedo'}
const templates=[
 ...[['YunJin','Furina'],['Kachina','Furina'],['Kachina','Fischl'],['Navia','Furina'],['Albedo','Furina']].map(([geo,flex])=>{
  const g=geoActor[geo], support=flex.toLowerCase()
  const prep=geo==='YunJin'?burst(g)+funnel(g,'noelle','skill[hold=2]'):
   geo==='Kachina'?funnel(g,'noelle')+(flex==='Furina'?burst(g):''):
   geo==='Navia'?burst(g)+funnel(g,'noelle'):funnel(g,'noelle')
  return {members:['Noelle','Gorou',geo,flex],key:'noelle-'+geo.toLowerCase()+'-'+support,
   source:noelleSource,active:support,name:'Ноэлль: Гео-атаки с подпиткой Горо',
   required:{Noelle:1},
   body:()=> (flex==='Furina'?eq('furina'):'if .fischl.skill.ready { fischl skill; } else { '+burst('fischl')+'} ')+
    burst('gorou')+prep+funnel('gorou','noelle')+skill('noelle')+
    'if .noelle.burst.ready { delay(1); } else { delay(98); } '+
    ready('noelle','burst','burst,attack:3,dash,attack:3,dash,attack:3')+
    funnel('gorou','noelle')+act('noelle','attack:3,dash,attack:3,dash,attack:4')+
    (geo==='YunJin'?funnel(g,'noelle','skill[hold=2]'):geo==='Navia'?funnel(g,'noelle'):'')+
    'delay(115); '
  }
 }),
 ...['Xingqiu','Yelan'].flatMap(hydro=>['Sucrose','KaedeharaKazuha'].map(anemo=>{
  const a=anemo==='Sucrose'?'sucrose':'kazuha', h=hydro.toLowerCase();
  return {members:['Diluc','Bennett',hydro,anemo],key:'diluc-vape-'+h+'-'+a,
   source:dilucSource,active:'bennett',name:'Дилюк: обычные атаки и три E через Пар',
   refill:cc=>hydroRefill(h,a,cc),
   required:cc=>cc.get('Bennett')>=6?{Bennett:1,[hydro]:1}:{Diluc:1,[hydro]:1},
   body:cc=>skill('bennett')+ready(a,'skill',a==='kazuha'?'skill,high_plunge':'skill')+
    skill(h)+act(h,'attack')+'delay(45); '+burst(h)+burst('bennett')+
    (cc.get('Bennett')>=6?'':burst('diluc'))+
    act('diluc','attack:2,skill,attack:2,skill,attack:2,skill,attack:4,dash,attack:3')+
    funnel('bennett','diluc')+skill(h)+act(h,'attack')+'delay(153); delay(90); '
  }
 })),
]
const byRoster=new Map(templates.map(p=>[p.members[0]+'@'+id(p.members),p]))
const meta=rows=>new Map((Array.isArray(rows)?rows:[]).map(x=>[typeof x==='string'?x:x?.key,typeof x==='string'?0:x?.constellation??0]))
export function timeoutRecoveryRosters(carry,rows){
 if(carry!=='Noelle'&&carry!=='Diluc')return []
 const owned=meta(rows)
 return templates.filter(p=>p.members[0]===carry&&p.members.every(k=>owned.has(k)))
  .map(p=>({members:[...p.members],source:p.source,sourceProfiles:p.refill?2:1,role:'main'}))
}
export function timeoutRecoveryRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const p=byRoster.get(members[0]+'@'+id(members))
 if(!p)return []
 const cc=meta(inventory?.characters)
 if(Array.isArray(inventory?.characters)&&!p.members.every(k=>cc.has(k)))return []
 const base={id:'generated-recovery-'+p.key,kind:'generated',generated:true,members:[...p.members],label:p.name,carryRole:'main',
   source:p.source,active:p.active,distance:2.4,body:p.body(cc),requiredBursts:{...(typeof p.required==='function'?p.required(cc):p.required)},
   description:'Версия без ожидания действий на кулдауне: урон учитывается только после проверки двух кругов и роли ДД.',
   steps:[...p.members.slice(1).map(character=>({character,actions:'Подготовка и частицы'})),{character:p.members[0],actions:p.name.split(': ')[1]}]}
 if(!p.refill)return [base]
 return [base,{...base,id:base.id+'-energy',
  label:'Дилюк: Пар с подпиткой Гидро',body:p.refill(cc),
  source:'https://keqingmains.com/diluc/#Vaporize',
  description:'Вариант с реальными частицами и условным выходом Гидро перед второй ротацией. Обязательные ульты сохраняются.',
 }]
}
export function timeoutRecoveryGear(carry){
 if(carry==='Noelle')return {sets:['HuskOfOpulentDreams','MarechausseeHunter','GladiatorsFinale'],
   weapons:['FavoniusGreatsword','RedhornStonethresher','SerpentSpine','Whiteblind'],
   weights:{def_:1.45,critRate_:2.15,critDMG_:1.1,enerRech_:1.7,geo_dmg_:1.5,atk_:.42},
   mainStats:{sands:['def_','enerRech_','atk_'],goblet:['geo_dmg_','def_'],circlet:['critRate_','critDMG_']},softMains:true}
 return null
}
