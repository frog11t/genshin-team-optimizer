import {checksNeuvVodyFreeze,validNeuvVodyWeapon,provesNeuvVodyFreeze,provesNeuvVodyFreezeSample} from './sourced-neuv-vody-freeze.mjs'
import {cmcYaeAlyoshaDionaGate,cmcYaeAlyoshaDionaBursts,provesCmcYaeAlyoshaDiona,provesCmcYaeAlyoshaDionaRounds} from './sourced-cmc-yae-alyosha-diona.mjs'
import {checksCmcQueenYae,provesCmcQueenYae,provesCmcQueenYaeSample} from './sourced-cmc-queen-odette-yae.mjs'
import {sandQueenOdetteGate,provesSandQueenOdette} from './sourced-sandrone-queen-odette.mjs'
import {sandQueenAlyoshaGate,provesSandQueenAlyosha} from './sourced-sandrone-queen-alyosha.mjs'
import {checksSandYQiBe,provesSandYQiBe} from './sourced-sandrone-yae-qiqi-beidou.mjs'
import {honorFlexGate,provesHonorFlex} from './sourced-anastasya-honor-flex.mjs'
import {honorDionaGate,provesHonorDiona} from './sourced-anastasya-diona-honor.mjs'
import {honorQiqiGate,provesHonorQiqi} from './sourced-anastasya-qiqi-honor.mjs'
import {checksMzQueenQiCmc,provesMzQueenQiCmc} from './sourced-mizuki-queen-qiqi-cmc.mjs'
import {checksCmcEscoAlyosha,provesCmcEscoAlyosha,provesCmcEscoAlyoshaRounds} from './sourced-cmc-esco-alyosha.mjs'
import {checksSandEscoNicole,provesSandEscoNicole,provesSandEscoNicoleOpening} from './sourced-sandrone-esco-nicole.mjs'
import {checksSandQiqiSwirl,provesSandQiqiSwirl} from './sourced-sandrone-qiqi-swirl.mjs'
import {checksSandNicole,provesSandNicole} from './sourced-sandrone-nicole-qq.mjs'
import {varkaWindowBursts} from './sourced-varka-window-cadence.mjs'
import {mizukiTravelerWindowBursts} from './sourced-mizuki-vodyanitsa-20261226.mjs'
import {honorF2pWindowBursts} from './sourced-anastasya-f2p.mjs'
import {needsMizukiPremium,supportsMizukiPremium,checksMizukiPremium,provesMizukiLoveCycle} from './sourced-mizuki-premium.mjs'
import {checksMzQueenOdSu,provesMzQueenOdSu} from './sourced-mizuki-queen-odette-sucrose.mjs'
import {checksMzTriple,provesMzTriple} from './sourced-mizuki-triple-cryo.mjs'
import {checksMizukiCmc,provesMizukiCmc} from './sourced-mizuki-cmc-sucrose.mjs'
import {isCynoTraveler,checksCynoTraveler,provesCynoJudication} from './sourced-cyno-traveler-stellar.mjs'
import {hasVesnaN3c,checksVesnaN3c,provesVesnaN3c} from './sourced-vesna-n3c.mjs'
import {checkHonorSwirl,provesHonorSwirl} from './sourced-honor-swirl.mjs'
import {checksVentiHonor,provesVentiHonor} from './sourced-venti-honor.mjs'
import {checksArleAlyosha,provesArleAlyosha,arleAlyoshaBursts} from './sourced-arle-alyosha-overload.mjs'
import {checksSandF2p,provesSandF2p} from './sourced-sandrone-f2p.mjs'
import {checksSandDiona,provesSandDiona} from './sourced-sandrone-diona-kqm.mjs'
import {checksSandYQiDi,provesSandYQiDi} from './sourced-sandrone-yae-qiqi-diona.mjs'
import {checksSandCmcKqm,provesSandCmcKqm,sandCmcWindowBursts} from './sourced-sandrone-cmc-swirl.mjs'
import {checksSandEsco,sandEscoSwapFrames,provesSandEsco} from './sourced-sandrone-prydwen.mjs'
import {hasSandQueen,checkSandQueen,provesSandQueen} from './sourced-sandrone-queen-swirl.mjs'
import {exactConduct,provesConduct} from './sandrone-conduct-picker.mjs'
import {needsSandVody,checksSandVody,provesSandVody} from './sourced-sandrone-vodyanitsa.mjs'
import {sandOffExact,sandOffGuardProof,isSandLong,provesSandLong} from './sourced-stellar-cross-7-3.mjs'
import {isAdvancedMityaSource,expectedAdvancedMitya,allAdvancedChargesEnhanced,supportsAdvancedMitya} from './sourced-mitya-diona.mjs'
import {needsSandroneLoveEngine,supportsSandroneLoveEngine} from './sourced-sandrone-love.mjs'
import {supportsVesnaModesEngine} from './sourced-vesna-love.mjs'
import {stellarSupportOrigin} from './sourced-stellar-support-views.mjs'
import {supportsMityaFieldEngine} from './sourced-mitya-love.mjs'
import {supportsAnastasyaSealEngine} from './sourced-anastasya-honor.mjs'
import {nativeMeasurementKey} from './native-result-cache.mjs'
import {searchWorkerLimit} from './search-worker-policy.mjs'
import {normalizeSimulationDetail} from './detail-normalizer.mjs'
import {firstPairedTrialSeed} from './paired-control-seed.mjs'
import {verifyNativeRoundProof} from './native-round-proof.mjs'
import {withRequiredBurstCadence,withAuditedBurstCadence,withFaruzanKazuhaCadence,withPostFallbackBurstCadence} from './required-burst-cadence.mjs'
import {terminalSettlementFrames,withVerifiedTerminalSettlement} from './terminal-settlement.mjs'
import {hasNeferTerminalTail,instrumentNeferTerminalBurst} from './nefer-terminal-tail.mjs'
import {citlaliMeltRotations} from './citlali-melt-energy.mjs'
import {indexGoodCharacters,travelerTrainingRow,baseTalentAscensionIssue,post90LevelIssue} from './good-character-identity.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue,isPlayStationExclusiveWeapon} from './gear-inventory-validation.mjs'
import {budgetCoreDpsRotations} from './budget-core-dps.mjs'
import {budgetEnergyProfiles} from './budget-energy-profiles.mjs'
import { createSimulationMemo, getPreparedIndex, getPreparedArtifactStats } from './request-simulation-memo.mjs'
export { createSimulationMemo }
// Node-only adapter. This file constructs profiles and invokes an explicitly supplied CLI;
// it does not embed or download gcsim, inventory, credentials or simulation results.
import {execFile} from 'node:child_process'
import {mkdtemp, readFile, writeFile, rm, stat} from 'node:fs/promises'
import {tmpdir,freemem} from 'node:os'
import {join, resolve} from 'node:path'
import {promisify} from 'node:util'
import {getRotationProfiles} from './rotation-profiles.mjs'
import {appendCompositionProfiles} from './composition-registry.mjs'
import {monaCarryRotations} from './mona-carry-profiles.mjs'
import {mualaniCarryRotations} from './mualani-carry-profiles.mjs'
import {additionalMainDpsRotations} from './additional-main-dps.mjs'
import {extraPersonalRotations} from './extra-personal-profiles.mjs'
import {columbinaCarryRotations} from './columbina-carry-profiles.mjs'
import {expandedPersonalRotations} from './expanded-personal-packs.mjs'
import {withSourcedReadyFallback} from './sourced-ready-fallback.mjs'
import {generatedProfiles} from './rotation-generator.mjs'
import {builtinRotations,conditionalBuiltinRotations} from './dps-registry.mjs'
import {meanCumulativePeak} from './dps-peak.mjs'
import {MAX_SUBSTAT_ROLL} from './rv-prior.mjs'
import {ENGINE_BASE_REVISION, ENGINE_ACTORS, ENGINE_CHARACTER_WEAPONS as CTYPE, ENGINE_TRAVELERS, supportedEngineRoster, resolveEngineActors} from './engine-catalog.mjs'

const exec = promisify(execFile)
export const MEMORY_PRESSURE='Поиск остановлен, чтобы оставить Windows запас памяти. Для запуска нужно не меньше 2 ГБ свободно. Закрой тяжёлые приложения и запусти поиск снова.'
export const START_MEMORY_RESERVE_GIB=2
export const RUNNING_MEMORY_RESERVE_GIB=2
export const hasMemoryReserve=(platform=process.platform,bytes=Math.min(freemem(),process.availableMemory?.()??Infinity),floorGiB=START_MEMORY_RESERVE_GIB)=>
  platform!=='win32'||bytes>=floorGiB*1024**3
const memoryBlocked=()=>({supported:false,resourceBlocked:true,reason:MEMORY_PRESSURE})

