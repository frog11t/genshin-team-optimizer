// Authored on-field Pyro and Cryo Traveler rotations. The projected Traveler
// inventory row supplies C6/base 9-9-9; this module changes no stats or gear.
const action=(actor,actions)=>actor+' '+actions+'; '
const ready=(actor,actionName,actions=actionName)=>'if .'+actor+'.'+actionName+'.ready { '+action(actor,actions)+'} '
const e=(actor,actions)=>ready(actor,'skill',actions)
const q=actor=>ready(actor,'burst')
const pyroGuide='https://keqingmains.com/q/pyro-traveler-quickguide/#On-Field_DPS'
const cryoGuide='https://keqingmains.com/q/odette-quickguide/#Stellar-Conduct'
const oz='if .fischl.skill.ready { fischl skill,attack; } else { '+ready('fischl','burst','burst,attack')+'} '
const pyroCombo=action('travelerpyro','attack:3,dash,attack:3,dash,attack:3,dash')
const cryoWait='if !.travelercryo.skill.ready { delay(80); } '
const cryoQ=q('travelercryo')
const cryoE=e('travelercryo')
const swirl='sucrose attack; '+e('sucrose','skill,dash')
const cryoCombo=cryoWait+cryoE+action('travelercryo','attack:2,charge,dash,attack,charge,dash,attack:2,charge')+
 cryoQ+action('travelercryo','attack:2,charge')
const yaeEEE=e('yaemiko','skill:3')
const odetteEQE=e('odette')+q('odette')+e('odette')
const cryoTail='delay(165); '
const sharedCombo='E → N2CD → N1CD → N2C → Q → N2C'
const rows=[
 {
  id:'travelerpyro-overload',members:['TravelerPyro','Bennett','Fischl','Chevreuse'],
  label:'Пиро Путешественник: Перегрузка с Шеврёз',active:'bennett',source:pyroGuide,
  body:e('bennett')+q('bennett')+oz+q('chevreuse')+e('chevreuse','skill[hold=1]')+
    e('travelerpyro')+q('travelerpyro')+pyroCombo+e('bennett')+pyroCombo+'delay(45); ',
  requiredBursts:{TravelerPyro:.5},
  carryActions:'Короткая E → Q по готовности → три N3D, затем E Беннета и ещё три N3D',
 },
 // KQM names this exact team for on-field Pyro Traveler. The guide
 // predates True Moon, and the engine independently verifies Inferno after the
 // triggering Nightsoul Bursts. Extra real skills feed the next circle.
 {
  id:'travelerpyro-vape-xilonen-yelan',members:['TravelerPyro','Xilonen','Furina','Yelan'],
  label:'Пиро Путешественник: Пар с Шилонен, Фуриной и Е Лань',active:'furina',source:pyroGuide,
  body:'if .furina.skill.ready { furina skill,dash; } if .xilonen.skill.ready { if .xilonen.burst.ready { xilonen burst; } xilonen skill,attack:2; } if .furina.burst.ready { furina burst; } if .yelan.skill.ready { yelan skill; } if .yelan.burst.ready { yelan burst; } yelan attack; if .travelerpyro.skill.ready { travelerpyro skill[hold=1],attack; } if .travelerpyro.burst.ready { travelerpyro burst; } '+
    'travelerpyro attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash; '+
    'if .yelan.skill.ready { yelan skill,attack:2; } travelerpyro attack:2,charge,dash,attack:2,charge,dash; '+
    'delay(175); if .xilonen.skill.ready { xilonen skill,attack:2; } travelerpyro attack; delay(55); if .yelan.skill.ready { yelan skill,attack; } ',
  requiredBursts:{TravelerPyro:1,Furina:1,Yelan:1},
  sourceMechanics:'https://library.keqingmains.com/characters/pyro/traveler-pyro#additional-talent',
  supportActions:{Furina:'E и Q; лечение от Шилонен',Xilonen:'E N2, Q по готовности, дополнительная E для частиц',Yelan:'E, Q и N1; дополнительные E для частиц'},
  carryActions:'Удержание E → N1 → Q → N2C с рывками. Две вспышки Ночного духа открывают усиленную заряженную.',
 },
 {
  id:'travelercryo-alyosha-sucrose',members:['TravelerCryo','Odette','Alyosha','Sucrose'],
  label:'Крио Путешественник: Одетта, Алёша, Сахароза',active:'odette',source:cryoGuide,
  bodyByInventory:inventory=>{
    const hasC2=Number(inventory?.characters?.find(c=>rowKey(c)==='Alyosha')?.constellation??0)>=2
    const alyoshaQ=hasC2?'if phase == 1 && .alyosha.burst.ready { alyosha burst; } ':''
    return e('odette','skill:2')+swirl+e('alyosha')+alyoshaQ+cryoWait+cryoE+
    action('travelercryo','attack,charge,dash,attack,charge,dash,attack:2,charge,dash,attack:2,charge')+
    cryoQ+action('travelercryo','attack:2,charge,dash')+
    'if .odette.burst.ready { odette burst; } else { travelercryo attack:2,charge,dash,attack:2; } delay(95); phase=1-phase; '
  },
  supportActions:{Alyosha:'E; Q со второго круга через круг, начиная с C2'},

  requiredBursts:{TravelerCryo:1},
  carryActions:'E → заряженные с рывками → Q → дополнительная заряженная',
 },
 {
  id:'travelercryo-yae-sucrose',members:['TravelerCryo','YaeMiko','Odette','Sucrose'],
  label:'Крио Путешественник: Яэ Мико, Одетта, Сахароза',active:'yaemiko',source:cryoGuide,
  body:e('yaemiko','skill:3')+e('odette')+q('odette')+e('odette')+swirl+cryoCombo+'delay(165); ',
  requiredBursts:{TravelerCryo:1},
  carryActions:'E → N2CD → N1CD → N2C → Q → N2C',
 },
 {
  id:'travelercryo-yae-escoffier',members:['TravelerCryo','YaeMiko','Odette','Escoffier'],
  label:'Крио Путешественник: Яэ Мико, Одетта, Эскофье',active:'yaemiko',source:cryoGuide,
  body:yaeEEE+odetteEQE+e('escoffier')+cryoCombo+cryoTail,
  requiredBursts:{TravelerCryo:1},
  supportActions:{YaeMiko:'Три E',Odette:'E → Q по готовности → E',Escoffier:'E, без Q'},
  carryActions:sharedCombo,
 },
 {
  id:'travelercryo-yae-qiqi',members:['TravelerCryo','YaeMiko','Odette','Qiqi'],
  label:'Крио Путешественник: Яэ Мико, Одетта, Ци Ци',active:'yaemiko',source:cryoGuide,
  bodyByInventory:inventory=> {
    const hasQiqiC6=Number(inventory?.characters?.find(c=>rowKey(c)==='Qiqi')?.constellation??0)>=6
    return yaeEEE+odetteEQE+e('qiqi')+(hasQiqiC6?q('qiqi'):'')+cryoCombo+cryoTail
  },
  requiredBursts:{TravelerCryo:1},
  supportActions:{YaeMiko:'Три E',Odette:'E → Q по готовности → E',Qiqi:'E; Q по готовности только при C6'},
  carryActions:sharedCombo,
 },
]
const rowKey=row=>typeof row==='string'?row:row?.key
export const travelerPyroCryoCarries=Object.freeze(['TravelerPyro','TravelerCryo'])
export function travelerPyroCryoRosters(carry,characters){
 const owned=Array.isArray(characters)?new Set(characters.map(rowKey)):null
 const groups=new Map()
 for(const r of rows.filter(r=>r.members[0]===carry&&(!owned||r.members.every(k=>owned.has(k))))){
   const key=[...r.members].sort().join('+'), record=groups.get(key)
   if(record){record.sourceProfiles++;continue}
   groups.set(key,{members:[...r.members],role:'main',source:r.source,sourceProfiles:1})
 }
 return [...groups.values()]
}
export function travelerPyroCryoRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 if(Array.isArray(inventory?.characters)&&!members.every(k=>inventory.characters.some(c=>rowKey(c)===k)))return []
 return rows.filter(r=>r.members[0]===members[0]&&r.members.every(k=>members.includes(k))).map(p=>{
   const {carryActions,supportActions,bodyByInventory,...profile}=p
   return {...profile,id:'generated-'+p.id,members:[...p.members],kind:'generated',carryRole:'main',
    body:typeof bodyByInventory==='function'?bodyByInventory(inventory):p.body,
    distance:2.4,requiredBursts:{...p.requiredBursts},
    description:carryActions,
    steps:[...p.members.slice(1).map(character=>({character,actions:supportActions?.[character]??'Подготовка реакции и усилений'})),
      {character:p.members[0],actions:carryActions}],
   }
 })
}

