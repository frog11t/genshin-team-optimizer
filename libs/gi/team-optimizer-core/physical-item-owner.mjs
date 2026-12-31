// All GOOD Traveler keys describe the same physical wearer, not seven copies.
// Keep the original item's location/ID unchanged; only compare ownership.
const travelerOwner=/^Traveler(?:(?:Anemo|Cryo|Dendro|Electro|Geo|Hydro|Pyro))?[FM]?$/
export const isTravelerOwner=key=>typeof key==='string'&&travelerOwner.test(key)
export const samePhysicalOwner=(a,b)=>typeof a==='string'&&a.length>0&&
 typeof b==='string'&&b.length>0&&(a===b||isTravelerOwner(a)&&isTravelerOwner(b))
export const hasPhysicalOwner=(owners,location)=>Array.isArray(owners)&&owners.some(k=>samePhysicalOwner(k,location))

// Match the gear search policy for both the base shortlist and measured
// challengers: a locked unassigned item is not owned by the new wearer.
export function mayAssignPhysicalItem(item,wearer,policy={}) {
 if (!item) return false
 if (samePhysicalOwner(item.location,wearer)) return true
 if (policy.respectLocks && item.lock) return false
 return !item.location || (policy.allowBorrow!==false && !hasPhysicalOwner(policy.protectedCharacters,item.location))
}
