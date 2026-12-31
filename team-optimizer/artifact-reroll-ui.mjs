/* Local UI only: no artifact/assignment mutation, no DPS guesses. */
const finite=Number.isFinite
const keyOf=x=>typeof x==='string'&&x.length>0
const slots=['flower','plume','sands','goblet','circlet']
const dustCost=s=>s==='flower'||s==='plume'?1:2
const pairKey=(member,id)=>JSON.stringify([member,id])
const cloneStats=art=>Array.isArray(art?.substats)?art.substats.filter(s=>keyOf(s?.key)).map(s=>({key:s.key,value:s.value})):[]
function eligible(art){
 const ss=cloneStats(art)
 return Number(art?.rarity)===5&&Number(art?.level)===20&&slots.includes(art?.slotKey)&&ss.length===4&&new Set(ss.map(s=>s.key)).size===4&&ss.every(s=>finite(s.value)&&s.value>0)
}
function hasNativeRoundProof(proof,rounds,seed){
 return Number.isSafeInteger(seed)&&seed>0&&Number.isInteger(rounds)&&rounds>=2&&rounds<=6&&
  proof?.schema==='optimizer-round-proof/v1'&&proof.complete===true&&proof.trials===96&&proof.qualifiedTrials===96&&proof.seed===String(seed)&&
  typeof proof.configSha256==='string'&&/^[a-f0-9]{64}$/.test(proof.configSha256)&&proof.failures&&
  ['invalid_marker_trials','missing_evidence_trials','incomplete_marker_trials','no_successful_combat_trials'].every(k=>proof.failures[k]===0)&&
  Array.isArray(proof.rounds)&&proof.rounds.length===rounds&&proof.rounds.every((r,i)=>r?.index===i&&r.markerTrials===96&&r.combatTrials===96)
}
function sourceRotation(row){
 for(const rot of [row?.rotation,row?.simulation?.rotation])if(rot&&typeof rot.body==='string'&&rot.body.trim())return rot
 return null
}
export function rerollAssignment(row){
 if(row?.conditional===true||row?.simulation?.conditional===true||row?.simulation?.supported!==true||
    row.simulation.iterations!==96||!finite(row.simulation.dps)||row.simulation.dps<=0||
    !hasNativeRoundProof(row.simulation.roundProof,row.simulation.rounds,row.simulation.seed)||
    !Array.isArray(row.members)||row.members.length!==4||new Set(row.members).size!==4||!row.members.every(keyOf)||!sourceRotation(row))return null
 const seenA=new Set(),seenW=new Set(),out={}
 for(const member of row.members){
  const gear=row.assignments?.[member]
  if(!gear||!keyOf(String(gear.weaponId??''))||!Array.isArray(gear.artifactIds)||gear.artifactIds.length!==5||gear.artifactIds.some(x=>x==null||!String(x)))return null
  const weaponId=String(gear.weaponId),artifactIds=gear.artifactIds.map(String)
  if(seenW.has(weaponId)||new Set(artifactIds).size!==5||artifactIds.some(id=>seenA.has(id)))return null
  seenW.add(weaponId);for(const id of artifactIds)seenA.add(id)
  out[member]={weaponId,artifactIds}
 }
 return out
}
export function rerollCandidateList(row,indexes,scope='equipped'){
 const loadout=rerollAssignment(row)
 if(!loadout||!(indexes?.artifacts instanceof Map))return []
 const assignments=[],occupied=new Set()
 for(const member of row.members)for(const id of loadout[member].artifactIds){
  occupied.add(id);const art=indexes.artifacts.get(id)
  if(art)assignments.push({member,id,art})
 }
 const out=assignments.filter(x=>eligible(x.art)).map(x=>({...x,cost:dustCost(x.art.slotKey),assigned:true,value:pairKey(x.member,x.id)}))
 if(scope==='compatible'){
  for(const [id0,art] of indexes.artifacts){
   const id=String(id0)
   if(occupied.has(id)||!eligible(art))continue
   for(const {member,art:reference} of assignments){
    if(reference.slotKey===art.slotKey&&reference.setKey===art.setKey&&reference.mainStatKey===art.mainStatKey){
     out.push({member,id,art,cost:dustCost(art.slotKey),assigned:false,value:pairKey(member,id)})
    }
   }
  }
 }
 return out
}
export function makeArtifactRerollRequest({row,meta={},inventory,form,candidate=null}){
 const loadout=rerollAssignment(row),rot=sourceRotation(row),sim=row?.simulation
 if(!loadout||!rot||!inventory)throw Error('Выберите отряд с завершённой симуляцией и полной экипировкой.')
 const budget=Number(form.budget),pityProgress=Number(form.pityProgress),mode=form.rerollObjective
 if(!Number.isInteger(budget)||budget<1||budget>999)throw Error('Укажите целый запас пыли от 1 до 999.')
 if(!Number.isInteger(pityProgress)||pityProgress<0||pityProgress>17)throw Error('Укажите фактический прогресс гарантии от 0 до 17.')
 if(!['team','character'].includes(mode)||mode==='character'&&!row.members.includes(form.objectiveCharacter))throw Error('Выберите допустимую цель расчёта.')
 const rounds=sim.rounds??meta.rounds
 if(!Number.isInteger(rounds)||rounds<2||rounds>6)throw Error('Не удалось восстановить число кругов; пересчитайте отряд.')
 const targetLevel=sim.targetLevel??meta.targetLevel??100,targetResistance=sim.targetResistance??meta.targetResistance??.1,freezable=sim.freezable??meta.freezable??false
 if(!finite(targetLevel)||!finite(targetResistance)||typeof freezable!=='boolean')throw Error('Не удалось восстановить условия симуляции.')
 const request={inventory,carry:row.members[0],members:[...row.members],loadout,
  customRotation:{members:[...(rot.members??row.members)],baseId:rot.baseId??rot.id??'',body:rot.body},
  rounds,objective:'average',targetLevel,targetResistancePct:targetResistance*100,freezable,
  rerollObjective:mode,objectiveCharacter:mode==='character'?form.objectiveCharacter:undefined,
  budget,pityProgress,candidateScope:form.candidateScope==='compatible'?'compatible':'equipped',deep:form.deep===true}
 if(candidate){
  if(!eligible(candidate.art)||!row.members.includes(candidate.member)||candidate.cost>budget)throw Error('Артефакт недоступен или не хватает пыли.')
  request.candidateArtifactId=candidate.id;request.candidateMember=candidate.member
  if(form.lockedPair){
   const valid=cloneStats(candidate.art).map(s=>s.key),pair=form.lockedPair
   if(!Array.isArray(pair)||pair.length!==2||pair[0]===pair[1]||!pair.every(k=>valid.includes(k)))throw Error('Выберите два разных существующих сабстата.')
   request.lockedPair=[...pair]
  }
  if(keyOf(form.initialScenarioId))request.initialScenarioId=form.initialScenarioId
 }else if(form.lockedPair||keyOf(form.initialScenarioId))throw Error('Сначала выберите артефакт.')
 return request
}
export function verifiedRerollReceipt(result,request){
 const b=result?.baseline,m=result?.meta,o=result?.objective
 if(result?.supported!==true||!b||!m||!o||o.mode!==request.rerollObjective||o.mode==='character'&&o.character!==request.objectiveCharacter||
    !finite(b.dps)||b.dps<0||!finite(b.score)||b.score<0||b.rounds!==request.rounds||b.iterations!==96||
    m.nativeRoundProof!==true||!hasNativeRoundProof(b.roundProof,b.rounds,m.seed)||m.rounds!==request.rounds||m.objective!==request.objective||
    m.targetLevel!==request.targetLevel||!finite(m.targetResistance)||Math.abs(m.targetResistance-request.targetResistancePct/100)>1e-9||m.freezable!==request.freezable||
    !Array.isArray(m.members)||m.members.length!==request.members.length||m.members.some((k,i)=>k!==request.members[i])||m.seed!==254123||
    !Array.isArray(result.recommendations)||!result.coverage)return null
 if(o.mode==='team'&&Math.abs(b.score-b.dps)>1e-5)return null
 if(o.mode==='character'&&(!finite(b.memberDps?.[o.character])||Math.abs(b.memberDps[o.character]-b.score)>1e-5))return null
 return result
}
export function rerollRange(value,{percent=false,sign=false,digits=0}={}){
 if(!value||!finite(value.min)||!finite(value.max)||value.min>value.max||percent&&(value.min<0||value.max>1))return 'не определено'
 const format=n=>{
  n=percent?n*100:n
  const s=n.toLocaleString('ru-RU',{maximumFractionDigits:percent?1:digits})
  return (sign&&n>0?'+':'')+s+(percent?'%':'')
 }
 return Math.abs(value.min-value.max)<1e-9?format(value.min):format(value.min)+' — '+format(value.max)
}
export function createArtifactRerollUI(deps){
 const {section,document,getInventory,getRequestInventory,getIndexes,nameOf,statName,setName,slotName,relicIcon,scoreFetch,canRun,available,begin,end,isFresh}=deps
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
 const node=id=>document.getElementById(id)
 const container=node('artifact-reroll-content'),summary=section?.querySelector('summary')
 if(!section||!container||!summary)return {clear(){},setRow(){return false}}
 let row=null,meta={},controller=null,view=null,preference=null,preferenceInventory=null
 function cancel(show=false){
  if(controller){controller.abort();if(show&&view)view.status.textContent='Расчёт остановлен.'}
 }
 function clear(){
  cancel();row=null;view=null;container.replaceChildren();section.hidden=true;section.open=false
 }
 const titleFor=c=>[nameOf(c.member),slotName(c.art.slotKey),setName(c.art.setKey),statName(c.art.mainStatKey),c.assigned?'в сборке':'замена',c.cost+' ед. пыли'].join(' · ')
 const statsText=substats=>(substats||[]).filter(s=>keyOf(s?.key)&&finite(s.value)).map(s=>statName(s.key)+' '+s.value.toLocaleString('ru-RU',{maximumFractionDigits:2})+(s.key.endsWith('_')?'%':'')).join(' · ')
 const number=(value,digits=0)=>finite(value)?value.toLocaleString('ru-RU',{maximumFractionDigits:digits}):'не определено'
 function label(text,input){const e=make('label',text);e.append(input);return e}
 function option(text,value){const e=make('option',text);e.value=value;return e}
 function makeSelect(options){const s=make('select');for(const [text,value] of options)s.append(option(text,value));return s}
 function setRow(next,nextMeta={},open=false){
  cancel();view=null;container.replaceChildren();row=next;meta=nextMeta
  const loadout=rerollAssignment(row)
  if(!loadout||!getInventory()){section.hidden=false;container.append(make('p','Выберите отряд с подтверждённой симуляцией, ротацией и назначенными артефактами. При отсутствии полного результата сначала пересчитайте отряд.','note'));return false}
  section.hidden=false
  if(open){section.open=true;section.scrollIntoView?.({block:'nearest',behavior:'smooth'});summary.focus?.({preventScroll:true})}
  const inv=getInventory(),indexes=getIndexes(inv),sim=row.simulation
  const saved=preferenceInventory===inv?preference:null
  container.append(make('p','Выбранный отряд: '+row.members.map(nameOf).join(' · '),'reroll-team-line'),
    make('p','Расчёт первой перековки: пыль просветления, 5★ +20. Состав, оружие и ротация остаются прежними. Артефакты и инвентарь не изменяются. Если результат хуже, можно оставить старый.','note'))
  const goal=makeSelect([['DPS всего отряда','team'],...row.members.map(k=>['Личный DPS: '+nameOf(k),k])]);goal.value=saved?.goal&&row.members.includes(saved.goal)?saved.goal:'team'
  const budget=make('input');budget.type='number';budget.min='1';budget.max='999';budget.step='1';budget.value=saved?.budget??'1';budget.inputMode='numeric'
  const pity=make('input');pity.type='number';pity.min='0';pity.max='17';pity.step='1';pity.value=saved?.pity??'0';pity.inputMode='numeric'
  const scope=makeSelect([['Только выбранная экипировка','equipped'],['Подходящие аналогичные из инвентаря','compatible']]);scope.value=saved?.scope??'equipped'
  const candidate=makeSelect([['Автоподбор кандидатов','']])
  const deep=make('input');deep.type='checkbox';deep.checked=saved?.deep===true;const deepLabel=label('Глубокая проверка (16 вместо 8 исходов на пару)',deep);deepLabel.classList.add('check')
  const pairA=makeSelect([['Автоматически','']]),pairB=makeSelect([['Автоматически','']]),pairGrid=make('div',null,'grid reroll-pair');pairGrid.hidden=true
  pairGrid.append(label('Первый выбранный сабстат',pairA),label('Второй выбранный сабстат',pairB))
  const scenario=makeSelect([['Не уточнено','']]),scenarioBox=label('Исходные роллы, если известны точно',scenario);scenarioBox.hidden=true
  const inputs=make('div',null,'grid reroll-controls')
  inputs.append(label('Цель',goal),label('Запас пыли',budget),label('Прогресс гаранта (0–17)',pity),label('Область подбора',scope),label('Артефакт (необязательно)',candidate),deepLabel)
  container.append(inputs,pairGrid,scenarioBox,
   make('p','Цветок и перо стоят 1 ед. пыли, остальные предметы — 2. При пересечении 6/12/18 ед. гарант — минимум 3/3/4 усиления по выбранной паре вместо 2. Введите фактический прогресс из игры. Ранг — ожидаемое улучшение DPS за первую попытку на единицу пыли, не план всего запаса.','note'),make('p','GOOD может не хранить исходные роллы и пару характеристик преобразователя. Если данных недостаточно, результат показывается диапазоном или не рассчитывается. Указывайте фиксированную пару и исходные роллы только если знаете их точно. Пыль в игре не расходуется.','note warn'))
  const actions=make('div',null,'actions'),run=make('button','Найти лучшие рероллы','primary'),stop=make('button','Остановить','secondary')
  run.type=stop.type='button';stop.hidden=true;actions.append(run,stop);container.append(actions)
  const status=make('div',null,'status');status.setAttribute('role','status');const progress=make('progress',null,'reroll-progress');progress.hidden=true;progress.setAttribute('aria-label','Расчёт выполняется')
  const results=make('div',null,'reroll-results');results.setAttribute('aria-live','polite');container.append(status,progress,results)
  view={run,stop,status,results}
  let candidates=[]
  const selected=()=>candidates.find(c=>c.value===candidate.value)||null
  function resetScenario(){scenario.replaceChildren(option('Не уточнено',''));scenarioBox.hidden=true}
  function refreshPairs(){
   for(const p of [pairA,pairB])p.replaceChildren(option('Автоматически',''))
   const selectedArt=selected();pairGrid.hidden=!selectedArt
   if(selectedArt)for(const s of cloneStats(selectedArt.art))for(const p of [pairA,pairB])p.append(option(statName(s.key),s.key))
   resetScenario()
  }
  function refreshCandidates(){
   candidates=rerollCandidateList(row,indexes,scope.value)
   const old=candidate.value;candidate.replaceChildren(option('Автоподбор кандидатов',''))
   for(const c of candidates)candidate.append(option(titleFor(c)+' · '+statsText(c.art.substats),c.value))
   if(candidates.some(c=>c.value===old))candidate.value=old
   refreshPairs()
  }
  refreshCandidates()
  const persist=()=>{preferenceInventory=inv;preference={goal:goal.value,budget:budget.value,pity:pity.value,scope:scope.value,deep:deep.checked}}
  const invalidate=()=>{persist();cancel(false);results.replaceChildren();status.textContent='';run.disabled=!available()||!candidates.length}
  scope.onchange=()=>{refreshCandidates();invalidate()};candidate.onchange=()=>{refreshPairs();invalidate()}
  for(const input of [goal,deep,pairA,pairB,scenario])input.addEventListener('change',invalidate)
  for(const input of [budget,pity])input.addEventListener('input',invalidate)
  run.disabled=!available()||!candidates.length
  if(!available())status.textContent='Для реролла нужен актуальный локальный сервер.'
  else if(!candidates.length)status.textContent='В выбранной экипировке нет доступных артефактов 5★ +20.'
  stop.onclick=()=>cancel(true)
  function showScenario(rec){
   if(!Array.isArray(rec.scenarios)||!rec.scenarios.length)return
   const target=candidates.find(c=>c.id===String(rec.artifactId)&&c.member===rec.member)
   if(!target)return
   candidate.value=target.value;refreshPairs()
   for(const sc of rec.scenarios){
    if(!keyOf(sc?.id)||!Array.isArray(sc.initial)||sc.initial.some(x=>!finite(x)))continue
    const vals=cloneStats(target.art).map((s,i)=>statName(s.key)+' '+number(sc.initial[i]/100,2)).join(' · ')
    scenario.append(option(String(sc.upgradeRolls??'?')+' усилений · '+vals,sc.id))
   }
   scenarioBox.hidden=scenario.options.length<=1;scenario.value=''
   results.replaceChildren();status.textContent='Если исходные значения точно известны, выберите их и повторите расчёт. Иначе оставьте «Не уточнено».'
   scenario.focus()
  }
  function renderResponse(data){
   results.replaceChildren()
   const c=data.coverage,b=data.baseline
   results.append(make('p','Исходный DPS выбранной цели: '+number(b.score)+' · '+b.iterations+' прогонов · '+b.rounds+' круг(а)','reroll-baseline'),
    make('p','Просеяно: '+number(c.screenedArtifacts)+' артефактов из '+number(c.eligibleArtifacts)+'; '+number(c.screenedPairs)+' пар; нативных оценок: '+number(c.nativeOutcomeEvaluations)+'/'+number(c.nativeLimit)+'.','note'))
   results.append(make('p','Вероятности и прирост — оценка модели переброса, а не гарантия внутриигрового выпадения. Приведённые примеры прошли нативную симуляцию.','note'))
   if(c.incomplete)results.append(make('p','Проверена ограниченная выборка. Непроверенные варианты не считаются подтверждёнными; рейтинг не исчерпывающий.','note warn'))
   for(const warning of Array.isArray(data.warnings)?data.warnings:[])if(typeof warning==='string')results.append(make('p',warning,'note warn'))
   if(!data.recommendations.length)results.append(make('p','Подходящих подтверждённых улучшений не найдено.','note'))
   for(const rec of data.recommendations){
    if(!rec||!row.members.includes(rec.member)||!slots.includes(rec.slotKey))continue
    const actual=indexes.artifacts.get(String(rec.artifactId)),card=make('article',null,'reroll-card')
    const header=make('div',null,'reroll-card-header')
    header.append(relicIcon(rec.setKey??actual?.setKey,rec.slotKey,actual?.rarity??5),make('strong',nameOf(rec.member)+' · '+slotName(rec.slotKey)+' · '+setName(rec.setKey??actual?.setKey)),make('span',number(rec.cost)+' ед. пыли','tag'))
    card.append(header,make('p','Основная характеристика: '+statName(rec.mainStatKey??actual?.mainStatKey),'note'),
      make('p','Текущие: '+(statsText(rec.currentSubstats)||statsText(actual?.substats)||'недоступно'),'reroll-rolls'))
    const picked=Array.isArray(rec.selectedStats)&&rec.selectedStats.length===2?rec.selectedStats.map(statName).join(' + '):'не определено'
    card.append(make('p','Выбрать: '+picked+' · гарант: '+number(rec.pity?.guaranteed)+' усилений','reroll-pair-line'))
    if(finite(rec.pity?.nextProgress))card.append(make('p','Прогресс после попытки: '+rec.pity.nextProgress+'/18','note'))
    else if(Array.isArray(rec.pity?.nextProgressOptions))card.append(make('p','Прогресс после попытки уточните в игре: '+rec.pity.nextProgressOptions.join(' или ')+'/18','note warn'))
    if(rec.requiresInGameVerification===true)card.append(make('p','Пару допстатов проверьте в игре: GOOD может не хранить происхождение артефакта.','note warn'))
    const measured=['complete','partial'].includes(rec.status)&&Number.isSafeInteger(rec.sampleCount)&&rec.sampleCount>0&&rec.expectedGain&&finite(rec.expectedGain.min)&&finite(rec.expectedGain.max)
    if(!measured){
     card.append(make('p','Вариант не подтверждён: '+(rec.reason??'не хватает данных.'),'note warn'))
    }else{
     const metrics=make('dl',null,'reroll-metrics')
     const values=[['Шанс улучшить',rerollRange(rec.improvementProbability,{percent:true})],
       ['Ожидаемая прибавка DPS',rerollRange(rec.expectedGain,{sign:true})],
       ['Прибавка на 1 ед. пыли',rerollRange(rec.gainPerDust,{sign:true})],
       ['Ожидаемый DPS с выбором лучшего',rerollRange(rec.expectedScore)]]
     for(const [name,value] of values){const d=make('div');d.append(make('dt',name),make('dd',value));metrics.append(d)}
     card.append(metrics)
     if(finite(rec.alternativeAsIsScore))card.append(make('p','Замена без пыли: '+number(rec.alternativeAsIsScore)+' DPS цели.','note'))
     card.append(make('p','Измеренных вариантов: '+number(rec.sampleCount)+'; непроверенных: '+number(rec.unknownCount)+'. '+(rec.status==='partial'?'Неполная проверка, оценка прибавки консервативна.':'Модельная оценка.'),'note'))
     if(rec.unknownProbability)card.append(make('p','Доля непроверенных исходов: '+rerollRange(rec.unknownProbability,{percent:true}),'note warn'))
     if(rec.invalidProbability)card.append(make('p','Доля исходов, не прошедших проверку: '+rerollRange(rec.invalidProbability,{percent:true}),'note warn'))
     if(rec.reason)card.append(make('p',String(rec.reason),'note warn'))
     const e=rec.example
     if(e&&finite(e.score)&&finite(e.gain)&&statsText(e.substats)){
      const text='Пример измеренного реролла (не гарант): '+statsText(e.substats)+' · '+number(e.score)+' DPS'
      card.append(make('p',text,'reroll-example'))
     }
    }
    if(Array.isArray(rec.scenarios)&&rec.scenarios.length>1&&candidates.some(c=>c.id===String(rec.artifactId)&&c.member===rec.member)){
     const b=make('button','Уточнить исходные роллы','secondary');b.type='button';b.onclick=()=>showScenario(rec);card.append(b)
    }
    results.append(card)
   }
  }
  run.onclick=async()=>{
   if(controller||!canRun()){status.textContent='Дождитесь завершения текущего расчёта.';return}
   if(!available()){status.textContent='Для реролла нужен актуальный локальный сервер.';return}
   persist();const selectedArt=selected(),pair=pairA.value||pairB.value?[pairA.value,pairB.value]:null
   let request
   try{request=makeArtifactRerollRequest({row,meta,inventory:getRequestInventory(),form:{budget:budget.value,pityProgress:pity.value,
    rerollObjective:goal.value==='team'?'team':'character',objectiveCharacter:goal.value,candidateScope:scope.value,lockedPair:pair,
    initialScenarioId:scenario.value,deep:deep.checked},candidate:selectedArt})}
   catch(e){status.textContent=e.message;return}
   const token=new AbortController(),mine=view,requestRow=row
   controller=token;begin(token);run.disabled=true;stop.hidden=false;progress.hidden=false
   status.textContent='Перебираю допустимые роллы и проверяю лучшие варианты в нативном симуляторе…';results.replaceChildren()
   const isCurrent=()=>controller===token&&view===mine&&row===requestRow&&!token.signal.aborted&&section.isConnected&&getInventory()===inv&&isFresh()
   try{
    const http=await scoreFetch('/api/team-optimizer/artifact-reroll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:token.signal})
    if(!http.headers.get('content-type')?.includes('json'))throw Error('Перезапустите локальный сервер для реролла.')
    const data=await http.json();if(!isCurrent())return
    if(!http.ok||data?.supported!==true)throw Error(data?.error||data?.reason||'Расчёт не подтверждён локальным движком.')
    const verified=verifiedRerollReceipt(data,request)
    if(!verified)throw Error('Не удалось подтвердить базовую симуляцию для выбранной сборки.')
    status.textContent='Проверка завершена. Инвентарь не изменён.';renderResponse(verified)
   }catch(e){if(isCurrent()&&e?.name!=='AbortError')status.textContent='Реролл не рассчитан: '+e.message}
   finally{
    if(controller===token)controller=null
    end(token);if(view===mine){run.disabled=!available()||!candidates.length;stop.hidden=true;progress.hidden=true}
   }
  }
  return true
 }
 return {clear,setRow}
}
