// Current KQM Navia + Bennett gear guidance. The exact Rosaria source
// (db.kqm.gg/db/LPdH6J8b8FKj) has hard Qs; adding many legal weapons
// can crowd out the previously working pair. These are optional physical
// candidates, never a fixed recommendation or a substitute for native proof.
// https://keqingmains.com/navia/#Weapons
// https://keqingmains.com/q/bennett-quickguide/
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {ownedWeaponBaseStats,weaponCatalogType} from './gear-profile-registry.mjs'
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
const roster=['Navia','Bennett','Xilonen','Rosaria']
const preferred=['Verdict','GestOfTheMightyWolf','AThousandBlazingSuns','BeaconOfTheReedSea','ATeaspoonOfTranscendence','RedhornStonethresher','SerpentSpine','TheUnforged','FangOfTheMountainKing','WolfsGravestone','TalkingStick','TidalShadow']
export const naviaSourceGearId='source-LPdH6J8b8FKj'
export function proposeNaviaSourceGear(inventory,members,searchGear,{options={}}={}){
 if(members?.[0]!=='Navia'||members.length!==4||new Set(members).size!==4||!roster.every(k=>members.includes(k))||typeof searchGear!=='function')return []
 let items
 try{items=indexOwnedPhysicalItems(inventory.weapons,'weapon')}catch{return []}
 const fixed={...options.fixedWeapons},used=new Set(Object.values(fixed).map(String))
 const legal=(w,c)=>w&&!weaponDataIssue(w)&&!(options.respectLocks&&w.lock&&w.location!==c)&&
   !(w.location&&w.location!==c&&(options.allowBorrow===false||options.protectedCharacters?.includes(w.location)))
 const choose=(c,kind,rank)=>{
  if(fixed[c]!=null)return legal(items.get(String(fixed[c])),c)&&weaponCatalogType(items.get(String(fixed[c])).key)===kind
  const list=[...items].filter(([id,w])=>!used.has(id)&&legal(w,c)&&weaponCatalogType(w.key)===kind)
    .map(([id,w])=>({id,w,rank:rank(w)})).filter(x=>Number.isFinite(x.rank)&&x.rank>0)
    .sort((a,b)=>b.rank-a.rank||b.w.level-a.w.level||b.w.refinement-a.w.refinement)
  if(!list.length)return false
  fixed[c]=list[0].id;used.add(list[0].id);return true
 }
 if(!choose('Navia','claymore',w=>preferred.includes(w.key)?(preferred.length-preferred.indexOf(w.key))*100+w.level+w.refinement:0)||
    !choose('Bennett','sword',w=>{const b=ownedWeaponBaseStats(w);return b?.secondary?.key==='enerRech_'?b.attack+b.secondary.value*2:0}))return []
 choose('Xilonen','sword',w=>w.key==='FavoniusSword'?w.level*2+w.refinement:0)
 const seen=new Set(),out=[]
 // Keep one draft per distinct ER weight. Explicit user profile/fixed gear
 // constraints always override our advisory weights; no invented upgrades.
 for(const er of [1.6,.65]){
  const profiles=Object.fromEntries(members.map(k=>[k,{...options.profiles?.[k],weights:{enerRech_:k==='Navia'?er:k==='Rosaria'?1.2:2,...options.profiles?.[k]?.weights}}]))
  const r=searchGear(inventory,members,{...options,fixedWeapons:fixed,profiles,seedLayouts:false,maxBuilds:3,teamBuilds:3})
  for(const z of r?.builds??[]){
    if(checkAssignment(z.assignments,members,{allowPartial:true}).length)continue
    const key=gearKey(z.assignments,members);if(seen.has(key))continue
    seen.add(key);out.push({...z,gearSource:'navia-source-weapon-er'})
  }
 }
 return out.slice(0,4)
}
