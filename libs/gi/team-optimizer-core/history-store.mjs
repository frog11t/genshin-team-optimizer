// Project-local result history. The browser supplies the exact inventory/profile
// SHA-256 scope; only bounded measured-result snapshots are stored, never raw GOOD.
// No path from a browser request is accepted as a filesystem path.
import { mkdir, lstat, readdir, open, rename, unlink } from 'node:fs/promises'
import { constants } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import {mainDpsStatus} from './main-dps-role.mjs'

export const HISTORY_MAX_BYTES=8*1024*1024
const MAX_SCOPES=128, MAX_TOTAL_BYTES=128*1024*1024
const scopeRE=/^[a-f0-9]{64}$/
const buildRE=/^[a-zA-Z0-9_.-]{1,128}\|code:[a-f0-9]{64}(?:\|native-round-proof-v1)?$/
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const ownKey=k=>typeof k==='string'&&/^[a-zA-Z][a-zA-Z0-9_]{0,119}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k)
const fail=(status,message)=>Object.assign(new Error(message),{status})
const reject=()=>{throw fail(400,'Некорректный снимок истории оптимизации.')}
const forbidden=new Set(['inventory','constructor','prototype','__proto__'])
const settingsFields=new Set(['carry','locked','excluded','rounds','objective','rvPrior','artifactLevelFilter',
 'targetLevel','targetResistancePct','mode','freezable','customRotation','maxTeams','limit','respectLocks'])
const strictSuffix='|native-round-proof-v1'
const MAX_CONDITIONAL_ROWS=10