// Probe failures (start race, timeout, empty output) are temporary. A valid
// negative feature result is cacheable; an unknown result must be retried.
// Concurrent callers share a probe, and an old promise cannot expel a new build.
async function cachedNativeProbe(cache,abs,fallback,probe){
  try{
    const f=await stat(abs,{bigint:true}), stamp=[f.dev,f.ino,f.size,f.mtimeNs,f.ctimeNs].join(':')
    const old=cache.get(abs);if(old?.stamp===stamp)return old.result
    const entry={stamp}
    entry.result=Promise.resolve().then(probe).catch(()=>{
      if(cache.get(abs)===entry)cache.delete(abs)
      return fallback
    })
    cache.set(abs,entry);return entry.result
  }catch{return fallback}
}
const featureCache=new Map()
const noNativeCliFeatures=Object.freeze({seed:false,frameCap:false,fastSampleJSON:false,appSampleV1:false,orderedWorkers:false})
async function nativeCliFeatures(executable){
  if(!executable||typeof executable!=='string')return noNativeCliFeatures
  const abs=resolve(executable)
  return cachedNativeProbe(featureCache,abs,noNativeCliFeatures,async()=>{
    const x=await exec(abs,['-h'],{timeout:2500,maxBuffer:128*1024,windowsHide:true,shell:false})
    const help=x.stderr+'\n'+x.stdout
    if(!help.trim())throw Error('No native help output')
    return {seed:/(^|\n)\s+-seed(?:\s|$)/m.test(help),frameCap:/(^|\n)\s+-optimizer-frame-cap(?:\s|$)/m.test(help),appSampleV1:/(^|\n)\s+-optimizer-app-sample-v1(?:\s|$)/m.test(help),orderedWorkers:/(^|\n)\s+-optimizer-ordered-workers(?:\s|$)/m.test(help),fastSampleJSON:/(^|\n)\s+-optimizer-fast-sample-json(?:\s|$)/m.test(help)}
  })
}
export async function supportsSeed(executable){return (await nativeCliFeatures(executable)).seed}
export async function supportsOptimizerFrameCap(executable){return (await nativeCliFeatures(executable)).frameCap}
export async function supportsOrderedNativeWorkers(executable){return (await nativeCliFeatures(executable)).orderedWorkers===true}
export async function supportsFastSampleJSON(executable){return (await nativeCliFeatures(executable)).fastSampleJSON}
// The following compact stat values / weapon classes come from this fork's MIT-covered
// GO data files libs/gi/stats/Data/{Artifacts/artifact_main.json,Weapons,Characters}.
// Main-stat percentages are stored as fractions; GOOD substat percentages are not.
// Keeping a local snapshot makes the standalone team optimizer portable.
const MAIN = {"1":{"hp":[129,178,227,275,324],"hp_":[0.031,0.043,0.055,0.067,0.079],"atk":[8,12,15,18,21],"atk_":[0.031,0.043,0.055,0.067,0.079],"def_":[0.039,0.054,0.069,0.084,0.099],"critRate_":[0.021,0.029,0.037,0.045,0.053],"critDMG_":[0.042,0.058,0.074,0.09,0.105],"eleMas":[12.6,17.3,22.1,26.9,31.6],"enerRech_":[0.035,0.048,0.061,0.075,0.088],"heal_":[0.024,0.033,0.043,0.052,0.061],"physical_dmg_":[0.039,0.054,0.069,0.084,0.099],"pyro_dmg_":[0.031,0.043,0.055,0.067,0.079]},"2":{"hp":[258,331,404,478,551,624,697,770,843],"hp_":[0.042,0.054,0.066,0.078,0.09,0.101,0.113,0.125,0.137],"atk":[17,22,26,31,36,41,45,50,55],"atk_":[0.042,0.054,0.066,0.078,0.09,0.101,0.113,0.125,0.137],"def_":[0.052,0.067,0.082,0.097,0.112,0.127,0.142,0.156,0.171],"critRate_":[0.028,0.036,0.044,0.052,0.06,0.068,0.076,0.083,0.091],"critDMG_":[0.056,0.072,0.088,0.104,0.119,0.135,0.151,0.167,0.183],"eleMas":[16.8,21.5,26.3,31.1,35.8,40.6,45.3,50.1,54.8],"enerRech_":[0.047,0.06,0.073,0.086,0.099,0.113,0.126,0.139,0.152],"heal_":[0.032,0.041,0.051,0.06,0.069,0.078,0.087,0.096,0.105],"physical_dmg_":[0.052,0.067,0.082,0.097,0.112,0.127,0.142,0.156,0.171],"pyro_dmg_":[0.042,0.054,0.066,0.078,0.09,0.101,0.113,0.125,0.137]},"3":{"hp":[430,552,674,796,918,1040,1162,1283,1405,1527,1649,1771,1893],"hp_":[0.052,0.067,0.082,0.097,0.112,0.127,0.142,0.156,0.171,0.186,0.201,0.216,0.231],"atk":[28,36,44,52,60,68,76,84,91,99,107,115,123],"atk_":[0.052,0.067,0.082,0.097,0.112,0.127,0.142,0.156,0.171,0.186,0.201,0.216,0.231],"def_":[0.066,0.084,0.103,0.121,0.14,0.158,0.177,0.196,0.214,0.233,0.251,0.27,0.288],"critRate_":[0.035,0.045,0.055,0.065,0.075,0.084,0.094,0.104,0.114,0.124,0.134,0.144,0.154],"critDMG_":[0.07,0.09,0.11,0.129,0.149,0.169,0.189,0.209,0.228,0.248,0.268,0.288,0.308],"eleMas":[21,26.9,32.9,38.8,44.8,50.7,56.7,62.6,68.5,74.5,80.4,86.4,92.3],"enerRech_":[0.058,0.075,0.091,0.108,0.124,0.141,0.157,0.174,0.19,0.207,0.223,0.24,0.256],"heal_":[0.04,0.052,0.063,0.075,0.086,0.098,0.109,0.12,0.132,0.143,0.155,0.166,0.178],"physical_dmg_":[0.066,0.084,0.103,0.121,0.14,0.158,0.177,0.196,0.214,0.233,0.251,0.27,0.288],"pyro_dmg_":[0.052,0.067,0.082,0.097,0.112,0.127,0.142,0.156,0.171,0.186,0.201,0.216,0.231]},"4":{"hp":[645,828,1011,1194,1377,1559,1742,1925,2108,2291,2474,2657,2839,3022,3205,3388,3571],"hp_":[0.063,0.081,0.099,0.116,0.134,0.152,0.17,0.188,0.206,0.223,0.241,0.259,0.277,0.295,0.313,0.33,0.348],"atk":[42,54,66,78,90,102,113,125,137,149,161,173,185,197,209,221,232],"atk_":[0.063,0.081,0.099,0.116,0.134,0.152,0.17,0.188,0.206,0.223,0.241,0.259,0.277,0.295,0.313,0.33,0.348],"def_":[0.079,0.101,0.123,0.146,0.168,0.19,0.212,0.235,0.257,0.279,0.302,0.324,0.346,0.368,0.391,0.413,0.435],"critRate_":[0.042,0.054,0.066,0.078,0.09,0.101,0.113,0.125,0.137,0.149,0.161,0.173,0.185,0.197,0.208,0.22,0.232],"critDMG_":[0.084,0.108,0.131,0.155,0.179,0.203,0.227,0.25,0.274,0.298,0.322,0.345,0.369,0.393,0.417,0.441,0.464],"eleMas":[25.2,32.3,39.4,46.6,53.7,60.8,68,75.1,82.2,89.4,96.5,103.6,110.8,117.9,125,132.2,139.3],"enerRech_":[0.07,0.09,0.11,0.129,0.149,0.169,0.189,0.209,0.228,0.248,0.268,0.288,0.308,0.328,0.347,0.367,0.387],"heal_":[0.048,0.062,0.076,0.09,0.103,0.117,0.131,0.144,0.158,0.172,0.186,0.199,0.213,0.227,0.24,0.254,0.268],"physical_dmg_":[0.079,0.101,0.123,0.146,0.168,0.19,0.212,0.235,0.257,0.279,0.302,0.324,0.346,0.368,0.391,0.413,0.435],"pyro_dmg_":[0.063,0.081,0.099,0.116,0.134,0.152,0.17,0.188,0.206,0.223,0.241,0.259,0.277,0.295,0.313,0.33,0.348]},"5":{"hp":[717,920,1123,1326,1530,1733,1936,2139,2342,2545,2749,2952,3155,3358,3561,3764,3967,4171,4374,4577,4780],"hp_":[0.07,0.09,0.11,0.129,0.149,0.169,0.189,0.209,0.228,0.248,0.268,0.288,0.308,0.328,0.347,0.367,0.387,0.407,0.427,0.446,0.466],"atk":[47,60,73,86,100,113,126,139,152,166,179,192,205,219,232,245,258,272,285,298,311],"atk_":[0.07,0.09,0.11,0.129,0.149,0.169,0.189,0.209,0.228,0.248,0.268,0.288,0.308,0.328,0.347,0.367,0.387,0.407,0.427,0.446,0.466],"def_":[0.087,0.112,0.137,0.162,0.186,0.211,0.236,0.261,0.286,0.31,0.335,0.36,0.385,0.409,0.434,0.459,0.484,0.508,0.533,0.558,0.583],"critRate_":[0.047,0.06,0.073,0.086,0.099,0.113,0.126,0.139,0.152,0.166,0.179,0.192,0.205,0.218,0.232,0.245,0.258,0.271,0.284,0.298,0.311],"critDMG_":[0.093,0.12,0.146,0.173,0.199,0.225,0.252,0.278,0.305,0.331,0.357,0.384,0.41,0.437,0.463,0.49,0.516,0.542,0.569,0.595,0.622],"eleMas":[28,35.9,43.8,51.8,59.7,67.6,75.5,83.5,91.4,99.3,107.2,115.2,123.1,131,138.9,146.9,154.8,162.7,170.6,178.6,186.5],"enerRech_":[0.078,0.1,0.122,0.144,0.166,0.188,0.21,0.232,0.254,0.276,0.298,0.32,0.342,0.364,0.386,0.408,0.43,0.452,0.474,0.496,0.518],"heal_":[0.054,0.069,0.084,0.1,0.115,0.13,0.145,0.161,0.176,0.191,0.206,0.221,0.237,0.252,0.267,0.282,0.298,0.313,0.328,0.343,0.359],"physical_dmg_":[0.087,0.112,0.137,0.162,0.186,0.211,0.236,0.261,0.286,0.31,0.335,0.36,0.385,0.409,0.434,0.459,0.484,0.508,0.533,0.558,0.583],"pyro_dmg_":[0.07,0.09,0.11,0.129,0.149,0.169,0.189,0.209,0.228,0.248,0.268,0.288,0.308,0.328,0.347,0.367,0.387,0.407,0.427,0.446,0.466]}}
const WTYPE = {"TheDockhandsAssistant":"sword","RoyalLongsword":"sword","KagotsurubeIsshin":"sword","SummitShaper":"sword","SkywardBlade":"sword","WhitelakeFrostfeather":"sword","KeyOfKhajNisut":"sword","SwordOfNarzissenkreuz":"sword","ExaiphanesBlade":"sword","FinaleOfTheDeep":"sword","Azurelight":"sword","DarkIronSword":"sword","LightOfFoliarIncision":"sword","FleuveCendreFerryman":"sword","PrototypeRancour":"sword","IronSting":"sword","Emberwell":"sword","SilverLight":"sword","AquilaFavonia":"sword","AmenomaKageuchi":"sword","BlackcliffLongsword":"sword","UrakuMisugiri":"sword","SkyriderSword":"sword","AthameArtis":"sword","FesteringDesire":"sword","ToukabouShigure":"sword","TheFlute":"sword","TravelersHandySword":"sword","SturdyBone":"sword","FluteOfEzpitzal":"sword","SplendorOfTranquilWaters":"sword","PrimordialJadeCutter":"sword","SacrificialSword":"sword","MistsplitterReforged":"sword","SerenitysCall":"sword","CoolSteel":"sword","PeakPatrolSong":"sword","HaranGeppakuFutsu":"sword","MoonweaversDawn":"sword","BeyondTheChrysalis":"sword","TheAlleyFlash":"sword","FreedomSworn":"sword","HereticsMoltenBlade":"sword","HarbingerOfDawn":"sword","XiphosMoonlight":"sword","FilletBlade":"sword","LightbearingMoonshard":"sword","Absolution":"sword","WolfFang":"sword","CalamityOfEshu":"sword","TheBlackSword":"sword","NewBough":"sword","CinnabarSpindle":"sword","DullBlade":"sword","SapwoodBlade":"sword","SilverSword":"sword","LionsRoar":"sword","SwordOfDescension":"sword","FavoniusSword":"sword","MasterKey":"claymore","AThousandBlazingSuns":"claymore","TheBell":"claymore","EarthShaker":"claymore","LithicBlade":"claymore","WolfsGravestone":"claymore","FruitfulHook":"claymore","Akuoumaru":"claymore","MakhairaAquamarine":"claymore","SongOfBrokenPines":"claymore","Verdict":"claymore","SkywardPride":"claymore","BeaconOfTheReedSea":"claymore","ATeaspoonOfTranscendence":"claymore","FlameForgedInsight":"claymore","Rainslasher":"claymore","WasterGreatsword":"claymore","LuxuriousSeaLord":"claymore","MailedFlower":"claymore","BlackcliffSlasher":"claymore","FangOfTheMountainKing":"claymore","RoyalGreatsword":"claymore","FavoniusGreatsword":"claymore","TalkingStick":"claymore","ForgedByTheGoldenMelody":"claymore","SacrificialGreatsword":"claymore","PortablePowerSaw":"claymore","SnowTombedStarsilver":"claymore","SerpentSpine":"claymore","FerrousShadow":"claymore","WhiteIronGreatsword":"claymore","TidalShadow":"claymore","DebateClub":"claymore","KatsuragikiriNagamasa":"claymore","TheUnforged":"claymore","GestOfTheMightyWolf":"claymore","ForestRegalia":"claymore","SkyriderGreatsword":"claymore","OldMercsPal":"claymore","BloodtaintedGreatsword":"claymore","RedhornStonethresher":"claymore","Whiteblind":"claymore","BladeOfAtonement":"claymore","PrototypeArchaic":"claymore","UltimateOverlordsMegaMagicSword":"claymore","MagicGuide":"catalyst","CashflowSupervision":"catalyst","EverlastingMoonglow":"catalyst","DawningFrost":"catalyst","PocketGrimoire":"catalyst","OathswornEye":"catalyst","ReliquaryOfTruth":"catalyst","AngelosHeptades":"catalyst","TomeOfTheEternalFlow":"catalyst","SacrificialFragments":"catalyst","BalladOfTheBoundlessBlue":"catalyst","WineAndSong":"catalyst","PrototypeAmber":"catalyst","SunnyMorningSleepIn":"catalyst","AshGravenDrinkingHorn":"catalyst","NocturnesCurtainCall":"catalyst","RingOfYaxche":"catalyst","MappaMare":"catalyst","CranesEchoingCall":"catalyst","EmeraldOrb":"catalyst","TulaytullahsRemembrance":"catalyst","TheWidsith":"catalyst","FruitOfFulfillment":"catalyst","EchoesOfTheHeart":"catalyst","ApprenticesNotes":"catalyst","SacrificialJade":"catalyst","WintersHeavyHeart":"catalyst","LostPrayerToTheSacredWinds":"catalyst","BlackmarrowLantern":"catalyst","VividNotions":"catalyst","SkywardAtlas":"catalyst","BlackcliffAgate":"catalyst","QuantumCatalyst":"catalyst","MemoryOfDust":"catalyst","Frostbearer":"catalyst","EtherlightSpindlelute":"catalyst","AThousandFloatingDreams":"catalyst","HakushinRing":"catalyst","NightweaversLookingGlass":"catalyst","StarcallersWatch":"catalyst","WaveridingWhirl":"catalyst","JadefallsSplendor":"catalyst","OtherworldlyStory":"catalyst","StarsealedEdict":"catalyst","KagurasVerity":"catalyst","WanderingEvenstar":"catalyst","RoyalGrimoire":"catalyst","FlowingPurity":"catalyst","SurfsUp":"catalyst","FavoniusCodex":"catalyst","HymnOfTheMaelstrom":"catalyst","ThrillingTalesOfDragonSlayers":"catalyst","SolarPearl":"catalyst","EyeOfPerception":"catalyst","DodocoTales":"catalyst","ClashOfKings":"catalyst","TwinNephrite":"catalyst","MouunsMoon":"bow","Cloudforged":"bow","HuntersBow":"bow","SeasonedHuntersBow":"bow","Hamayumi":"bow","WindblumeOde":"bow","CovenantOfFrostAndSnow":"bow","TheViridescentHunt":"bow","PrototypeCrescent":"bow","RainbowSerpentsRainBow":"bow","IbisPiercer":"bow","Slingshot":"bow","TheDaybreakChronicles":"bow","SacrificialBow":"bow","KingsSquire":"bow","RecurveBow":"bow","FavoniusWarbow":"bow","ElegyForTheEnd":"bow","Rust":"bow","ChainBreaker":"bow","GoldenFrostboundOath":"bow","EndOfTheLine":"bow","SnareHook":"bow","ScionOfTheBlazingSun":"bow","HuntersPath":"bow","CompoundBow":"bow","JadeVista":"bow","PolarStar":"bow","BlackcliffWarbow":"bow","TheStringless":"bow","Messenger":"bow","MitternachtsWaltz":"bow","SongOfStillness":"bow","FlowerWreathedFeathers":"bow","AmosBow":"bow","SkywardHarp":"bow","SharpshootersOath":"bow","RoyalBow":"bow","AlleyHunter":"bow","SilvershowerHeartstrings":"bow","ThunderingPulse":"bow","RangeGauge":"bow","Predator":"bow","TheFirstGreatMagic":"bow","AquaSimulacra":"bow","SequenceOfSolitude":"bow","RavenBow":"bow","BreezeborneRefrain":"bow","AstralVulturesCrimsonPlumage":"bow","FadingTwilight":"bow","LithicSpear":"polearm","EngulfingLightning":"polearm","DisasterAndRemorse":"polearm","Moonpiercer":"polearm","Deathmatch":"polearm","PrimordialJadeWingedSpear":"polearm","SkywardSpine":"polearm","BeginnersProtector":"polearm","RoyalSpear":"polearm","VortexVanquisher":"polearm","IronPoint":"polearm","KitainCrossSpear":"polearm","MountainBracingBolt":"polearm","SongOfTheVigil":"polearm","CalamityQueller":"polearm","BlackTassel":"polearm","DialoguesOfTheDesertSages":"polearm","FootprintOfTheRainbow":"polearm","WhiteTassel":"polearm","StaffOfHoma":"polearm","DragonspineSpear":"polearm","LumidouceElegy":"polearm","SacrificersStaff":"polearm","Halberd":"polearm","WavebreakersFin":"polearm","TheCatch":"polearm","Frostbreath":"polearm","FracturedHalo":"polearm","RightfulReward":"polearm","CrimsonMoonsSemblance":"polearm","FavoniusLance":"polearm","SymphonistOfScents":"polearm","BalladOfTheFjords":"polearm","ProspectorsDrill":"polearm","ProspectorsShovel":"polearm","StaffOfTheScarletSands":"polearm","CrescentPike":"polearm","BlackcliffPole":"polearm","DragonsBane":"polearm","MissiveWindspear":"polearm","TamayurateiNoOhanashi":"polearm","BloodsoakedRuins":"polearm","PrototypeStarglitter":"polearm"}
Object.assign(WTYPE,{BlazingLionfang:'claymore',Silverdawn:'bow',TorrentsOfSpring:'claymore'})
export const knownWeaponTypes=Object.freeze(WTYPE)
export const knownCharacterWeaponTypes=CTYPE
export {supportedEngineRoster}
const engineBuildCache=new Map()
async function engineRevision(executable){
  if(!executable||typeof executable!=='string')return ''
  const abs=resolve(executable)
  return cachedNativeProbe(engineBuildCache,abs,'',async()=>{
    const x=await exec(abs,['-version'],{timeout:2500,maxBuffer:128*1024,windowsHide:true,shell:false})
    const revision=x.stdout.trim()
    if(!revision)throw Error('No native revision output')
    return revision
  })
}
export async function matchesEngineCatalog(executable){
  return (await engineRevision(executable)).startsWith(ENGINE_BASE_REVISION)
}
const statKeys = Object.freeze({hp:'hp',atk:'atk',def:'def',hp_:'hp%',atk_:'atk%',def_:'def%',critRate_:'cr',critDMG_:'cd',eleMas:'em',enerRech_:'er',heal_:'heal',physical_dmg_:'phys%',...Object.fromEntries(['pyro','electro','cryo','hydro','geo','anemo','dendro'].map(e=>[e+'_dmg_',e+'%']))})
// GOOD stores one shared Traveler key per element. Editors keep generic tokens.
// Benchmark for a Traveler that completed all three story rewards. The engine
// provides the permanent stats and only grants special attacks after their real triggers.
const favoniusWeaponKeys=new Set(['FavoniusSword','FavoniusLance','FavoniusWarbow','FavoniusGreatsword','FavoniusCodex'])
const travelerStoryParams=' +params=[base_atk_buff=1,skirk_story_buff=1,true_moon_story_buff=1]'
const caps=[20,40,50,60,70,80,90]
const slots=['flower','plume','sands','goblet','circlet']
const slotMains={flower:['hp'],plume:['atk'],sands:['hp_','atk_','def_','eleMas','enerRech_'],goblet:['hp_','atk_','def_','eleMas',...Object.keys(statKeys).filter(k=>k.endsWith('_dmg_'))],circlet:['hp_','atk_','def_','eleMas','critRate_','critDMG_','heal_']}
const fail = msg => { throw Error(msg) }
const int=(n,min,max,label)=>{if(!Number.isInteger(n)||n<min||n>max)fail('Некорректное поле: '+label);return n}
const key=(v,label)=>{if(typeof v!=='string'||!/^[A-Za-z][A-Za-z0-9]{0,99}$/.test(v))fail('Некорректный ключ: '+label);return v}
const cap=(r,label,isChar)=>{
  let n=int(r.level,1,isChar?100:90,label+' level')
  const phase=int(r.ascension,0,6,label+' ascension')
  let a=caps[phase]
  if(phase>0&&n<caps[phase-1])fail('Уровень ниже заявленной фазы возвышения: '+label)
  // Level and cap rise together in the two post-90 Stella Fortuna steps.
  if(isChar&&a===90&&n>90){const issue=post90LevelIssue(label,n);if(issue)fail(issue);a=n}
  if(n>a)fail('Уровень выше заявленной фазы возвышения: '+label)
  return n+'/'+a
}
function gatherStats(items) {
  const totals=Object.create(null), sets=Object.create(null)
  for(const a of items){
    const invalidArtifact=artifactDataIssue(a);if(invalidArtifact)fail(invalidArtifact)
    const set=key(a.setKey,'набор'),sk=a.mainStatKey
    if(!slotMains[a.slotKey]?.includes(sk))fail('Недопустимый главный стат: '+String(sk))
    int(a.rarity,1,5,'rarity');int(a.level,0,20,'artifact level')
    const mkey=sk.endsWith('_dmg_')&&sk!=='physical_dmg_'?'pyro_dmg_':sk
    const mv=MAIN[a.rarity]?.[mkey]?.[a.level]
    if(!Number.isFinite(mv)||mv<0)fail('Нет главного стата для этого уровня артефакта')
    totals[statKeys[sk]]=(totals[statKeys[sk]]||0)+mv
    if(!Array.isArray(a.substats)||a.substats.length>4)fail('Некорректные допстаты артефакта')
    const subKeys=new Set()
    for(const z of a.substats){
      if(!z?.key)continue
      const k=z.key, v=z.value
      if(!Object.hasOwn(statKeys,k)||k===sk||subKeys.has(k)||k.endsWith('_dmg_')||k==='heal_'||!Number.isFinite(v)||v<0||v>10000)fail('Некорректный допстат артефакта: '+k)
      subKeys.add(k)
      totals[statKeys[k]]=(totals[statKeys[k]]||0)+v/(k.endsWith('_')?100:1)
    }
    sets[set]=(sets[set]||0)+1
  }
  // gcsim has no native implementation for these starter sets. Their
  // combat-only bonuses are unconditional and local to the wearer (2pc).
  // Their 4pc effects need an overworld pickup, absent from this arena.
  if ((sets.Adventurer ?? 0) >= 2) totals.hp = (totals.hp ?? 0) + 1000
  if ((sets.LuckyDog ?? 0) >= 2) totals.def = (totals.def ?? 0) + 100
  delete sets.Adventurer
  delete sets.LuckyDog
  return {totals,sets}
}
export function availableRotations(inventory,loadout,members=Object.keys(loadout?.assignments??loadout??{})){
  // Direct callers may provide raw GOOD. Rotation gates should see the same
  // Traveler C6 preset as the optimizer's projected inventory/model.
  if(members.some(k=>ENGINE_TRAVELERS.includes(k))&&Array.isArray(inventory?.characters)){
    const characters=inventory.characters.map(travelerTrainingRow)
    if(characters.some((row,i)=>row!==inventory.characters[i]))inventory={...inventory,characters}
  }
  const curated=getRotationProfiles(members).map(p=>({...p,kind:'curated'}))
  const proposed=generatedProfiles(members,{inventory,loadout}).map(p=>({...p,kind:'generated'}))
  const sourced=builtinRotations(inventory,members,loadout).map(withAuditedBurstCadence)
  const original=[...curated,...proposed,...monaCarryRotations(inventory,members),...mualaniCarryRotations(inventory,members),...budgetCoreDpsRotations(inventory,members),...budgetEnergyProfiles(inventory,members),...additionalMainDpsRotations(inventory,members),...extraPersonalRotations(inventory,members),...columbinaCarryRotations(inventory,members),...expandedPersonalRotations(inventory,members),...sourced.flatMap(p=>[p,withSourcedReadyFallback(p,members[0])].filter(Boolean))]
  return citlaliMeltRotations(appendCompositionProfiles(original,inventory,members),inventory,members).map(withFaruzanKazuhaCadence).map(withPostFallbackBurstCadence).map(withVerifiedTerminalSettlement)
}

