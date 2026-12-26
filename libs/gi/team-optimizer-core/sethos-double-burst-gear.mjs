import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'

// KQM nNKj6bqCMWcz has TWO Sethos and Mona Bursts and one Nahida/Fischl
// Burst per source cycle. Ordinary damage-oriented gear stalls. Preserve the
// source, and try bounded owned-energy drafts only on its exact four heroes.
const membersOrder=['Sethos','Fischl','Mona','Nahida']
export function proposeSethosDoubleBurstGear(inventory,members,searchGear,{options={}}={}){
 if(members?.[0]!=='Sethos'||members.length!==4||new Set(members).size!==4||!membersOrder.every(k=>members.includes(k))||typeof searchGear!=='function')return []
 let weapons
 try{weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')}catch{return []}
 const fixedWeapons={...options.fixedWeapons},used=new Set(Object.values(fixedWeapons).map(String))
 const legal=(w,character)=>w&&!weaponDataIssue(w)&&!(options.respectLocks&&w.lock&&w.location!==character)&&
  !(w.location&&w.location!==character&&(options.allowBorrow===false||options.protectedCharacters?.includes(w.location)))
 const choose=(character,key)=>{
  const fixed=fixedWeapons[character]
  if(fixed!=null)return weapons.get(String(fixed))?.key===key&&legal(weapons.get(String(fixed)),character)
  const winner=[...weapons].filter(([id,w])=>w.key===key&&!used.has(id)&&legal(w,character))
   .sort(([,a],[,b])=>b.refinement-a.refinement||b.level-a.level||b.ascension-a.ascension)[0]
  if(!winner)return false
  fixedWeapons[character]=winner[0];used.add(winner[0]);return true
 }
 const profiles=Object.fromEntries(membersOrder.map(k=>[k,{...options.profiles?.[k],
  weights:{...options.profiles?.[k]?.weights,enerRech_:Math.max(7,options.profiles?.[k]?.weights?.enerRech_??0)},
  mainStats:{...options.profiles?.[k]?.mainStats,sands:['enerRech_','atk_','hp_','def_','eleMas']},softMains:true}]))
 const opts={...options,profiles,seedLayouts:false,maxBuilds:2,teamBuilds:2,limit:2}
 // Keep an unrestricted owned draft as well as the dedicated new Cloudforged
 // comparison when the actual account owns it. Never replace a locked weapon.
 const ordinary=searchGear(inventory,membersOrder,opts)?.builds??[]
 const cloud=choose('Sethos','Cloudforged')
 if(cloud){
  choose('Mona','FavoniusCodex')
 }
 const focused=cloud?(searchGear(inventory,membersOrder,{...opts,fixedWeapons})?.builds??[]):[]
 // A separate legal allocation order retains Fischl's actual bow from the
 // first high-ER draft. This source can be Fischl-led at low Sethos level;
 // reserve her existing damage bow rather than assigning it away.
 const anchor=ordinary[0]?.assignments?.Fischl?.weaponId
 const anchored=cloud&&anchor!=null&&fixedWeapons.Fischl==null&&!used.has(String(anchor))&&legal(weapons.get(String(anchor)),'Fischl')
  ?(searchGear(inventory,membersOrder,{...opts,fixedWeapons:{...fixedWeapons,Fischl:anchor}})?.builds??[]):[]
 return [...ordinary.slice(0,2),...focused.slice(0,anchored.length?1:2),...anchored.slice(0,1)]
  .map(x=>({...x,gearSource:'sethos-double-burst-energy'}))
}