// These are search priorities, not equipment requirements. The simulator still
// ranks owned legal builds by damage; lower-investment inventories may differ.
export function travelerPyroCryoGear(carry){
 if(carry==='TravelerPyro')return {
  // https://keqingmains.com/q/pyro-traveler-quickguide/#Artifact_Sets
  sets:['ObsidianCodex','GladiatorsFinale','CrimsonWitchOfFlames','ScrollOfTheHeroOfCinderCity'],
  weapons:['MistsplitterReforged','HaranGeppakuFutsu','PrimordialJadeCutter','LionsRoar','TheBlackSword','FinaleOfTheDeep','FavoniusSword'],
  weights:{atk_:1.28,critRate_:1.8,critDMG_:1.17,pyro_dmg_:1.85,enerRech_:.78,eleMas:.24},
  mainStats:{sands:['atk_','enerRech_'],goblet:['pyro_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true,contextualWeapon:true,
 }
 if(carry==='TravelerCryo')return {
  // https://www.prydwen.gg/genshin-impact/characters/traveler-cryo
  // Stellar-Conduct uses ATK and CRIT, not Cryo DMG%. Cryo DMG still
  // improves the non-Stellar hits and remains a legal fallback.
  sets:['DisenchantmentInDeepShadow','HeartOfTheFurnace','GladiatorsFinale','BlizzardStrayer'],
  weapons:['ExaiphanesBlade','WhitelakeFrostfeather','Absolution','PrimordialJadeCutter','Emberwell','FinaleOfTheDeep','FavoniusSword'],
  weights:{atk_:1.45,critRate_:2.05,critDMG_:1.14,cryo_dmg_:.44,enerRech_:.9,eleMas:.21},
  mainStats:{sands:['atk_','enerRech_'],goblet:['atk_','cryo_dmg_'],circlet:['critRate_','critDMG_']},softMains:true,contextualWeapon:true,
 }
 return null
}

