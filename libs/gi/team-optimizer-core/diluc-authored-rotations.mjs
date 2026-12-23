// Sourced, bounded Diluc alternates. Builds and particle rates are not borrowed
// from reference simulations. Essential reaction-source bursts remain required.
const cast=(n,a)=>n+' '+a+'; '
const ready=(n,a,sequence=a)=>'if .'+n+'.'+a+'.ready { '+cast(n,sequence)+'} '
const e=(n,a)=>ready(n,'skill',a)
const q=(n,a)=>ready(n,'burst',a)
const trio='attack,skill,attack,skill,attack,skill'
const window='if .diluc.skill.ready { '+cast('diluc',trio)+'} else { diluc attack:3; } '
const cryoCatch=e('kaeya','skill,attack:2')
// If opening Q is unavailable in C6 repeat, check it after the two existing particle-generating actions.
const bennettKazuhaSkills=e('bennett')+e('kazuha','skill[hold=1],high_plunge')
const meltBuffSetup=c6=>c6?'if i>0 && !.bennett.burst.ready { '+bennettKazuhaSkills+q('bennett')+'} else { '+q('bennett')+bennettKazuhaSkills+'} ':q('bennett')+bennettKazuhaSkills
const rotations=[
  {
    id:'diluc-double-hydro',name:'Дилюк: Пар с Син Цю и Е Лань',
    members:['Diluc','Bennett','Xingqiu','Yelan'],active:'yelan',
    source:'https://db.kqm.gg/db/zC6Cg6Bb8nFj',
    supportBursts:{Xingqiu:1,Yelan:.5},
    body:()=>q('yelan','burst,attack')+e('yelan','skill,attack:2')+q('xingqiu','burst,attack')+
      q('bennett','burst,attack')+e('bennett','skill,attack')+q('diluc')+window+
      e('yelan','skill,attack:2')+e('xingqiu','skill,dash,attack:2')+e('bennett','skill,attack')+
      cast('diluc','attack:3,dash,attack:2')+window+e('xingqiu','skill,attack:2')+'delay(45); delay(95); ',
    steps:[['Yelan','Гидро и частицы'],['Xingqiu','Q в каждом круге; E и сбор частиц'],['Bennett','Усиление и частицы'],['Diluc','Q и два окна обычных атак с E']],
    note:'Син Цю использует Q в каждом круге. Е Лань помогает частицами и применяет Q при наличии энергии.',
  },
  {
    id:'diluc-kaeya-melt',name:'Дилюк: Таяние с Кэйей и Кадзухой',
    members:['Diluc','Bennett','Kaeya','KaedeharaKazuha'],active:'kaeya',
    source:'https://keqingmains.com/kazuha/#Example_Forward_Melt_Teams',
    // A mandatory off-field Cryo source each round prevents an empty Melt plan.
    // Kazuha's opening Cryo Q is extra application; Kaeya Q continues in round 2.
    supportBursts:{Kaeya:1,KaedeharaKazuha:.5},
    body:c6=>cryoCatch+(c6?e('kazuha','skill,high_plunge'):'if i==0 { '+q('kazuha')+'} ')+
      meltBuffSetup(c6)+
      'if !.kaeya.burst.ready { '+cryoCatch.replace('attack:2;','attack:2; delay(34);')+'} '+
      q('kaeya')+e('kaeya','skill,attack')+'if i>0 { delay(110); } '+
      (c6?window+q('diluc')+cast('diluc','attack:4'):q('diluc')+window)+
      e('bennett','skill,attack')+e('kazuha','skill,high_plunge')+cryoCatch+
      'delay(150); '+cryoCatch+e('kazuha','skill,high_plunge')+e('bennett','skill,attack')+'delay(95); '+
      'if i==0 && !.kaeya.burst.ready { '+(c6?'delay(107); if !.bennett.burst.ready { wait(48); } else { delay(48); } ':'delay(155); ')+cryoCatch+'} ',
    // The C6 source intentionally starts without Kazuha Q. When Bennett
    // provides infusion, the actual plan instead requires Bennett's Q.
    c6SupportBursts:{Kaeya:1,Bennett:1},
    steps:[['Kaeya','E для Крио, затем Q; при нужде ещё E и сбор частиц'],['KaedeharaKazuha','Крио в начале, развеивание Пиро после Беннета'],['Bennett','Усиление и частицы'],['Diluc','Три E с обычными атаками в окне Крио']],
    note:'Кэйа применяет Q в обоих кругах. При нехватке энергии собирает реальные частицы от E перед вторым кругом.',
  },
]
const keyOf=row=>typeof row==='string'?row:row?.key
export function dilucAuthoredRosters(carry,characters){
 if(carry!=='Diluc')return []
 const owned=Array.isArray(characters)?new Set(characters.map(keyOf)):null
 return rotations.filter(p=>!owned||p.members.every(k=>owned.has(k))).map(p=>({
   members:[...p.members],role:'main',source:p.source,sourceProfiles:1,
 }))
}
export function dilucAuthoredRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||members[0]!=='Diluc'||new Set(members).size!==4)return []
 const p=rotations.find(x=>x.members.every(k=>members.includes(k)))
 if(!p||Array.isArray(inventory?.characters)&&p.members.some(k=>!inventory.characters.some(x=>keyOf(x)===k)))return []
 const c6=inventory?.characters?.find(c=>keyOf(c)==='Bennett')?.constellation>=6
 const support=p.c6SupportBursts&&c6?p.c6SupportBursts:p.supportBursts
 return [{
   id:'generated-'+p.id,kind:'generated',carryRole:'main',members:[...p.members],active:p.active,
   label:p.name,source:p.source,distance:2.4,body:p.body(c6),
   requiredBursts:{Diluc:1,...support},description:p.note,
   steps:p.steps.map(([character,actions])=>({character,actions})),
 }]
}
