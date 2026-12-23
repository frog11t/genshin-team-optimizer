// Mona as the personal damage dealer; never used for Mona's support appearance.
// KQM's current guide recommends C6 charge spam with sufficient Pyro; the full
// guide documents the classic sustained Vape roster and alternate last slots.
const comboSource='https://keqingmains.com/q/mona-quickguide/#Combos'
const teamSource='https://keqingmains.com/mona/#Vaporize_Sustained_Damage'
const flex=Object.freeze({Sucrose:'sucrose',KaedeharaKazuha:'kazuha',Venti:'venti'})
const family=Object.freeze([
 ...Object.keys(flex).map(anemo=>Object.freeze(['Mona','Bennett','Xiangling',anemo])),
 Object.freeze(['Mona','Bennett','Xiangling','Zhongli']),
])
const q=k=>'if .'+k+'.burst.ready { '+k+' burst; } '
const e=k=>'if .'+k+'.skill.ready { '+k+' skill; } '
const ca='charge,jump,charge,jump,charge,jump,charge'
const mixed='attack:2,charge,jump,attack:2,charge,jump,attack:2,charge'
export function monaCarryRosters(){
 return family.map(members=>({members:[...members],role:'main',source:teamSource}))
}
export function monaCarryRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||members[0]!=='Mona'||new Set(members).size!==4)return []
 const row=family.find(keys=>keys.every(k=>members.includes(k)))
 if(!row)return []
 const owner=Array.isArray(inventory?.characters)?inventory.characters.find(c=>c?.key==='Mona'):null
 if(Array.isArray(inventory?.characters)&&row.some(k=>!inventory.characters.some(c=>c?.key===k)))return []
 if(row[3]==='Zhongli'){
  // Explicit sustained Vape shield flex in KQM's Mona guide. This is an
  // adaptation, not an authored frame-perfect sequence. Bennett funnels
  // into Xiangling; require both Pyronados rather than scoring a missed Q.
  const start='zhongli skill[hold=1],dash; '+q('bennett')+'bennett skill; xiangling burst,skill; '+q('mona')
  const tail='; '+e('mona')+'bennett skill; xiangling attack:2; '
  const profile=(id,combo,label)=>({id:'generated-mona-zhongli-'+id,label,kind:'generated',carryRole:'main',
   source:teamSource,sourceAuthor:'KQM — адаптация варианта со щитом',active:'zhongli',members:[...row],distance:2.4,
   body:start+'mona '+combo+tail,requiredBursts:{Xiangling:1},
   steps:[{character:'Zhongli',actions:'Удержать E, рывок'},{character:'Bennett',actions:'Q по готовности → E'},
    {character:'Xiangling',actions:'Q → E'},{character:'Mona',actions:'Q по готовности, '+label+', E'},
    {character:'Bennett',actions:'E → Сян Лин ловит частицы'}]})
  const choices=[profile('mixed',mixed,'3 серии N2C')]
  if((owner?.constellation??0)>=6)choices.unshift(profile('charged',ca,'4 заряженные атаки'))
  return choices
 }
 const k=row[3], a=flex[k]
 // No guaranteed Vaporize assumptions: the native sim resolves the aura, energy
 // and swirl recipients. Start on Mona, then buff and enable repeated Hydro hits.
 const opening='mona attack; '+e(a)+e('bennett')+q('bennett')+e('xiangling')+q('xiangling')
 const cycle=(key,body,label,actions)=>({
  id:'generated-mona-'+a+'-'+key,label,kind:'generated',carryRole:'main',source:comboSource,
  members:[...row],active:'mona',body,distance:2.4,
  steps:[{character:k,actions:'Рассеивание'},{character:'Bennett',actions:'E, Q при готовности'},
   {character:'Xiangling',actions:'E, Q при готовности'},{character:'Mona',actions}],
  instructions:'Мона проводит своё окно урона на поле. Реакции и готовность взрывов проверяет симулятор.',
 })
 const result=[cycle('mixed',opening+q('mona')+'mona '+mixed+'; '+e('mona')+'delay(35); ',
  'Мона: обычные и заряженные через Пар','Q при готовности, 3 серии N2C, E')]
 if((owner?.constellation??0)>=6){
  const sequence=opening+(a==='sucrose'?'':q(a))+q('mona')+'mona '+ca+'; '+e('mona')+'delay(40); '
  result.unshift(cycle('charged',sequence,'Мона C6: окно заряженных через Пар','Q при готовности, 4 заряженные, E'))
 }
 return result
}
export function monaMainGear(members) {
 if(members?.[0]!=='Mona')return undefined
 const charged=['HeartOfDepth','WanderersTroupe','NymphsDream','EmblemOfSeveredFate']
 return {
  softMains:true, contextualWeapon:true,
  weights:{atk_:1.05,critRate_:2.15,critDMG_:1.12,hydro_dmg_:1.28,enerRech_:.90,eleMas:.39},
  sets:members.includes('Furina')?['MarechausseeHunter',...charged]:charged,
  weapons:['TheWidsith','LostPrayerToTheSacredWinds','CashflowSupervision','SkywardAtlas','TulaytullahsRemembrance','KagurasVerity','DodocoTales','SolarPearl','MappaMare','FavoniusCodex'],
  mainStats:{sands:['atk_','enerRech_','eleMas'],goblet:['hydro_dmg_','atk_'],circlet:['critRate_','critDMG_']},
 }
}
