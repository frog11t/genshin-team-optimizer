// All GOOD Traveler keys describe the same physical wearer, not seven copies.
// Keep the original item's location/ID unchanged; only compare ownership.
const travelerOwner=/^Traveler(?:(?:Anemo|Cryo|Dendro|Electro|Geo|Hydro|Pyro))?[FM]?$/
export const isTravelerOwner=key=>typeof key==='string'&&travelerOwner.test(key)
export const samePhysicalOwner=(a,b)=>typeof a==='string'&&a.length>0&&
 typeof b==='string'&&b.length>0&&(a===b||isTravelerOwner(a)&&isTravelerOwner(b))
export const hasPhysicalOwner=(owners,location)=>Array.isArray(owners)&&owners.some(k=>samePhysicalOwner(k,location))
