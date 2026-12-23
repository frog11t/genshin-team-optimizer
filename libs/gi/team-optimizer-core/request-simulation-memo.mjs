
/**
 * Internal per-request optimizer memo. This is neither a run-result cache nor
 * a trial budget. HTTP handlers never expose or accept the opaque token.
 */
const scopes = new WeakMap()
const MAX_ARTIFACT_GROUPS = 2048

export function createSimulationMemo(inventory) {
  const token=Object.freeze({})
  scopes.set(token,{inventory,indexes:new Map(),artifactStats:new Map()})
  return token
}
function scope(token,inventory) {
  const result=token&&scopes.get(token)
  return result?.inventory===inventory?result:null
}

export function getPreparedIndex(token,inventory,category,factory) {
  const cache=scope(token,inventory)?.indexes
  if(!cache)return factory()
  if(!cache.has(category))cache.set(category,factory())
  return cache.get(category)
}

export function getPreparedArtifactStats(token,inventory,itemIds,items,calculate,needsMutableTotals=false) {
  const cache=scope(token,inventory)?.artifactStats
  if(!cache)return calculate(items)

  // The summation and output insertion order are observable, so keep the
  // original order rather than sorting, and canonicalize IDs exactly as the
  // simulator validates and looks them up.
  const key=JSON.stringify(itemIds.map(id=>id===null?null:String(id)))
  let result=cache.get(key)
  if(!result) {
    result=calculate(items)
    if(cache.size<MAX_ARTIFACT_GROUPS) {
      Object.freeze(result.totals)
      Object.freeze(result.sets)
      cache.set(key,result)
    } else {
      return result // keep simulating; the ceiling applies to RAM only
    }
  }
  // A per-roll experimental probe must not modify the reusable base stats.
  if(needsMutableTotals)
    return {totals:Object.assign(Object.create(null),result.totals),sets:result.sets}
  return result
}

