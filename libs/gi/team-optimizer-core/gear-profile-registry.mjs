// Role-aware prefilter for owned gear, not an Akasha tier list or a damage model.
// Metadata and unbuffed base stats: Genshin Optimizer, MIT, pinned in gear-catalog-data.mjs.
// Kit-role facts for HP/DEF/EM/hybrid and energy modes verified against KQM guides:
// https://keqingmains.com/misc/artifacts/ and character guide links below.
import {characterMeta,weaponMeta,weaponCurves,knownSetKeys} from './gear-catalog-data.mjs'
import {ENGINE_CHARACTER_WEAPONS} from './engine-catalog.mjs'

const own=(o,k)=>!!o&&Object.hasOwn(o,k)
const cr=['critRate_','critDMG_'], er='enerRech_', atk='atk_', hp='hp_', def='def_', em='eleMas'
const flat={atk_:'atk',hp_:'hp',def_:'def'}
const crit={critRate_:2.2,critDMG_:1.1}
const vv='ViridescentVenerer', deep='DeepwoodMemories', gt='GoldenTroupe', gl='GildedDreams'
const emblem='EmblemOfSeveredFate', mh='MarechausseeHunter', codex='ObsidianCodex', nob='NoblesseOblige'
const silk='SilkenMoonsSerenade', night='NightOfTheSkysUnveiling', p='FlowerOfParadiseLost'
const echoes='EchoesOfAnOffering', glad='GladiatorsFinale', tf='ThunderingFury', scroll='ScrollOfTheHeroOfCinderCity'
const sets=(...k)=>k.filter(Boolean)
const caps=[20,40,50,60,70,80,90]
const he='heal_'
const GUIDE='https://keqingmains.com/q/'
const broad=['atk_','hp_','def_','eleMas','enerRech_','critRate_','critDMG_']
const allElements=['pyro','hydro','dendro','electro','cryo','anemo','geo','physical']
const dmg=k=>k+'_dmg_'
const setKey=(list)=>[...new Set(list.filter(k=>knownSetKeys.has(k)))]
const weaponKey=k=>typeof k==='string'?k.toLowerCase():''
const traveler=(k)=>typeof k==='string'&&/^Traveler(Anemo|Geo|Electro|Dendro|Hydro|Pyro|Cryo)[FM]?$/.test(k)
// These two playable actors are absent from this pinned GO catalog. Their
// reaction elements are explicit in the pinned simulation character models;
// weapon classes continue to come from the normal engine/catalog interface.
const nativeElements=Object.freeze({Anastasya:'cryo',Danica:'electro'})
const metadata=(k)=>{
 if(own(characterMeta,k))return {element:characterMeta[k][0],weaponType:characterMeta[k][1]}
 if(own(nativeElements,k))return {element:nativeElements[k],weaponType:ENGINE_CHARACTER_WEAPONS[k]??null}
 if(traveler(k))return {element:k.slice(8).replace(/[FM]$/,'').toLowerCase(),weaponType:'sword'}
 return {element:null,weaponType:null}
}
export const gearMetadata=metadata