// Bound nesting before JSON canonicalization; never persist an input inventory.
function safeTree(value,depth=0,seen={n:0}){
 if(depth>40||++seen.n>1_200_000)return false
 if(value===null||typeof value==='string'||typeof value==='boolean')return true
 if(typeof value==='number')return Number.isFinite(value)
 if(Array.isArray(value))return value.every(x=>safeTree(x,depth+1,seen))
 if(!plain(value))return false
 return Object.keys(value).every(k=>!forbidden.has(k)&&safeTree(value[k],depth+1,seen))
}
function canonical(value){
 if(Array.isArray(value))return value.map(canonical)
 if(plain(value))return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]))
 return value
}
function rowKey(row){
 const [build,settings]=row, opts={...settings}
 if(Array.isArray(opts.excluded))opts.excluded=[...new Set(opts.excluded)].sort()
 return JSON.stringify([build,canonical(opts)])
}
function validSettings(s){
 if(!plain(s)||Object.keys(s).some(k=>!settingsFields.has(k))||!ownKey(s.carry)||
    !['average','peak'].includes(s.objective)||!['gear','search'].includes(s.mode)||
    !Number.isInteger(s.rounds)||s.rounds<2||s.rounds>6)return false
 if(!Array.isArray(s.locked)||s.locked.length>3||!s.locked.every(ownKey)||
    !Array.isArray(s.excluded)||s.excluded.length>400||!s.excluded.every(ownKey))return false
 if(new Set(s.locked).size!==s.locked.length||new Set(s.excluded).size!==s.excluded.length||
    s.locked.includes(s.carry)||s.excluded.includes(s.carry)||s.locked.some(k=>s.excluded.includes(k))||
    s.mode==='gear'&&s.locked.length!==3)return false
 if(s.targetLevel!==undefined&&(!Number.isInteger(s.targetLevel)||s.targetLevel<1||s.targetLevel>120))return false
 if(s.targetResistancePct!==undefined&&(!Number.isFinite(s.targetResistancePct)||Math.abs(s.targetResistancePct)>100))return false
 if(['rvPrior','artifactLevelFilter','freezable','respectLocks'].some(k=>s[k]!==undefined&&typeof s[k]!=='boolean'))return false
 return true
}
const sameKeys=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&b.every(k=>a.includes(k))
function conditionsMatch(value,settings){
 return value?.rounds===settings.rounds&&value.targetLevel===(settings.targetLevel??100)&&
  value.targetResistance===(settings.targetResistancePct??10)/100
}
function cleanRotationFlags(r){
 return r?.conditional!==true&&r?.intendedSourceValid!==false&&r?.unmetConstellations===undefined
}
function cleanMeasuredFlags(s){
 return cleanRotationFlags(s)&&cleanRotationFlags(s?.rotation)&&s?.diagnostic===undefined
}
function validMeasured(s,strict){
 if(!plain(s)||!cleanMeasuredFlags(s)||s.supported!==true||!Number.isFinite(s.dps)||s.dps<=0||
    !Number.isInteger(s.iterations)||s.iterations<96||!Number.isInteger(s.rounds)||s.rounds<2||s.rounds>6)return false
 if(!strict)return true
 const p=s.roundProof
 return s.iterations===96&&Number.isSafeInteger(s.seed)&&s.seed>0&&
  p?.schema==='optimizer-round-proof/v1'&&p.complete===true&&p.trials===96&&p.qualifiedTrials===96&&
  p.seed===String(s.seed)&&typeof p.configSha256==='string'&&scopeRE.test(p.configSha256)&&
  ['invalid_marker_trials','missing_evidence_trials','incomplete_marker_trials','no_successful_combat_trials'].every(k=>p.failures?.[k]===0)&&
  Array.isArray(p.rounds)&&p.rounds.length===s.rounds&&p.rounds.every((r,i)=>r?.index===i&&r.markerTrials===96&&r.combatTrials===96)
}
// Archived score-only rows may have omitted gear entirely. If a row contains
// gear, it must identify one physical item per slot, with no sharing across
// members. Do not require a raw inventory on the project history endpoint.
function validPhysicalAssignments(assignments,members){
 if(assignments===undefined)return true
 if(!plain(assignments))return false
 if(Object.keys(assignments).length===0)return true
 if(!sameKeys(Object.keys(assignments),members))return false
 const weapons=new Set(),artifacts=new Set(),slots=['flower','plume','sands','goblet','circlet']
 for(const member of members){
  const g=assignments[member]
  if(!plain(g)||!idValue(g.weaponId)||!Array.isArray(g.artifactIds)||g.artifactIds.length!==5)return false
  const weaponId=String(g.weaponId)
  if(weapons.has(weaponId))return false
  weapons.add(weaponId)
  if(plain(g.weapon)&&g.weapon.id!=null&&String(g.weapon.id)!==weaponId)return false
  if(g.artifacts!==undefined&&!plain(g.artifacts)&&!Array.isArray(g.artifacts))return false
  for(const [i,id] of g.artifactIds.entries()){
   const slot=slots[i]
   const part=Array.isArray(g.artifacts)?g.artifacts.find(a=>a?.slotKey===slot):g.artifacts?.[slot]
   if(id===null){if(part!=null)return false;continue}
   if(!idValue(id)||artifacts.has(String(id)))return false
   artifacts.add(String(id))
   if(typeof part==='string'&&part!==String(id)||plain(part)&&
     (part.id!=null&&String(part.id)!==String(id)||part.slotKey!=null&&part.slotKey!==slot))return false
  }
 }
 return true
}
function validResult(row,strict,settings,expectedRole){
 if(!plain(row)||row.conditional===true||row.intendedSourceValid===false||row.unmetConstellations!==undefined||row.diagnostic!==undefined||!cleanRotationFlags(row.rotation)||!cleanRotationFlags(row.simplerRotation?.rotation)||!Array.isArray(row.members)||row.members.length!==4)return false
 const keys=row.members.map(x=>typeof x==='string'?x:x?.key)
 if(!keys.every(ownKey)||new Set(keys).size!==4||keys[0]!==settings.carry||
    settings.locked.some(k=>!keys.includes(k))||settings.excluded.some(k=>keys.includes(k))||
    !validPhysicalAssignments(row.assignments,keys)||!validMeasured(row.simulation,strict)||!conditionsMatch(row.simulation,settings))return false
 if(expectedRole){
  if(row.simulation.method!=='gcsim'||mainDpsStatus(settings.carry,keys,row.simulation)!==expectedRole)return false
  if(expectedRole==='other'){
   const d=row.simulation.memberDps, highest=Math.max(...keys.map(k=>d[k]))
   if(row.rankedCarryRole!=='other'||!keys.includes(row.highestDpsCharacter)||d[row.highestDpsCharacter]!==highest||
      row.highestCharacterDps!==highest||row.selectedCharacterDps!==d[settings.carry])return false
  }
 }
 if(row.metricLeaders!==undefined){
  if(!plain(row.metricLeaders)||Object.keys(row.metricLeaders).some(k=>!['average','peak'].includes(k)))return false
  if(Object.values(row.metricLeaders).some(v=>!plain(v)||v.metricLeaders!==undefined||!validResult(v,strict,settings,expectedRole)||
     v.members.some(x=>!keys.includes(typeof x==='string'?x:x?.key))))return false
 }
 if(row.simplerRotation?.simulation?.supported===true&&Number.isFinite(row.simplerRotation.simulation.dps)&&row.simplerRotation.simulation.dps>0){
  const s=row.simplerRotation.simulation
  if(expectedRole&&mainDpsStatus(settings.carry,keys,s)!==expectedRole||!validMeasured(s,strict)||s.seed!==row.simulation.seed||s.rounds!==row.simulation.rounds||
     s.targetLevel!==row.simulation.targetLevel||s.targetResistance!==row.simulation.targetResistance)return false
 }
 return true
}
// A blocked authored rotation is a diagnosis of the actual inventory, never
// an eligible team or a measured comparison row. Only the nested proof can
// contain metrics; do not accept any outer score, leader or replay variant.
const idValue=v=>typeof v==='string'&&v.length>0&&v.length<=200&&!/[\u0000-\u001F]/.test(v)||Number.isSafeInteger(v)
const equalCanonical=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b))
const noOuterMetrics=s=>['dps','damage','cumulativePeak','memberDps','peak','duration','roundProof'].every(k=>!Object.hasOwn(s,k))
function validConditional(row,strict,settings){
 if(!strict||!plain(row)||row.conditional!==true||row.intendedSourceValid!==false||
    ['metricLeaders','simplerRotation','rankedCarryRole','highestDpsCharacter','selectedCharacterDps','highestCharacterDps'].some(k=>Object.hasOwn(row,k))||
    !Array.isArray(row.members)||row.members.length!==4)return false
 const members=row.members.map(x=>typeof x==='string'?x:x?.key)
 if(!members.every(ownKey)||new Set(members).size!==4||members[0]!==settings.carry||
    settings.locked.some(k=>!members.includes(k))||settings.excluded.some(k=>members.includes(k)))return false
 const unmet=row.unmetConstellations
 if(!Array.isArray(unmet)||unmet.length<1||unmet.length>3||
    new Set(unmet.map(x=>x?.character)).size!==unmet.length||
    unmet.some(x=>!plain(x)||Object.keys(x).length!==3||!members.slice(1).includes(x.character)||
      !Number.isInteger(x.current)||x.current<0||!Number.isInteger(x.required)||x.required>6||x.required<=x.current))return false
 const required=row.requiredConstellations
 if(!plain(required)||Object.keys(required).length<1||Object.keys(required).length>4||
    Object.entries(required).some(([c,min])=>!members.includes(c)||!Number.isInteger(min)||min<1||min>6)||
    unmet.some(x=>required[x.character]!==x.required))return false
 const rot=row.rotation
 if(!plain(rot)||rot.kind!=='curated'||typeof rot.id!=='string'||!rot.id.startsWith('source-')||
    rot.conditional!==true||rot.intendedSourceValid!==false||
    !equalCanonical(rot.unmetConstellations,unmet)||!equalCanonical(rot.requiredConstellations,required)||
    !sameKeys(rot.members,members)||rot.members[0]!==members[0])return false
 const assignments=row.assignments, weaponIds=[], artifactIds=[]
 if(!plain(assignments)||Object.keys(assignments).length&& !sameKeys(Object.keys(assignments),members)||
    row.simulation?.diagnostic?.supported===true&&!sameKeys(Object.keys(assignments),members))return false
 for(const member of Object.keys(assignments)){
  const gear=assignments[member]
  if(!plain(gear)||!idValue(gear.weaponId)||!Array.isArray(gear.artifactIds)||gear.artifactIds.length!==5||
     gear.artifactIds.some(id=>id!==null&&!idValue(id)))return false
  weaponIds.push(String(gear.weaponId))
  artifactIds.push(...gear.artifactIds.filter(id=>id!==null).map(String))
 }
 if(new Set(weaponIds).size!==weaponIds.length||new Set(artifactIds).size!==artifactIds.length)return false
 const s=row.simulation
 if(!plain(s)||s.supported!==false||s.conditional!==true||s.intendedSourceValid!==false||
    s.reasonCode!=='conditional-source-unmet'||!noOuterMetrics(s)||!Array.isArray(s.unmetConstellations)||
    !equalCanonical(s.unmetConstellations,unmet)||!equalCanonical(s.requiredConstellations,required))return false
 const d=s.diagnostic
 if(!plain(d)||!cleanMeasuredFlags(d)||typeof d.supported!=='boolean')return false
 if(d.supported)return d.method==='gcsim'&&validMeasured(d,true)&&conditionsMatch(d,settings)
 // A failed diagnosis may accompany a measured row only. The result must
 // remain a failure even if a simulator supplied partial execution evidence.
 return ['dps','damage','cumulativePeak','memberDps','peak','duration'].every(k=>!Object.hasOwn(d,k))&&
  typeof d.reason==='string'&&d.reason.length>0
}
function validateSnapshot(scope,data){
 if(typeof scope!=='string'||!scopeRE.test(scope)||!plain(data)||Object.keys(data).some(k=>!['scope','rows'].includes(k))||
    data.scope!==scope||!Array.isArray(data.rows)||data.rows.length>5||!safeTree(data))reject()
 const seen=new Set()
 for(const row of data.rows){
  if(!Array.isArray(row)||row.length!==4)reject()
  const [build,settings,out,pins]=row
  if(typeof build!=='string'||!buildRE.test(build)||!validSettings(settings)||!plain(out)||
     !plain(out.meta)||typeof out.meta.nativeRoundProof!=='boolean'||
     !Array.isArray(out.results)||out.results.length>5||
     out.otherCarryResults!==undefined&&(!Array.isArray(out.otherCarryResults)||out.otherCarryResults.length>10)||
     out.conditionalResults!==undefined&&(!Array.isArray(out.conditionalResults)||out.conditionalResults.length>MAX_CONDITIONAL_ROWS)||
     out.results.length+(out.additionalResults?.length??0)+(out.otherCarryResults?.length??0)+(out.conditionalResults??[]).filter(r=>r?.simulation?.diagnostic?.supported===true).length<1||
     out.additionalResults!==undefined&&(!Array.isArray(out.additionalResults)||out.additionalResults.length>5)||
     !(pins===null||Array.isArray(pins)&&pins.length===3&&pins.every(x=>x===''||ownKey(x))))reject()
  const strict=out.meta.nativeRoundProof
  const roleTabs=out.meta.roleTabsVersion===1||Array.isArray(out.otherCarryResults)||build.split('|')[0].endsWith('-role-tabs1')
  if(roleTabs&&(!Array.isArray(out.otherCarryResults)||out.otherCarryResults.length&&!strict))reject()
  const context=out.meta.searchContext
  if(strict!==build.endsWith(strictSuffix)||out.meta.objective!==settings.objective||!conditionsMatch(out.meta,settings)||
    out.meta.freezable!==(settings.freezable??true)||context?.mode!==settings.mode||
    !sameKeys(context.locked,settings.locked)||!sameKeys(context.excluded,settings.excluded)||
    out.meta.artifactLevelFilter!==undefined&&out.meta.artifactLevelFilter!==(settings.artifactLevelFilter??true)||
    [...out.results,...(out.additionalResults??[])].some(x=>!validResult(x,strict,settings,roleTabs&&strict?'main':undefined))||
    (out.otherCarryResults??[]).some(x=>!validResult(x,true,settings,'other'))||
    (out.conditionalResults??[]).some(x=>!validConditional(x,strict,settings)))reject()
  const key=rowKey(row)
  if(seen.has(key))reject()
  seen.add(key)
 }
 return data
}
const encoded=snapshot=>JSON.stringify(snapshot)
const byteSize=snapshot=>Buffer.byteLength(encoded(snapshot),'utf8')

