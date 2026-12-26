// The exact KQM source rbmnGkBbmwDq contains a hard Kazuha Burst every round.
// Native strict 4-round proof rejected the stock C0 shortlist. With legal
// owned 4VV + higher ER, keeping the other three builds fixed, 96x2 passed.
// Reserve a bounded source-only draft; never weaken Burst or alter actions.
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
const carry='KaedeharaKazuha'
const team=[carry,'Faruzan','Furina','Escoffier']
export const kazuhaSourceEnergyId='source-rbmnGkBbmwDq'
export function proposeKazuhaSourceEnergy(inventory,members,searchGear,{options={},anchors=[],limit=3}={}){
 if(members?.[0]!==carry||members.length!==4||new Set(members).size!==4||
   !team.every(k=>members.includes(k))||typeof searchGear!=='function'||!Array.isArray(anchors)||limit<1)return []
 const out=[],seen=new Set(anchors.filter(x=>x?.assignments).map(x=>gearKey(x.assignments,members)))
 const broad={sands:[],goblet:[],circlet:[]}
 const profiles={...options.profiles,[carry]:{...options.profiles?.[carry],
   weights:{enerRech_:6,eleMas:1},mainStats:broad,softMains:true}}
 // Keep up to two stock support layouts unchanged, reserve only same-set
 // carry builds. Weapon search uses the same owned physical inventory,
 // exclusions, locks and caller fixed-weapon policy as the stock beam.
 const supportLayouts=new Set()
 for(const a of anchors){
  if(!a?.assignments||checkAssignment(a.assignments,members,{allowPartial:true}).length)continue
  const layout=gearKey(a.assignments,members.slice(1))
  if(supportLayouts.has(layout))continue
  supportLayouts.add(layout)
  const fixedArtifacts={...options.fixedArtifacts,...Object.fromEntries(members.slice(1).map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.flatMap((slot,i)=>a.assignments[k].artifactIds[i]===null?[]:[[slot,a.assignments[k].artifactIds[i]]]))]))}
  const fixedWeapons={...options.fixedWeapons,...Object.fromEntries(members.slice(1).map(k=>[k,a.assignments[k].weaponId]))}
  const builds=searchGear(inventory,members,{...options,seedLayouts:false,maxBuilds:2,teamBuilds:2,limit:2,
   fixedArtifacts,fixedWeapons,requiredSets:{...options.requiredSets,[carry]:'ViridescentVenerer'},profiles})?.builds??[]
  for(const b of builds){
   const ass=b.assignments
   if(!ass||(ass[carry]?.sets?.ViridescentVenerer??0)<4||checkAssignment(ass,members,{allowPartial:true}).length)continue
   // A sparse anchor can omit slots; do not permit the reserve to silently
   // change the physically worn support layout or another weapon.
   if(members.slice(1).some(k=>gearKey(ass,[k])!==gearKey(a.assignments,[k])))continue
   const key=gearKey(ass,members)
   if(seen.has(key))continue
   seen.add(key);out.push({...b,gearSource:'kazuha-source-vv-energy'})
   if(out.length>=Math.min(limit,3))return out
  }
  if(supportLayouts.size>=2)break
 }
 return out
}
