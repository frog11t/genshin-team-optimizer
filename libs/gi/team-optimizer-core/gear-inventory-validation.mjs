// Validate actual imported numbers; do not estimate upgrades or invent item IDs.
// Kept outside the scorer so a rejected physical item cannot fill a shortlist.
const weaponCaps=[20,40,50,60,70,80,90]
const maxArtifactLevel=[-1,4,8,12,16,20]
const bonusElements=['physical','pyro','hydro','electro','cryo','dendro','anemo','geo'].map(x=>x+'_dmg_')
const basics=['hp_','atk_','def_','eleMas']
const slots={
 flower:new Set(['hp']),plume:new Set(['atk']),
 sands:new Set([...basics,'enerRech_']),
 goblet:new Set([...basics,...bonusElements]),
 circlet:new Set([...basics,'critRate_','critDMG_','heal_']),
}
const allowedSub=new Set(['atk','def','hp','atk_','hp_','def_','eleMas','critRate_','critDMG_','enerRech_'])
const validKey=k=>typeof k==='string'&&/^[A-Za-z][A-Za-z0-9]{0,99}$/.test(k)&&!['constructor','prototype'].includes(k)
const own=(object,k)=>object&&Object.hasOwn(object,k)?object[k]:undefined
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
export function artifactDataIssue(a){
 if(!validKey(a?.setKey))return 'Некорректный ключ: набор'
 if(!own(slots,a.slotKey)?.has(a.mainStatKey))return 'Недопустимый главный стат: '+String(a.mainStatKey)
 if(!int(a.rarity,1,5))return 'Некорректное поле: rarity'
 if(!int(a.level,0,maxArtifactLevel[a.rarity]))return 'Некорректное поле: artifact level'
 if(!Array.isArray(a.substats)||a.substats.length>4)return 'Некорректные допстаты артефакта'
 const keys=new Set()
 for(const z of a.substats){
  if(!z?.key)continue // Standard GOOD placeholder for a missing roll.
  const {key:k,value:v}=z
  if(!allowedSub.has(k)||k===a.mainStatKey||keys.has(k)||!Number.isFinite(v)||v<0||v>10000)
   return 'Некорректный допстат артефакта: '+String(k)
  keys.add(k)
 }
 return null
}
// HoYoverse cross-save FAQ: these PlayStation-only weapons cannot refine,
// and their unique effect does not activate on PC/mobile.
export const isPlayStationExclusiveWeapon=key=>key==='Predator'||key==='SwordOfDescension'
export function weaponDataIssue(w){
 if(!validKey(w?.key))return 'Некорректный ключ: оружие'
 if(!int(w.level,1,90))return 'Некорректное поле: '+w.key+' level'
 if(!int(w.ascension,0,6))return 'Некорректное поле: '+w.key+' ascension'
 if(!int(w.refinement,1,5))return 'Некорректное поле: refinement'
 if((isPlayStationExclusiveWeapon(w.key)||w.key==='KagotsurubeIsshin')&&w.refinement!==1)return 'Оружие '+w.key+' не имеет пробуждений выше R1.'
 if(w.level>weaponCaps[w.ascension])return 'Уровень выше заявленной фазы возвышения: '+w.key
 if(w.ascension>0&&w.level<weaponCaps[w.ascension-1])return 'Уровень ниже заявленной фазы возвышения: '+w.key
 return null
}
