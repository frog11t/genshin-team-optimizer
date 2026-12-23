import {rotationBehaviorKey} from './rotation-behavior.mjs'
import {zibaiComposedRosters,zibaiComposedRotations} from './zibai-aino-composer.mjs'
import {flinsComposedRosters,flinsComposedRotations} from './flins-lunar-composer.mjs'

// Register a pair here only. Both product entry points use the same family.
const registry={
 Zibai:{rosters:zibaiComposedRosters,rotations:zibaiComposedRotations},
 Flins:{rosters:flinsComposedRosters,rotations:flinsComposedRotations},
}
const family=key=>typeof key==='string'&&Object.hasOwn(registry,key)?registry[key]:null

export function compositionRosters(carry,ownedRows){
 return family(carry)?.rosters(carry,ownedRows)??[]
}

export function appendCompositionProfiles(priors,inventory,members){
 const compiled=family(members?.[0])?.rotations(inventory,members)??[]
 if(!compiled.length)return priors
 const seen=new Set(priors.map(rotationBehaviorKey))
 return [...priors,...compiled.filter(profile=>{
  const key=rotationBehaviorKey(profile)
  if(seen.has(key))return false
  seen.add(key)
  return true
 })]
}

