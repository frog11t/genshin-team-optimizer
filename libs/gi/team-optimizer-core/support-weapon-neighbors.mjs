import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
// Optional bounded one-slot challenger proposals. This module does not rank DPS;
// callers must evaluate each variant in exactly the anchor's rotation and target.
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {ownedWeaponBaseStats,weaponCatalogType,gearRoleProfile,gearMetadata} from './gear-profile-registry.mjs'

const own=(o,k)=>o!=null&&Object.hasOwn(o,k)
const get=(o,k)=>own(o,k)?o[k]:undefined
const starter=new Set(['ApprenticesNotes','PocketGrimoire','DullBlade','SilverSword','WasterGreatsword',
  'OldMercsPal','BeginnersProtector','IronPoint','HuntersBow','SeasonedHuntersBow'])
const support=new Set(['WanderingEvenstar','ElegyForTheEnd','FreedomSworn','XiphosMoonlight','MakhairaAquamarine',
  'ThrillingTalesOfDragonSlayers','PrototypeAmber','HakushinRing','AngelosHeptades','StarcallersWatch'])
const fav=/^Favonius/
const atkPassive=new Set(['TheWidsith','CraneSEchoingCall','CranesEchoingCall','AngelosHeptades','SkywardAtlas','MemoryOfDust',
 'CashflowSupervision','VividNotions','OathswornEye','WineAndSong','FlowingPurity','RoyalGrimoire'])
const name=(s)=>typeof s==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,100}$/.test(s)&&!['constructor','prototype','__proto__'].includes(s)
const numeric=(v)=>Number.isFinite(v)?v:0
const weaponClass=(s)=>typeof s==='string'?s.toLowerCase().replace(/^weapon_/,'').replace(/^pole$|^spear$/,'polearm').replace('sword_one_hand','sword'):''
function table(owned){
 const out=new Map(),reserved=new Set(owned.filter(x=>x?.id!=null&&String(x.id)!=='').map(x=>String(x.id)))
 for(const [i,item] of owned.entries()){
  if(!item||typeof item!=='object')continue
  let id=item.id!=null&&String(item.id)!==''?String(item.id):null
  if(id===null){id='weapon@'+i;while(reserved.has(id)||out.has(id))id+='@'}
  if(out.has(id))return null // never resolve an ambiguous inventory identifier
  out.set(id,{...item,id})
 }
 return out
}

/**
 * Returns [{assignments,member,fromWeaponId,toWeaponId}]. Uses the imported
 * physical inventory and retains all other weapons and all artifact IDs.
 * Rarity below three is an audit trigger, never a reason to downgrade a result.
 * 3★ weapons such as TTDS remain legitimate candidates, never hard-banned.
 */
