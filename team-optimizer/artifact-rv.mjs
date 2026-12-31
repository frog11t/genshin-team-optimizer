// Offline GOOD artifact roll value, not Akasha's ranking or a DPS formula.
// Roll tiers, displayed summation and corrections adapted from GO (MIT):
// https://github.com/frzyc/genshin-optimizer/blob/39eccbe92791c5ca4f43d52dbfc91c93378f6bd0/libs/gi/dm/src/dm/artifact/artifactSubstatRolls.ts
// Tier amounts below are hundredths of flat or percentage-point GOOD units.
const tiers = Object.freeze({
  4:{hp:[16730,19120,21510,23900],hp_:[326,373,420,466],atk:[1089,1245,1400,1556],atk_:[326,373,420,466],def:[1296,1482,1667,1852],def_:[408,466,525,583],critRate_:[218,249,280,311],critDMG_:[435,497,560,622],eleMas:[1306,1492,1679,1865],enerRech_:[363,414,466,518]},
  5:{hp:[20913,23900,26888,29875],hp_:[408,466,525,583],atk:[1362,1556,1751,1945],atk_:[408,466,525,583],def:[1620,1852,2083,2315],def_:[510,583,656,729],critRate_:[272,311,350,389],critDMG_:[544,622,699,777],eleMas:[1632,1865,2098,2331],enerRech_:[453,518,583,648]},
})
const corrections = { 5:{def_:{'24.0':'24.1'},critRate_:{'8.5':'8.6','19.5':'19.4','23.0':'22.9'}} }
const has = (x,k) => x != null && Object.hasOwn(x,k)
const ff=Math.fround
const up = { 4:4,5:5 }
const maxLine = { 4:4,5:6 }
const cache = new Map()
const pct = (key) => key.endsWith('_')
const display = (value, key, game) => pct(key)
  ? (Math.round(game ? ff(value * 10) : value * 10) / 10).toFixed(1)
  : Math.round(value).toFixed(0)

// Conservative upper bound, not roll reconstruction. In GOOD, a percent is
// rounded to tenths and a flat stat to an integer; raw exports are accepted
// too. For older low-rarity items, use a deliberately generous 5★ upper
// bound rather than rejecting a valid item on an unavailable exact table.
export function artifactSubstatCap(rarity,level,key){
  if(!Number.isInteger(rarity)||rarity<1||rarity>5||!Number.isInteger(level)||level<0)return Infinity
  const one=tiers[rarity]??tiers[5],top=one[key]?.at(-1)
  if(!Number.isFinite(top))return Infinity
  const count=Math.min(1+Math.floor(level/4),maxLine[rarity]??6)
  return top*count/100+(pct(key)?0.05:0.5)+1e-6
}

// Reject only impossible totals, not noncanonical OCR decimals. Even if
// every roll on each line were its highest tier, a piece cannot spend more
// rolls than the maximum starting lines plus its four-level upgrades.
// Existing incomplete or zero-valued placeholders and previewed lines are
// intentionally not turned into a minimum-roll requirement.
export function artifactRollBudgetExceeded(rarity,level,substats){
  const statTiers=tiers[rarity]
  if(!statTiers||!Number.isInteger(level)||!Array.isArray(substats))return false
  const budget=rarity-1+Math.floor(level/4)
  let spent=0
  for(const sub of substats){
    if(!sub?.key||!Number.isFinite(sub.value)||sub.value<=0)continue
    const top=statTiers[sub.key]?.at(-1)
    if(!Number.isFinite(top))continue
    const rounding=pct(sub.key)?0.05:0.5
    spent+=Math.max(1,Math.ceil((sub.value-rounding-1e-6)*100/top))
    if(spent>budget)return true
  }
  return false
}

function rows(quality,key) {
  const id = quality+':'+key
  if (cache.has(id)) return cache.get(id)
  const map = new Map(), raw = tiers[quality][key]
  const nums = raw.map(v=>pct(key)?ff(ff(v/10000)*100):v/100)
  const scan = (length, sum, gameSum, first=0) => {
    if (length) {
      const label=display(gameSum,key,true)
      let values=map.get(label)
      if (!values) map.set(label,values=new Map())
      values.set([length,sum,first].join(':'),{length,sum,first})
    }
    if (length===maxLine[quality]) return
    for (let i=0;i<nums.length;i++) {
      scan(length+1,sum+raw[i],ff(gameSum+nums[i]),length?first:i)
    }
  }
  scan(0,0,0)
  cache.set(id,map)
  return map
}

// Read-only access to the existing game-display reconstruction for reshaping.
// Integer hundredths are shared with RV; no independent tier table.
export function artifactRollTiers(rarity,key) {
  return has(tiers,rarity)&&has(tiers[rarity],key)?[...tiers[rarity][key]]:[]
}
const rawRollCandidateCache=new Map()
function rawRollCandidates(rarity,key,value) {
  const scaled=Math.round(value*100)
  // Raw GOOD exporters can preserve exact hundredths. Never widen an
  // inexact value into a nearby raw total; standard display still applies.
  if(!Number.isSafeInteger(scaled)||Math.abs(value-scaled/100)>1e-9)return []
  const id=rarity+':'+key
  if(!rawRollCandidateCache.has(id)) {
    const index=new Map()
    for(const bucket of rows(rarity,key).values())for(const x of bucket.values()) {
      if(!index.has(x.sum))index.set(x.sum,new Map())
      index.get(x.sum).set([x.length,x.sum,x.first].join(':'),x)
    }
    rawRollCandidateCache.set(id,index)
  }
  return [...rawRollCandidateCache.get(id).get(scaled)?.values()??[]]
}
export function artifactSubstatRollCandidates(rarity,key,value,initialValue) {
  const statTiers=has(tiers,rarity)&&has(tiers[rarity],key)?tiers[rarity][key]:null
  if(!statTiers||!Number.isFinite(value)||value<=0)return []
  const row=rows(rarity,key)
  function candidates(v) {
    const label=display(v,key,false)
    const byDisplay=row.get(label)??row.get(corrections[rarity]?.[key]?.[label])
    return [...new Map([...byDisplay?.values()??[],...rawRollCandidates(rarity,key,v)]
      .map(x=>[[x.length,x.sum,x.first].join(':'),x])).values()]
  }
  let allowed=candidates(value)
  if(initialValue!=null) {
    if(!Number.isFinite(initialValue)||initialValue<=0)return []
    const first=new Set(candidates(initialValue).filter(x=>x.length===1).map(x=>x.first))
    allowed=allowed.filter(x=>first.has(x.first))
  }
  return allowed.map(x=>({length:x.length,sum:x.sum,initial:statTiers[x.first]}))
}