// Known builds get focused priors. New/unclassified characters stay in the broad pool
// and are not described as strictly ATK-scalers. Statements about value below are priors.
const unit={}
function reg(ids,family,preferred=[],guide=null,weapons=[]){
 for(const key of ids.split(' '))unit[key]={family,preferred,guide,weapons}
}
reg('Neuvillette','hp',sets(mh,'HeartOfDepth'),'neuvillette-quickguide',sets('TomeOfTheEternalFlow','SacrificialJade','PrototypeAmber','RingOfYaxche'))
reg('Mualani','hp-vape',sets(codex,'HeartOfDepth'),'mualani-quickguide',sets('SurfsUp','RingOfYaxche','SacrificialJade','PrototypeAmber','TheWidsith'))
reg('HuTao','hp-vape',sets('CrimsonWitchOfFlames','ShimenawasReminiscence',mh),'hu-tao-quickguide',sets('StaffOfHoma','StaffOfTheScarletSands','DragonsBane','Deathmatch','BalladOfTheFjords'))
reg('Nilou','bloom-hp',sets('TenacityOfTheMillelith','VourukashasGlow',p),'nilou-quickguide',sets('KeyOfKhajNisut','TheDockhandsAssistant','XiphosMoonlight','IronSting'))
reg('Yelan','hp',sets(emblem,mh,'HeartOfDepth'),'yelan-quickguide',sets('AquaSimulacra','FavoniusWarbow','RecurveBow','ElegyForTheEnd'))
reg('Furina','hp',sets(gt,mh,'TenacityOfTheMillelith'),'furina-quickguide',sets('SplendorOfTranquilWaters','FesteringDesire','FleuveCendreFerryman','FavoniusSword'))
reg('SangonomiyaKokomi','driver-heal',sets('OceanHuedClam','TenacityOfTheMillelith',p),'kokomi-quickguide',sets('EverlastingMoonglow','PrototypeAmber','RingOfYaxche','SacrificialFragments'))
reg('Barbara','driver-heal',sets('OceanHuedClam','SongOfDaysPast',p),'barbara-quickguide',sets('PrototypeAmber','SacrificialFragments','ThrillingTalesOfDragonSlayers'))
reg('Sigewinne','hp',sets('OceanHuedClam','SongOfDaysPast',emblem),null,sets('SilvershowerHeartstrings','RecurveBow','FavoniusWarbow'))
reg('KamisatoAyato','atk-hybrid',sets(echoes,'HeartOfDepth',glad),'ayato-quickguide',sets('HaranGeppakuFutsu','MistsplitterReforged','PrimordialJadeCutter'))
reg('Chiori','def-atk',sets(gt,'HuskOfOpulentDreams'),'chiori-quickguide',sets('UrakuMisugiri','CinnabarSpindle','FluteOfEzpitzal'))
reg('Albedo','def',sets('HuskOfOpulentDreams',gt),'albedo-quickguide',sets('UrakuMisugiri','CinnabarSpindle','FluteOfEzpitzal','HarbingerOfDawn'))
reg('Zibai Linnea','def-lunar',sets(night,silk,'HuskOfOpulentDreams'),null,sets('LightbearingMoonshard','FluteOfEzpitzal','TheDaybreakChronicles'))
reg('AratakiItto','def',sets('HuskOfOpulentDreams','RetracingBolide'),'itto-quickguide',sets('RedhornStonethresher','SerpentSpine','Whiteblind','FavoniusGreatsword'))
reg('Noelle','def-atk',sets('HuskOfOpulentDreams',mh,'RetracingBolide'),'noelle-quickguide',sets('RedhornStonethresher','SerpentSpine','Whiteblind','FavoniusGreatsword'))
// Current KQM weapon guide includes several newer strong stat options; these
// are shortlist hints, not fixed DPS order or assumed passive uptime.
// https://keqingmains.com/navia/#Weapons
reg('Navia','atk',sets('NighttimeWhispersInTheEchoingWoods',codex,gt),'navia-quickguide',sets('Verdict','GestOfTheMightyWolf','AThousandBlazingSuns','BeaconOfTheReedSea','ATeaspoonOfTranscendence','RedhornStonethresher','SerpentSpine','TheUnforged','FangOfTheMountainKing','WolfsGravestone','TalkingStick','TidalShadow','UltimateOverlordsMegaMagicSword'))
reg('Ningguang','atk',sets('NighttimeWhispersInTheEchoingWoods','ArchaicPetra','EchoesOfAnOffering'),'ningguang-quickguide')
reg('Xilonen','def',sets(codex,scroll,'HuskOfOpulentDreams'),'xilonen-quickguide',sets('PeakPatrolSong','FluteOfEzpitzal','FavoniusSword'))
reg('YunJin Gorou Kachina','def',sets('HuskOfOpulentDreams',nob,scroll))
reg('Alhaitham','em-crit',sets(gl,deep),'alhaitham-quickguide',sets('LightOfFoliarIncision','PrimordialJadeCutter','ToukabouShigure','IronSting','WolfFang'))
reg('Tighnari','em-crit',sets('WanderersTroupe',gl,deep),'tighnari-quickguide',sets('HuntersPath','TheFirstGreatMagic','Slingshot','TheStringless'))
reg('Nahida','em-crit',sets(deep,gl),'nahida-quickguide',sets('AThousandFloatingDreams','SacrificialFragments','MagicGuide','WanderingEvenstar'))
reg('Sethos','em-crit',sets('WanderersTroupe',gl,tf),'sethos-quickguide',sets('HuntersPath','Slingshot','Cloudforged'))
reg('Cyno','atk-em',sets(tf,gl,glad),'cyno-quickguide',sets('StaffOfTheScarletSands','BalladOfTheFjords','WhiteTassel','KitainCrossSpear'))
reg('Clorinde','atk-em',sets('FragmentOfHarmonicWhimsy',tf,glad),'clorinde-quickguide',sets('Absolution','FinaleOfTheDeep','TheBlackSword','CalamityOfEshu'))
reg('Keqing','atk-em',sets(tf,gl,'Thundersoother'),'keqing-quickguide',sets('MistsplitterReforged','PrimordialJadeCutter','LionsRoar','IronSting'))
reg('YaeMiko','atk-em',sets(gt,gl,tf),'yae-quickguide',sets('KagurasVerity','TheWidsith','AThousandFloatingDreams'))
reg('Fischl','atk-em',sets(gt,tf,gl),'fischl-quickguide',sets('PolarStar','AquaSimulacra','TheStringless'))
reg('KukiShinobu','reaction-em',sets(p,gl,deep),'shinobu-quickguide',sets('FreedomSworn','XiphosMoonlight','IronSting','ToukabouShigure'))
reg('Sucrose','reaction-em',sets(vv,gl,deep),'sucrose-quickguide',sets('SacrificialFragments','AThousandFloatingDreams','MagicGuide','WanderingEvenstar'))
reg('KaedeharaKazuha','reaction-em',sets(vv,gl),'kazuha-quickguide',sets('FreedomSworn','XiphosMoonlight','IronSting','FavoniusSword'))
reg('RaidenShogun','burst',sets(emblem,glad),'raiden-quickguide',sets('EngulfingLightning','StaffOfHoma','TheCatch','WavebreakersFin','FavoniusLance'))
reg('Flins','lunar-atk',sets(night,'ThunderingFury',emblem),'flins-quickguide',sets('BloodsoakedRuins','Deathmatch','TheCatch','FavoniusLance'))
reg('Ineffa','lunar-atk',sets(gt,'ThunderingFury',silk),'ineffa-quickguide',sets('FracturedHalo','CalamityQueller','Deathmatch','FavoniusLance'))
reg('Columbina','lunar-hp',sets(night,'AubadeOfMorningstarAndMoon',silk),null,sets('NocturnesCurtainCall','SacrificialJade','PrototypeAmber','FavoniusCodex'))
reg('Lauma','em-crit',sets(deep,gl,silk),null,sets('NightweaversLookingGlass','EtherlightSpindlelute','SacrificialFragments','WanderingEvenstar'))
reg('Eula Razor Freminet Xinyan','physical',sets('PaleFlame','BloodstainedChivalry',glad),'eula-quickguide',sets('SongOfBrokenPines','SerpentSpine','SnowTombedStarsilver','TidalShadow'))
reg('Chasca','mixed-atk',sets(codex,'WanderersTroupe',mh),'chasca-quickguide',sets('AstralVulturesCrimsonPlumage','TheFirstGreatMagic','AquaSimulacra','FlowerWreathedFeathers','ChainBreaker','Hamayumi','SongOfStillness','ScionOfTheBlazingSun'))
reg('Lyney','atk',sets(mh,'WanderersTroupe','Lavawalker'),'lyney-quickguide',sets('TheFirstGreatMagic','AquaSimulacra','ScionOfTheBlazingSun'))
reg('Yoimiya','atk-hybrid',sets('ShimenawasReminiscence',echoes,'CrimsonWitchOfFlames'),'yoimiya-quickguide',sets('ThunderingPulse','Rust','Slingshot'))
reg('Ganyu','atk-hybrid',sets('WanderersTroupe','BlizzardStrayer','ShimenawasReminiscence'),'ganyu-quickguide',sets('HuntersPath','TheFirstGreatMagic','AmosBow','Hamayumi'))
reg('Tartaglia','atk-hybrid',sets('NymphsDream','HeartOfDepth',glad),'tartaglia-quickguide',sets('PolarStar','AquaSimulacra','TheViridescentHunt'))
reg('Arlecchino','atk-hybrid',sets('FragmentOfHarmonicWhimsy',glad,'CrimsonWitchOfFlames'),'arlecchino-quickguide',sets('CrimsonMoonsSemblance','StaffOfHoma','PrimordialJadeWingedSpear','Deathmatch','WhiteTassel'))
reg('Xiao','atk',sets('VermillionHereafter',mh,'DesertPavilionChronicle'),'xiao-quickguide',sets('PrimordialJadeWingedSpear','StaffOfHoma','Deathmatch'))
reg('Wanderer ShikanoinHeizou','atk',sets('DesertPavilionChronicle','ShimenawasReminiscence',vv),'wanderer-quickguide')
reg('Varesa','atk-hybrid',sets('LongNightsOath',codex,'ThunderingFury'),'varesa-quickguide',sets('VividNotions','KagurasVerity','TheWidsith'))
reg('Kinich','atk',sets(codex,'UnfinishedReverie',deep),'kinich-quickguide',sets('FangOfTheMountainKing','EarthShaker','SerpentSpine'))
reg('KamisatoAyaka Wriothesley','atk',sets('BlizzardStrayer',mh,glad),null,sets('MistsplitterReforged','CalamityOfEshu','CashflowSupervision','TheWidsith'))
reg('Gaming Diluc Klee Yanfei','atk-hybrid',sets('CrimsonWitchOfFlames',mh,'LongNightsOath'))
reg('Emilie','atk',sets('UnfinishedReverie',deep,gt),'emilie-quickguide',sets('LumidouceElegy','Deathmatch','FavoniusLance'))
reg('Beidou Xiangling Xingqiu','burst',sets(emblem,nob,gt))
reg('Rosaria Kaeya Chongyun Shenhe Escoffier','burst',sets(emblem,'BlizzardStrayer',gt,nob))
reg('Lohen Varka Sandrone Odette Alyosha Valeriy Vesna','flex',sets(gt,'DisenchantmentInDeepShadow','HeartOfTheFurnace'))
// Mitya's sustained direct Stellar-Conduct damage scales on EM/CRIT, not HP/DEF.
// ATK and electro DMG remain low-weight alternatives for his ordinary burst/hits.
reg('Mitya','stellar-conduct-em',sets('WanderersTroupe',gl,'DisenchantmentInDeepShadow','HeartOfTheFurnace'),null,sets('StarsealedEdict','DawningFrost','ReliquaryOfTruth','AThousandFloatingDreams','SacrificialFragments','EtherlightSpindlelute','EchoesOfTheHeart','WanderingEvenstar','TheWidsith','FavoniusCodex'))
reg('Nefer','em-crit',sets(night,gl,deep),'nefer-quickguide')
reg('Skirk','atk',sets('FinaleOfTheDeepGalleries',mh),'skirk-quickguide')
reg('Mavuika','atk-hybrid',sets(codex,'CrimsonWitchOfFlames'),'mavuika-quickguide')
reg('Durin Bennett Dehya Thoma Chevreuse','atk-hybrid',sets(nob,'CrimsonWitchOfFlames',scroll))
reg('Mona','burst',sets(emblem,nob,'HeartOfDepth'),'mona-quickguide')
reg('Kaveh','reaction-em',sets(p,gl,deep),'kaveh-quickguide')
reg('Kirara Baizhu Yaoyao Diona Layla Candace Dahlia Vodyanitsa','driver-heal',sets(nob,'TenacityOfTheMillelith','OceanHuedClam'))
reg('Venti LanYan Jean Xianyun Sayu Ifa','atk-hybrid',sets(vv,gl,nob))
reg('YumemizukiMizuki','reaction-em',sets(vv,gl),'mizuki-quickguide',sets('SunnyMorningSleepIn','AThousandFloatingDreams','SacrificialFragments','WanderingEvenstar','FavoniusCodex','MagicGuide'))
reg('Amber Faruzan Collei Dori Jahoda Prune','flex',sets(nob,'SilkenMoonsSerenade',gt))
reg('KujouSara','burst',sets(nob,emblem))
reg('Zhongli','hp',sets('TenacityOfTheMillelith','ArchaicPetra',nob),'zhongli-quickguide')
for(const key of Object.keys(unit)){
 // Remove any mismatched suggested weapon or misspelled set; independent type filter is retained.
 const u=unit[key],type=metadata(key).weaponType
 u.preferred=setKey(u.preferred)
 u.weapons=u.weapons.filter(w=>own(weaponMeta,weaponKey(w))&&weaponMeta[weaponKey(w)][0]===type)
}

