// Shared bounded matcher for static, sourced composition plugins.
// Slot arrays are ordered allowlists, never a fallback to all owned actors.
export function defineCompositionFamily(carry,slots){
 if(typeof carry!=='string'||!Array.isArray(slots)||slots.length!==3)throw Error('Invalid composition family')
 const order=[]
 const key=members=>[...members].sort().join('|')
 const seen=new Set()
 const add=(member,i)=>{
  if(i===slots.length){
   const id=key(member)
   if(!seen.has(id)){seen.add(id);order.push(Object.freeze(member))}
   if(order.length>32)throw Error('Composition family exceeds its bounded roster count')
   return
  }
  if(!Array.isArray(slots[i])||slots[i].length>8)throw Error('Invalid composition slots')
  for(const actor of slots[i])
   if(typeof actor==='string'&&/^[A-Za-z][A-Za-z0-9]+$/.test(actor)&&!member.includes(actor))add([...member,actor],i+1)
 }
 add([carry],0)
 const byRoster=new Map(order.map(members=>[key(members),members]))
 const rowKey=row=>typeof row==='string'?row.trim():typeof row?.key==='string'?row.key.trim():''
 const owned=rows=>Array.isArray(rows)?new Set(rows.map(rowKey)):null
 const includes=(members,keys)=>!keys||members.every(actor=>keys.has(actor))
 return Object.freeze({
  discover(selection,rows){
   const keys=owned(rows)
   return selection===carry&&keys?order.filter(members=>includes(members,keys)).map(members=>[...members]):[]
  },
  match(members,rows){
   if(!Array.isArray(members)||members.length!==4||members[0]!==carry||new Set(members).size!==4||
      members.some(actor=>typeof actor!=='string'))return null;
   const known=byRoster.get(key(members))
   return known&&includes(known,owned(rows))?[...known]:null
  },
 })
}

