// Measured source-specific ER/Favonius drafts, never guaranteed DPS. Keep the
// exact rotation and normal candidates; do not substitute a missing weapon.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
const plans=Object.freeze({
 'source-MhJdmBjBdHGc':{roster:['Durin','Dehya','Fischl','Chevreuse'],alternateCarry:'Dehya',required:{Durin:1,Dehya:1,Fischl:1,Chevreuse:1},weight:8,allActors:true},
 'source-DQhWHWcdbndL':{roster:['Arlecchino','Xingqiu','Fischl','Nicole'],required:{Nicole:1,Xingqiu:1},weight:8},
 'source-7jbngGwKWzTT':{roster:['Arlecchino','Sucrose','Bennett','Fischl'],required:{Bennett:1},weight:16},
 'source-LHBQcwRFfTLG':{roster:['Zhongli','Chiori','Rosaria','Fischl'],required:{Rosaria:1},weight:8},
})
const match=(m,r,alternate)=>Array.isArray(m)&&m.length===4&&(m[0]===r[0]||alternate!=null&&m[0]===alternate)&&new Set(m).size===4&&r.every(k=>m.includes(k))
export function auditedFavoniusProfiles(members,profiles){return profiles.filter(p=>{
 const row=plans[p?.id];return !!row&&match(members,row.roster,row.alternateCarry)&&match(p.members,row.roster,row.alternateCarry)&&members[0]===p.members[0]&&Object.entries(row.required).every(([k,v])=>p.requiredBursts?.[k]===v)
})}
export function proposeAuditedFavonius(inventory,members,profile,searchGear,{options={}}={}){
 const plan=plans[profile?.id];if(!plan||!auditedFavoniusProfiles(members,[profile]).length||typeof searchGear!=='function')return []
 const carry=members[0],weight=plan.weight
 const weaponKeys=Object.fromEntries((plan.allActors?members:members.slice(1)).map(k=>[k,k==='Fischl'?['FavoniusWarbow']:['Xingqiu','Bennett','Chiori','Durin'].includes(k)?['FavoniusSword']:['Rosaria','Chevreuse'].includes(k)?['FavoniusLance']:k==='Dehya'?['FavoniusGreatsword']:['FavoniusCodex']]))
 if(Object.values(weaponKeys).some(keys=>!inventory.weapons?.some(w=>keys.includes(w.key))))return []
 const profiles=Object.fromEntries(members.map(k=>[k,k===carry&&!plan.allActors?(options.profiles?.[k]??{}):{...options.profiles?.[k],weights:{...options.profiles?.[k]?.weights,enerRech_:plan.required[k]?weight:4,critRate_:weight/2},sets:['EmblemOfSeveredFate'],mainStats:{...options.profiles?.[k]?.mainStats,sands:['enerRech_'],goblet:['pyro_dmg_','hydro_dmg_','electro_dmg_','cryo_dmg_','anemo_dmg_','geo_dmg_','atk_','def_','hp_','eleMas'],circlet:['critRate_']}}]))
 const result=searchGear(inventory,members,{...options,profiles,_seedWeaponKeys:weaponKeys,seedLayouts:false,maxBuilds:2,limit:2,teamBuilds:2,slotWidth:8,partialWidth:12,beamWidth:64})
 const seen=new Set();return (result?.builds??[]).filter(b=>{
  if(checkAssignment(b.assignments,members).length)return false
  const key=gearKey(b.assignments,members);if(seen.has(key))return false;seen.add(key);return true
 }).slice(0,2).map(b=>({...b,gearSource:'audited-source-favonius-er'}))
}
