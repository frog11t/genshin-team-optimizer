// A first-attempt planner. Stat priors only shortlist possibilities; every displayed
// DPS estimate uses the same fixed rotation, owned loadout, seed and native proof.
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue} from './gear-inventory-validation.mjs'
import {gearRoleProfile} from './gear-profile-registry.mjs'
import {mainArtifactSubstatWeights} from './gear-search.mjs'
import {reshapeCost,reshapePity,inferReshapeScenarios,reshapePairs,expectedReshapeValues,sampleReshapeOutcomes} from './artifact-reroll-rules.mjs'

const SLOTS=['flower','plume','sands','goblet','circlet']
const fail=(message,status=400)=>Object.assign(Error(message),{status})
const validId=x=>typeof x==='string'&&x.length>0&&x.length<=200&&!/[\u0000-\u001f]/.test(x)
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
const scoreOk=x=>Number.isFinite(x)&&x>=0
const range=xs=>xs.length?{min:Math.min(...xs),max:Math.max(...xs)}:null
const pairKey=p=>p.keys.join('+')
const optionKey=c=>JSON.stringify([c.member,c.artifactId])
const sortStable=(a,b)=>b.prior-a.prior||a.memberIndex-b.memberIndex||a.slotIndex-b.slotIndex||a.artifactId.localeCompare(b.artifactId)||pairKey(a.pair).localeCompare(pairKey(b.pair))
const aborted=signal=>{if(signal?.aborted)throw fail('Расчёт реролла отменён.',499)}
const publicSubstats=a=>a.substats.filter(s=>s&&typeof s.key==='string'&&Number.isFinite(s.value)).map(({key,value})=>({key,value}))

export function validateRerollOptions(raw,members){
 const mode=raw.rerollObjective
 if(!['team','character'].includes(mode))throw fail('Выбери DPS отряда или персонажа.')
 if(mode==='character'&&!members.includes(raw.objectiveCharacter))throw fail('Персонаж цели должен быть в выбранном отряде.')
 if(!integer(raw.budget,1,999)||!integer(raw.pityProgress,0,17))throw fail('Количество пыли: 1–999; прогресс гарантии: 0–17.')
 const scope=raw.candidateScope??'equipped'
 if(!['equipped','compatible'].includes(scope))throw fail('Неизвестный режим выбора артефактов.')
 if(raw.deep!==undefined&&typeof raw.deep!=='boolean')throw fail('Некорректный режим глубины проверки.')
 const manual=raw.candidateArtifactId
 if(manual!==undefined&&!validId(manual))throw fail('Некорректный ID артефакта.')
 if(raw.candidateMember!==undefined&&(!manual||!members.includes(raw.candidateMember)))throw fail('Выбери владельца выбранного артефакта.')
 if(raw.lockedPair!==undefined&&(!manual||!Array.isArray(raw.lockedPair)||raw.lockedPair.length!==2||new Set(raw.lockedPair).size!==2||raw.lockedPair.some(k=>!validId(k))))throw fail('Выбери два различных допстата выбранного артефакта.')
 if(raw.initialScenarioId!==undefined&&(!manual||!validId(raw.initialScenarioId)))throw fail('Укажи подтверждённые исходные роллы выбранного артефакта.')
 return {mode,character:mode==='character'?raw.objectiveCharacter:undefined,budget:raw.budget,pityProgress:raw.pityProgress,scope,manual,member:raw.candidateMember,lockedPair:raw.lockedPair,initialScenarioId:raw.initialScenarioId,deep:raw.deep===true}
}

