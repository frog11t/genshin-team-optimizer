// KQM Qiqi, Luna VIII: in a Stellar-Conduct team her Revelation C6 charges
// scale with her ATK; Burst uptime and Favonius CRIT still matter.
// https://keqingmains.com/q/qiqi-quickguide/#Artifact_Stats
// These are additive candidate heuristics. Never infer quest completion from GOOD,
// add a damage bonus here, create inventory, or assume a particular ER threshold.
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
import {stellarSupportOrigin} from './sourced-stellar-support-views.mjs'
import {sandNicoleIds} from './sourced-sandrone-nicole-qq.mjs'
import {honorQiqiRows} from './sourced-anastasya-qiqi-honor.mjs'
export const qiqiGearSource='qiqi-owned-stellar-atk-er'
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
const mizuki=['YumemizukiMizuki','Odette','YaeMiko','Qiqi'],sandrone=['Sandrone','YaeMiko','Qiqi','Nicole']
const honorRows=honorQiqiRows.filter(r=>r.requiredBursts?.Qiqi===1)
const honor=honorRows[0].members,honorProfiles=new Map(honorRows.map(r=>['source-'+r.id,r.body.trim()]))
const sourceProfiles=new Map([
 ['source-guide-cross-mizuki-odette-yae-qiqi-c6-ready',mizuki],
 ['source-guide-cross-mizuki-odette-yae-qiqi-c6-burst',mizuki],
 ...sandNicoleIds.slice(1).map(id=>['source-'+id,sandrone])
])
const matches=(members,roster)=>members?.length===4&&members[0]===roster[0]&&roster.every(c=>members.includes(c))
const nicoleView=members=>Array.isArray(members)&&members.length===4&&members[0]==='Nicole'&&sandrone.every(c=>members.includes(c))
export const qiqiSourceRoster=members=>[mizuki,sandrone,honor].some(r=>matches(members,r))||nicoleView(members)
export function qiqiSourceProfile(p,members=p?.members){
 if(honorProfiles.has(p?.id))return typeof p.body==='string'&&p.body.trim()===honorProfiles.get(p.id)&&matches(members,honor)
 // Only the exact verified Nicole-selected projections of the Sandrone
 // sources share this late Qiqi-only challenger, not arbitrary support views.
 const origin=stellarSupportOrigin(p)
 if(origin?.selected==='Nicole'&&nicoleView(p.members)&&(!members||nicoleView(members)))
  return sourceProfiles.has(origin.sourceId)&&matches(origin.order,sourceProfiles.get(origin.sourceId))
 return [p?.id,p?.baseId].some(id=>sourceProfiles.has(id)&&(!members||matches(members,sourceProfiles.get(id))))
}
export function proposeQiqiConduct(inventory,row,searchGear,{options={},limit=4}={}){
 const selected=row?.members,origin=stellarSupportOrigin(row?.rotation),members=origin?.selected==='Nicole'?origin.order:selected,anchor=row?.assignments
 if(!Array.isArray(inventory?.weapons)||!Array.isArray(inventory?.characters)||!qiqiSourceRoster(selected)||
    !qiqiSourceProfile(row?.rotation,selected)||inventory?.characters?.find(c=>c?.key==='Qiqi')?.constellation!==6||
    !Number.isInteger(limit)||limit<1||typeof searchGear!=='function'||!anchor||checkAssignment(anchor,members).length)return []
 const others=members.filter(k=>k!=='Qiqi'),fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons}
 for(const c of others){
  const g=anchor[c]
  if(g.weaponId==null||g.artifactIds.some(id=>id==null))return []
  if(own(fixedWeapons,c)!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  if(Object.entries(own(fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])))return []
  fixedWeapons[c]=g.weaponId;fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,g.artifactIds[i]]))
 }
 const previous=own(options.profiles,'Qiqi')??{},seen=new Set([gearKey(anchor,members)]),out=[]
 const available=[...indexOwnedPhysicalItems(inventory.weapons,'weapon')].filter(([id,w])=>!weaponDataIssue(w)&&
    !others.some(c=>String(fixedWeapons[c])===id)&&mayAssignPhysicalItem(w,'Qiqi',options))
 const best=k=>available.filter(([,w])=>w.key===k).sort(([i,a],[j,b])=>b.level-a.level||b.refinement-a.refinement||i.localeCompare(j))[0]?.[0]
 const noble='NoblesseOblige',ten='TenacityOfTheMillelith',fav=best('FavoniusSword'),finale=best('FinaleOfTheDeep')
 const packages=[
  {w:anchor.Qiqi.weaponId,set:null,er:1.4},
  {w:anchor.Qiqi.weaponId,set:noble,er:2},
  ...(fav?[{w:fav,set:null,er:1.6}]:[]),
  ...(finale?[{w:finale,set:null,er:2.3}]:[]),
  {w:anchor.Qiqi.weaponId,set:ten,er:1.6},
 ]
 for(const pick of packages){
  const fixed={...fixedWeapons,Qiqi:own(fixedWeapons,'Qiqi')??pick.w},isFav=available.find(([id])=>id===String(fixed.Qiqi))?.[1]?.key==='FavoniusSword'
  const requiredSets={...options.requiredSets};if(pick.set&&own(requiredSets,'Qiqi')==null)requiredSets.Qiqi=pick.set
  const profiles={...options.profiles,Qiqi:{role:'auxiliary',family:'healer-hybrid',source:'https://keqingmains.com/q/qiqi-quickguide/',usefulKeys:['enerRech_','atk_','atk',...(isFav?['critRate_']:[])],...previous,sets:previous.sets??[noble,ten],
   weights:{atk_:2,atk:.1,enerRech_:pick.er,critRate_:isFav?1.3:.1,critDMG_:.1,...previous.weights},
   mainStats:{sands:['atk_','enerRech_'],goblet:['atk_'],circlet:isFav?['critRate_','atk_']:['atk_'],...previous.mainStats},
   softMains:previous.softMains??false}}
  const found=searchGear(inventory,members,{...options,fixedWeapons:fixed,fixedArtifacts,requiredSets,profiles,seedLayouts:false,beamWidth:24,maxBuilds:1,teamBuilds:1}).builds??[]
  for(const b of found){
   const a=b.assignments;if(!a||checkAssignment(a,members).length||others.some(c=>gearKey(a,[c])!==gearKey(anchor,[c])))continue
   if(Object.entries(options.fixedWeapons??{}).some(([c,id])=>id!=null&&String(a[c]?.weaponId)!==String(id)))continue
   if(Object.entries(options.fixedArtifacts??{}).some(([c,s])=>Object.entries(s??{}).some(([k,id])=>id!=null&&String(a[c]?.artifactIds?.[EQUIPPED_SLOTS.indexOf(k)])!==String(id))))continue
   const key=gearKey(a,members);if(seen.has(key))continue
   seen.add(key)
   // Sandrone's legacy shortlist does not publish generic role metadata.
   // Only label Qiqi on this exact source; do not re-classify teammates.
   const q=profiles.Qiqi,labeled=members[0]==='Sandrone'?{...a,Qiqi:{...a.Qiqi,roleProfile:{role:q.role,family:q.family,usefulKeys:[...q.usefulKeys],source:q.source,heuristic:true,unclassified:false}}}:a
   out.push({...b,assignments:labeled,gearSource:qiqiGearSource});if(out.length>=Math.min(limit,4))return out
  }
 }
 return out
}
