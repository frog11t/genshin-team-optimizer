import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'

export const CARRY_DIVERSITY_MIN=3
export const CARRY_DIVERSITY_FOCUS=4

// Keep the existing measured candidates and discover rosters which actually
// lack distinct *carry* loadouts. A different team/support or rotation does not
// count as a newly tested carry build. Focus both scoring objectives.
export function carryDiversityPlans(rows,carry,{primary,secondary,rosterKey,minimum=CARRY_DIVERSITY_MIN,focus=CARRY_DIVERSITY_FOCUS}) {
 const leaders=metric=>{
  const map=new Map()
  for(const row of rows.filter(r=>metric(r)>=0).sort((a,b)=>metric(b)-metric(a)||(b.heuristicScore??0)-(a.heuristicScore??0))){
   const key=rosterKey(row)
   if(!map.has(key))map.set(key,row)
  }
  return map
 }
 const a=leaders(primary), b=leaders(secondary), known=new Map(), attempted=new Map()
 for(const row of rows){
  if(!row.assignments?.[carry])continue
  const key=rosterKey(row), id=gearKey(row.assignments,[carry])
  if(!attempted.has(key))attempted.set(key,new Set())
  attempted.get(key).add(id)
  if(primary(row)<0&&secondary(row)<0)continue
  if(!known.has(key))known.set(key,new Set())
  known.get(key).add(id)
 }
 const focused=new Set([...Array.from(a.keys()).slice(0,focus),...Array.from(b.keys()).slice(0,focus)])
 const out=[]
 for(const key of new Set([...a.keys(),...b.keys()])){
  const primaryAnchor=a.get(key)??b.get(key), secondaryAnchor=b.get(key)??primaryAnchor
  const anchors=[]
  if((known.get(key)?.size??0)<minimum)anchors.push(primaryAnchor)
  if(focused.has(key))anchors.push(secondaryAnchor)
  if(anchors.length)out.push({key,anchors,primary:primaryAnchor,secondary:secondaryAnchor,attempted:attempted.get(key)??new Set()})
 }
 return out
}

// Proposal only: rerun the ordinary physical gear search on the measured
// reference's exact support gear and all four weapons. The first unseen
// carry candidate goes to the simulator, never directly to the standings.
// If preferred main stats exhaust the alternatives, consider legal off-mains
// using the original role's advisory preferences instead of invented DPS.
export function proposeCarryDiversity(inventory,anchor,carry,searchGear,{options={},seen=new Set()}={}) {
 const members=anchor?.members, original=anchor?.assignments
 if(!Array.isArray(members)||members.length!==4||!members.includes(carry)||
    checkAssignment(original,members).length||typeof searchGear!=='function')return null
 const supports=members.filter(k=>k!==carry)
 const fixedWeapons={...options.fixedWeapons,...Object.fromEntries(members.map(k=>[k,original[k].weaponId]))}
 const fixedArtifacts={...options.fixedArtifacts,...Object.fromEntries(supports.map(k=>
  [k,Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,original[k].artifactIds[i]]))]))}
 const profiles={...options.profiles}
 for(const k of supports)profiles[k]={...profiles[k],mainStats:{...profiles[k]?.mainStats,sands:[],goblet:[],circlet:[]}}
 const pinned={...options,seedLayouts:false,maxBuilds:8,teamBuilds:8,limit:8,fixedWeapons,fixedArtifacts,profiles}
 const oldKey=gearKey(original,[carry]), supportKey=gearKey(original,supports)
 for(const broad of [false,true]){
  const settings=broad?{...pinned,profiles:{...profiles,[carry]:{...profiles[carry],softMains:true}}}:pinned
  const candidates=searchGear(inventory,members,settings)?.builds??[]
  for(const candidate of candidates){
   const gear=candidate.assignments
   if(!gear?.[carry]||String(gear[carry].weaponId)!==String(original[carry].weaponId)||
      gearKey(gear,supports)!==supportKey)continue
   const assignments={...original,[carry]:gear[carry]}
   if(checkAssignment(assignments,members).length)continue
   const key=gearKey(assignments,[carry])
   if(key===oldKey||seen.has(key))continue
   return {assignments,score:candidate.score??anchor.heuristicScore??0,gearSource:'carry-diversity'}
  }
 }
 return null
}
