// Local project-folder result history. Only SHA-scoped compact result rows,
// never a GOOD inventory, are sent to the loopback server.
const scopePattern=/^[a-f0-9]{64}$/
export const MAX_PROJECT_HISTORY_ROWS=5
export const MAX_PROJECT_HISTORY_BYTES=8*1024*1024
function validEnvelope(value,scope){
 return value&&value.scope===scope&&Array.isArray(value.rows)&&value.rows.length<=MAX_PROJECT_HISTORY_ROWS&&
  value.rows.every(row=>Array.isArray(row)&&row.length===4&&typeof row[0]==='string'&&row[1]&&
   typeof row[1]==='object'&&!Array.isArray(row[1])&&!Object.hasOwn(row[1],'inventory'))
}
export function createProjectHistoryClient({request=(...args)=>fetch(...args),revision=()=>null,enabled=()=>false,ready=()=>Promise.resolve(),onError=()=>{},onSuccess=()=>{}}={}){
 const pending=new Map()
 function available(){return enabled()&&scopePattern.test(revision()??'')}
 function enqueue(scope,task){
  const previous=pending.get(scope)||Promise.resolve()
  const next=previous.catch(()=>{}).then(task)
  pending.set(scope,next)
  next.finally(()=>{if(pending.get(scope)===next)pending.delete(scope)}).catch(()=>{})
  return next
 }
 async function call(scope,rev,method,body,mode){
  try{
   const result=await request('/api/team-optimizer/history/'+scope,{
    method,cache:'no-store',signal:AbortSignal.timeout(15000),headers:{'X-Optimizer-History-Revision':rev,...(method==='PUT'?{'Content-Type':'application/json',...(mode==='migrate'?{'X-Optimizer-History-Mode':'migrate'}:{})}:{})},
    ...(body===undefined?{}:{body})
   })
   if(result.headers.get('X-Optimizer-History-Revision')!==rev&&(result.ok||result.status===409)){
    try{onError(scope,method,'revision')}catch{};return null
   }
   if(!result.ok||result.headers.get('X-Optimizer-History-Revision')!==rev||
      !result.headers.get('content-type')?.toLowerCase().includes('json'))throw Error('Project history unavailable')
   const value=await result.json()
   if(!validEnvelope(value,scope))throw Error('Invalid project history response')
   try{onSuccess(scope,method)}catch{}
   return value.rows
  }catch{
   try{onError(scope,method)}catch{}
   return null
  }
 }
 function read(scope){
  const rev=revision()
  if(!available()||!scopePattern.test(scope??''))return Promise.resolve(null)
  return enqueue(scope,()=>call(scope,rev,'GET'))
 }
 function write(scope,rows,mode){
  const rev=revision()
  if(!available()||!scopePattern.test(scope??'')||!Array.isArray(rows)||!rows.length)return Promise.resolve(false)
  let body
  try{
   const envelope={scope,rows:rows.slice(0,MAX_PROJECT_HISTORY_ROWS)}
   if(!validEnvelope(envelope,scope))throw Error('Unsafe history row')
   body=JSON.stringify(envelope)
   if(new TextEncoder().encode(body).length>MAX_PROJECT_HISTORY_BYTES)throw Error('Project history limit exceeded')
  }catch{
   try{onError(scope,'PUT')}catch{}
   return Promise.resolve(false)
  }
  return enqueue(scope,()=>call(scope,rev,'PUT',body,mode)).then(rows=>Array.isArray(rows))
 }
 function flush(scope){return pending.get(scope)?.catch(()=>null)??Promise.resolve(null)}
 const migrate=(scope,rows)=>write(scope,rows,'migrate')
 return Object.freeze({available,ready,read,write,migrate,flush})
}
