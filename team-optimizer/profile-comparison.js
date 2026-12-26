// Cross-profile summary only; never persist full inventory or generate scores.
const finite=v=>Number.isFinite(v)?v:null
const positive=v=>Number.isFinite(v)&&v>0?v:null
const text=v=>typeof v==='string'&&v.length<=240?v:null
export function makeComparisonSnapshot(row,meta,{profile,build,proofValid}={}){
 const s=row?.simulation, members=Array.isArray(row?.members)?row.members.map(x=>typeof x==='string'?x:x?.key):null
 if(!proofValid||meta?.nativeRoundProof!==true||s?.supported!==true||s.method!=='gcsim'||
  s.iterations!==96||!Number.isInteger(s.rounds)||s.rounds<2||!positive(s.dps)||
  !Array.isArray(members)||members.length!==4||new Set(members).size!==4||
  members.some(k=>typeof k!=='string'||!k)||!text(profile?.id)||!text(profile?.name)||!text(build))return null
 const peak=positive(s.cumulativePeak?.dps)&&Number.isFinite(s.cumulativePeak?.atSeconds)?s.cumulativePeak.dps:null
 const data={
  profileId:profile.id,name:profile.name,build,members:Object.freeze(members.slice()),
   ...(row.rankedCarryRole==='other'?{rankedCarryRole:'other',highestDpsCharacter:row.highestDpsCharacter,selectedCharacterDps:row.selectedCharacterDps,highestCharacterDps:row.highestCharacterDps}:{}),
  average:s.dps,peak,peakAt:peak===null?null:s.cumulativePeak.atSeconds,
  duration:positive(s.duration),seed:Number.isSafeInteger(s.seed)?s.seed:null,
  rotation:text(row.rotation?.label)||text(s.rotation?.label),
  config:text(s.roundProof?.configSha256),
  conditions:Object.freeze({
   targetLevel:finite(s.targetLevel??meta.targetLevel),targetResistance:finite(s.targetResistance??meta.targetResistance),
   rounds:s.rounds,iterations:s.iterations,freezable:typeof meta.freezable==='boolean'?meta.freezable:null,
   peakFrom:peak===null?null:finite(s.cumulativePeak.fromSeconds),peakStep:peak===null?null:finite(s.cumulativePeak.stepSeconds),
   objective:['average','peak'].includes(meta.objective)?meta.objective:null,
   tailWaitPolicy:text(s.tailWaitPolicy)
  })
 }
 return Object.freeze(data)
}
const delta=(a,b)=>positive(a)&&positive(b)?Object.freeze({absolute:b-a,percent:(b/a-1)*100}):null
export function comparisonPair(a,b){
 if(!a||!b||a.profileId===b.profileId)return null
 const core=['targetLevel','targetResistance','rounds','iterations','freezable']
 const mismatches=core.filter(k=>a.conditions[k]!==null&&b.conditions[k]!==null&&a.conditions[k]!==b.conditions[k])
 const missing=core.filter(k=>a.conditions[k]===null||b.conditions[k]===null)
 if(a.build!==b.build)mismatches.push('build')
 if(a.seed===null||b.seed===null)missing.push('seed')
 else if(a.seed!==b.seed)mismatches.push('seed')
 if(a.conditions.tailWaitPolicy!==b.conditions.tailWaitPolicy)mismatches.push('tailWaitPolicy')
 if(a.conditions.objective!==b.conditions.objective)mismatches.push('objective')
 const peakMismatches=['peakFrom','peakStep'].filter(k=>a.conditions[k]!==b.conditions[k])
 const peakMissing=['peakFrom','peakStep'].filter(k=>a.conditions[k]===null||b.conditions[k]===null)
 const compatible=!mismatches.length&&!missing.length
 return Object.freeze({
  mismatches:Object.freeze(mismatches),missing:Object.freeze(missing),
  peakMismatches:Object.freeze(peakMismatches),peakMissing:Object.freeze(peakMissing),compatible,
  average:compatible?delta(a.average,b.average):null,
  peak:compatible&&!peakMismatches.length&&!peakMissing.length?delta(a.peak,b.peak):null
 })
}