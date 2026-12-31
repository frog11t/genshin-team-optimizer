import {artifactSubstatCap,artifactRollBudgetExceeded} from '../../../team-optimizer/artifact-rv.mjs'
// Validate actual imported numbers; do not estimate upgrades or invent item IDs.
// Kept outside the scorer so a rejected physical item cannot fill a shortlist.
const weaponCaps=[20,40,50,60,70,80,90]
// The ten 1/2-star weapons have four ascensions (max level 70) and no
// refinable passive. Pinned GO weaponMeta contains five ascension stat rows.
const starterWeapons=new Set(['DullBlade','SilverSword','WasterGreatsword','OldMercsPal','BeginnersProtector','IronPoint','ApprenticesNotes','PocketGrimoire','HuntersBow','SeasonedHuntersBow'])
// In-game enhancement caps; 1-star *and* 2-star items stop at +4.
// https://keqingmains.com/misc/artifacts/#Artifact_Levels_and_EXP
export const maxArtifactLevel=Object.freeze([-1,4,4,12,16,20])
const bonusElements=['physical','pyro','hydro','electro','cryo','dendro','anemo','geo'].map(x=>x+'_dmg_')
const basics=['hp_','atk_','def_','eleMas']
const slots={
 flower:new Set(['hp']),plume:new Set(['atk']),
 sands:new Set([...basics,'enerRech_']),
 goblet:new Set([...basics,...bonusElements]),
 circlet:new Set([...basics,'critRate_','critDMG_','heal_']),
}
// Only the circlet exists for these four one-piece sets (KQM Artifacts Guide).
const circletOnlySets=new Set(['PrayersForDestiny','PrayersForIllumination','PrayersForWisdom','PrayersToSpringtime'])
const allowedSub=new Set(['atk','def','hp','atk_','hp_','def_','eleMas','critRate_','critDMG_','enerRech_'])
const validKey=k=>typeof k==='string'&&/^[A-Za-z][A-Za-z0-9]{0,99}$/.test(k)&&!['constructor','prototype'].includes(k)
const own=(object,k)=>object&&Object.hasOwn(object,k)?object[k]:undefined
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
export function artifactDataIssue(a){
 if(!validKey(a?.setKey))return 'Некорректный ключ: набор'
 if(circletOnlySets.has(a.setKey)&&a.slotKey!=='circlet')return 'Для набора '+a.setKey+' доступна только корона.'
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
  if(v>artifactSubstatCap(a.rarity,a.level,k))return 'Некорректный допстат артефакта: '+String(k)
  keys.add(k)
 }
 if(artifactRollBudgetExceeded(a.rarity,a.level,a.substats))return 'Сумма допстатов невозможна для редкости и уровня артефакта.'
 return null
}
// HoYoverse cross-save FAQ: these PlayStation-only weapons cannot refine,
// and their unique effect does not activate on PC/mobile.
export const isPlayStationExclusiveWeapon=key=>key==='Predator'||key==='SwordOfDescension'
export function weaponDataIssue(w){
 if(!validKey(w?.key))return 'Некорректный ключ: оружие'
 // GO includes QuantumCatalyst as the manually authored Somnia fan character's
 // signature. It is not live Genshin equipment; retain the imported record but
 // never let it consume a native weapon assignment or exported replay.
 if(w.key.toLowerCase()==='quantumcatalyst')return 'QuantumCatalyst — фанатское оружие GO, отсутствует в игре.'
 if(!int(w.level,1,90))return 'Некорректное поле: '+w.key+' level'
 if(!int(w.ascension,0,6))return 'Некорректное поле: '+w.key+' ascension'
 if(!int(w.refinement,1,5))return 'Некорректное поле: refinement'
 if(starterWeapons.has(w.key)){
  if(w.ascension>4||w.level>70)return 'Оружие '+w.key+' можно повысить только до уровня 70, фаза 4.'
  if(w.refinement!==1)return 'Оружие '+w.key+' не имеет пробуждений выше R1.'
 }
 if((isPlayStationExclusiveWeapon(w.key)||w.key==='KagotsurubeIsshin')&&w.refinement!==1)return 'Оружие '+w.key+' не имеет пробуждений выше R1.'
 if(w.level>weaponCaps[w.ascension])return 'Уровень выше заявленной фазы возвышения: '+w.key
 if(w.ascension>0&&w.level<weaponCaps[w.ascension-1])return 'Уровень ниже заявленной фазы возвышения: '+w.key
 return null
}
