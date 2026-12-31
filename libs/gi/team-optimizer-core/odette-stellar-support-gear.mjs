// Odette's direct Stellar damage is ATK/CRIT/EM; she usually does not Burst.
// Ordinary Cryo damage goblets and mandatory ER priorities are poor priors
// for the exact source routes that omit Q or make it optional.
// KQM: https://keqingmains.com/q/odette-quickguide/
// Mobalytics updated Dec 2026: https://mobalytics.gg/genshin-impact/characters/odette-build-guide
// Icy Veins: https://www.icy-veins.com/genshin-impact/odette-guide-best-builds
// No source script, set activation, weapon copy or stat is fabricated.
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {gearMetadata} from './gear-profile-registry.mjs'
export const odetteStellarGearSource='odette-owned-stellar-atk'
export function proposeOdetteStellarSupportGear(inventory,row,searchGear,{options={},limit=2}={}){
 const members=row?.members,anchor=row?.assignments
 if(members?.length!==4||members[0]==='Odette'||!members.includes('Odette')||row.rotation?.requiredBursts?.Odette>=1||
    checkAssignment(anchor,members).length||typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1)return []
 const elements=new Set(members.map(c=>gearMetadata(c).element))
 if(!elements.has('electro')&&!elements.has('anemo'))return []
 const others=members.filter(c=>c!=='Odette'),fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons}
 for(const c of others){
  const g=anchor[c]
  if(fixedWeapons[c]!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  if(Object.entries(fixedArtifacts[c]??{}).some(([slot,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(slot)])))return []
  fixedWeapons[c]=g.weaponId
  fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,g.artifactIds[i]]))
 }
 const previous=options.profiles?.Odette??{}
 const hasHeart=others.some(c=>anchor[c]?.sets?.HeartOfTheFurnace>=4)
 const sets=[...(hasHeart?[]:['HeartOfTheFurnace']),...(elements.has('electro')?['DisenchantmentInDeepShadow']:[]),
  'TenacityOfTheMillelith','ADayCarvedFromRisingWinds','BlizzardStrayer','GladiatorsFinale','GoldenTroupe']
 const forbidden=new Set([gearKey(anchor,members)]),out=[]
 for(const preserveWeapon of [true,false]){
  const weapons={...fixedWeapons},requiredSets={...options.requiredSets}
  if(preserveWeapon&&weapons.Odette==null)weapons.Odette=anchor.Odette.weaponId
  if(!hasHeart&&preserveWeapon&&requiredSets.Odette==null)requiredSets.Odette='HeartOfTheFurnace'
  const fav=preserveWeapon&&anchor.Odette.weapon?.key==='FavoniusSword'
  const profiles={...options.profiles,Odette:{
   ...previous,sets,
   weapons:['WhitelakeFrostfeather','Azurelight','Absolution','PrimordialJadeCutter','ExaiphanesBlade','AquilaFavonia','FinaleOfTheDeep','Emberwell','HereticsMoltenBlade','FavoniusSword'],
   weights:{atk_:1.4,atk:.055,eleMas:.25,critRate_:fav?2.5:2.2,critDMG_:1.1,enerRech_:.15,cryo_dmg_:.20,hp_:0,hp:0,def_:0,def:0,heal_:0,...previous.weights},
   mainStats:{sands:['atk_'],goblet:['atk_'],circlet:['critRate_','critDMG_'],...previous.mainStats},
   softMains:previous.softMains??true
  }}
  const found=searchGear(inventory,members,{...options,profiles,fixedArtifacts,fixedWeapons:weapons,requiredSets,
   seedLayouts:false,beamWidth:36,maxBuilds:1,teamBuilds:1}).builds??[]
  for(const b of found){
   const a=b?.assignments
   if(!a||checkAssignment(a,members).length||others.some(c=>gearKey(a,[c])!==gearKey(anchor,[c])))continue
   if(Object.entries(options.fixedWeapons??{}).some(([c,id])=>id!=null&&String(a[c]?.weaponId)!==String(id)))continue
   if(Object.entries(options.fixedArtifacts??{}).some(([c,slots])=>Object.entries(slots??{}).some(([slot,id])=>id!=null&&String(a[c]?.artifactIds?.[EQUIPPED_SLOTS.indexOf(slot)])!==String(id))))continue
   const id=gearKey(a,members)
   if(forbidden.has(id))continue
   forbidden.add(id);out.push({...b,gearSource:odetteStellarGearSource})
   if(out.length>=Math.min(2,limit))return out
  }
 }
 return out
}
