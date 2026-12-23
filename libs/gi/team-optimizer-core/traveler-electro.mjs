// The Physical build is explicitly described in the KQM Electro Traveler guide.
// Neither this use case nor these rotations imply a general meta recommendation.
const carry='TravelerElectro'
const actor='travelerelectro'
const mechanics='https://keqingmains.com/electro-traveler/#On-Field_DPS'
const detonateSource='https://library.keqingmains.com/characters/electro/traveler-electro#additional-talent'
const community='https://www.reddit.com/r/TravelerMains/comments/y2db1d/comment/is66fna/'
const mikaGuide='https://keqingmains.com/mika/'
const group=[
 ['geo-rosaria',['Zhongli','Rosaria','YunJin'],'Розария, Юнь Цзинь и Чжун Ли',community],
 ['mika-rosaria',['Rosaria','Mika','YunJin'],'Розария, Юнь Цзинь и Мика',mechanics],
]
const keyOf=x=>typeof x==='string'?x:x?.key
const owned=(roster,rows)=>!Array.isArray(rows)||roster.every(k=>rows.some(r=>keyOf(r)===k))
const ready=(n,a,sequence=a)=>'if .'+n+'.'+a+'.ready { '+n+' '+sequence+'; } '
const e=(n,sequence)=>ready(n,'skill',sequence)
const q=n=>ready(n,'burst')
const norm=actor+' attack:4,dash; '
const rosaria=e('rosaria')+q('rosaria')
const yunjin=e('yunjin')+q('yunjin')
const window=e(actor)+q(actor)+norm.repeat(5)+e(actor)+norm.repeat(2)+e('rosaria')+actor+' attack:4; '
const detonateWindow=e(actor)+q(actor)+actor+' attack,charge,dash; '+norm.repeat(4)+e(actor)+norm.repeat(2)+e('rosaria')+actor+' attack:4; '

export function travelerElectroAuthoredRosters(selected,characters){
 if(selected!==carry)return []
 return group.flatMap(([,allies,,source])=>{
  const members=[carry,...allies]
  return owned(members,characters)?[{members,role:'main',source,sourceProfiles:allies.includes('Mika')?2:1}]:[]
 })
}

export function travelerElectroAuthoredRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||
    members[0]!==carry||!owned(members,inventory?.characters))return []
 const match=group.find(([,others])=>others.every(k=>members.includes(k)))
 if(!match)return []
 const [id,allies,label,source]=match
 const geo=id==='geo-rosaria'
 const prep=(geo?e('zhongli','skill[hold=1],dash')+rosaria:rosaria+e('mika')+q('mika'))+yunjin
 const profile={id:'generated-traveler-electro-physical-'+id,label:'Электро Путешественник: '+label,kind:'generated',
  carryRole:'main',members:[carry,...allies],active:allies[0].toLowerCase(),source,
  sources:geo?[community,mechanics]:[mechanics,mikaGuide],
  distance:2.4,settleFrames:35,body:prep+window,
  instructions:'Обнови Крио Розарии, бафф обычных атак Юнь Цзинь и щит или бафф Мики. На Путешественнике: E и Q при готовности, затем серии N4 с рывками. Q не обязательна для физического урона.',
  description:'Физический Путешественник на поле. Крио + Электро вызывают Сверхпроводник; основной урон от обычных атак, а не от ульты.',
  steps:[...allies.map(character=>({character,actions:'Бафф или Крио вне поля'})),
    {character:carry,actions:'E/Q по готовности, затем серии физ. обычных атак N4'}],
 }
 if(geo)return [profile]
 // A charged attack does not force any additional Bursts or Detonate stacks.
 const detonate={...profile,id:profile.id+'-detonate',label:profile.label+' • Заряженная атака',
  source:detonateSource,sources:[mechanics,mikaGuide,detonateSource],body:prep+detonateWindow,
  instructions:'После подготовки и E / Q Путешественника: N1C с рывком, затем серия обычных атак. При трёх реально применённых Q заряженная атака усиливается.',
  description:'Обычные атаки остаются физическими. Усиленная заряженная наносит Электро урон, когда набрано три заряда от ульт отряда.',
  steps:[...profile.steps.slice(0,-1),{character:carry,actions:'E / Q, N1C, затем обычные атаки N4'}],
 }
 return [profile,detonate]
}

export function travelerElectroMainGear(selected){
 if(selected!==carry)return null
 return {weaponType:'sword',weapons:['AquilaFavonia','PrototypeRancour','TheBlackSword'],
  sets:['GladiatorsFinale','EchoesOfAnOffering'],softMains:true,
  weights:{atk_:1.15,atk:.04,critRate_:2.1,critDMG_:1.05,physical_dmg_:1.9,enerRech_:.62,electro_dmg_:.34},
  mainStats:{sands:['atk_','enerRech_'],goblet:['physical_dmg_','atk_'],circlet:['critRate_','critDMG_']}}
}