// These keys reflect plausible utility, not public ranking weights. Flat HP/ATK/DEF
// are separately included only at small search weights; never "all useful" by default.
const row=(w,s,g,c,opts={})=>({weights:w,mainStats:{sands:s,goblet:g,circlet:c},...opts})
function describe(kind,e){
 const D=e?dmg(e):null, E=D?[D]:[]
 const mixed=allElements.filter(x=>x!=='physical').map(dmg)
 const dm=D?{[D]:1.55}:{}
 switch(kind){
  case 'atk': return row({...crit,[atk]:1,[er]:.58,[em]:.035,atk:.045,...dm},[atk,er],[...E,atk],cr,{usefulKeys:[atk,...cr,er],setHints:[glad,mh]})
  case 'atk-hybrid': case 'atk-em': return row({...crit,[atk]:.92,[er]:.58,[em]:.16,atk:.038,...dm},[atk,em,er],[...E,atk,em],cr,{usefulKeys:[atk,em,...cr,er],setHints:[gl,glad]})
  case 'mixed-atk': return row({...crit,[atk]:1.45,[er]:.45,[em]:.095,atk:.045,...Object.fromEntries(mixed.map(k=>[k,.4]))},[atk,em,er],[atk,...mixed],cr,{usefulKeys:[atk,em,...cr,er],setHints:[glad]})
  case 'lunar-atk': return row({...crit,[atk]:1.34,[er]:.55,[em]:.10,atk:.048,...(D?{[D]:.25}:{})},[atk,er,em],[atk,...E,em],cr,{usefulKeys:[atk,em,...cr,er],setHints:[night,silk,gt]})
  case 'burst': return row({...crit,[atk]:.9,[er]:1.54,[em]:.04,atk:.042,...dm},[er,atk,em],[...E,atk],cr,{usefulKeys:[er,atk,...cr],setHints:[emblem,nob,gt]})
  case 'hp': return row({...crit,[hp]:1.25,hp:.012,[er]:.73,...dm},[hp,er],[...E,hp],[...cr,hp],{usefulKeys:[hp,...cr,er],setHints:[mh,gt]})
  case 'hp-vape': return row({...crit,[hp]:1.25,hp:.009,[er]:.53,[em]:.21,...dm},[hp,em,er],[...E,hp],[...cr,hp],{usefulKeys:[hp,em,...cr,er],setHints:[mh,gl]})
  case 'lunar-hp': return row({...crit,[hp]:1.39,hp:.009,[er]:.64,[em]:.09,...(D?{[D]:.24}:{})},[hp,er,em],[hp,...E],[...cr,hp],{usefulKeys:[hp,em,...cr,er],setHints:[night,silk]})
  case 'bloom-hp': return row({[hp]:2.45,hp:.019,[er]:.46,[em]:.14,critRate_:.35,critDMG_:.10,...(D?{[D]:.15}:{})},[hp,em,er],[hp,em,...E],[hp,...cr,em],{usefulKeys:[hp,'hp',em,er],setHints:['TenacityOfTheMillelith','VourukashasGlow',p]})
  case 'driver-heal': return row({[hp]:1.37,hp:.014,[er]:.9,[he]:1.3,[em]:.115,...dm},[hp,er,em],[hp,...E,em],[he,hp,em],{usefulKeys:[hp,er,em],setHints:['OceanHuedClam',nob,p]})
  case 'def': case 'def-atk': {const hybrid=kind==='def-atk';return row({...crit,[def]:1.42,def:.039,[atk]:hybrid?.45:.09,[er]:.67,...dm},[def,er,...(hybrid?[atk]:[])],[...E,def],[...cr,def],{usefulKeys:[def,...(hybrid?[atk]:[]),...cr,er],setHints:['HuskOfOpulentDreams',mh]})}
  case 'def-lunar': return row({...crit,[def]:1.65,def:.04,[er]:.65,[em]:.08,...(D?{[D]:.35}:{})},[def,er,em],[def,...E],[...cr,def],{usefulKeys:[def,...cr,er,em],setHints:[night,silk,'HuskOfOpulentDreams']})
  case 'em-crit': return row({...crit,[em]:.27,[atk]:.32,[er]:.72,...dm},[em,atk,er],[...E,em],[...cr,em],{usefulKeys:[em,...cr,er,atk],setHints:[gl,deep]})
  case 'reaction-em': return row({[em]:.42,[er]:.68,[hp]:.18,critRate_:.12},[em,er],[em],[em],{usefulKeys:[em,er],setHints:[p,gl,deep,vv]})
  case 'stellar-conduct-em': return row({...crit,[em]:.38,[atk]:.25,atk:.01,[er]:1.25,...(D?{[D]:.30}:{})},[em,er],[em],[...cr,em],{usefulKeys:[em,...cr,er,atk],setHints:['WanderersTroupe',gl,'DisenchantmentInDeepShadow','HeartOfTheFurnace']})
  case 'stellar-swirl': return row({...crit,[em]:.29,[er]:.30},[em,er],[em],[...cr,em],{usefulKeys:[em,...cr,er],setHints:['HeartOfTheFurnace',vv,gl]})
  // Wriothesley direct Stellar-Conduct uses ATK/EM/CRIT; regular Cryo
  // DMG% does not increase the direct Stellar component, and the source
  // route deliberately skips his Burst (KQM Wriothesley Quick Guide).
  // Anastasya's direct Stellar damage favors ATK over elemental bonus; the
 // off-field form has higher ER priority. Advisory weights only:
 // https://gamewith.net/genshin-impact/article/show/25145
 // https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide
 case 'anastasya-stellar-main': return row({...crit,[atk]:1.25,[er]:.58,[em]:.09,atk:.045,cryo_dmg_:.35},[atk,er],[atk,'cryo_dmg_'],cr,{usefulKeys:[atk,...cr,er,em],setHints:['EpochalAdvent','DisenchantmentInDeepShadow','ScarletProof']})
 case 'anastasya-stellar-support': return row({...crit,[atk]:1.15,[er]:1.05,[em]:.09,atk:.045,cryo_dmg_:.35},[atk,er],[atk,'cryo_dmg_'],cr,{usefulKeys:[atk,...cr,er,em],setHints:['HeartOfTheFurnace','EpochalAdvent']})
 // Danica's Royal Guard buff scales on her ATK, and her mandatory Q
 // governs uptime (source: Mobalytics, released 7.3). Cleaner mostly uses
 // ATK/crit reaction damage; EM has lower value. Prioritize the relevant
 // roles without hard-coding a universal ER threshold or forcing any item.
 // Blazing Lionfang only participates if present in an imported inventory;
 // the official 7.3 event awarding it begins 31 December 2026.
 case 'danica-cleaner': return row({...crit,[atk]:1.25,[er]:1.15,[em]:.11,atk:.045,electro_dmg_:.35},[atk,er],[atk,'electro_dmg_'],cr,{usefulKeys:[atk,...cr,er,em],setHints:['DisenchantmentInDeepShadow','HeartOfTheFurnace','TenacityOfTheMillelith']})
 case 'danica-guard': return row({[atk]:1.55,[er]:2.1,[em]:.04,atk:.055,critRate_:1.3,critDMG_:.25},[er,atk],[atk],[atk,'critRate_', 'critDMG_'],{usefulKeys:[atk,er,'critRate_','critDMG_'],setHints:['TenacityOfTheMillelith','HeartOfTheFurnace','Instructor','NoblesseOblige']})
 case 'stellar-conduct-atk': return row({...crit,[atk]:1.2,[em]:.35,[er]:0,atk:.04},[atk,em],[atk,em],cr,{usefulKeys:[atk,em,...cr],setHints:['DisenchantmentInDeepShadow',mh,gl]})
  // Varka combines Anemo and the infused PHEC element. ATK% is useful
  // across both; keep elemental options advisory for team-dependent buffs.
  case 'varka-mixed': {const elems=['pyro','hydro','electro','cryo','anemo'].map(dmg);return row({...crit,[atk]:1.3,[er]:.04,atk:.04,...Object.fromEntries(elems.map(k=>[k,.5]))},[atk],[atk,...elems],cr,{usefulKeys:[atk,...cr],setHints:['ADayCarvedFromRisingWinds','ShimenawasReminiscence','DesertPavilionChronicle',glad]})}
  case 'healer-hybrid': return row({[hp]:1.10,hp:.014,[er]:1,[he]:1.1,[em]:.115,critRate_:.45},[hp,er,em],[hp,em],[hp,he,'critRate_',em],{usefulKeys:[hp,er,em],setHints:[nob,'TenacityOfTheMillelith','OceanHuedClam']})
  case 'physical': return row({...crit,[atk]:1,[er]:.83,atk:.034,physical_dmg_:2.0,...(D?{[D]:.45}:{})},[atk,er],[dmg('physical'),...E,atk],cr,{usefulKeys:[atk,...cr,er],setHints:['PaleFlame','BloodstainedChivalry',glad]})
  default:{const x={[atk]:.76,[hp]:.66,[def]:.70,[em]:.135,[er]:.84,...crit,atk:.034,hp:.006,def:.025,...dm};return row(x,[atk,hp,def,em,er],[...E,atk,hp,def,em,...(D?[]:mixed)],[...cr,atk,hp,def,em,he],{usefulKeys:[],setHints:[gt,gl,nob,emblem],fallback:true})}
 }
}