// No gear search/engine launches necessary for a roster without a known action template.
export function hasRunnableRotation(inventory,members) {
  return supportedEngineRoster(members)&&availableRotations(inventory,null,members).length>0
}

// Only an exact source re-resolved from the current inventory may enter this
// diagnostic lane. Never infer or increase a constellation to make it executable.
function diagnosticSource(inventory,loadout,members,requested){
 if(!requested||requested.conditional!==true||requested.intendedSourceValid!==false||
    typeof requested.id!=='string')return null
 const canonical=conditionalBuiltinRotations(inventory,members,loadout).find(p=>p.id===requested.id)
 if(!canonical||canonical.body!==requested.body||canonical.source!==requested.source||
    JSON.stringify(canonical.requiredConstellations)!==JSON.stringify(requested.requiredConstellations)||
    JSON.stringify(canonical.unmetConstellations)!==JSON.stringify(requested.unmetConstellations))return null
 const chars=indexGoodCharacters(inventory?.characters)
 if(!canonical.unmetConstellations.length||canonical.unmetConstellations.some(({character,current,required})=>
    character===members[0]||!members.includes(character)||ENGINE_TRAVELERS.includes(character)||
    !Number.isInteger(current)||current<0||current>6||chars.get(character)?.constellation!==current||
    !Number.isInteger(required)||required<=current||required>6))return null
 return withVerifiedTerminalSettlement(withAuditedBurstCadence(canonical))
}
function blockedConditionalSource(inventory,loadout,members,requested){
 if(!requested)return false
 if(requested.conditional===true||requested.intendedSourceValid===false||Array.isArray(requested.unmetConstellations))return true
 if(typeof requested.id!=='string'||!requested.id.startsWith('source-'))return false
 return conditionalBuiltinRotations(inventory,members,loadout).some(p=>
    p.id===requested.id||p.id===requested.baseId||requested.id.startsWith(p.id+'-'))
}
const conditionalRejected=()=>({supported:false,reasonCode:'conditional-source-untrusted',
 reason:'Нет подтверждённой условной ротации с недостающим созвездием союзника.'})
