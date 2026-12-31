// KQM Vodyanitsa 7.1, Hydro/Cryo Teams -> Neuvillette/Escoffier:
// https://keqingmains.com/q/vodyanitsa-quickguide/
// Prydwen Vodyanitsa, Neuvillette Comparisons -> Freeze 7.1, checked after 7.3:
// https://www.prydwen.gg/genshin-impact/characters/vodyanitsa
// Its Vodyanitsa N1 is explicitly conditional on Sacrificial Jade. Do not
// apply this extra swap to Ballad or other weapons, or simulate a Jade proc
// without owning/equipping the actual weapon.
const team=['Neuvillette','Furina','Vodyanitsa','Escoffier']
const shared={carry:'Neuvillette',members:team,role:'main',active:'neuvillette',distance:2.4,gearCoverage:'all-drafts',settleFrames:173}
const hardQ={Neuvillette:1,Furina:1,Escoffier:1}
const desc='Состав Нёвиллета с Фуриной, Водяницей и Эскофье. Четыре полные стандартные заряженные, 8 попаданий каждая; Q Нёвиллета, Фурины и Эскофье обязательны. Для C0 здесь только одна разновидность реакции для A1 (Заморозка), без добавления фиктивных стаков. Это не специальная C6-ротация; время и ВЭ рассчитываются по физической экипировке.'
const pCore='neuvillette skill; vodyanitsa skill; furina skill,burst; escoffier skill,burst; neuvillette charge,skill,charge,burst;'
const pStart=[['Neuvillette','E.'],['Vodyanitsa','E.'],['Furina','E, Q.'],['Escoffier','E, Q.'],['Neuvillette','C, E, C, Q.']]
const pLink='https://www.prydwen.gg/genshin-impact/characters/vodyanitsa'
export const neuvVodyFreezeRows=Object.freeze([
 Object.freeze({...shared,id:'neuv-vody-esco-furina-prydwen-non-jade',link:pLink,author:'Prydwen · Freeze 7.1, checked 29.12.2026',requiredBursts:hardQ,
  body:pCore+' neuvillette charge:2;',title:'Нёвиллет: Фурина, Водяница, Эскофье (без смены под Нефрит)',
  moves:[...pStart,['Neuvillette','Ещё две полные C без промежуточной смены.']],description:desc+' Вариант Prydwen без указанной смены под Жертвенный нефрит, только для прочих катализаторов. Естественное ожидание перезарядки E Нёвиллета входит в длительность; проверяем не более 25,5 с за круг по указанным 25с Prydwen.'}),
 Object.freeze({...shared,id:'neuv-vody-esco-furina-prydwen-jade',link:pLink,author:'Prydwen · Freeze 7.1, Sacrificial Jade; checked 29.12.2026',requiredBursts:hardQ,
  body:pCore+' vodyanitsa attack; neuvillette charge:2;',title:'Нёвиллет: Фурина, Водяница, Эскофье (Жертвенный нефрит)',
  moves:[...pStart,['Vodyanitsa','N1 для указанной смены под Нефрит.'],['Neuvillette','Ещё две полные C.']],description:desc+' Только при действительном Жертвенном нефрите: указанная источником промежуточная смена на Водяницу N1. Оружие не подменяется. В проверенной неподвижной модели пассив Нефрита истекает до N1 Водяницы, а короткая смена не восстанавливает его за требуемые 5с; поэтому две заключительные C честно рассчитаны без этого HP-баффа. Не обещает полного аптайма Нефрита. Естественное ожидание перезарядки E Нёвиллета входит в длительность; проверяем не более 25,5 с за круг по указанным 25с Prydwen.'}),
 Object.freeze({...shared,id:'neuv-vody-esco-furina-kqm-dual-vody',link:'https://keqingmains.com/q/vodyanitsa-quickguide/',author:'KQM · Vodyanitsa 7.1; checked 29.12.2026',requiredBursts:{...hardQ,Vodyanitsa:2},
  body:'neuvillette skill; furina skill,dash,attack:3; escoffier skill,burst; vodyanitsa skill,burst; furina burst; neuvillette charge,skill,charge,burst; escoffier skill,attack; vodyanitsa skill,burst; neuvillette charge:2;',
  title:'Нёвиллет: Фурина, Водяница, Эскофье (KQM, два E/Q Водяницы)',
  moves:[['Neuvillette','E.'],['Furina','E D N3.'],['Escoffier','E Q.'],['Vodyanitsa','E Q.'],['Furina','Q.'],['Neuvillette','C E C Q.'],['Escoffier','E N1.'],['Vodyanitsa','E Q.'],['Neuvillette','Две C.']],description:desc+' KQM требует две E и две Q Водяницы; их нельзя пропускать при нехватке ВЭ. Два выхода Эскофье также сохраняются. Реальная перезарядка двух E Водяницы по 16с даёт устойчивые круги 32с в модели, ожидания этих E и E Эскофье включены в длительность; ограничение проверки 32,5с. Это измерение симуляции, не опубликованный KQM тайминг.'}),
])
export function checksNeuvVodyFreeze(p,b,m=p?.members){
 if(m?.length!==4||m[0]!=='Neuvillette'||!team.every(k=>m.includes(k)))return null
 const i=neuvVodyFreezeRows.findIndex(x=>[p?.id,p?.baseId].includes('source-'+x.id)&&b?.trim()===x.body)
 return i===0?'plain':i===1?'jade':i===2?'kqm':null
}
export const validNeuvVodyWeapon=(mode,key)=>mode==='jade'?key==='SacrificialJade':mode==='plain'?typeof key==='string'&&key!=='SacrificialJade':true
export function provesNeuvVodyFreeze(s,m,n,mode){
 if(!Number.isInteger(n)||n<2||!['plain','jade','kqm'].includes(mode))return false
 const h=(k,key)=>s?.source_damage_instances?.[m.indexOf(k)]?.sources?.[key],a=(k,move)=>s?.character_actions?.[m.indexOf(k)]?.sources?.[move]
 const exact=(x,count)=>x?.min===count&&x?.max===count,zero={min:0,max:0,mean:0}
 const kqm=mode==='kqm'
 // Real cooldown waits in the published 25s Prydwen rotation are counted in
 // damage duration. No fabricated energy, stamina or explicit filler.
 if(!m.every((who,i)=>['skill_cd','burst_cd','swap_cd','insufficient_energy','insufficient_stamina'].every(k=>{
   const allowed=kqm?(who==='Vodyanitsa'&&k==='skill_cd'||who==='Escoffier'&&['skill_cd','swap_cd'].includes(k)):(who==='Neuvillette'&&k==='skill_cd'||who==='Vodyanitsa'&&k==='swap_cd')
   const v=s?.failed_actions?.[i]?.[k]?.max
   return Number.isFinite(v)&&v>=0&&(allowed||v===0)
 })))return false
 if(!Number.isFinite(s.duration?.max)||s.duration.max>(kqm?32.5:25.5)*n+173/60+0.1)return false
 return exact(a('Neuvillette','charge'),4*n)&&exact(h('Neuvillette','Charged Attack: Equitable Judgment'),32*n)&&
  exact(h('Neuvillette','Charge Attack')??zero,0)&&exact(a('Neuvillette','skill'),2*n)&&exact(a('Neuvillette','burst'),n)&&
  exact(a('Furina','skill'),n)&&exact(a('Furina','attack')??zero,kqm?3*n:0)&&exact(a('Furina','burst'),n)&&
  exact(a('Escoffier','skill'),(kqm?2:1)*n)&&exact(a('Escoffier','attack')??zero,kqm?n:0)&&exact(a('Escoffier','burst'),n)&&
  exact(a('Vodyanitsa','skill'),(kqm?2:1)*n)&&exact(a('Vodyanitsa','burst')??zero,kqm?2*n:0)&&exact(a('Vodyanitsa','attack')??zero,mode==='jade'?n:0)
}

export function provesNeuvVodyFreezeSample(logs,m,rounds,mode){
 const actor=m.indexOf('Neuvillette')
 if(actor<0||!Array.isArray(logs))return false
 const marks=logs.filter(e=>e?.event==='user'&&/^go-team-round-end:[0-9]+$/.test(e.msg??''))
 const limit=(mode==='kqm'?32.5:25.5)*60
 if(marks.length!==rounds||!marks.every((row,i)=>row.msg==='go-team-round-end:'+i&&Number.isFinite(row.frame)&&row.frame>(marks[i-1]?.frame??0)&&row.frame-(marks[i-1]?.frame??0)<=limit))return false
 const starts=logs.filter(e=>e?.char_index===actor&&e.event==='action'&&/^executed charge(?:\[.*\])?$/.test(e.msg??''))
 const hits=logs.filter(e=>e?.char_index===actor&&e.event==='damage'&&e.msg==='Charged Attack: Equitable Judgment')
 return starts.length===4*rounds&&hits.length===32*rounds&&starts.every((row,i)=>hits.filter(e=>e.frame>=row.frame&&e.frame<(starts[i+1]?.frame??Infinity)).length===8)
}
