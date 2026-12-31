// Current Vesna guides agree that her direct Stellar-Swirl damage scales
// mainly with ATK/EM/Crit, not ordinary Anemo DMG%. Scarlet Proof is her
// dedicated option, VV a real alternative when no other Anemo can wear it.
// Mobalytics 18 Dec 2026: https://mobalytics.gg/genshin-impact/characters/vesna-build-guide
// Icy Veins: https://www.icy-veins.com/genshin-impact/vesna-guide-best-builds
// GameWith: https://gamewith.net/genshin-impact/article/show/76472
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
export const vesnaStellarGearSource='vesna-stellar-owned-gear'
export function proposeVesnaStellarGear(inventory,row,searchGear,{options={},limit=2}={}){
 const members=row?.members, anchor=row?.assignments
 if(members?.length!==4||members[0]!=='Vesna'||checkAssignment(anchor,members).length||
    typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1)return []
 const fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons}
 for(const c of members.slice(1)){
  const g=anchor[c]
  if(fixedWeapons[c]!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  const pins=fixedArtifacts[c]??{}
  if(Object.entries(pins).some(([slot,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(slot)])))return []
  fixedWeapons[c]=g.weaponId
  fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,g.artifactIds[i]]))
 }
 const previous=options.profiles?.Vesna??{}
 const vesnaProfile={
  ...previous,sets:['ScarletProof','ViridescentVenerer','GildedDreams','GladiatorsFinale'],
  weapons:['BeyondTheChrysalis','WhitelakeFrostfeather','NewBough','Emberwell','HereticsMoltenBlade','SilverLight','Azurelight','MistsplitterReforged'],
  weights:{atk_:1.3,atk:.045,eleMas:.30,critRate_:2.3,critDMG_:1.15,enerRech_:row.rotation?.requiredBursts?.Vesna>=1?1.5:.5,
   anemo_dmg_:.10,hp_:0,hp:0,def_:0,def:0,heal_:0,...previous.weights},
  mainStats:{sands:['atk_','eleMas','enerRech_'],goblet:['atk_','eleMas'],circlet:['critRate_','critDMG_'],...previous.mainStats},softMains:previous.softMains??true
 }
 const profiles={...options.profiles,Vesna:vesnaProfile}
 const forbidden=new Set([gearKey(anchor,members)]),out=[]
 for(const set of ['ScarletProof',undefined]){
  const requiredSets={...options.requiredSets}
  if(set&&requiredSets.Vesna==null)requiredSets.Vesna=set
  const found=searchGear(inventory,members,{...options,profiles,fixedArtifacts,fixedWeapons,requiredSets,
   seedLayouts:false,beamWidth:36,maxBuilds:Math.min(2,limit-out.length),teamBuilds:Math.min(2,limit-out.length)}).builds??[]
  for(const b of found){
   const a=b?.assignments
   if(!a||checkAssignment(a,members).length||members.slice(1).some(c=>gearKey(a,[c])!==gearKey(anchor,[c])))continue
   if(Object.entries(options.fixedWeapons??{}).some(([c,id])=>id!=null&&String(a[c]?.weaponId)!==String(id)))continue
   if(Object.entries(options.fixedArtifacts??{}).some(([c,slots])=>Object.entries(slots??{}).some(([slot,id])=>id!=null&&String(a[c]?.artifactIds?.[EQUIPPED_SLOTS.indexOf(slot)])!==String(id))))continue
   const id=gearKey(a,members)
   if(forbidden.has(id))continue
   forbidden.add(id);out.push({...b,gearSource:vesnaStellarGearSource})
   if(out.length>=Math.min(2,limit))return out
  }
 }
 return out
}
