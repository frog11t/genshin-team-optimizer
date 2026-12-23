// Source-informed alternatives for personal main-DPS builds. Ranked only after
// the installed simulator measures the selected carry as the actual damage lead.
const act=(actor,action)=>actor+' '+action+'; '
const ready=(actor,action,sequence=action)=>'if .'+actor+'.'+action+'.ready { '+act(actor,sequence)+'} '
const skill=actor=>ready(actor,'skill')
const burst=actor=>ready(actor,'burst')
const eq=actor=>skill(actor)+burst(actor)
const catchOn=(from,to)=>skill(from)+act(to,'attack')+'delay(35); '
const key=team=>team.slice().sort().join('+')
const kavehSource='https://keqingmains.com/q/kaveh-quickguide/#Example_Teams'
const xinyanSource='https://keqingmains.com/xinyan/#Playstyles'
const supportActors={KukiShinobu:'kuki',RaidenShogun:'raiden',Baizhu:'baizhu',Kirara:'kirara',Yaoyao:'yaoyao',
 Rosaria:'rosaria',Mika:'mika',Diona:'diona',Layla:'layla',YunJin:'yunjin'}
const kavehWindow=(constellation)=>'if .kaveh.burst.ready { '+act('kaveh',constellation>=2?'burst,attack:3,dash,attack:4':'burst,attack:3,dash,attack:3')+
 skill('kaveh')+act('kaveh',constellation>=2?'attack:4,dash,attack:4':'attack:3,dash,attack:4')+skill('kaveh')+'} '
const xinyanNormals=()=>act('xinyan','attack:2,dash,attack:2,dash,attack:2,dash,attack:3,jump,attack:2,dash,attack:2,dash,attack:3')
// Unlike delay(), wait() advances the simulation before checking Q readiness.
// Bennett's E is real Pyro particles; Xinyan catches them on field.
const pyroBattery="if .bennett.skill.ready { bennett skill; xinyan attack; wait(48); } "
const xinyanWindow=()=>skill('xinyan')+'if !.xinyan.burst.ready { wait(50); } '+burst('xinyan')+xinyanNormals()
const templates=[
 ...['KukiShinobu','RaidenShogun'].flatMap(electro=>['Baizhu','Yaoyao'].map(dendro=>({
  members:['Kaveh','Furina',electro,dendro],code:'kaveh-personal-'+electro.toLowerCase()+'-'+dendro.toLowerCase(),
  label:'Кавех: личный Дендро-урон в окне взрыва стихии',source:kavehSource,active:'kaveh',requiredBursts:{Kaveh:1},
  compose:cc=>skill('kaveh')+skill(supportActors[electro])+eq('furina')+burst(supportActors[dendro])+catchOn(supportActors[dendro],'kaveh')+
    'if .kaveh.burst.ready { delay(1); } else { delay(100); } '+kavehWindow(cc.get('Kaveh')??0)+
    'delay(140); '+catchOn(supportActors[dendro],'kaveh')+skill('kaveh')+'delay(160); '
 }))),
 ...[['Mika','Rosaria'],['Mika','YunJin'],['Rosaria','Diona'],['Mika','Layla']].map(([first,second])=>({
  members:['Xinyan','KukiShinobu',first,second],code:'xinyan-physical-'+first.toLowerCase()+'-'+second.toLowerCase(),
  label:'Синь Янь: физический урон и Сверхпроводник',source:xinyanSource,active:'kuki',requiredBursts:{Xinyan:1},
  compose:()=>skill('kuki')+eq(supportActors[first])+
    (second==='Diona'?ready('diona','skill','skill[hold=1]')+burst('diona'):eq(supportActors[second]))+
    xinyanWindow()+'delay(140); '+skill('xinyan')+'delay(158); '
 })),
 ...['KukiShinobu','RaidenShogun'].map(electro=>({
  members:['Xinyan','Bennett','Chevreuse',electro],code:'xinyan-pyro-'+electro.toLowerCase(),
  label:'Синь Янь: Пиро-инфузия Беннета C6',source:xinyanSource,active:supportActors[electro],requiredBursts:{Xinyan:1,Bennett:1},
  eligible:cc=>cc.get('Bennett')>=6,
  compose:()=>skill(supportActors[electro])+skill('xinyan')+burst('chevreuse')+
    ready('chevreuse','skill','skill[hold=1]')+burst('bennett')+pyroBattery+burst('xinyan')+xinyanNormals()+
    pyroBattery+'wait(132); '+pyroBattery+'wait(80); ',
  optional:()=>skill(supportActors[electro])+skill('xinyan')+burst('chevreuse')+
    ready('chevreuse','skill','skill[hold=1]')+eq('bennett')+act('xinyan','attack')+'delay(43); '+xinyanWindow()+
    catchOn('bennett','xinyan')+'delay(175); '+catchOn('bennett','xinyan')+'delay(75); '
 })),
]
export const additionalSpecialtyDpsCarries=Object.freeze(['Kaveh','Xinyan'])
const byTeam=new Map(templates.map(x=>[x.members[0]+'@'+key(x.members),x]))
const owned=characters=>new Map((Array.isArray(characters)?characters:[]).map(x=>
 [typeof x==='string'?x:x?.key,typeof x==='string'?0:x?.constellation??0]))