const supportRoles={
 RaidenShogun:'burst',KukiShinobu:'healer-hybrid',Mika:'healer-hybrid',Diona:'healer-hybrid',Vodyanitsa:'healer-hybrid',
 Bennett:'healer-hybrid',Barbara:'healer-hybrid',Chevreuse:'healer-hybrid',Layla:'healer-hybrid',Candace:'healer-hybrid',Dahlia:'healer-hybrid',
 Kokomi:'driver-heal',SangonomiyaKokomi:'driver-heal',Dori:'healer-hybrid'
}
const reactionFlexible=new Set(['RaidenShogun','KukiShinobu'])
function chosenKind(key,team,explicit){
 if(explicit&&typeof explicit==='string'&&['reaction-em','burst','atk','atk-em','healer-hybrid','physical','hp','hp-vape','def','em-crit','def-lunar','driver-heal','stellar-swirl'].includes(explicit))return explicit
 const primary=team[0]===key
 const els=new Set(team.filter(k=>k!==key).map(k=>metadata(k).element))
 // Source DB's physical Shinobu NA route uses Mika's physical bonus and Yun Jin.
 if(key==='KukiShinobu'&&primary&&team.includes('Mika')&&team.includes('YunJin')&&!els.has('dendro'))return 'physical'
 if(key==='KukiShinobu')return els.has('dendro')&&els.has('hydro')?'reaction-em':'healer-hybrid'
 // Regular Swirl doesn't crit; the separately enabled Stellar Swirl can.
 if(key==='YumemizukiMizuki'&&team.some(k=>k==='Odette'||/^TravelerCryo[MF]?$/.test(k)))return 'stellar-swirl'
 // Only this explicit Stellar-Conduct context gets the no-ER/no-Cryo
 // prior; conventional Wriothesley melt/freeze builds stay unchanged.
 if(key==='Wriothesley'&&primary&&team.includes('Odette')&&els.has('electro'))return 'stellar-conduct-atk'
 if(key==='Anastasya')return primary?'anastasya-stellar-main':'anastasya-stellar-support'
 if(key==='Danica')return primary?'danica-cleaner':'danica-guard'
 if(key==='Varka'&&primary)return 'varka-mixed'
 // The sole authored Zhongli on-field roster uses Normal Attacks and
 // Superconduct. Support Zhongli must retain his shield-oriented prior.
 if(key==='Zhongli'&&primary&&team.includes('Chiori')&&team.includes('Rosaria')&&team.includes('Fischl'))return 'physical'
 if(!primary&&reactionFlexible.has(key)&&els.has('dendro')&&els.has('hydro'))return 'reaction-em'
 return !primary&&own(supportRoles,key)?supportRoles[key]:unit[key]?.family??'flex'
}

