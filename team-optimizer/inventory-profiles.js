// Standalone account snapshots. The database is local to this browser origin.
// Keep small metadata separate: listing profiles never reads every inventory.
const DB_NAME='go-team-inventories-v1'
export const MAX_INVENTORIES=12

export function inventoryName(filename){
 return (String(filename??'').replace(/\.(?:json|good)$/i,'').trim().slice(0,80)||'Инвентарь')
}
export function uniqueInventoryName(name,profiles,except){
 const base=inventoryName(name),taken=new Set(profiles.filter(p=>p.id!==except).map(p=>p.name))
 if(!taken.has(base))return base
 for(let i=2;i<=MAX_INVENTORIES+1;i++){
  const suffix=' ('+i+')',candidate=base.slice(0,80-suffix.length)+suffix
  if(!taken.has(candidate))return candidate
 }
 throw Error('Слишком много одинаковых имён.')
}
function openDatabase(factory,timeout){
 return new Promise((resolve,reject)=>{
  let settled=false, req
  const finish=(err,db)=>{
   if(settled){db?.close();return}
   settled=true;clearTimeout(timer)
   err?reject(err):resolve(db)
  }
  const timer=setTimeout(()=>finish(Error('Хранилище не отвечает.')),timeout)
  try{
   req=factory.open(DB_NAME,1)
   req.onupgradeneeded=()=>{
    const db=req.result
    for(const [store,keyPath] of [['profiles','id'],['payloads','id'],['state','key']])
     if(!db.objectStoreNames.contains(store))db.createObjectStore(store,{keyPath})
   }
   req.onsuccess=()=>finish(null,req.result)
   req.onerror=()=>finish(req.error||Error('Хранилище недоступно.'))
   req.onblocked=()=>finish(Error('Хранилище занято другой вкладкой.'))
  }catch(err){finish(err)}
 })
}
function txResult(tx,work){
 return new Promise((resolve,reject)=>{
  let result
  tx.oncomplete=()=>{try{resolve(result?.())}catch(err){reject(err)}}
  tx.onabort=()=>reject(tx.error||Error('Не удалось сохранить инвентарь.'))
  tx.onerror=()=>reject(tx.error||Error('Не удалось прочитать хранилище.'))
  try{result=work(tx)}catch(err){try{tx.abort()}catch{}reject(err)}
 })
}
const order=rows=>rows.sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id))
export async function createInventoryStore(options={}){
 let db
 try{
  const factory=Object.hasOwn(options,'factory')?options.factory:globalThis.indexedDB
  if(factory)db=await openDatabase(factory,options.timeout??2500)
 }catch{}
 if(!db){
  const profiles=new Map(),payloads=new Map()
  let active=null
  return {persistent:false,
   async list(){return {profiles:order([...profiles.values()].map(p=>({...p}))),active}},
   async read(id){return payloads.has(id)?structuredClone(payloads.get(id)):null},
   async add(profile,good){if(profiles.size>=MAX_INVENTORIES)throw Error('Лимит инвентарей: '+MAX_INVENTORIES);profiles.set(profile.id,{...profile});payloads.set(profile.id,structuredClone(good));active=profile.id},
   async select(id){if(!payloads.has(id))throw Error('Инвентарь не найден.');active=id},
   async rename(id,name){if(!profiles.has(id))throw Error('Инвентарь не найден.');profiles.set(id,{...profiles.get(id),name})},
   async remove(id,next){if(next&&!payloads.has(next))throw Error('Инвентарь не найден.');profiles.delete(id);payloads.delete(id);active=next??null}
  }
 }
 db.onversionchange=()=>db.close()
 return {persistent:true,
  list(){return txResult(db.transaction(['profiles','state'],'readonly'),tx=>{
   const rows=tx.objectStore('profiles').getAll(), state=tx.objectStore('state').get('active')
   return ()=>({profiles:order(rows.result||[]),active:state.result?.id??null})
  })},
  read(id){return txResult(db.transaction('payloads','readonly'),tx=>{
   const req=tx.objectStore('payloads').get(id)
   return ()=>req.result?.inventory??null
  })},
  add(profile,good){return txResult(db.transaction(['profiles','payloads','state'],'readwrite'),tx=>{
   const store=tx.objectStore('profiles'),count=store.count()
   count.onsuccess=()=>{
    if(count.result>=MAX_INVENTORIES){tx.abort();return}
    store.add(profile);tx.objectStore('payloads').add({id:profile.id,inventory:good})
    tx.objectStore('state').put({key:'active',id:profile.id})
   }
  })},
  select(id){return txResult(db.transaction(['profiles','state'],'readwrite'),tx=>{
   const req=tx.objectStore('profiles').get(id)
   req.onsuccess=()=>{if(req.result)tx.objectStore('state').put({key:'active',id});else tx.abort()}
  })},
  rename(id,name){return txResult(db.transaction('profiles','readwrite'),tx=>{
   const store=tx.objectStore('profiles'),req=store.get(id)
   req.onsuccess=()=>{if(req.result)store.put({...req.result,name});else tx.abort()}
  })},
  remove(id,next){return txResult(db.transaction(['profiles','payloads','state'],'readwrite'),tx=>{
   const remove=()=>{
    tx.objectStore('profiles').delete(id);tx.objectStore('payloads').delete(id)
    tx.objectStore('state').put({key:'active',id:next??null})
   }
   if(next){const req=tx.objectStore('profiles').get(next);req.onsuccess=()=>{if(req.result)remove();else tx.abort()}}
   else remove()
  })}
 }
}