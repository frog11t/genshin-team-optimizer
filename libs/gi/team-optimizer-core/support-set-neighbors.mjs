
/** Mechanically eligible support-set alternatives; the engine alone ranks DPS. */
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {checkAssignment,gearKey,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
const SET='CelestialGift'

// Native model integration: these characters default to IsHexerei when the
// player hasn't provided a roster override. Our local GOOD adapter doesn't
// add a Hexerei override. The Celestial Gift model subscribes to wearer E,
// upgrading the damage bonus to the active element with two Hexerei members.
const HEXEREI=new Set(['Mona','Fischl','Albedo','Klee','Sucrose','Venti','Durin','Razor','Nicole','Prune','Varka','Lohen'])
const group=(body,actor)=>typeof body==='string'?[...body.matchAll(new RegExp('\\b'+actor+'\\s+([^;{}]+)','g'))].map(m=>m[1]):[]
const skill=(body,member)=>group(body,member.toLowerCase()).some(text=>/(?:^|,)\s*skill(?=$|[\s,:\[])/.test(text))

export function monaGiftEligible(members,rotation){
 return Array.isArray(members)&&members.length===4&&members[0]!=='Mona'&&members.includes('Mona')&&
    members.filter(x=>HEXEREI.has(x)).length>=2&&skill(rotation?.body,'Mona')
}

function indexedWeapons(rows){
 if(!Array.isArray(rows))return null
 const occupied=new Set(rows.filter(x=>x?.id!=null&&String(x.id)!=='').map(x=>String(x.id))), entries=new Map()
 for(const [i,w] of rows.entries()){
  if(!w||typeof w!=='object')continue
  let id=w.id!=null&&String(w.id)!==''?String(w.id):'weapon@'+i
  if(w.id==null||String(w.id)==='')while(occupied.has(id)||entries.has(id))id+='@'
  if(entries.has(id))return null
  entries.set(id,w)
 }
 return entries
}

export function proposeMonaGift(inventory,anchor,searchGear,{options={},limit=4}={}){
 const roster=anchor?.members,rotation=anchor?.rotation,loadout=anchor?.assignments
 if(!monaGiftEligible(roster,rotation)||!loadout||typeof searchGear!=='function'||
    !Array.isArray(inventory?.artifacts)||!Number.isInteger(limit)||limit<1||checkAssignment(loadout,roster).length)return []
 // This lane isn't needed when the team is already triggering this support set.
 if(roster.some(c=>c!=='Mona'&&HEXEREI.has(c)&&loadout[c]?.sets?.[SET]>=4&&skill(rotation.body,c)))return []
 const available=new Set(inventory.artifacts.filter(x=>x?.setKey===SET).map(x=>x.slotKey))
 if(available.size<4)return []
 const weaponInstances=indexedWeapons(inventory.weapons)
 if(!weaponInstances)return []
 const worn=Object.fromEntries(roster.map(c=>[c,String(loadout[c]?.weaponId??'')]))
 if(roster.some(c=>!weaponInstances.has(worn[c])))return []
 const blocked=new Set(roster.filter(c=>c!=='Mona').map(c=>worn[c]))
 const select=key=>[...weaponInstances].filter(([id,w])=>!blocked.has(id)&&w.key===key&&!weaponDataIssue(w)&&
    !!w.level&&!(options.respectLocks&&w.lock&&w.location!=='Mona'))
   .sort(([a,x],[b,y])=>(y.level??0)-(x.level??0)||(y.refinement??0)-(x.refinement??0)||a.localeCompare(b))[0]?.[0]
 const erChoice=select('FavoniusCodex')??select('PrototypeAmber')
 const ttChoice=select('ThrillingTalesOfDragonSlayers')
 const names=[...new Set([erChoice,ttChoice,worn.Mona].filter(Boolean))]
 const fixedArtifacts=Object.fromEntries(roster.filter(c=>c!=='Mona').map(c=>[c,
   Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,loadout[c].artifactIds[i]]))
 ]))
 const anchorId=gearKey(loadout,roster), seen=new Set([anchorId]), out=[]
 // Across weapons first, then the second ER/crit main lens; no all-team rebuild.
 const lanes=[{enerRech_:4.6,critRate_:1.1,critDMG_:.30},{enerRech_:1.65,critRate_:1.7,critDMG_:.73}]
 for(const weights of lanes){
  for(const id of names){
   const solved=searchGear(inventory,roster,{...options,seedLayouts:false,maxBuilds:2,beamWidth:18,
     fixedArtifacts,fixedWeapons:{...worn,Mona:id},requiredSets:{Mona:SET},
     profiles:{...options.profiles,Mona:{...options.profiles?.Mona,weights,
      mainStats:{sands:[],goblet:[],circlet:[]}}}})
   const next=solved.builds.find(({assignments:a})=>{
     if(a.Mona?.sets?.[SET]<4||a.Mona?.sets?.[SET]===undefined||checkAssignment(a,roster).length)return false
     if(String(a.Mona.weaponId)!==id)return false
     if(!roster.filter(c=>c!=='Mona').every(c=>gearKey(a,[c])===gearKey(loadout,[c])))return false
     return !seen.has(gearKey(a,roster))
   })
   if(next){seen.add(gearKey(next.assignments,roster));out.push({...next,weaponFamily:weaponInstances.get(id).key})}
   if(out.length>=Math.min(6,limit))return out
  }
 }
 return out
}