const range=(min,max) => ({min,max,exact:Math.abs(min-max)<1e-9})
const bad=(reason) => ({status:'unavailable',reason,total:null,useful:null,substats:[]})

/**
 * GO-compatible RV normalization: 100 = one max 5★ stat-specific roll.
 * usefulKeys is optional and provides a role filter, not a global ranking.
 * Active substats only; the main stat is never counted. Ambiguity is shown
 * as an interval, never guessed. Invalid artifact metadata is not a quote.
 */
export function artifactRollValue(artifact, {usefulKeys}={}) {
  const {rarity,level,substats,totalRolls} = artifact??{}
  if (!has(tiers,rarity) || !Number.isInteger(rarity) || !Number.isInteger(level) || level<0 || level>up[rarity]*4)
    return bad('unsupported-rarity-or-level')
  if (!Array.isArray(substats) || substats.length>4)
    return bad('invalid-substats')
  const entries=[],keys=new Set(),useful=usefulKeys!=null?new Set(usefulKeys):null
  const correctionsApplied=[]
  for (const s of substats) {
    const key=s?.key
    if (key==='' || key==null) continue
    if (!has(tiers[rarity],key) || key===artifact.mainStatKey || keys.has(key) || !Number.isFinite(s.value) || s.value<=0)
      return bad('invalid-substat')
    keys.add(key)
    const row=rows(rarity,key),label=display(s.value,key,false)
    const aliases=corrections[rarity]?.[key]
    const candidates=row.get(label)??row.get(aliases?.[label])
    if (!candidates) return bad('unrecognized-value:'+key)
    if (!row.has(label)) correctionsApplied.push(key)
    let allowed=[...candidates.values()]
    if (s.initialValue!=null) {
      if (!Number.isFinite(s.initialValue) || s.initialValue<=0) return bad('invalid-initial-value:'+key)
      const start=row.get(display(s.initialValue,key,false))
      const first=new Set([...start?.values()??[]].filter(x=>x.length===1).map(x=>x.first))
      allowed=allowed.filter(x=>first.has(x.first))
      if (!allowed.length) return bad('inconsistent-initial-value:'+key)
    }
    const isUseful=useful?.has(key)??null, max=tiers[5][key].at(-1)
    entries.push({key,isUseful,allowed:[...new Map(allowed.map(v=>[v.length+':'+v.sum,{length:v.length,rv:v.sum/max*100}])).values()]})
  }
  if (totalRolls!=null && !Number.isInteger(totalRolls)) return bad('invalid-total-rolls')
  const added=Math.floor(level/4), low=rarity-2+added, high=rarity-1+added
  const mins=entries.map(()=>Infinity), maxs=entries.map(()=>-Infinity)
  let min=Infinity,max=-Infinity,minU=Infinity,maxU=-Infinity
  let loCount=Infinity,hiCount=-Infinity;const selected=[]
  const scan=(idx,count,rv,rvUseful)=>{
    if (idx===entries.length) {
      if(count<low || count>high || (totalRolls!=null && count!==totalRolls) || Math.min(count,4)!==entries.length) return
      min=Math.min(min,rv);max=Math.max(max,rv);minU=Math.min(minU,rvUseful);maxU=Math.max(maxU,rvUseful)
      loCount=Math.min(loCount,count);hiCount=Math.max(hiCount,count)
      for(let i=0;i<selected.length;i++){
        mins[i]=Math.min(mins[i],selected[i]);maxs[i]=Math.max(maxs[i],selected[i])
      }
      return
    }
    const e=entries[idx]
    for(const v of e.allowed){
      if(count+v.length+entries.length-idx-1>high || (entries.length<4 && v.length!==1)) continue
      selected[idx]=v.rv
      scan(idx+1,count+v.length,rv+v.rv,rvUseful+(e.isUseful?v.rv:0))
    }
  }
  scan(0,0,0,0)
  if (!Number.isFinite(min)) return bad('inconsistent-roll-count')
  const total=range(min,max),filtered=useful?range(minU,maxU):null
  const byStat=entries.map(({key,isUseful},i)=>({key,isUseful,rv:range(mins[i],maxs[i])}))
  return {
    status:correctionsApplied.length?'estimated':byStat.every(x=>x.rv.exact)&&total.exact&&(!filtered||filtered.exact)?'exact':'range',
    total,useful:filtered,substats:byStat,rollCount:range(loCount,hiCount),correctionsApplied,
    previewExcluded:artifact.unactivatedSubstats?.some(x=>x?.key)??false,
  }
}
