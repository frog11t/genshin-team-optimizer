import {ittoAuthoredRosters,ittoAuthoredRotations} from './itto-authored-rotations.mjs'
import {kinichAuthoredRosters,kinichAuthoredRotations} from './kinich-authored-rotations.mjs'
import {chascaAuthoredRosters,chascaAuthoredRotations} from './chasca-authored-rotations.mjs'
import {clorindeDurinRosters,clorindeDurinRotations} from './sourced-clorinde-zibai.mjs'
import {travelerPyroCryoCarries,travelerPyroCryoRosters,travelerPyroCryoRotations,travelerPyroCryoGear} from './traveler-pyro-cryo.mjs'
import {travelerDendroGeoCarries,travelerDendroGeoRosters,travelerDendroGeoRotations,travelerDendroGeoGear} from './traveler-dendro-geo.mjs'
import {travelerElectroAuthoredRosters,travelerElectroAuthoredRotations,travelerElectroMainGear} from './traveler-electro.mjs'
import {travelerHydroAnemoRosters,travelerHydroAnemoRotations,travelerHydroAnemoGear} from './traveler-hydro-anemo.mjs'
import {dilucAuthoredRosters,dilucAuthoredRotations} from './diluc-authored-rotations.mjs'
import {pyroLeadRosters,pyroLeadRotations} from './pyro-lead-profiles.mjs'
import {timeoutRecoveryRosters,timeoutRecoveryRotations,timeoutRecoveryGear} from './timeout-recovery-dps.mjs'
import {bowPersonalCarries,bowPersonalRosters,bowPersonalRotations} from './bow-personal-profiles.mjs'
import {additionalSpecialtyDpsCarries,additionalSpecialtyDpsRosters,additionalSpecialtyDpsRotations,additionalSpecialtyDpsGear} from './additional-specialty-dps.mjs'
import {offFieldLeadCarries,offFieldLeadRosters,offFieldLeadRotations,offFieldLeadGear} from './offfield-lead-profiles.mjs'
const travelerPacks=[
 {carries:travelerPyroCryoCarries,rosters:travelerPyroCryoRosters,rotations:travelerPyroCryoRotations,gear:travelerPyroCryoGear},
 {carries:travelerDendroGeoCarries,rosters:travelerDendroGeoRosters,rotations:travelerDendroGeoRotations,gear:travelerDendroGeoGear},
 {carries:['TravelerElectro'],rosters:travelerElectroAuthoredRosters,rotations:travelerElectroAuthoredRotations,gear:travelerElectroMainGear},
 {carries:['TravelerHydro','TravelerAnemo'],rosters:travelerHydroAnemoRosters,rotations:travelerHydroAnemoRotations,gear:travelerHydroAnemoGear},
]
export const expandedPersonalCarries=Object.freeze([...bowPersonalCarries,...additionalSpecialtyDpsCarries,...offFieldLeadCarries,...travelerPacks.flatMap(p=>p.carries)])
export function expandedPersonalRosters(carry,characters){
 return [...bowPersonalRosters(carry),...additionalSpecialtyDpsRosters(carry,characters),...offFieldLeadRosters(carry,characters),...pyroLeadRosters(carry,characters),...timeoutRecoveryRosters(carry,characters),...dilucAuthoredRosters(carry,characters),...kinichAuthoredRosters(carry,characters),...ittoAuthoredRosters(carry,characters),...chascaAuthoredRosters(carry,characters),...clorindeDurinRosters(carry,characters),...travelerPacks.flatMap(p=>p.rosters(carry,characters))]
}
export function expandedPersonalRotations(inventory,members){
 return [...bowPersonalRotations(inventory,members),...additionalSpecialtyDpsRotations(inventory,members),...offFieldLeadRotations(inventory,members),...pyroLeadRotations(inventory,members),...timeoutRecoveryRotations(inventory,members),...dilucAuthoredRotations(inventory,members),...kinichAuthoredRotations(inventory,members),...ittoAuthoredRotations(inventory,members),...chascaAuthoredRotations(inventory,members),...clorindeDurinRotations(inventory,members),...travelerPacks.flatMap(p=>p.rotations(inventory,members))]
}
export function expandedPersonalGear(members){
 return travelerPacks.find(p=>p.carries.includes(members?.[0]))?.gear?.(members[0])??additionalSpecialtyDpsGear(members?.[0],members)??offFieldLeadGear(members)??timeoutRecoveryGear(members?.[0])??null
}
