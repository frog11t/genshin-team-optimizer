import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'

// Additional proposals only. The original equipped result remains eligible and
// can win if a native simulation does not improve either objective.
const starter=new Set(['DullBlade','SilverSword','WasterGreatsword','OldMercsPal','BeginnersProtector','IronPoint',
 'ApprenticesNotes','PocketGrimoire','HuntersBow','SeasonedHuntersBow'])
const explicit={
  ApprenticesNotes:'catalyst',PocketGrimoire:'catalyst',ThrillingTalesOfDragonSlayers:'catalyst',
  PrototypeAmber:'catalyst',FavoniusCodex:'catalyst',WanderingEvenstar:'catalyst',StarcallersWatch:'catalyst',
  AngelosHeptades:'catalyst',HakushinRing:'catalyst',DullBlade:'sword',SilverSword:'sword',FavoniusSword:'sword',
  FreedomSworn:'sword',XiphosMoonlight:'sword',WasterGreatsword:'claymore',OldMercsPal:'claymore',
  FavoniusGreatsword:'claymore',MakhairaAquamarine:'claymore',BeginnersProtector:'polearm',IronPoint:'polearm',
  FavoniusLance:'polearm',HuntersBow:'bow',SeasonedHuntersBow:'bow',FavoniusWarbow:'bow',ElegyForTheEnd:'bow',
}
const alternatives={
 catalyst:['FavoniusCodex','PrototypeAmber','WanderingEvenstar','StarcallersWatch','AngelosHeptades','HakushinRing'],
 bow:['FavoniusWarbow','ElegyForTheEnd'],
 sword:['FavoniusSword','FreedomSworn','XiphosMoonlight'],
 polearm:['FavoniusLance'],
 claymore:['FavoniusGreatsword','MakhairaAquamarine'],
}
const get=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
const finite=x=>typeof x==='number'&&Number.isFinite(x)
const wpType=(s)=>typeof s==='string'?s.toLowerCase().replace(/^weapon_/,'').replace(/^pole$|^spear$/,'polearm').replace('sword_one_hand','sword'):''
const ownId=x=>x!=null&&String(x)!==''?String(x):null
const starterMax=2

/**
 * Propose a bounded single weapon substitution for an explicitly selected
 * worn lead when a real measured team result shows it is in fact a buffer/
 * driver. No inference of exact DPS, no network, no copying other gear.
 */
export function wornNamedLeadWeaponChallenges({
 inventory,row,selectedCarry,objective='average',seed,weaponTypes,characterWeaponTypes,fixedWeapons,
}={}){
 const team=row?.members, a=row?.assignments, p=row?.rotation,s=row?.simulation
 if(!Array.isArray(team)||team.length!==4||new Set(team).size!==4||team[0]!==selectedCarry||
   !a||!Array.isArray(p?.members)||p.members.length!==4||!team.every(c=>p.members.includes(c))||
   !['carry-worn','all-worn'].includes(row.gearSource)||!s?.supported||s.method!=='gcsim'||
   !['peak','average'].includes(objective)||!Number.isInteger(seed)||s.seed!==seed||
   !Number.isInteger(s.iterations)||s.iterations<24||!Number.isInteger(s.rounds)||s.rounds<2||
   get(fixedWeapons,selectedCarry)!=null||!finite(s.dps)||s.dps<=0)return []
 if(objective==='peak'&&(!finite(s.cumulativePeak?.dps)||s.cumulativePeak.dps<=0))return []
 const shares=team.map(c=>[c,get(s.memberDps,c)])
 if(shares.some(([,v])=>!finite(v)||v<0))return []
 const total=shares.reduce((n,[,v])=>n+v,0)
 if(total<=0||shares[0][1]/total>.28)return []
 const [dominant,damage]=shares.slice(1).sort((x,y)=>y[1]-x[1])[0]
 if(damage/total<.60)return []
 let weapons,arts
 try{weapons=indexOwnedPhysicalItems(inventory?.weapons,'weapon');arts=indexOwnedPhysicalItems(inventory?.artifacts,'artifact')}
 catch{return []}
 const actualIds=team.map(c=>ownId(get(a,c)?.weaponId))
 if(new Set(actualIds).size!==4||actualIds.some(id=>!weapons.has(id)))return []
 const artifactIds=team.flatMap(c=>Array.isArray(get(a,c)?.artifactIds)&&get(a,c).artifactIds.length===5?get(a,c).artifactIds.map(ownId):[])
 if(artifactIds.length!==20||new Set(artifactIds).size!==20||artifactIds.some(id=>!arts.has(id)))return []
 const current=weapons.get(actualIds[0])
 if(!starter.has(current.key))return []
 const type=w=>wpType(get(weaponTypes,w.key)??get(explicit,w.key))
 const slotType=wpType(get(characterWeaponTypes,selectedCarry)??type(current))
 if(!slotType||slotType!==type(current))return []
 const steps=Array.isArray(p.steps)?p.steps.map(x=>x?.character).filter(k=>team.includes(k)):[]
 const last=steps.lastIndexOf(selectedCarry),next=last<0?null:steps[last+1]
 const prior=next===dominant&&slotType==='catalyst'?
   ['ThrillingTalesOfDragonSlayers',...alternatives.catalyst]:get(alternatives,slotType)??[]
 const seen=new Set(),result=[]
 for(const key of prior){
  const legal=[...weapons].filter(([id,w])=>w.key===key&&!actualIds.includes(id)&&slotType===type(w))
   .sort((x,y)=>(y[1].refinement??0)-(x[1].refinement??0)||(y[1].level??0)-(x[1].level??0))
  if(!legal.length)continue
  const [id,wp]=legal[0]
  if(seen.has(id))continue
  seen.add(id)
  const changed={...a[selectedCarry],weaponId:id,weapon:{...wp,id},key:JSON.stringify(a[selectedCarry].artifactIds)+'|'+id}
  result.push({assignments:{...a,[selectedCarry]:changed},member:selectedCarry,fromWeaponId:actualIds[0],toWeaponId:id,
    dominant,expectedBuffRecipient:next===dominant&&key==='ThrillingTalesOfDragonSlayers'?dominant:null})
  if(result.length>=starterMax)break
 }
 return result
}