export function createProjectHistoryStore(projectRoot){
 const dir=resolve(projectRoot,'optimizer-history')
 let writeChain=Promise.resolve()
 function filename(scope){
  if(typeof scope!=='string'||!scopeRE.test(scope))reject()
  return resolve(dir,scope+'.json')
 }
 async function ensureDirectory(create){
  if(create)await mkdir(dir,{recursive:true,mode:0o700})
  try{
   const info=await lstat(dir)
   if(!info.isDirectory()||info.isSymbolicLink())throw fail(409,'Папка истории должна находиться в проекте.')
   return true
  }catch(e){if(e?.code==='ENOENT'&&!create)return false;throw e}
 }
 async function read(scope){
  const target=filename(scope)
  if(!await ensureDirectory(false))return {scope,rows:[]}
  let file
  try{
   const info=await lstat(target)
   if(!info.isFile()||info.isSymbolicLink()||info.size>HISTORY_MAX_BYTES)throw fail(409,'Файл истории недоступен или повреждён.')
   file=await open(target,constants.O_RDONLY|(constants.O_NOFOLLOW??0))
   const opened=await file.stat()
   if(!opened.isFile()||opened.size>HISTORY_MAX_BYTES||opened.ino!==info.ino||opened.dev!==info.dev)throw fail(409,'Файл истории изменился.')
   const raw=await file.readFile('utf8')
   if(Buffer.byteLength(raw,'utf8')>HISTORY_MAX_BYTES)throw fail(409,'Файл истории превышает допустимый размер.')
   try{return validateSnapshot(scope,JSON.parse(raw))}
   catch{throw fail(409,'Файл истории повреждён; прежние данные не перезаписаны.')}
  }catch(e){if(e?.code==='ENOENT')return {scope,rows:[]};throw e}
  finally{await file?.close()}
 }
 async function put(scope,data,{mode}={}){
  if(mode!==undefined&&mode!=='migrate')throw fail(400,'Неизвестный режим сохранения истории.')
  const migration=mode==='migrate'
  validateSnapshot(scope,data)
  if(byteSize(data)>HISTORY_MAX_BYTES)throw fail(413,'Снимок истории слишком велик.')
  // Cross-scope serialization also protects total-size accounting; reads observe a
  // whole previous or new file, never a partial overwrite. No deletion/eviction
  // of other scopes takes place when the project-wide capacity is reached.
  const pending=writeChain.then(async()=>{
   const before=await read(scope)
   if(!data.rows.length)return before
   await ensureDirectory(true)
   const rows=[],seen=new Set()
   // Session migration is insert-only even if another tab writes a new result
   // after its GET: disk rows always win exact keys and retain their ordering.
   for(const row of migration?[...before.rows,...data.rows]:[...data.rows,...before.rows]){
    const k=rowKey(row)
    if(seen.has(k)||rows.length>=5)continue
    seen.add(k)
    const proposed={scope,rows:[...rows,row]}
    if(byteSize(proposed)<=HISTORY_MAX_BYTES)rows.push(row)
   }
   const next={scope,rows},raw=encoded(next)
   if(!rows.length||!migration&&rows.length<data.rows.length)throw fail(413,'Снимок истории слишком велик.')
   if(migration&&rows.length===before.rows.length)return before
   const target=filename(scope)
   const files=(await readdir(dir,{withFileTypes:true})).filter(x=>x.isFile()&&/^[a-f0-9]{64}\.json$/.test(x.name))
   const currentName=scope+'.json',existing=files.some(x=>x.name===currentName)
   if(!existing&&files.length>=MAX_SCOPES)throw fail(507,'Достигнут лимит файлов истории. Старые файлы сохранены.')
   let total=Buffer.byteLength(raw,'utf8')
   for(const entry of files)if(entry.name!==currentName){
    const info=await lstat(resolve(dir,entry.name))
    if(info.isFile()&&!info.isSymbolicLink())total+=info.size
   }
   if(total>MAX_TOTAL_BYTES)throw fail(507,'Недостаточно места для истории. Старые файлы сохранены.')
   const temporary=resolve(dir,scope+'.'+randomUUID()+'.tmp')
   let file
   try{
    file=await open(temporary,'wx',0o600)
    await file.writeFile(raw,'utf8')
    await file.sync();await file.close();file=null
    await rename(temporary,target)
   }finally{await file?.close();await unlink(temporary).catch(e=>{if(e?.code!=='ENOENT')throw e})}
   return next
  })
  writeChain=pending.catch(()=>{})
  return pending
 }
 return {read,put}
}
