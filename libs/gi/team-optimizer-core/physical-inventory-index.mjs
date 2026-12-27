// One physical ID rule for gear shortlists and the simulator. Unknown/omitted IDs
// use the original GOOD array index. IDs are identifiers, not item fingerprints.
const kinds = new Set(['artifact','weapon'])
export function indexOwnedPhysicalItems(items,kind){
 if(!kinds.has(kind)||!Array.isArray(items))throw Error('Нет списка предметов инвентаря.')
 const result=new Map(),explicit=new Set()
 const signatures=items.map(row=>{
  if(!row||typeof row!=='object'||Array.isArray(row))return null
  const id=row.id
  if(id==null||id==='')return null
  if(typeof id==='string'?(id.length>=200||/[\u0000-\u001F]/.test(id)):!(typeof id==='number'&&Number.isSafeInteger(id))) {
   const error=Error('Некорректный ID предмета в экспорте: '+kind+'.')
   error.code='INVENTORY_ITEM_ID_INVALID';throw error
  }
  const text=String(id)
  if(explicit.has(text)){
   const error=Error('Неоднозначный ID в инвентаре: '+text+'. Переэкспортируй GOOD без повторных записей.')
   error.code='INVENTORY_ITEM_ID_DUPLICATE';error.itemKind=kind;error.itemId=text;throw error
  }
  explicit.add(text)
  return text
 })
 items.forEach((row,i)=>{
  if(!row||typeof row!=='object'||Array.isArray(row))return
  let id=signatures[i]
  if(id===null){id=kind+'@'+i;while(explicit.has(id)||result.has(id))id+='@'}
  result.set(id,row)
 })
 return result
}