export function buildSimConfig({inventory,simMemo,loadout,profileId,fixedProfile,conditionalDiagnostic=false,members:roster,rounds=2,iterations=80,freezable=true,targetLevel=100,targetResistance=0.1,rollProbe}={}){
  try{
    int(rounds,2,12,'rounds (минимум 2)');int(iterations,1,2000,'iterations')
    int(targetLevel,1,120,'уровень цели')
    if(!Number.isFinite(targetResistance)||targetResistance< -1||targetResistance>1)fail('Ожидается сопротивление цели от −100% до 100%.')
    const assignment=loadout?.assignments??loadout, equipped=Object.keys(assignment??{})
    const fromId=typeof profileId==='string'?equipped.find(c=>profileId.startsWith('generated-'+c.toLowerCase()+'-')):undefined
    const members=roster??(fromId?[fromId,...equipped.filter(x=>x!==fromId)]:equipped)
    if(!Array.isArray(members)||members.length!==equipped.length||new Set(members).size!==members.length||members.some(x=>!equipped.includes(x)))
      fail('Состав и экипировка не совпадают.')
    if(!supportedEngineRoster(members))fail('Симулятор не поддерживает одного из участников или в отряде несколько Путешественников.')
    // fixedProfile is admitted only from this module's trusted server-owned shortlist,
    // never accepted by the HTTP input schema. In A/B runs, don't regenerate a
    // different sequence simply because the gear under test changes ER.
    const conditional=conditionalDiagnostic===true?diagnosticSource(inventory,assignment,members,fixedProfile):null
    if(conditionalDiagnostic===true&&!conditional)return conditionalRejected()
    if(conditionalDiagnostic!==true&&blockedConditionalSource(inventory,assignment,members,fixedProfile))
      return {supported:false,reasonCode:'conditional-source-unmet',profileId:fixedProfile?.id,reason:'Ротация требует отсутствующего созвездия союзника; доступна только отдельная диагностика.'}
    if(conditionalDiagnostic===true&&rollProbe!==undefined)return conditionalRejected()
    const profile=withPostFallbackBurstCadence(withFaruzanKazuhaCadence(conditional??withAuditedBurstCadence(fixedProfile??availableRotations(inventory,assignment,members).find(p=>profileId===undefined||p.id===profileId))))
    if(!profile||profileId&&profile.id!==profileId||typeof profile.body!=='string'||!profile.body||
       !Array.isArray(profile.members)||profile.members[0]!==members[0]||profile.members.length!==members.length||
       new Set(profile.members).size!==members.length||!members.every(x=>profile.members.includes(x)))
      return {supported:false,reason:'Для этого состава/ротации нет проверенного профиля.'}
    // Structural source horizon: do not ask the simulator to prove an
    // impossible repeated pattern, and do not misdiagnose it as low ER.
    if(Number.isInteger(profile.maxRounds)&&rounds>profile.maxRounds)
      return {supported:false,profileId:profile.id,reasonCode:'source-round-limit',maxSupportedRounds:profile.maxRounds,
        reason:'Число кругов для этой исходной ротации ограничено: максимум '+profile.maxRounds+'.'}
    const art=getPreparedIndex(simMemo,inventory,'artifacts',()=>indexOwnedPhysicalItems(inventory?.artifacts,'artifact')),wp=getPreparedIndex(simMemo,inventory,'weapons',()=>indexOwnedPhysicalItems(inventory?.weapons,'weapon'))
    // Experimental probes are internal; POST validation never accepts one.
    if(rollProbe!==undefined&&(!Object.hasOwn(ENGINE_ACTORS,rollProbe.character)||members[0]!==rollProbe.character||!Object.hasOwn(MAX_SUBSTAT_ROLL,rollProbe.key)))
      fail('Недопустимый контрольный ролл.')
    const chars=getPreparedIndex(simMemo,inventory,'characters',()=>indexGoodCharacters(inventory?.characters))
    const seenArts=new Set(),seenWp=new Set(),lines=[],roundLimit=rounds*47+30
    // Selected-support views must not permute simulator slots, action RNG, or damage attribution.
    const origin=stellarSupportOrigin(profile), combatMembers=origin?.order??profile.members
    const nativeGate=origin?{id:origin.sourceId}:profile
    const swapDelay=sandEscoSwapFrames(nativeGate,profile.body,combatMembers)
    const cmcYaeDionaGate=cmcYaeAlyoshaDionaGate(nativeGate,profile.body,combatMembers)
    const queenOdetteGate=sandQueenOdetteGate(nativeGate,profile.body,combatMembers,chars.get('Sandrone')?.constellation)
    const queenAlyoshaGate=sandQueenAlyoshaGate(nativeGate,profile.body,combatMembers,chars.get('Sandrone')?.constellation)
    lines.push('options mode=sl iteration='+iterations+' duration='+roundLimit+' workers=1 swap_delay='+swapDelay+';')
    lines.push('target lvl='+targetLevel+' resist='+targetResistance+' freeze_resist='+Number(!freezable)+' hp=999999999'+(profile.distance?' radius=2 pos=0,'+profile.distance:'')+';')
    // These mechanics belong to the characters, not their saved rotation IDs.
    // Use native combat order so legacy opt-ins, support projections and free-form
    // replays all share the same version check; unrelated teams stay usable.
    const requireCynoStellarEngine=isCynoTraveler(nativeGate),requireCynoJudication=checksCynoTraveler(nativeGate,profile.body)
    const requireDanicaGuard=conditionalDiagnostic!==true&&sandOffExact(nativeGate,profile.body)
    const advancedMityaHits=expectedAdvancedMitya(nativeGate,profile.body,rounds,conditionalDiagnostic)
    const actor=resolveEngineActors(inventory,combatMembers)
    const engineNames=combatMembers.map(n=>actor[n]),favoniusOwners=[]
    let travelerTraining
    for(const [i,n] of combatMembers.entries()){
      const c=travelerTrainingRow(chars.get(n)),g=assignment[n]
      if(!c||!g)fail('Нет экипировки или персонажа: '+n)
      const id=String(g.weaponId??''), w=wp.get(id)
      if(!w||seenWp.has(id))fail('Нет оружия или копия уже занята: '+n)
      const invalidWeapon=weaponDataIssue(w);if(invalidWeapon)fail(invalidWeapon)
      seenWp.add(id)
      const wc=WTYPE[w.key],cc=CTYPE[n]
      if(!wc||!cc||wc!==cc)fail('Тип оружия не подтверждён для '+n+': '+String(w.key))
      if(favoniusWeaponKeys.has(w.key))favoniusOwners.push([n,engineNames[i]])
      const aid=g.artifactIds??slots.map(sl=>g.artifacts?.[sl]?.id)
      if(!Array.isArray(aid)||aid.length!==5)fail('Нужны пять позиций артефактов: '+n)
      const explicit=Array.isArray(g.artifactIds)
      const owned=aid.flatMap((x,i)=>{
        if(x===null&&explicit)return []
        const id=String(x),item=art.get(id)
        if(!item||seenArts.has(id))fail('Нет артефакта или предмет уже занят: '+n)
        if(item.slotKey!==slots[i])fail('Артефакт в неверном слоте: '+n)
        seenArts.add(id);return [item]
      })
      if(new Set(owned.map(a=>a.slotKey)).size!==owned.length || !owned.every(a=>slots.includes(a.slotKey)))fail('Некорректные слоты артефактов: '+n)
      const who=engineNames[i],{totals,sets}=getPreparedArtifactStats(simMemo,inventory,aid,owned,gatherStats,!!rollProbe)
      if(rollProbe?.character===n){
        const k=rollProbe.key, stat=statKeys[k], add=MAX_SUBSTAT_ROLL[k]/(k.endsWith('_')?100:1)
        totals[stat]=(totals[stat]||0)+add
      }
      // gcsim talent fields are base levels; it applies constellation bonuses itself.
      const nativeLevel=cap(c,n,true)  // Report invalid level/ascension before dependent talent limits.
      const talents=['auto','skill','burst'].map(k=>int(c.talent?.[k],1,10,n+' talent.'+k))
      const isTraveler=ENGINE_TRAVELERS.includes(n)
      // Original GOOD is validated before Traveler projection. The project’s
      // separate training preset intentionally uses fixed base talents.
      if(!isTraveler){const issue=baseTalentAscensionIssue(c);if(issue)fail(issue)}
      const isTravelerSword=isTraveler&&w.key==='ExaiphanesBlade'
      if(isTraveler)travelerTraining={character:n,constellation:6,baseTalents:[9,9,9],unlockedElements:7,storyRewards:['sumeru','skirk','true-moon'],weapon:{key:w.key,level:w.level,refinement:w.refinement}}
      lines.push(who+' char lvl='+nativeLevel+' cons='+int(c.constellation,0,6,n+' cons')+' talent='+talents.join(',')+(isTraveler?travelerStoryParams:'')+';')
      lines.push(who+' add weapon="'+key(w.key,'оружие').toLowerCase()+'" refine='+int(w.refinement,1,5,'refinement')+' lvl='+cap(w,w.key,false)+(isTravelerSword&&w.refinement>=2?' +params=[elements=7]':isPlayStationExclusiveWeapon(w.key)?' +params=[passive=0]':'')+';')
      for(const [k,v] of Object.entries(sets))if(v>=2)lines.push(who+' add set="'+k.toLowerCase()+'" count='+v+';')
      if(Object.keys(totals).length)lines.push(who+' add stats '+Object.entries(totals).map(([k,v])=>k+'='+v.toFixed(5)).join(' ')+';')
    }
    const neuvVodyFreezeGate=checksNeuvVodyFreeze(nativeGate,profile.body,combatMembers)
    if(neuvVodyFreezeGate&&!validNeuvVodyWeapon(neuvVodyFreezeGate,wp.get(String(assignment.Neuvillette?.weaponId??''))?.key))
      return {supported:false,profileId:profile.id,reasonCode:'neuv-vody-prydwen-weapon-mismatch',reason:'Эта ротация Prydwen требует соответствующий катализатор: смена на Водяницу только для Жертвенного нефрита.'}
    const hasNeferTail=hasNeferTerminalTail(profile)
    // Bounded terminal settlement only on the trace-verified Nefer profiles.
    // The last CA is otherwise cut off; if a Q actually starts, its final hit
    // resolves earlier. Reset each round so a Q from the previous loop can't select a shorter tail.
    // In script/active only, rewrite documented generic Traveler actor tokens.
    // Known explicit foreign-gender tokens are rejected by the custom validator;
    // the curated importer normalizes those to generic GOOD slots.
    const traveler=profile.members.find(k=>k.startsWith('Traveler'))
    const generic=traveler&&ENGINE_ACTORS[traveler]
    const translate=s=>generic?s.replace(new RegExp('\\b'+generic+'\\b','g'),actor[traveler]):s
    const rawBody=translate(profile.body)
    const executableBody=hasNeferTail?instrumentNeferTerminalBurst(rawBody):rawBody
    const body=withRequiredBurstCadence(executableBody,profile.requiredBursts,actor,roundLimit)
    lines.push('active '+translate(profile.active)+';','let phase=0;')
    if(hasNeferTail)lines.push('let goTeamTail=55;')
    lines.push('for let i=0; i<'+rounds+'; i=i+1 { '+body+' print("go-team-round-end:", i); }')
    // A curated source may count the last hits after its last action. Trusted
    // adapter metadata only; the HTTP schema cannot supply these parameters.
    const fixedTail=terminalSettlementFrames(profile)
    if(hasNeferTail)lines.push('wait(goTeamTail);')
    else if(fixedTail)lines.push('wait('+fixedTail+');')
    return {supported:true,rounds,iterations,roundLimit,profileId:profile.id,...(needsMizukiPremium(nativeGate)||checksMzQueenQiCmc(nativeGate,profile.body)||checksMzTriple(nativeGate,profile.body,combatMembers)||checksMzQueenOdSu(nativeGate,profile.body,combatMembers)?{requireMizukiPremium:true}:{}),...(checksMzQueenQiCmc(nativeGate,profile.body)?{requireMzQueenQiCmc:true}:{}),...(checksMizukiPremium(nativeGate,profile.body)?{requireMizukiTriumph:true}:{}),...(requireCynoStellarEngine?{requireCynoStellarEngine:true}:{}),...(requireCynoJudication?{requireCynoJudication:true}:{}),...(isSandLong(nativeGate,profile.body)?{requireSandLong:true}:{}),...(requireDanicaGuard?{requireDanicaGuard:true}:{}),...(isAdvancedMityaSource(nativeGate)?{requiresAdvancedMityaEngine:true}:{}),...(advancedMityaHits?{advancedMityaHits}:{}),...(combatMembers.includes('Anastasya')?{requiresAnastasyaSealEngine:true}:{}),...(combatMembers.includes('Mitya')?{requiresMityaFieldEngine:true}:{}),...(combatMembers.includes('Vesna')?{requiresVesnaModesEngine:true}:{}),...(needsSandroneLoveEngine(nativeGate)?{requiresSandroneLoveEngine:true}:{}),members:combatMembers,engineNames,favoniusOwners,...(travelerTraining?{travelerTraining}:{}),kind:profile.kind,requiredBursts:cmcYaeAlyoshaDionaBursts(nativeGate,profile.body,combatMembers,rounds,sandCmcWindowBursts(profile,rounds,arleAlyoshaBursts(origin?{...profile,id:origin.sourceId,members:combatMembers}:profile,rounds,mizukiTravelerWindowBursts(origin?{...profile,id:origin.sourceId,members:combatMembers}:profile,rounds,varkaWindowBursts(profile,rounds,honorF2pWindowBursts(origin?{...profile,id:origin.sourceId,members:combatMembers}:profile,rounds)))))),
      ...(hasVesnaN3c(nativeGate)?{requireVesnaN3c:true}:{}),...(checksVesnaN3c(nativeGate,profile.body)?{vesnaN3cConst:chars.get('Vesna')?.constellation}:{}),
      ...(honorQiqiGate(nativeGate,profile.body,chars.get('Anastasya')?.constellation)?{honorQiqiSource:honorQiqiGate(nativeGate,profile.body,chars.get('Anastasya')?.constellation)}:{}),
      ...(honorFlexGate(nativeGate,profile.body,chars.get('Anastasya')?.constellation)?{honorFlexSource:honorFlexGate(nativeGate,profile.body,chars.get('Anastasya')?.constellation)}:{}),
      ...(honorDionaGate(nativeGate,profile.body,chars.get('Anastasya')?.constellation)?{honorDionaSource:honorDionaGate(nativeGate,profile.body,chars.get('Anastasya')?.constellation)}:{}),
      ...(checkHonorSwirl(nativeGate,profile.body)?{honorSwirlGate:freezable!==false}:{}),
      ...(checksVentiHonor(nativeGate,profile.body)?{ventiHonorGate:true}:{}),
      ...(checksMzQueenOdSu(nativeGate,profile.body,combatMembers)?{mzQueenOdSuGate:true}:{}),
      ...(checksMzTriple(nativeGate,profile.body,combatMembers)?{mzTripleGate:true}:{}),
      ...(checksArleAlyosha(nativeGate,profile.body,combatMembers)?{arleAlyoshaGate:true}:{}),
      ...(checksMizukiCmc(nativeGate,profile.body,combatMembers)?{mizukiCmcGate:true}:{}),
      ...(checksSandF2p(nativeGate,profile.body)?{sandF2pGate:true}:{}),
      ...(checksSandYQiBe(nativeGate,profile.body,combatMembers)?{sandYQiBeGate:checksSandYQiBe(nativeGate,profile.body,combatMembers)}:{}),
      ...(checksCmcQueenYae(nativeGate,profile.body,combatMembers)?{cmcQueenYaeGate:checksCmcQueenYae(nativeGate,profile.body,combatMembers)}:{}),
      ...(neuvVodyFreezeGate?{neuvVodyFreezeGate}:{}),
      ...(checksSandDiona(nativeGate,profile.body,combatMembers)?{sandDionaGate:true}:{}),
      ...(checksSandYQiDi(nativeGate,profile.body,combatMembers)?{sandYQiDiGate:true}:{}),
      ...(checksSandCmcKqm(nativeGate,profile.body,combatMembers)?{sandCmcKqmGate:true}:{}),
      ...(checksSandEsco(nativeGate,profile.body,combatMembers)?{sandEscoGate:true}:{}),
      ...(cmcYaeDionaGate?{cmcYaeDionaGate}:{}),
      ...(queenOdetteGate?{sandQueenOdetteGate:queenOdetteGate}:{}),
      ...(queenAlyoshaGate?{sandQueenAlyoshaGate:queenAlyoshaGate}:{}),
      ...(hasSandQueen(nativeGate)?{requireSandQueen:true}:{}),...(checkSandQueen(nativeGate,profile.body)?{requireSandQueenHits:true}:{}),...(checksSandNicole(nativeGate,profile.body)?{requireSandNicoleHits:true}:{}),...(checksSandQiqiSwirl(nativeGate,profile.body)?{requireSandQiqiSwirlHits:true}:{}),...(checksSandEscoNicole(nativeGate,profile.body)?{requireSandEscoNicoleHits:true}:{}),...(checksCmcEscoAlyosha(nativeGate,profile.body)?{cmcEscoAlyoshaSource:nativeGate.id,cmcEscoAlyoshaDiagnostic:conditionalDiagnostic===true}:{}),
      ...(exactConduct(profile)?{requireConductHits:true}:{}),...(needsSandVody(nativeGate)?{requireSandVody:true}:{}),...(checksSandVody(nativeGate,profile.body)?{requireSandVodyBeams:true}:{}),
      targetLevel,targetResistance,tailWaitPolicy:hasNeferTail?'30–55f':fixedTail?fixedTail+'f':null,config:lines.join('\n')+'\n'}
  }catch(e){return {supported:false,reason:e.message}}
}

// Native logs append action parameters (e.g. burst[prestack=1]).
const executedMove=msg=>/^executed ([a-z_]+)(?:\[[^\[\]\r\n]*\])?$/.exec(msg??'')?.[1]

