// Valeriy's Offensive Directive and shield are ATK-scaled; energy and Fav
// CR are important only when required by the actual team. His personal
// elemental goblet/HP/DEF are not the main buff priority.
// Mobalytics 18 Dec 2026: https://mobalytics.gg/genshin-impact/profile/mobalytics/characters/valeriy-build-guide
// GameWith: https://gamewith.net/genshin-impact/article/show/76469
// Icy Veins: https://www.icy-veins.com/genshin-impact/valeriy-guide-best-builds
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
export const valeriySupportGearSource='valeriy-owned-atk-er'
export function proposeValeriySupportGear(inventory,row,searchGear,{options={},limit=2}={}){
 const members=row?.members,anchor=row?.assignments
 if(members?.length!==4||members[0]==='Valeriy'||!members.includes('Valeriy')||
    checkAssignment(anchor,members).length||typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1)return []
 const others=members.filter(c=>c!=='Valeriy'),fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons}
 for(const c of others){
  const g=anchor[c]
  if(fixedWeapons[c]!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  if(Object.entries(fixedArtifacts[c]??{}).some(([slot,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(slot)])))return []
  fixedWeapons[c]=g.weaponId
  fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,g.artifactIds[i]]))
 }
 const previous=options.profiles?.Valeriy??{}
 const hasHeart=others.some(c=>anchor[c]?.sets?.HeartOfTheFurnace>=4)
 const emLead=['Mitya','Nefer'].includes(members[0]),required=row.rotation?.requiredBursts?.Valeriy>=1
 const sets=[...(hasHeart?[]:['HeartOfTheFurnace']),...(emLead?['Instructor']:['NoblesseOblige']),
  'ADayCarvedFromRisingWinds','GladiatorsFinale','FragmentOfHarmonicWhimsy','EmblemOfSeveredFate']
 const forbidden=new Set([gearKey(anchor,members)]),out=[]
 for(const preserveWeapon of [true,false]){
  const weapons={...fixedWeapons}
  if(preserveWeapon&&weapons.Valeriy==null)weapons.Valeriy=anchor.Valeriy.weaponId
  const fav=preserveWeapon&&anchor.Valeriy.weapon?.key==='FavoniusSword'
  const profiles={...options.profiles,Valeriy:{
   ...previous,sets,
   weapons:members[0]==='Nefer'?['SapwoodBlade','FavoniusSword','SkywardBlade','FinaleOfTheDeep']:
    ['FavoniusSword','SkywardBlade','FinaleOfTheDeep','SapwoodBlade','CalamityOfEshu','SummitShaper','AquilaFavonia','TheAlleyFlash'],
   weights:{atk_:2.0,atk:.05,enerRech_:required?2.3:1.1,critRate_:fav?1.6:.8,critDMG_:.20,
    electro_dmg_:.12,eleMas:.02,hp_:0,hp:0,def_:0,def:0,heal_:0,...previous.weights},
   mainStats:{sands:['atk_','enerRech_'],goblet:['atk_'],circlet:['atk_',...(fav?['critRate_']:[])],...previous.mainStats},
   softMains:previous.softMains??true
  }}
  const found=searchGear(inventory,members,{...options,profiles,fixedArtifacts,fixedWeapons:weapons,seedLayouts:false,
   beamWidth:36,maxBuilds:1,teamBuilds:1}).builds??[]
  for(const b of found){
   const a=b?.assignments
   if(!a||checkAssignment(a,members).length||others.some(c=>gearKey(a,[c])!==gearKey(anchor,[c])))continue
   if(Object.entries(options.fixedWeapons??{}).some(([c,id])=>id!=null&&String(a[c]?.weaponId)!==String(id)))continue
   if(Object.entries(options.fixedArtifacts??{}).some(([c,slots])=>Object.entries(slots??{}).some(([slot,id])=>id!=null&&String(a[c]?.artifactIds?.[EQUIPPED_SLOTS.indexOf(slot)])!==String(id))))continue
   const id=gearKey(a,members)
   if(forbidden.has(id))continue
   forbidden.add(id);out.push({...b,gearSource:valeriySupportGearSource})
   if(out.length>=Math.min(2,limit))return out
  }
 }
 return out
}
