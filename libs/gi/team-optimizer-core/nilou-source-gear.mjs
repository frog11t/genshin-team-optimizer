import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'

// Exact KQM Nilou/Kokomi/Lauma/Nahida 2E route. Its three mandatory
// Bursts may fail ordinary gearing at four rounds. Use Kokomi's source-
// recommended Prototype Amber and an owned Fav Codex on Nahida, if legal;
// preserve all action/energy cadence checks. Lauma's available ER weapon
// can be reserved as well, never created or upgraded.
const roster=['Nilou','SangonomiyaKokomi','Lauma','Nahida']
const order=['SangonomiyaKokomi','Nilou','Lauma','Nahida']
const profiles={
 Nilou:{weights:{hp_:4,hp:.015,critRate_:1,enerRech_:.1},mainStats:{sands:['hp_'],goblet:['hp_'],circlet:['hp_','critRate_']},softMains:true},
 Nahida:{weights:{enerRech_:12,eleMas:1,critRate_:3},sets:['DeepwoodMemories'],mainStats:{sands:['enerRech_','eleMas']},softMains:true},
 Lauma:{weights:{enerRech_:12,eleMas:1},sets:['SilkenMoonsSerenade'],mainStats:{sands:['enerRech_','eleMas']},softMains:true},
 SangonomiyaKokomi:{weights:{enerRech_:12,eleMas:1,hp_:1},mainStats:{sands:['enerRech_','eleMas','hp_']},softMains:true},
}
export function proposeNilouSourceGear(inventory,members,searchGear,{options={}}={}){
 if(members?.[0]!=='Nilou'||members.length!==4||new Set(members).size!==4||!roster.every(k=>members.includes(k))||typeof searchGear!=='function')return []
 let weapons
 try{weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')}catch{return []}
 const fixedWeapons={...options.fixedWeapons},used=new Set(Object.values(fixedWeapons).map(String))
 const legal=(w,character)=>w&&!weaponDataIssue(w)&&!(options.respectLocks&&w.lock&&w.location!==character)&&
  !(w.location&&w.location!==character&&(options.allowBorrow===false||options.protectedCharacters?.includes(w.location)))
 const choose=(character,key,optional=false)=>{
  const fixed=fixedWeapons[character]
  if(fixed!=null)return optional||weapons.get(String(fixed))?.key===key&&legal(weapons.get(String(fixed)),character)
  const winner=[...weapons].filter(([id,w])=>w.key===key&&!used.has(id)&&legal(w,character))
   .sort(([,a],[,b])=>b.refinement-a.refinement||b.level-a.level||b.ascension-a.ascension)[0]
  if(!winner)return optional
  fixedWeapons[character]=winner[0];used.add(winner[0]);return true
 }
 if(!choose('Nahida','FavoniusCodex')||!choose('SangonomiyaKokomi','PrototypeAmber'))return []
 choose('Lauma','EtherlightSpindlelute',true)
 const gearProfiles=Object.fromEntries(order.map(k=>[k,{...options.profiles?.[k],...profiles[k],
  weights:{...options.profiles?.[k]?.weights,...profiles[k].weights},
  mainStats:{...options.profiles?.[k]?.mainStats,...profiles[k].mainStats}}]))
 return (searchGear(inventory,order,{...options,fixedWeapons,profiles:gearProfiles,seedLayouts:false,maxBuilds:2,teamBuilds:2,limit:2,beamWidth:16})?.builds??[])
  .slice(0,2).map(x=>({...x,gearSource:'nilou-source-energy'}))
}
