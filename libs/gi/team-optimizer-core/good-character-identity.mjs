import {ENGINE_TRAVELERS} from './engine-catalog.mjs'

/**
 * Canonical character map for the archived v2.1 GOOD contract. Keep the first
 * completely equivalent character row (including its metadata), but never
 * choose between contradictory game settings. Element-specific GOOD keys are
 * independent, e.g. TravelerAnemo and TravelerCryo.
 */
const keyIsValid=k=>typeof k==='string'&&/^[a-zA-Z][\w]{1,78}$/.test(k)&&
 !['constructor','prototype','__proto__'].includes(k)
const rosterFields=['level','ascension','constellation','weaponType']
const talentFields=['auto','skill','burst']
function sameGameInput(a,b){
 return rosterFields.every(k=>Object.is(a[k],b[k]))&&
        talentFields.every(k=>Object.is(a.talent?.[k],b.talent?.[k]))
}
// GOOD level and ascension describe a legal interval, including the exact
// pre/post-ascension boundary and the special level 95/100 unlocks.
const levelCaps=[20,40,50,60,70,80,90]
// Limits for base talents entered in GOOD, without C3/C5 or teammate bonuses.
// Ascension unlocks (not level alone) distinguish e.g. level 80/80 from 80/90.
const baseTalentCaps=[1,1,2,4,6,8,10]
export function baseTalentAscensionIssue(row){
 const max=baseTalentCaps[row.ascension]
 if(!Number.isInteger(max))return null  // handled by characterLevelIssue
 for(const k of talentFields)if(row.talent?.[k]>max)
   return 'Базовый талант выше доступного: '+row.key+' '+k+' ('+row.talent[k]+'); максимум '+max+' при фазе возвышения '+row.ascension+'.'
 return null
}
// Masterless Stella Fortuna raises both the level and the cap in a single step.
// https://genshin.hoyoverse.com/en/news/detail/159349
export function post90LevelIssue(key,level){
 return level>90&&level!==95&&level!==100?'После 90-го уровня персонажу доступны только 95-й и 100-й: '+key+' ('+level+').':null
}
export function characterLevelIssue(row) {
 const {key,level,ascension}=row
 if(!Number.isInteger(level)||level<1||level>100)return 'Некорректное поле: '+key+' level'
 if(!Number.isInteger(ascension)||ascension<0||ascension>6)return 'Некорректное поле: '+key+' ascension'
 if(ascension>0&&level<levelCaps[ascension-1])return 'Уровень ниже заявленной фазы возвышения: '+key
 if(ascension!==6&&level>levelCaps[ascension])return 'Уровень выше заявленной фазы возвышения: '+key
 return post90LevelIssue(key,level)
}
// A character with an impossible constellation or missing/invalid base talents
// cannot enter any native simulation. Reject it before a job starts, instead
// of silently discarding every rotation that happens to use the character.
export function characterInputIssue(row){
 const level=characterLevelIssue(row)
 if(level)return level
 if(!Number.isInteger(row.constellation)||row.constellation<0||row.constellation>6)
   return 'Некорректное поле: '+row.key+' constellation (C0–C6).'
 for(const k of talentFields){
   const v=row.talent?.[k]
   if(!Number.isInteger(v)||v<1||v>10)return 'Некорректный базовый талант: '+row.key+' '+k+' (1–10).'
 }
 return baseTalentAscensionIssue(row)
}
export function indexGoodCharacters(rows){
 if(!Array.isArray(rows))throw Error('Нет списка персонажей в экспорте GOOD.')
 const chars=new Map()
 for(const row of rows){
  if(!row||typeof row!=='object'||Array.isArray(row)||!keyIsValid(row.key))
   throw Error('Некорректная запись персонажа в экспорте GOOD.')
  if(chars.has(row.key)){
   if(!sameGameInput(chars.get(row.key),row))
    throw Error('Повторная запись персонажа с разными параметрами: '+row.key+'.')
   continue
  }
  chars.set(row.key,row)
 }
 return chars
}

// The optimizer can model the already-owned Traveler in every element. Base
// talents are 9; the engine applies C3/C5 bonuses internally. No GO row,
// equipment location, inventory item, or account talent is written back.
const travelerAlias=/^Traveler(?:(Anemo|Cryo|Dendro|Electro|Geo|Hydro|Pyro))?([FM])?$/
export function travelerTrainingRow(row) {
 if(!ENGINE_TRAVELERS.includes(row?.key))return row
 return {...row,constellation:6,talent:{...row.talent,auto:9,skill:9,burst:9}}
}
export function travelerTrainingInventory(inv,canonical=indexGoodCharacters(inv.characters)){
 const rows=[...canonical.values()]
 const travelers=rows.map(row=>({row,match:row.key.match(travelerAlias)})).filter(x=>x.match)
 if(!travelers.length)return rows.length===inv.characters.length?inv:{...inv,characters:rows}
 const source=travelers.find(x=>!x.match[1])??travelers.reduce((a,b)=>
   ((b.row.level??0)>(a.row.level??0)||(b.row.level===a.row.level&&(b.row.ascension??0)>(a.row.ascension??0)))?b:a)
 const forms=ENGINE_TRAVELERS.map(key=>{
  const explicit=canonical.get(key)??travelers.find(x=>x.match[1]&&key==='Traveler'+x.match[1])?.row
  return travelerTrainingRow({...explicit??source.row,key})
 })
 const gender=inv.dbMeta?.gender??travelers.find(x=>x.match[2])?.match[2]
 const other=rows.filter(row=>!travelerAlias.test(row.key))
 return {...inv,characters:[...other,...forms],...(gender?{dbMeta:{...inv.dbMeta,gender}}:{})}
}