function cloneWithOutcome(inventory,artifact,scenario,values){
 const changed={...artifact,totalRolls:scenario.totalRolls,substats:artifact.substats.map((s,i)=>({...s,value:values[i]/100,initialValue:scenario.initial[i]/100}))}
 // The array order and original explicit/idless identity remain unchanged.
 return {...inventory,artifacts:inventory.artifacts.map(a=>a===artifact?changed:a)}
}
function assignCandidate(loadout,candidate){
 if(candidate.equipped)return loadout
 const g=loadout[candidate.member],artifactIds=[...g.artifactIds]
 artifactIds[candidate.slotIndex]=candidate.artifactId
 return {...loadout,[candidate.member]:{...g,artifactIds}}
}
function strictScore(result,options,members,meta){
 const proof=result?.roundProof
 if(proof?.schema!=='optimizer-round-proof/v1'||proof.complete!==true||proof.trials!==96||proof.qualifiedTrials!==96||String(proof.seed)!==String(meta.seed)||
   typeof proof.configSha256!=='string'||!/^([a-f0-9]{64})$/.test(proof.configSha256)||!Array.isArray(proof.rounds)||proof.rounds.length!==meta.rounds||
   !proof.rounds.every((r,i)=>r?.index===i&&r.markerTrials===96&&r.combatTrials===96))return null
 if(!result?.supported||result.method!=='gcsim'||result.iterations!==96||result.roundProof?.complete!==true||result.seed!==meta.seed||result.rounds!==meta.rounds||result.targetLevel!==meta.targetLevel||result.targetResistance!==meta.targetResistance||!scoreOk(result.dps)||
   !members.every(k=>scoreOk(result.memberDps?.[k])))return null
 return options.mode==='team'?result.dps:result.memberDps[options.character]
}
function invalidResult(result){
 // Only a proved, failed required burst is a known unusable build; an engine error,
 // timeout or incomplete native proof is unknown, not zero damage.
 return result?.reasonCode==='required-burst-missing'&&typeof result?.requiredBurstActor==='string'
}
function weightsFor(member,members,inventory){
 const w=member===members[0]?mainArtifactSubstatWeights(inventory,members):null
 return w??gearRoleProfile(member,{team:members})?.weights??{}
}
function priorGain(artifact,vals,weights){
 return artifact.substats.reduce((s,x,i)=>s+(vals[i]/100-x.value)*(Number.isFinite(weights[x.key])?weights[x.key]:0),0)
}
function statSignature(artifact){return [artifact.slotKey,artifact.setKey,artifact.mainStatKey].join('|')}
function publicBase(c){return {member:c.member,artifactId:c.artifactId,slotKey:c.artifact.slotKey,setKey:c.artifact.setKey,mainStatKey:c.artifact.mainStatKey,cost:c.cost,pity:c.pity,currentSubstats:publicSubstats(c.artifact),equipped:c.equipped,scenarioCount:c.scenarioCount,scenarios:c.scenarios?.length<=12?c.scenarios:undefined,selectedStats:c.pair?.keys,pairStatus:c.pairStatus,requiresInGameVerification:c.pair?.requiresInGameVerification===true||c.pairStatus==='verify-in-game'}}
function checkPity(p){return p&&integer(p.guaranteed,0,5)}
function createCandidates({inventory,loadout,members,options,signal}){
 const arts=indexOwnedPhysicalItems(inventory.artifacts,'artifact'),weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')
 const used=new Set(),usedWeapons=new Set(),equipped=[]
 for(let i=0;i<members.length;i++){
  const member=members[i],g=loadout[member]
  if(!weapons.has(g.weaponId)||usedWeapons.has(g.weaponId))throw fail('Оружие выбранного отряда отсутствует в инвентаре или назначено дважды.')
  usedWeapons.add(g.weaponId)
  for(let j=0;j<SLOTS.length;j++){
   const id=g.artifactIds[j]
   if(id===null)continue
   const a=arts.get(id)
   if(!a||a.slotKey!==SLOTS[j]||used.has(id))throw fail('Выбранный артефакт отсутствует, имеет другой слот или назначен дважды.')
   if(artifactDataIssue(a))throw fail('Некорректный артефакт выбранного результата.')
   used.add(id);equipped.push({member,memberIndex:i,slotIndex:j,artifactId:id,artifact:a,equipped:true})
  }
 }
 const weightMap=new Map(members.map(k=>[k,weightsFor(k,members,inventory)]))
 const sameSlot=new Map()
 for(const c of equipped){
  const k=statSignature(c.artifact)
  if(!sameSlot.has(k))sameSlot.set(k,[])
  sameSlot.get(k).push(c)
 }
 const candidateRows=equipped.filter(c=>c.artifact.rarity===5&&c.artifact.level===20&&c.artifact.substats.length===4)
 const alt=[]
 if(options.scope==='compatible'){
  for(const [id,a] of arts){
   if(used.has(id)||a?.rarity!==5||a.level!==20||a.substats?.length!==4||!sameSlot.has(statSignature(a)))continue
   for(const c of sameSlot.get(statSignature(a))){
    alt.push({...c,artifactId:id,artifact:a,equipped:false})
   }
  }
 }
 // Cheap inventory screen cap. Preserve all currently assigned candidates and always
 // include the requested compatible artifact even if outside the shortlist.
 const maxAlternates=120
 const rankAlt=c=>{
  const w=weightMap.get(c.member)
  return c.artifact.substats.reduce((n,x)=>n+(Number.isFinite(x?.value)?x.value:0)*(w[x?.key]??0),0)
 }
 const forced=x=>x.artifactId===options.manual&&(!options.member||x.member===options.member)
 alt.sort((a,b)=>Number(forced(b))-Number(forced(a))||rankAlt(b)-rankAlt(a)||a.artifactId.localeCompare(b.artifactId)||a.memberIndex-b.memberIndex)
 candidateRows.push(...alt.slice(0,maxAlternates))
 if(options.manual&&!candidateRows.some(forced))throw fail('Этот артефакт не подходит выбранному слоту или отсутствует в инвентаре.')
 const inferMemo=new Map(),pairs=[],skipped=[],candidates=[]
 for(const c of candidateRows){
  aborted(signal)
  if(artifactDataIssue(c.artifact)){skipped.push({...c,reason:'Невозможные значения артефакта.'});continue}
  const cost=reshapeCost(c.artifact.slotKey),pity=reshapePity(options.pityProgress,cost)
  if(!checkPity(pity))throw Error('Invalid reshape pity contract')
  const base={...c,cost,pity}
  if(cost>options.budget){skipped.push({...base,reason:'На этот слот не хватает пыли.'});continue}
  let inf=inferMemo.get(c.artifactId)
  if(!inf){inf=inferReshapeScenarios(c.artifact,{maxScenarios:64});inferMemo.set(c.artifactId,inf)}
  if(!inf.eligible){skipped.push({...base,reason:'Артефакт не подходит механике реролла: исходные роллы или значения не подтверждены.'});continue}
  const manual=forced(c)
  let scenarios=inf.scenarios,scenarioCount=inf.scenarioCount??scenarios.length,truncated=inf.truncated===true
  if(manual&&options.initialScenarioId){
   scenarios=scenarios.filter(s=>s.id===options.initialScenarioId)
   if(scenarios.length!==1)throw fail('Указанные исходные роллы не подтверждаются значениями артефакта.')
   scenarioCount=1;truncated=false
  }
  const choices=reshapePairs(c.artifact,manual?options.lockedPair:undefined)
  if(!choices.length){skipped.push({...base,pairStatus:inf.pairStatus,scenarios,scenarioCount,reason:inf.pairStatus==='manual-required'?'Артефакт синтезирован: выбери два допстата, указанных в игре.':'Не удалось подтвердить пару допстатов.'});continue}
  const info={...base,scenarioCount,scenarios,truncated,pairStatus:inf.pairStatus}
  candidates.push(info)
  const w=weightMap.get(c.member)
  for(const pair of choices){
   const scores=scenarios.map(s=>priorGain(c.artifact,expectedReshapeValues(s,inf.keys??c.artifact.substats.map(x=>x.key),pity.guaranteed,pair.indices),w))
   // No probability prior over unknown initial rolls. Upper potential screens
   // possibilities; this value is never sent as DPS or paid advice.
   if(scores.length)pairs.push({...info,pair,keys:inf.keys??c.artifact.substats.map(x=>x.key),prior:Math.max(...scores)/cost})
  }
 }
 const eligible=candidateRows.filter(c=>c.equipped).length
 return {pairs,skipped,candidates,coverage:{eligibleArtifacts:eligible,screenedArtifacts:candidates.length,screenedPairs:pairs.length,compatiblePool:alt.length,compatibleScanned:Math.min(alt.length,maxAlternates),compatibleLimited:alt.length>maxAlternates}}
}

