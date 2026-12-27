import {samePhysicalOwner} from './physical-item-owner.mjs'
// Exact equipped loadouts are read from GOOD item locations, not inferred from set names.
export const EQUIPPED_SLOTS=Object.freeze(['flower','plume','sands','goblet','circlet'])
const issue=(kind,member=null,slot=null,count=null,id=null)=>({kind,member,slot,count,id})
function ownedById(items,prefix){
  const byId=new Map(), reserved=new Set(items.filter(x=>x?.id!=null&&String(x.id)!=='').map(x=>String(x.id)))
  for(const [i,record] of items.entries()){
    if(!record||typeof record!=='object'||Array.isArray(record))continue
    let id=record.id!=null&&String(record.id)!==''?String(record.id):null
    if(id===null){id=prefix+'@'+i;while(reserved.has(id)||byId.has(id))id+='@'}
    if(byId.has(id))return {issue:issue('ambiguous-id',null,prefix,null,id)}
    byId.set(id,{...record,id})
  }
  return {items:[...byId.values()]}
}
export function readEquipped(inventory,members){
  const a=ownedById(inventory.artifacts,'artifact'), w=ownedById(inventory.weapons,'weapon')
  const general=[a.issue,w.issue].filter(Boolean)
  if(general.length)return {available:false,assignments:{},issues:general}
  const assignments=Object.create(null), issues=[]
  for(const c of members){
    const weapons=w.items.filter(x=>samePhysicalOwner(x.location,c))
    if(weapons.length!==1)issues.push(issue('weapon-count',c,null,weapons.length))
    const pieces=Object.create(null)
    for(const slot of EQUIPPED_SLOTS){
      const rows=a.items.filter(x=>samePhysicalOwner(x.location,c)&&x.slotKey===slot)
      if(rows.length!==1){issues.push(issue('artifact-count',c,slot,rows.length));continue}
      pieces[slot]=rows[0]
    }
    if(weapons.length===1&&Object.keys(pieces).length===5){
      assignments[c]={weaponId:weapons[0].id,weapon:weapons[0],artifacts:pieces,artifactIds:EQUIPPED_SLOTS.map(k=>pieces[k].id)}
    }
  }
  return {available:issues.length===0,assignments,issues}
}
export function checkAssignment(assignments,members,{allowPartial=false}={}){
  const weapons=new Map(), artifacts=new Map(), issues=[]
  for(const c of members){
    const g=assignments?.[c]
    if(!g?.weaponId||g.artifactIds?.length!==5){issues.push(issue('incomplete',c));continue}
    for(const [key,id,seen] of [['weapon',g.weaponId,weapons],...g.artifactIds.map(a=>['artifact',a,artifacts])]){
      if(id===null&&key==='artifact'&&allowPartial)continue
      if(id==null||id===''){issues.push(issue('incomplete',c));continue}
      const first=seen.get(String(id))
      if(first)issues.push({...issue('shared-'+key,c,null,null,String(id)),with:first})
      else seen.set(String(id),c)
    }
  }
  return issues
}
export function withEquippedCarry(assigned,owned,carry,members){
  if(!owned.assignments[carry])return {available:false,issues:owned.issues.filter(x=>!x.member||x.member===carry)}
  const assignments={...assigned,[carry]:owned.assignments[carry]}
  const issues=checkAssignment(assignments,members)
  return issues.length?{available:false,issues}:{available:true,assignments}
}
export const gearKey=(assignments,members)=> JSON.stringify(members.map(x=>[assignments[x]?.weaponId,...(assignments[x]?.artifactIds??[])]))
export const changedPieces=(left,right,member)=>{
  const a=left?.[member],b=right?.[member]
  if(!a||!b)return []
  const changes=[]
  if(a.weaponId!==b.weaponId)changes.push({slot:'weapon',before:a.weapon,after:b.weapon})
  for(const slot of EQUIPPED_SLOTS){
    if(a.artifacts?.[slot]?.id!==b.artifacts?.[slot]?.id)changes.push({slot,before:a.artifacts?.[slot],after:b.artifacts?.[slot]})
  }
  return changes
}