/**
 * primary vs auxiliary: use the second record for reaction/energy/healing contexts. It does
 * not suppress alternate valid gear stats; final scores require genuine simulator rolls.
 */
export function gearRoleProfile(key,{team=[key],mode,legacyDanicaGuard=false}={}){
 if(typeof key!=='string'||!/^[A-Za-z][A-Za-z0-9_]{0,100}$/.test(key)||['constructor','prototype','__proto__'].includes(key))return null
 const {element,weaponType}=metadata(key)
 const u=own(unit,key)?unit[key]:undefined
 const kind=legacyDanicaGuard&&key==='Danica'&&team[0]!==key?'flex':chosenKind(key,team,mode)
 const spec=key==='Zhongli'&&kind==='physical'?row({...crit,[atk]:1.3,[hp]:.35,[er]:0,physical_dmg_:1.9,atk:.04},[atk],[dmg('physical'),atk],cr,{usefulKeys:[atk,hp,...cr],setHints:['PaleFlame','BloodstainedChivalry',glad]}):describe(kind,element)
 const physicalKuki=key==='KukiShinobu'&&kind==='physical'
 const saraSupport=key==='KujouSara'&&team[0]!==key
 const chascaShells=key==='Chasca'&&team[0]===key
 const wrioStellar=key==='Wriothesley'&&kind==='stellar-conduct-atk'
 const varkaMixed=key==='Varka'&&kind==='varka-mixed'
 const physicalZhongli=key==='Zhongli'&&kind==='physical'
 const existing=key==='Anastasya'?(team[0]===key?['Silverdawn','PolarStar','JadeVista','SkywardHarp','TheFirstGreatMagic','ThunderingPulse']:['BreezeborneRefrain','Silverdawn','ElegyForTheEnd','FavoniusWarbow']).filter(w=>weaponCatalogType(w)==='bow'):
  key==='Danica'&&kind.startsWith('danica-')?(kind==='danica-cleaner'?['TorrentsOfSpring','ForgedByTheGoldenMelody','FavoniusGreatsword','UltimateOverlordsMegaMagicSword']:['TorrentsOfSpring','FavoniusGreatsword','UltimateOverlordsMegaMagicSword','BlazingLionfang']).filter(w=>weaponCatalogType(w)==='claymore'):
  wrioStellar?['CashflowSupervision','ClashOfKings','ReliquaryOfTruth','KagurasVerity','TheWidsith','VividNotions','EchoesOfTheHeart']:
  varkaMixed?['GestOfTheMightyWolf','AThousandBlazingSuns','BeaconOfTheReedSea','RedhornStonethresher','ATeaspoonOfTranscendence','Verdict','SerpentSpine']:
  physicalZhongli?['CrescentPike','VortexVanquisher','WhiteTassel','Deathmatch','PrimordialJadeWingedSpear']:
  saraSupport?['ElegyForTheEnd','SkywardHarp','SacrificialBow','FadingTwilight','FavoniusWarbow']:
  physicalKuki?['AquilaFavonia','PrimordialJadeCutter','PrototypeRancour','TheBlackSword']:
  kind==='reaction-em'&&key==='RaidenShogun'?['DragonsBane','KitainCrossSpear','Moonpiercer']:u?.weapons??[]
 const preferred=team[0]===key||!u||kind===u.family?u?.preferred??[]:[]
 const sb=wrioStellar?spec.setHints:
  varkaMixed?[...spec.setHints,...(team.includes('Furina')?[mh]:[]),...(team.includes('Odette')||team.some(k=>/^TravelerCryo/.test(k))?['ScarletProof']:[])]:
  physicalZhongli?['PaleFlame','BloodstainedChivalry','GladiatorsFinale','ShimenawasReminiscence','EchoesOfAnOffering']:
  physicalKuki?['PaleFlame','GladiatorsFinale','BloodstainedChivalry',...(team.includes('Furina')?[mh]:[])]:
  key==='RaidenShogun'&&kind==='reaction-em'?[p,gl,deep]:[...preferred,...spec.setHints]
 const name=team[0]===key?'main':kind==='reaction-em'?'reaction':'auxiliary'
 return {...spec,weaponType,element,sets:setKey(sb),weapons:existing,softMains:true,
  role:name,family:kind,source:key==='Danica'&&kind.startsWith('danica-')?'https://mobalytics.gg/genshin-impact/characters/danica-build-guide':key==='Mitya'?'https://mobalytics.gg/genshin-impact/characters/mitya-build-guide':key==='Anastasya'?'https://gamewith.net/genshin-impact/article/show/25145':wrioStellar?GUIDE+'wriothesley-quickguide/':varkaMixed?GUIDE+'varka-quickguide/':physicalZhongli?'https://keqingmains.com/zhongli/':u?.guide?GUIDE+u.guide:null,
  contextualWeapon:true, baseAtkSupport:saraSupport, chascaShells, usefulKeys:[...new Set(spec.usefulKeys)],
  ...(spec.fallback?{fallback:true}:{})}
}

