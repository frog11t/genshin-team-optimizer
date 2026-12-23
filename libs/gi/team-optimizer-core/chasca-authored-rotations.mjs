// Two source-exact KQM compositions. All ranks still come from the local
// inventory and the normal two-round simulation, never the guide's DPS.
const cast=(actor,actions)=>actor+' '+actions+'; '
const ready=(actor,action,actions=action)=>'if .'+actor+'.'+action+'.ready { '+cast(actor,actions)+'} '
const e=(actor,actions)=>ready(actor,'skill',actions)
const q=actor=>ready(actor,'burst')
const cooldown=[60,90,120].map(n=>'if !.chasca.skill.ready { wait('+n+'); } ').join('')
const carry=cooldown+'if .chasca.skill.ready { chasca skill,aim:4,aim[bullets=4]; '+q('chasca')+'} '
const finish=e('bennett')+'delay(55); '
const rows=[
 {
  id:'furina-bennett-ororon',members:['Chasca','Furina','Bennett','Ororon'],
  label:'Часка: Фурина, Беннет и Оророн', active:'furina',
  source:'https://keqingmains.com/q/chasca-quickguide/#Overvape',
  body:e('furina','skill,dash')+q('furina')+q('bennett')+e('bennett')+q('ororon')+e('ororon')+carry+finish,
  requiredBursts:{Furina:.5,Ororon:.5},
 },
 {
  id:'mona-bennett-travelerpyro',members:['Chasca','Bennett','Mona','TravelerPyro'],
  label:'Часка: Пар с Моной и Пиро Путешественником',active:'travelerpyro',
  source:'https://keqingmains.com/q/chasca-quickguide/#Vape',
  body:e('travelerpyro')+q('travelerpyro')+e('bennett')+q('bennett')+e('mona')+q('mona')+carry+finish,
  requiredBursts:{Mona:.5,TravelerPyro:.5},
 },
]
const key=row=>typeof row==='string'?row:row?.key
export function chascaAuthoredRosters(carry,characters){
 if(carry!=='Chasca')return []
 const owned=Array.isArray(characters)?new Set(characters.map(key)):null
 return rows.filter(p=>!owned||p.members.every(k=>owned.has(k))).map(p=>({
  members:[...p.members],role:'main',source:p.source,sourceProfiles:1,
 }))
}
export function chascaAuthoredRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members[0]!=='Chasca')return []
 const p=rows.find(r=>r.members.every(k=>members.includes(k)))
 if(!p||Array.isArray(inventory?.characters)&&!p.members.every(k=>inventory.characters.some(c=>key(c)===k)))return []
 return [{...p,id:'generated-chasca-'+p.id,members:[...p.members],kind:'generated',carryRole:'main',
  distance:2.4,requiredBursts:{...p.requiredBursts},
  description:'Четыре полных залпа и один короткий во время E. Ульты используются только при наличии энергии.',
  steps:[...p.members.slice(1).map(character=>({character,actions:'E и Q по готовности'})),
    {character:'Chasca',actions:'E → 4 полных залпа → 1 короткий → Q по готовности'}],
 }]
}
