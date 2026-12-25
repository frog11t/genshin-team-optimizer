
// Selection concerns coverage only, never implied DPS. A reserved mixed
// candidate must really be simulated before its source/score can matter.
export const composed = p => Boolean(p && (p.kind==='composed'||p.comboId||/-cross-/.test(p.id??'')))
function axes(p){
 const z=(p.id??'').split('-cross-')
 return [p.comboId??p.carryComboId??z[1]??p.id,p.supportPlanId??p.supportOrderId??z[0]??p.id]
}
export function balancedComposed(rows,cap=8){
 // Greedy coverage favors a new sourced carry combo AND a different support
 // order over sweeping every order of one combo or vice versa.
 const left=[...rows], out=[], combos=new Set(), support=new Set()
 while(left.length&&out.length<cap){
  let best=0, rank=-1
  for(let i=0;i<left.length;i++){
    const [c,s]=axes(left[i].p), novelty=2*Number(!combos.has(c))+Number(!support.has(s))
    if(novelty>rank){rank=novelty;best=i}
  }
  const [row]=left.splice(best,1),[c,s]=axes(row.p)
  combos.add(c);support.add(s);out.push(row)
 }
 return out
}

// Requests are already sorted and unique per build. Expose each eligible
// rotation to the simulator on the leading gear, and each gear to one
// rotation, before spending the remaining roster-local budget on neighbors.
export function reserveRotationCoverage(requests) {
 const firstPerGear=new Map()
 const leadingGearProfiles=[]
 for(const request of requests){
  if(!firstPerGear.has(request.i))firstPerGear.set(request.i,request)
  if(request.i===0)leadingGearProfiles.push(request)
 }
 return new Set([...firstPerGear.values(),...leadingGearProfiles])
}

// An explicitly tagged, source-backed recovery sequence depends on the
// equipment available to its exact roster (e.g. catching particles only helps
// when ER is adequate). Preserve the ordinary per-roster screen and append
// only missing gear/profile pairs. Do not broaden every curated rotation.
export const allDraftRecovery=p=>p?.kind==='curated'&&p.gearCoverage==='all-drafts'&&
 typeof p.source==='string'&&p.source.length>0&&Object.values(p.requiredBursts??{}).some(n=>Number.isInteger(n)&&n>0)
export function missingAllDraftRecovery(requests,ordinary,identity){
 const seen=new Set(ordinary.map(identity)),out=[]
 for(const r of requests){
  if(!allDraftRecovery(r.p))continue
  const key=identity(r)
  if(!seen.has(key)){seen.add(key);out.push(r)}
 }
 return out
}