export function additionalSpecialtyDpsRosters(carry,characters){
 if(!additionalSpecialtyDpsCarries.includes(carry))return []
 const chars=owned(characters)
 return templates.filter(x=>x.members[0]===carry&&x.members.every(k=>chars.has(k))&&(!x.eligible||x.eligible(chars)))
   .map(x=>({members:[...x.members],source:x.source,sourceProfiles:1,role:'main'}))
}
export function additionalSpecialtyDpsRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const p=byTeam.get(members[0]+'@'+key(members))
 if(!p)return []
 const chars=owned(inventory?.characters)
 if(Array.isArray(inventory?.characters)&&!p.members.every(k=>chars.has(k))||p.eligible&&!p.eligible(chars))return []
 const primary={id:'generated-'+p.code,label:p.label,members:[...p.members],carryRole:'main',generated:true,kind:'generated',
   active:p.active,source:p.source,body:p.compose(chars),distance:2.4,requiredBursts:{...p.requiredBursts},
   description:'Модель личного урона по гайду, не готовая оценка DPS; подбор подтверждает роль фактическим уроном.',
   steps:p.members.slice(1).map(character=>({character,actions:'Подготовка'})).concat({character:p.members[0],actions:p.label.split(': ')[1]})}
 if(p.optional)return [primary,{...primary,id:primary.id+'-burst-optional',
  label:'Синь Янь: Пиро-инфузия Беннета C6, Q Синь Янь по энергии',
  body:p.optional(chars),requiredBursts:{Bennett:1},
  steps:primary.steps.slice(0,-1).concat({character:'Xinyan',actions:'E, Q по энергии, обычные атаки под Пиро-инфузией Беннета C6'})}]
 if(!p.code.startsWith('xinyan-physical-'))return [primary]
 return [primary,{...primary,id:primary.id+'-normal-attacks',label:'Синь Янь: физические обычные атаки, Q по энергии',requiredBursts:{},
  steps:primary.steps.slice(0,-1).concat({character:'Xinyan',actions:'E, Q по энергии, серия обычных атак под Сверхпроводником'})}]
}
export function additionalSpecialtyDpsGear(carry,team){
 if(carry==='Kaveh')return {sets:['DeepwoodMemories','GildedDreams','GladiatorsFinale','EmblemOfSeveredFate'],
   weapons:['FavoniusGreatsword','SacrificialGreatsword','MailedFlower','ForestRegalia'],
   weights:{atk_:1,eleMas:.4,critRate_:2.05,critDMG_:1,enerRech_:2.35,dendro_dmg_:1.65,hp_:.01},
   mainStats:{sands:['enerRech_','atk_','eleMas'],goblet:['dendro_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 if(carry==='Xinyan'&&team?.includes('Chevreuse')&&team.includes('Bennett'))return {sets:['CrimsonWitchOfFlames','GladiatorsFinale','ShimenawasReminiscence'],
   weapons:['SerpentSpine','WolfsGravestone','FavoniusGreatsword','EarthShaker'],
   weights:{atk_:1.3,critRate_:2.2,critDMG_:1.2,enerRech_:1.3,pyro_dmg_:1.7,physical_dmg_:.12,def_:.1},
   mainStats:{sands:['atk_','enerRech_'],goblet:['pyro_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 if(carry==='Xinyan')return {sets:['BloodstainedChivalry','PaleFlame','GladiatorsFinale','EmblemOfSeveredFate'],
   weapons:['SongOfBrokenPines','SnowTombedStarsilver','SerpentSpine','WolfsGravestone','FavoniusGreatsword'],
   weights:{atk_:1.15,critRate_:2.1,critDMG_:1.3,enerRech_:1.45,physical_dmg_:1.8,pyro_dmg_:.06,def_:.12},
   mainStats:{sands:['atk_','enerRech_'],goblet:['physical_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 return null
}