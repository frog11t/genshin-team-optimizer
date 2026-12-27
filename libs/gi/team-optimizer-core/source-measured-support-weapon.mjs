import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
import {strictMeasuredSetResult} from './source-measured-set-challenger.mjs'

// Exact source/team A/B controls, not a global preference for less ER.
// KQM Furina guide lists damage swords for teams whose energy permits them.
// KQM Bennett guide recommends high Base ATK once energy is covered.
// Every variant retains all 20 artifacts, every other weapon and the source.
const cases=Object.freeze({
 Neuvillette:{members:['Neuvillette','Furina','KaedeharaKazuha','Escoffier'],ids:['source-PgLHQg6trLCC'],member:'Furina',weapons:['WolfFang','FesteringDesire']},
 Alhaitham:{members:['Alhaitham','Furina','Fischl','Nahida'],ids:['source-GhMHRCjHLfbw-support-q-ready'],member:'Furina',weapons:['WolfFang','FesteringDesire']},
 Yoimiya:{members:['Yoimiya','Escoffier','Citlali','Bennett'],ids:['source-dpwWcKdWPbnq'],member:'Bennett',weapons:['SkywardBlade','AquilaFavonia']},
})
const sameRoster=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===b.length&&a[0]===b[0]&&b.every(k=>a.includes(k))
export function proposeSourceMeasuredSupportWeapons({carry,confirmed,perTeam,inventory,score}={}){
 const x=Object.hasOwn(cases,carry)?cases[carry]:null
 if(!x||!Array.isArray(confirmed)||!Array.isArray(perTeam)||typeof score!=='function'||!Array.isArray(inventory?.weapons))return []
 const prior=perTeam.find(z=>sameRoster(z.team.members,x.members))
 const anchor=confirmed.filter(r=>sameRoster(r.members,x.members)&&x.ids.includes(r.rotation?.id)&&strictMeasuredSetResult(r)&&score(r)>=0)
  .sort((a,b)=>score(b)-score(a))[0]
 if(!prior||!anchor||checkAssignment(anchor.assignments,anchor.members).length||prior.options.fixedWeapons?.[x.member]!=null)return []
 const byId=indexOwnedPhysicalItems(inventory.weapons,'weapon'),prev=byId.get(String(anchor.assignments[x.member].weaponId))
 if(prev?.key!=='FavoniusSword')return []
 const occupied=new Set(anchor.members.map(k=>String(anchor.assignments[k].weaponId)))
 const allowed=([id,w])=>!occupied.has(id)&&!weaponDataIssue(w)&&
  (!w.location||w.location===x.member||prior.options.allowBorrow!==false&&
   !(prior.options.respectLocks&&w.lock)&&!prior.options.protectedCharacters?.includes(w.location))
 const options=[...byId].filter(allowed),seen=new Set(confirmed.filter(r=>sameRoster(r.members,x.members)&&r.rotation?.id===anchor.rotation.id).map(r=>gearKey(r.assignments,r.members)))
 const drafts=[]
 for(const wanted of x.weapons){
  const curr=options.filter(([,w])=>w.key===wanted).sort(([aid,a],[bid,b])=>b.level-a.level||b.ascension-a.ascension||b.refinement-a.refinement||aid.localeCompare(bid))[0]
  if(!curr)continue
  const [id,w]=curr,g=anchor.assignments[x.member]
  const assignments={...anchor.assignments,[x.member]:{...g,weaponId:id,weapon:{...w,id},key:JSON.stringify(g.artifactIds)+'|'+id}}
  const key=gearKey(assignments,anchor.members)
  if(seen.has(key)||checkAssignment(assignments,anchor.members).length)continue
  seen.add(key);drafts.push({...anchor,simulation:undefined,assignments,gearSource:'source-measured-support-weapon'})
 }
 return drafts
}