export async function evaluateArtifactReroll({inventory,loadout,members,options,evaluate,signal,meta}){
 const coverageBase=createCandidates({inventory,loadout,members,options,signal})
 const {pairs,skipped,candidates}=coverageBase
 const warnings=['Подбор рассматривает один следующий реролл; после реального результата нужно повторить расчёт.','ДОПСТАТЫ: приближённая вероятностная модель сообщества; распределение игры полностью не опубликовано. DPS каждого измеренного исхода рассчитан нативным симулятором той же ротации.','Если происхождение артефакта неизвестно, перед тратой проверь доступность выбранной пары допстатов в игре.','Первичный экран включает все допустимые надетые артефакты. Нативно проверяется ограниченный список перспективных пар; это не доказанный глобальный максимум.']
 if(options.scope==='compatible')warnings.push('Совместимые варианты ограничены тем же слотом, набором и главным статом; не используются артефакты других участников отряда. Сравнение учитывает лучшие проверенные бесплатные замены в этом слоте.')
 const sampleLimit=options.deep?48:24,nativeLimit=options.deep?59:31
 const deadline=Date.now()+(options.deep?360000:180000)
 let nativeCalls=0,outcomeCalls=0,outcomeDraws=0
 const cache=new Map(),measure=async(key,inv,gear,outcome=false)=>{
  aborted(signal)
  if(cache.has(key))return cache.get(key)
  if(nativeCalls>=nativeLimit||Date.now()>deadline)return {supported:false,reasonCode:'reroll-budget-exhausted'}
  nativeCalls++;if(outcome)outcomeCalls++
  const result=await evaluate(inv,gear)
  aborted(signal)
  cache.set(key,result)
  return result
 }
 const baselineRaw=await measure('baseline',inventory,loadout)
 const baselineScore=strictScore(baselineRaw,options,members,meta)
 const objective={mode:options.mode,...(options.character?{character:options.character}:{})}
 if(baselineScore===null)return {supported:false,objective,reason:baselineRaw?.reason??'Не удалось подтвердить исходную ротацию всеми нативными прогонами.',meta}
 const baseline={dps:baselineRaw.dps,memberDps:baselineRaw.memberDps,score:baselineScore,roundProof:baselineRaw.roundProof,rounds:baselineRaw.rounds,iterations:baselineRaw.iterations}
 // Diverse first pass: take one pair per artifact before extra pairs. Character
 // objective still allows support rerolls because they change that character's buffs.
 const ranked=pairs.filter(c=>!options.manual||c.artifactId===options.manual&&(!options.member||c.member===options.member)).sort(sortStable)
 const first=[],extra=[],seen=new Set()
 for(const c of ranked){const key=optionKey(c);(seen.has(key)?extra:first).push(c);seen.add(key)}
 const order=[...first,...extra]
 const shortlist=[],recommendations=[],unscored=[]
 let planned=0
 for(const c of order){
  if(shortlist.length>=3)break
  const count=c.scenarios.length
  if(c.truncated||!count||count!==c.scenarioCount){
   if(!unscored.some(x=>optionKey(x)===optionKey(c)))unscored.push(c)
   continue
  }
  const drawsPerScenario=Math.min(options.deep?16:8,Math.floor((sampleLimit-planned)/count))
  if(drawsPerScenario<4){if(!unscored.some(x=>optionKey(x)===optionKey(c)))unscored.push(c);continue}
  planned+=count*drawsPerScenario
  shortlist.push({...c,drawsPerScenario})
 }
 // Validate free swaps first, so paid improvement never includes simply equipping
 // a better already-owned artifact. Reuse the best tested free swap per member/slot.
 const altScores=new Map(),freeBySlot=new Map()
 const slotKey=c=>JSON.stringify([c.member,c.slotIndex])
 for(const c of shortlist.filter(c=>!c.equipped)){
  const id=optionKey(c)
  if(altScores.has(id))continue
  const raw=await measure('alt:'+id,inventory,assignCandidate(loadout,c))
  const score=strictScore(raw,options,members,meta)
  altScores.set(id,{score,invalid:invalidResult(raw),reason:raw.reason})
  if(score!==null)freeBySlot.set(slotKey(c),Math.max(freeBySlot.get(slotKey(c))??baselineScore,score))
 }
 for(const c of shortlist){
  aborted(signal)
  const base=publicBase(c),alt=altScores.get(optionKey(c))
  if(alt&&alt.score===null&&!alt.invalid){
   recommendations.push({...base,status:'partial',reason:'Не удалось подтвердить бесплатную замену; платный прирост не вычислен.'});continue
  }
  const floor=Math.max(baselineScore,freeBySlot.get(slotKey(c))??baselineScore)
  const scenarioStats=[]
  let example=null,measured=0,unknownCount=0,invalidCount=0
  for(const scenario of c.scenarios){
   const samples=sampleReshapeOutcomes(scenario,c.keys,c.pity.guaranteed,c.pair.indices,{samples:c.drawsPerScenario,seed:254123})
   const mass=samples.reduce((s,o)=>s+o.probability,0)
   if(!samples.length||!Number.isFinite(mass)||Math.abs(mass-1)>1e-6||samples.some(o=>!Number.isFinite(o.probability)||o.probability<0||o.values?.length!==4||o.values.some(v=>!Number.isInteger(v)||v<0)))throw Error('Invalid reshape sample contract')
   let expected=0,improvement=0,unknown=0,invalid=0
   for(const o of samples){
    const gear=assignCandidate(loadout,c)
    const raw=await measure('sample:'+JSON.stringify([c.member,c.artifactId,o.values]),cloneWithOutcome(inventory,c.artifact,scenario,o.values),gear,true)
    const weight=o.probability/mass,score=strictScore(raw,options,members,meta)
    outcomeDraws++
    if(score===null){
     if(invalidResult(raw)){invalid+=weight;invalidCount++}else{unknown+=weight;unknownCount++}
     continue
    }
    measured++
    const gain=Math.max(0,score-floor)
    expected+=gain*weight
    if(gain>1e-6){
     improvement+=weight
     if(!example||gain>example.gain)example={substats:c.keys.map((key,i)=>({key,value:o.values[i]/100})),score,gain,probability:weight}
    }
   }
   scenarioStats.push({expected,improvement,unknown,invalid})
  }
  const gain=range(scenarioStats.map(s=>s.expected))
  const unknownProbability=range(scenarioStats.map(s=>s.unknown))
  const invalidProbability=range(scenarioStats.map(s=>s.invalid))
  const improvementProbability={min:Math.min(...scenarioStats.map(s=>s.improvement)),max:Math.min(1,Math.max(...scenarioStats.map(s=>s.improvement+s.unknown)))}
  const unknown=unknownProbability.max>1e-8
  recommendations.push({...base,status:unknown?'partial':'complete',baselineScore:floor,alternativeAsIsScore:alt?.score??undefined,
   expectedGain:gain,expectedScore:{min:floor+gain.min,max:floor+gain.max},gainPerDust:{min:gain.min/c.cost,max:gain.max/c.cost},
   improvementProbability,unknownProbability,invalidProbability,sampleCount:measured,unknownCount,invalidCount,scenarioSamples:c.drawsPerScenario,
   ...(example?{example}:{}),...(unknown?{reason:'Есть неподтверждённые исходы; в оценке они оставляют исходную экипировку.'}:{})})
 }
 // Always explain when metadata/compute budget prevents confidence; no invented
 // priced outcome for an unmeasured initial tier scenario.
 for(const c of unscored.slice(0,3)){
  if(recommendations.some(x=>x.member===c.member&&x.artifactId===c.artifactId))continue
  recommendations.push({...publicBase(c),status:'ineligible',reason:'Недостаточно точных исходных роллов для проверки всех возможных вариантов в рамках лимита. Выбери конкретный артефакт или расширенную проверку.'})
 }
 if(!recommendations.length&&options.manual){
  for(const c of skipped.filter(c=>c.artifactId===options.manual&&(!options.member||c.member===options.member)))recommendations.push({...publicBase(c),status:'ineligible',reason:c.reason})
 }
 recommendations.sort((a,b)=>Number(b.status==='complete')-Number(a.status==='complete')||Number(b.status==='partial')-Number(a.status==='partial')||(b.gainPerDust?.min??-1)-(a.gainPerDust?.min??-1))
 return {supported:true,objective,baseline,coverage:{...coverageBase.coverage,nativeCandidates:shortlist.length,nativeOutcomeEvaluations:outcomeCalls,nativeCalls,nativeLimit,outcomeDraws,unpricedCandidates:unscored.length,skippedArtifacts:skipped.length,incomplete:recommendations.some(x=>x.status!=='complete')},recommendations,
  candidates:[...candidates,...skipped].filter(c=>c.equipped||c.artifactId===options.manual).map(c=>({...publicBase(c),...(c.reason?{reason:c.reason}:{}),scenarios:undefined})),warnings,meta}
}