export function proposeSupportWeaponNeighbors(inventory,members,loadout,{
 weaponTypes,characterWeaponTypes,roleProfiles,utilitySupports=[],limit=2,respectLocks=false,
 onlyMember,inactiveBurstWeaponMembers=[],allowBorrow,protectedCharacters=[],
}={}){
 const anchor=loadout?.assignments??loadout
 if(!Array.isArray(inventory?.weapons)||!Array.isArray(members)||members.length!==4||
   new Set(members).size!==4||members.some(c=>!name(c)||!get(anchor,c))||
   !Number.isInteger(limit)||limit<1)return []
 const wp=table(inventory.weapons);if(!wp)return []
 const occupied=new Set(members.map(k=>String(get(anchor,k).weaponId??'')))
 if(occupied.size!==4||[...occupied].some(id=>!wp.has(id)))return []
 const size=Math.min(limit,6), families=[]
 // Team optimizer targets don't start with an elemental aura. Unknown unit
 // metadata is not proof that an Electro reaction is unreachable.
 const noElectro=members.every(c=>{const e=gearMetadata(c).element;return e&&e!=='electro'})
 const type=w=>weaponClass(get(weaponTypes,w.key)??w.weaponType??weaponCatalogType(w.key))
 for(const c of members.slice(1)){
  if(onlyMember&&c!==onlyMember)continue
  const assignment=get(anchor,c), prev=wp.get(String(assignment.weaponId))
  const isStarter=starter.has(prev.key)
  const dormantHakushin=noElectro&&prev.key==='HakushinRing'
  // Passive inactivity is known only for this exact measured rotation. The
  // original Amber's HP remains real; offer a challenger, not a forced swap.
  const dormantAmber=prev.key==='PrototypeAmber'&&inactiveBurstWeaponMembers.includes(c)
  // A personal 4/5★ weapon can also be a poor support choice. The server
  // opts in only after observing a low-share ally in a support action window.
  // Do not shield a dormant proc; Hakushin keeps its full raw gear value.
  if(!isStarter&&!dormantAmber&&(!utilitySupports.includes(c)||fav.test(prev.key)||(support.has(prev.key)&&!dormantHakushin)))continue
  const currentType=type(prev)
  const expectedType=weaponClass(get(characterWeaponTypes,c)??gearMetadata(c).weaponType??currentType)
  if(!currentType||expectedType!==currentType)continue
  const curated=get(roleProfiles,c), derived=gearRoleProfile(c,{team:members})
  const p={...derived,...curated,weights:{...(derived?.weights??{}),...(curated?.weights??{})},weapons:curated?.weapons??derived?.weapons??[]}
  const alreadyTTDS=members.some(k=>k!==c&&wp.get(String(get(anchor,k).weaponId)).key==='ThrillingTalesOfDragonSlayers')
  const candidates=[]
  for(const [id,w] of wp){
   if(occupied.has(id)||weaponDataIssue(w)||starter.has(w.key)||((dormantHakushin||dormantAmber)&&w.key===prev.key)||type(w)!==expectedType||
     w.location&&!samePhysicalOwner(w.location,c)&&(allowBorrow===false||hasPhysicalOwner(protectedCharacters,w.location))||
     respectLocks&&w.lock&&!samePhysicalOwner(w.location,c)||numeric(w.level)<1)continue
   // The anchor keeps all teammates fixed. A physical twin of the equipped
   // weapon yields the exact same simulated input in this one-slot probe.
   if(w.key===prev.key&&w.level===prev.level&&w.ascension===prev.ascension&&w.refinement===prev.refinement)continue
   const v=ownedWeaponBaseStats(w), scaled=numeric(v?.secondary?.value), sub=v?.secondary?.key
   const i=p.weapons.indexOf(w.key), preferred=i<0?0:Math.max(2,16-i*4)
   const er=sub==='enerRech_'?scaled:0
   const isFav=fav.test(w.key)
   const duplicateTales=alreadyTTDS&&w.key==='ThrillingTalesOfDragonSlayers'
   const level=numeric(w.level), refine=numeric(w.refinement)
   const secondaryWeight=numeric(p.weights?.[sub])
   const lowerLimit=numeric(v?.attack)*.032+level*.12+refine*.20
   const atkBuff=(atkPassive.has(w.key)?4:0)+(sub==='atk_'?scaled*.35:0)
   candidates.push({w,ener:er+Number(isFav)*(11+refine),effect:support.has(w.key)?preferred+level*.10+refine-Number(duplicateTales)*25:0,
    power:lowerLimit+Math.min(2,secondaryWeight)*scaled*.35+preferred+atkBuff-Number(duplicateTales)*25,
    damage:lowerLimit+(sub==='critRate_'||sub==='critDMG_'?scaled*.2:0)+(atkPassive.has(w.key)?10:0)+Number(!support.has(w.key))*2,
   })
  }
  const best=(metric,filter=()=>true)=>candidates.filter(filter).sort((a,b)=>b[metric]-a[metric]||b.power-a.power||
   numeric(b.w.level)-numeric(a.w.level)||numeric(b.w.refinement)-numeric(a.w.refinement)||a.w.id.localeCompare(b.w.id))[0]
  const selected=[]
  const keep=entry=>{if(entry&&!selected.some(a=>a.w.key===entry.w.key))selected.push(entry)}
  keep(best('ener',x=>x.ener>0))
  keep(best('effect',x=>x.effect>0))
  keep(best('damage',x=>x.w!==selected[0]?.w&&x.w!==selected[1]?.w&&!support.has(x.w.key)))
  for(const a of [...candidates].sort((a,b)=>b.power-a.power||a.w.id.localeCompare(b.w.id)))keep(a)
  families.push({c,assignment,selected,isStarter})
 }
 families.sort((a,b)=>Number(b.isStarter)-Number(a.isStarter))
 const results=[]
 for(let j=0;j<size && results.length<size;j++){
  for(const {c,assignment,selected} of families){
   const next=selected[j]?.w;if(!next)continue
   const changed={...assignment,weaponId:next.id,weapon:next}
   if(Array.isArray(assignment.artifactIds))changed.key=JSON.stringify(assignment.artifactIds)+'|'+next.id
   results.push({assignments:{...anchor,[c]:changed},member:c,fromWeaponId:String(assignment.weaponId),toWeaponId:next.id})
   if(results.length>=size)break
  }
 }
 return results
}


// Bounded reserve for an already measured support Mona using Favonius. Call
// outside the ordinary neighbor cap so other supports cannot consume the pair.
export function proposeMonaSupportBooks(inventory,members,assignments,{respectLocks=false}={}){
 if(!Array.isArray(inventory?.weapons)||!Array.isArray(members)||members.length!==4||
    new Set(members).size!==4||members[0]==='Mona'||!members.includes('Mona'))return []
 const indexed=table(inventory.weapons);if(!indexed)return []
 const occupied=new Set(members.map(k=>String(get(assignments,k)?.weaponId??'')))
 if(occupied.size!==4||[...occupied].some(id=>!indexed.has(id)))return []
 const mona=assignments.Mona, old=indexed.get(String(mona.weaponId))
 if(old.key!=='FavoniusCodex'||weaponDataIssue(old))return []
 const legal=[...indexed.values()].filter(w=>!occupied.has(w.id)&&
    !(respectLocks&&w.lock&&w.location!=='Mona'))
 return ['PrototypeAmber','ThrillingTalesOfDragonSlayers'].flatMap(key=>{
  const w=legal.filter(x=>x.key===key&&!weaponDataIssue(x))
    .sort((a,b)=>b.refinement-a.refinement||b.level-a.level||a.id.localeCompare(b.id))[0]
  if(!w)return []
  const item={...mona,weapon:w,weaponId:w.id}
  if(Array.isArray(mona.artifactIds))item.key=JSON.stringify(mona.artifactIds)+'|'+w.id
  return [{...assignments,Mona:item}]
 })
}
