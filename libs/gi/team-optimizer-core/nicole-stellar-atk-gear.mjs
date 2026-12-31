// KQM Nicole Quick Guide (Luna VIII), Artifact Stats and Artifact Sets:
// https://keqingmains.com/q/nicole-quickguide/#Artifact_Sets
// In E-only Stellar-Conduct with no other Hexerei, mixed ATK sets are a
// source-supported alternative to Pyro-only 4pc Celestial. Only propose
// physical gear. The model alone ranks DPS, shields, timing and buffs.
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
import {sandNicoleRows} from './sourced-sandrone-nicole-qq.mjs'
import {sandEscoNicoleRows} from './sourced-sandrone-esco-nicole.mjs'
export const nicoleStellarGearSource='nicole-owned-stellar-atk-mixed'
import {honorFlexRows} from './sourced-anastasya-honor-flex.mjs'
const sourceRows=[...sandNicoleRows,...sandEscoNicoleRows,...honorFlexRows.filter(r=>r.id==='anastasya-honor-yae-odette-nicole-hybrid-e')]
const exactProfiles=new Map(sourceRows.map(r=>['source-'+r.id,r]))
const matches=(m,roster)=>Array.isArray(m)&&m.length===4&&m[0]===roster[0]&&roster.every(k=>m.includes(k))
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
// Only these 2pc 18% ATK sets are implemented in the pinned native engine;
// they can be combined when the owner has two legal distinct slots of each.
const atkSets=['GladiatorsFinale','ShimenawasReminiscence','VermillionHereafter','EchoesOfAnOffering','NighttimeWhispersInTheEchoingWoods','FragmentOfHarmonicWhimsy','UnfinishedReverie','BraveHeart','ResolutionOfSojourner','HeartOfTheFurnace','DisenchantmentInDeepShadow','ADayCarvedFromRisingWinds','EpochalAdvent','ScarletProof']
export const nicoleStellarRoster=m=>sourceRows.some(r=>matches(m,r.members))
export const nicoleStellarProfile=(p,m=p?.members)=>{
 const row=exactProfiles.get(p?.id)
 return !!row&&typeof p?.body==='string'&&p.body.trim()===row.body.trim()&&(!m||matches(m,row.members))
}
const score=a=>(a?.stats?.atk_??0)+0.15*(a?.stats?.atk??0)
export function proposeNicoleStellarAtk(inventory,row,searchGear,{options={},limit=2}={}){
 const m=row?.members,a=row?.assignments,p=row?.rotation
 if(!nicoleStellarRoster(m)||!nicoleStellarProfile(p,m)||typeof searchGear!=='function'||
    !Array.isArray(inventory?.artifacts)||!Number.isInteger(limit)||limit<1||
    own(options.requiredSets,'Nicole')!=null||!a||checkAssignment(a,m).length)return []
 const others=m.filter(c=>c!=='Nicole'),fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons}
 const blocked=new Set()
 for(const c of m){
  const g=a[c]
  if(g.weaponId==null||g.artifactIds.some(id=>id==null))return []
  if(own(fixedWeapons,c)!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  fixedWeapons[c]=g.weaponId
  if(c==='Nicole')continue
  if(Object.entries(own(fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])))return []
  fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,g.artifactIds[i]]))
  for(const id of g.artifactIds)blocked.add(String(id))
 }
 const stocks=new Map(),artById=indexOwnedPhysicalItems(inventory.artifacts,'artifact')
 for(const [id,item] of artById){
  if(blocked.has(id)||artifactDataIssue(item)||!atkSets.includes(item.setKey)||item.level<(options.minArtifactLevel??0)||
     !mayAssignPhysicalItem(item,'Nicole',options)||!['hp','atk','atk_'].includes(item.mainStatKey))continue
  const pins=own(fixedArtifacts,'Nicole')??{}
  if(own(pins,item.slotKey)!=null&&String(pins[item.slotKey])!==id)continue
  if(!stocks.has(item.setKey))stocks.set(item.setKey,new Set())
  stocks.get(item.setKey).add(item.slotKey)
 }
 const available=atkSets.filter(k=>(stocks.get(k)?.size??0)>=2)
 const previous=own(options.profiles,'Nicole')??{}
 // This exact source has no Nicole Q; ER is not a damage requirement. Keep
 // every explicit caller preference/constraint and try the purely ATK guide
 // lens on the legal unpinned pieces only.
 const profiles={...options.profiles,Nicole:{...previous,
    weights:{atk_:2,atk:.30,critRate_:.05,critDMG_:.025,enerRech_:0,...previous.weights},
    mainStats:{sands:['atk_'],goblet:['atk_'],circlet:['atk_'],...previous.mainStats},softMains:previous.softMains??false}}
 // Fixed teammates need their existing exactly worn legal mains even if
 // the generic role shortlist would now prefer a different main stat.
 for(const c of others)profiles[c]={...own(profiles,c),mainStats:{sands:[],goblet:[],circlet:[]}}
 const seen=new Set([gearKey(a,m)]),result=[]
 for(const [i,x] of available.entries())for(const y of available.slice(i+1)){
   // At least 4 distinct slots are needed for a disjoint 2+2 layout.
   if(new Set([...stocks.get(x),...stocks.get(y)]).size<4)continue
   const found=searchGear(inventory,m,{...options,fixedWeapons,fixedArtifacts,profiles,seedLayouts:false,beamWidth:18,teamBuilds:1,maxBuilds:1,
     requiredSets:{...options.requiredSets,Nicole:[x,y]}}).builds??[]
   for(const d of found){
    const b=d.assignments,n=b?.Nicole
    if(!b||checkAssignment(b,m).length||(n?.sets?.[x]??0)<2||(n?.sets?.[y]??0)<2||
      n?.artifactIds?.some((id,j)=>{
       const item=artById.get(String(id))
       return !item||item.slotKey!==EQUIPPED_SLOTS[j]||artifactDataIssue(item)||blocked.has(String(id))||
        item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,'Nicole',options)
      })||
      m.some(c=>String(b[c]?.weaponId)!==String(a[c].weaponId))||
      others.some(c=>gearKey(b,[c])!==gearKey(a,[c]))||
      Object.entries(own(options.fixedArtifacts,'Nicole')??{}).some(([s,id])=>id!=null&&String(n.artifactIds[EQUIPPED_SLOTS.indexOf(s)])!==String(id)))continue
    const k=gearKey(b,m);if(seen.has(k))continue
    seen.add(k)
    const labeled={...n,roleProfile:{role:'auxiliary',family:'atk',usefulKeys:['atk_','atk'],source:'https://keqingmains.com/q/nicole-quickguide/',heuristic:true,unclassified:false}}
    result.push({...d,assignments:{...b,Nicole:labeled},gearSource:nicoleStellarGearSource})
   }
 }
 return result.sort((x,y)=>score(y.assignments.Nicole)-score(x.assignments.Nicole)).slice(0,Math.min(limit,2))
}
