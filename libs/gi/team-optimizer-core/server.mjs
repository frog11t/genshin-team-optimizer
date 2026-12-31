import {validateRerollOptions,evaluateArtifactReroll} from './artifact-reroll.mjs'
import {cmcAlyYaeBurstGearRoster,cmcAlyYaeBurstGearProfile,sameCmcAlyYaeCadence,proposeCmcAlyYaeBurstGear} from './cmc-alyosha-yae-burst-gear.mjs'
import {cmcAlyC0EnergyRoster,cmcAlyC0EnergyProfile,proposeCmcAlyC0Energy} from './cmc-alyosha-c0-owned-energy.mjs'
import {honorNicoleGearRoster,honorNicoleGearProfile,proposeHonorNicoleGear} from './honor-nicole-owned-gear.mjs'
import {sandCmcGearRoster,sandCmcGearProfile,proposeSandCmcSwirlEnergy,proposeSandCmcSwirlMixed,preservesSandCmcMixedCadence} from './sandrone-cmc-swirl-gear.mjs'
import {proposeYaeStellarOwnedGear,yaeStellarSourceRoster,yaeStellarSourceProfile,preservesYaeStellarCadence} from './yae-stellar-owned-gear.mjs'
import {proposeEscoStellarSupportGear,escoStellarSupportProfile,escoStellarSupportRoster,preservesEscoStellarCadence} from './esco-stellar-support-gear.mjs'
import {proposeNicoleStellarAtk,nicoleStellarProfile,nicoleStellarRoster} from './nicole-stellar-atk-gear.mjs'
import {proposeQiqiConduct,qiqiSourceProfile,qiqiSourceRoster} from './qiqi-conduct-gear.mjs'
import {conductChoices,getConductProfile,conductDrafts,rankConductDrafts} from './sandrone-conduct-picker.mjs'
import {proposeOdetteStellarSupportGear} from './odette-stellar-support-gear.mjs'
import {proposeValeriySupportGear} from './valeriy-support-gear.mjs'
import {proposeVesnaStellarGear} from './vesna-stellar-gear.mjs'
import {honorNoDanicaId,honorNoDanicaRoster,proposeHonorNoDanicaEnergy} from './sourced-anastasya-yae-alyosha.mjs'
import {stellarSupportOrigin,stellarSupportGearSources} from './sourced-stellar-support-views.mjs'
import {energyDraftSource,proposeExactOwnedEnergy} from './mizuki-love-energy.mjs'
import {proposeCynoMityaGear} from './sourced-cyno-mitya.mjs'
import {proposeWrioMityaGear} from './sourced-wrio-mitya.mjs'
import {proposeMityaSucroseGear} from './sourced-mitya-sucrose.mjs'
import {proposeMityaDionaGear,mityaDionaRoster} from './mitya-diona-energy-gear.mjs'
import {isAdvancedMityaSource} from './sourced-mitya-diona.mjs'
import {proposeSandroneDanicaGear} from './sourced-sandrone-danica.mjs'
import {isNoelleSourceDriver,proposeNoelleSourceDriver} from './noelle-source-driver-gear.mjs'
import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
import {ayakaMonaTailRescue} from './ayaka-mona-tail.mjs'
import {kzEligible,kzOptionalComparisons,exactSource} from './kazuha-compare.mjs'
import {furinaCandaceStudyGear} from './sourced-furina-candace.mjs'
import {exactFurinaC6AuthoredBody,furinaC6PlungeGear} from './sourced-furina-c6.mjs'
import {barbaraNilouSource,proposeBarbaraNilouEnergy} from './barbara-nilou-energy.mjs'
import {indexGoodCharacters, travelerTrainingInventory, characterInputIssue} from './good-character-identity.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {rotationBehaviorKey as profileKey} from './rotation-behavior.mjs'
import {verifiedTerminalFrames} from './terminal-settlement.mjs'
import {editedNeferTail} from './nefer-terminal-tail.mjs'
import {mainDpsStatus} from './main-dps-role.mjs'
import {roleDetails,secondaryEvidence,secondaryCandidateQueues,secondaryRows} from './other-carry-results.mjs'
import {rotationEase} from './rotation-ease.mjs'
import {prepareOffSetUpgrade,proposeOffSetUpgrade} from './off-set-upgrade.mjs'
import {monaMainGear} from './mona-carry-profiles.mjs'
import {additionalMainDpsGear} from './additional-main-dps.mjs'
import {columbinaMainGear} from './columbina-carry-profiles.mjs'
import {expandedPersonalGear} from './expanded-personal-packs.mjs'
import { createServer } from 'node:http'
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { dirname, resolve, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import {createNativeResultCache} from './native-result-cache.mjs'
import {logicalWorkerLimit,searchWorkerLimit,runSearchQueue} from './search-worker-policy.mjs'
import {budgetCoreDpsGear} from './budget-core-dps.mjs'
import {readEquipped,withEquippedCarry,gearKey,changedPieces,checkAssignment,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {calibrateRvWeights,RV_PROBE_CARRIES,RV_SUBSTATS} from './rv-prior.mjs'
import {validateRotationBody} from './custom-rotation.mjs'
import {createSearchJobs} from './search-jobs.mjs'
import {createProjectHistoryStore,HISTORY_MAX_BYTES} from './history-store.mjs'
import {composed,reserveRotationCoverage,allDraftRecovery,missingAllDraftRecovery} from './rotation-selection.mjs'
import {carryDiversityPlans,proposeCarryDiversity,CARRY_DIVERSITY_MIN,CARRY_DIVERSITY_FOCUS} from './carry-diversity.mjs'
import {proposeSourceMeasuredSetChallenger,strictMeasuredSetResult} from './source-measured-set-challenger.mjs'
import {proposeSourceMeasuredSupportWeapons} from './source-measured-support-weapon.mjs'
import {proposeCarryWeaponDiversity} from './carry-weapon-diversity.mjs'
import {proposeCarryWeaponPairRecovery} from './carry-weapon-pair-recovery.mjs'
import {proposeRequiredBurstRecovery,auditRequiredBurstRecovery} from './required-burst-recovery.mjs'
import {proposeSigewinneSourceGear} from './sigewinne-source-gear.mjs'
import {proposeSelectedSupportSourceGear} from './selected-support-source-gear.mjs'
import {proposeKazuhaSourceEnergy,kazuhaSourceEnergyId} from './kazuha-source-energy.mjs'
import {proposeNilouSourceGear} from './nilou-source-gear.mjs'
import {auditedFavoniusProfiles,proposeAuditedFavonius} from './audited-source-favonius.mjs'
import {proposeXiaoTeamEnergy,xiaoTeamEnergyProfile} from './xiao-source-energy.mjs'
import {proposeSethosDoubleBurstGear} from './sethos-double-burst-gear.mjs'
import {proposeNaviaSourceGear,naviaSourceGearId} from './navia-source-gear.mjs'
import {planFinalRotationSweep,finalConfirmQueues,sweepEvidence,finalRotationIdentity} from './final-rotation-sweep.mjs'
import {proposeSupportWeaponNeighbors,proposeMonaSupportBooks} from './support-weapon-neighbors.mjs'
import {inactiveBurstEffects,proposeInactiveBurstNeighbors} from './support-action-neighbors.mjs'
import {proposeNeferYelanFavEr} from './nefer-yelan-fav-er-recovery.mjs'
import {monaGiftEligible,proposeMonaGift,proposeSameSetSupportErSands} from './support-set-neighbors.mjs'
import {proposeNeferSupportLayouts} from './nefer-support-layouts.mjs'
import {proposeIttoSoloGeoEnergy,proposeIttoErSands,proposeIttoDoubleHydroErSands,ittoDoubleHydroEnergyProfile,ittoDoubleHydroEnergySource} from './itto-authored-rotations.mjs'
import {citlaliMeltCatchId,citlaliMeltCoreId,citlaliMeltStrictId,isCitlaliMeltEnergyDraft,citlaliMeltNeedsQ,proposeCitlaliMeltEnergy} from './citlali-melt-energy.mjs'
import {ENGINE_ACTORS, ENGINE_CARRIES, ENGINE_TRAVELERS, supportedEngineRoster} from './engine-catalog.mjs'
import {conditionalSupportSearch} from './conditional-support-search.mjs'
import {customBaseUnmetConstellations} from './dps-registry.mjs'

export const TEAM_OPTIMIZER_BUILD='combat-audit-v7-v0.1.9-beta'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const core = new URL('./', import.meta.url)
const plain = (v) => v && typeof v === 'object' && !Array.isArray(v)
const integer = (v, fallback, min, max) => Number.isFinite(v) ? Math.min(max, Math.max(min, Math.trunc(v))) : fallback
const local = (u) => ['localhost','127.0.0.1','[::1]'].includes(u?.hostname)
const fail = (message, status=400) => Object.assign(new Error(message), { status })
const uniq = (a) => [...new Set(a)]
const teamArtifactMinimum = Object.freeze({4:15,5:19})
const belowTeamArtifactMinimum = item => Number.isInteger(item?.rarity)&&Object.hasOwn(teamArtifactMinimum,item.rarity)&&
  item.level<teamArtifactMinimum[item.rarity]
function teamGearInventory(inventory,filter){
  const excluded=new Map()
  if(!filter||!inventory.artifacts.some(belowTeamArtifactMinimum))return {gearInventory:inventory,excluded}
  const artifacts=[]
  // An idless item is tied to its index in the original GOOD, not its index
  // after filtering. Keep its physical handle stable for simulation/replay.
  for(const [id,item] of indexOwnedPhysicalItems(inventory.artifacts,'artifact')){
    if(belowTeamArtifactMinimum(item))excluded.set(id,teamArtifactMinimum[item.rarity])
    else artifacts.push(item.id==null||item.id===''?{...item,id}:item)
  }
  return {gearInventory:{...inventory,artifacts},excluded}
}
// The logical CPU limit is owner-controlled; each stage rechecks memory.
const boundedWorkers=logicalWorkerLimit
const supportActorAliases=Object.freeze({KaedeharaKazuha:'kazuha',SangonomiyaKokomi:'kokomi',KukiShinobu:'kuki',
  RaidenShogun:'raiden',KamisatoAyaka:'ayaka',KamisatoAyato:'ayato',AratakiItto:'itto',KujouSara:'sara'})
const supportWeaponMembers=row=>{
 const result=row.simulation
 if(!Number.isFinite(result?.dps)||result.dps<=0)return []
 return row.members.slice(1).filter(k=>{
   const dps=result.memberDps?.[k]
   if(!Number.isFinite(dps)||dps<0||dps/result.dps>0.15)return false
   return (result.burstCasts?.[k]??0)>0||
     [ENGINE_ACTORS[k]??k.toLowerCase(),supportActorAliases[k]].filter(Boolean)
       .some(actor=>new RegExp('\\b'+actor+'\\s+(?:skill|attack|aim|burst)\\b').test(row.rotation?.body??''))
 })
}
const flinsAinoSupports=['Fischl','Aino','Sucrose']
const flinsAinoErProfile='flins-fischl-aino-sucrose-standard'
const flinsAinoErSource='flins-aino-support-er-sands'
const flinsCompareIds = ['flins-fischl-columbina-sucrose-standard','flins-fischl-columbina-sucrose-full-then-mini']
const isNeferLayout = row => /^nefer-(?:lauma-mixed-(?:em|er)|columbina-aubade)$/.test(row.gearSource??'')
const meanScore = (x) => x.simulation?.supported && Number.isFinite(x.simulation.dps) ? x.simulation.dps : -1
const peakScore = (x) => meanScore(x)>=0 && Number.isFinite(x.simulation.cumulativePeak?.dps) ? x.simulation.cumulativePeak.dps : -1
const typed = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.ico':'image/x-icon','.wasm':'application/wasm','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.webmanifest':'application/manifest+json'}
const own = (x) => typeof x === 'string' && /^[a-zA-Z][\w]{1,78}$/.test(x) && !['constructor','prototype','__proto__'].includes(x)
const toKeys = (x,n,label) => {
  if (x === undefined) return []
  if (!Array.isArray(x) || x.length > n || x.some(y => !own(y))) throw fail('Некорректное поле: '+label)
  return uniq(x)
}
const sameRoster=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===b.length&&b.every(k=>a.includes(k))
function customRotation(raw,members,inventory){
  if(!plain(raw)||!Array.isArray(raw.members)||raw.members.some(x=>!own(x))||!sameRoster(raw.members,members))
    throw fail('Своя ротация привязана к этому составу из четырёх героев.')
  if(raw.baseId!==undefined&&raw.baseId!==''&&(typeof raw.baseId!=='string'||!/^[a-zA-Z0-9-]{1,90}$/.test(raw.baseId)))throw fail('Некорректный исходный сценарий.')
  const unmet=customBaseUnmetConstellations(inventory,members,raw.baseId)
  if(unmet.length)throw fail('Исходная ротация требует созвездия: '+unmet.map(({character,current,required})=>character+' C'+current+'→C'+required).join(', ')+'. Для своей независимой ротации выбери вариант без исходного сценария.')
  try{
   const body=validateRotationBody(raw.body,members)
   return {members:[...raw.members],baseId:raw.baseId||null,body}
  }catch(e){
   // Some existing trusted profiles use advanced native DSL constructs that
   // the deliberately restricted custom editor must not admit for arbitrary
   // input. Permit an exact no-op replay only when the requested ID, roster,
   // current inventory gates and full body match a server-owned profile.
   const candidate=typeof raw.body==='string'&&raw.body.length<=5000?raw.body.trim():null
   let exact=false
   if(typeof raw.baseId==='string'&&candidate){
     try{exact=startupSim.availableRotations(inventory,null,members).some(p=>p.id===raw.baseId&&p.body.trim()===candidate)}catch{}
   }
   if(exact||exactFurinaC6AuthoredBody(inventory,members,raw.baseId,raw.body))
     return {members:[...raw.members],baseId:raw.baseId,body:candidate,exactBaseOnly:true}
   throw fail(e.message)
  }
}
function findCustomBase(spec,profiles){
  // Legacy catalogs can expose the same ID for different behavior; exact bytes
  // must win over the first label match. Never run relaxed text on another base.
  const exact=profiles.find(p=>p.id===spec.baseId&&p.body.trim()===spec.body)
  return exact??(spec.exactBaseOnly?null:profiles.find(p=>p.id===spec.baseId))
}
function customProfile(spec,base,carry){
  if(base&&spec.body===base.body.trim())return {...base,kind:'custom',baseId:base.id,label:'Моя ротация'}
  if(spec.exactBaseOnly)return null
  // Exact replay above retains every authored policy. A changed final action
  // must not inherit a wait verified for an entirely different projectile.
  // An explicit end wait in the edited script also supersedes a hidden one.
  const explicitEndWait=/(?:^|[;}])\s*wait\(\s*\d+\s*\);\s*$/.test(spec.body)
  const oldAudited=base&&verifiedTerminalFrames(base)
  const keepsTail=!explicitEndWait&&(!oldAudited||verifiedTerminalFrames({...base,body:spec.body})===oldAudited)
  return {id:'custom-local',baseId:spec.baseId,label:'Моя ротация',kind:'custom',body:spec.body,
    active:base?.active??carry.toLowerCase(),members:base?.members??spec.members,distance:base?.distance,settleFrames:keepsTail?base?.settleFrames:undefined,
    customTail:keepsTail?editedNeferTail(base,spec.body):undefined}
}
export function validateInput(b) {
  if (!plain(b) || !plain(b.inventory) || !Array.isArray(b.inventory.characters) ||
      !Array.isArray(b.inventory.artifacts) || !Array.isArray(b.inventory.weapons))
    throw fail('Нужен экспорт GOOD с персонажами, оружием и артефактами.')
  if (b.inventory.characters.length > 400 || b.inventory.weapons.length > 2500 || b.inventory.artifacts.length > 12000)
    throw fail('В экспорте слишком много записей.')
  if (!own(b.carry)) throw fail('Выбери основного персонажа.')
  const locked = toKeys(b.locked,4,'закреплённые герои').filter(x=>x!==b.carry)
  if (locked.length > 3) throw fail('Можно закрепить не больше трёх союзников.')
  let canonicalCharacters
  try{
    canonicalCharacters=indexGoodCharacters(b.inventory.characters)
    for(const row of canonicalCharacters.values()){
      const issue=characterInputIssue(row)
      if(issue)throw Error(issue)
    }
    // Every consumer sees the same physical identity map, including searches
    // with the artifact-level filter disabled and duplicate IDs on unselected items.
    indexOwnedPhysicalItems(b.inventory.weapons,'weapon')
    indexOwnedPhysicalItems(b.inventory.artifacts,'artifact')
  }catch(err){throw fail(err.message)}
  const inventory=travelerTrainingInventory(b.inventory,canonicalCharacters)
  const ownedKeys=new Set(inventory.characters.map(x=>x.key))
  if (!ownedKeys.has(b.carry)) throw fail('Основного персонажа нет в инвентаре.')
  if ([b.carry,...locked].filter(x=>ENGINE_TRAVELERS.includes(x)).length>1)
    throw fail('В отряде может быть только одна стихия Путешественника.')
  // Exclude only roster composition, never strip inventory rows by location.
  // Ignore saved exclusions for characters not present in this particular GOOD.
  const excluded = toKeys(b.excluded,400,'исключённые герои').filter(key=>ownedKeys.has(key))
  if (excluded.includes(b.carry)) throw fail('Основной персонаж исключён. Убери его из списка «Исключить из отряда» или выбери другого.')
  if (locked.some(key=>excluded.includes(key))) throw fail('Закреплённый союзник исключён. Убери его из списка «Исключить из отряда» или освободи его слот.')
  if (locked.some(x=>!ownedKeys.has(x))) throw fail('Один из закреплённых персонажей не найден в инвентаре.')
  const mode = b.mode==='gear' ? 'gear':'search'
  if (mode==='gear' && locked.length!==3) throw fail('Для готового отряда нужно выбрать трёх союзников.')
  const rounds = integer(b.rounds,2,2,6)
  const limit = b.limit===undefined?null:integer(b.limit,8,1,15)
  const targetLevel=b.targetLevel??100, resistancePct=b.targetResistancePct??10
  if(!Number.isInteger(targetLevel)||targetLevel<1||targetLevel>120)throw fail('Уровень цели: целое число от 1 до 120.')
  if(!Number.isFinite(resistancePct)||resistancePct< -100||resistancePct>100)throw fail('Сопротивление цели: от −100% до 100%.')
  const targetResistance=resistancePct/100
  const objective=b.objective??'peak'
  if(!['average','peak'].includes(objective))throw fail('Неизвестная цель оптимизации DPS.')
  if(b.customRotation!==undefined&&mode!=='gear')throw fail('Своя ротация работает только для выбранного фиксированного отряда.')
  const rotation=b.customRotation===undefined?null:customRotation(b.customRotation,[b.carry,...locked],inventory)
  // Ignore the old top-level checkbox flag even if a cached client sends it.
  // Deliberate API-only item locking remains a separate policy for integrators.
  const respectLocks=!!plain(b.gearPolicy)&&b.gearPolicy.respectLocks===true
  return {inventory,carry:b.carry,locked,excluded,mode,rounds,limit,objective,customRotation:rotation,respectLocks,compareEquipped:b.compareEquipped===true,rvPrior:b.rvPrior!==false,artifactLevelFilter:b.artifactLevelFilter!==false,
    targetLevel,targetResistance,weaponTypes:plain(b.weaponTypes)?b.weaponTypes:undefined,maxTeams:null,freezable:typeof b.freezable==='boolean'?b.freezable:true}
}
async function parallel(list,pool,fn){
  const max=logicalWorkerLimit(pool)
  return runSearchQueue(list,max,fn,{currentLimit:()=>searchWorkerLimit(max)})
}
const [startupTeams,startupGear,startupRotations,startupSim] = await Promise.all(
  ['team-search','gear-search','rotation-profiles','sim-adapter'].map(x=>import(new URL(x+'.mjs',core))))
function loadModules() {
  return {teams:startupTeams,gear:startupGear,rotations:startupRotations,sim:startupSim}
}
// The strict-capable local engine can certify every final iteration. Older
// compatible engines retain their existing sample-only contract, explicitly labelled.
const nativeRoundProofAvailable=async (sim,executable)=>Boolean(executable&&await sim?.hasNativeRoundProof?.(executable))
export async function runArtifactReroll(raw,deps={}){
  if(!plain(raw)||!Array.isArray(raw.members)||raw.members.length!==4||raw.members.some(x=>!own(x))||raw.carry!==raw.members[0]||new Set(raw.members).size!==4)
    throw fail('Сначала выбери сохранённый результат с полным отрядом.')
  const options=validateRerollOptions(raw,raw.members)
  const rounds=raw.rounds??2
  if(!Number.isInteger(rounds)||rounds<2||rounds>6)throw fail('Доступны от 2 до 6 кругов.')
  const b=validateInput({...raw,mode:'gear',objective:'average',locked:raw.members.slice(1),excluded:[],rounds})
  if(!b.customRotation)throw fail('Не удалось прочитать выбранную ротацию.')
  const idOk=x=>typeof x==='string'&&x.length>0&&x.length<=200&&!/[\u0000-\u001F]/.test(x)
  if(!plain(raw.loadout)||Object.keys(raw.loadout).length!==4)throw fail('Не получилось прочитать экипировку выбранного отряда.')
  const loadout=Object.create(null)
  for(const k of raw.members){
    const g=raw.loadout[k]
    if(!plain(g)||!idOk(g.weaponId)||!Array.isArray(g.artifactIds)||g.artifactIds.length!==5||g.artifactIds.some(x=>x!==null&&!idOk(x)))
      throw fail('Нужно оружие и список слотов артефактов для '+k+'.')
    loadout[k]={weaponId:g.weaponId,artifactIds:[...g.artifactIds]}
  }
  if(checkAssignment(loadout,raw.members,{allowPartial:true}).length)throw fail('Один предмет назначен дважды.')
  const {sim}=deps.modules??await loadModules(),executable=deps.executable
  if(!executable||!await nativeRoundProofAvailable(sim,executable)||!await sim.supportsSeed?.(executable))throw fail('Нет совместимого движка для проверки всех прогонов.',503)
  const memory=()=>{if(sim.hasMemoryReserve?.()===false)throw fail(sim.MEMORY_PRESSURE??'Недостаточно свободной памяти.',503)}
  memory()
  const known=sim.availableRotations(b.inventory,loadout,raw.members)
  const selected=findCustomBase(b.customRotation,known),profile=customProfile(b.customRotation,selected,b.carry)
  if(!profile)throw fail('Исходная ротация недоступна для выбранной экипировки.')
  const seed=254123,meta={rounds,objective:'average',seed,nativeRoundProof:true,freezable:b.freezable,targetLevel:b.targetLevel,targetResistance:b.targetResistance,members:raw.members}
  const evaluate=async(inventory,gear)=>{
    memory()
    const result=await sim.simulateTeam({inventory,simMemo:sim.createSimulationMemo?.(inventory),loadout:gear,members:raw.members,profileId:profile.id,fixedProfile:profile,
      rounds,iterations:96,freezable:b.freezable,targetLevel:b.targetLevel,targetResistance:b.targetResistance,
      executable,seed,signal:deps.signal,timeoutMs:25000,audit:true,requireNativeRoundProof:true})
    if(result.resourceBlocked)throw fail(result.reason,503)
    return result
  }
  return evaluateArtifactReroll({inventory:b.inventory,loadout,members:raw.members,options,evaluate,signal:deps.signal,meta})
}

export async function runRotationReplay(raw,deps={}){
  if(!plain(raw)||!Array.isArray(raw.members)||raw.members.length!==4||raw.members.some(x=>!own(x))||raw.carry!==raw.members[0]||new Set(raw.members).size!==4)
    throw fail('Сначала выбери сохранённый результат с полным отрядом.')
  const rounds=raw.rounds??2
  if(!Number.isInteger(rounds)||rounds<2||rounds>6)throw fail('Для проверки своей ротации доступны от 2 до 6 кругов.')
  const b=validateInput({...raw,mode:'gear',locked:raw.members.slice(1),excluded:[],rounds})
  if(!b.customRotation)throw fail('Вставь команды своей ротации.')
  // Explicit GOOD IDs were validated above; a synthesized idless handle can
  // exceed the explicit length bound in a collision chain. Membership and
  // exact slot ownership remain enforced by native config construction.
  const idOk=(x)=>typeof x==='string'&&x.length>0&&x.length<=200&&!/[\u0000-\u001F]/.test(x)
  if(!plain(raw.loadout)||Object.keys(raw.loadout).length!==4)throw fail('Не получилось прочитать экипировку выбранного отряда.')
  const loadout=Object.create(null)
  for(const k of raw.members){
    const g=raw.loadout[k]
    if(!plain(g)||!idOk(g.weaponId)||!Array.isArray(g.artifactIds)||g.artifactIds.length!==5||g.artifactIds.some(x=>x!==null&&!idOk(x)))
      throw fail('Нужно оружие и список слотов артефактов для '+k+'.')
    loadout[k]={weaponId:g.weaponId,artifactIds:[...g.artifactIds]}
  }
  if(checkAssignment(loadout,raw.members,{allowPartial:true}).length)throw fail('Один предмет назначен дважды.')
  const {sim}=deps.modules??await loadModules()
  const simMemo=sim.createSimulationMemo?.(b.inventory)
  if(!deps.executable)throw fail('Локальный симулятор недоступен. Запусти полный оптимизатор.')
  const seeded=typeof sim.supportsSeed==='function'&&await sim.supportsSeed(deps.executable)?254123:undefined
  const requireNativeRoundProof=await nativeRoundProofAvailable(sim,deps.executable)
  // The HTTP server only grants this when it has exactly one request slot.
  // Ordinary optimizer search and parallel source-gear routes remain unchanged.
  const replayWorkers=deps.exclusiveNativeReplay===true&&requireNativeRoundProof&&seeded!==undefined&&
    typeof sim.supportsOrderedNativeWorkers==='function'&&await sim.supportsOrderedNativeWorkers(deps.executable)
    ?Math.min(4,searchWorkerLimit(deps.concurrency)):1
  const known=sim.availableRotations(b.inventory,loadout,raw.members)
  const selected=findCustomBase(b.customRotation,known)
  const profile=customProfile(b.customRotation,selected,b.carry)
  if(!profile)throw fail('Исходная ротация недоступна для выбранной экипировки. Выбери другой сценарий.')
  const go=async p=>{
   const result=await sim.simulateTeam({inventory:b.inventory,simMemo,loadout,members:raw.members,profileId:p.id,fixedProfile:p,rounds,
    iterations:96,freezable:b.freezable,targetLevel:b.targetLevel,targetResistance:b.targetResistance,
    executable:deps.executable,seed:seeded,signal:deps.signal,timeoutMs:25000,audit:true,requireNativeRoundProof,...(replayWorkers>1?{optimizerOrderedWorkers:replayWorkers}:{})})
   if(result.resourceBlocked)throw fail(result.reason,503)
   return result
  }
  const edited=await go(profile)
  const before=!selected?null:selected.body.trim()===profile.body.trim()?edited:await go(selected)
  return {custom:edited,reference:before,referenceLabel:selected?.label??null,rotation:profile,
    meta:{rounds,objective:b.objective,seed:seeded??null,nativeRoundProof:requireNativeRoundProof,freezable:b.freezable,targetLevel:b.targetLevel,targetResistance:b.targetResistance,members:raw.members}}
}
// Explicit, independent guide comparison on OWN gear; ordinary search, its
// additional rows, global ranking and saved history are entirely unchanged.
export async function runSourceGear(raw,deps={}){
 const allowed=new Set(['mode','carry','locked','excluded','guideId','inventory','rounds','objective','freezable','targetLevel','targetResistancePct','artifactLevelFilter','gearPolicy'])
 if(!plain(raw)||Object.keys(raw).some(k=>!allowed.has(k))||raw.mode!=='gear'||typeof raw.guideId!=='string')
   throw fail('Закрепи полный отряд и выбери готовый гайд.')
 const b=validateInput(raw), m=[b.carry,...b.locked],p=getConductProfile(raw.guideId,m,b.inventory)
 if(!p){
  const guide=conductChoices.find(c=>c.id===raw.guideId&&sameRoster(c.members,m))
  if(guide?.requiresConstellations?.Diona===6)throw fail('Для этого гайда требуется Диона C6.')
  throw fail('Этот гайд не относится к выбранному отряду.')
 }
 const {sim,gear,teams}=deps.modules??await loadModules(),executable=deps.executable
 if(!executable||!await nativeRoundProofAvailable(sim,executable)||!await sim.supportsSeed(executable))throw fail('Нет совместимого движка для проверки всех прогонов.',503)
 const memory=()=>{if(sim.hasMemoryReserve?.()===false)throw fail(sim.MEMORY_PRESSURE,503)}
 memory()
 // Reuse the guide's canonical damage dealer and actor order independently
 // of the selected support; the result envelope still records the selection.
 const canonical=p.members
 const team=teams.findTeams({characters:b.inventory.characters,carry:canonical[0],locked:canonical.slice(1),excluded:b.excluded,limit:Infinity}).teams.find(t=>sameRoster(t.members,canonical))
 const {gearInventory}=teamGearInventory(b.inventory,b.artifactLevelFilter)
 const ds=conductDrafts(gearInventory,canonical,gear.searchGear,{roles:team?.roles??{},borrow:true,respectLocks:b.respectLocks,
  characterWeaponTypes:sim.knownCharacterWeaponTypes,weaponTypes:{...b.weaponTypes,...sim.knownWeaponTypes}})
 const context={rounds:b.rounds,seed:254123,targetLevel:b.targetLevel,targetResistance:b.targetResistance}
 const simMemo=sim.createSimulationMemo?.(b.inventory)
 const simulate=async(profile,loadout)=>{
  memory()
  const result=await sim.simulateTeam({...context,inventory:b.inventory,members:canonical,loadout,simMemo,executable,profileId:profile.id,fixedProfile:profile,
   freezable:b.freezable,iterations:96,audit:true,requireNativeRoundProof:true,signal:deps.signal,timeoutMs:7500})
  if(result.resourceBlocked)throw fail(result.reason,503)
  return result
 }
 const output=await rankConductDrafts({profile:p,drafts:ds,members:m,objective:b.objective,context,simulate,signal:deps.signal})
 return {...output,guideId:p.id,objective:b.objective}
}
export async function runSearch(raw, deps={}) {
  const b=validateInput(raw)
  const rawScore=b.objective==='peak'?peakScore:meanScore
  const otherMetric=b.objective==='peak'?'average':'peak'
  const rawOtherScore=otherMetric==='average'?meanScore:peakScore
  const roleMemo=new WeakMap()
  const role=row=>{
    if(!row||meanScore(row)<0)return 'unmeasured'
    if(!roleMemo.has(row.simulation))roleMemo.set(row.simulation,mainDpsStatus(b.carry,row.members,row.simulation))
    return roleMemo.get(row.simulation)
  }
  const roleMean=row=>role(row)==='main'?meanScore(row):-1
  const rolePeak=row=>role(row)==='main'?peakScore(row):-1
  const score=b.objective==='peak'?rolePeak:roleMean
  const otherScore=otherMetric==='average'?roleMean:rolePeak
  const alternateOrder=(a,b)=>otherScore(b)-otherScore(a)||b.heuristicScore-a.heuristicScore
  const progress=(stage,done,total,plan)=>{deps.signal?.throwIfAborted();deps.onProgress?.({stage,done,total,plan})}
  const track=async (stage,values,pool,fn,plan)=>{
     let done=0
     progress(stage,0,values.length,plan)
     return parallel(values,pool,async (v,i)=>{deps.signal?.throwIfAborted();const x=await fn(v,i);progress(stage,++done,values.length);return x})
  }
  progress('roster',0,1)
  const sortRows=(a,b)=>score(b)-score(a)||b.heuristicScore-a.heuristicScore
  const sortConfirmedCandidates=(a,b)=>score(b)-score(a)||roleMean(b)-roleMean(a)||rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a)||b.heuristicScore-a.heuristicScore
  const sortAlternateCandidates=(a,b)=>otherScore(b)-otherScore(a)||roleMean(b)-roleMean(a)||rawOtherScore(b)-rawOtherScore(a)||meanScore(b)-meanScore(a)||b.heuristicScore-a.heuristicScore
  const {teams,gear,rotations,sim}=deps.modules ?? await loadModules()
  const gearPreparation=new WeakMap()
  const {gearInventory,excluded:excludedArtifacts}=teamGearInventory(b.inventory,b.artifactLevelFilter)
  const searchGearPrepared=(inventory,members,opts)=>gear.searchGear(inventory,members,{...opts,_gearPreparation:gearPreparation})
  const simMemo=sim.createSimulationMemo?.(b.inventory)
  // This scenario reserves the real R5 signature for a selected Traveler.
  // No R5 in the import? Keep the ordinary owned-weapon search, never mint/refine a sword.
  const travelerSignature=ENGINE_TRAVELERS.includes(b.carry)
    ?[...indexOwnedPhysicalItems(b.inventory.weapons,'weapon')].filter(([,w])=>
        w.key==='ExaiphanesBlade'&&w.refinement===5&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&!samePhysicalOwner(w.location,b.carry)))
      .sort(([,a],[,z])=>z.level-a.level||z.ascension-a.ascension)[0]
    :undefined
  const signatureId=travelerSignature?.[0]
  const usesTravelerSignature=assignments=>!signatureId||String(assignments?.[b.carry]?.weaponId)===signatureId
  const list=teams.findTeams({characters:b.inventory.characters,carry:b.carry,locked:b.locked,excluded:b.excluded,limit:Infinity})
  let roster=list
  if(b.customRotation){
    const members=[b.carry,...b.locked]
    if(typeof sim.supportedEngineRoster==='function'&&!sim.supportedEngineRoster(members))
      throw fail('Для своей ротации нужны четыре героя, которых моделирует локальный движок. Путешественник может быть только один.')
    // A fixed user-authored team is allowed even when no compatible ready-made
    // composition exists. The user's script, never a guessed automatic one, is its candidate.
    if(!list.teams.some(t=>sameRoster(t.members,members)))roster={
      ...list,teams:[{members,roles:{},archetype:'custom',priority:0}],warnings:[]
    }
  }
  const warnings=[...roster.warnings??[]], noProfile=[], noGear=[]
  const supportedTeams=roster.teams.filter(team=>{
    const supported=(b.customRotation&&sameRoster(b.customRotation.members,team.members))||
      typeof sim.hasRunnableRotation!=='function'||sim.hasRunnableRotation(b.inventory,team.members)
    if(!supported)noProfile.push(team)
    return supported
  })
  progress('roster',1,1,{gear:supportedTeams.length})
  const executable=deps.executable
  if(executable&&sim.hasMemoryReserve?.()===false)throw fail(sim.MEMORY_PRESSURE,503)
  const fixedSeed=executable&&typeof sim.supportsSeed==='function'&&await sim.supportsSeed(executable)?254123:undefined
  const strictFinalEvidence=await nativeRoundProofAvailable(sim,executable)
  const sweepContext={seed:fixedSeed,rounds:b.rounds,targetLevel:b.targetLevel,targetResistance:b.targetResistance}
  const inactiveDeepwood=row=>row.members.filter(k=>row.assignments?.[k]?.uncreditedSet==='DeepwoodMemories').length
  const findDeepwoodTiePeer=(row,peers,iterations)=>{
    const inactive=inactiveDeepwood(row)
    if(!inactive||!fixedSeed||row.simulation?.seed!==fixedSeed||row.simulation.iterations!==iterations||roleMean(row)<0||rolePeak(row)<0)
      return undefined
    return peers.find(alt=>alt!==row&&alt.simulation?.seed===fixedSeed&&alt.simulation.iterations===iterations&&
      roleMean(alt)===roleMean(row)&&rolePeak(alt)===rolePeak(row)&&inactiveDeepwood(alt)<inactive&&
      sameRoster(alt.members,row.members)&&profileKey(alt.rotation)===profileKey(row.rotation))
  }
  const worn=readEquipped(b.inventory,uniq(supportedTeams.flatMap(t=>t.members)))
  // Keep the worn anchor exact. If any of its five pieces are ineligible, it
  // is unavailable, not a modified/partial "currently equipped" comparison.
  for(const [member,assignment] of Object.entries(worn.assignments)){
    const below=assignment.artifactIds.flatMap((id,i)=>excludedArtifacts.has(id)?
      [{kind:'artifact-below-team-minimum',member,slot:EQUIPPED_SLOTS[i],id,minimum:excludedArtifacts.get(id)}]:[])
    if(below.length){worn.issues.push(...below);delete worn.assignments[member]}
  }
  const perTeam=[]
  let gearCount=0,gearDone=0
  progress('gear',0,supportedTeams.length)
  for(const team of supportedTeams){
    // Let localhost polling/cancellation run between CPU-bound team gear searches.
    await new Promise(resolve=>setImmediate(resolve));progress('gear',gearDone,supportedTeams.length)
    const profile=furinaC6PlungeGear(b.inventory,team.members)??furinaCandaceStudyGear(b.inventory,team.members)??budgetCoreDpsGear(b.carry)??additionalMainDpsGear(b.carry)??expandedPersonalGear(team.members)
    const options={roles:team.roles,limit:6,maxBuilds:6,teamBuilds:6,respectLocks:b.respectLocks,
      // Keep the original Guard gear beam and its refinements as controls.
      // Source-derived ATK/ER Guard candidates below are additive, not a replacement.
      ...(team.members[0]!=='Danica'&&team.members.includes('Danica')?{_danicaLegacyGuard:true}:{}),
      weaponTypes:RV_PROBE_CARRIES.includes(b.carry)?b.weaponTypes:{...b.weaponTypes,...sim.knownWeaponTypes},
      characterWeaponTypes:sim.knownCharacterWeaponTypes,borrow:true,
      ...(signatureId?{fixedWeapons:{[b.carry]:signatureId}}:{}),
      ...(b.carry==='Mona'?{profiles:{Mona:monaMainGear(team.members)}}:b.carry==='Columbina'?{profiles:{Columbina:columbinaMainGear(team.members)}}:profile?{profiles:{[b.carry]:profile}}:{})}
    let {builds,diagnostics}=searchGearPrepared(gearInventory,team.members,options)
    if(!builds.length){
      // A strict role's preferred mains are not the same thing as physical
      // legality. Retry on owned off-mains before marking the roster unavailable.
      const mains=Object.fromEntries(EQUIPPED_SLOTS.map(k=>[k,[]]))
      const fallback=searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,beamWidth:48,
        profiles:Object.fromEntries(team.members.map(k=>[k,{...options.profiles?.[k],mainStats:mains}]))})
      if(fallback.builds.length)({builds,diagnostics}=fallback)
      else {
        const budget=searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,beamWidth:48,allowPartialArtifacts:true,
          profiles:Object.fromEntries(team.members.map(k=>[k,{...options.profiles?.[k],mainStats:mains}]))})
        if(budget.builds.length)({builds,diagnostics}=budget)
      }
    }
    const equipped={assignments:Object.fromEntries(team.members.filter(k=>worn.assignments[k]).map(k=>[k,worn.assignments[k]])),
      issues:worn.issues.filter(x=>!x.member||team.members.includes(x.member))}
    equipped.available=equipped.issues.length===0
    const carry=equipped.assignments[b.carry], original=builds[0], carryDrafts=[]
    if(carry){
      if(original&&(!signatureId||String(carry.weaponId)===signatureId)){
        const mixed=withEquippedCarry(original.assignments,equipped,b.carry,team.members)
        if(mixed.available)carryDrafts.push({assignments:mixed.assignments,score:original.score,gearSource:'carry-worn'})
      }
      // If somebody else borrowed a worn item, re-optimize supports under hard
      // physical item locks. The manually equipped build must compete, not merely appear in a footnote.
      const fixed=searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:2,
        fixedArtifacts:{[b.carry]:Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,carry.artifactIds[i]]))},
        fixedWeapons:{[b.carry]:signatureId??carry.weaponId},profiles:{[b.carry]:{...options.profiles?.[b.carry],mainStats:Object.fromEntries(EQUIPPED_SLOTS.map(k=>[k,[]]))}}}).builds
      for(const z of fixed)carryDrafts.push({...z,gearSource:'carry-worn'})
    }
    const emDrafts=b.carry==='Nefer'
      ?searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:1,
         profiles:{Nefer:{weights:{eleMas:.46,critRate_:2.15,critDMG_:1.07},mainStats:{circlet:['eleMas','critRate_','critDMG_']}}}}).builds.map(x=>({...x,gearSource:'nefer-em'}))
      :[]
    // Keep stock builds and give Xiao an energy-ready challenger, not an artificial burst.
    const xiaoEnergy=b.carry==='Xiao'?searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:1,profiles:{...options.profiles,
      Xiao:{weights:{enerRech_:1.4},mainStats:{sands:['enerRech_','atk_']},softMains:true},
      ...(team.members.includes('Faruzan')?{Faruzan:{weights:{enerRech_:1.6},mainStats:{sands:['enerRech_']},softMains:true}}:{})
    }}).builds.map(x=>({...x,gearSource:'xiao-energy'})):[]
    // Keep a burst-ready challenger for Ayaka. Her usual ATK sands beam is
    // not an energy check. Test physical ER sands and, independently, the
    // owned Favonius Sword; neither draft gets special treatment in ranking.
    const ayakaFavonius=b.carry==='KamisatoAyaka'
      ?[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')].filter(([,w])=>
         w.key==='FavoniusSword'&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&!samePhysicalOwner(w.location,b.carry)))
        .sort(([,a],[,z])=>z.refinement-a.refinement||z.level-a.level||z.ascension-a.ascension)[0]?.[0]
      :undefined
    const ayakaHasErSands=b.carry==='KamisatoAyaka'&&gearInventory.artifacts.some(a=>
      a.slotKey==='sands'&&a.mainStatKey==='enerRech_'&&!(b.respectLocks&&a.lock&&!samePhysicalOwner(a.location,b.carry)))
    // The precise Escoffier/Rosaria catch rotation needs Furina's Q too.
    // Add one draft with physical ER sands reserved for BOTH burst users;
    // otherwise the generic beam can give Furina's only eligible sands away.
    const ayakaFurinaRecovery=ayakaHasErSands&&team.members.length===4&&
      ['KamisatoAyaka','Furina','Escoffier','Rosaria'].every(k=>team.members.includes(k))
    // Exact Charlotte/Furina/Kazuha guide: the 4-round source can require
    // ER across the whole roster, not only on Ayaka. Keep one legal owned
    // challenger without altering the guide's burst cadence.
    const ayakaCharlotteRecovery=executable&&!b.customRotation&&b.rounds>=4&&ayakaHasErSands&&team.members.length===4&&
      ['KamisatoAyaka','Charlotte','Furina','KaedeharaKazuha'].every(k=>team.members.includes(k))
    const ayakaCharlotteDraft=ayakaCharlotteRecovery?searchGearPrepared(gearInventory,team.members,{
      ...options,seedLayouts:false,maxBuilds:1,limit:1,teamBuilds:1,
      profiles:Object.fromEntries(team.members.map(c=>[c,{...options.profiles?.[c],
        weights:{...options.profiles?.[c]?.weights,enerRech_:Math.max(c==='KamisatoAyaka'?4:6,options.profiles?.[c]?.weights?.enerRech_??0)},
        mainStats:{...options.profiles?.[c]?.mainStats,sands:['enerRech_'],goblet:[],circlet:[]}}]))
    }).builds.slice(0,1).map(x=>({...x,gearSource:'ayaka-er-charlotte-team'})):[]
    const ayakaEnergy=[...(ayakaHasErSands?[{}]:[]),...(ayakaFavonius?[{id:ayakaFavonius}]:[]),
      ...(ayakaFurinaRecovery?[{furina:true}]:[])].flatMap(({id,furina})=>{
      const battery=team.members.find(x=>['Diona','Charlotte','Rosaria','Kaeya'].includes(x))
      const result=searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:1,beamWidth:28,
        ...(id?{fixedWeapons:{...options.fixedWeapons,KamisatoAyaka:id}}:{}),
        profiles:{...options.profiles,KamisatoAyaka:{...options.profiles?.KamisatoAyaka,
          weights:{enerRech_:id?2.0:2.8,critRate_:1.55,critDMG_:1.22,atk_:1.0},
          mainStats:{sands:ayakaHasErSands?['enerRech_']:['atk_','enerRech_'],goblet:['cryo_dmg_','atk_'],circlet:['critRate_','critDMG_','atk_']}},
          ...(battery?{[battery]:{...options.profiles?.[battery],weights:{enerRech_:2.1,critRate_:1.55}}}:{}),
          ...(furina?{Furina:{...options.profiles?.Furina,weights:{...options.profiles?.Furina?.weights,enerRech_:2.8},
            mainStats:{...options.profiles?.Furina?.mainStats,sands:['enerRech_']},softMains:false}}:{})}})
      return result.builds.slice(0,1).map(x=>({...x,gearSource:furina?'ayaka-er-furina':id?'ayaka-er-favonius':'ayaka-er-sands'}))
    })
    // When Odette and Cryo Traveler compete for the same owned sword, the
    // additive pre-score can give every candidate to Odette. Keep the normal
    // beam and run a single character-first challenger through real DPS.
    const travelerSword=!signatureId&&b.carry==='TravelerCryo'&&team.members.includes('Odette')
      ?[...indexOwnedPhysicalItems(b.inventory.weapons,'weapon')].filter(([,w])=>w.key==='ExaiphanesBlade'&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&!samePhysicalOwner(w.location,b.carry)))
        .sort(([,a],[,z])=>(z.level??0)-(a.level??0)||(z.refinement??0)-(a.refinement??0))[0]?.[0]:null
    const travelerSwordDraft=travelerSword&&!builds.some(x=>String(x.assignments.TravelerCryo?.weaponId)===travelerSword)
      ?searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:1,teamBuilds:1,
        fixedWeapons:{TravelerCryo:travelerSword}}).builds.slice(0,1).map(x=>({...x,gearSource:'traveler-carry-owned-sword'})):[]
    // The exact Geo double-Pyro route needs a real second Pyronado. The
    // stock gear beam can prefer an ATK/SP weapon even with ER sands. Keep
    // the stock candidates and reserve one real Favonius/ER draft for gcsim.
    const geoDoublePyro=b.carry==='TravelerGeo'&&team.members.length===4&&
      ['TravelerGeo','Xilonen','Bennett','Xiangling'].every(k=>team.members.includes(k))
    const ownedXianglingFav=geoDoublePyro
      ?[...indexOwnedPhysicalItems(b.inventory.weapons,'weapon')].filter(([,w])=>
          w.key==='FavoniusLance'&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&w.location!=='Xiangling'))
        .sort(([,a],[,z])=>z.level-a.level||z.refinement-a.refinement||z.ascension-a.ascension)[0]?.[0]
      :undefined
    const geoPyroEnergy=ownedXianglingFav
      ?searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:1,teamBuilds:1,
        fixedWeapons:{...options.fixedWeapons,Xiangling:ownedXianglingFav},
        profiles:{...options.profiles,Xiangling:{...options.profiles?.Xiangling,
          weights:{...options.profiles?.Xiangling?.weights,enerRech_:2.65},
          mainStats:{...options.profiles?.Xiangling?.mainStats,sands:['enerRech_','atk_']},softMains:true}}
      }).builds.slice(0,1).map(x=>({...x,gearSource:'geo-xiangling-favonius-energy'}))
      :[]
    const kept=equipped.available&&(!signatureId||String(carry?.weaponId)===signatureId)
      ?[{assignments:equipped.assignments,score:0,gearSource:'all-worn'}]:[]
    const neferLayouts=proposeNeferSupportLayouts(gearInventory,team.members,searchGearPrepared,{options,anchor:original?.assignments})
    const enCitlali=proposeCitlaliMeltEnergy(gearInventory,team.members,searchGearPrepared,{options,anchor:original?.assignments})
    const ittoEnergy=proposeIttoErSands(gearInventory,team.members,searchGearPrepared,{options,anchor:original?.assignments})
    // This exact C0-compatible construct source contains two subrotations
    // with hard Q casts. Ordinary gear proposals time out; actual owned
    // moderate-ER drafts passed 96x2/4 with no skill/energy wait. Reserve
    // this source-specific package independently of the normal shortlist.
    const chioriGeoEnergy=!b.customRotation&&sameRoster(team.members,['Chiori','Gorou','Zhongli','Albedo'])&&b.carry==='Chiori'
      ?searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:4,teamBuilds:4,
        profiles:Object.fromEntries(team.members.map(k=>[k,{...options.profiles?.[k],weights:{...options.profiles?.[k]?.weights,
          enerRech_:Math.max(2.5,options.profiles?.[k]?.weights?.enerRech_??0)}}]))}).builds.map(x=>({...x,gearSource:'chiori-geo-er'})):[]
    // This exact Alhaitham + Varesa source commits all four Bursts each
    // round. Ordinary drafts time out or wait illegally; a moderate ER
    // package on the actual owned pool passed both 96-trial horizons.
    const alhaithamVaresaEnergy=!b.customRotation&&b.carry==='Alhaitham'&&sameRoster(team.members,['Alhaitham','Nahida','Varesa','Fischl'])
      ?searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:4,teamBuilds:4,
        profiles:Object.fromEntries(team.members.map(k=>[k,{...options.profiles?.[k],weights:{...options.profiles?.[k]?.weights,
          enerRech_:Math.max(2.5,options.profiles?.[k]?.weights?.enerRech_??0)}}]))}).builds.map(x=>({...x,gearSource:'alhaitham-varesa-er'})):[]
    const kazuhaSourceAnchors=executable&&!b.customRotation&&b.carry==='KaedeharaKazuha'&&sameRoster(team.members,['KaedeharaKazuha','Faruzan','Furina','Escoffier'])&&
      sim.availableRotations?.(b.inventory,original?.assignments,team.members)?.some(p=>p.id===kazuhaSourceEnergyId)
      ?builds:[]
    const sigewinneSourceDrafts=executable&&!b.customRotation?
      proposeSigewinneSourceGear(gearInventory,team.members,searchGearPrepared,{options}):[]
    const nilouSourceDrafts=executable&&!b.customRotation?
      proposeNilouSourceGear(gearInventory,team.members,searchGearPrepared,{options}):[]
    // KQM Flins guide names Prospector's Shovel as the best freely craftable
    // option for Lunar-Charged. The exact Durin/Columbina/Ineffa profile
    // requires two mini bursts plus support bursts: simply promoting this ATK
    // weapon in the ordinary shortlist can remove the only ER-ready anchor.
    // Reserve a bounded, fixed-owned-shovel energy package without removing
    // any regular drafts; native DPS and required-burst gates decide.
    const flinsShovelOwned=executable&&!b.customRotation&&b.carry==='Flins'&&options.fixedWeapons?.Flins==null&&sameRoster(team.members,['Flins','Durin','Columbina','Ineffa'])
      ?[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')].filter(([,w])=>w.key==='ProspectorsShovel'&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&w.location!=='Flins')&&!(w.location&&w.location!=='Flins'&&(options.allowBorrow===false||options.protectedCharacters?.includes(w.location))))
        .sort(([,a],[,z])=>z.level-a.level||z.refinement-a.refinement||z.ascension-a.ascension)[0]?.[0]
      :undefined
    const flinsShovelDrafts=flinsShovelOwned?searchGearPrepared(gearInventory,team.members,{...options,seedLayouts:false,maxBuilds:3,teamBuilds:3,
      fixedWeapons:{...options.fixedWeapons,Flins:flinsShovelOwned},
      profiles:Object.fromEntries(team.members.map(k=>[k,{...options.profiles?.[k],weights:{enerRech_:k==='Ineffa'?2:7,...options.profiles?.[k]?.weights}}]))
    }).builds.map(x=>({...x,gearSource:'flins-shovel-er'})):[]
    const sethosDoubleBurstDrafts=executable&&!b.customRotation?
      proposeSethosDoubleBurstGear(gearInventory,team.members,searchGearPrepared,{options}):[]
    const sandroneDanicaDrafts=executable&&!b.customRotation?proposeSandroneDanicaGear(gearInventory,team.members,searchGearPrepared,{options}):[]
    const mityaSucroseDrafts=executable&&!b.customRotation?proposeMityaSucroseGear(gearInventory,team.members,searchGearPrepared,{options}):[]
    const wrioMityaDrafts=executable&&!b.customRotation?proposeWrioMityaGear(gearInventory,team.members,searchGearPrepared,{options}):[]
    const cynoMityaDrafts=executable&&!b.customRotation?proposeCynoMityaGear(gearInventory,team.members,searchGearPrepared,{options}):[]
    const candidates=[...neferLayouts,original&&{...original,gearSource:'search'},...sigewinneSourceDrafts,...nilouSourceDrafts,...sandroneDanicaDrafts,...mityaSucroseDrafts,...wrioMityaDrafts,...cynoMityaDrafts,...sethosDoubleBurstDrafts,...flinsShovelDrafts,...enCitlali,...ayakaEnergy,...ayakaCharlotteDraft,...ittoEnergy,...chioriGeoEnergy,...alhaithamVaresaEnergy,geoPyroEnergy[0],carryDrafts[0],emDrafts[0],
      ...kept,...carryDrafts.slice(1,2),...builds.slice(1,6).map(z=>({...z,gearSource:'search'})),...xiaoEnergy,...travelerSwordDraft].filter(Boolean)
    // Keep the ordinary shortlist anchor at index 0 when it is not the exact same physical draft.
    const anchorIndex=candidates.findIndex(z=>z.gearSource==='search'&&z.assignments===original?.assignments)
    if(anchorIndex>0&&!neferLayouts.some(z=>gearKey(z.assignments,team.members)===gearKey(original.assignments,team.members)))
      candidates.unshift(...candidates.splice(anchorIndex,1))
    const uniqueBuilds=new Set()
    const finalists=candidates.filter(z=>{
      if(!usesTravelerSignature(z.assignments))return false
      const k=gearKey(z.assignments,team.members)
      if(uniqueBuilds.has(k))return false
      uniqueBuilds.add(k);return true
    })
    gearCount+=finalists.length
    progress('gear',++gearDone,supportedTeams.length)
    if(!finalists.length) {
      noGear.push(team)
      const info = Array.isArray(diagnostics)?diagnostics.filter(x=>typeof x==='string').slice(0,2):[]
      warnings.push('Не нашлось подходящей экипировки: '+team.members.join(' / ')+(info.length?' ('+info.join('; ')+')':''))
      continue
    }
    const supportErDraft=executable&&b.carry==='Flins'&&team.members.length===4&&flinsAinoSupports.every(k=>team.members.includes(k))
      ?proposeSameSetSupportErSands(gearInventory,team.members,flinsAinoSupports,searchGearPrepared,{options,anchor:original?.assignments})
      :null
    const ittoSoloGeoEnergy=executable&&!b.customRotation?proposeIttoSoloGeoEnergy(gearInventory,team.members,searchGearPrepared,{options,anchor:original?.assignments}):null
    const ittoDoubleHydroEnergy=executable?proposeIttoDoubleHydroErSands(gearInventory,team.members,searchGearPrepared,{options,anchor:original?.assignments}):null
    // This exact source starts Oz with Fischl's hard Q. Try one owned ER
    // sands without changing a support script, set bonuses, or other gear.
    const chascaFischlEnergy=executable&&!b.customRotation&&b.carry==='Chasca'&&
      sameRoster(team.members,['Chasca','Fischl','Furina','Nicole'])
      ?proposeSameSetSupportErSands(gearInventory,team.members,['Fischl'],searchGearPrepared,{options,anchor:original?.assignments}):null
    const barbaraEnergy=executable&&!b.customRotation&&b.carry==='Barbara'
      ?proposeBarbaraNilouEnergy(gearInventory,team.members,searchGearPrepared,gear.proposeFavoniusCritNeighbors,options,original?.assignments):null
    const supportErComparison=supportErDraft?{draft:supportErDraft,profile:flinsAinoErProfile,source:flinsAinoErSource}:
      ittoSoloGeoEnergy?{draft:ittoSoloGeoEnergy,profile:'source-fLrTRLChLRwb',source:'itto-solo-geo-er-sands'}:
      ittoDoubleHydroEnergy?{draft:ittoDoubleHydroEnergy,profile:ittoDoubleHydroEnergyProfile,source:ittoDoubleHydroEnergySource}:
      chascaFischlEnergy?{draft:chascaFischlEnergy,profile:'source-C8HbCMkfj9mg-support-q-ready',source:'chasca-fischl-er-sands'}:
      barbaraEnergy?{draft:barbaraEnergy,profile:barbaraNilouSource,source:'barbara-nilou-favonius-energy'}:null
    perTeam.push({team,builds:finalists,equipped,options,supportErComparison,kazuhaSourceAnchors,favoniusBaseKey:executable&&original&&gear.proposeFavoniusCritNeighbors
      ?gearKey(original.assignments,team.members):null})
  }
  const screen=[],preview=[],runnableWithGear=new Set()
  const perRosterScreen=integer(deps.screenPerRoster,16,8,48)
  let proposedTrials=0
  const rosterKey=x=>[...x.members].sort().join('|')
  const wornByRoster=new Map(perTeam.map(x=>[rosterKey(x.team),x.equipped]))
  const favoniusControls=new Map()
  const favoniusSignature=(row,p)=>rosterKey(row)+'@'+gearKey(row.assignments,row.members)+'@'+profileKey(p)
  const couldTakeField=(p,member)=>{
    if(typeof p?.body!=='string'||/\b(?:def|fn|function)\b/.test(p.body))return true
    const names=[member.toLowerCase(),ENGINE_ACTORS[member],supportActorAliases[member]]
    if(ENGINE_TRAVELERS.includes(member))names.push('aether'+member.slice(8).toLowerCase(),'lumine'+member.slice(8).toLowerCase())
    // If an actor appears anywhere, including only an ambiguous Q or a
    // conditional, leave the exact simulation to decide. Never infer from DPS share.
    return names.filter(Boolean).some(name=>p.active===name||p.body.toLowerCase().split(/[^a-z0-9_]+/).includes(name))
  }
  const supportErComparisons=new Set()
  for(const {team,builds,options,supportErComparison,favoniusBaseKey} of perTeam){
    const requests=[],recoveryRequests=[]
    let candidateCount=0
    for(const [i,build] of builds.entries()){
      const row={...team,assignments:build.assignments,heuristicScore:build.score,gearSource:build.gearSource}
      const profiles=typeof sim.availableRotations==='function'
        ?sim.availableRotations(b.inventory,row.assignments,team.members)
        :rotations.getRotationProfiles(team.members).map(p=>({...p,kind:'curated'}))
      const crossed=profiles.filter(composed)
      const generated=profiles.filter(p=>p.kind==='generated'&&!composed(p))
      const curated=profiles.filter(p=>p.kind!=='generated'&&!composed(p))
      // First one measured candidate per roster, then cross-compare action orders.
      const mixed=i===0
        ? [generated[0],curated[0],...generated.slice(1),...curated.slice(1),...crossed]
        : [generated[0],curated[0],generated[1],curated[1],crossed.length?crossed[(i-1)%crossed.length]:null]
      const typed=b.customRotation&&sameRoster(b.customRotation.members,team.members)
        ?customProfile(b.customRotation,findCustomBase(b.customRotation,profiles),b.carry):null
      const unique=new Set()
      // A user's script only competes in its own fixed roster; each legal
      // equipment option adds one actual simulation of that script.
      // Common script for the focused Nefer A/B. Include it even when the
      // normal per-build shortlist prefers a different rotation.
      const layoutRotation=isNeferLayout(row)?profiles.find(p=>p.id==='nefer-simple'):null
      const enPair=citlaliMeltNeedsQ(b.inventory,team.members)&&(i===0||isCitlaliMeltEnergyDraft(row))
        ?profiles.filter(p=>p.id===citlaliMeltCoreId(team.members)||p.id===citlaliMeltStrictId||p.id===citlaliMeltCatchId):[]
      const ittoPair=row.gearSource==='itto-er-sands'
        ?profiles.filter(p=>p.id.startsWith('generated-itto-gorou-albedo-diona')):[]
      const explicit=[...enPair,...ittoPair,...(layoutRotation?[layoutRotation]:[]),...mixed]
      const selected=(typed?[typed,...explicit]:explicit).filter(p=>p&&!unique.has(profileKey(p))&&unique.add(profileKey(p)))
      candidateCount+=selected.length
      if(executable){
        selected.forEach((p,j)=>requests.push({row,p,i,j}))
        // A source-backed ER recovery profile must compete on every
        // already-proposed physical loadout, not only the leading gear.
        for(const p of profiles.filter(allDraftRecovery))recoveryRequests.push({row,p,i,j:selected.length})
      }
    }
    if(candidateCount)runnableWithGear.add(rosterKey(team))
    else noProfile.push(team)
    // Budget is local to this roster: every roster with an executable script
    // gets the same opportunity. Spread early checks over different equipment
    // AND test multiple scripts on leading equipment.
    let pair, preserveER
    if(favoniusBaseKey){
      const base=requests.find(x=>x.j===0&&gearKey(x.row.assignments,team.members)===favoniusBaseKey)
      if(base){
        // One physical challenger per roster; compose single-piece changes
        // without duplicate gear. Each Fav owner with a possible window is
        // eligible, regardless of role or global roster rank.
        const nom=(loadout,onlyMember,includeEnergyPreserving=false)=>gear.proposeFavoniusCritNeighbors(
          gearInventory,team.members,loadout,{...options,onlyMember,includeEnergyPreserving,_gearPreparation:gearPreparation})
        const alternatives=nom(base.row.assignments,undefined,true).filter(v=>couldTakeField(base.p,v.member))
        const available=alternatives.filter(v=>!v.energyPreserving)
        let assignments=base.row.assignments
        for(const member of uniq(available.map(v=>v.member))){
          const choices=assignments===base.row.assignments?available.filter(v=>v.member===member):nom(assignments,member)
          const best=choices.sort((x,y)=>y.critRateGain-x.critRateGain)[0]
          if(best?.energyRechargeGain<0&&!preserveER){
            const balanced=alternatives.filter(v=>v.member===member&&v.energyRechargeGain>=0)
              .sort((x,y)=>y.critRateGain-x.critRateGain||y.energyRechargeGain-x.energyRechargeGain)[0]
            if(balanced&&usesTravelerSignature(balanced.assignments)&&
               !checkAssignment(balanced.assignments,team.members,{allowPartial:true}).length)
              preserveER={row:{...base.row,assignments:balanced.assignments,gearSource:'favonius-crit-er-reserved'},p:base.p,base}
          }
          if(best)assignments=best.assignments
        }
        if(assignments!==base.row.assignments&&usesTravelerSignature(assignments)&&
           !checkAssignment(assignments,team.members,{allowPartial:true}).length){
          const challenger={...base.row,assignments,gearSource:'favonius-crit-reserved'}
          const key=favoniusSignature(challenger,base.p)
          const existing=requests.find(x=>favoniusSignature(x.row,x.p)===key)
          const draft=existing??{row:challenger,p:base.p,i:builds.length,j:0}
          if(!existing)requests.push(draft)
          favoniusControls.set(key,{...base.row,rotation:base.p})
          pair={base,draft,add:Number(!existing)}
        }
      }
    }
    proposedTrials+=requests.length
    requests.sort((a,b)=>{
      const priority=x=>x.i<3&&x.j===0?x.i:x.j+2*x.i+4
      return priority(a)-priority(b)||a.i-b.i||a.j-b.j
    })
    const mandatory=reserveRotationCoverage(requests)
    for(const row of requests.filter(x=>citlaliMeltNeedsQ(b.inventory,team.members)&&(x.i===0||isCitlaliMeltEnergyDraft(x.row))&&
      (x.p.id===citlaliMeltCoreId(team.members)||x.p.id===citlaliMeltStrictId||x.p.id===citlaliMeltCatchId)))mandatory.add(row)
    if(b.carry==='KamisatoAyaka')for(const row of requests.filter(x=>
      x.row.gearSource?.startsWith('ayaka-er-')&&x.p.requiredBursts?.KamisatoAyaka>=1))mandatory.add(row)
    if(b.carry==='AratakiItto')for(const row of requests.filter(x=>
      x.row.gearSource==='itto-er-sands'&&x.p.requiredBursts?.AratakiItto===1))mandatory.add(row)
    if(pair){mandatory.add(pair.base);mandatory.add(pair.draft)}
    for(const id of flinsCompareIds){const comparison=requests.find(x=>x.p.id===id);if(comparison)mandatory.add(comparison)}
    const mixRows=requests.filter(x=>x.i===0&&composed(x.p))
    const comparisonRows=requests.filter(x=>isNeferLayout(x.row)&&x.p.id==='nefer-simple')
    for(const row of comparisonRows)mandatory.add(row)
    // A trial cap may limit gear/rotation combinations, not leave an
    // eligible rotation completely untried on the leading gear.
    const localBudget=Math.max(perRosterScreen+comparisonRows.length+(mixRows.length?Math.min(8,mixRows.length):0)+(pair?.add??0),mandatory.size)
    const ordinary=[...mandatory,...requests.filter(x=>!mandatory.has(x))].slice(0,localBudget)
    screen.push(...ordinary)
    const recovery=missingAllDraftRecovery(recoveryRequests,ordinary,x=>favoniusSignature(x.row,x.p))
    screen.push(...recovery)
    proposedTrials+=recovery.length
    if(preserveER){
      const key=favoniusSignature(preserveER.row,preserveER.p)
      const already=ordinary.some(x=>favoniusSignature(x.row,x.p)===key)
      // One extra physical match at most, without evicting existing search
      // or the higher-CR/lower-ER proposal. The simulator ranks both.
      if(!already){
        screen.push(preserveER)
        ++proposedTrials
      }
      favoniusControls.set(key,{...preserveER.base.row,rotation:preserveER.base.p})
    }
    // The exact audited hard-Q sources need dedicated support ER/CR/Favonius
    // candidates. These are extra native-screened drafts, no ordinary eviction.
    if(executable&&!b.customRotation&&['Arlecchino','Zhongli','Durin','Dehya'].includes(b.carry)&&typeof sim.availableRotations==='function'){
      const profiles=auditedFavoniusProfiles(team.members,sim.availableRotations(b.inventory,builds[0]?.assignments,team.members))
      for(const profile of profiles)for(const draft of proposeAuditedFavonius(gearInventory,team.members,profile,searchGearPrepared,{options})){
        if(!usesTravelerSignature(draft.assignments))continue
        const row={...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource}
        const key=favoniusSignature(row,profile)
        if(screen.some(x=>favoniusSignature(x.row,x.p)===key))continue
        screen.push({row,p:profile,i:builds.length,j:0});++proposedTrials;++gearCount
      }
    }
    // Audited exact rosters can need two distinct Favonius bows on supports.
    // Append legal independent ER candidates; never replace an ordinary result.
    const energySource=['Sandrone','Vesna','YumemizukiMizuki','Anastasya'].includes(b.carry)&&energyDraftSource(team.members)
    if(executable&&!b.customRotation&&energySource&&typeof sim.availableRotations==='function'){
      const p=sim.availableRotations(b.inventory,builds[0]?.assignments,team.members).find(r=>r.id===energySource)
      for(const draft of proposeExactOwnedEnergy(gearInventory,team.members,p,searchGearPrepared,{options:{...options,freezable:b.freezable}})){
        if(!usesTravelerSignature(draft.assignments))continue
        const row={...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource}
        const key=favoniusSignature(row,p)
        if(screen.some(x=>favoniusSignature(x.row,x.p)===key))continue
        screen.push({row,p,i:builds.length,j:0});++proposedTrials;++gearCount
      }
    }
    // Danica's released Guard profile must compete with, not replace, the
    // existing beam. At most two legal additional drafts, matched to an
    // authored rotation with mandatory Danica Q and fully native screened.
    if(executable&&!b.customRotation&&options._danicaLegacyGuard&&typeof sim.availableRotations==='function'){
      const drafts=searchGearPrepared(gearInventory,team.members,{...options,_danicaLegacyGuard:false,
        seedLayouts:false,maxBuilds:2,teamBuilds:2}).builds
      for(const draft of drafts){
        if(!usesTravelerSignature(draft.assignments)||checkAssignment(draft.assignments,team.members,{allowPartial:true}).length)continue
        const profiles=sim.availableRotations(b.inventory,draft.assignments,team.members)
          .filter(p=>p.kind!=='generated'&&p.requiredBursts?.Danica>=1)
        for(const p of profiles.slice(0,1)){
          const row={...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:'danica-guard-source-profile'}
          const key=favoniusSignature(row,p)
          if(screen.some(x=>favoniusSignature(x.row,x.p)===key))continue
          screen.push({row,p,i:builds.length,j:0});++proposedTrials;++gearCount
        }
      }
    }
    // Reserve up to two independent all-team ER drafts for the exact Xiao
    // source. Append after ordinary screening, never replace a normal slot.
    if(executable&&!b.customRotation&&b.carry==='Xiao'&&typeof sim.availableRotations==='function'&&sameRoster(team.members,['Xiao','Durin','Nicole','Xianyun'])){
      const profile=sim.availableRotations(b.inventory,builds[0]?.assignments,team.members).find(p=>p.id===xiaoTeamEnergyProfile)
      for(const draft of proposeXiaoTeamEnergy(gearInventory,team.members,profile,searchGearPrepared,{options})){
        if(!usesTravelerSignature(draft.assignments))continue
        const row={...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource}
        const key=favoniusSignature(row,profile)
        if(screen.some(x=>favoniusSignature(x.row,x.p)===key))continue
        screen.push({row,p:profile,i:builds.length,j:0});++proposedTrials;++gearCount
      }
    }
    // The exact Nahida/Jahoda recovery needs Yelan's physical ER sands.
    // Offer one independently budgeted draft, leaving every regular slot intact.
    if(executable&&!b.customRotation&&b.carry==='Nefer'&&
       sameRoster(team.members,['Nefer','Nahida','Yelan','Jahoda'])&&typeof sim.availableRotations==='function'){
      const erSands=new Set([...indexOwnedPhysicalItems(gearInventory.artifacts,'artifact')].filter(([,a])=>
        a.slotKey==='sands'&&a.mainStatKey==='enerRech_'&&!artifactDataIssue(a)&&
        !(b.respectLocks&&a.lock&&a.location!=='Yelan')).map(([id])=>id))
      if(erSands.size){
        const draft=searchGearPrepared(gearInventory,team.members,{...options,limit:1,maxBuilds:1,teamBuilds:1,seedLayouts:false,
          profiles:Object.fromEntries(team.members.map(k=>[k,{...options.profiles?.[k],
            weights:{...options.profiles?.[k]?.weights,enerRech_:k==='Nefer'?1.25:1.8},
            mainStats:{...options.profiles?.[k]?.mainStats,sands:['enerRech_','atk_','eleMas','def_','hp_']},softMains:true}]))
        }).builds[0]
        if(draft&&erSands.has(String(draft.assignments.Yelan?.artifactIds[EQUIPPED_SLOTS.indexOf('sands')]))&&
           !checkAssignment(draft.assignments,team.members).length){
          const p=sim.availableRotations(b.inventory,draft.assignments,team.members).find(p=>
            p.id==='generated-nefer-standard-yelan-tail-catch'&&p.requiredBursts?.Yelan===1)
          const key=gearKey(draft.assignments,team.members)
          if(p&&!ordinary.some(x=>gearKey(x.row.assignments,team.members)===key&&profileKey(x.p)===profileKey(p))){
            screen.push({row:{...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:'nefer-yelan-tail-er'},p})
            ++proposedTrials
            if(!builds.some(x=>gearKey(x.assignments,team.members)===key))++gearCount
          }
        }
      }
    }
    // Verified source without Danica: screen owned Alyosha-ER candidates for
    // either the original carry or an exact selected-support view.
    if(executable&&!b.customRotation&&honorNoDanicaRoster(team.members)&&typeof sim.availableRotations==='function'){
      const id='source-'+honorNoDanicaId
      const p=sim.availableRotations(b.inventory,builds[0]?.assignments,team.members).find(r=>r.id===id||stellarSupportOrigin(r)?.sourceId===id)
      if(p)for(const draft of proposeHonorNoDanicaEnergy(gearInventory,team.members,searchGearPrepared,{options})){
        if(!usesTravelerSignature(draft.assignments))continue
        const row={...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource}
        const key=favoniusSignature(row,p)
        if(screen.some(x=>favoniusSignature(x.row,x.p)===key))continue
        screen.push({row,p,i:builds.length,j:0});++proposedTrials;++gearCount
      }
    }
    // These exact support views retain the source's actual carry
    // for owned gear drafting. Add independent screens, preserving the
    // selected support, original action order, and ordinary shortlist.
    if(executable&&!b.customRotation&&(['Nicole','Xilonen','Anastasya','Odette','Vodyanitsa','Valeriy','Danica','Alyosha','YaeMiko','TravelerCryo','Diona'].includes(b.carry)||stellarSupportGearSources(team.members).length>0)&&typeof sim.availableRotations==='function'){
      for(const draft of proposeSelectedSupportSourceGear(gearInventory,team.members,searchGearPrepared,{options})){
        if(!usesTravelerSignature(draft.assignments))continue
        const p=sim.availableRotations(b.inventory,draft.assignments,team.members).find(p=>p.id===draft.sourceId)
        const row={...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource}
        if(p&&!screen.some(x=>favoniusSignature(x.row,x.p)===favoniusSignature(row,p))){
          screen.push({row,p});++proposedTrials
          if(!builds.some(x=>gearKey(x.assignments,team.members)===gearKey(draft.assignments,team.members)))++gearCount
        }
      }
    }
    // Independently budget the source-backed Navia/Bennett weapon pair,
    // preserving the ordinary screen and all existing physical constraints.
    if(executable&&!b.customRotation&&b.carry==='Navia'){
      const drafts=proposeNaviaSourceGear(gearInventory,team.members,searchGearPrepared,{options})
      for(const draft of drafts){
        if(!usesTravelerSignature(draft.assignments))continue
        const p=sim.availableRotations(b.inventory,draft.assignments,team.members).find(p=>p.id===naviaSourceGearId)
        if(p&&!ordinary.some(x=>gearKey(x.row.assignments,team.members)===gearKey(draft.assignments,team.members)&&profileKey(x.p)===profileKey(p))){
          screen.push({row:{...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource},p})
          ++proposedTrials
          if(!builds.some(x=>gearKey(x.assignments,team.members)===gearKey(draft.assignments,team.members)))++gearCount
        }
      }
    }
    if(supportErComparison){
      const {draft,profile,source}=supportErComparison
      const assignments=draft.assignments
      const p=sim.availableRotations?.(b.inventory,assignments,team.members).find(p=>p.id===profile)
      if(p){
        const key=gearKey(assignments,team.members)+'@'+profileKey(p)
        supportErComparisons.add(rosterKey(team)+'@'+key)
        // Reserve just one exact source comparison outside the ordinary cap.
        if(!ordinary.some(x=>gearKey(x.row.assignments,team.members)+'@'+profileKey(x.p)===key)){
          screen.push({row:{...team,assignments,heuristicScore:draft.score,gearSource:source},p})
          proposedTrials++
          if(!builds.some(x=>gearKey(x.assignments,team.members)===gearKey(assignments,team.members)))gearCount++
        }
      }
    }
    if(!executable||!candidateCount) preview.push({...team,assignments:builds[0].assignments,
      heuristicScore:builds[0].score,simulation:{supported:false,reason:!executable
        ?'Симулятор не подключён.':'Нет подходящего модуля ротации для одного или нескольких героев.'}})
  }
  const fan=boundedWorkers(deps.concurrency)
  const simCall=async ({row,p},iterations,rollProbe,forceAudit=false)=>{
    try {
      const result=await sim.simulateTeam({
        inventory:b.inventory,simMemo,loadout:row.assignments,members:row.members,profileId:p.id,fixedProfile:p,optimizerAppSample:!b.customRotation,rounds:b.rounds,iterations,freezable:b.freezable,targetLevel:b.targetLevel,targetResistance:b.targetResistance,
        executable,seed:fixedSeed,signal:deps.signal,resultCache:deps.simulationResultCache,
        // A source script optimized for another inventory may wait for
        // energy/cooldown that this one cannot provide. Try other evidence
        // within the roster rather than let one script monopolize the PC.
        timeoutMs:p.id?.startsWith('source-')?(iterations>=96?7500:3200):25000,audit:forceAudit||iterations>=96,requireNativeRoundProof:strictFinalEvidence&&iterations>=96,rollProbe
      })
      if(result.resourceBlocked)throw fail(result.reason,503)
      return {...row,rotation:p,simulation:result}
    } catch(e) {if(e.status)throw e;return {...row,rotation:p,simulation:{supported:false,reason:'Не удалось завершить симуляцию.'}}}
  }
  const expectedConfirm=executable?runnableWithGear.size:0
  const plan={rv:b.rvPrior&&fixedSeed?20:0,rvCheck:b.rvPrior&&fixedSeed?2*Math.min(16,perTeam.length):0,supportGear:b.carry==='Skirk'?Math.min(3,perTeam.filter(x=>x.team.members.includes('Mona')).length):0,
       supportCheck:b.carry==='Skirk'?Math.min(24,perTeam.filter(x=>x.team.members.includes('Mona')).length*8):0,
       rvGear:b.rvPrior&&fixedSeed?2*Math.min(16,perTeam.length):0,
       confirm:expectedConfirm,comparison:b.compareEquipped?Math.min(b.limit??8,perTeam.length):0}
  const prelim=await track('screen',screen,fan,x=>simCall(x,24),plan)
  // Ganyu's exact source can jam on 4-round energy even when another
  // physically owned bow completes it. Keep the original failure and
  // test bounded weapon-only alternatives on the same source sequence.
  if(executable&&!b.customRotation&&b.rounds>2&&b.carry==='Ganyu'){
    const recoveryPlan=perTeam.find(x=>sameRoster(x.team.members,['Ganyu','Furina','Escoffier','Citlali']))
    const exact='source-FwHCB8KH9qdp-support-q-ready'
    if(recoveryPlan&&!prelim.some(r=>rosterKey(r)===rosterKey(recoveryPlan.team)&&r.simulation?.supported)){
      const attempts=prelim.filter(r=>rosterKey(r)===rosterKey(recoveryPlan.team)&&r.rotation?.id===exact)
      const seen=new Set(), drafts=[], draftCap=24
      for(const anchor of attempts){
        if(drafts.length>=draftCap)break
        const occupied=new Set(anchor.members.map(k=>String(anchor.assignments[k].weaponId)))
        const favInventory={...gearInventory,weapons:[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')].filter(([id,w])=>occupied.has(id)||w.key==='FavoniusWarbow').map(([id,w])=>({...w,id}))}
        const opts={options:{...recoveryPlan.options,weaponTypes:sim.knownWeaponTypes,characterWeaponTypes:sim.knownCharacterWeaponTypes},seen:new Set(),limit:3}
        for(const proposed of [...proposeCarryWeaponDiversity(gearInventory,anchor,b.carry,opts),...proposeCarryWeaponDiversity(favInventory,anchor,b.carry,opts)]){
          const key=gearKey(proposed.assignments,recoveryPlan.team.members)
          if(drafts.length>=draftCap)break
          if(seen.has(key)||!usesTravelerSignature(proposed.assignments))continue
          seen.add(key)
          drafts.push({row:{...recoveryPlan.team,assignments:proposed.assignments,heuristicScore:proposed.score,gearSource:'ganyu-source-energy-weapon-recovery'},p:anchor.rotation})
        }
      }
      if(drafts.length){
        proposedTrials+=drafts.length
        const existingGear=new Set(screen.filter(x=>rosterKey(x.row)===rosterKey(recoveryPlan.team)).map(x=>gearKey(x.row.assignments,x.row.members)))
        for(const draft of drafts){
          const id=gearKey(draft.row.assignments,draft.row.members)
          if(!existingGear.has(id)){existingGear.add(id);gearCount++}
          screen.push(draft)
        }
        const rescued=await track('screen',drafts,fan,x=>simCall(x,24),{screen:drafts.length})
        prelim.push(...rescued)
      }
    }
  }

  // Exact Lyney source: replacing Fischl's physical Favonius bow by a damage
  // bow can make an otherwise executable roster stall on mandatory Bursts.
  // Recover only this failed roster, by a legal support-weapon swap and then
  // an optional carry bow challenger. Never relax the source or energy gate.
  if(executable&&!b.customRotation&&b.carry==='Lyney'){
    const recoveryPlan=perTeam.find(x=>sameRoster(x.team.members,['Lyney','Durin','Fischl','Bennett']))
    if(recoveryPlan&&!recoveryPlan.options.fixedWeapons?.Fischl&&!prelim.some(r=>rosterKey(r)===rosterKey(recoveryPlan.team)&&r.simulation?.supported)){
      const exact='source-wPkrNGTz7BnF', attempts=prelim.filter(r=>rosterKey(r)===rosterKey(recoveryPlan.team)&&r.rotation?.id===exact)
      const seen=new Set(attempts.map(r=>gearKey(r.assignments,r.members))), drafts=[],draftCap=24
      const add=(assignments,anchor)=>{
        if(drafts.length>=draftCap||!usesTravelerSignature(assignments)||checkAssignment(assignments,anchor.members).length)return
        const id=gearKey(assignments,anchor.members)
        if(seen.has(id))return
        seen.add(id);drafts.push({row:{...recoveryPlan.team,assignments,heuristicScore:anchor.heuristicScore,gearSource:'lyney-source-fischl-fav-recovery'},p:anchor.rotation})
      }
      for(const anchor of attempts){
        if(drafts.length>=draftCap)break
        const occupied=new Set(anchor.members.map(k=>String(anchor.assignments[k].weaponId)))
        const favInventory={...gearInventory,weapons:[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')].filter(([id,w])=>occupied.has(id)||w.key==='FavoniusWarbow').map(([id,w])=>({...w,id}))}
        const neighbors=proposeSupportWeaponNeighbors(favInventory,anchor.members,anchor.assignments,{weaponTypes:sim.knownWeaponTypes,characterWeaponTypes:sim.knownCharacterWeaponTypes,utilitySupports:['Fischl'],onlyMember:'Fischl',limit:3,respectLocks:recoveryPlan.options.respectLocks,allowBorrow:recoveryPlan.options.allowBorrow,protectedCharacters:recoveryPlan.options.protectedCharacters})
        for(const v of neighbors){
          if(v.assignments.Fischl.weapon.key!=='FavoniusWarbow')continue
          add(v.assignments,anchor)
          const changed={...anchor,assignments:v.assignments},now=new Set(anchor.members.map(k=>String(v.assignments[k].weaponId)))
          const skyInventory={...gearInventory,weapons:[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')].filter(([id,w])=>now.has(id)||w.key==='SkywardHarp').map(([id,w])=>({...w,id}))}
          const opts={options:{...recoveryPlan.options,weaponTypes:sim.knownWeaponTypes,characterWeaponTypes:sim.knownCharacterWeaponTypes},seen:new Set(),limit:3}
          for(const p of [...proposeCarryWeaponDiversity(skyInventory,changed,'Lyney',opts),...proposeCarryWeaponDiversity(gearInventory,changed,'Lyney',opts)])add(p.assignments,anchor)
        }
      }
      if(drafts.length){
        proposedTrials+=drafts.length
        const existingGear=new Set(screen.filter(x=>rosterKey(x.row)===rosterKey(recoveryPlan.team)).map(x=>gearKey(x.row.assignments,x.row.members)))
        for(const draft of drafts){const id=gearKey(draft.row.assignments,draft.row.members);if(!existingGear.has(id)){existingGear.add(id);gearCount++}screen.push(draft)}
        const rescued=await track('screen',drafts,fan,x=>simCall(x,24),{screen:drafts.length})
        prelim.push(...rescued)
      }
    }
  }

  // If this exact source-backed C6 Diona roster failed all ordinary screens,
  // preserve that failure and try the real owned Fav + ER-sands crossing.
  // One additive call, no changed rotation or relaxed mandatory Q.
  let neferYelanFavErScreened=0
  if(executable&&!b.customRotation&&b.carry==='Nefer'){
    const recoveryPlan=perTeam.find(x=>sameRoster(x.team.members,['Nefer','Lauma','Yelan','Diona']))
    if(recoveryPlan){
      const k=rosterKey(recoveryPlan.team)
      const rescue=proposeNeferYelanFavEr(gearInventory,prelim.filter(x=>rosterKey(x)===k),{options:recoveryPlan.options})
      if(rescue&&usesTravelerSignature(rescue.row.assignments)){
        const gear=gearKey(rescue.row.assignments,rescue.row.members),profile=profileKey(rescue.p)
        const sameGear=screen.filter(x=>rosterKey(x.row)===k&&gearKey(x.row.assignments,x.row.members)===gear)
        if(!sameGear.some(x=>profileKey(x.p)===profile)){
          if(!sameGear.length&&!recoveryPlan.builds.some(x=>gearKey(x.assignments,recoveryPlan.team.members)===gear))++gearCount
          ++proposedTrials
          screen.push(rescue)
          progress('screen',screen.length-1,screen.length)
          const measuredRescue=await simCall(rescue,24)
          prelim.push(measuredRescue)
          neferYelanFavErScreened++
          progress('screen',screen.length,screen.length)
        }
      }
    }
  }
  // Independently recover an exact curated source only when every ordinary
  // screen of that source on this roster failed a mandatory Burst for an
  // established energy reason. Other (possibly Q-optional/generated)
  // profiles remain untouched and cannot conceal this missing source.
  let requiredBurstRecoveryScreened=0,requiredBurstRecoveryRosters=0,requiredBurstRecoveryAudits=0
  const requiredBurstRecoveryFinals=[]
  if(executable&&!b.customRotation){
    const max=b.mode==='gear'?4:12, auditMax=b.mode==='gear'?8:12
    for(const plan of perTeam){
      if(requiredBurstRecoveryScreened>=max)break
      deps.signal?.throwIfAborted()
      const k=rosterKey(plan.team),groups=new Map()
      for(const row of prelim.filter(r=>rosterKey(r)===k&&r.rotation?.kind==='curated')){
        const p=profileKey(row.rotation);if(!groups.has(p))groups.set(p,[]);groups.get(p).push(row)
      }
      let tried=false
      for(let failed of groups.values()){
        if(requiredBurstRecoveryScreened>=max||failed.some(r=>r.simulation?.supported))continue
        const toAudit=failed.filter(auditRequiredBurstRecovery)
        if(toAudit.length>auditMax-requiredBurstRecoveryAudits)continue
        if(toAudit.length){
          const replacements=new Map()
          for(const row of toAudit){
            const checked=await simCall({row,p:row.rotation},24,undefined,true)
            requiredBurstRecoveryAudits++;replacements.set(row,checked)
          }
          failed=failed.map(r=>replacements.get(r)??r)
        }
        const rescue=proposeRequiredBurstRecovery(gearInventory,plan.team,failed,searchGearPrepared,{options:plan.options,limit:Math.min(4,max-requiredBurstRecoveryScreened)})
        if(!rescue.length)continue
        const measuredRecovery=[]
        for(const entry of rescue){
          if(!usesTravelerSignature(entry.row.assignments))continue
          const key=gearKey(entry.row.assignments,entry.row.members),profile=profileKey(entry.p)
          const sameGear=screen.filter(x=>rosterKey(x.row)===k&&gearKey(x.row.assignments,x.row.members)===key)
          if(sameGear.some(x=>profileKey(x.p)===profile))continue
          if(!sameGear.length&&!plan.builds.some(x=>gearKey(x.assignments,plan.team.members)===key))++gearCount
          ++proposedTrials;screen.push(entry);progress('screen',screen.length-1,screen.length)
          const checked=await simCall(entry,24);prelim.push(checked);measuredRecovery.push(checked)
          requiredBurstRecoveryScreened++;tried=true
          progress('screen',screen.length,screen.length)
        }
        const ready=measuredRecovery.filter(r=>meanScore(r)>=0)
        const main=ready.sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(main)requiredBurstRecoveryFinals.push(main)
      }
      if(tried)requiredBurstRecoveryRosters++
    }
  }
  const sourceRoundLimits=new Map()
  for(const row of prelim){
    const key=rosterKey(row), old=sourceRoundLimits.get(key)??{all:true,max:0}
    if(row.simulation?.reasonCode==='source-round-limit'&&Number.isInteger(row.simulation.maxSupportedRounds))
      old.max=Math.max(old.max,row.simulation.maxSupportedRounds)
    else old.all=false
    sourceRoundLimits.set(key,old)
  }
  const roundLimitedOnly=new Map([...sourceRoundLimits].filter(([,v])=>v.all&&v.max>0).map(([k,v])=>[k,v.max]))
  if([...sourceRoundLimits.values()].some(v=>v.max>0))
    warnings.push('Некоторые исходные ротации рассчитаны на меньшее число кругов и пропущены.')
  const requiredBurstMissing=new Set(prelim.filter(x=>x.simulation?.reasonCode==='required-burst-missing').map(rosterKey))
  const baseGood=prelim.filter(x=>score(x)>=0).sort(sortRows)
  const otherGood=prelim.filter(x=>otherScore(x)>=0).sort(alternateOrder)
  const lanes=[{objective:b.objective,measure:score,rows:baseGood},{objective:otherMetric,measure:otherScore,rows:otherGood}]
  const rvPool=[], calibrated=Object.create(null)
  if(b.rvPrior&&fixedSeed&&executable){
    // Peak and average use one common simulated candidate pool. If the exact
    // reference is shared, e.g. on a fast team, reuse all 10 native stat runs.
    const referenceId=r=>rosterKey(r)+'@'+gearKey(r.assignments,r.members)+'@'+profileKey(r.rotation)
    const candidates=lanes.filter(l=>l.rows.length>0)
    const probes=new Map()
    for(const {rows:[ref]} of candidates)for(const key of RV_SUBSTATS){
      const id=referenceId(ref)+'@'+key
      if(!probes.has(id))probes.set(id,{id,ref,key})
    }
    const asks=[...probes.values()]
    const ran=asks.length?await track('rv',asks,fan,async ({ref,key})=>
      simCall({row:ref,p:ref.rotation},ref.simulation.iterations,{character:b.carry,key}),{rv:asks.length}):[]
    const probeResults=new Map(asks.map((x,i)=>[x.id,ran[i]]))
    for(const {objective,rows:[ref]} of candidates)calibrated[objective]=await calibrateRvWeights({
      carry:b.carry,reference:ref,score:objective==='peak'?peakScore:meanScore,seed:fixedSeed,objective,validatedEngineCarry:Object.hasOwn(ENGINE_ACTORS,b.carry),
      run:key=>probeResults.get(referenceId(ref)+'@'+key),parallel:(keys,fn)=>Promise.all(keys.map(fn))
    })
    const baselineTeams=new Map(perTeam.map(x=>[rosterKey(x.team),x])), rvCache=new Map(), unique=new Set(), plans=[]
    for(const lane of lanes){
      const rv=calibrated[lane.objective]
      if(rv?.status!=='ready')continue
      const distinct=new Set()
      for(const row of lane.rows){
        const key=rosterKey(row)
        if(distinct.has(key))continue
        distinct.add(key)
        plans.push({base:row,rv,prior:baselineTeams.get(key)})
        if(distinct.size===16)break
      }
    }
    const carryArts=x=>JSON.stringify(x?.artifactIds??[])
    let rvDone=0
    progress('rvGear',rvDone,plans.length,{rvGear:plans.length})
    for(const {base,rv,prior} of plans){
      await new Promise(resolve=>setImmediate(resolve));deps.signal?.throwIfAborted()
      const known=new Set(prior.builds.map(x=>carryArts(x.assignments[b.carry])))
      const out=searchGearPrepared(gearInventory,prior.team.members,{...prior.options,seedLayouts:false,maxBuilds:6,
        rvWeights:{[b.carry]:rv.weights},rvCache})
      const build=out.builds.find(x=>x.assignments[b.carry]&&!known.has(carryArts(x.assignments[b.carry])))
      if(build){
        const row={...prior.team,assignments:build.assignments,heuristicScore:build.score,gearSource:'rv-calibrated'}
        const id=rosterKey(row)+'@'+gearKey(row.assignments,row.members)+'@'+profileKey(base.rotation)
        if(!unique.has(id)){unique.add(id);rvPool.push({row,p:base.rotation})}
      }
      progress('rvGear',++rvDone,plans.length)
    }
  }
  // Both lanes have already been measured above. Publish each actual
  // calibration so changing the result metric does not relabel the other lane.
  const rvCalibrations=Object.fromEntries(['average','peak'].map(objective=>[objective,{
    ...(calibrated[objective]??{status:'unavailable',reason:!b.rvPrior?'disabled':!fixedSeed?'seed-unavailable':'reference-unavailable'}),objective
  }]))
  const rvCalibration=rvCalibrations[b.objective]
  const rvMeasured=rvPool.length?await track('rvCheck',rvPool,fan,x=>simCall(x,24),{rvCheck:rvPool.length}):[]
  const supportPool=[]
  if(executable&&b.carry==='Skirk'){
    // In one independently budgeted lane compare a team buff set against the
    // same three builds and weapons. Artifact IDs still come only from this GOOD.
    const rankedMona=new Map()
    for(const r of baseGood)if(r.members.includes('Mona')&&!rankedMona.has(rosterKey(r)))rankedMona.set(rosterKey(r),r)
    const signalRoster=m=>m.includes('Mona')&&m.includes('Escoffier')&&m.includes('Vodyanitsa')
    const monaPlans=perTeam.filter(x=>x.team.members.includes('Mona')).sort((x,y)=>
      Number(signalRoster(y.team.members))-Number(signalRoster(x.team.members))||
      (rankedMona.has(rosterKey(y.team))?score(rankedMona.get(rosterKey(y.team))):-1)-
      (rankedMona.has(rosterKey(x.team))?score(rankedMona.get(rosterKey(x.team))):-1)).slice(0,3)
    let n=0;progress('supportGear',n,monaPlans.length)
    for(const plan of monaPlans){
      await new Promise(resolve=>setImmediate(resolve));deps.signal?.throwIfAborted()
      const team=plan.team, anchor=plan.builds[0].assignments
      try {
      if(anchor.Mona?.sets?.NoblesseOblige>=4||team.members.some(k=>k!=='Mona'&&anchor[k]?.sets?.NoblesseOblige>=4))continue
      const fixedWeapons=Object.fromEntries(team.members.map(k=>[k,anchor[k].weaponId]))
      const fixedArtifacts=Object.fromEntries(team.members.filter(k=>k!=='Mona').map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,anchor[k].artifactIds[i]]))]))
      const broad={mainStats:{sands:[],goblet:[],circlet:[]}}
      const profiles=Object.fromEntries(team.members.map(k=>[k,broad]))
      const unique=new Map(), slots=[0.7,2,5,9]
      for(const er of slots){
        const options={...plan.options,seedLayouts:false,maxBuilds:4,fixedWeapons,fixedArtifacts,
          requiredSets:{Mona:'NoblesseOblige'},profiles:{...profiles,Mona:{...broad,weights:{enerRech_:er}}}}
        for(const v of searchGearPrepared(gearInventory,team.members,options).builds){
          // The 4-piece team buff is active on both 4+1 and five physical set pieces.
          if((v.assignments.Mona?.sets?.NoblesseOblige??0)<4||checkAssignment(v.assignments,team.members).length)continue
          const id=gearKey(v.assignments,team.members)
          if(!unique.has(id))unique.set(id,v)
        }
      }
      for(const v of [...unique.values()].slice(0,8)){
        const row={...team,assignments:v.assignments,heuristicScore:v.score,gearSource:'mona-noblesse'}
        const available=sim.availableRotations(b.inventory,v.assignments,team.members)
        const profile=available.find(p=>p.id==='skirk-old-2')??rankedMona.get(rosterKey(team))?.rotation??available[0]
        if(profile)supportPool.push({row,p:profile})
      }
      } finally {progress('supportGear',++n,monaPlans.length)}
    }
  }
  const supportMeasured=supportPool.length?await track('supportCheck',supportPool,fan,x=>simCall(x,24),{supportCheck:supportPool.length}):[]
  // A Q-only support effect is not rewarded blindly. Preserve the measured
  // anchor and test a bounded legal same-rotation alternative if native action
  // telemetry proves that effect cannot trigger. No heuristic rank is a result.
  const inactivePool=[],inactivePairs=new Map(),inactiveSources=[...prelim,...rvMeasured,...supportMeasured]
  const inactiveId=row=>rosterKey(row)+'@'+gearKey(row.assignments,row.members)+'@'+profileKey(row.rotation)
  if(executable&&fixedSeed){
    const leadersByMetric=metric=>{
      const map=new Map()
      for(const r of inactiveSources.filter(r=>metric(r)>=0).sort((a,b)=>metric(b)-metric(a)||b.heuristicScore-a.heuristicScore)){
        const k=rosterKey(r);if(!map.has(k))map.set(k,r)
      }
      return map
    }
    const first=leadersByMetric(score),second=leadersByMetric(otherScore),known=new Set(inactiveSources.map(inactiveId))
    const plans=perTeam.filter(x=>[first.get(rosterKey(x.team)),second.get(rosterKey(x.team))].some(r=>r&&inactiveBurstEffects(r).length))
    let done=0;progress('inactiveGear',0,plans.length,{inactiveGear:plans.length})
    for(const entry of plans){
      await new Promise(resolve=>setImmediate(resolve));deps.signal?.throwIfAborted()
      const k=rosterKey(entry.team),anchors=[...new Set([first.get(k),second.get(k)].filter(Boolean))]
      let count=0
      for(const anchor of anchors){
        if(count>=2)break
        const variants=proposeInactiveBurstNeighbors(gearInventory,anchor,searchGearPrepared,{options:entry.options,
          roleProfiles:gear.gearProfiles,weaponTypes:{...b.weaponTypes,...sim.knownWeaponTypes},characterWeaponTypes:sim.knownCharacterWeaponTypes,limit:2-count})
        for(const v of variants){
          if(!usesTravelerSignature(v.assignments)||checkAssignment(v.assignments,anchor.members).length)continue
          const row={...anchor,assignments:v.assignments,gearSource:v.gearSource}
          const id=inactiveId(row);if(known.has(id))continue
          known.add(id);inactivePairs.set(id,{anchor,first:first.get(k),second:second.get(k)});inactivePool.push({row,p:anchor.rotation});count++
        }
      }
      progress('inactiveGear',++done,plans.length)
    }
  }
  const inactiveMeasured=inactivePool.length?await track('inactiveCheck',inactivePool,fan,x=>simCall(x,24),{inactiveCheck:inactivePool.length}):[]
  const inactiveFinals=[]
  for(const row of inactiveMeasured){
    if(roleMean(row)<0||row.simulation.iterations!==24||row.simulation.seed!==fixedSeed)continue
    const pair=inactivePairs.get(inactiveId(row));if(!pair)continue
    const near=(metric,leader)=>metric(row)>=0&&metric(leader)>=0&&metric(row)>=metric(leader)*.98
    if(near(score,pair.first)||near(otherScore,pair.second))inactiveFinals.push(row,pair.anchor)
  }
  // Preserve the original capped weapon/gift exploration anchors.
  const measuredBeforeWeapons=inactiveSources
  const weaponPool=[], weaponAnchors=[], reusedWeaponRows=[], talesCompared=new Set()
  const weaponAssignmentKey=row=>rosterKey(row)+'@'+gearKey(row.assignments,row.members)
  if(executable){
    const known=new Map()
    for(const r of measuredBeforeWeapons){
      const id=rosterKey(r)+'@'+gearKey(r.assignments,r.members)+'@'+profileKey(r.rotation)
      if(!known.has(id)||meanScore(r)>=0)known.set(id,r)
    }
    const makeLeaders=metric=>{
      const leaders=new Map()
      for(const r of measuredBeforeWeapons.filter(x=>metric(x)>=0).sort((a,b)=>metric(b)-metric(a)||b.heuristicScore-a.heuristicScore)){
        const k=rosterKey(r)
        if(!leaders.has(k))leaders.set(k,r)
      }
      return leaders
    }
    const avgLeaders=makeLeaders(roleMean), peakLeaders=makeLeaders(rolePeak)
    const avgKeys=[...avgLeaders.keys()].slice(0,6), peakKeys=[...peakLeaders.keys()].slice(0,6)
    const explore=new Set(avgKeys.flatMap((k,i)=>[k,peakKeys[i]]).concat(peakKeys))
    // Independent confirmation budget. Start from the best support builds
    // actually observed for each metric, then change only the starter weapon.
    const addedKeys=new Set()
    let touched=0
    for(const k of explore){
      deps.signal?.throwIfAborted()
      if(!k)continue
      let proposed=false
      const anchors=[...new Set([avgLeaders.get(k),peakLeaders.get(k)].filter(Boolean))]
      for(const anchor of anchors){
        const options={weaponTypes:{...b.weaponTypes,...sim.knownWeaponTypes},characterWeaponTypes:sim.knownCharacterWeaponTypes,
          roleProfiles:gear.gearProfiles,utilitySupports:supportWeaponMembers(anchor),limit:b.mode==='gear'?3:2,respectLocks:b.respectLocks}
        // Compare owned CR alternatives against the exact seed/rotation/target.
        // This is a minor reservation in the existing weapon-comparison stage,
        // never an HP/DEF/CR threshold or a change to the normal DPS metric.
        const compareFavCrit=(base,profile,onlyMember)=>{
          const variants=gear.proposeFavoniusCritNeighbors?.(gearInventory,base.members,base.assignments,
            {...options,onlyMember,_gearPreparation:gearPreparation})??[]
          for(const {assignments} of variants){
            if(checkAssignment(assignments,base.members,{allowPartial:true}).length)continue
            const row={...base,assignments,gearSource:'favonius-crit-neighbor'}
            const key=weaponAssignmentKey(row)+'@'+profileKey(profile)
            if(addedKeys.has(key))continue
            addedKeys.add(key)
            const previous=known.get(key)
            if(previous){if(meanScore(previous)<0)continue;reusedWeaponRows.push(previous)}
            else weaponPool.push({row,p:profile})
            weaponAnchors.push({...base,rotation:profile});proposed=true
          }
        }
        compareFavCrit(anchor,anchor.rotation)
        const variants=proposeSupportWeaponNeighbors(b.inventory,anchor.members,anchor.assignments,options)
        for(const v of variants){
          if(checkAssignment(v.assignments,anchor.members).length)continue
          const row={...anchor,assignments:v.assignments,gearSource:'support-weapon-neighbor'}
          const assignmentKey=weaponAssignmentKey(row)
          // Keep the exact anchor first: handing TTDS to an ally other than
          // the selected DPS can be intentional (e.g. for snapshot damage).
          const handoff=[]
          if(v.assignments[v.member]?.weapon?.key==='ThrillingTalesOfDragonSlayers'&&
             anchor.rotation.kind!=='custom'&&typeof sim.availableRotations==='function'){
            const aligned=sim.availableRotations(b.inventory,v.assignments,anchor.members)
              .filter(p=>p.ttDsAligned&&p.ttdsHolder===v.member&&profileKey(p)!==profileKey(anchor.rotation))
            const unadorned=id=>String(id??'').replace(/-ttds-[a-z]+$/,'')
            const best=aligned.find(p=>unadorned(p.id)===unadorned(anchor.rotation.id))??aligned[0]
            if(best){handoff.push(best);talesCompared.add(assignmentKey)}
          }
          for(const profile of [anchor.rotation,...handoff]){
            const key=assignmentKey+'@'+profileKey(profile)
            if(addedKeys.has(key))continue
            addedKeys.add(key)
            const old=known.get(key)
            if(old){
              if(meanScore(old)<0)continue
              reusedWeaponRows.push(old)
            }else{
              weaponPool.push({row,p:profile})
            }
            weaponAnchors.push(anchor);proposed=true
            // If a new Favonius weapon itself was proposed, test the same
            // character with an owned CR alternative rather than only old gear.
            compareFavCrit(row,profile,v.member)
          }
        }
      }
      if(proposed&&++touched>=(b.mode==='gear'?1:3))break
    }
  }
  const weaponMeasured=weaponPool.length?await track('supportWeaponCheck',weaponPool,fan,x=>simCall(x,24),{supportWeaponCheck:weaponPool.length}):[]
  // Favonius can itself appear only after the ordinary weapon pass. Give a
  // measured support Mona with a real Q one physically owned Amber and TTDS
  // challenger on the same gear/sequence, independently of other support caps.
  const bookRefs=[], bookFinal=[]
  if(executable&&fixedSeed&&b.carry!=='Mona'){
    const allWeapons=[...measuredBeforeWeapons,...weaponMeasured,...reusedWeaponRows]
    const eligible=allWeapons.filter(row=>roleMean(row)>=0&&row.assignments?.Mona?.weapon?.key==='FavoniusCodex'&&
      row.simulation.burstCasts?.Mona>0&&supportWeaponMembers(row).includes('Mona'))
    const anchors=[...new Set([eligible.slice().sort(sortConfirmedCandidates)[0],eligible.slice().sort(sortAlternateCandidates)[0]].filter(Boolean))]
    const eligibleKey=row=>weaponAssignmentKey(row)+'@'+profileKey(row.rotation)
    const seenBooks=new Set(), paired=new Map(), known=new Map()
    for(const row of allWeapons)if(meanScore(row)>=0)known.set(eligibleKey(row),row)
    const extra=[]
    for(const anchor of anchors)for(const assignments of proposeMonaSupportBooks(b.inventory,anchor.members,anchor.assignments,{respectLocks:b.respectLocks})){
      if(checkAssignment(assignments,anchor.members).length)continue
      const row={...anchor,assignments,gearSource:'mona-support-book-neighbor'}, key=eligibleKey(row)
      if(seenBooks.has(key))continue
      seenBooks.add(key);paired.set(key,anchor)
      const old=known.get(key)
      if(old&&old.simulation.iterations===24&&old.simulation.seed===fixedSeed)bookFinal.push(old)
      else extra.push({row,p:anchor.rotation})
    }
    // This bounded reserve has at most four checks; ordinary weapon progress
    // and candidate caps are not reset. Both matched sides can be confirmed.
    const checked=await parallel(extra,fan,x=>simCall(x,24))
    weaponMeasured.push(...checked)
    bookFinal.push(...checked)
    for(const row of bookFinal){
      const anchor=paired.get(eligibleKey(row))
      if(anchor&&roleMean(row)>=0)bookRefs.push(anchor)
    }
  }
  const weaponAlternatives=[...weaponMeasured,...reusedWeaponRows]
  const measuredBeforeGift=[...measuredBeforeWeapons,...weaponMeasured]
  const giftPool=[],giftRefs=[],reusedGift=[]
  if(executable){
    const viable=measuredBeforeGift.filter(r=>roleMean(r)>=0&&monaGiftEligible(r.members,r.rotation))
    const bestFor=metric=>viable.filter(r=>metric(r)>=0).sort((a,b)=>metric(b)-metric(a)||b.heuristicScore-a.heuristicScore)[0]
    const anchors=[...new Set([bestFor(roleMean),bestFor(rolePeak)].filter(Boolean))]
    const keyOf=r=>rosterKey(r)+'@'+gearKey(r.assignments,r.members)+'@'+profileKey(r.rotation)
    const known=new Map()
    for(const r of measuredBeforeGift){const sig=keyOf(r);if(!known.has(sig)||meanScore(r)>=0)known.set(sig,r)}
    const used=new Set()
    const maxGift=b.mode==='gear'?10:6
    for(const anchor of anchors){
      deps.signal?.throwIfAborted()
      const prior=perTeam.find(x=>rosterKey(x.team)===rosterKey(anchor))
      const exact=proposeMonaGift(gearInventory,anchor,searchGearPrepared,{options:prior?.options,
        limit:b.mode==='gear'?(anchors.length===1?6:5):3})
      for(const proposal of exact){
        const row={...anchor,assignments:proposal.assignments,gearSource:'support-gift-neighbor'}
        const key=keyOf(row)
        if(used.has(key))continue
        used.add(key)
        const existing=known.get(key)
        if(existing){if(meanScore(existing)<0)continue;reusedGift.push(existing)}
        else giftPool.push({row,p:anchor.rotation})
        giftRefs.push(anchor)
        if(giftPool.length+reusedGift.length>=maxGift)break
      }
      if(giftPool.length+reusedGift.length>=maxGift)break
    }
  }
  const giftMeasured=giftPool.length?await track('supportGiftCheck',giftPool,fan,x=>simCall(x,24),{supportGiftCheck:giftPool.length}):[]
  const giftAlternatives=[...giftMeasured,...reusedGift]
  const measured=[...measuredBeforeGift,...giftMeasured,...inactiveMeasured]
  const good=baseGood
  const rvGood=rvMeasured.filter(x=>score(x)>=0).sort(sortRows)
  const supportGood=supportMeasured.filter(x=>score(x)>=0).sort(sortRows)
  // A strong full-battle option cannot vanish because a different profile won an early peak, or vice versa.
  const alternateCandidates=measured.filter(x=>otherScore(x)>=0).sort(alternateOrder)
  const distinct=new Map(), screenedByRoster=new Map()
  const allMeasured=measured.filter(row=>meanScore(row)>=0).sort(sortConfirmedCandidates)
  for(const row of allMeasured){
    const k=rosterKey(row)
    if(!screenedByRoster.has(k))screenedByRoster.set(k,[])
    screenedByRoster.get(k).push(row)
    if(!distinct.has(k))distinct.set(k,row)
  }
  const focusCount=Math.max(3,Math.min(8,b.limit??8))
  // This list is never globally sliced. Even a lower-placed roster has its
  // best screen candidate checked with the same full 96-run final settings.
  const chosen=[...distinct.values()]
  const altFocus=new Map()
  for(const row of alternateCandidates){const k=rosterKey(row);if(!altFocus.has(k))altFocus.set(k,row);if(altFocus.size===focusCount)break}
  const focus=[...new Set([...chosen.filter(row=>score(row)>=0).slice(0,focusCount),...altFocus.values()])]
  const physicalGear=row=>gearKey(row.assignments,row.members)
  const sameGear=(a,b)=>physicalGear(a)===physicalGear(b)
  const signature=row=>rosterKey(row)+'@'+physicalGear(row)+'@'+profileKey(row.rotation)
  const sameGearAlternates=(winner,amount)=> (screenedByRoster.get(rosterKey(winner))??[]).filter(row=>row!==winner&&score(row)>=0
    &&sameGear(winner,row)&&profileKey(row.rotation)!==profileKey(winner.rotation)).slice(0,amount)
  // One actual distinct alternative per viable roster, if a second sequence
  // worked with the same equipment; test an extra one on the top rosters.
  const altFor=[...chosen.flatMap(w=>sameGearAlternates(w,1)),...focus.flatMap(w=>sameGearAlternates(w,2))]
  const typedFinal=b.customRotation?good.filter(row=>row.rotation.kind==='custom').slice(0,3):[]
  const gearChallengers=focus.flatMap(winner=>{
    const k=rosterKey(winner), current=wornByRoster.get(k)?.assignments[b.carry]
    if(!current)return []
    const isWorn=row=>gearKey(row.assignments,[b.carry])===gearKey({[b.carry]:current},[b.carry])
    return good.filter(row=>rosterKey(row)===k&&isWorn(row)!==isWorn(winner)).slice(0,1)
  })

  const onePerRoster=rows=>{
    const unique=new Map()
    for(const row of rows){const k=rosterKey(row);if(!unique.has(k))unique.set(k,row)}
    return [...unique.values()]
  }
  const stockLeaders=onePerRoster(prelim.filter(x=>meanScore(x)>=0).sort(sortConfirmedCandidates))
  const nextGoal=onePerRoster(alternateCandidates)
  const nextStock=onePerRoster(prelim.filter(x=>rawOtherScore(x)>=0).sort(sortAlternateCandidates))
  // A 24-run near tie is not enough evidence to discard a strong raw team.
  // Keep the ordinary role-valid lanes intact and give near-role challengers
  // one full confirmation lane per metric, never a slot in the final ranking
  // without the normal strict role check.
  const nearRole=measured.filter(row=>{
    if(role(row)!=='other')return false
    const personal=row.simulation.memberDps[b.carry]
    const highest=Math.max(...row.members.map(key=>row.simulation.memberDps[key]))
    return highest-personal<=meanScore(row)*.05
  })
  const rawNear=(rows,metric)=>onePerRoster(rows.filter(row=>metric(row)>=0)
    .sort((a,b)=>metric(b)-metric(a)||meanScore(b)-meanScore(a)||b.heuristicScore-a.heuristicScore))
  const bothLeaders=[...chosen,...stockLeaders,...nextGoal,...nextStock]
  const nearRoleFinals=[...rawNear(nearRole,rawScore),...rawNear(nearRole,rawOtherScore)]
  const finalists=[...bothLeaders,...nearRoleFinals,...typedFinal,...gearChallengers,...altFor]
  const testedWear=new Set()
  for(const base of bothLeaders){
    const sig=signature(base)
    if(testedWear.has(sig))continue
    testedWear.add(sig)
    const equipped=wornByRoster.get(rosterKey(base))
    if(!equipped?.assignments[b.carry])continue
    const mixed=withEquippedCarry(base.assignments,equipped,b.carry,base.members)
    if(!mixed.available||!usesTravelerSignature(mixed.assignments)||gearKey(mixed.assignments,base.members)===physicalGear(base))continue
    // An owned worn set is still an ordinary candidate with the winning
    // support gear, regardless of whether the legacy comparison report is requested.
    finalists.push({...base,assignments:mixed.assignments,gearSource:'carry-worn'})
  }
  // Additional candidates have their own confirmation reserve, too. Do not
  // evict any of the original top rotation/loadout confirmations in either objective.
  const rvFinalCap=Math.min(8,Math.max(3,b.limit??8))
  const rvFinalists=[...rvGood.slice(0,rvFinalCap),
    ...rvMeasured.filter(x=>otherScore(x)>=0).sort(alternateOrder).slice(0,rvFinalCap)]
  const supportByRoster=new Set()
  const supportFinal=supportGood.filter(x=>{const k=rosterKey(x);if(supportByRoster.has(k))return false;supportByRoster.add(k);return true}).slice(0,3)
  const otherSupport=[...supportGood].filter(x=>otherScore(x)>=0).sort(alternateOrder)[0]
  if(otherSupport)supportFinal.push(otherSupport)
  const otherByRoster=new Set()
  const otherFinal=alternateCandidates.filter(x=>{const k=rosterKey(x);if(otherByRoster.has(k))return false;otherByRoster.add(k);return true}).slice(0,4)
  const weaponFinal=[...onePerRoster(weaponAlternatives.filter(x=>score(x)>=0).sort(sortRows)),
    ...onePerRoster(weaponAlternatives.filter(x=>otherScore(x)>=0).sort(alternateOrder))]
  // When a compared book loadout is a finalist, verify both intended
  // handoffs at 96 as well. Nonfinal book variants add no full reruns.
  const finalTales=new Set(weaponFinal.map(weaponAssignmentKey).filter(k=>talesCompared.has(k)))
  const talesFinals=weaponAlternatives.filter(r=>roleMean(r)>=0&&finalTales.has(weaponAssignmentKey(r)))
  weaponFinal.push(...talesFinals)
  const giftFinal=b.mode==='gear'?giftAlternatives.filter(x=>roleMean(x)>=0):
    [...onePerRoster(giftAlternatives.filter(x=>score(x)>=0).sort(sortRows)),
     ...onePerRoster(giftAlternatives.filter(x=>otherScore(x)>=0).sort(alternateOrder))]
  const layoutIds=uniq(prelim.filter(isNeferLayout).map(row=>row.gearSource))
  const layoutFinals=layoutIds.flatMap(id=>{
    const runs=prelim.filter(row=>row.gearSource===id&&meanScore(row)>=0)
    return [runs.find(row=>row.rotation?.id==='nefer-simple'),runs.sort(sortConfirmedCandidates)[0]].filter(Boolean)
  })
  const flinsFinals=flinsCompareIds.flatMap(id=>prelim.filter(row=>row.rotation?.id===id&&score(row)>=0).sort(sortConfirmedCandidates).slice(0,1))
  // One bounded extra confirmation per roster, only for an exact screen tie.
  // A marked set's individual artifacts are still legal and can win on DPS.
  const deepwoodTieFinals=chosen.map(row=>findDeepwoodTiePeer(row,screenedByRoster.get(rosterKey(row))??[],24)).filter(Boolean)
  // Do not evict the stock rotation: confirm up to two proven dedicated
  // alternatives alongside it, even if Q timing depressed the 24-run score.
  const citlaliFulls=perTeam.filter(x=>citlaliMeltNeedsQ(b.inventory,x.team.members)).flatMap(x=>{
    const key=rosterKey(x.team)
    return prelim.filter(r=>rosterKey(r)===key&&score(r)>=0&&
      [citlaliMeltStrictId,citlaliMeltCatchId].includes(r.rotation?.id)).sort(sortConfirmedCandidates).slice(0,2)
  })
  // Dedicated, bounded carry-artifact exploration. Run AFTER the ordinary
  // screen and support/weapon selection, so none of their anchors, rotations,
  // or confirmation slots are displaced. One proposal per undercovered roster,
  // plus one per focused roster for both scoring objectives (at most two).
  const carryPool=[], carryPairs=new Map(), carryPlans=executable&&fixedSeed
    ?carryDiversityPlans(measured,b.carry,{primary:score,secondary:otherScore,rosterKey}):[]
  if(carryPlans.length){
    const plansByRoster=new Map(perTeam.map(x=>[rosterKey(x.team),x]))
    progress('carryGear',0,carryPlans.length,{carryGear:carryPlans.length})
    let done=0
    for(const plan of carryPlans){
      await new Promise(resolve=>setImmediate(resolve));deps.signal?.throwIfAborted()
      const prior=plansByRoster.get(plan.key)
      if(prior)for(const anchor of plan.anchors){
        const proposed=proposeCarryDiversity(gearInventory,anchor,b.carry,searchGearPrepared,{options:prior.options,seen:plan.attempted})
        if(!proposed||!usesTravelerSignature(proposed.assignments))continue
        const row={...prior.team,assignments:proposed.assignments,heuristicScore:proposed.score,gearSource:proposed.gearSource,rotation:anchor.rotation}
        const key=signature(row)
        if(carryPairs.has(key))continue
        plan.attempted.add(gearKey(row.assignments,[b.carry]))
        carryPairs.set(key,{anchor,primary:plan.primary,secondary:plan.secondary})
        carryPool.push({row,p:anchor.rotation})
      }
      progress('carryGear',++done,carryPlans.length)
    }
  }
  // Independent bounded main-weapon probes: the preceding artifact lane pins
  // every weapon. Reserve three real alternatives on leading exact loadouts,
  // including off-list weapons with good base/secondary stats. Never replace
  // any stock candidate or require a new rotation to obtain the comparison.
  if(executable&&fixedSeed){
    const byRoster=new Map(perTeam.map(x=>[rosterKey(x.team),x]))
    const best=metric=>{
      const rows=new Map()
      for(const r of measured.filter(r=>metric(r)>=0).sort((a,b)=>metric(b)-metric(a)||b.heuristicScore-a.heuristicScore))
        if(!rows.has(rosterKey(r)))rows.set(rosterKey(r),r)
      return rows
    }
    const primary=best(score),secondary=best(otherScore)
    const focus=[...new Set([...primary.values()].slice(0,CARRY_DIVERSITY_FOCUS).flatMap((r,i)=>[r,[...secondary.values()][i]]).concat([...secondary.values()].slice(0,CARRY_DIVERSITY_FOCUS)))].filter(Boolean)
    const known=new Set([...measured,...carryPool.map(x=>x.row)].filter(x=>x?.rotation).map(signature))
    // A source can intend the selected member as main even when the first
    // measured weapons put a teammate narrowly ahead. Do not reject every
    // weapon exploration solely because the first loadout missed that role.
    const recoveringLead=focus.length===0
    if(recoveringLead&&strictFinalEvidence){
      const near=[]
      for(const r of measured){
        if(r.rotation?.carryRole!=='main'||r.simulation?.method!=='gcsim'||
           !sweepEvidence(r,24,sweepContext)||role(r)!=='other')continue
        const d=r.simulation.memberDps,ratio=d[b.carry]/Math.max(...r.members.filter(x=>x!==b.carry).map(x=>d[x]))
        if(ratio>=.75)near.push({r,ratio})
      }
      near.sort((a,z)=>z.ratio-a.ratio||rawScore(z.r)-rawScore(a.r)||signature(a.r).localeCompare(signature(z.r)))
      const rosters=new Set()
      for(const {r} of near){
        const k=rosterKey(r);if(rosters.has(k))continue
        rosters.add(k);focus.push(r);if(focus.length===2)break
      }
    }
    const max=recoveringLead?6:b.mode==='gear'?6:12
    let probes=0
    for(const anchor of focus){
      if(probes>=max)break
      const prior=byRoster.get(rosterKey(anchor));if(!prior)continue
      const seen=new Set(measured.filter(r=>rosterKey(r)===rosterKey(anchor)&&profileKey(r.rotation)===profileKey(anchor.rotation)&&
        r.members.slice(1).every(k=>gearKey(r.assignments,[k])===gearKey(anchor.assignments,[k]))).map(r=>gearKey(r.assignments,[b.carry])))
      const variants=proposeCarryWeaponDiversity(gearInventory,anchor,b.carry,{options:{...prior.options,weaponTypes:sim.knownWeaponTypes,characterWeaponTypes:sim.knownCharacterWeaponTypes},seen,limit:Math.min(3,max-probes),recoverLead:recoveringLead})
      for(const proposed of variants){
        if(!usesTravelerSignature(proposed.assignments))continue
        const row={...prior.team,assignments:proposed.assignments,heuristicScore:proposed.score,gearSource:proposed.gearSource,rotation:anchor.rotation}
        const key=signature(row);if(known.has(key)||carryPairs.has(key))continue
        known.add(key);carryPairs.set(key,{anchor,recoveringLead,primary:primary.get(rosterKey(row)),secondary:secondary.get(rosterKey(row))})
        carryPool.push({row,p:anchor.rotation});probes++
      }
    }
  }
  const carryMeasured=carryPool.length?await track('carryCheck',carryPool,fan,x=>simCall(x,24),{carryCheck:carryPool.length}):[]
  let carryPairProposed=0
  // Keep a measured higher-damage carry weapon when a single mandatory
  // support Q is demonstrably energy-limited. Try only legal paired gear.
  if(executable&&fixedSeed){
    const byRoster=new Map(perTeam.map(x=>[rosterKey(x.team),x]))
    const paired=[],known=new Set([...measured,...carryMeasured].filter(x=>x.rotation).map(signature))
    const cap=b.mode==='gear'?6:12
    for(const failed of carryMeasured){
      if(paired.length>=cap)break
      const prior=byRoster.get(rosterKey(failed)),ref=carryPairs.get(signature(failed))
      if(!prior||!ref)continue
      const variants=proposeCarryWeaponPairRecovery(gearInventory,failed,{options:{...prior.options,weaponTypes:sim.knownWeaponTypes,characterWeaponTypes:sim.knownCharacterWeaponTypes},limit:Math.min(2,cap-paired.length)})
      for(const v of variants){
        if(!usesTravelerSignature(v.assignments))continue
        const row={...failed,simulation:undefined,assignments:v.assignments,heuristicScore:v.score,gearSource:v.gearSource}
        const key=signature(row);if(known.has(key))continue
        known.add(key);carryPairs.set(key,ref);paired.push({row,p:failed.rotation})
      }
    }
    carryPairProposed=paired.length
    if(paired.length)carryMeasured.push(...await track('carryCheck',paired,fan,x=>simCall(x,24),{carryCheck:paired.length}))
  }
  const carryFinals=[],leadRecovery=new Map()
  for(const row of carryMeasured){
    if(roleMean(row)<0||row.simulation.iterations!==24||row.simulation.seed!==fixedSeed)continue
    const pair=carryPairs.get(signature(row))
    // Confirm only candidates comparable to a roster's existing leader for
    // either metric, allowing a small screen-sampling margin. Also confirm
    // their exact reference; 24-run data never replaces a strict 96-run row.
    const within=(metric,leader)=>metric(row)>=0&&metric(leader)>=0&&metric(row)>=metric(leader)*.98
    if(pair?.recoveringLead){
      if(row.simulation.method!=='gcsim'||!sweepEvidence(row,24,sweepContext))continue
      // At most two challengers per roster (one under each objective);
      // keep the original off-role control for its own results tab.
      const k=rosterKey(row),group=leadRecovery.get(k)??[]
      group.push(row);leadRecovery.set(k,group)
    }else if(pair&&(within(score,pair.primary)||within(otherScore,pair.secondary)))carryFinals.push(row,pair.anchor)
    const rows=screenedByRoster.get(rosterKey(row))
    if(rows)rows.push(row)
  }
  for(const group of leadRecovery.values()){
    const a=group.slice().sort(sortConfirmedCandidates)[0],z=group.slice().sort(sortAlternateCandidates)[0]
    for(const row of new Set([a,z]))carryFinals.push(row,carryPairs.get(signature(row)).anchor)
  }
  const finalKeys=new Set()
  const supportErFulls=prelim.filter(r=>supportErComparisons.size&&meanScore(r)>=0&&supportErComparisons.has(signature(r)))
  const originalConfirmation=[...finalists,...requiredBurstRecoveryFinals,...citlaliFulls,...supportErFulls,...rvFinalists,...supportFinal,...otherFinal,...weaponAnchors,...weaponFinal,...bookRefs,...bookFinal.filter(row=>roleMean(row)>=0),...giftRefs,...giftFinal,...layoutFinals,...flinsFinals,...deepwoodTieFinals,...carryFinals,...inactiveFinals]
  const pairedFavControls=originalConfirmation.map(row=>favoniusControls.get(signature(row))).filter(Boolean)
  const confirmationList=[...originalConfirmation,...pairedFavControls].filter(row=>{
    if(!usesTravelerSignature(row.assignments))return false
    const key=signature(row)
    if(finalKeys.has(key))return false
    finalKeys.add(key);return true
  })
  const full=async x=>{
    const r=await simCall({row:{...x,simulation:undefined},p:x.rotation},96)
    if(r.simulation?.supported&&carryPairs.get(signature(x))?.recoveringLead&&
       (r.simulation.method!=='gcsim'||!sweepEvidence(r,96,sweepContext)))
      return {...r,simulation:{supported:false,reason:'Нет полного подтверждения для 96 испытаний.'}}
    return r
  }
  const confirmed=await track('confirm',confirmationList,fan,full,{confirm:confirmationList.length})
  // Add one exact-source physical set challenger after strict confirmation.
  if(executable&&fixedSeed&&!b.customRotation){
    const row=proposeSourceMeasuredSetChallenger({
      carry:b.carry,confirmed,perTeam,inventory:gearInventory,searchGear:searchGearPrepared,score,usesTravelerSignature
    })
    if(row){
      const key=signature(row)
      if(!finalKeys.has(key)){finalKeys.add(key);gearCount++;proposedTrials++
        const candidate=await track('confirm',[row],fan,full,{confirm:1})
        confirmed.push(...candidate.filter(strictMeasuredSetResult))
      }
    }
  }
  // A 96-run rejection must not silently erase an otherwise runnable roster.
  // Fall back to actual screened alternatives, without weakening final iteration count.
  const rankedConfirmed=new Set(confirmed.filter(row=>score(row)>=0).map(rosterKey))
  const retryGroups=chosen.filter(row=>!rankedConfirmed.has(rosterKey(row))).map(row=>
    (screenedByRoster.get(rosterKey(row))??[]).filter(c=>usesTravelerSignature(c.assignments)&&score(c)>=0&&!finalKeys.has(signature(c))).slice(0,2)
  ).filter(x=>x.length)
  if(retryGroups.length){
    const recovered=await track('confirmRetry',retryGroups,fan,async candidates=>{
      const tried=[]
      for(const x of candidates){
        deps.signal?.throwIfAborted()
        const row=await full(x);tried.push(row)
        if(score(row)>=0){
          const base=favoniusControls.get(signature(x))
          if(base&&!finalKeys.has(signature(base))){
            finalKeys.add(signature(base))
            tried.push(await full(base))
          }
          break
        }
      }
      return tried
    })
    confirmed.push(...recovered.flat())
  }
  // This verified source has an energy-sensitive mandatory-Burst cadence.
  // The tested Sacrificial Sword Albedo pair and high ER can recover it. A wider owned sword pool can
  // otherwise crowd out the legal low-rarity carry/particle support pair.
  // Only recover this exact authored profile; preserve full 96-trial proof.
  if(executable&&!b.customRotation&&b.carry==='Chiori'){
    const sourceId='source-mJTKggHtDndC'
    const entry=perTeam.find(x=>sameRoster(x.team.members,['Chiori','Gorou','Zhongli','Albedo']))
    if(entry&&!confirmed.some(r=>rosterKey(r)===rosterKey(entry.team)&&meanScore(r)>=0)){
      const members=entry.team.members
      const weapon=(c,key)=>[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')]
        .filter(([,w])=>w.key===key&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&!samePhysicalOwner(w.location,c))&&
          !(w.location&&!samePhysicalOwner(w.location,c)&&(entry.options.allowBorrow===false||hasPhysicalOwner(entry.options.protectedCharacters,w.location))))
        .sort((a,z)=>z[1].refinement-a[1].refinement||z[1].level-a[1].level)[0]?.[0]
      const carry=weapon('Chiori','HarbingerOfDawn'), support=weapon('Albedo','SacrificialSword')
      const profile=sim.availableRotations(b.inventory,null,members).find(p=>p.id===sourceId)
      if(carry&&support&&profile&&(!entry.options.fixedWeapons?.Chiori||String(entry.options.fixedWeapons.Chiori)===String(carry))&&
          (!entry.options.fixedWeapons?.Albedo||String(entry.options.fixedWeapons.Albedo)===String(support))){
        const profiles=Object.fromEntries(members.map(c=>[c,{weights:{enerRech_:4},mainStats:{sands:['enerRech_']}}]))
        const drafts=searchGearPrepared(gearInventory,members,{...entry.options,roles:{Chiori:'main',Gorou:'support',Zhongli:'support',Albedo:'sub'},
          seedLayouts:false,beamWidth:32,limit:3,maxBuilds:3,teamBuilds:3,profiles,
          fixedWeapons:{...entry.options.fixedWeapons,Chiori:carry,Albedo:support}}).builds
        for(const draft of drafts){
          if(checkAssignment(draft.assignments,members).length||!usesTravelerSignature(draft.assignments))continue
          const row={...entry.team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:'chiori-source-geo-particle-recovery',rotation:profile}
          const sig=signature(row)
          if(finalKeys.has(sig))continue
          finalKeys.add(sig)
          const measured=await full(row)
          confirmed.push(measured)
          if(meanScore(measured)>=0)break
        }
      }
    }
  }
  // Dedicated C6 Chiori source: do not expose its on-field rotation at C0–C5.
  // If ordinary gear fails, try up to three real ER-sands drafts with the
  // owned signature, preserving the exact source actions and native proof.
  if(executable&&!b.customRotation&&b.carry==='Chiori'){
    const entry=perTeam.find(x=>sameRoster(x.team.members,['Chiori','Durin','Xilonen','Nicole']))
    if(entry&&!confirmed.some(r=>rosterKey(r)===rosterKey(entry.team)&&meanScore(r)>=0)){
      const members=entry.team.members
      const profile=sim.availableRotations(b.inventory,null,members).find(p=>p.id==='source-wFFBCQR8hQnG')
      const owned=[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')]
        .filter(([,w])=>w.key==='UrakuMisugiri'&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&w.location!=='Chiori')&&
          !(w.location&&w.location!=='Chiori'&&(entry.options.allowBorrow===false||hasPhysicalOwner(entry.options.protectedCharacters,w.location))))
        .sort((a,z)=>z[1].refinement-a[1].refinement||z[1].level-a[1].level)[0]?.[0]
      if(profile&&owned&&(!entry.options.fixedWeapons?.Chiori||String(entry.options.fixedWeapons.Chiori)===String(owned))){
        const profiles=Object.fromEntries(members.map(c=>[c,{weights:{enerRech_:4},mainStats:{sands:['enerRech_']}}]))
        const drafts=searchGearPrepared(gearInventory,members,{...entry.options,roles:{Chiori:'main',Durin:'sub',Xilonen:'support',Nicole:'support'},
          seedLayouts:false,beamWidth:32,limit:3,maxBuilds:3,teamBuilds:3,profiles,fixedWeapons:{...entry.options.fixedWeapons,Chiori:owned}}).builds
        for(const draft of drafts){
          if(checkAssignment(draft.assignments,members).length||!usesTravelerSignature(draft.assignments))continue
          const row={...entry.team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:'chiori-c6-source-signature-er-recovery',rotation:profile}
          const sig=signature(row)
          if(finalKeys.has(sig))continue
          finalKeys.add(sig)
          const measured=await full(row)
          confirmed.push(measured)
          if(meanScore(measured)>=0)break
        }
      }
    }
  }
  // Paired exact Flins variants on the displayed peak winner's physical gear.
  if(b.carry==='Flins'){
    const winner=confirmed.filter(row=>score(row)>=0&&row.members.length===4&&['Columbina','Fischl','Sucrose'].every(k=>row.members.includes(k))).sort(sortRows)[0]
    if(winner){
      const profiles=sim.availableRotations(b.inventory,winner.assignments,winner.members)
      const missing=profiles.filter(p=>flinsCompareIds.includes(p.id)&&!confirmed.some(row=>sameGear(row,winner)&&rosterKey(row)===rosterKey(winner)&&row.rotation?.id===p.id&&meanScore(row)>=0))
      if(missing.length)confirmed.push(...await track('confirmRetry',missing,fan,p=>simCall({row:winner,p},96)))
    }
  }
  // Exact authored Itto double-Hydro source, with its existing mandatory
  // burst cadence unchanged. An owned ER weapon and ER sands can rescue
  // an otherwise unrankable roster on a low-progression real inventory.
  if(executable&&!b.customRotation&&b.carry==='AratakiItto'){
    const entry=perTeam.find(x=>sameRoster(x.team.members,['AratakiItto','Xilonen','Furina','Xingqiu']))
    if(entry&&!confirmed.some(r=>rosterKey(r)===rosterKey(entry.team)&&meanScore(r)>=0)){
      const members=entry.team.members
      const weapon=(c,key)=>[...indexOwnedPhysicalItems(gearInventory.weapons,'weapon')]
        .filter(([,w])=>w.key===key&&!weaponDataIssue(w)&&!(b.respectLocks&&w.lock&&!samePhysicalOwner(w.location,c))&&
          !(w.location&&!samePhysicalOwner(w.location,c)&&(entry.options.allowBorrow===false||hasPhysicalOwner(entry.options.protectedCharacters,w.location))))
        .sort((a,z)=>z[1].refinement-a[1].refinement||z[1].level-a[1].level)[0]?.[0]
      const fixed={AratakiItto:weapon('AratakiItto','SkywardPride'),Xilonen:weapon('Xilonen','FavoniusSword'),Xingqiu:weapon('Xingqiu','SacrificialSword')}
      const profile=sim.availableRotations(b.inventory,null,members).find(p=>p.id==='source-qa26-itto-xilo-furina-xq')
      if(profile&&Object.entries(fixed).every(([c,id])=>id&&(!entry.options.fixedWeapons?.[c]||String(entry.options.fixedWeapons[c])===String(id)))){
        const profiles=Object.fromEntries(members.map(c=>[c,{weights:{enerRech_:2.5},mainStats:{sands:['enerRech_']}}]))
        const drafts=searchGearPrepared(gearInventory,members,{...entry.options,roles:{AratakiItto:'main',Xilonen:'support',Furina:'sub',Xingqiu:'sub'},
          seedLayouts:false,beamWidth:32,limit:3,maxBuilds:3,teamBuilds:3,profiles,fixedWeapons:{...entry.options.fixedWeapons,...fixed}}).builds
        for(const draft of drafts){
          if(checkAssignment(draft.assignments,members).length||!usesTravelerSignature(draft.assignments))continue
          const row={...entry.team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:'itto-double-hydro-source-er-recovery',rotation:profile}
          const sig=signature(row)
          if(finalKeys.has(sig))continue
          finalKeys.add(sig)
          const measured=await full(row)
          confirmed.push(measured)
          if(meanScore(measured)>=0)break
        }
      }
    }
  }
  // Independent verification budget: original candidates and finalizations are unchanged.
  if(executable&&fixedSeed&&strictFinalEvidence&&b.mode==='gear'&&!b.customRotation&&b.rounds===2){
    const entry=perTeam.find(t=>kzEligible(b.inventory,t.team.members))
    if(entry){
      const base=prelim.find(r=>sameRoster(r.members,entry.team.members)&&r.rotation?.id===exactSource)
      if(base){
        const extra=kzOptionalComparisons({gearInventory,root:base,searchGear:searchGearPrepared,options:entry.options})
        const rows=extra.map(r=>r.root).filter(row=>{const k=signature(row);if(finalKeys.has(k))return false;finalKeys.add(k);return true})
        if(rows.length)confirmed.push(...await track('confirmRetry',rows,fan,full,{confirm:rows.length}))
      }
    }
  }
  if(executable&&fixedSeed&&strictFinalEvidence&&b.carry==='KamisatoAyaka'){
    const optional=ayakaMonaTailRescue(b,prelim,confirmed,score)
    if(optional&&!finalKeys.has(signature(optional))){
      finalKeys.add(signature(optional));confirmed.push(...await track('confirmRetry',[optional],fan,full,{confirm:1}))
    }
  }
  // Re-evaluate every distinct available action sequence on the exact
  // verified mean/peak gear winners of each roster. Existing strict rows stay
  // in the pool; only missing 24-run screens are launched. A successful
  // screen never enters the ranking until its own 96-run native confirmation.
  const finalRotationSweep={status:'unavailable',rosters:0,loadouts:0,profiles:0,reused96:0,reused24:0,reusedFailed24:0,enumerationErrors:0,
    screened:0,screenFailed:0,confirmAttempts:0,confirmed:0,confirmFailed:0,resourceBlocked:0,lateLoadouts:0,anchors:[]}
  const sweepScreenHistory=[...measured,...carryMeasured]
  const sweptGear=new Set()
  async function runFinalSweep(anchors=confirmed,extraAnchors=[]){
    if(!executable||!fixedSeed||!strictFinalEvidence||typeof sim.availableRotations!=='function')return []
    const stableCitlali=new Set(anchors.filter(r=>score(r)>=0&&citlaliMeltNeedsQ(b.inventory,r.members)&&
      Number.isFinite(r.simulation?.burstCasts?.Citlali)&&r.simulation.burstCasts.Citlali>=b.rounds-.001).map(rosterKey))
    const eligible=r=>!!r&&usesTravelerSignature(r.assignments)&&
      (r.rotation?.kind==='custom'||!stableCitlali.has(rosterKey(r))||
       (r.simulation?.burstCasts?.Citlali??0)>=b.rounds-.001)
    const profilesFor=anchor=>{
      const profiles=sim.availableRotations(b.inventory,anchor.assignments,anchor.members)
      const typed=b.customRotation&&sameRoster(b.customRotation.members,anchor.members)
        ?customProfile(b.customRotation,findCustomBase(b.customRotation,profiles),b.carry):null
      return typed?[typed,...profiles]:profiles
    }
    const plan=planFinalRotationSweep({confirmed:anchors,screened:sweepScreenHistory,profilesFor,mean:roleMean,peak:rolePeak,eligible,context:sweepContext,additionalAnchors:extraAnchors,excludeGear:sweptGear})
    const fresh=plan.groups
    if(!fresh.length){if(finalRotationSweep.status==='unavailable')finalRotationSweep.status='no-verified-loadouts';return []}
    const requests=plan.requests
    // Initial pass: all stats from the helper. Late gear (if any) is measured
    // independently and counted once; rows already swept are never repeated.
    for(const g of fresh)sweptGear.add(g.gear)
    finalRotationSweep.loadouts+=fresh.length
    finalRotationSweep.rosters=new Set([...sweptGear].map(x=>JSON.parse(x)[0].slice().sort().join('|'))).size
    finalRotationSweep.profiles+=fresh.reduce((n,g)=>n+g.entries.size,0)
    finalRotationSweep.reused96+=fresh.reduce((n,g)=>n+[...g.entries.values()].filter(e=>e.full).length,0)
    finalRotationSweep.reused24+=fresh.reduce((n,g)=>n+[...g.entries.values()].filter(e=>!e.full&&sweepEvidence(e.screen,24,sweepContext)).length,0)
    finalRotationSweep.reusedFailed24+=fresh.reduce((n,g)=>n+[...g.entries.values()].filter(e=>!e.full&&e.screen?.simulation?.supported===false).length,0)
    finalRotationSweep.enumerationErrors+=plan.stats.enumerationErrors
    const ledgers=new Map()
    for(const g of fresh){
      const ledger={members:g.anchor.members,anchorId:g.anchor.rotation.id,anchorProfileHash:createHash('sha256').update(finalRotationIdentity(g.anchor)).digest('hex'),weaponArtifactIds:g.anchor.members.map(k=>
        [g.anchor.assignments[k].weaponId,...g.anchor.assignments[k].artifactIds]),
        ...(g.enumerationError?{enumerationError:true}:{}),profiles:[]}
      for(const e of g.entries.values()){
        const coverage=e.full?'reused96':e.screen?(e.screen.simulation?.supported===false?'reusedFailed24':'reused24'):'pending'
        const item={id:e.p.id,behaviorHash:createHash('sha256').update(e.key).digest('hex'),coverage,
          ...(e.fullAttempted?{confirmation:e.full?'confirmed':'priorFailed'}:{}),
          ...(coverage==='reusedFailed24'?{reason:e.screen.simulation?.reasonCode??'screen-rejected'}:{})}
        ledger.profiles.push(item);ledgers.set(e.key,item)
      }
      finalRotationSweep.anchors.push(ledger)
    }
    const optional=async(row,p,n)=>{
      try{return await simCall({row,p},n)}catch(error){
        deps.signal?.throwIfAborted();if(error?.status!==503)throw error
        finalRotationSweep.resourceBlocked++
        return {...row,rotation:p,simulation:{supported:false,reasonCode:'final-rotation-resource-blocked'}}
      }
    }
    const bare=(anchor,p)=>{
      const {simulation,comparison,alternatives,simplerRotation,specialLabel,displayObjective,offSetUpgrade,...rest}=anchor
      return {...rest,rotation:p}
    }
    if(requests.length){
      const screens=await track('finalRotationScreen',requests,fan,e=>optional(bare(e.anchor,e.p),e.p,24),{finalRotationScreen:requests.length})
      for(let i=0;i<screens.length;i++){
        const row=screens[i];requests[i].screen=row;sweepScreenHistory.push(row)
        const valid=sweepEvidence(row,24,sweepContext)
        const item=ledgers.get(requests[i].key)
        item.coverage=valid?'screened':'screenFailed'
        if(!valid)item.reason=row.simulation?.reasonCode??'screen-rejected'
        finalRotationSweep.screened++;if(!valid)finalRotationSweep.screenFailed++
        if(valid&&screenedByRoster.has(rosterKey(row)))screenedByRoster.get(rosterKey(row)).push(row)
      }
    }
    const tasks=fresh.map(group=>({group,queues:finalConfirmQueues(group,{mean:roleMean,peak:rolePeak,eligible,context:sweepContext})}))
      .filter(x=>x.queues.some(q=>q.length))
    const batches=tasks.length?await track('finalRotationConfirm',tasks,fan,async ({queues})=>{
      // Confirm each loadout's best remaining sample for mean and peak. If
      // one fails a strict proof, proceed to the next distinct candidate.
      const finished=new Map(), added=[]
      for(let i=0;i<queues.length;i++){
        const metric=i===0?roleMean:rolePeak
        for(const entry of queues[i]){
          let row=finished.get(entry.key)
          if(!row){
            row=await optional(bare(entry.screen,entry.screen.rotation),entry.screen.rotation,96)
            finished.set(entry.key,row);finalRotationSweep.confirmAttempts++
            const item=ledgers.get(entry.key)
            // A role can legitimately change between the 24-run screen and
            // the 96-run confirmation. Keep complete evidence for either lane;
            // the primary ranking still checks roleMean/rolePeak, while the
            // independently processed secondary tab can now reuse this proof.
            const qualifiedRole=roleMean(row)>=0||secondaryEvidence(row,96,sweepContext,b.carry)
            if(sweepEvidence(row,96,sweepContext)&&eligible(row)&&qualifiedRole){
              item.confirmation='confirmed';added.push(row);finalRotationSweep.confirmed++
            }else{
              item.confirmation='failed';item.confirmationReason=row.simulation?.reasonCode??'confirmation-rejected'
              finalRotationSweep.confirmFailed++
            }
          }
          if(sweepEvidence(row,96,sweepContext)&&eligible(row)&&metric(row)>=0)break
          if(row.simulation?.reasonCode==='final-rotation-resource-blocked')break
        }
      }
      return added
    },{finalRotationConfirm:tasks.length}):[]
    finalRotationSweep.status=finalRotationSweep.enumerationErrors||finalRotationSweep.resourceBlocked?'partial':'complete'
    return batches.flat()
  }
  confirmed.push(...await runFinalSweep())
  // A supported exact source can become the best through the final rotation
  // sweep, after the ordinary source-set lane has already run. Reserve one
  // independently measured late-set proposal without rewriting earlier ranks.
  if(executable&&fixedSeed&&strictFinalEvidence&&!b.customRotation){
    const lateSet=proposeSourceMeasuredSetChallenger({
      carry:b.carry,confirmed,perTeam,inventory:gearInventory,searchGear:searchGearPrepared,score,usesTravelerSignature,late:true
    })
    if(lateSet&&!finalKeys.has(signature(lateSet))){
      finalKeys.add(signature(lateSet));gearCount++;proposedTrials++
      const candidate=await track('confirm',[lateSet],fan,async row=>{
          try{return await full(row)}catch(error){
            deps.signal?.throwIfAborted();if(error?.status!==503)throw error
            finalRotationSweep.resourceBlocked++;finalRotationSweep.status='partial'
            return {...row,simulation:{supported:false,reasonCode:'final-rotation-resource-blocked'}}
          }
        },{confirm:1})
      const qualified=candidate.filter(r=>strictMeasuredSetResult(r)&&sweepEvidence(r,96,sweepContext))
      confirmed.push(...qualified)
      if(qualified.length){
        const before=finalRotationSweep.loadouts
        confirmed.push(...await runFinalSweep(confirmed,qualified))
        finalRotationSweep.lateLoadouts+=finalRotationSweep.loadouts-before
      }
    }
  }
  // Test source-verified damage/high-base-ATK weapon alternatives when the
  // final exact source uses Favonius. Keep every artifact and other weapon.
  // This is intentionally narrow: Favonius remains preferred where needed.
  if(executable&&fixedSeed&&strictFinalEvidence&&!b.customRotation){
    const drafts=proposeSourceMeasuredSupportWeapons({carry:b.carry,confirmed,perTeam,inventory:gearInventory,score})
    const novel=drafts.filter(row=>{
      const key=signature(row)
      if(finalKeys.has(key)||!usesTravelerSignature(row.assignments))return false
      // A weapon-dependent source must still resolve to the same behavior.
      const p=sim.availableRotations(b.inventory,row.assignments,row.members).find(p=>p.id===row.rotation.id&&profileKey(p)===profileKey(row.rotation))
      if(!p)return false
      finalKeys.add(key);gearCount++;proposedTrials++;return true
    })
    if(novel.length){
      const candidate=await track('confirm',novel,fan,async row=>{
          try{return await full(row)}catch(error){
            deps.signal?.throwIfAborted();if(error?.status!==503)throw error
            finalRotationSweep.resourceBlocked++;finalRotationSweep.status='partial'
            return {...row,simulation:{supported:false,reasonCode:'final-rotation-resource-blocked'}}
          }
        },{confirm:novel.length})
      const qualified=candidate.filter(r=>strictMeasuredSetResult(r)&&sweepEvidence(r,96,sweepContext))
      confirmed.push(...qualified)
      if(qualified.length){
        const before=finalRotationSweep.loadouts
        confirmed.push(...await runFinalSweep(confirmed,qualified))
        finalRotationSweep.lateLoadouts+=finalRotationSweep.loadouts-before
      }
    }
  }
  // Count different physical carry loadouts with a numerical simulation,
  // not role-set drafts, total roster count or repeated rotation profiles.
  const measuredCarry=new Map()
  function countCarry(row,assignments=row.assignments){
    if(!assignments?.[b.carry])return
    const key=rosterKey(row)
    if(!measuredCarry.has(key))measuredCarry.set(key,new Set())
    measuredCarry.get(key).add(gearKey(assignments,[b.carry]))
  }
  for(const row of [...good,...rvGood,...supportGood,...weaponAlternatives,...giftAlternatives,...carryMeasured,...inactiveMeasured])if(roleMean(row)>=0)countCarry(row)
  const citlaliTwice=r=>Number.isFinite(r.simulation?.burstCasts?.Citlali)&&
    r.simulation.burstCasts.Citlali>=b.rounds-.001
  const citlaliProtected=new Set(confirmed.filter(r=>score(r)>=0&&citlaliMeltNeedsQ(b.inventory,r.members)&&
    citlaliTwice(r)).map(rosterKey))
  const citlaliCanRank=r=>r.rotation?.kind==='custom'||!citlaliProtected.has(rosterKey(r))||citlaliTwice(r)
  const byRoster=new Map()
  for(const row of confirmed.filter(x=>score(x)>=0&&citlaliCanRank(x)).sort(sortRows)){
    countCarry(row)
    const k=rosterKey(row)
    if(!byRoster.has(k))byRoster.set(k,[])
    byRoster.get(k).push(row)
  }
  const rotationAlternatives=(winner,rows)=>{
    // Late sweeps pool evidence from both roles and failed measurements.
    // A card's alternatives belong to its ranked role, never to a different
    // damage leader or an unconfirmed score.
    const others=rows.filter(row=>row!==winner&&meanScore(row)>=0&&role(row)===role(winner)&&
      row.simulation.iterations===winner.simulation.iterations&&row.simulation.seed===winner.simulation.seed&&
      row.simulation.rounds===winner.simulation.rounds&&row.simulation.targetLevel===winner.simulation.targetLevel&&
      row.simulation.targetResistance===winner.simulation.targetResistance&&
      (!strictFinalEvidence||sweepEvidence(row,96,sweepContext)))
    const best=new Map()
    for(const row of others.filter(x=>sameGear(winner,x)))
      if(row.rotation.id!==winner.rotation.id&&!best.has(row.rotation.id))best.set(row.rotation.id,row)
    return [...best.values()].sort((a,b)=>Number(flinsCompareIds.includes(b.rotation.id))-Number(flinsCompareIds.includes(a.rotation.id))).slice(0,4).map(x=>({
      label:x.rotation.label,kind:x.rotation.kind,steps:x.rotation.steps,instructions:x.rotation.instructions,description:x.rotation.description,sourceAuthor:x.rotation.sourceAuthor,
      body:x.rotation.body,source:x.rotation.source,id:x.rotation.id,baseId:x.rotation.baseId,members:x.rotation.members,
      dps:x.simulation.dps,cumulativePeak:x.simulation.cumulativePeak??null,duration:x.simulation.duration,sampleBurstVariants:x.simulation.sampleBurstVariants,
      ...(role(x)==='other'?{...roleDetails(b.carry,x),memberDps:x.simulation.memberDps}:{}),
      difference:x.simulation.dps-winner.simulation.dps,
      peakDifference:peakScore(x)>=0&&peakScore(winner)>=0?peakScore(x)-peakScore(winner):null
    }))
  }
  const playing=[...byRoster.values()].map(rows=>{
    const first=rows[0]
    const winner=findDeepwoodTiePeer(first,rows,96)??first
    const neferPairs=rosterKey(winner)===['Columbina','Lauma','Nefer','Sucrose'].join('|')?layoutIds.flatMap(id=>{
      const x=confirmed.find(row=>row.gearSource===id&&row.rotation?.id==='nefer-simple'&&roleMean(row)>=0)
      return x?[{gearSource:id,dps:x.simulation.dps,cumulativePeak:x.simulation.cumulativePeak,duration:x.simulation.duration,rounds:x.simulation.rounds,iterations:x.simulation.iterations,seed:x.simulation.seed,burstCasts:x.simulation.burstCasts}]:[]
    }):[]
    return {...winner,...(neferPairs.length?{supportLayoutComparison:neferPairs}:{}),alternatives:rotationAlternatives(winner,rows)}
  })
  const lateSweepAnchors=[]
  if(b.compareEquipped)await track('comparison',playing.slice(0,b.limit??8),fan,async winner=>{
    const own=wornByRoster.get(rosterKey(winner))
    const carry=withEquippedCarry(winner.assignments,own,b.carry,winner.members)
    let reference=winner.assignments
    const old={assignments:winner.assignments,simulation:winner.simulation}
    const tasks=new Map([[gearKey(old.assignments,winner.members),Promise.resolve(old.simulation)]])
    const simulateVariant=async variant=>{
      if(!variant.available)return variant
      const id=gearKey(variant.assignments,winner.members)
      if(!tasks.has(id))tasks.set(id,simCall({row:{...winner,assignments:variant.assignments},p:winner.rotation},96).then(x=>x.simulation))
      const simulation=await tasks.get(id)
      if(simulation?.supported&&Number.isFinite(simulation.dps)&&usesTravelerSignature(variant.assignments))countCarry(winner,variant.assignments)
      return {...variant,simulation,identicalToSelected:id===gearKey(reference,winner.members),changes:changedPieces(variant.assignments,reference,b.carry)}
    }
    // Run at most one extra CLI per roster at a time to preserve the request concurrency cap.
    let carryOnly=await simulateVariant(carry), challenger
    if(usesTravelerSignature(carryOnly.assignments)&&score({...winner,simulation:carryOnly.simulation})>score(winner)){
      // Safety net: same supports, exact same sequence/target, only the carry
      // changed. Never recommend reverting the stronger worn carry in this pair.
      reference=carryOnly.assignments
      winner.assignments=reference;winner.simulation=carryOnly.simulation
      winner.gearSource='carry-worn';winner.alternatives=[]
      lateSweepAnchors.push({...winner})
      challenger=await simulateVariant({available:true,assignments:old.assignments})
      carryOnly={...carryOnly,identicalToSelected:true,changes:[]}
    }else if(carryOnly.identicalToSelected){
      const wornKey=gearKey(reference,[b.carry])
      for(const contender of byRoster.get(rosterKey(winner))??[]){
        if(gearKey(contender.assignments,[b.carry])===wornKey)continue
        const mixed={...reference,[b.carry]:contender.assignments[b.carry]}
        if(checkAssignment(mixed,winner.members).length)continue
        challenger=await simulateVariant({available:true,assignments:mixed})
        if(challenger.simulation?.supported)break
      }
    }
    const all=await simulateVariant(own)
    winner.comparison={carry:b.carry,carryOnly,all,challenger,seed:fixedSeed??null,
       target:{level:b.targetLevel,resistance:b.targetResistance,freezable:b.freezable},rankedCurrentCarry:!!own.assignments[b.carry]&&usesTravelerSignature(own.assignments)}
  })
  if(playing.some(r=>citlaliMeltNeedsQ(b.inventory,r.members)&&r.rotation?.kind!=='custom'&&
    Number.isFinite(r.simulation?.burstCasts?.Citlali)&&!citlaliTwice(r)))
    warnings.push('Ситлали не набирает ульту на каждый круг: показана проверенная запасная ротация.')
  for(const row of playing)row.carryBuildsTested=measuredCarry.get(rosterKey(row))?.size??0
  playing.sort(sortRows)
  const offRoleRoster=new Set(confirmed.filter(x=>role(x)==='other').map(rosterKey))
  const missingRoleEvidence=new Set(confirmed.filter(x=>role(x)==='missing').map(rosterKey))
  const safeUnverified=x=>score(x)<0&&(meanScore(x)<0||role(x)==='main')
  // A usable 24-run mean with no peak is screening data, not a published
  // measurement. Prefer an eligible final mean; preserve the roster as a
  // nonnumeric suggestion if no full confirmation supplies evidence.
  const unverified=confirmed.filter(safeUnverified)
  const finalFallback=unverified.filter(x=>x.simulation?.iterations===96&&roleMean(x)>=0).sort(sortRows)
  const nonNumeric=x=>meanScore(x)<0?x:{...x,simulation:{supported:false,reason:'Финальный замер не подтверждён.'}}
  const bestUnverified=[...finalFallback,...unverified.map(nonNumeric),...preview,...prelim.filter(safeUnverified).map(nonNumeric)]
  // Show at most one unscored recommendation per roster, not synthetic DPS.
  const verifiedRoster=new Set(playing.map(rosterKey))
  const noScore=new Map()
  for(const item of bestUnverified){
    const key=rosterKey(item)
    if(!verifiedRoster.has(key)&&!noScore.has(key)){
      const peakMissing=b.objective==='peak'&&roleMean(item)>=0&&rolePeak(item)<0
      noScore.set(key,peakMissing?{...item,notRankedReason:'По среднему DPS есть результат, но нет данных накопительного пика.'}:item)
    }
  }
  if(b.objective==='peak'&&prelim.some(x=>roleMean(x)>=0&&rolePeak(x)<0))warnings.push('Часть вариантов без пригодной кривой пика не участвует в рейтинге по пику.')
  if(noProfile.length) warnings.push('Для части отрядов пока нет модели или рабочей ротации.')
  if(!executable) warnings.push('Числового DPS нет: симулятор не подключён.')
  if(!playing.length&&offRoleRoster.size){/* secondary availability is determined after independent confirmations */}
  else if(!playing.length&&missingRoleEvidence.size)warnings.push('Симулятор не подтвердил вклад каждого героя в урон.')
  else if(good.length&&!playing.length) warnings.push('Проверка финалистов не завершилась; предварительные числа скрыты.')
  if(!roster.teams.length) warnings.push('Нет подходящего полного состава из доступных персонажей.')
  const results=b.limit===null?playing:[...playing,...[...noScore.values()].filter(r=>role(r)!=='other')].slice(0,b.limit)
  const resultSignature=finalRotationIdentity
  const signatures=new Set(results.map(row=>resultSignature(row)))
  const additions=[]
  // Alternate objective winners are serialized from confirmed rows, not from
  // the already-decorated primary cards. Preserve their exact-gear rotations.
  const confirmedByGear=new Map()
  const gearRowKey=row=>rosterKey(row)+'@'+physicalGear(row)
  for(const row of confirmed){
    if(roleMean(row)<0||!citlaliCanRank(row))continue
    const key=gearRowKey(row)
    if(!confirmedByGear.has(key))confirmedByGear.set(key,[])
    confirmedByGear.get(key).push(row)
  }
  const addVerified=(row,label,objective)=>{
    if(!row||signatures.has(resultSignature(row)))return
    const metric=objective==='peak'?rolePeak:roleMean
    const sameLoadout=(confirmedByGear.get(gearRowKey(row))??[]).filter(x=>metric(x)>=0)
      .sort((a,b)=>metric(b)-metric(a)||b.heuristicScore-a.heuristicScore)
    additions.push({...row,specialLabel:label,displayObjective:objective,
      alternatives:rotationAlternatives(row,sameLoadout)});signatures.add(resultSignature(row))
  }
  for(const other of onePerRoster([...confirmed,...playing].filter(x=>otherScore(x)>=0&&citlaliCanRank(x)).sort(alternateOrder))){
    addVerified(findDeepwoodTiePeer(other,confirmed,96)??other,
      otherMetric==='average'?'Лидер по среднему DPS':'Лидер по пиковому DPS',otherMetric)
  }
  // Expose the recovered source even if a less restrictive generated
  // rotation scored higher. This is a fully measured alternate, not a second
  // winner or a replacement for the selected objective.
  for(const row of confirmed.filter(x=>x.gearSource==='required-burst-er-recovery'&&strictFinalEvidence&&
      x.simulation?.iterations===96&&x.simulation.roundProof?.complete&&roleMean(x)>=0&&citlaliCanRank(x))){
    addVerified(row,'Проверенный вариант: ВЭ для обязательных ульт',score(row)>=0?b.objective:'average')
  }
  addVerified([...confirmed,...playing].filter(x=>x.gearSource==='mona-noblesse'&&score(x)>=0).sort(sortRows)[0],
    'Проверенный вариант: Мона в 4× Знати',b.objective)
  if(b.objective==='peak')addVerified([...confirmed,...playing].filter(x=>x.gearSource==='mona-noblesse'&&roleMean(x)>=0).sort((a,b)=>roleMean(b)-roleMean(a))[0],
    'Мона в 4× Знати: лучший средний DPS', 'average')
  // Display-only comparison. Never modify the ranking, ordinary confirmations,
  // or counters. In particular, don't attach stale equipment comparisons after
  // the worn-carry lane has replaced a winner's physical items.
  if(fixedSeed!==undefined&&['Mavuika','Skirk'].includes(b.carry)){
    const knownEasy=row=>rotationEase(b.carry,row.rotation)?.level==='easy'
    const confirmedEasy=new Map()
    const fullEvidence=(row,iterations)=>{
      const r=row.simulation
      return r?.supported===true&&r.profileId===row.rotation?.id&&r.iterations===iterations&&r.rounds===b.rounds&&
        r.seed===fixedSeed&&r.targetLevel===b.targetLevel&&r.targetResistance===b.targetResistance
    }
    for(const row of confirmed){
      if(!knownEasy(row)||!fullEvidence(row,96))continue
      const key=rosterKey(row)
      if(!confirmedEasy.has(key))confirmedEasy.set(key,[])
      confirmedEasy.get(key).push(row)
    }
    const attempted=new Set(confirmed.map(signature))
    let remaining=1
    for(const winner of [...results,...additions]){
      if(rotationEase(b.carry,winner.rotation)?.level!=='technical'||!fullEvidence(winner,96))continue
      const metric=(winner.displayObjective??b.objective)==='peak'?rolePeak:roleMean
      const topScore=metric(winner)
      if(topScore<0)continue
      const key=rosterKey(winner)
      const comparable=row=>knownEasy(row)&&sameGear(winner,row)&&metric(row)>=0&&
        (row.rotation.distance||0)===(winner.rotation.distance||0)&&profileKey(row.rotation)!==profileKey(winner.rotation)
      const best=rows=>rows.filter(comparable).sort((a,z)=>metric(z)-metric(a))[0]
      let easier=best(confirmedEasy.get(key)??[])
      // If normal confirmation picked different gear for the easy sequence,
      // test at most one already measured same-gear candidate in this request.
      // This is never pooled back into the ranked candidates.
      if(!easier&&remaining){
        const prepared=best((screenedByRoster.get(key)??[]).filter(row=>fullEvidence(row,24)&&!attempted.has(signature(row))))
        if(prepared){
          remaining--;deps.signal?.throwIfAborted()
          try{
            const fullEasy=await full(prepared)
            if(fullEvidence(fullEasy,96)&&comparable(fullEasy))easier=fullEasy
          }catch{
            // Low available RAM or a failed optional comparison is not
            // evidence against the already completed ranked results.
            deps.signal?.throwIfAborted()
          }
        }
      }
      if(easier&&metric(easier)<=topScore)winner.simplerRotation={
        rotation:easier.rotation,simulation:easier.simulation,easeReason:rotationEase(b.carry,easier.rotation).reason,
      }
    }
  }
  // Additive only: do not pool sparse-weapon proposals into the legacy weapon
  // budget or standings before all normal probes, confirmations and easy A/Bs
  // have finished. The normal rows and their order must remain intact.
  let sparseScreened=0,sparseConfirmed=0,sparseQualified=0
  if(executable&&fixedSeed&&strictFinalEvidence){
    const anchors=playing.filter(row=>row.members.some(k=>row.assignments[k]?.artifactIds?.includes(null))).slice(0,6)
    if(anchors.length){
      const seen=new Set([...confirmed,...measured,...results,...additions].filter(r=>r?.rotation).map(signature))
      const alternatives=[]
      for(const anchor of anchors){
        const utility=supportWeaponMembers(anchor)
        const opts={weaponTypes:{...b.weaponTypes,...sim.knownWeaponTypes},characterWeaponTypes:sim.knownCharacterWeaponTypes,
          roleProfiles:gear.gearProfiles,utilitySupports:utility,respectLocks:b.respectLocks,limit:3}
        const ordinary=proposeSupportWeaponNeighbors(b.inventory,anchor.members,anchor.assignments,opts).map(x=>x.assignments)
        const books=utility.includes('Mona')&&anchor.simulation.burstCasts?.Mona>0
          ?proposeMonaSupportBooks(b.inventory,anchor.members,anchor.assignments,opts):[]
        const rows=[]
        for(const assignments of [...books,...ordinary]){
          if(!usesTravelerSignature(assignments)||checkAssignment(assignments,anchor.members,{allowPartial:true}).length)continue
          const row={members:anchor.members,roles:anchor.roles,archetype:anchor.archetype,priority:anchor.priority,
            heuristicScore:anchor.heuristicScore,assignments,rotation:anchor.rotation,gearSource:'sparse-support-weapon'}
          const key=signature(row)
          if(seen.has(key))continue
          seen.add(key);rows.push(row)
        }
        if(rows.length)alternatives.push(rows)
        if(alternatives.length===3)break
      }
      // Maximum four screens, two finals TOTAL per request, not per roster.
      const asks=[]
      for(let i=0;i<3;i++)for(const group of alternatives)if(group[i]&&asks.length<4)asks.push(group[i])
      if(asks.length){
        const optional=async(r,n)=>{
          try{return await simCall({row:r,p:r.rotation},n)}
          catch(err){deps.signal?.throwIfAborted();if(err?.status!==503)throw err
            return {...r,simulation:{supported:false,reasonCode:'optional-resource-unavailable'}}}
        }
        const checked=await track('supportWeaponCheck',asks,1,r=>optional(r,24))
        sparseScreened=asks.length
        const viable=checked.filter(r=>roleMean(r)>=0&&r.simulation.iterations===24&&r.simulation.seed===fixedSeed)
        const ranked=[...viable].sort(sortConfirmedCandidates),other=[...viable].sort(sortAlternateCandidates)
        const finals=[...new Set([ranked[0],other[0],...ranked].filter(Boolean))].slice(0,2)
        if(finals.length){
          const extra=await track('confirm',finals,1,r=>optional(r,96))
          sparseConfirmed=extra.length
          for(const row of extra){
            const z=row.simulation
            if(roleMean(row)<0||!citlaliCanRank(row)||z.iterations!==96||z.seed!==fixedSeed||z.rounds!==b.rounds||z.profileId!==row.rotation.id||
               z.targetLevel!==b.targetLevel||z.targetResistance!==b.targetResistance||z.roundProof?.complete!==true)continue
            ++sparseQualified
            const k=rosterKey(row),prior=[...confirmed,...playing,...additions].filter(v=>rosterKey(v)===k&&citlaliCanRank(v))
            const bestFor=metric=>Math.max(-1,...prior.map(metric))
            const avg=roleMean(row)>bestFor(roleMean),peak=rolePeak(row)>bestFor(rolePeak)
            if(avg||peak){
              addVerified(row,'Проверенный вариант оружия поддержки',avg&&peak?b.objective:avg?'average':'peak')
              lateSweepAnchors.push(row)
            }
          }
        }
      }
    }
  }
  // Equipment comparison may promote a worn carry and the sparse-gear lane
  // may discover a better physical loadout after ordinary ranking. Evaluate
  // every available rotation on those newly promoted exact gears too. Keep
  // old cards as verified alternatives, never copy stale comparison detail.
  if(lateSweepAnchors.length&&fixedSeed&&strictFinalEvidence){
    const before=finalRotationSweep.loadouts
    const extra=await runFinalSweep([...confirmed,...lateSweepAnchors],lateSweepAnchors)
    finalRotationSweep.lateLoadouts+=finalRotationSweep.loadouts-before
    confirmed.push(...extra)
    const changed=new Set(lateSweepAnchors.map(rosterKey))
    for(const row of [...lateSweepAnchors,...extra]){
      if(score(row)>=0&&citlaliMeltNeedsQ(b.inventory,row.members)&&citlaliTwice(row))citlaliProtected.add(rosterKey(row))
      if(roleMean(row)<0||!citlaliCanRank(row))continue
      const key=gearRowKey(row)
      if(!confirmedByGear.has(key))confirmedByGear.set(key,[])
      confirmedByGear.get(key).push(row)
    }
    for(const key of changed){
      const ranked=[...confirmed,...playing,...additions].filter(r=>rosterKey(r)===key&&citlaliCanRank(r))
      const leader=ranked.filter(r=>score(r)>=0).sort(sortRows)[0]
      const at=results.findIndex(r=>rosterKey(r)===key)
      if(leader&&at>=0&&resultSignature(leader)!==resultSignature(results[at])){
        const old=results[at]
        results[at]={...leader,alternatives:rotationAlternatives(leader,ranked)}
        const ai=additions.findIndex(r=>resultSignature(r)===resultSignature(leader))
        if(ai>=0)additions.splice(ai,1)
        if(!additions.some(r=>resultSignature(r)===resultSignature(old)))additions.push({...old,specialLabel:'Проверенный вариант ротации',displayObjective:b.objective})
        signatures.add(resultSignature(old));signatures.add(resultSignature(leader))
      }
      const other=ranked.filter(r=>otherScore(r)>=0).sort(alternateOrder)[0]
      addVerified(other,otherMetric==='average'?'Лидер по среднему DPS':'Лидер по пиковому DPS',otherMetric)
    }
    results.sort(sortRows)
  }
  // Independent other-carry lane: no displacement of primary finalists.
  const secondaryConfirmed=[],secondaryMainProofs=[]
  let secondaryMainPromoted=0
  const secondarySweep={screened:0,confirmAttempts:0,resourceBlocked:0,loadouts:0,profiles:0,enumerationErrors:0}
  if(executable&&fixedSeed&&strictFinalEvidence&&typeof sim.availableRotations==='function'){
    const om=r=>secondaryEvidence(r,r?.simulation?.iterations,sweepContext,b.carry)?meanScore(r):-1
    const op=r=>om(r)>=0?peakScore(r):-1
    const attempted=new Map(confirmed.map(r=>[signature(r),r]))
    const queues=secondaryCandidateQueues([...sweepScreenHistory,...rvMeasured,...supportMeasured,...weaponMeasured,...giftMeasured,...carryMeasured,...inactiveMeasured].filter(r=>secondaryEvidence(r,24,sweepContext,b.carry)),om,op)
    const optional=async(row,p,n)=>{
      try{return await simCall({row,p},n)}catch(e){
        deps.signal?.throwIfAborted();if(e?.status!==503)throw e
        secondarySweep.resourceBlocked++;return {...row,rotation:p,simulation:{supported:false,reasonCode:'secondary-resource-blocked'}}
      }
    }
    for(const row of confirmed)if(secondaryEvidence(row,96,sweepContext,b.carry))secondaryConfirmed.push(row)
    if(queues.length){
      const checked=await track('confirmRetry',queues,fan,async qs=>{
        const added=[]
        for(let i=0;i<qs.length;i++){
          for(const row of qs[i]){
            if(!usesTravelerSignature(row.assignments))continue
            const key=signature(row)
            let r=attempted.get(key)
            if(!r){
              secondarySweep.confirmAttempts++
              r=await optional({...row,simulation:undefined},row.rotation,96)
              attempted.set(key,r)
              if(secondaryEvidence(r,96,sweepContext,b.carry))added.push(r)
              else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
            }
            if((i===0?om(r):op(r))>=0||r.simulation?.reasonCode==='secondary-resource-blocked')break
          }
        }
        return added
      })
      secondaryConfirmed.push(...checked.flat())
    }
    // Exact Noelle/Furina/Yelan/Xilonen source: the huge generic ER hint
    // can discard 4MH on the on-field healer/driver before native screening.
    // Test at most two fixed-weapon/support-artifact alternatives separately.
    // Keep only complete paired native proof; normal rankings still decide.
    if(b.carry==='Noelle'&&!b.customRotation){
      const anchor=secondaryConfirmed.filter(isNoelleSourceDriver).sort((a,b)=>meanScore(b)-meanScore(a))[0]
      const opts=anchor&&perTeam.find(x=>rosterKey(x.team)===rosterKey(anchor))?.options
      if(anchor&&opts){
        const drafts=proposeNoelleSourceDriver(gearInventory,anchor,searchGearPrepared,opts)
        const requests=drafts.map(d=>({...anchor,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,simulation:undefined}))
        const screens=await track('finalRotationScreen',requests,1,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length
        gearCount+=drafts.length
        sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const full=await track('finalRotationConfirm',viable,1,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=full.length
        for(const r of full){
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    const protectedCitlali=new Set(secondaryConfirmed.filter(r=>citlaliMeltNeedsQ(b.inventory,r.members)&&(r.simulation.burstCasts?.Citlali??0)>=b.rounds-.001).map(rosterKey))
    const eligible=r=>!!r&&usesTravelerSignature(r.assignments)&&(r.rotation?.kind==='custom'||!protectedCitlali.has(rosterKey(r))||(r.simulation?.burstCasts?.Citlali??0)>=b.rounds-.001)
    const profilesFor=r=>{
      const ps=sim.availableRotations(b.inventory,r.assignments,r.members)
      const typed=b.customRotation&&sameRoster(b.customRotation.members,r.members)?customProfile(b.customRotation,findCustomBase(b.customRotation,ps),b.carry):null
      return typed?[typed,...ps]:ps
    }
    const allConfirmed=[...confirmed,...secondaryConfirmed]
    const plan=planFinalRotationSweep({confirmed:allConfirmed,screened:sweepScreenHistory,profilesFor,mean:om,peak:op,eligible,context:sweepContext})
    Object.assign(secondarySweep,{loadouts:plan.stats.loadouts,profiles:plan.stats.profiles,enumerationErrors:plan.stats.enumerationErrors})
    if(plan.requests.length){
      const screens=await track('finalRotationScreen',plan.requests,fan,e=>optional({...e.anchor,simulation:undefined,rotation:e.p},e.p,24))
      secondarySweep.screened+=screens.length
      screens.forEach((r,i)=>{plan.requests[i].screen=r;sweepScreenHistory.push(r)})
    }
    const groups=plan.groups.map(g=>finalConfirmQueues(g,{mean:om,peak:op,eligible,context:sweepContext})).filter(q=>q.some(a=>a.length))
    if(groups.length){
      const batches=await track('finalRotationConfirm',groups,fan,async qs=>{
        const done=new Map(),added=[]
        for(let i=0;i<qs.length;i++){
          for(const e of qs[i]){
            if(!done.has(e.key)){
              secondarySweep.confirmAttempts++
              const r=await optional({...e.screen,simulation:undefined},e.p,96);done.set(e.key,r)
              if(secondaryEvidence(r,96,sweepContext,b.carry)&&eligible(r))added.push(r)
              else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0&&usesTravelerSignature(r.assignments))secondaryMainProofs.push(r)
            }
            const r=done.get(e.key)
            if(eligible(r)&&(i===0?om(r):op(r))>=0||r.simulation?.reasonCode==='secondary-resource-blocked')break
          }
        }
        return added
      })
      secondaryConfirmed.push(...batches.flat())
    }
    // The exact Kazuha source is a narrow late rescue only when neither role
    // has any complete ranked result on ordinary gear. A 24-trial success
    // followed by failed mandatory-Q finals must not prevent this reserve.
    // Existing primary/secondary scores and ordinary screening are unchanged.
    for(const {team,builds,options,kazuhaSourceAnchors} of perTeam.filter(x=>x.kazuhaSourceAnchors?.length)){
      const key=rosterKey(team)
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      if(prior.some(r=>rosterKey(r)===key&&sweepEvidence(r,96,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,96,sweepContext,b.carry))))continue
      // Prefer the support layout from a measured source screen that later
      // failed 96 trials. Its support stats are evidenced, even though its
      // carry did not sustain Q. Stock drafts remain bounded fallbacks.
      const measuredAnchors=[...prelim,...sweepScreenHistory].filter(r=>rosterKey(r)===key&&
        sweepEvidence(r,24,sweepContext)&&(r.rotation?.id===kazuhaSourceEnergyId||r.rotation?.id===kazuhaSourceEnergyId+'-support-q-ready'))
        .sort((a,b)=>meanScore(b)-meanScore(a)).map(r=>({assignments:r.assignments,score:r.heuristicScore}))
      const kazuhaSourceDrafts=proposeKazuhaSourceEnergy(gearInventory,team.members,searchGearPrepared,{options,anchors:[...measuredAnchors,...kazuhaSourceAnchors]})
      const tried=new Set([...sweepScreenHistory,...prelim].map(r=>signature(r)))
      const asks=[]
      for(const draft of kazuhaSourceDrafts){
        if(!usesTravelerSignature(draft.assignments))continue
        const row={...team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource}
        const ps=sim.availableRotations(b.inventory,draft.assignments,team.members).filter(p=>
          (p.id===kazuhaSourceEnergyId||p.id===kazuhaSourceEnergyId+'-support-q-ready')&&p.requiredBursts?.KaedeharaKazuha===1)
        let added=false
        for(const p of ps){
          const id=signature({...row,rotation:p})
          if(tried.has(id))continue
          tried.add(id);asks.push({row,p});added=true
        }
        if(added&&!builds.some(x=>gearKey(x.assignments,team.members)===gearKey(draft.assignments,team.members)))gearCount++
      }
      const screens=await track('finalRotationScreen',asks,1,x=>optional(x.row,x.p,24))
      secondarySweep.screened+=screens.length
      sweepScreenHistory.push(...screens)
      const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
      // At most two exact source variants on three physical gear drafts.
      // Confirm every viable trial so the intended role cannot compete
      // against unconfirmed numerics, and retain whichever role wins.
      const full=await track('finalRotationConfirm',viable,1,r=>optional({...r,simulation:undefined},r.rotation,96))
      secondarySweep.confirmAttempts+=full.length
      for(const r of full){
        if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
        else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
      }
    }
    // Vesna's direct Stellar-Swirl hits reward her actual ATK/EM/Crit
    // Scarlet Proof gear, not the generic Anemo/HP/DEF fallback. Keep the
    // completed ordinary search, and challenge only its native-proven source
    // on identical teammate gear. Both metrics must compare actual 96 trials.
    if(!b.customRotation&&b.carry==='Vesna'){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>x.team.members[0]==='Vesna').slice(0,4)){
        const k=rosterKey(entry.team)
        const anchor=prior.filter(r=>rosterKey(r)===k&&r.rotation?.id?.startsWith('source-')&&
          r.rotation.kind!=='custom'&&sweepEvidence(r,96,sweepContext)).sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor||!anchor.assignments||checkAssignment(anchor.assignments,anchor.members).length)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeVesnaStellarGear(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const row={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation}
          const id=signature(row)
          if(tried.has(id))continue
          tried.add(id);gearCount++;asks.push(row)
        }
        const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // Valeriy's real quill shield and ATK scaling are distinct from a
    // generic Electro personal-DPS build. Challenge the two audited Mitya
    // sources with up to two owned alternates, preserving the already
    // confirmed carry/other supporters and their exact rotation/96 proof.
    if(!b.customRotation&&b.carry==='Mitya'){
      const sourceIds=new Set(['source-mitya-gamewith-yam-val-odette','source-mitya-love-odette-valeriy-7-3'])
      const accepted=p=>sourceIds.has(p?.id)||sourceIds.has(p?.baseId)
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>x.team.members.includes('Valeriy'))){
        const k=rosterKey(entry.team)
        const anchor=prior.filter(r=>rosterKey(r)===k&&accepted(r.rotation)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor||!anchor.assignments||checkAssignment(anchor.assignments,anchor.members).length)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeValeriySupportGear(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const row={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation}
          const id=signature(row)
          if(tried.has(id))continue
          tried.add(id);gearCount++;asks.push(row)
        }
        const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // Odette's support/direct Stellar profile on the four measured
    // sources below does not require her Q every round. Re-equip only
    // Odette on the best strictly evidenced (including late Vesna and
    // Valeriy) anchor; all other members, action source and proof stay.
    if(!b.customRotation&&['Vesna','Mitya'].includes(b.carry)){
      const sourceIds=new Set(['source-vesna-anastasya-odette-vodyanitsa-love-7-3','source-guide-low-vesna-odette-diona-faruzan',
        'source-mitya-gamewith-yam-val-odette','source-mitya-love-odette-valeriy-7-3'])
      const accepted=p=>sourceIds.has(p?.id)||sourceIds.has(p?.baseId)
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>x.team.members.includes('Odette'))){
        const k=rosterKey(entry.team)
        const anchor=prior.filter(r=>rosterKey(r)===k&&accepted(r.rotation)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor||!anchor.assignments||checkAssignment(anchor.assignments,anchor.members).length)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeOdetteStellarSupportGear(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const row={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation}
          const id=signature(row)
          if(tried.has(id))continue
          tried.add(id);gearCount++;asks.push(row)
        }
        const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // Compare ATK/ER on real C6 Qiqi after a sourced Stellar-Conduct result
    // has already passed full proof. Keep the original row and all three
    // teammates' physical items; the native model, not ATK alone, chooses.
    if(!b.customRotation&&['YumemizukiMizuki','Sandrone','Nicole','Anastasya'].includes(b.carry)&&b.inventory.characters.find(c=>c.key==='Qiqi')?.constellation===6){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>qiqiSourceRoster(x.team.members))){
        const k=rosterKey(entry.team),anchor=prior.filter(r=>rosterKey(r)===k&&qiqiSourceProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeQiqiConduct(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation},id=signature(r)
          if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
        }
        const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // KQM Nicole E-only Stellar-Conduct: optional ATK/ATK set comparison.
    // Select the best already-proven source (including the C6 Qiqi lane)
    // and keep all three teammates and all four actual weapons unchanged.
    if(!b.customRotation&&b.carry==='Sandrone'){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>nicoleStellarRoster(x.team.members))){
        const k=rosterKey(entry.team),anchor=prior.filter(r=>rosterKey(r)===k&&nicoleStellarProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeNicoleStellarAtk(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation},id=signature(r)
          if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
        }
        const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // KQM Cryo-led Stellar-Conduct: Escoffier can maintain Tenacity's
    // ATK buff. Compare her actual set on the best already-proven exact
    // Nicole source, including the prior mixed-ATK Nicole proposal.
    if(!b.customRotation&&['Sandrone','Anastasya'].includes(b.carry)){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>escoStellarSupportRoster(x.team.members))){
        const k=rosterKey(entry.team),anchor=prior.filter(r=>rosterKey(r)===k&&escoStellarSupportProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeEscoStellarSupportGear(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation},id=signature(r)
          if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
        }
        const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(!preservesEscoStellarCadence(r,anchor))continue
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // KQM Skill-only Stellar-Conduct Yae: an owned ATK/EM goblet and
    // source-appropriate personal/utility set can compete with the
    // generic Electro-DMG profile on these exact proven sources.
    if(!b.customRotation&&['Anastasya','Sandrone','TravelerCryo'].includes(b.carry)){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>yaeStellarSourceRoster(x.team.members)&&!honorNicoleGearRoster(x.team.members))){
        const k=rosterKey(entry.team),anchor=prior.filter(r=>rosterKey(r)===k&&yaeStellarSourceProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeYaeStellarOwnedGear(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation},id=signature(r)
          if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
        }
        const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
        secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
        const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
        const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(!preservesYaeStellarCadence(r,anchor))continue
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // Nicole Honor source: the low-ER ordinary source can narrowly fail
    // another RNG seed. Only add the complete owned ER challengers, never
    // the intermediate offensive support drafts or an assumed Q.
    if(!b.customRotation&&b.carry==='Anastasya'){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>honorNicoleGearRoster(x.team.members))){
        const k=rosterKey(entry.team),anchor=prior.filter(r=>rosterKey(r)===k&&honorNicoleGearProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeHonorNicoleGear(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation},id=signature(r)
          if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
        }
        const exact=await track('finalRotationConfirm',asks,fan,r=>optional(r,r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(!preservesYaeStellarCadence(r,anchor))continue
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // Sandrone's exact short Stellar-Swirl source: recover the repeated
    // paid Qs with real equipment, then compare a mixed ATK/EM set on
    // the best source-proven party. No new action or item is generated.
    if(!b.customRotation&&b.carry==='Sandrone'){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>sandCmcGearRoster(x.team.members))){
        const k=rosterKey(entry.team),anchor=prior.filter(r=>rosterKey(r)===k&&sandCmcGearProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r)))
        const check=async (drafts,reference,keepCadence)=>{
          const asks=[]
          for(const d of drafts){
            const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:reference.rotation},id=signature(r)
            if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
          }
          const screens=await track('finalRotationScreen',asks,fan,r=>optional(r,r.rotation,24))
          secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
          const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
          const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
          secondarySweep.confirmAttempts+=exact.length
          const qualified=[]
          for(const r of exact){
            if(keepCadence&&!preservesSandCmcMixedCadence(r,reference))continue
            if(secondaryEvidence(r,96,sweepContext,b.carry)){secondaryConfirmed.push(r);qualified.push(r)}
            else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0){secondaryMainProofs.push(r);qualified.push(r)}
          }
          return qualified
        }
        const energy=await check(proposeSandCmcSwirlEnergy(gearInventory,anchor,searchGearPrepared,{options:entry.options}),anchor,false)
        const strongest=[anchor,...energy].sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        await check(proposeSandCmcSwirlMixed(gearInventory,strongest,searchGearPrepared,{options:entry.options}),strongest,true)
      }
    }
    // Short C2+ CMC source actually uses Yae's Q. Compare completed
    // ATK goblet + carry ER candidates without losing paid Q cadence.
    if(!b.customRotation&&b.carry==='TravelerCryo'){
      const prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
      for(const entry of perTeam.filter(x=>cmcAlyYaeBurstGearRoster(x.team.members))){
        const k=rosterKey(entry.team),anchor=prior.filter(r=>rosterKey(r)===k&&cmcAlyYaeBurstGearProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))
          .sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
        if(!anchor)continue
        const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
        for(const d of proposeCmcAlyYaeBurstGear(gearInventory,anchor,searchGearPrepared,{options:entry.options})){
          const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:anchor.rotation},id=signature(r)
          if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
        }
        const exact=await track('finalRotationConfirm',asks,fan,r=>optional(r,r.rotation,96))
        secondarySweep.confirmAttempts+=exact.length
        for(const r of exact){
          if(!sameCmcAlyYaeCadence(r,anchor))continue
          if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
          else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
        }
      }
    }
    // The KQM C0-C1 long CMC source can need considerably more
    // energy than its C2+ short alternative. Recover a real Favonius
    // support layout without breaking the training signature pin.
    if(!b.customRotation&&b.carry==='TravelerCryo'&&b.inventory.characters.find(c=>c.key==='Alyosha')?.constellation<2){
      const entry=perTeam.find(x=>cmcAlyC0EnergyRoster(x.team.members))
      if(entry){
        const k=rosterKey(entry.team),prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
        if(!prior.some(r=>rosterKey(r)===k&&cmcAlyC0EnergyProfile(r.rotation,r.members)&&sweepEvidence(r,96,sweepContext))){
          const tried=new Set([...sweepScreenHistory,...prelim,...prior].map(r=>signature(r))),asks=[]
          for(const d of proposeCmcAlyC0Energy(gearInventory,entry.team.members,searchGearPrepared,{options:entry.options})){
            if(!usesTravelerSignature(d.assignments))continue
            const p=sim.availableRotations(b.inventory,d.assignments,entry.team.members).find(p=>cmcAlyC0EnergyProfile(p,entry.team.members))
            if(!p)continue
            const r={...entry.team,assignments:d.assignments,heuristicScore:d.score,gearSource:d.gearSource,rotation:p},id=signature(r)
            if(!tried.has(id)){tried.add(id);asks.push(r);gearCount++}
          }
          const exact=await track('finalRotationConfirm',asks,fan,r=>optional(r,r.rotation,96))
          secondarySweep.confirmAttempts+=exact.length
          for(const r of exact){
            if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
            else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
          }
        }
      }
    }
    // This exact extended Mitya source is recovered only after every
    // ordinary confirmed candidate failed. Even a prior 24-trial success
    // cannot substitute for the complete native enhanced-charge proof.
    // An additive late lane preserves the better ordinary C6 builds.
    if(!b.customRotation&&b.carry==='Mitya'){
      const entry=perTeam.find(x=>mityaDionaRoster(x.team.members))
      if(entry){
        const k=rosterKey(entry.team),prior=[...confirmed,...secondaryConfirmed,...secondaryMainProofs,...results,...additions]
        if(!prior.some(r=>rosterKey(r)===k&&isAdvancedMityaSource(r.rotation)&&sweepEvidence(r,96,sweepContext))){
          const tried=new Set([...sweepScreenHistory,...prelim].map(r=>signature(r))),asks=[]
          const add=(draft,p)=>{
            if(!p||!usesTravelerSignature(draft.assignments))return
            const row={...entry.team,assignments:draft.assignments,heuristicScore:draft.score,gearSource:draft.gearSource}
            const id=signature({...row,rotation:p})
            if(tried.has(id))return
            tried.add(id);asks.push({row,p});gearCount++
          }
          for(const draft of proposeMityaDionaGear(gearInventory,entry.team.members,searchGearPrepared,{options:entry.options})){
            const p=sim.availableRotations(b.inventory,draft.assignments,entry.team.members).find(isAdvancedMityaSource)
            add(draft,p)
          }
          const screens=await track('finalRotationScreen',asks,fan,x=>optional(x.row,x.p,24))
          secondarySweep.screened+=screens.length;sweepScreenHistory.push(...screens)
          const viable=screens.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry)))
          const anchor=[...viable].sort((a,b)=>rawScore(b)-rawScore(a)||meanScore(b)-meanScore(a))[0]
          if(anchor){
            asks.length=0
            // Up to two physically owned carry-weapon upgrades on the
            // energy-proven support layout, not artificial weapon copies.
            for(const d of proposeCarryWeaponDiversity(gearInventory,anchor,b.carry,{options:entry.options,limit:2}))add(d,anchor.rotation)
            const more=await track('finalRotationScreen',asks,fan,x=>optional(x.row,x.p,24))
            secondarySweep.screened+=more.length;sweepScreenHistory.push(...more)
            viable.push(...more.filter(r=>sweepEvidence(r,24,sweepContext)&&(roleMean(r)>=0||secondaryEvidence(r,24,sweepContext,b.carry))))
          }
          const exact=await track('finalRotationConfirm',viable,fan,r=>optional({...r,simulation:undefined},r.rotation,96))
          secondarySweep.confirmAttempts+=exact.length
          for(const r of exact){
            if(secondaryEvidence(r,96,sweepContext,b.carry))secondaryConfirmed.push(r)
            else if(sweepEvidence(r,96,sweepContext)&&roleMean(r)>=0)secondaryMainProofs.push(r)
          }
        }
      }
    }
  }
  // The final sample can change the damage leader in either direction.
  // A verified primary result discovered by the secondary lane is not
  // secondary evidence, but it must not be discarded.
  if(secondaryMainProofs.length){
    const seen=new Set(confirmed.map(resultSignature))
    const promoted=secondaryMainProofs.filter(r=>{
      const id=resultSignature(r)
      if(seen.has(id))return false
      seen.add(id);return true
    })
    secondaryMainPromoted=promoted.length
    confirmed.push(...promoted)
    const before=finalRotationSweep.loadouts
    const extra=await runFinalSweep([...confirmed,...secondaryConfirmed],promoted)
    finalRotationSweep.lateLoadouts+=finalRotationSweep.loadouts-before
    confirmed.push(...extra)
    secondaryConfirmed.push(...extra.filter(r=>secondaryEvidence(r,96,sweepContext,b.carry)))
    const changed=new Set([...promoted,...extra].filter(r=>roleMean(r)>=0).map(rosterKey))
    for(const row of [...promoted,...extra]){
      if(score(row)>=0&&citlaliMeltNeedsQ(b.inventory,row.members)&&citlaliTwice(row))citlaliProtected.add(rosterKey(row))
    }
    for(const row of [...promoted,...extra]){
      if(roleMean(row)<0||!citlaliCanRank(row))continue
      countCarry(row)
      const key=gearRowKey(row)
      if(!confirmedByGear.has(key))confirmedByGear.set(key,[])
      confirmedByGear.get(key).push(row)
    }
    for(const key of changed){
      const ranked=[...confirmed,...playing,...results,...additions].filter(r=>rosterKey(r)===key&&citlaliCanRank(r))
      const first=ranked.filter(r=>score(r)>=0).sort(sortRows)[0]
      const leader=first?(findDeepwoodTiePeer(first,ranked,96)??first):null
      if(leader){
        const id=resultSignature(leader),pi=playing.findIndex(r=>rosterKey(r)===key)
        const ri=results.findIndex(r=>rosterKey(r)===key)
        const prior=ri>=0?results[ri]:pi>=0?playing[pi]:null
        const old=prior&&roleMean(prior)>=0?prior:null
        const clean={...(old&&resultSignature(old)===id?old:leader)}
        if(!old||resultSignature(old)!==id){
          for(const k of ['comparison','simplerRotation','offSetUpgrade','metricLeaders','specialLabel','displayObjective','supportLayoutComparison'])delete clean[k]
        }
        const card={...clean,carryBuildsTested:measuredCarry.get(key)?.size??0,alternatives:rotationAlternatives(leader,ranked)}
        if(pi>=0)playing[pi]=card;else playing.push(card)
        if(results!==playing){if(ri>=0)results[ri]=card;else results.push(card)}
        verifiedRoster.add(key);noScore.delete(key)
        for(let i=additions.length-1;i>=0;i--)if(resultSignature(additions[i])===id||rosterKey(additions[i])===key&&!citlaliCanRank(additions[i]))additions.splice(i,1)
        signatures.add(id)
        if(old&&resultSignature(old)!==id&&citlaliCanRank(old)&&!additions.some(r=>resultSignature(r)===resultSignature(old)))additions.push({...old,specialLabel:'Проверенный вариант ротации',displayObjective:b.objective})
      }
      const alt=ranked.filter(r=>otherScore(r)>=0&&citlaliCanRank(r)).sort(alternateOrder)[0]
      addVerified(alt,otherMetric==='average'?'Лидер по среднему DPS':'Лидер по пиковому DPS',otherMetric)
    }
    playing.sort(sortRows)
    if(results!==playing){results.sort(sortRows);if(b.limit!==null)results.splice(b.limit)}
  }
  const secondaryCitlaliProtected=new Set(secondaryConfirmed.filter(r=>secondaryEvidence(r,96,sweepContext,b.carry)&&citlaliMeltNeedsQ(b.inventory,r.members)&&citlaliTwice(r)).map(rosterKey))
  const secondaryEligible=r=>citlaliCanRank(r)&&(r.rotation?.kind==='custom'||!secondaryCitlaliProtected.has(rosterKey(r))||citlaliTwice(r))
  const otherCarryResults=secondaryRows(secondaryConfirmed,{carry:b.carry,context:sweepContext,mean:meanScore,peak:peakScore,objective:b.objective,eligible:secondaryEligible,alternatives:rotationAlternatives,limit:b.limit})
  // Coverage counts unique confirmed rosters across both tabs, independent
  // of the presentation limit or the number of alternate builds per roster.
  const otherRoster=new Set(secondaryConfirmed.filter(r=>secondaryEvidence(r,96,sweepContext,b.carry)&&secondaryEligible(r)).map(rosterKey))
  const verifiedAnyRole=new Set([...verifiedRoster,...otherRoster,...additions.filter(r=>roleMean(r)>=0).map(rosterKey)])
  for(let i=results.length-1;i>=0;i--)if(role(results[i])!=='main'&&otherRoster.has(rosterKey(results[i])))results.splice(i,1)
  if(!playing.length&&otherCarryResults.length)warnings.push('Выбранный герой не лидирует по личному урону. Подтверждённые отряды доступны во второй вкладке.')
  else if(!playing.length&&offRoleRoster.size)warnings.push('В проверенных ротациях другой герой наносит больше урона, чем выбранный ДД.')
  if(secondarySweep.resourceBlocked||secondarySweep.enumerationErrors)warnings.push('Часть заключительных проверок второй вкладки недоступна; сохранены только подтверждённые результаты.')
  if(finalRotationSweep.status==='partial')warnings.push('Заключительная проверка ротаций выполнена не полностью: сохранены подтверждённые результаты, часть проверок недоступна.')
  // Post-ranking reminder only: use full raw GOOD, including items excluded
  // from this search by the normal artifact-level floor.
  const upgradeRows=[...results,...additions].filter(row=>row.simulation?.iterations===96&&
    ((row.displayObjective??b.objective)==='peak'?rolePeak(row):roleMean(row))>=0)
  if(upgradeRows.length){
    const prepared=prepareOffSetUpgrade(b.inventory,b.carry)
    const gearOptions=new Map(perTeam.map(({team,options})=>[rosterKey(team),options]))
    for(const row of upgradeRows){
      const suggestion=proposeOffSetUpgrade(prepared,row.members,row.assignments,gearOptions.get(rosterKey(row)))
      if(suggestion)row.offSetUpgrade=suggestion
    }
  }
  // Diagnose a missed mandatory Q at confirmation only when it explains
  // *every* attempted final for this roster. A timeout or incomplete proof
  // alongside an energy failure must not be presented as a sole cause.
  const finalBurstFailures=new Map()
  for(const row of confirmed){
    const key=rosterKey(row)
    if(verifiedRoster.has(key))continue
    if(!finalBurstFailures.has(key))finalBurstFailures.set(key,{all:true,actors:new Set()})
    const e=finalBurstFailures.get(key),sim=row.simulation
    if(sim?.reasonCode!=='required-burst-missing')e.all=false
    else if(row.members.includes(sim.requiredBurstActor))e.actors.add(sim.requiredBurstActor)
  }
  // Separate diagnostics: never create a normal roster, score, finalist or
  // comparison from an authored source whose ally constellations are unmet.
  const conditional=await conditionalSupportSearch({
    b,gearInventory,searchGear:searchGearPrepared,sim,executable,fixedSeed,strictFinalEvidence,
    signal:deps.signal,progress:(done,total)=>progress('conditional',done,total),
    parallel:(values,fn)=>parallel(values,fan,fn),
    gearOptions:(members,group)=>{
      const existing=perTeam.find(x=>sameRoster(x.team.members,members))?.options
      if(existing)return existing
      const profile=furinaC6PlungeGear(b.inventory,members)??furinaCandaceStudyGear(b.inventory,members)??budgetCoreDpsGear(b.carry)??additionalMainDpsGear(b.carry)??expandedPersonalGear(members)
      return {roles:group.roles??{},respectLocks:b.respectLocks,
        weaponTypes:RV_PROBE_CARRIES.includes(b.carry)?b.weaponTypes:{...b.weaponTypes,...sim.knownWeaponTypes},
        characterWeaponTypes:sim.knownCharacterWeaponTypes,borrow:true,
        ...(signatureId?{fixedWeapons:{[b.carry]:signatureId}}:{}),
        ...(b.carry==='Mona'?{profiles:{Mona:monaMainGear(members)}}:b.carry==='Columbina'?{profiles:{Columbina:columbinaMainGear(members)}}:profile?{profiles:{[b.carry]:profile}}:{})}
    },
  })
  return {
    results,additionalResults:additions,otherCarryResults,conditionalResults:conditional.rows,warnings:uniq(warnings),
    unavailableRosters:[
      ...noProfile.map(x=>({members:x.members,reason:'no-rotation'})),
      ...noGear.map(x=>({members:x.members,reason:'no-legal-gear'})),
      ...perTeam.filter(x=>runnableWithGear.has(rosterKey(x.team))&&!verifiedRoster.has(rosterKey(x.team))&&!otherRoster.has(rosterKey(x.team))).map(x=>{
        const key=rosterKey(x.team), why=!executable?'engine-unavailable':
          roundLimitedOnly.has(key)?'source-round-limit':
          !screenedByRoster.has(key)?'screen-failed':
          b.objective==='peak'&&confirmed.some(row=>rosterKey(row)===key&&roleMean(row)>=0)?'no-peak':
          offRoleRoster.has(key)?'carry-not-primary':missingRoleEvidence.has(key)?'carry-evidence-unavailable':'confirmation-failed'
        const finalBurst=why==='confirmation-failed'?finalBurstFailures.get(key):null
        const burstInfo=finalBurst?.all?{requiredBurstMissing:true,requiredBurstStage:'confirmation',requiredBurstActors:[...finalBurst.actors]}:
          why==='screen-failed'&&requiredBurstMissing.has(key)?{requiredBurstMissing:true}:{}
        return {members:x.team.members,reason:why,...burstInfo,...(why==='source-round-limit'?{maxSupportedRounds:roundLimitedOnly.get(key)}:{})}
      }),
    ],
    meta:{...conditional.meta,rounds:b.rounds,objective:b.objective,artifactLevelFilter:b.artifactLevelFilter,
      ...(ENGINE_TRAVELERS.includes(b.carry)?{travelerTraining:{constellation:6,baseTalents:[9,9,9],unlockedElements:7,
        storyRewards:['sumeru','skirk','true-moon'],signatureWeapon:travelerSignature?{key:travelerSignature[1].key,refinement:5,level:travelerSignature[1].level}:null}}:{}),searchContext:{mode:b.mode,locked:b.locked,excluded:b.excluded},deep:true,allEligibleTeams:true,finalistRuns:confirmed.length+sparseConfirmed+finalRotationSweep.confirmFailed+secondarySweep.confirmAttempts-secondaryMainPromoted,customIncluded:!!b.customRotation,customSimulated:confirmed.filter(x=>x.rotation.kind==='custom'&&score(x)>=0).length,targetMaxTeams:null,teamCandidates:roster.teams.length,teamsChecked:roster.teams.length,
      gearCandidates:gearCount+rvPool.length+supportPool.length+weaponPool.length+giftPool.length+carryPool.length+carryPairProposed+inactivePool.length+sparseScreened,
      screened:screen.length+rvMeasured.length+supportMeasured.length+weaponMeasured.length+giftMeasured.length+carryMeasured.length+inactiveMeasured.length+sparseScreened+finalRotationSweep.screened+secondarySweep.screened,rvCalibration,rvCalibrations,
      finalRotationSweep,otherCarrySweep:secondarySweep,roleTabsVersion:1,
      carryDiversityRosters:new Set(carryPool.filter(x=>x.row.gearSource==='carry-diversity').map(x=>rosterKey(x.row))).size,carryDiversityProposed:carryPool.filter(x=>x.row.gearSource==='carry-diversity').length,
      carryDiversityScreened:carryMeasured.filter(x=>x.gearSource==='carry-diversity').length,carryDiversityConfirmed:confirmed.filter(x=>x.gearSource==='carry-diversity'&&roleMean(x)>=0).length,
      carryWeaponProposed:carryPool.filter(x=>x.row.gearSource==='carry-weapon-diversity').length,carryWeaponScreened:carryMeasured.filter(x=>x.gearSource==='carry-weapon-diversity').length,
      carryWeaponConfirmed:confirmed.filter(x=>x.gearSource==='carry-weapon-diversity'&&roleMean(x)>=0).length,
      carryPairProposed,carryPairScreened:carryMeasured.filter(x=>x.gearSource==='carry-weapon-pair-recovery').length,carryPairConfirmed:confirmed.filter(x=>x.gearSource==='carry-weapon-pair-recovery'&&roleMean(x)>=0).length,
      carryDiversityMinimum:CARRY_DIVERSITY_MIN,carryDiversityFocus:CARRY_DIVERSITY_FOCUS,
      requiredBurstRecoveryScreened,requiredBurstRecoveryRosters,requiredBurstRecoveryAudits,requiredBurstRecoveryConfirmed:confirmed.filter(x=>x.gearSource==='required-burst-er-recovery'&&roleMean(x)>=0).length,
      neferYelanFavErScreened,
      neferYelanFavErSuccessful:prelim.filter(x=>x.gearSource==='nefer-yelan-fav-er-recovery'&&roleMean(x)>=0).length,
      neferYelanFavErConfirmed:confirmed.filter(x=>x.gearSource==='nefer-yelan-fav-er-recovery'&&roleMean(x)>=0).length,
      inactiveEffectScreened:inactiveMeasured.length,inactiveEffectConfirmed:confirmed.filter(x=>['inactive-burst-set-neighbor','inactive-burst-weapon-neighbor'].includes(x.gearSource)&&roleMean(x)>=0).length,
      supportSetTested:[...supportMeasured,...giftMeasured].filter(x=>score(x)>=0).length,
      supportGiftScreened:giftMeasured.length,supportGiftConfirmed:confirmed.filter(x=>x.gearSource==='support-gift-neighbor'&&meanScore(x)>=0).length,
      supportWeaponScreened:weaponMeasured.length+sparseScreened,supportWeaponConfirmed:confirmed.filter(x=>['support-weapon-neighbor','mona-support-book-neighbor'].includes(x.gearSource)&&meanScore(x)>=0).length+sparseQualified,
      ...(sparseScreened?{sparseWeaponScreened:sparseScreened,sparseWeaponFinals:sparseConfirmed}:{}),
      mainDpsRequired:true,otherCarryRosters:otherRoster.size,offRoleRosters:[...offRoleRoster].filter(x=>!verifiedRoster.has(x)).length,unknownRoleRosters:[...missingRoleEvidence].filter(x=>!verifiedRoster.has(x)).length,
      rvProposed:rvPool.length,rvSimulated:rvMeasured.filter(x=>score(x)>=0).length,rvRosterCap:16,verified:verifiedAnyRole.size,primaryVerified:playing.length,approximate:true,
      freezable:b.freezable,targetLevel:b.targetLevel,targetResistance:b.targetResistance,seed:fixedSeed??null,nativeRoundProof:strictFinalEvidence,generatedScreened:screen.filter(x=>x.p.kind==='generated').length,
      curatedScreened:screen.filter(x=>x.p.kind==='curated'||Boolean(x.p.sourceProfile)).length,
      composedScreened:screen.filter(x=>composed(x.p)).length,
      rostersSimulated:screenedByRoster.size,rostersScreened:new Set(screen.map(x=>rosterKey(x.row))).size,
      rostersConfirmed:verifiedAnyRole.size,rostersConfirmedAttempted:new Set(confirmed.map(rosterKey)).size,
      teamsWithoutRunnableRotation:noProfile.length,teamsWithoutLegalGear:noGear.length,
      rostersWithoutResult:roster.teams.length-verifiedAnyRole.size,rostersWithoutDps:roster.teams.length-verifiedAnyRole.size,rostersSkippedBudget:0,
      perRosterScreen,proposedTrials:proposedTrials+finalRotationSweep.screened+secondarySweep.screened,note:'Лучшие из проверенных вариантов. Все совместимые составы просмотрены; не все перестановки экипировки.'}

  }
}