// One matched owned same-set ER layout: only specified support sands can
// change. Caller must choose a measured exact roster/rotation scope.
// Keep the stock loadout; this only proposes a real gear option to simulation.
export function proposeSameSetSupportErSands(inventory,members,supports,searchGear,{options={},anchor}={}){
 if(members?.length!==4||new Set(members).size!==4||!Array.isArray(supports)||
    supports.length<1||supports.length>3||new Set(supports).size!==supports.length||
    !supports.every(k=>members.slice(1).includes(k))||!anchor||checkAssignment(anchor,members).length)return null
 let art,weapons
 try{art=indexOwnedPhysicalItems(inventory.artifacts,'artifact');weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')}
 catch(e){
  // An ambiguous physical ID cannot supply this optional draft. Retain
  // the same normal search/validation behavior for the rest of the request.
  if(e.code==='INVENTORY_ITEM_ID_DUPLICATE'||e.code==='INVENTORY_ITEM_ID_INVALID')return null
  throw e
 }
 const fixedArtifacts=Object.fromEntries(members.map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,String(anchor[k].artifactIds[i])]))]))
 const fixedWeapons=Object.fromEntries(members.map(k=>[k,String(anchor[k].weaponId)]))
 const occupied=new Set(members.flatMap(k=>Object.values(fixedArtifacts[k])))
 if([...occupied].some(id=>!art.has(id))||Object.values(fixedWeapons).some(id=>!weapons.has(id)))return null
 const eligible=(a,k)=>!a.location||a.location===k||!(options.allowBorrow===false||
   options.respectLocks&&a.lock||options.protectedCharacters?.includes(a.location))
 const requested=[]
 for(const k of supports){
  const previous=art.get(fixedArtifacts[k].sands)
  if(previous.slotKey!=='sands'||artifactDataIssue(previous)||!eligible(previous,k))return null
  if(previous.mainStatKey==='enerRech_')continue
  if(options.fixedArtifacts?.[k]?.sands!=null)return null
  const group=[...art].filter(([id,a])=>!occupied.has(id)&&a.slotKey==='sands'&&a.mainStatKey==='enerRech_'&&
     a.setKey===previous.setKey&&!artifactDataIssue(a)&&a.level>=(options.minArtifactLevel??0)&&eligible(a,k))
    .sort(([ia,a],[ib,b])=>b.level-a.level||b.rarity-a.rarity||
      Number(b.location===k)-Number(a.location===k)||ia.localeCompare(ib))
  if(!group.length)return null
  requested.push([k,group])
 }
 if(!requested.length)return null
 requested.sort((a,b)=>a[1].length-b[1].length)
 function match(i){
  if(i===requested.length)return true
  const [k,group]=requested[i], before=fixedArtifacts[k].sands
  for(const [id] of group){
   if(occupied.has(id))continue
   occupied.add(id);fixedArtifacts[k].sands=id
   if(match(i+1))return true
   occupied.delete(id)
  }
  fixedArtifacts[k].sands=before
  return false
 }
 if(!match(0)||members.some(k=>options.fixedWeapons?.[k]!=null&&String(options.fixedWeapons[k])!==fixedWeapons[k]||
    EQUIPPED_SLOTS.some(s=>options.fixedArtifacts?.[k]?.[s]!=null&&String(options.fixedArtifacts[k][s])!==fixedArtifacts[k][s])))return null
 const next=searchGear(inventory,members,{...options,seedLayouts:false,maxBuilds:1,teamBuilds:1,fixedArtifacts,fixedWeapons}).builds[0]
 if(!next||checkAssignment(next.assignments,members).length||
   !supports.every(k=>next.assignments[k].artifacts?.sands?.mainStatKey==='enerRech_')||
   gearKey(next.assignments,members)===gearKey(anchor,members))return null
 return next
}
