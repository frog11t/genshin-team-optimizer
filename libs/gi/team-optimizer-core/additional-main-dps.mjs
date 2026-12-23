// Source-informed fallback candidates, not guaranteed rankings. Nothing reads account
// stats or authors' simulated builds; callers use owned equipment and the normal DD gate.
const act=(name,actions)=>name+' '+actions+'; '
const ifReady=(name,action,actions=action)=>'if .'+name+'.'+action+'.ready { '+act(name,actions)+'} '
const eq=name=>ifReady(name,'skill')+ifReady(name,'burst')
const family=(group,source,def)=>Object.freeze({group,source,...def})
const catchOn=(from,to,skill='skill')=>ifReady(from,'skill',skill)+act(to,'attack')+'delay(32); '
const barbaraCharged=act('barbara','attack:2,charge,jump,attack:2,charge,jump,attack:2,charge,jump,attack:3')
const pyros=['Jean','KaedeharaKazuha','Sucrose']
const anemo=k=>k==='KaedeharaKazuha'?'kazuha':k.toLowerCase()
const barbaraVapeGuide='https://keqingmains.com/barbara/#Team_Compositions'
const barbaraZhongliGuide='https://keqingmains.com/q/barbara-quickguide/#Example_Teams'
const charged=act('barbara','charge,jump')
const barbaraFunnel=(flex,pyro)=>{
 const named=anemo(flex), guoba=pyro==='Xiangling'
 // KQM's stamina-positive CA -> skill/swaps pattern. Keep limited
 // Pyro application tied to actions which actually execute, not forced energy.
 const defend=flex==='Zhongli'?ifReady('zhongli','skill','skill[hold=1]'):
   act('barbara','attack')+ifReady(named,'skill',flex==='KaedeharaKazuha'?'skill,high_plunge':'skill')
 const pyroSkill=guoba?ifReady('xiangling','skill'):ifReady('dehya','skill')
 const collect=guoba?catchOn('bennett','xiangling') : ifReady('bennett','skill')+act('barbara','attack')+'delay(45); '
 const prepare=defend+ifReady('bennett','skill')+ifReady('bennett','burst')+pyroSkill+
   (guoba?ifReady('xiangling','burst') : '')+ifReady('barbara','skill')+'delay(52); '
 return prepare+charged+collect+charged+'delay(67); '+charged+collect+
   ifReady('bennett','skill')+'delay(77); '+charged+'delay(140); delay(140); '
}
const barbaraFallbacks=[
 ...['Sucrose','KaedeharaKazuha','Jean','Zhongli'].map(flex=>['Xiangling',flex]),
 ...['Sucrose','KaedeharaKazuha','Jean'].map(flex=>['Dehya',flex])
].map(([pyro,flex])=>family(['Barbara','Bennett',pyro,flex],flex==='Zhongli'?barbaraZhongliGuide:barbaraVapeGuide,{
  code:'barbara-charged-funnel-'+pyro.toLowerCase()+'-'+flex.toLowerCase(),
  label:pyro==='Xiangling'?'Барбара: заряженные атаки с Гобой и подзарядкой':'Барбара: заряженные атаки с навыком Дэхьи',
  active:'barbara',distance:2.1,body:barbaraFunnel(flex,pyro),requiredBursts:{},
}))
const plans=[
 ...['KaedeharaKazuha','Sucrose','Jean'].map(flex=>family(['Barbara','Bennett','Xiangling',flex],'https://keqingmains.com/barbara/#Team_Compositions',{
   code:'barbara-vape-'+flex.toLowerCase(),label:'Барбара: заряженные атаки через Пар',active:'barbara',distance:2.4,
   body:act('barbara','attack')+ifReady(flex==='KaedeharaKazuha'?'kazuha':flex.toLowerCase(),'skill',
     flex==='KaedeharaKazuha'?'skill,high_plunge':'skill')+eq('bennett')+
     (flex==='Jean'?ifReady('jean','burst'):'')+act('xiangling','attack')+'delay(42); '+eq('xiangling')+
     (flex==='KaedeharaKazuha'?ifReady('kazuha','burst'):flex==='Sucrose'?ifReady('sucrose','burst'):'')+
     ifReady('barbara','skill')+barbaraCharged+catchOn('bennett','xiangling')+
     'delay(165); '+catchOn('bennett','xiangling')+'delay(110); ',
   requiredBursts:{Xiangling:1},
 })),
 ...pyros.map(flex=>family(['Barbara','Bennett','Dehya',flex],'https://keqingmains.com/barbara/#Team_Compositions',{
   code:'barbara-vape-dehya-'+flex.toLowerCase(),label:'Барбара: Пар с Дэхьей и Анемо',active:'barbara',distance:2.4,
   body:act('barbara','attack')+ifReady(anemo(flex),'skill',flex==='KaedeharaKazuha'?'skill,high_plunge':'skill')+
     eq('bennett')+ifReady('dehya','skill')+ifReady(anemo(flex),'burst')+
     ifReady('barbara','skill')+barbaraCharged+catchOn('bennett',anemo(flex))+'delay(160); delay(140); ',
   requiredBursts:flex==='Jean'?{Jean:1,Bennett:1}:{Bennett:1},
 })),
 ...['Sucrose','KaedeharaKazuha','Jean'].map(flex=>family(['Chongyun','Bennett','Dehya',flex],'https://keqingmains.com/q/bennett-quickguide/#Reverse_Melt',{
   code:'chongyun-melt-'+flex.toLowerCase(),label:'Чун Юнь: взрыв стихии через обратное Таяние',active:'dehya',distance:2.4,
   body:ifReady('dehya','skill')+eq('bennett')+ifReady(anemo(flex),'skill',flex==='KaedeharaKazuha'?'skill,high_plunge':'skill')+
     ifReady(anemo(flex),'burst')+ifReady('bennett','skill')+ifReady('chongyun','burst')+ifReady('chongyun','skill')+
     act('chongyun','attack:4,dash,attack:4,dash,attack:4')+'delay(150); '+
     catchOn('bennett','chongyun')+'delay(150); ',
   requiredBursts:{Chongyun:1},
 })),
 ...['Layla','Diona','Kaeya','Rosaria'].map(flex=>family(['Chongyun','Furina','Escoffier',flex],'https://keqingmains.com/q/chongyun-quickguide/#Freeze',{
   code:'chongyun-cryo-'+flex.toLowerCase(),label:'Чун Юнь: взрыв стихии и Крио-инфузия',active:'furina',distance:2.4,
   body:eq('furina')+eq('escoffier')+ifReady(flex.toLowerCase(),'skill',flex==='Diona'?'skill[hold=1]':'skill')+
     ifReady(flex.toLowerCase(),'burst')+eq('chongyun')+
     act('chongyun','attack:4,dash,attack:4,dash,attack:4,dash,attack:4')+'delay(150); ',
   requiredBursts:{Chongyun:1},
 })),
 ...[['KukiShinobu','Baizhu','Kirara'],['KukiShinobu','Kirara','Collei'],['KukiShinobu','Baizhu','Dori']].map(([electro,first,second])=>family(
  ['Yaoyao',electro,first,second],'https://keqingmains.com/yaoyao/#Off-field_DPS',{
   code:'yaoyao-spread-'+first.toLowerCase()+'-'+second.toLowerCase(),label:'Яо Яо: личный урон Дендро и Разрастания',active:first.toLowerCase(),distance:2.0,
   body:eq(second.toLowerCase())+ifReady('kuki','skill')+ifReady(first.toLowerCase(),'burst')+
     catchOn(first.toLowerCase(),'yaoyao')+ifReady('yaoyao','skill')+
     'if .yaoyao.burst.ready { delay(1); } else { delay(94); } '+
     ifReady('yaoyao','burst','burst,jump,attack,dash,attack,jump,attack,dash,attack,jump,attack')+
     act('yaoyao','attack:4,dash,attack:4')+'delay(145); '+catchOn(first.toLowerCase(),'yaoyao')+
     ifReady('yaoyao','skill')+'delay(172); ',
   requiredBursts:{Yaoyao:1},
  })),
]
const rosterKey=keys=>keys.slice().sort().join('+')
const allPlans=[...plans,...barbaraFallbacks]
const byRoster=new Map()
for(const p of allPlans){
 const id=p.group[0]+'@'+rosterKey(p.group)
 byRoster.set(id,[...(byRoster.get(id)??[]),p])
}
const ownedKeySet=characters=>new Set((Array.isArray(characters)?characters:[]).map(x=>typeof x==='string'?x:x?.key))
export function additionalMainDpsRosters(carry,characters){
 const owned=ownedKeySet(characters)
 return [...byRoster.values()].map(rows=>rows[0]).filter(x=>x.group[0]===carry&&x.group.every(k=>owned.has(k)))
 .map(p=>({members:[...p.group],source:p.source,sourceProfiles:byRoster.get(carry+'@'+rosterKey(p.group)).length,role:'main'}))
}
export function additionalMainDpsRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return []
 const candidates=byRoster.get(members[0]+'@'+rosterKey(members))
 if(!candidates||Array.isArray(inventory?.characters)&&!additionalMainDpsRosters(members[0],inventory.characters).some(x=>rosterKey(x.members)===rosterKey(members)))return []
 return candidates.map(p=>{
 const supports=p.group.slice(1).map(character=>({character,actions:'Подготовка перед выходом главного ДД'}))
 return {id:'generated-'+p.code,label:p.label,members:[...p.group],carryRole:'main',generated:true,kind:'generated',
   source:p.source,active:p.active,distance:p.distance,body:p.body,requiredBursts:{...p.requiredBursts},
   description:'Адаптация теории команды из источника под симулятор; главная роль проверяется по фактическому урону.',
   steps:[...supports,{character:p.group[0],actions:p.label.split(': ')[1]}]}
 })
}
// Fresh, advisory gear settings. These only add/rank physical candidates;
// use the measured damage gate independently.
export function additionalMainDpsGear(carry){
 if(carry==='Barbara')return {sets:['WanderersTroupe','HeartOfDepth','ShimenawasReminiscence'],
  weapons:['TheWidsith','MappaMare','DodocoTales','SkywardAtlas','LostPrayerToTheSacredWinds','SacrificialFragments'],
  weights:{atk_:1,eleMas:.45,critRate_:2.2,critDMG_:1.1,hydro_dmg_:1.45,hp_:.03,heal_:.01},
  mainStats:{sands:['atk_','eleMas'],goblet:['hydro_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 if(carry==='Yaoyao')return {sets:['EmblemOfSeveredFate','DeepwoodMemories','GildedDreams'],weapons:['FavoniusLance','KitainCrossSpear','Deathmatch','StaffOfTheScarletSands'],
  weights:{atk_:.75,eleMas:.46,critRate_:1.9,critDMG_:1,enerRech_:2.8,dendro_dmg_:1.4,hp_:.05,heal_:.02},
  mainStats:{sands:['enerRech_','eleMas','atk_'],goblet:['dendro_dmg_'],circlet:['critRate_','critDMG_']},softMains:true}
 return null
}