// Bind source identity once, at the same startup boundary as module loading. An
// in-place change after this point must never re-label the running code as a new build.
const startupScoreHash = (() => {
 try {
  const dir=dirname(fileURLToPath(import.meta.url)),h=createHash('sha256')
  h.update('team-result/v1:paired-native-roundproof-v1\0')
  for(const name of [...readdirSync(dir).filter(x=>x.endsWith('.mjs')).sort(),'../../../team-optimizer/artifact-rv.mjs']){
   h.update(name+'\0').update(createHash('sha256').update(readFileSync(resolve(dir,name))).digest())
  }
  return h
 } catch {return null}
})()
export async function scoreHistoryRevision(executable){
 if(!startupScoreHash)return null
 const h=startupScoreHash.copy()
 if(executable){
  const digest=createHash('sha256')
  for await(const part of createReadStream(executable,{highWaterMark:65536}))digest.update(part)
  h.update('@engine\0').update(digest.digest())
 }
 return h.digest('hex')
}

export function makeServer(options={}) {
  const staticRoot=resolve(options.staticRoot??root)
  const frontend=options.frontend ? resolve(options.frontend) : null
  const historyDir=resolve(staticRoot,'optimizer-history')
  const projectHistory=createProjectHistoryStore(staticRoot)
  const executable=options.executable && existsSync(options.executable)?resolve(options.executable):undefined
  const requestsMax=process.platform==='win32'?1:integer(options.requestsMax,1,1,5)
  let active=0
  const stamp=s=>[s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].join(':')
  const engineStamp=async()=>{if(!executable)return null;try{return stamp(await stat(executable,{bigint:true}))}catch{return null}}
  const bootEngineStamp=(()=>{if(!executable)return null;try{return stamp(statSync(executable,{bigint:true}))}catch{return null}})()
  const bootHistoryRevision=scoreHistoryRevision(executable).catch(()=>null)
  const simulationResultCache=createNativeResultCache()
  const jobs=createSearchJobs({activeLimit:requestsMax,canStart:()=>active<requestsMax,onStart:()=>active++,onFinish:()=>active--,
    run:(payload,life)=>runSearch(payload,{...options,executable,simulationResultCache,...life})})
  const json=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj))}
  return createServer({requestTimeout:180000,headersTimeout:10000},async(req,res)=>{
    try{
      const host=new URL('http://'+req.headers.host)
      if(!local(host)) throw fail('Локальный сервер принимает запросы только через localhost.',403)
      if(req.headers.origin && !local(new URL(req.headers.origin))) throw fail('Запрос не с локальной страницы.',403)
      if (req.headers['sec-fetch-site']==='cross-site') throw fail('Открой локальную страницу напрямую.',403)
      const url=new URL(req.url,host)
      let cacheRevision
      if(url.pathname.startsWith('/api/team-optimizer/')){
        cacheRevision=await bootHistoryRevision
        // A running process cannot safely combine a newly replaced simulator with old
        // loaded modules or proofs. Refuse before creating a job; restart binds both.
        if(executable&&(!bootEngineStamp||bootEngineStamp!==await engineStamp())){
          res.setHeader('X-Optimizer-History-Revision','restart-required')
          return json(res,409,{error:'Симулятор обновился. Перезапусти оптимизатор.'})
        }
        if(cacheRevision)res.setHeader('X-Optimizer-History-Revision',cacheRevision)
        const wanted=req.headers['x-optimizer-history-revision']
        if(wanted!==undefined&&wanted!==cacheRevision)return json(res,409,{error:'Версия оптимизатора изменилась. Обнови страницу.'})
      }
      if(url.pathname==='/api/team-optimizer/capabilities'&&req.method==='GET'){
        const modules=options.modules??await loadModules()
        const engineCarries=executable&&await modules.sim?.matchesEngineCatalog?.(executable)?ENGINE_CARRIES:[]
        const nativeRoundProof=await nativeRoundProofAvailable(modules.sim,executable)
        return json(res,200,{available:true,simulationAvailable:!!executable,nativeRoundProof,artifactReroll:nativeRoundProof&&!!await modules.sim?.supportsSeed?.(executable),detailDashboard:1,guideGearOptions:conductChoices,equippedComparison:true,peakObjective:true,customRotation:true,jobProgress:true,projectHistory:true,allEligibleTeams:true,characterOnlyExclusions:true,supportWeaponNeighbors:true,contextualSupportSets:true,artifactLevelFilter:true,mainDpsRequired:true,otherCarryResults:true,build:TEAM_OPTIMIZER_BUILD,historyRevision:cacheRevision,fullFrontend:!!frontend,
          rvDpsCarries:engineCarries.length?engineCarries:RV_PROBE_CARRIES,supportedCarries:modules.teams.supportedCarries,conditionalCarryOptions:modules.teams.conditionalCarryOptions??{},
          engineCarries,engineActors:engineCarries.length?ENGINE_ACTORS:{},travelerForms:ENGINE_TRAVELERS})
      }
      const match=url.pathname.match(/^\/api\/team-optimizer\/jobs\/([0-9a-f-]{36})$/)
      if(match&&(req.method==='GET'||req.method==='DELETE')){
        const state=req.method==='DELETE'?jobs.cancel(match[1]):jobs.read(match[1])
        if(!state)throw fail('Этот поиск не найден или уже очищен.',404)
        return json(res,200,state)
      }
      if(url.pathname.startsWith('/api/team-optimizer/history/')){
        const historyMatch=url.pathname.match(/^\/api\/team-optimizer\/history\/([a-f0-9]{64})$/)
        if(!historyMatch)throw fail('Некорректный идентификатор истории.',400)
        if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)||
           req.headers.origin&&req.headers.origin!==host.origin)throw fail('История доступна только с локальной страницы оптимизатора.',403)
        if(!cacheRevision||req.headers['x-optimizer-history-revision']!==cacheRevision)
          throw fail('Версия оптимизатора изменилась. Обнови страницу.',409)
        const scope=historyMatch[1]
        if(req.method==='GET')return json(res,200,await projectHistory.read(scope))
        if(req.method!=='PUT')throw fail('Метод истории не поддерживается.',405)
        if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??''))
          throw fail('История должна быть в JSON.',415)
        if(Number(req.headers['content-length'])>HISTORY_MAX_BYTES)
          throw fail('Снимок истории слишком велик.',413)
        const parts=[];let bytes=0
        for await(const chunk of req){
          bytes+=chunk.length
          if(bytes>HISTORY_MAX_BYTES)throw fail('Снимок истории слишком велик.',413)
          parts.push(chunk)
        }
        let payload
        try{payload=JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{throw fail('Не удалось прочитать историю JSON.')}
        const mode=req.headers['x-optimizer-history-mode']
        if(mode!==undefined&&mode!=='migrate')throw fail('Неизвестный режим сохранения истории.')
        return json(res,200,await projectHistory.put(scope,payload,{mode}))
      }
      const searchRoute=url.pathname==='/api/team-optimizer/search'
      const sourceGearRoute=url.pathname==='/api/team-optimizer/guide-gear'
      const replayRoute=url.pathname==='/api/team-optimizer/replay'
      const rerollRoute=url.pathname==='/api/team-optimizer/artifact-reroll'
      const jobRoute=url.pathname==='/api/team-optimizer/jobs'
      if((searchRoute||replayRoute||sourceGearRoute||rerollRoute||jobRoute)&&req.method==='POST'){
        if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??'')) throw fail('Запрос должен быть в JSON.',415)
        if(active>=requestsMax) throw fail('Подожди завершения запущенного поиска.',429)
        if(!jobRoute)active++
        try{
          const parts=[];let bytes=0
          for await(const chunk of req){
            bytes+=chunk.length
            if(bytes>20*1024*1024) throw fail('Экспорт больше 20 МБ.',413)
            parts.push(chunk)
          }
          let payload
          try{payload=JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{throw fail('Не получилось прочитать JSON.')}
          if(jobRoute){
            validateInput(payload)
            const job=jobs.start(payload)
            if(job.error)throw fail(job.error,job.status)
            res.once('close',()=>{if(!res.writableFinished)jobs.cancel(job.id)})
            return json(res,202,job)
          }
          const controller=new AbortController()
          res.once('close',()=>{if(!res.writableFinished)controller.abort()})
          const result=await (sourceGearRoute?runSourceGear:replayRoute?runRotationReplay:rerollRoute?runArtifactReroll:runSearch)(payload,{...options,executable,simulationResultCache,signal:controller.signal,exclusiveNativeReplay:replayRoute&&requestsMax===1})
          return json(res,200,result)
        }finally{if(!jobRoute)active--}
      }
      if(!['GET','HEAD'].includes(req.method)) throw fail('Метод не поддерживается.',405)
      if(url.pathname==='/'&&!frontend){res.writeHead(302,{Location:'/team-optimizer/'});return res.end()}
      // Relative UI resources resolve against a directory URL. Serving the
      // same HTML without the trailing slash sent icons.js, app.js, CSS and
      // media requests to the unrelated root (or the optional classic UI).
      if(url.pathname==='/team-optimizer'){
        res.writeHead(302,{Location:'/team-optimizer/'+url.search,'Cache-Control':'no-cache'});return res.end()
      }
      const teamRoute=url.pathname==='/team-optimizer'||url.pathname.startsWith('/team-optimizer/')
      const dir=teamRoute?resolve(staticRoot,'team-optimizer'):frontend
      const relative=teamRoute?decodeURIComponent(url.pathname.slice('/team-optimizer'.length)):decodeURIComponent(url.pathname)
      if(!dir) throw fail('Страница не найдена.',404)
      const target=resolve(dir,'.'+(relative.startsWith('/')?relative:'/'+relative)+(relative.endsWith('/')||!relative?'index.html':''))
      if(!(target.startsWith(dir+sep))) throw fail('Недопустимый путь.',404)
      // Project history belongs only to its validated, revision-bound API.
      const comparableTarget=process.platform==='win32'?target.toLowerCase():target
      const comparableHistory=process.platform==='win32'?historyDir.toLowerCase():historyDir
      if(comparableTarget===comparableHistory||comparableTarget.startsWith(comparableHistory+sep))
        throw fail('Файл не найден.',404)
      let file=target
      try {if(!(await stat(file)).isFile())throw Error()}catch{
        const bundledIcon=teamRoute&&relative.match(/^\/media\/([A-Za-z0-9_][A-Za-z0-9_.-]+\.(?:png|webp|jpg))$/i)
        if(bundledIcon&&!bundledIcon[1].includes('..')){
          // Portable packs contain GO's existing public assets exactly once.
          file=resolve(staticRoot,'dist/apps/frontend/assets',bundledIcon[1])
          if(!(await stat(file).catch(()=>null))?.isFile())throw fail('Файл не найден.',404)
        }else{
          if(teamRoute||extname(file))throw fail('Файл не найден.',404)
          file=resolve(dir,'index.html')
          if(!(await stat(file)).isFile())throw fail('Фронтенд не собран.',404)
        }
      }
      res.writeHead(200,{'Content-Type':typed[extname(file)]??'application/octet-stream','X-Content-Type-Options':'nosniff',
        ...(teamRoute?{'Cache-Control':'no-cache'}:{}),
        ...(teamRoute?{'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"}:{})})
      if(req.method==='HEAD')return res.end()
      const stream=createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res)
    }catch(e){
      if(res.headersSent)return res.destroy()
      return json(res,e.status??500,{error:e.status?e.message:'Расчёт не удалось завершить. Проверь запуск сервера и входные данные.'})
    }
  })
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const env=process.env, port=integer(Number(env.GO_TEAM_PORT),8791,1024,65535)
  const backend=makeServer({frontend:env.GO_TEAM_FRONTEND,executable:env.GCSIM_PATH})
  backend.listen(port,'127.0.0.1',()=>console.log('Genshin Team Optimizer: http://127.0.0.1:'+port+'/team-optimizer/'))
}