/** Official canonical key lookup from the pinned GO data, no name inference. */
export function weaponCatalogType(key){return weaponMeta[weaponKey(key)]?.[0]}

/** Unbuffed displayed numbers at the actual owned weapon's level and ascension. */
export function ownedWeaponBaseStats(weapon){
 const m=weaponMeta[weaponKey(weapon?.key)],l=weapon?.level,a=weapon?.ascension
 if(!m||!Number.isInteger(l)||l<1||!Number.isInteger(a)||a<0||a>6||l>caps[a])return null
 const [,main,secondary,asc]=m
 const scaled=(v)=>v&&weaponCurves[v[2]]?.[l]*v[1]
 const attack=scaled(main)+(asc[a]??NaN), sub=secondary&&scaled(secondary)
 if(!Number.isFinite(attack)||secondary&&!Number.isFinite(sub))return null
 return {attack,secondary:secondary?{key:secondary[0],value:sub*(secondary[0].endsWith('_')?100:1)}:null}
}
export function weaponPreviewScore(weapon,role){
 const base=ownedWeaponBaseStats(weapon);if(!base)return 0
 const type=base.secondary?.key
 const weight=(key)=>own(role.weights,key)?role.weights[key]:0
 // 3★ high-utility support options are represented by role-preferred weapons,
 // but only gcsim calculates effects (passives, timing and refinement).
 const attackBonus=(role.baseAtkSupport ? .22 : Math.min(.09,(weight(atk)||0)*.060+(weight('atk')||0)*.65))*base.attack
 // Chasca's elemental-skill shots count as Charged DMG. Rust remains a
 // legal owned fallback; only the preference heuristic takes the penalty.
 const chargePenalty=role.chascaShells&&weaponKey(weapon.key)==='rust'?13:0
 return attackBonus-chargePenalty+(type?Math.min(1.8,weight(type))*base.secondary.value*.68:0)
}