// The control trace records exactly one real energy drain per Flins burst.
// Count casts, not hits: either version may hit more than one target and
// Thunderous Symphony can hit twice. Both versions are "burst" to gcsim.
export function summarizeFlinsBurstVariants(logs,flinsIndex){
  if(!Array.isArray(logs)||!Number.isInteger(flinsIndex)||flinsIndex<0)return undefined
  const bursts=new Set(),full=new Set(),mini=new Set()
  let sawActorAction=false
  for(const row of logs){
    if(row?.char_index!==flinsIndex||!Number.isInteger(row.frame))continue
    if(row.event==='action'){
      sawActorAction=true
      if(executedMove(row.msg)==='burst'&&row.logs?.action==='burst')bursts.add(row.frame)
      continue
    }
    if(row.event!=='energy'||row.msg!=='draining energy'||row.logs?.source!=='flins-burst-energy-drain')continue
    const {pre_drain:before,post_drain:after}=row.logs
    if(!Number.isFinite(before)||!Number.isFinite(after))return undefined
    const amount=before-after
    if(Math.abs(amount-80)<1e-6)full.add(row.frame)
    else if(Math.abs(amount-30)<1e-6)mini.add(row.frame)
    else return undefined
  }
  // Do not label incomplete/unsupported trace schemas as a verified zero.
  if(!sawActorAction||bursts.size!==full.size+mini.size)return undefined
  return {full:full.size,mini:mini.size}
}

// Evidence from one native control trace; not ensemble casts or a gameplay
// claim. Missing/ambiguous action telemetry is deliberately not a numeric zero.
const controlCombatMoves=new Set(['attack','charge','skill','burst','special_skill','aim','plunge','low_plunge','high_plunge'])
const controlIdleMoves=new Set(['swap','walk','wait','delay'])
export function summarizeSampleRoundActions(logs,members,expectedRounds,{includeCombat=false}={}){
  if(!Array.isArray(logs)||!Array.isArray(members)||members.length!==4||new Set(members).size!==4||
     members.some(k=>typeof k!=='string')||!Number.isInteger(expectedRounds)||expectedRounds<2||expectedRounds>12)return undefined
  const marks=[]
  for(const [index,event] of logs.entries()){
    if(event?.event==='user'&&/^go-team-round-end:[0-9]+$/.test(event.msg??'')){
      if(event.msg!=='go-team-round-end:'+marks.length||!Number.isInteger(event.frame)||
         event.frame<1||event.frame<=(marks.at(-1)?.frame??0))return undefined
      marks.push({frame:event.frame,index})
    }
  }
  if(marks.length!==expectedRounds)return undefined
  const rounds=marks.map(()=>({observed:false,ambiguous:false,combat:false,idle:false,uncertain:false,castKeys:new Set(),
    byCharacter:Object.fromEntries(members.map(k=>[k,{skill:0,burst:0,specialSkill:0}]))}))
  for(const [index,event] of logs.entries()){
    if(event?.event!=='action')continue
    const move=executedMove(event.msg)
    const silentWait=includeCombat&&event.msg==='executed noop wait(0)'&&event.logs?.f===0
    if(!move&&!silentWait&&!(includeCombat&&typeof event.msg==='string'&&event.msg.startsWith('executed ')))continue
    const castField=move==='special_skill'?'specialSkill':move==='skill'||move==='burst'?move:null
    if(!Number.isInteger(event.frame)||event.frame<0){
      if(castField||includeCombat)return undefined
      continue
    }
    // Use original event order only to disambiguate actions on the marker's
    // exact frame. Anything after the last marker belongs to the uncounted tail.
    const j=marks.findIndex(mark=>event.frame<mark.frame||event.frame===mark.frame&&index<mark.index)
    if(j<0)continue
    const row=rounds[j], actor=event.char_index
    const validActor=Number.isInteger(actor)&&actor>=0&&actor<members.length
    if(includeCombat){
      const explicitWait=(move==='wait'||silentWait)&&Number.isInteger(event.logs?.f)&&event.logs.f>=0
      if(!validActor||!(explicitWait||move&&event.logs?.action===move))row.uncertain=true
      else if(controlCombatMoves.has(move))row.combat=true
      else if(explicitWait||controlIdleMoves.has(move))row.idle=true
      // Dash/jump or unrecognized commands can be profile-specific actions.
      // Their absence of ordinary combat telemetry is *unknown*, not empty.
      else row.uncertain=true
    }
    if(!validActor||event.logs?.action!==move){
      if(castField)row.ambiguous=true
      continue
    }
    row.observed=true
    if(!castField)continue
    const key=actor+':'+move+':'+event.frame
    if(row.castKeys.has(key))continue
    row.castKeys.add(key)
    row.byCharacter[members[actor]][castField]++
  }
  return {scope:'control-sample',rounds:rounds.map((r,i)=>{
    const available=r.observed&&!r.ambiguous
    return {round:i+1,telemetry:available?'available':'unavailable',byCharacter:available?r.byCharacter:null,
      ...(includeCombat?{combat:r.combat?'observed':r.idle&&!r.uncertain?'idle-only':'unknown'}:{})}
  })}
}

// Engine total_source_energy sums received and overcap energy, averaged
// over the original trials and complete rotation. Not successful procs, a
// probability, or energy available to cast Q. Keep missing data unknown.
export function summarizeFavoniusOfferedEnergy(sources,owners){
  if(!Array.isArray(owners)||!owners.length)return undefined
  if(!sources||typeof sources!=='object'||Array.isArray(sources))return null
  return Object.fromEntries(owners.map(([who,actor])=>{
    const key='favonius-'+actor
    if(!Object.hasOwn(sources,key))return [who,0]
    const mean=sources[key]?.mean
    return [who,Number.isFinite(mean)&&mean>=0?mean:null]
  }))
}

const requiredBurstMissed=(cfg,actor,evidence)=>({
  supported:false,profileId:cfg.profileId,reasonCode:'required-burst-missing',requiredBurstActor:actor,requiredBurstEvidence:evidence,
  reason:evidence==='hidden-energy-wait'?'Симуляция недоступна: Ожидание энергии задержало обязательную ульту: '+actor+'.':'Симуляция недоступна: Не выполнена обязательная ульта: '+actor+'.',
})

// Use per-trial minimum casts, not ensemble average: over-casting in one trial
// cannot compensate for another that missed a mandatory Q. Native action
// aggregates include zero counts for trials without that action. The native
// failure aggregator reports time spent trying an unavailable action in seconds;
// explicit, authored waits are not failures, but hidden insufficient-energy waits
// are not evidence of timely mandatory bursts. Fractional authored requirements
// are minimum total cadence across the measured window, not invented round parity.
export function requiredBurstEnsembleIssue(cfg,statistics,{strict=false}={}){
  for(const [actor,rate] of Object.entries(cfg.requiredBursts??{})){
    if(!Number.isFinite(rate)||rate<=0)continue
    const i=cfg.members.indexOf(actor)
    const q=statistics?.character_actions?.[i]?.sources?.burst
    const min=Number.isFinite(q?.min)?q.min:strict?NaN:q?.mean??0
    if(!Number.isFinite(min)||min<rate*cfg.rounds-0.001)
      return {actor,evidence:Number.isFinite(min)?'ensemble-minimum-count':'ensemble-count-unavailable'}
    const wait=statistics?.failed_actions?.[i]?.insufficient_energy?.max
    if((strict&&!Number.isFinite(wait))||(Number.isFinite(wait)&&wait>1e-9))
      return {actor,evidence:Number.isFinite(wait)?'hidden-energy-wait':'energy-wait-unavailable'}
  }
  return null
}

const LEGACY_ROUND_PROOF_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit1'
const PREVIOUS_ROUND_PROOF_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit4'
const MUALANI_ROUND_PROOF_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit5'
const RELEASE_018_ROUND_PROOF_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit6'
const QA_ROUND1_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit7-qa20261228'
const QA_ROUND2_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit8-qa20261228'
const QA_SEAL_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit9-qa20261228'
const QA_MITYA_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit10-qa20261228'
const QA_FAST_SAMPLE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit11-qa20261228'
const QA_DANICA_RITE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit12-qa20261228'
const QA_EPOCHAL_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit13-qa20261228'
const QA_SSW_CREATOR_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit14-qa20261228'
const QA_SSW_ADDITIVE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit15-qa20261228'
const QA_CMC_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit16-qa20261228'
const QA_MITYA_CAP_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit17-qa20261228'
const QA_SANDRONE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit18-qa20261229'
const QA_VESNA_MIZUKI_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit19-qa20261229'
const QA_APP_SAMPLE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit20-qa20261229'
const QA_LATE_DANICA_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit21-qa20261229'
const QA_LOHEN_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit22-qa20261229'
const QA_DANICA_Q_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit23-qa20261229'
const QA_LOHEN_ICD_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit24-qa20261229'
const QA_TRAVELER_CRYSTAL_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit25-qa20261229'
const QA_TSARITSA_GAUGE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit26-qa20261229'
const QA_VESNA_Q_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit27-qa20261229'
const QA_VESNA_SWORD_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit28-qa20261229'
const QA_VALERIY_SHELL_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit29-qa20261229'
const QA_ANASTASYA_LOVE_GAUGE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit30-qa20261229'
const QA_ANASTASYA_LOVE_METER_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit31-qa20261229'
const QA_MITYA_A4_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit32-qa20261229'
const QA_MITYA_CA_VODY_Q_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit33-qa20261229'
const QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit34-qa20261229'
const QA_ANASTASYA_N5_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit35-qa20261229'
const QA_VODY_C4_HEAL_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit36-qa20261229'
const QA_ODETTE_DOUBLE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit37-qa20261229'
const QA_ODETTE_CODA_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit38-qa20261229'
const QA_VALERIY_E_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit39-qa20261229'
const QA_VALERIY_MORTAR_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit40-qa20261229'
const QA_ODETTE_C1_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit41-qa20261229'
const QA_LAST_BASELINE_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit42-qa20261229'
const QA_COLUMBINA_GRAVITY_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit43-qa20261231'
const QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit44-qa20261231'
const QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit45-qa20261231'
const QA_LAUMA_HELD_SAC_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit46-qa20261231'
export const NATIVE_ROUND_PROOF_ENGINE_REVISION=ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit49-qa20261231'
// Exact audited CLI revisions implement the same strict proof protocol.
// Keep old QA binaries usable for controlled comparisons, never accept a prefix.
export function strictNativeRevision(revision){
  return revision===PREVIOUS_ROUND_PROOF_ENGINE_REVISION||revision===MUALANI_ROUND_PROOF_ENGINE_REVISION||revision===RELEASE_018_ROUND_PROOF_ENGINE_REVISION||revision===QA_ROUND1_ENGINE_REVISION||revision===QA_ROUND2_ENGINE_REVISION||revision===QA_SEAL_ENGINE_REVISION||revision===QA_MITYA_ENGINE_REVISION||revision===QA_FAST_SAMPLE_ENGINE_REVISION||revision===QA_DANICA_RITE_ENGINE_REVISION||revision===QA_EPOCHAL_ENGINE_REVISION||revision===QA_SSW_CREATOR_ENGINE_REVISION||revision===QA_SSW_ADDITIVE_ENGINE_REVISION||revision===QA_CMC_ENGINE_REVISION||revision===QA_MITYA_CAP_ENGINE_REVISION||revision===QA_SANDRONE_ENGINE_REVISION||revision===QA_VESNA_MIZUKI_ENGINE_REVISION||revision===QA_APP_SAMPLE_ENGINE_REVISION||revision===QA_LATE_DANICA_ENGINE_REVISION||revision===QA_LOHEN_ENGINE_REVISION||revision===QA_DANICA_Q_ENGINE_REVISION||revision===QA_LOHEN_ICD_ENGINE_REVISION||revision===QA_TRAVELER_CRYSTAL_ENGINE_REVISION||revision===QA_TSARITSA_GAUGE_ENGINE_REVISION||revision===QA_VESNA_Q_ENGINE_REVISION||revision===QA_VESNA_SWORD_ENGINE_REVISION||revision===QA_VALERIY_SHELL_ENGINE_REVISION||revision===QA_ANASTASYA_LOVE_GAUGE_ENGINE_REVISION||revision===QA_ANASTASYA_LOVE_METER_ENGINE_REVISION||revision===QA_MITYA_A4_ENGINE_REVISION||revision===QA_MITYA_CA_VODY_Q_ENGINE_REVISION||revision===QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION||revision===QA_ANASTASYA_N5_ENGINE_REVISION||revision===QA_VODY_C4_HEAL_ENGINE_REVISION||revision===QA_ODETTE_DOUBLE_ENGINE_REVISION||revision===QA_ODETTE_CODA_ENGINE_REVISION||revision===QA_VALERIY_E_ENGINE_REVISION||revision===QA_VALERIY_MORTAR_ENGINE_REVISION||revision===QA_ODETTE_C1_ENGINE_REVISION||revision===QA_LAST_BASELINE_ENGINE_REVISION||revision===QA_COLUMBINA_GRAVITY_ENGINE_REVISION||revision===QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION||revision===QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION||revision===QA_LAUMA_HELD_SAC_ENGINE_REVISION||revision===NATIVE_ROUND_PROOF_ENGINE_REVISION
}
export async function hasNativeRoundProof(executable){
  return strictNativeRevision(await engineRevision(executable))
}

// Native cap exits non-zero before writing incomplete DPS or proof. Parse
// only its exact diagnostic; never infer an energy cause from a timeout.
export function exactOptimizerCapExit(error,expected){
 // Native frame-cap rejection, not a shell/timeout/signal/transport error
 // that merely happens to contain one of our human-readable diagnostics.
 if(error?.code!==1||error.killed||error.signal||!Number.isSafeInteger(expected)||expected<=0)return false
 const witness=String(error.stderr??'').match(/optimizer frame cap reached at frame ([0-9]+): incomplete rotation(?:[,;\s]|$)/)
 return Number(witness?.[1])===expected
}
export function optimizerFrameCapFailure(cfg,errorText){
 const match=String(errorText??'').match(/optimizer frame cap reached at frame (\d+): incomplete rotation(?:, pending ([A-Za-z0-9_]+) ([A-Za-z0-9_]+)(; insufficient_energy have=[0-9]+(?:\.[0-9]+)? max=[0-9]+(?:\.[0-9]+)?)?)?/)
 if(!match)return null
 // Exact audited Klee source: guarded Q was explicitly skipped. This is a
 // mandatory-cast marker, not a generic inference about energy/cooldown.
 const marker=String(errorText??'').match(/optimizer frame cap reached at frame [0-9]+: incomplete rotation; cadence_marker=([A-Za-z0-9_]+)(?:\s|$)/)
 if(cfg.profileId==='source-kqm-klee-fischl-furina-bennett'&&marker?.[1]==='Furina'&&cfg.requiredBursts?.Furina>0)
   return requiredBurstMissed(cfg,'Furina','control-cadence-marker')
 const i=cfg.engineNames?.indexOf(match[2])??-1
 const who=i>=0?cfg.members?.[i]:null
 if(who&&match[3]==='burst'&&cfg.requiredBursts?.[who]>0)return requiredBurstMissed(cfg,who,match[4]?'hidden-energy-wait':'control-cadence-marker')
 return {supported:false,profileId:cfg.profileId,reasonCode:'optimizer-frame-cap',
   reason:'Симуляция остановлена: не завершено полное окно ротации.'}
}

