// Authored Traveler rotations; GOOD-owned gear and the measured carry-role gate apply.
const QA = 'https://db.kqm.gg/db/DPJKQLFhqfMK'
const QH = 'https://db.kqm.gg/db/b96CWmcQ9Kwh'
const QV = 'https://keqingmains.com/q/vodyanitsa-quickguide/#Example_Teams'
const QW = 'https://keqingmains.com/q/hydro-traveler-quickguide/#Teams'
const A='TravelerAnemo', H='TravelerHydro'
const cast=(who,what)=>who+' '+what+'; '
const ready=(who,key,actions=key)=>'if .'+who+'.'+key+'.ready { '+cast(who,actions)+'} '
const skill=(who,act='skill')=>ready(who,'skill',act)
const burst=who=>ready(who,'burst')
const fullHydro='skill[hold=1]'
const holdAnemo='skill[hold=1]'
const owners=inventory=>new Map((Array.isArray(inventory?.characters)?inventory.characters:[])
 .map(c=>[typeof c==='string'?c:c?.key,c]).filter(([key])=>typeof key==='string'))
const definitions = [
 {
  id:'hydro-vodyanitsa-mona-albedo', members:[H,'Vodyanitsa','Mona','Albedo'], source:QV, active:'albedo',
  label:'Гидро Путешественник: полное удержание навыка с Водяницей',
  requiredBursts:{Mona:.5},
  body:()=>skill('albedo','skill,attack')+burst('mona')+cast('mona','attack')+
    skill('vodyanitsa')+cast('mona','attack')+skill('mona','skill,attack')+
    cast('travelerhydro',fullHydro+',attack,charge')+
    'if phase == 0 && .vodyanitsa.burst.ready { vodyanitsa burst; } else { '+burst('travelerhydro')+'} phase=1-phase; ',
  steps:[['Albedo','E → N1'],['Mona','Q → N1'],['Vodyanitsa','E'],['Mona','N1 → E → N1'],[H,'hE полностью → N1C'],['Vodyanitsa','Q по очереди с Q Путешественника']],
 },
 {
  id:'hydro-freeze-citlali-escoffier', members:[H,'Furina','Citlali','Escoffier'], source:QH, active:'furina',
  label:'Гидро Путешественник: полное удержание навыка в Заморозке',
  requiredBursts:{Furina:.5,Escoffier:.5},
  body:()=>skill('furina','skill,dash,attack')+burst('furina')+skill('citlali','skill,attack:2')+
    skill('escoffier','skill,attack')+burst('escoffier')+
    cast('travelerhydro',fullHydro+',dash[pickup_droplets=4],attack:2,charge')+
    burst('travelerhydro')+cast('travelerhydro','attack:3,charge'),
  steps:[['Furina','E → D → N1 → Q'],['Citlali','E → N2'],['Escoffier','E → N1 → Q'],[H,'hE полностью → D (капли) → N2C → Q при готовности → N3C']],
 },
 {
  id:'hydro-vape-xiangling-kazuha', members:[H,'Xiangling','KaedeharaKazuha','Bennett'], source:QW, active:'bennett',
  label:'Гидро Путешественник: полное удержание навыка через Пар',
  requiredBursts:{Xiangling:.5,Bennett:.5},
  body:()=>burst('bennett')+skill('bennett')+skill('kaedeharakazuha','skill,high_plunge')+
    burst('kaedeharakazuha')+burst('xiangling')+skill('xiangling')+
    cast('travelerhydro',fullHydro+',attack,charge')+burst('travelerhydro')+
    skill('bennett')+cast('xiangling','attack')+'delay(38); ',
  steps:[['Bennett','Q → E'],['KaedeharaKazuha','E → атака в падении → Q'],['Xiangling','Q → E'],[H,'hE полностью → N1C → Q при готовности'],['Bennett','E → Сян Лин ловит частицы']],
 },
 {
  id:'anemo-faruzan-furina-bennett',members:[A,'Faruzan','Furina','Bennett'],source:QA,active:'furina',
  label:'Анемо Путешественник: два удержания навыка и Q под Фарузан',
  requiredBursts:{[A]:.5,Faruzan:.5,Bennett:.5},
  body:cc=>{
   const aimed=(cc.get('Faruzan')?.constellation??0)>=1?'aim:2':'aim'
   return skill('furina','skill,dash')+burst('furina')+skill('bennett')+burst('bennett')+
    skill('faruzan')+burst('faruzan')+cast('traveleranemo',holdAnemo)+'delay(25); '+burst('traveleranemo')+
    cast('faruzan',aimed)+skill('faruzan','skill,'+aimed)+
    cast('traveleranemo','attack,'+holdAnemo)+skill('bennett')
  },
  steps:[['Furina','E → D → Q'],['Bennett','E → Q'],['Faruzan','E → Q'],[A,'hE → Q'],['Faruzan','прицельные выстрелы → E → прицельные выстрелы'],[A,'N1 → hE'],['Bennett','E']],
 },
 {
  id:'anemo-emilie-faruzan-bennett',members:[A,'Emilie','Faruzan','Bennett'],source:'https://db.kqm.gg/db/kFmq8gB8k7d7',active:'emilie',
  label:'Анемо Путешественник: удержания навыка под Фарузан в Горении',
  requiredBursts:{[A]:.5,Faruzan:.5,Bennett:.5},
  body:cc=>{
   const aimed=(cc.get('Faruzan')?.constellation??0)>=1?'aim:2':'aim'
   return 'if i > 0 && .emilie.burst.ready { emilie burst; } else { '+skill('emilie','skill,attack')+'} '+
    skill('bennett')+burst('bennett')+skill('faruzan')+burst('faruzan')+
    cast('traveleranemo',holdAnemo)+'delay(25); '+burst('traveleranemo')+
    skill('faruzan','skill,'+aimed)+cast('traveleranemo','attack:2,charge,attack,'+holdAnemo)+
    skill('bennett')+skill('faruzan','skill,'+aimed)
  },
  steps:[['Emilie','E → N1 или Q'],['Bennett','E → Q'],['Faruzan','E → Q'],[A,'hE → Q'],['Faruzan','E → прицельные выстрелы'],[A,'N2C → N1 → hE'],['Bennett','E'],['Faruzan','E → прицельные выстрелы']],
 },
]
const allOwned=(owner,members)=>!owner.size||members.every(key=>owner.has(key))
export function travelerHydroAnemoRosters(carry,characters) {
 const owner=owners({characters})
 return definitions.filter(d=>d.members[0]===carry&&allOwned(owner,d.members)).map(d=>({
  members:[...d.members],source:d.source,sourceProfiles:1,role:'main'
 }))
}
export function travelerHydroAnemoRotations(inventory,members) {
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const owner=owners(inventory)
 return definitions.filter(d=>d.members[0]===members[0]&&d.members.every(k=>members.includes(k))&&allOwned(owner,d.members))
  .map(d=>({id:'authored-traveler-'+d.id,members:[...d.members],active:d.active,body:d.body(owner),
   source:d.source,label:d.label,kind:'curated',carryRole:'main',distance:2,requiredBursts:{...d.requiredBursts},
   steps:d.steps.map(([character,actions])=>({character,actions}))}))
}
export function travelerHydroAnemoGear(carry) {
 if(carry===H)return {sets:['GoldenTroupe','NymphsDream','HeartOfDepth','MarechausseeHunter'],
  weapons:['ExaiphanesBlade','MistsplitterReforged','HaranGeppakuFutsu','FleuveCendreFerryman','FesteringDesire','IronSting'],
  weights:{atk_:1.05,critRate_:2.3,critDMG_:1.15,hydro_dmg_:1.9,eleMas:.18,enerRech_:.6,hp_:.25},
  mainStats:{sands:['atk_','eleMas','enerRech_'],goblet:['hydro_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 if(carry===A)return {sets:['GoldenTroupe','ViridescentVenerer','DesertPavilionChronicle','NoblesseOblige'],
  weapons:['MistsplitterReforged','PrimordialJadeCutter','WolfFang','FavoniusSword','IronSting'],
  weights:{atk_:1.02,critRate_:2.2,critDMG_:1.1,anemo_dmg_:1.8,eleMas:.19,enerRech_:1.38},
  mainStats:{sands:['atk_','eleMas','enerRech_'],goblet:['anemo_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 return null
}
