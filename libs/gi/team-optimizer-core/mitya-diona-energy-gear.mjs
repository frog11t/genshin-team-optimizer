// Exact extended Mitya / Diona / Valeriy / Sucrose source from Mobalytics
// 2026-12-21, Additional Beacon CAs. An energy-ready proposal, not an assumed
// DPS bonus, fixed upgrade, artificial particle proc or altered rotation.
// https://mobalytics.gg/genshin-impact/characters/mitya-build-guide
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
const roster=['Mitya','Diona','Valeriy','Sucrose']
export const mityaDionaGearSource='mitya-diona-advanced-energy'
export const mityaDionaRoster=members=>Array.isArray(members)&&members.length===4&&members[0]==='Mitya'&&new Set(members).size===4&&roster.every(x=>members.includes(x))
export function proposeMityaDionaGear(inventory,members,searchGear,{options={},limit=6}={}){
 if(!mityaDionaRoster(members)||typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1)return []
 let weapons
 try{weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')}catch(e){return []}
 const seen=new Set(),out=[]
 const hi={sets:['EmblemOfSeveredFate'],weights:{enerRech_:7,critRate_:2,critDMG_:.7},
  mainStats:{sands:['enerRech_'],goblet:[],circlet:['critRate_']},softMains:false}
 const templates={
  Diona:hi,
  Valeriy:hi,
  Sucrose:{...hi,weights:{eleMas:.15,enerRech_:2,critRate_:1},softMains:true},
  Mitya:{weights:{eleMas:.3,critRate_:2.5,critDMG_:1.2,enerRech_:1.8},softMains:true}
 }
 function choose(keys,used,member){
  for(const key of keys){
   const candidate=[...weapons].filter(([id,w])=>!used.has(id)&&w.key===key&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,member,options))
    .sort(([ia,a],[ib,b])=>b.refinement-a.refinement||b.level-a.level||b.ascension-a.ascension||ia.localeCompare(ib))[0]
   if(candidate)return candidate[0]
  }
 }
 // First package repeats the measured C1-Sucrose sustained all-round
 // arrangement: 3 independent owned Favonius weapons + Sacrificial Fragments.
 // Second package covers an account with the owner's stronger ER catalyst,
 // or no second physical Favonius copy; do not invent unavailable gear.
 for(const packageKeys of [
  {Sucrose:['SacrificialFragments','FavoniusCodex'],Diona:['FavoniusWarbow','SacrificialBow'],Valeriy:['FavoniusSword'],Mitya:['FavoniusCodex','EtherlightSpindlelute']},
  {Sucrose:['SacrificialFragments','FavoniusCodex'],Diona:['FavoniusWarbow','SacrificialBow'],Valeriy:['FavoniusSword'],Mitya:['EtherlightSpindlelute','OathswornEye','PrototypeAmber']},
 ]){
  const fixedWeapons={...options.fixedWeapons},used=new Set(Object.values(fixedWeapons).filter(x=>x!=null).map(String))
  // Sucrose's cooldown package takes first claim; no duplicated Catalyst.
  for(const [member,keys] of Object.entries(packageKeys)){
   if(fixedWeapons[member]!=null)continue
   const id=choose(keys,used,member)
   if(id){fixedWeapons[member]=id;used.add(id)}
  }
  const profiles={...options.profiles}
  for(const k of roster){
   const base=profiles[k]??{},t=templates[k]
   profiles[k]={...base,...t,weights:{...base.weights,...t.weights},
    ...(t.sets?{sets:t.sets}:{}),
    mainStats:{...t.mainStats,...base.mainStats},...(base.softMains===false&&base.mainStats?{softMains:false}:{})}
  }
  if(weapons.get(String(fixedWeapons.Sucrose))?.key==='FavoniusCodex')profiles.Sucrose.weights.critRate_=4
  const candidates=searchGear(inventory,members,{...options,fixedWeapons,profiles,seedLayouts:false,beamWidth:42,maxBuilds:Math.min(3,limit-out.length),teamBuilds:Math.min(3,limit-out.length)}).builds??[]
  for(const b of candidates){
   const a=b?.assignments
   if(!a||checkAssignment(a,members).length||Object.entries(fixedWeapons).some(([k,id])=>id!=null&&String(a[k]?.weaponId)!==String(id))||
     Object.entries(options.fixedArtifacts??{}).some(([k,pins])=>Object.entries(pins??{}).some(([slot,id])=>id!=null&&String(a[k]?.artifactIds?.[EQUIPPED_SLOTS.indexOf(slot)])!==String(id))))continue
   const key=gearKey(a,members)
   if(seen.has(key))continue
   seen.add(key);out.push({...b,gearSource:mityaDionaGearSource})
   if(out.length>=Math.min(6,limit))return out
  }
 }
 return out
}