// Keep native execution private. Even a completed conditional source can
// never become an ordinary supported candidate or enter the normal DPS rank.
export async function simulateTeam(options={}){
 if(options.conditionalDiagnostic!==true)return simulateNativeTeam(options)
 let profile
 try{
   const assignment=options.loadout?.assignments??options.loadout
   const members=options.members??Object.keys(assignment??{})
   profile=diagnosticSource(options.inventory,assignment,members,options.fixedProfile)
 }catch{return conditionalRejected()}
 if(!profile)return conditionalRejected()
 const diagnostic=await simulateNativeTeam({...options,fixedProfile:options.fixedProfile})
 return {supported:false,conditional:true,intendedSourceValid:false,profileId:profile.id,
   requiredConstellations:profile.requiredConstellations,unmetConstellations:profile.unmetConstellations,
   reasonCode:'conditional-source-unmet',
   reason:diagnostic.supported?'Источник требует отсутствующего созвездия союзника; результат только диагностический.':diagnostic.reason??'Не удалось выполнить условную ротацию на текущих созвездиях.',
   ...(diagnostic.resourceBlocked?{resourceBlocked:true}:{}),diagnostic}
}
async function simulateNativeTeam({executable,timeoutMs=30000,audit=false,seed,signal,legacySafetyHorizon=false,requireNativeRoundProof=false,resultCache,optimizerAppSample=false,optimizerOrderedWorkers=1,...args}={}){
  const cfg=buildSimConfig(args)
  if(!cfg.supported)return cfg
  if(!executable||typeof executable!=='string')return {supported:false,reason:'Не подключён совместимый локальный gcsim; числового DPS нет.'}
  let dir,monitor,pressure,cacheKey,cacheFlags,expectedCap
  // Called only after the pinned deterministic executable provides a numeric
  // ensemble/marker witness or exits at its own exact configured frame cap.
  async function rememberNativeFailure(failure){
    if(cacheKey&&resultCache?.setVerifiedFailure&&!signal?.aborted&&!pressure?.signal.aborted){
      const key=await nativeMeasurementKey(executable,cfg,cacheFlags)
      if(key===cacheKey&&!signal?.aborted&&!pressure?.signal.aborted)resultCache.setVerifiedFailure(key,failure)
    }
    return failure
  }
  try{
    signal?.throwIfAborted()
    if(cfg.sandQueenAlyoshaGate&&![QA_ANASTASYA_LOVE_METER_ENGINE_REVISION,QA_MITYA_A4_ENGINE_REVISION,QA_MITYA_CA_VODY_Q_ENGINE_REVISION,QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION,QA_ANASTASYA_N5_ENGINE_REVISION,QA_VODY_C4_HEAL_ENGINE_REVISION,QA_ODETTE_DOUBLE_ENGINE_REVISION,QA_ODETTE_CODA_ENGINE_REVISION,QA_VALERIY_E_ENGINE_REVISION,QA_VALERIY_MORTAR_ENGINE_REVISION,QA_ODETTE_C1_ENGINE_REVISION,QA_LAST_BASELINE_ENGINE_REVISION,QA_COLUMBINA_GRAVITY_ENGINE_REVISION,QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION,QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION,QA_LAUMA_HELD_SAC_ENGINE_REVISION,NATIVE_ROUND_PROOF_ENGINE_REVISION].includes(await engineRevision(executable)))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-queen-alyosha-engine-required',reason:'Для этой ротации нужен движок с исправленной шкалой печати Любви Царицы.'}
    if(cfg.sandQueenOdetteGate&&![QA_ODETTE_CODA_ENGINE_REVISION,QA_VALERIY_E_ENGINE_REVISION,QA_VALERIY_MORTAR_ENGINE_REVISION,QA_ODETTE_C1_ENGINE_REVISION,QA_LAST_BASELINE_ENGINE_REVISION,QA_COLUMBINA_GRAVITY_ENGINE_REVISION,QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION,QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION,QA_LAUMA_HELD_SAC_ENGINE_REVISION,NATIVE_ROUND_PROOF_ENGINE_REVISION].includes(await engineRevision(executable)))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-queen-odette-engine-required',reason:'Для этой ротации нужен движок с исправленным особым E Одетты.'}
    if(cfg.cmcYaeDionaGate&&![QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION,QA_ANASTASYA_N5_ENGINE_REVISION,QA_VODY_C4_HEAL_ENGINE_REVISION,QA_ODETTE_DOUBLE_ENGINE_REVISION,QA_ODETTE_CODA_ENGINE_REVISION,QA_VALERIY_E_ENGINE_REVISION,QA_VALERIY_MORTAR_ENGINE_REVISION,QA_ODETTE_C1_ENGINE_REVISION,QA_LAST_BASELINE_ENGINE_REVISION,QA_COLUMBINA_GRAVITY_ENGINE_REVISION,QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION,QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION,QA_LAUMA_HELD_SAC_ENGINE_REVISION,NATIVE_ROUND_PROOF_ENGINE_REVISION].includes(await engineRevision(executable)))
      return {supported:false,profileId:cfg.profileId,reasonCode:'cmc-yae-alyosha-diona-engine-required',reason:'Для этой ротации нужны исправленные механики Путешественника и созвездия Дионы.'}
    if(cfg.requireVesnaN3c&&![QA_SSW_ADDITIVE_ENGINE_REVISION,QA_CMC_ENGINE_REVISION,QA_MITYA_CAP_ENGINE_REVISION,QA_SANDRONE_ENGINE_REVISION,QA_VESNA_MIZUKI_ENGINE_REVISION,QA_APP_SAMPLE_ENGINE_REVISION,QA_LATE_DANICA_ENGINE_REVISION,QA_LOHEN_ENGINE_REVISION,QA_DANICA_Q_ENGINE_REVISION,QA_LOHEN_ICD_ENGINE_REVISION,QA_TRAVELER_CRYSTAL_ENGINE_REVISION,QA_TSARITSA_GAUGE_ENGINE_REVISION,QA_VESNA_Q_ENGINE_REVISION,QA_VESNA_SWORD_ENGINE_REVISION,QA_VALERIY_SHELL_ENGINE_REVISION,QA_ANASTASYA_LOVE_GAUGE_ENGINE_REVISION,QA_ANASTASYA_LOVE_METER_ENGINE_REVISION,QA_MITYA_A4_ENGINE_REVISION,QA_MITYA_CA_VODY_Q_ENGINE_REVISION,QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION,QA_ANASTASYA_N5_ENGINE_REVISION,QA_VODY_C4_HEAL_ENGINE_REVISION,QA_ODETTE_DOUBLE_ENGINE_REVISION,QA_ODETTE_CODA_ENGINE_REVISION,QA_VALERIY_E_ENGINE_REVISION,QA_VALERIY_MORTAR_ENGINE_REVISION,QA_ODETTE_C1_ENGINE_REVISION,QA_LAST_BASELINE_ENGINE_REVISION,QA_COLUMBINA_GRAVITY_ENGINE_REVISION,QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION,QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION,QA_LAUMA_HELD_SAC_ENGINE_REVISION,NATIVE_ROUND_PROOF_ENGINE_REVISION].includes(await engineRevision(executable)))
      return {supported:false,profileId:cfg.profileId,reasonCode:'vesna-n3c-engine-required',reason:'Для этой ротации нужен движок с актуальными Преображением Весны и бонусом Водяницы.'}
    if(cfg.requireSandQueen&&!supportsMizukiPremium(await engineRevision(executable),ENGINE_BASE_REVISION))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-queen-swirl-engine-required',reason:'Нужен движок с актуальным Звёздным рассеиванием и печатями Царицы.'}
    if(cfg.requireSandVody&&![QA_SSW_ADDITIVE_ENGINE_REVISION,QA_CMC_ENGINE_REVISION,QA_MITYA_CAP_ENGINE_REVISION,QA_SANDRONE_ENGINE_REVISION,QA_VESNA_MIZUKI_ENGINE_REVISION,QA_APP_SAMPLE_ENGINE_REVISION,QA_LATE_DANICA_ENGINE_REVISION,QA_LOHEN_ENGINE_REVISION,QA_DANICA_Q_ENGINE_REVISION,QA_LOHEN_ICD_ENGINE_REVISION,QA_TRAVELER_CRYSTAL_ENGINE_REVISION,QA_TSARITSA_GAUGE_ENGINE_REVISION,QA_VESNA_Q_ENGINE_REVISION,QA_VESNA_SWORD_ENGINE_REVISION,QA_VALERIY_SHELL_ENGINE_REVISION,QA_ANASTASYA_LOVE_GAUGE_ENGINE_REVISION,QA_ANASTASYA_LOVE_METER_ENGINE_REVISION,QA_MITYA_A4_ENGINE_REVISION,QA_MITYA_CA_VODY_Q_ENGINE_REVISION,QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION,QA_ANASTASYA_N5_ENGINE_REVISION,QA_VODY_C4_HEAL_ENGINE_REVISION,QA_ODETTE_DOUBLE_ENGINE_REVISION,QA_ODETTE_CODA_ENGINE_REVISION,QA_VALERIY_E_ENGINE_REVISION,QA_VALERIY_MORTAR_ENGINE_REVISION,QA_ODETTE_C1_ENGINE_REVISION,QA_LAST_BASELINE_ENGINE_REVISION,QA_COLUMBINA_GRAVITY_ENGINE_REVISION,QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION,QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION,QA_LAUMA_HELD_SAC_ENGINE_REVISION,NATIVE_ROUND_PROOF_ENGINE_REVISION].includes(await engineRevision(executable)))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-vody-engine-required',reason:'Для этой команды нужен движок с актуальным бонусом Водяницы к Звёздному рассеиванию.'}
    if(cfg.requireMizukiPremium&&!supportsMizukiPremium(await engineRevision(executable),ENGINE_BASE_REVISION))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mizuki-premium-engine-required',reason:'Для этой ротации Мидзуки нужен движок с актуальным Звёздным рассеиванием.'}
    if(cfg.requireCynoStellarEngine&&![NATIVE_ROUND_PROOF_ENGINE_REVISION,QA_ODETTE_C1_ENGINE_REVISION,QA_VALERIY_MORTAR_ENGINE_REVISION,QA_VALERIY_E_ENGINE_REVISION,QA_ODETTE_CODA_ENGINE_REVISION,QA_ODETTE_DOUBLE_ENGINE_REVISION,QA_VODY_C4_HEAL_ENGINE_REVISION,QA_ANASTASYA_N5_ENGINE_REVISION,QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION,QA_MITYA_CA_VODY_Q_ENGINE_REVISION,QA_MITYA_A4_ENGINE_REVISION,QA_ANASTASYA_LOVE_METER_ENGINE_REVISION,QA_ANASTASYA_LOVE_GAUGE_ENGINE_REVISION,QA_VALERIY_SHELL_ENGINE_REVISION,QA_VESNA_SWORD_ENGINE_REVISION,QA_VESNA_Q_ENGINE_REVISION,QA_TSARITSA_GAUGE_ENGINE_REVISION,QA_TRAVELER_CRYSTAL_ENGINE_REVISION,QA_LOHEN_ICD_ENGINE_REVISION,QA_DANICA_Q_ENGINE_REVISION,QA_LOHEN_ENGINE_REVISION,QA_LATE_DANICA_ENGINE_REVISION,QA_APP_SAMPLE_ENGINE_REVISION,QA_VESNA_MIZUKI_ENGINE_REVISION,QA_SANDRONE_ENGINE_REVISION,QA_MITYA_CAP_ENGINE_REVISION,QA_CMC_ENGINE_REVISION,QA_SSW_ADDITIVE_ENGINE_REVISION,QA_SSW_CREATOR_ENGINE_REVISION,ENGINE_BASE_REVISION+'-paired-seed1-roundproof1-buffaudit13-qa20261228'].includes(await engineRevision(executable)))
      return {supported:false,profileId:cfg.profileId,reasonCode:'cyno-stellar-engine-required',reason:'Для этой ротации нужна версия движка с актуальными механиками Сайно и Ци Ци.'}
    if(cfg.requiresAdvancedMityaEngine&&!supportsAdvancedMitya(await engineRevision(executable),ENGINE_BASE_REVISION))
      return {supported:false,profileId:cfg.profileId,reasonCode:'advanced-mitya-engine-required',reason:'Для этой ротации нужны проверенные версии поля Мити и бонуса Валерия. Обнови движок вместе с оптимайзером.'}
    if(cfg.requiresSandroneLoveEngine&&!supportsSandroneLoveEngine(await engineRevision(executable),ENGINE_BASE_REVISION))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sandrone-love-engine-required',reason:'Для этой ротации нужна версия с исправленными формами Даники.'}
    if(cfg.requiresVesnaModesEngine&&!supportsVesnaModesEngine(await engineRevision(executable),ENGINE_BASE_REVISION))
      return {supported:false,profileId:cfg.profileId,reasonCode:'vesna-modes-engine-required',reason:'Для этой ротации нужна версия движка с правильными частицами, C6 и бонусом Звёздного рассеивания Весны.'}
    if(cfg.requiresMityaFieldEngine&&!supportsMityaFieldEngine(await engineRevision(executable),ENGINE_BASE_REVISION))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mitya-field-engine-required',reason:'Для этой ротации нужна версия движка с верным запуском Поля Мити и первым маяком через 1,5 с.'}
    if(cfg.requiresAnastasyaSealEngine&&!supportsAnastasyaSealEngine(await engineRevision(executable),ENGINE_BASE_REVISION))
      return {supported:false,profileId:cfg.profileId,reasonCode:'anastasya-seal-engine-required',reason:'Этот движок не поддерживает механику печатей Царицы, необходимую для этой ротации. Обнови движок вместе с оптимайзером.'}
    if(!hasMemoryReserve())return memoryBlocked()
    const timeout = int(timeoutMs,100,180000,'timeoutMs')
    cacheFlags={seed,audit,requireNativeRoundProof,legacySafetyHorizon,timeout}
    if(resultCache&&Number.isSafeInteger(seed)&&seed>0&&seed<=2147483647&&strictNativeRevision(await engineRevision(executable))){
      cacheKey=await nativeMeasurementKey(executable,cfg,cacheFlags)
      signal?.throwIfAborted()
      const cached=resultCache.get(cacheKey)
      if(cached)return cached
    }
    dir=await mkdtemp(join(tmpdir(),'go-team-simulation-'))
    const input=join(dir,'input.txt'),output=join(dir,'output.json')
    // executable is server-owner configuration, never a remote client-supplied command.
    const rng=seed===undefined?[]:['-seed',String(int(seed,1,2147483647,'seed'))]
    const tracePath=audit?join(dir,'sample.json'):null
    const proofPath=requireNativeRoundProof?join(dir,'proof.json'):null
    const executableRevision=(tracePath||proofPath)&&seed!==undefined?await engineRevision(executable):''
    if(proofPath&&(!tracePath||!strictNativeRevision(executableRevision)))
      return {supported:false,profileId:cfg.profileId,reasonCode:'native-round-proof-unavailable',reason:'Нет совместимого движка для проверки всех прогонов.'}
    const frameLimit=await supportsOptimizerFrameCap(executable)?['-optimizer-frame-cap',String(cfg.roundLimit*60)]:[]
    // paired-seed1 fixes ensemble RNG, but -out combined with -sample takes a
    // fresh random control seed. -nr actually honors the explicit raw control seed.
    // The retry-only diagnostic respects the existing rejection horizon on legacy
    // target-mode engines. This is OFF in normal optimizer searches.
    if(frameLimit.length)expectedCap=cfg.roundLimit*60
    let program=cfg.config
    if(legacySafetyHorizon&&!frameLimit.length){
      if(!program.includes('\nlet phase=0;')||/\bset_on_tick\s*\(/.test(program))fail('Невозможно безопасно поставить предел для этой ротации.')
      program=program.replace('\nlet phase=0;', '\nset_on_tick(fn() { if f()>='+cfg.roundLimit*60+' { kill_target(1); } });\nlet phase=0;')
    }
    await writeFile(input,program)
    const pairedVersion=ENGINE_BASE_REVISION+'-paired-seed1'
    const fixedTrace=!!tracePath&&seed!==undefined&&([pairedVersion,LEGACY_ROUND_PROOF_ENGINE_REVISION].includes(executableRevision)||strictNativeRevision(executableRevision))
    const controlSeed=fixedTrace?firstPairedTrialSeed(seed):undefined
    const flags=['-c',input,'-out',output,'-nb',...rng,...frameLimit,...(proofPath?['-optimizer-round-proof',proofPath,'-optimizer-rounds',String(cfg.rounds)]:[]),...(tracePath&&!fixedTrace?['-sample',tracePath]:[])]
    // The caller may allocate spare slots only for an exclusive, serial
    // standalone replay. Normal outer team-search fan remains unchanged.
    const laneBudget=Number.isInteger(optimizerOrderedWorkers)?Math.max(1,Math.min(4,optimizerOrderedWorkers)):1
    const orderedWorkers=proofPath&&fixedTrace&&frameLimit.length&&laneBudget>1&&await supportsOrderedNativeWorkers(executable)
      ?searchWorkerLimit(laneBudget):1
    if(orderedWorkers>1)flags.push('-optimizer-ordered-workers',String(orderedWorkers))
    if(!hasMemoryReserve())return memoryBlocked()
    if(process.platform==='win32'){
      pressure=new AbortController()
      monitor=setInterval(()=>{if(!hasMemoryReserve(process.platform,undefined,RUNNING_MEMORY_RESERVE_GIB))pressure.abort()},160)
      monitor.unref?.()
    }
    const runSignal=signal&&pressure?AbortSignal.any([signal,pressure.signal]):signal??pressure?.signal
    const env={...process.env,GOMEMLIMIT:'384MiB',GOMAXPROCS:'1'}
    const deadline=Date.now()+timeout
    // Native ensembles are allocation-heavy but their live heap is small. A
    // less frequent collection cycle improves throughput without changing
    // trials, seed, proof or results. Preserve the original GC policy for
    // debug traces, which can retain substantially more live memory.
    const run=(flags,ms)=>exec(resolve(executable),flags,{cwd:dir,timeout:ms,signal:runSignal,env:flags.includes('-sample')||flags.includes('-nr')?env:{...env,GOGC:'400',GOMAXPROCS:flags.includes('-optimizer-ordered-workers')?String(orderedWorkers):'1'},killSignal:'SIGKILL',maxBuffer:2*1024*1024,windowsHide:true,shell:false})
    await run(flags,timeout)
    if(fixedTrace){
      if(!hasMemoryReserve())return memoryBlocked()
      const left=deadline-Date.now()
      if(left<1)fail('Истекло время расчёта.')
      // Preserve the full trace, and keep the legacy path when the CLI lacks the exact feature.
      const fastSample=([QA_FAST_SAMPLE_ENGINE_REVISION,QA_DANICA_RITE_ENGINE_REVISION,QA_EPOCHAL_ENGINE_REVISION,QA_SSW_CREATOR_ENGINE_REVISION,QA_SSW_ADDITIVE_ENGINE_REVISION,QA_CMC_ENGINE_REVISION,QA_MITYA_CAP_ENGINE_REVISION,QA_SANDRONE_ENGINE_REVISION,QA_VESNA_MIZUKI_ENGINE_REVISION,QA_APP_SAMPLE_ENGINE_REVISION,QA_LATE_DANICA_ENGINE_REVISION,QA_LOHEN_ENGINE_REVISION,QA_DANICA_Q_ENGINE_REVISION,QA_LOHEN_ICD_ENGINE_REVISION,QA_TRAVELER_CRYSTAL_ENGINE_REVISION,QA_TSARITSA_GAUGE_ENGINE_REVISION,QA_VESNA_Q_ENGINE_REVISION,QA_VESNA_SWORD_ENGINE_REVISION,QA_VALERIY_SHELL_ENGINE_REVISION,QA_ANASTASYA_LOVE_GAUGE_ENGINE_REVISION,QA_ANASTASYA_LOVE_METER_ENGINE_REVISION,QA_MITYA_A4_ENGINE_REVISION,QA_MITYA_CA_VODY_Q_ENGINE_REVISION,QA_DIONA_ORDERED_REPLAY_ENGINE_REVISION,QA_ANASTASYA_N5_ENGINE_REVISION,QA_VODY_C4_HEAL_ENGINE_REVISION,QA_ODETTE_DOUBLE_ENGINE_REVISION,QA_ODETTE_CODA_ENGINE_REVISION,QA_VALERIY_E_ENGINE_REVISION,QA_VALERIY_MORTAR_ENGINE_REVISION,QA_ODETTE_C1_ENGINE_REVISION,QA_LAST_BASELINE_ENGINE_REVISION,QA_COLUMBINA_GRAVITY_ENGINE_REVISION,QA_DANICA_ATK_SNAPSHOT_ENGINE_REVISION,QA_ANASTASYA_ORDINARY_SKILL_ICD_ENGINE_REVISION,QA_LAUMA_HELD_SAC_ENGINE_REVISION,NATIVE_ROUND_PROOF_ENGINE_REVISION].includes(executableRevision)&&await supportsFastSampleJSON(executable))?['-optimizer-fast-sample-json']:[]
      const appSample=optimizerAppSample&&fastSample.length&&(await nativeCliFeatures(executable)).appSampleV1?['-optimizer-app-sample-v1']:[]
      await run(['-c',input,'-nb','-nr','-sample',tracePath,'-seed',controlSeed,...frameLimit,...fastSample,...appSample],left)
    }
    const data=JSON.parse(await readFile(output,'utf8')),s=data.statistics
    if(s?.duration?.max>=cfg.roundLimit-0.2&&tracePath){
      const sample=JSON.parse(await readFile(tracePath,'utf8'))
      const miss=sample.logs?.find(line=>line.event==='user'&&String(line.msg).startsWith('go-team-q-short:'))
      if(miss){
        const actor=miss.msg.slice('go-team-q-short:'.length)
        if(Object.hasOwn(cfg.requiredBursts??{},actor)){
          const fail=requiredBurstMissed(cfg,actor,'control-cadence-marker')
          return fixedTrace&&sample.seed===controlSeed&&data.sim_version===executableRevision?await rememberNativeFailure(fail):fail
        }
      }
    }
    if(s?.iterations!==cfg.iterations||!Number.isFinite(s.dps?.mean)||!Number.isFinite(s.duration?.mean)||!Number.isFinite(s.total_damage?.mean)||s.dps.mean<=0||s.duration.mean<=0||s.duration.max>=cfg.roundLimit-0.2)fail('Симулятор не подтвердил полное окно ротации.')
    if(cfg.vesnaN3cConst!==undefined&&!provesVesnaN3c(s,cfg.members,cfg.rounds,cfg.vesnaN3cConst))
      return {supported:false,profileId:cfg.profileId,reasonCode:'vesna-n3c-hits-missed',reason:'Не подтверждены все финальные удары Весны и Триумф Царицы в каждом доступном окне.'}
    if(cfg.honorQiqiSource&&!provesHonorQiqi(s,cfg.members,cfg.rounds,cfg.honorQiqiSource))
      return {supported:false,profileId:cfg.profileId,reasonCode:'anastasya-honor-qiqi-incomplete',reason:'Не подтверждены особые E Царицы, обычные атаки или обязательные Q в каждом круге.'}
    if(cfg.honorFlexSource&&!provesHonorFlex(s,cfg.members,cfg.rounds,cfg.honorFlexSource))
      return {supported:false,profileId:cfg.profileId,reasonCode:'anastasya-honor-flex-incomplete',reason:'Не подтверждены особые E Царицы, обычные атаки или действия союзников в каждом круге.'}
    if(cfg.honorDionaSource&&!provesHonorDiona(s,cfg.members,cfg.rounds,cfg.honorDionaSource))
      return {supported:false,profileId:cfg.profileId,reasonCode:'anastasya-honor-diona-incomplete',reason:'Не подтверждены особые E Царицы, обычные атаки или обязательные Q в каждом круге.'}
    if(cfg.honorSwirlGate!==undefined&&!provesHonorSwirl(s,cfg.members,cfg.rounds,cfg.honorSwirlGate))
      return {supported:false,profileId:cfg.profileId,reasonCode:'anastasya-honor-swirl-incomplete',reason:'Не подтверждены все особые E Царицы и Звёздное рассеивание в нужных окнах.'}
    if(cfg.mzTripleGate&&!provesMzTriple(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mizuki-triple-cryo-cadence-missed',reason:'Не подтверждены три консервативных звёздных удара Мидзуки на E, возвраты Царицы или Q Путешественника.'}
    if(cfg.mzQueenOdSuGate&&!provesMzQueenOdSu(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mizuki-queen-odette-sucrose-cadence-missed',reason:'Не подтверждены три звёздных удара Мидзуки, возвраты Царицы либо Рассеивание Сахарозы.'}
    if(cfg.ventiHonorGate&&!provesVentiHonor(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'anastasya-venti-honor-incomplete',reason:'Не подтверждены все попадания особых E Царицы и поглощения Крио ультой Венти.'}
    if(cfg.cmcYaeDionaGate&&!provesCmcYaeAlyoshaDiona(s,cfg.members,cfg.rounds,cfg.cmcYaeDionaGate))
      return {supported:false,profileId:cfg.profileId,reasonCode:'cmc-yae-alyosha-diona-cadence-missed',reason:'Не подтверждены все заряженные Путешественника, Q по указанным кругам или завершающее комбо Яэ.'}
    if(cfg.cmcEscoAlyoshaSource&&!provesCmcEscoAlyosha(s,cfg.members,cfg.rounds,cfg.cmcEscoAlyoshaSource,cfg.cmcEscoAlyoshaDiagnostic))
      return {supported:false,profileId:cfg.profileId,reasonCode:'cmc-esco-alyosha-cadence-missed',reason:'Не подтверждены заряженные атаки и обязательные Q Путешественника / Алёши.'}
    if(cfg.sandQueenAlyoshaGate&&!provesSandQueenAlyosha(s,cfg.members,cfg.rounds,cfg.sandQueenAlyoshaGate))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-queen-alyosha-cadence-missed',reason:'Не подтверждены все серии звёздных лучей Сандроне, Триумф Царицы и обязательные Q.'}
    if(cfg.sandQueenOdetteGate&&!provesSandQueenOdette(s,cfg.members,cfg.rounds,cfg.sandQueenOdetteGate))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-queen-odette-cadence-missed',reason:'Не подтверждены все серии звёздных лучей Сандроне, Триумф Царицы или усиленные E Одетты.'}
    if(cfg.requireSandEscoNicoleHits&&!provesSandEscoNicole(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-esco-nicole-cadence-missed',reason:'Не подтверждены все серии лучей Сандроне или её Q.'}
    if(cfg.requireSandQiqiSwirlHits&&!provesSandQiqiSwirl(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-qiqi-swirl-cadence-missed',reason:'Не подтверждены обе серии лучей Сандроне и Q со Звёздным рассеиванием.'}
    if(cfg.requireSandNicoleHits&&!provesSandNicole(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-nicole-cadence-missed',reason:'Не подтверждены все девять лучей Сандроне за круг или соответствие оплаченным Q.'}
    if(cfg.sandF2pGate&&!provesSandF2p(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-f2p-cadence-missed',reason:'Не подтверждены все серии лучей Сандроне и два стака E Бэй Доу с её Q.'}
    if(cfg.sandEscoGate&&!provesSandEsco(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-esco-prydwen-beams-missed',reason:'Не подтверждены все три серии звёздных лучей и Q Сандроне при задержке переключения 0,5 с.'}
    if(cfg.arleAlyoshaGate&&!provesArleAlyosha(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'arle-alyosha-overload-cadence-missed',reason:'Не подтверждены все атаки Арлекино, перегруженные выстрелы Шеврёз или чередование Q Алёши.'}
    if(cfg.sandCmcKqmGate&&!provesSandCmcKqm(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-cmc-kqm-ssw-missed',reason:'Не подтверждены все серии звёздных лучей Сандроне или усиленные заряженные и Q Путешественника после первого круга.'}
    if(cfg.sandYQiDiGate&&!provesSandYQiDi(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-yae-qiqi-diona-cadence-missed',reason:'Не подтверждены все серии лучей Сандроне, E Яэ и Ци Ци либо удержание E и Q Дионы.'}
    if(cfg.sandYQiBeGate&&!provesSandYQiBe(s,cfg.members,cfg.rounds,cfg.sandYQiBeGate))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-yae-qq-beidou-cadence-missed',reason:'Не подтверждены все серии звёздных лучей, нажатие/удержание E Бэй Доу и её обязательная Q.'}
    if(cfg.cmcQueenYaeGate&&!provesCmcQueenYae(s,cfg.members,cfg.rounds,cfg.cmcQueenYaeGate))
      return {supported:false,profileId:cfg.profileId,reasonCode:'cmc-queen-yae-source-cadence-missed',reason:'Не подтверждены усиленные заряженные, полный залп Q Путешественника или Любовь и Триумф Царицы.'}
    if(cfg.neuvVodyFreezeGate&&!provesNeuvVodyFreeze(s,cfg.members,cfg.rounds,cfg.neuvVodyFreezeGate))
      return {supported:false,profileId:cfg.profileId,reasonCode:'neuv-vody-freeze-cadence-missed',reason:'Не подтверждены четыре полные заряженные Нёвиллета, обязательные Q, выходы Водяницы или энергетическая стабильность.'}
    if(cfg.sandDionaGate&&!provesSandDiona(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-diona-kqm-cadence-missed',reason:'Не подтверждены все три серии звёздных лучей Сандроне, удержание E и Q Дионы.'}
    if(cfg.mizukiCmcGate&&!provesMizukiCmc(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mizuki-cmc-tail-cadence-missed',reason:'Не подтверждены усиленные заряженные и звёздные Q Путешественника, а также оба выхода Сахарозы.'}
    if(cfg.requireSandQueenHits&&!provesSandQueen(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-queen-cadence-missed',reason:'Не подтверждены все лучи Сандроне или все Триумфы Царицы в полном отряде.'}
    if(cfg.requireConductHits&&!provesConduct(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'conduct-guide-hits-missing',reason:'Не подтверждены все три серии лучей и Q Сандроне в каждом прогоне.'}
    if(cfg.requireSandVodyBeams&&!provesSandVody(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-vody-beams-missed',reason:'Не все три серии лучей и Q Сандроне получили Звёздное рассеивание в каждом круге.'}
    if(cfg.requireMzQueenQiCmc&&!provesMzQueenQiCmc(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mz-queen-qi-cmc-cadence-missed',reason:'Не подтверждены Q, заряженная Путешественника и авто-Триумф Царицы в каждом круге.'}
    if(cfg.requireMizukiTriumph&&!provesMizukiLoveCycle(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mizuki-triumph-cadence-missed',reason:'Не подтверждены все возвраты Царицы с Триумфом и её Q в каждом круге.'}
    if(cfg.requireCynoJudication&&!provesCynoJudication(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'cyno-judication-missed',reason:'Сайно не подтвердил три Ока за каждый круг во всех прогонах.'}
    if(cfg.requireSandLong&&!provesSandLong(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'sand-long-cadence-missed',reason:'Не подтверждены обе серии по шесть лучей и финальный луч Q Сандроне в каждом круге.'}
    if(cfg.requireDanicaGuard&&!sandOffGuardProof(s,cfg.members,cfg.rounds))
      return {supported:false,profileId:cfg.profileId,reasonCode:'danica-entry-cadence-missed',reason:'Защита Даники не сработала во всех кругах каждого прогона.'}
    if(cfg.advancedMityaHits&&!allAdvancedChargesEnhanced(s,cfg.members,cfg.advancedMityaHits))
      return {supported:false,profileId:cfg.profileId,reasonCode:'mitya-enhanced-cadence-missed',reason:'Не во всех прогонах подтверждены три усиленные заряженные Мити за каждый круг.'}
    const details=data.character_details
    if(!Array.isArray(details)||details.length!==4)fail('Симулятор не вернул сводку всех четырёх персонажей.')
    const names={},memberDps={},burstCasts={},burstCastsObserved={},energy={}
    for(let i=0;i<details.length;i++){
      const n=cfg.members[i]; if(details[i].name!==cfg.engineNames[i])fail('Симулятор вернул другой состав или порядок.')
      names[i]=n
      const actions=s.character_actions?.[i]?.sources
      // The native actions aggregator emits only action types observed across
      // all trials. An actor with measured actions and no burst has known zero;
      // a missing/empty telemetry record is unknown, not evidence of inactivity.
      burstCastsObserved[n]=!!actions&&Object.values(actions).some(x=>Number.isFinite(x?.mean))&&
        (!Object.hasOwn(actions,'burst')||Number.isFinite(actions.burst?.mean))
      burstCasts[n]=actions?.burst?.mean??0
      const energySources=s.total_source_energy?.[i]?.sources
      energy[n]={received:energySources?Object.values(energySources).reduce((v,a)=>v+(a.mean||0),0):null,burstCasts:burstCasts[n],insufficientEnergy:s.failed_actions?.[i]?.insufficient_energy?.mean??null,maxInsufficientEnergy:s.failed_actions?.[i]?.insufficient_energy?.max??null}
      const favoniusOfferedEnergy=summarizeFavoniusOfferedEnergy(energySources,cfg.favoniusOwners)
      if(favoniusOfferedEnergy!==undefined)energy[n].favoniusOfferedEnergy=favoniusOfferedEnergy
      memberDps[n]=s.character_dps?.[i]?.mean??null
    }
    const missed=requiredBurstEnsembleIssue(cfg,s,{strict:requireNativeRoundProof})
    if(missed){
      const fail=requiredBurstMissed(cfg,missed.actor,missed.evidence)
      const index=cfg.members.indexOf(missed.actor)
      const numericWitness=missed.evidence==='ensemble-minimum-count'?Number.isFinite(s.character_actions?.[index]?.sources?.burst?.min)
        :missed.evidence==='hidden-energy-wait'&&Number.isFinite(s.failed_actions?.[index]?.insufficient_energy?.max)
      return cacheKey&&numericWitness&&data.sim_version===(executableRevision||await engineRevision(executable))
        ?await rememberNativeFailure(fail):fail
    }
    let roundProof
    if(proofPath){
      const sidecar=await readFile(proofPath,'utf8').then(JSON.parse).catch(()=>null)
      roundProof=data.sim_version===executableRevision?verifyNativeRoundProof(sidecar,{program,seed,rounds:cfg.rounds,iterations:cfg.iterations}):null
      if(!roundProof?.complete)return {supported:false,profileId:cfg.profileId,reasonCode:roundProof?'native-round-proof-incomplete':'native-round-proof-invalid',
        reason:'Движок не подтвердил боевые действия в каждом круге всех прогонов.',...(roundProof?{roundProof}:{})}
    }
    let sampleRoundSeconds,sampleBurstVariants,sampleRoundActions,detail
    if(audit){
      const trace=JSON.parse(await readFile(tracePath,'utf8'))
      if(fixedTrace&&(data.sim_version!==executableRevision||typeof trace.seed!=='string'||trace.seed!==controlSeed))fail('Движок не подтвердил заданный seed контрольного прогона.')
      if(cfg.cmcQueenYaeGate&&!provesCmcQueenYaeSample(trace.logs,cfg.members,cfg.rounds))
        return {supported:false,profileId:cfg.profileId,reasonCode:'cmc-queen-yae-enhanced-before-q-missed',reason:'В контрольном прогоне усиленная заряженная Путешественника не подтверждена до его Q в каждом круге.'}
      if(cfg.neuvVodyFreezeGate&&!provesNeuvVodyFreezeSample(trace.logs,cfg.members,cfg.rounds,cfg.neuvVodyFreezeGate))
        return {supported:false,profileId:cfg.profileId,reasonCode:'neuv-vody-freeze-source-duration-missed',reason:'Контрольный прогон не подтвердил четыре полные заряженные по восемь попаданий или допустимую длительность источника.'}
      if(cfg.requireSandEscoNicoleHits&&!provesSandEscoNicoleOpening(trace.logs,cfg.members,cfg.rounds))
        return {supported:false,profileId:cfg.profileId,reasonCode:'sand-esco-nicole-opening-missed',reason:'Обычный Крио-луч Сандроне вне первого попадания; ротация не подтверждена.'}
      const milestones=(trace.logs??[]).filter(line=>line.event==='user'&&/^go-team-round-end:[0-9]+$/.test(line.msg??''))
      if(milestones.length!==cfg.rounds||milestones.some((line,i)=>
        line.msg!=='go-team-round-end:'+i||!Number.isFinite(line.frame)||line.frame<1||(i>0&&line.frame<=milestones[i-1].frame)))
        fail('Контрольный прогон не выполнил все круги.')
      sampleRoundSeconds=milestones.map((line,i)=>(line.frame-(milestones[i-1]?.frame??0))/60)
      const flins=summarizeFlinsBurstVariants(trace.logs,cfg.members.indexOf('Flins'))
      if(flins)sampleBurstVariants={Flins:flins}
      sampleRoundActions=summarizeSampleRoundActions(trace.logs,cfg.members,cfg.rounds,{includeCombat:true})
      if(cfg.cmcYaeDionaGate&&!provesCmcYaeAlyoshaDionaRounds(sampleRoundActions,cfg.rounds,cfg.cmcYaeDionaGate))
        return {supported:false,profileId:cfg.profileId,reasonCode:'cmc-yae-alyosha-diona-round-cadence-missed',reason:'Контрольный прогон не подтвердил чередование Q Алёши и Дионы.'}
      if(cfg.cmcEscoAlyoshaSource&&!provesCmcEscoAlyoshaRounds(sampleRoundActions,cfg.rounds,cfg.cmcEscoAlyoshaDiagnostic))
        return {supported:false,profileId:cfg.profileId,reasonCode:'cmc-esco-alyosha-round-cadence-missed',reason:'Контрольный прогон не подтвердил обязательные Q по кругам.'}
      // Presentation-only data from the *same* complete native run. This
      // never changes the selected build, seed, proof or simulation budget.
      if(roundProof?.complete&&cfg.iterations>=96){
        try { detail=normalizeSimulationDetail(data,trace,{members:cfg.members,controlSeed,relation:fixedTrace?'ensemble-first-trial':'control-sample'}) }
        catch { /* Do not invalidate a verified score for display-only detail. */ }
      }
    }
    const result={supported:true,method:'gcsim',...(cfg.travelerTraining?{travelerTraining:cfg.travelerTraining}:{}),seed:seed??null,...(fixedTrace?{controlSampleSeed:controlSeed,controlSampleScope:'ensemble-first-trial'}:{}),sampleRoundSeconds,sampleBurstVariants,sampleRoundActions,...(detail?{detail}:{}),...(roundProof?{roundProof}:{}),targetLevel:cfg.targetLevel,targetResistance:cfg.targetResistance,tailWaitPolicy:cfg.tailWaitPolicy,profileId:cfg.profileId,rounds:cfg.rounds,iterations:cfg.iterations,dps:s.dps.mean,cumulativePeak:meanCumulativePeak(s.damage_buckets,s.duration.min),deviation:s.dps.sd,standardError:s.dps.sd/Math.sqrt(s.iterations),duration:s.duration.mean,damage:s.total_damage.mean,memberDps,burstCasts,burstCastsObserved,energy,modelWarnings:Object.keys(s.warnings??{}).filter(k=>s.warnings[k]),version:data.sim_version||null}
    if(cacheKey&&!signal?.aborted&&!pressure?.signal.aborted){
      const afterKey=await nativeMeasurementKey(executable,cfg,cacheFlags)
      if(afterKey===cacheKey&&!signal?.aborted&&!pressure?.signal.aborted)resultCache.set(cacheKey,result)
    }
    return result
  }catch(e){
    if(pressure?.signal.aborted)return memoryBlocked()
    const capped=optimizerFrameCapFailure(cfg,e.stderr||e.stdout||e.message)
    if(capped){
      if(exactOptimizerCapExit(e,expectedCap))return await rememberNativeFailure(capped)
      return capped
    }
    const why=e.killed?'Истекло время расчёта.':e.code==='ENOENT'?'Не найден совместимый локальный движок.':(e.stderr||e.stdout||e.message||'Ошибка движка').replaceAll(dir??'\0','<tmp>').slice(-480)
    return {supported:false,profileId:cfg.profileId,reason:'Симуляция недоступна: '+why}
  }finally{if(monitor)clearInterval(monitor);if(dir)await rm(dir,{recursive:true,force:true}).catch(()=>{})}
}
