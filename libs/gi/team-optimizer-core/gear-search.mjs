import {samePhysicalOwner,hasPhysicalOwner} from './physical-item-owner.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {weightedArtifactRv} from './rv-prior.mjs'
import {gearMetadata,gearRoleProfile,weaponCatalogType,weaponPreviewScore} from './gear-profile-registry.mjs'
import {ENGINE_CHARACTER_WEAPONS} from './engine-catalog.mjs'
// Joint, bounded inventory-only search. Scores are shortlisting priorities, not DPS.
// Fallback data projected from this fork's libs/gi/stats/src/allStat_gen.json (MIT).
const weaponKinds = Object.create(null)
for(const k of "alleyhunter amosbow aquasimulacra astralvulturescrimsonplumage blackcliffwarbow breezebornerefrain chainbreaker cloudforged compoundbow covenantoffrostandsnow elegyfortheend endoftheline fadingtwilight favoniuswarbow flowerwreathedfeathers goldenfrostboundoath hamayumi huntersbow hunterspath ibispiercer jadevista kingssquire messenger mitternachtswaltz mouunsmoon polarstar predator prototypecrescent rainbowserpentsrainbow rangegauge ravenbow recurvebow royalbow rust sacrificialbow scionoftheblazingsun seasonedhuntersbow sequenceofsolitude sharpshootersoath silvershowerheartstrings skywardharp slingshot snarehook songofstillness thedaybreakchronicles thefirstgreatmagic thestringless theviridescenthunt thunderingpulse windblumeode".split(" ")) weaponKinds[k]="bow"
for(const k of "angelosheptades apprenticesnotes ashgravendrinkinghorn athousandfloatingdreams balladoftheboundlessblue blackcliffagate blackmarrowlantern cashflowsupervision clashofkings cranesechoingcall dawningfrost dodocotales echoesoftheheart emeraldorb etherlightspindlelute everlastingmoonglow eyeofperception favoniuscodex flowingpurity frostbearer fruitoffulfillment hakushinring hymnofthemaelstrom jadefallssplendor kagurasverity lostprayertothesacredwinds magicguide mappamare memoryofdust nightweaverslookingglass nocturnescurtaincall oathsworneye otherworldlystory pocketgrimoire prototypeamber quantumcatalyst reliquaryoftruth ringofyaxche royalgrimoire sacrificialfragments sacrificialjade skywardatlas solarpearl starcallerswatch starsealededict sunnymorningsleepin surfsup thewidsith thrillingtalesofdragonslayers tomeoftheeternalflow tulaytullahsremembrance twinnephrite vividnotions wanderingevenstar waveridingwhirl wineandsong wintersheavyheart".split(" ")) weaponKinds[k]="catalyst"
for(const k of "akuoumaru ateaspoonoftranscendence athousandblazingsuns beaconofthereedsea blackcliffslasher bladeofatonement bloodtaintedgreatsword debateclub earthshaker fangofthemountainking favoniusgreatsword ferrousshadow flameforgedinsight forestregalia forgedbythegoldenmelody fruitfulhook gestofthemightywolf katsuragikirinagamasa lithicblade luxurioussealord mailedflower makhairaaquamarine masterkey oldmercspal portablepowersaw prototypearchaic rainslasher redhornstonethresher royalgreatsword sacrificialgreatsword serpentspine skyridergreatsword skywardpride snowtombedstarsilver songofbrokenpines talkingstick thebell theunforged tidalshadow ultimateoverlordsmegamagicsword verdict wastergreatsword whiteblind whiteirongreatsword wolfsgravestone".split(" ")) weaponKinds[k]="claymore"
for(const k of "balladofthefjords beginnersprotector blackcliffpole blacktassel bloodsoakedruins calamityqueller crescentpike crimsonmoonssemblance deathmatch dialoguesofthedesertsages disasterandremorse dragonsbane dragonspinespear engulfinglightning favoniuslance footprintoftherainbow fracturedhalo frostbreath halberd ironpoint kitaincrossspear lithicspear lumidouceelegy missivewindspear moonpiercer mountainbracingbolt primordialjadewingedspear prospectorsdrill prospectorsshovel prototypestarglitter rightfulreward royalspear sacrificersstaff skywardspine songofthevigil staffofhoma staffofthescarletsands symphonistofscents tamayurateinoohanashi thecatch vortexvanquisher wavebreakersfin whitetassel".split(" ")) weaponKinds[k]="polearm"
for(const k of "absolution amenomakageuchi aquilafavonia athameartis azurelight beyondthechrysalis blackclifflongsword calamityofeshu cinnabarspindle coolsteel darkironsword dullblade emberwell exaiphanesblade favoniussword festeringdesire filletblade finaleofthedeep fleuvecendreferryman fluteofezpitzal freedomsworn harangeppakufutsu harbingerofdawn hereticsmoltenblade ironsting kagotsurubeisshin keyofkhajnisut lightbearingmoonshard lightoffoliarincision lionsroar mistsplitterreforged moonweaversdawn newbough peakpatrolsong primordialjadecutter prototyperancour royallongsword sacrificialsword sapwoodblade serenityscall silverlight silversword skyridersword skywardblade splendoroftranquilwaters sturdybone summitshaper swordofdescension swordofnarzissenkreuz thealleyflash theblacksword thedockhandsassistant theflute toukaboushigure travelershandysword urakumisugiri whitelakefrostfeather wolffang xiphosmoonlight".split(" ")) weaponKinds[k]="sword"
const charKinds = Object.create(null)
for(const k of "aloy amber chasca collei diona faruzan fischl ganyu gorou jahoda kujousara linnea lyney ororon sethos sigewinne tartaglia tighnari venti yelan yoimiya".split(" ")) charKinds[k]="bow"
for(const k of "baizhu barbara charlotte citlali columbina ifa klee lanyan lauma lisa mitya mona mualani nahida nefer neuvillette nicole ningguang prune sangonomiyakokomi shikanoinheizou somnia sucrose varesa vodyanitsa wanderer wriothesley xianyun yaemiko yanfei yumemizukimizuki".split(" ")) charKinds[k]="catalyst"
for(const k of "aino aratakiitto beidou chongyun dehya diluc dori eula freminet gaming kaveh kinich mavuika navia noelle razor sandrone sayu varka xinyan".split(" ")) charKinds[k]="claymore"
for(const k of "alyosha arlecchino candace chevreuse cyno emilie escoffier flins hutao iansan illuga ineffa kachina lohen mika raidenshogun rosaria shenhe thoma xiangling xiao yaoyao yunjin zhongli".split(" ")) charKinds[k]="polearm"
for(const k of "albedo alhaitham bennett chiori clorinde dahlia durin furina jean kaedeharakazuha kaeya kamisatoayaka kamisatoayato keqing kirara kukishinobu layla lynette nilou odette qiqi skirk traveler valeriy vesna xilonen xingqiu zibai".split(" ")) charKinds[k]="sword"
const mainCurves=[[129,178,227,275,324],[3.1,4.3,5.5,6.7,7.9],[8,12,15,18,21],[3.9,5.4,6.9,8.4,9.9],[2.1,2.9,3.7,4.5,5.3],[4.2,5.8,7.4,9.0,10.5],[12.6,17.3,22.1,26.9,31.6],[3.5,4.8,6.1,7.5,8.8],[2.4,3.3,4.3,5.2,6.1],[258,331,404,478,551,624,697,770,843],[4.2,5.4,6.6,7.8,9.0,10.1,11.3,12.5,13.7],[17,22,26,31,36,41,45,50,55],[5.2,6.7,8.2,9.7,11.2,12.7,14.2,15.6,17.1],[2.8,3.6,4.4,5.2,6.0,6.8,7.6,8.3,9.1],[5.6,7.2,8.8,10.4,11.9,13.5,15.1,16.7,18.3],[16.8,21.5,26.3,31.1,35.8,40.6,45.3,50.1,54.8],[4.7,6.0,7.3,8.6,9.9,11.3,12.6,13.9,15.2],[3.2,4.1,5.1,6.0,6.9,7.8,8.7,9.6,10.5],[430,552,674,796,918,1040,1162,1283,1405,1527,1649,1771,1893],[5.2,6.7,8.2,9.7,11.2,12.7,14.2,15.6,17.1,18.6,20.1,21.6,23.1],[28,36,44,52,60,68,76,84,91,99,107,115,123],[6.6,8.4,10.3,12.1,14.0,15.8,17.7,19.6,21.4,23.3,25.1,27.0,28.8],[3.5,4.5,5.5,6.5,7.5,8.4,9.4,10.4,11.4,12.4,13.4,14.4,15.4],[7.0,9.0,11.0,12.9,14.9,16.9,18.9,20.9,22.8,24.8,26.8,28.8,30.8],[21,26.9,32.9,38.8,44.8,50.7,56.7,62.6,68.5,74.5,80.4,86.4,92.3],[5.8,7.5,9.1,10.8,12.4,14.1,15.7,17.4,19.0,20.7,22.3,24.0,25.6],[4.0,5.2,6.3,7.5,8.6,9.8,10.9,12.0,13.2,14.3,15.5,16.6,17.8],[645,828,1011,1194,1377,1559,1742,1925,2108,2291,2474,2657,2839,3022,3205,3388,3571],[6.3,8.1,9.9,11.6,13.4,15.2,17.0,18.8,20.6,22.3,24.1,25.9,27.7,29.5,31.3,33.0,34.8],[42,54,66,78,90,102,113,125,137,149,161,173,185,197,209,221,232],[7.9,10.1,12.3,14.6,16.8,19.0,21.2,23.5,25.7,27.9,30.2,32.4,34.6,36.8,39.1,41.3,43.5],[4.2,5.4,6.6,7.8,9.0,10.1,11.3,12.5,13.7,14.9,16.1,17.3,18.5,19.7,20.8,22.0,23.2],[8.4,10.8,13.1,15.5,17.9,20.3,22.7,25.0,27.4,29.8,32.2,34.5,36.9,39.3,41.7,44.1,46.4],[25.2,32.3,39.4,46.6,53.7,60.8,68,75.1,82.2,89.4,96.5,103.6,110.8,117.9,125,132.2,139.3],[7.0,9.0,11.0,12.9,14.9,16.9,18.9,20.9,22.8,24.8,26.8,28.8,30.8,32.8,34.7,36.7,38.7],[4.8,6.2,7.6,9.0,10.3,11.7,13.1,14.4,15.8,17.2,18.6,19.9,21.3,22.7,24.0,25.4,26.8],[717,920,1123,1326,1530,1733,1936,2139,2342,2545,2749,2952,3155,3358,3561,3764,3967,4171,4374,4577,4780],[7.0,9.0,11.0,12.9,14.9,16.9,18.9,20.9,22.8,24.8,26.8,28.8,30.8,32.8,34.7,36.7,38.7,40.7,42.7,44.6,46.6],[47,60,73,86,100,113,126,139,152,166,179,192,205,219,232,245,258,272,285,298,311],[8.7,11.2,13.7,16.2,18.6,21.1,23.6,26.1,28.6,31.0,33.5,36.0,38.5,40.9,43.4,45.9,48.4,50.8,53.3,55.8,58.3],[4.7,6.0,7.3,8.6,9.9,11.3,12.6,13.9,15.2,16.6,17.9,19.2,20.5,21.8,23.2,24.5,25.8,27.1,28.4,29.8,31.1],[9.3,12.0,14.6,17.3,19.9,22.5,25.2,27.8,30.5,33.1,35.7,38.4,41.0,43.7,46.3,49.0,51.6,54.2,56.9,59.5,62.2],[28,35.9,43.8,51.8,59.7,67.6,75.5,83.5,91.4,99.3,107.2,115.2,123.1,131,138.9,146.9,154.8,162.7,170.6,178.6,186.5],[7.8,10.0,12.2,14.4,16.6,18.8,21.0,23.2,25.4,27.6,29.8,32.0,34.2,36.4,38.6,40.8,43.0,45.2,47.4,49.6,51.8],[5.4,6.9,8.4,10.0,11.5,13.0,14.5,16.1,17.6,19.1,20.6,22.1,23.7,25.2,26.7,28.2,29.8,31.3,32.8,34.3,35.9]]
const mainKeys={"1":{"hp":0,"hp_":1,"atk":2,"atk_":1,"def_":3,"critRate_":4,"critDMG_":5,"eleMas":6,"enerRech_":7,"heal_":8,"physical_dmg_":3,"electro_dmg_":1,"geo_dmg_":1,"pyro_dmg_":1,"hydro_dmg_":1,"cryo_dmg_":1,"anemo_dmg_":1,"dendro_dmg_":1},"2":{"hp":9,"hp_":10,"atk":11,"atk_":10,"def_":12,"critRate_":13,"critDMG_":14,"eleMas":15,"enerRech_":16,"heal_":17,"physical_dmg_":12,"electro_dmg_":10,"geo_dmg_":10,"pyro_dmg_":10,"hydro_dmg_":10,"cryo_dmg_":10,"anemo_dmg_":10,"dendro_dmg_":10},"3":{"hp":18,"hp_":19,"atk":20,"atk_":19,"def_":21,"critRate_":22,"critDMG_":23,"eleMas":24,"enerRech_":25,"heal_":26,"physical_dmg_":21,"electro_dmg_":19,"geo_dmg_":19,"pyro_dmg_":19,"hydro_dmg_":19,"cryo_dmg_":19,"anemo_dmg_":19,"dendro_dmg_":19},"4":{"hp":27,"hp_":28,"atk":29,"atk_":28,"def_":30,"critRate_":31,"critDMG_":32,"eleMas":33,"enerRech_":34,"heal_":35,"physical_dmg_":30,"electro_dmg_":28,"geo_dmg_":28,"pyro_dmg_":28,"hydro_dmg_":28,"cryo_dmg_":28,"anemo_dmg_":28,"dendro_dmg_":28},"5":{"hp":36,"hp_":37,"atk":38,"atk_":37,"def_":39,"critRate_":40,"critDMG_":41,"eleMas":42,"enerRech_":43,"heal_":44,"physical_dmg_":39,"electro_dmg_":37,"geo_dmg_":37,"pyro_dmg_":37,"hydro_dmg_":37,"cryo_dmg_":37,"anemo_dmg_":37,"dendro_dmg_":37}}
const SLOTS=['flower','plume','sands','goblet','circlet']
const legacyCarries=new Set(['Nefer','Skirk','Mavuika','Sandrone'])
const legalMains={flower:['hp'],plume:['atk'],sands:['atk_','hp_','def_','eleMas','enerRech_'],goblet:['atk_','hp_','def_','eleMas','pyro_dmg_','hydro_dmg_','dendro_dmg_','electro_dmg_','cryo_dmg_','anemo_dmg_','geo_dmg_','physical_dmg_'],circlet:['atk_','hp_','def_','eleMas','critRate_','critDMG_','heal_']}
const classOf=x=> (x??'').toString().toLowerCase().replace(/^weapon_/,'').replace(/^pole$|^spear$/,'polearm').replace('sword_one_hand','sword')
const cap=(x,d,a,b)=>Number.isFinite(x)?Math.min(b,Math.max(a,Math.trunc(x))):d
const uniques=xs=>[...new Set(xs)]
const byScore=(a,b)=>b.score-a.score
const make=(weaponType,sets,weapons,weights,sands,goblet,circlet)=>({weaponType,sets:sets.split(' '),weapons:weapons.split(' ').filter(Boolean),weights,mainStats:{sands:sands.split(' '),goblet:goblet.split(' '),circlet:circlet.split(' ')}})
const atk={atk_:.85,atk:.045,critRate_:2.25,critDMG_:1.13,enerRech_:.3}
const em={eleMas:.24,enerRech_:.6,critRate_:.13}
const hp={hp_:1.25,hp:.01,critRate_:1.8,critDMG_:.9,enerRech_:.94,eleMas:.055}
const night='NightOfTheSkysUnveiling',deep='DeepwoodMemories',silk='SilkenMoonsSerenade',ins='Instructor',scroll='ScrollOfTheHeroOfCinderCity',vv='ViridescentVenerer',nob='NoblesseOblige'
const ten='TenacityOfTheMillelith',gt='GoldenTroupe',furnace='HeartOfTheFurnace',shadow='DisenchantmentInDeepShadow'
const tales='ThrillingTalesOfDragonSlayers',vodyaEnergy=['PrototypeAmber','FavoniusCodex']
const P={
 Nefer:make('catalyst',night+' GildedDreams','ReliquaryOfTruth NightweaversLookingGlass AThousandFloatingDreams SacrificialJade TheWidsith', {eleMas:.21,critRate_:2.5,critDMG_:1.25,enerRech_:.18},'eleMas','eleMas','critRate_ critDMG_'),
 Lauma:make('catalyst',[deep,silk,ins,'GildedDreams'].join(' '),'NightweaversLookingGlass EtherlightSpindlelute FavoniusCodex SacrificialFragments PrototypeAmber',em,'eleMas enerRech_','eleMas','eleMas'),
 Sucrose:make('catalyst',[vv,ins,deep,silk].join(' '),'SacrificialFragments WanderingEvenstar FavoniusCodex MagicGuide',em,'eleMas enerRech_','eleMas','eleMas critRate_'),
 Columbina:make('catalyst',[silk,deep,ins,'AubadeOfMorningstarAndMoon'].join(' '),'NocturnesCurtainCall PrototypeAmber SacrificialJade FavoniusCodex',hp,'hp_ enerRech_','hp_','hp_ critRate_ critDMG_'),
 Mavuika:make('claymore','ObsidianCodex CrimsonWitchOfFlames','AThousandBlazingSuns BeaconOfTheReedSea SerpentSpine MailedFlower WolfsGravestone', {...atk,eleMas:.15,pyro_dmg_:1.6},'atk_ eleMas','pyro_dmg_ atk_','critRate_ critDMG_'),
 Skirk:make('sword','FinaleOfTheDeepGalleries MarechausseeHunter','Azurelight MistsplitterReforged HaranGeppakuFutsu FinaleOfTheDeep CalamityOfEshu', {...atk,cryo_dmg_:1.6},'atk_','cryo_dmg_ atk_','critRate_ critDMG_'),
 Furina:make('sword','GoldenTroupe TenacityOfTheMillelith','SplendorOfTranquilWaters PrimordialJadeCutter FesteringDesire FleuveCendreFerryman FavoniusSword', {...hp,hydro_dmg_:1.3},'hp_ enerRech_','hp_ hydro_dmg_','critRate_ critDMG_ hp_'),
 Escoffier:make('polearm','GoldenTroupe NoblesseOblige '+scroll,'SymphonistOfScents CalamityQueller FavoniusLance Deathmatch', {...atk,enerRech_:1.2,cryo_dmg_:1.4},'atk_ enerRech_','cryo_dmg_ atk_','critDMG_ critRate_'),
 Bennett:make('sword',nob+' '+ins,'AquilaFavonia SkywardBlade SapwoodBlade FavoniusSword PrototypeRancour', {enerRech_:1.8,hp_:.45,heal_:.45},'enerRech_ hp_','hp_ pyro_dmg_','heal_ hp_ critRate_'),
 Citlali:make('catalyst',scroll+' '+ins+' TenacityOfTheMillelith','StarcallersWatch ThrillingTalesOfDragonSlayers SacrificialFragments FavoniusCodex',em,'eleMas enerRech_','eleMas','eleMas critRate_'),
 Xilonen:make('sword',scroll+' ArchaicPetra NoblesseOblige','PeakPatrolSong FavoniusSword FluteOfEzpitzal', {def_:1.2,enerRech_:1.1,critRate_:.4},'def_ enerRech_','def_','def_ heal_ critRate_'),
 Fischl:make('bow','GoldenTroupe '+ins+' '+deep,'PolarStar AquaSimulacra TheStringless FavoniusWarbow SkywardHarp', {...atk,eleMas:.06,electro_dmg_:1.5},'atk_ eleMas','electro_dmg_ atk_','critRate_ critDMG_'),
 YaeMiko:make('catalyst','GoldenTroupe GildedDreams TenacityOfTheMillelith','KagurasVerity TheWidsith SkywardAtlas WanderingEvenstar', {...atk,electro_dmg_:1.5,eleMas:.09},'atk_ eleMas','electro_dmg_ atk_','critRate_ critDMG_'),
 Nahida:make('catalyst',[deep,silk,ins,'GildedDreams'].join(' '),'AThousandFloatingDreams SacrificialFragments WanderingEvenstar MagicGuide FavoniusCodex',{...em,critRate_:.8,critDMG_:.4,dendro_dmg_:1},'eleMas enerRech_','eleMas dendro_dmg_','eleMas critRate_ critDMG_'),
 Aino:make('claymore',[silk,deep,ins].join(' '),'FlameForgedInsight FavoniusGreatsword KatsuragikiriNagamasa',em,'enerRech_ eleMas','eleMas','eleMas critRate_'),
 KukiShinobu:make('sword',[ins,deep,'FlowerOfParadiseLost','GildedDreams'].join(' '),'FreedomSworn XiphosMoonlight IronSting FavoniusSword',{...em,hp_:.15},'eleMas','eleMas','eleMas'),
 KaedeharaKazuha:make('sword',[vv,deep,ins].join(' '),'FreedomSworn XiphosMoonlight FavoniusSword IronSting',em,'eleMas enerRech_','eleMas','eleMas critRate_'),
 Baizhu:make('catalyst',[deep,silk,ins,'OceanHuedClam'].join(' '),'JadefallsSplendor PrototypeAmber FavoniusCodex',{hp_:1.4,enerRech_:1.5,hp:.008},'hp_ enerRech_','hp_','hp_ heal_'),
 Yelan:make('bow','EmblemOfSeveredFate NoblesseOblige','AquaSimulacra ElegyForTheEnd FavoniusWarbow', {...hp,hydro_dmg_:1.75},'hp_ enerRech_','hydro_dmg_ hp_','critRate_ critDMG_'),
 Xingqiu:make('sword','EmblemOfSeveredFate NoblesseOblige','SacrificialSword FavoniusSword PrimordialJadeCutter', {...atk,enerRech_:1.1,hydro_dmg_:1.6},'atk_ enerRech_','hydro_dmg_ atk_','critRate_ critDMG_'),
 Mona:make('catalyst','TenacityOfTheMillelith NoblesseOblige EmblemOfSeveredFate','ThrillingTalesOfDragonSlayers PrototypeAmber FavoniusCodex',{...atk,enerRech_:1.6,hydro_dmg_:1.3},'enerRech_ atk_','hydro_dmg_ atk_','critRate_ critDMG_'),
}
Object.assign(P,{
 Sandrone:make('claymore','DisenchantmentInDeepShadow','MasterKey AThousandBlazingSuns WolfsGravestone SerpentSpine', {...atk,cryo_dmg_:1.35},'atk_','atk_ cryo_dmg_','critRate_ critDMG_'),
 TravelerCryo:make('sword',furnace+' '+gt+' '+nob,'FavoniusSword Azurelight FesteringDesire PrimordialJadeCutter',{...atk,enerRech_:1.1,cryo_dmg_:1.3},'atk_ enerRech_','cryo_dmg_ atk_','critRate_ critDMG_'),
 Odette:make('sword',furnace+' '+nob,'ExaiphanesBlade Azurelight FavoniusSword PrimordialJadeCutter', {...atk,enerRech_:1.1,cryo_dmg_:1.2},'atk_ enerRech_','atk_ cryo_dmg_','critRate_ critDMG_ atk_'),
 Alyosha:make('polearm','NoblesseOblige HeartOfTheFurnace','FavoniusLance CalamityQueller SkywardSpine',{...atk,atk_:1.55,enerRech_:1.15},'atk_ enerRech_','atk_','atk_ critRate_'),
 Nicole:make('catalyst','CelestialGift NoblesseOblige','ThrillingTalesOfDragonSlayers FavoniusCodex WanderingEvenstar',{atk_:1.5,enerRech_:1.3,critRate_:.25},'atk_ enerRech_','atk_','atk_ critRate_'),
 Vodyanitsa:make('catalyst','TenacityOfTheMillelith NoblesseOblige','ThrillingTalesOfDragonSlayers PrototypeAmber FavoniusCodex',hp,'hp_ enerRech_','hp_','hp_ heal_ critRate_'),
 Jahoda:make('bow',[ins,deep,silk].join(' '),'FavoniusWarbow SacrificialBow', {...atk,enerRech_:1.4,atk_:1.3},'enerRech_ atk_','atk_','heal_ atk_ critRate_'),
 Iansan:make('polearm',scroll+' '+nob,'FavoniusLance CalamityQueller SkywardSpine',{atk_:1.4,atk:.05,enerRech_:1.4,critRate_:.6},'atk_ enerRech_','atk_','atk_ critRate_'),
 Shenhe:make('polearm',nob+' BlizzardStrayer','CalamityQueller FavoniusLance SkywardSpine',{atk_:1.4,atk:.05,enerRech_:1.3},'atk_ enerRech_','atk_','atk_ critRate_'),
 Rosaria:make('polearm',nob+' EmblemOfSeveredFate','Deathmatch FavoniusLance TheCatch', {...atk,cryo_dmg_:1.5,enerRech_:1.2},'atk_ enerRech_','cryo_dmg_ atk_','critRate_ critDMG_'),
 Ororon:make('bow',scroll+' '+nob,'ElegyForTheEnd FavoniusWarbow TheStringless',{...atk,electro_dmg_:1.4,enerRech_:1.1},'atk_ enerRech_','electro_dmg_ atk_','critRate_ critDMG_'),
})
for(const [c,type,sets,weapons] of [
 ['Mika','polearm',nob+' OceanHuedClam','FavoniusLance DialoguesOfTheDesertSages'],
 ['Diona','bow',nob+' '+ins,'FavoniusWarbow SacrificialBow'],
 ['Dahlia','sword',nob+' '+ins,'FavoniusSword TheDockhandsAssistant'],
 ['Yaoyao','polearm',deep+' '+ins,'FavoniusLance BlackTassel'],
 ['Kirara','sword',deep+' '+ins,'KeyOfKhajNisut FavoniusSword TheDockhandsAssistant'],
 ['Barbara','catalyst',ins+' OceanHuedClam','PrototypeAmber ThrillingTalesOfDragonSlayers'],
 ['SangonomiyaKokomi','catalyst','TenacityOfTheMillelith OceanHuedClam '+deep,'EverlastingMoonglow PrototypeAmber ThrillingTalesOfDragonSlayers'],
 ['Layla','sword','TenacityOfTheMillelith '+nob,'KeyOfKhajNisut FavoniusSword TheDockhandsAssistant'],
 ['Chevreuse','polearm',nob+' '+scroll,'DialoguesOfTheDesertSages FavoniusLance BlackTassel']
])P[c]=make(type,sets,weapons,{hp_:1.3,hp:.008,enerRech_:1.2,critRate_:.4},'hp_ enerRech_','hp_','hp_ critRate_ heal_')
const armorSets=new Set([deep,silk,ins,scroll,vv,nob,ten,furnace])
const validKey=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,100}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x)
const lookup=(obj,key)=>obj&&Object.hasOwn(obj,key)?obj[key]:undefined
const defaultStats={flower:['hp'],plume:['atk']}
export const gearProfiles=P
const allowedSub=new Set(['atk','def','hp','atk_','hp_','def_','eleMas','critRate_','critDMG_','enerRech_'])
const n=(v)=>Number.isFinite(v)&&v>=0?v:0
// Percentages in GOOD display units (e.g. critRate_ 31.1, not 0.311).
function mainVal(a,o){
 let v=typeof o.mainStatValue==='function'?o.mainStatValue(a):lookup(lookup(lookup(o.mainStatTable,a.rarity),a.mainStatKey),a.level)
 if(typeof v==='number'&&Number.isFinite(v)&&v>0)return [v,true]
 v=mainCurves[lookup(mainKeys[a.rarity],a.mainStatKey)]?.[a.level]
 return Number.isFinite(v)?[v,true]:[0,false]
}
function norm(arr,prefix){
 const used=new Set(),reserved=new Set(arr.filter(x=>x&&x.id!=null&&String(x.id)!=='').map(x=>String(x.id)));const r=[]
 for(const [i,item] of arr.entries()){
  if(!item||typeof item!=='object')continue
  let id=item.id!=null&&String(item.id)!==''?String(item.id):null
  if(id===null){id=prefix+'@'+i;while(reserved.has(id)||used.has(id))id+='@'}
  if(used.has(id))continue
  used.add(id);r.push({...item,id})
 }
 return r
}
function role(char,team,good,o,weapons) {
 const custom=lookup(o.profiles,char)??{}, prior=lookup(P,char), incl=good.characters.find(x=>x?.key===char)
 // Danica is a recent release with a contextual support profile even in
 // the legacy Sandrone gear path. Do not fall back to unrelated HP/DEF or
 // reject new signature weapon types for her there.
 const legacyDanicaGuard=o._danicaLegacyGuard===true&&char==='Danica'&&team[0]!==char
 const expanded=!legacyCarries.has(team[0])||char==='Danica'&&!legacyDanicaGuard, explicit=lookup(o.roleModes,char)
 const generated=expanded?gearRoleProfile(char,{team,mode:explicit,legacyDanicaGuard}):null
 const keep=prior&&(!expanded||char!==team[0]&&!explicit&&generated?.role!=='reaction')
 const base=keep?(expanded?{...generated,...prior,usefulKeys:Object.keys(prior.weights).filter(k=>['atk_','hp_','def_','critRate_','critDMG_','eleMas','enerRech_'].includes(k)&&prior.weights[k]>.05)}:prior):generated??{}
 let known=custom.weaponType??lookup(o.characterWeaponTypes,char)??base.weaponType??incl?.weaponType??lookup(ENGINE_CHARACTER_WEAPONS,char)??charKinds[char.toLowerCase()]??(char.startsWith('Traveler')?'sword':undefined)
 // An equipped recognized item can identify an unknown character's class.
 if(!known){for(const w of weapons)if(samePhysicalOwner(w.location,char)){known=lookup(o.weaponTypes,w.key)??w.weaponType??weaponCatalogType(w.key)??weaponKinds[w.key?.toLowerCase()]; if(known)break}}
 const norole=expanded?(!keep&&(!generated||generated.fallback)&&!custom.sets&&!custom.weights):!prior&&!custom.sets&&!custom.weights
 const r={...base,...custom,weaponType:classOf(known),weights:{...(base.weights??atk),...custom.weights}, mainStats:{...defaultStats,...(base.mainStats??{}),...custom.mainStats}, sets:custom.sets??base.sets??[],weapons:custom.weapons??base.weapons??[],norole}
 // Explicit caller main-stat restrictions override advisory preferences.
 if(custom.mainStats&&custom.softMains!==true)r.softMains=false
 if(team[0]==='Nefer'&&char==='Sucrose'&&!custom.sets)r.sets=[ins,deep,silk]
 if(team[0]==='Sandrone'&&char==='YaeMiko'&&!custom.sets)r.sets=[gt,shadow,'GildedDreams',ten]
 // Deepwood reduces Dendro RES, not Lunar-Charged's Electro RES. Removing
 // the shortlist hint leaves every owned piece eligible on its raw stats.
 if(!o.deepwoodUseful)r.sets=r.sets.filter(k=>k!==deep)
 return r
}
// Reuse the gear shortlist's own role weights for display-only inventory advice.
export function mainArtifactSubstatWeights(inventory,team,options={}){
 const r=role(team[0],team,inventory,options,[])
 return r.norole?null:r.weights
}
function stat(a,o) {
 const [main,exact]=mainVal(a,o),s={[a.mainStatKey]:main}
 for(const x of Array.isArray(a.substats)?a.substats:[])if(x&&allowedSub.has(x.key))s[x.key]=(s[x.key]??0)+n(x.value)
 return {s,exact,main}
}
function dot(s,w){let v=0;for(const k of Object.keys(s))v+=s[k]*(lookup(w,k)??0); return v}
function slotAllowed(a,k,r){
 const list=r.mainStats[k]
 return r.softMains?!!legalMains[k]?.includes(a.mainStatKey):!list?.length||list.includes(a.mainStatKey)
}
function distinctSorted(a,f,limit){
 a.sort(byScore);const s=new Set(),ret=[]
 for(const v of a){const key=f(v);if(!s.has(key)){s.add(key);ret.push(v);if(ret.length>=limit)break}}
 return ret
}
function frontier(groups,limit){
 const active=groups.filter(g=>g.length); if(!active.length)return []
 active.sort((a,b)=>byScore(a[0],b[0]))
 const r=[],seen=new Set()
 for(let i=0;r.length<limit;i++){
  let any=false
  for(const group of active)if(group[i]){any=true;const b=group[i];if(!seen.has(b.key)){r.push(b);seen.add(b.key);if(r.length===limit)break}}
  if(!any)break
 }
 return r.sort(byScore)
}
// Explicit physical pins are constraints on the whole team, not merely
// preferences for the wearer's eventual beam step. Reserve them before any
// unpinned wearer is ranked. Artifact and weapon IDs have separate namespaces.
function physicalPins(team,options){
 const artifacts=new Map(),weapons=new Map()
 const reserve=(map,id,c)=>{
  if(id==null)return true
  const key=String(id)
  if(map.has(key))return false
  map.set(key,c);return true
 }
 for(const c of team){
  if(!reserve(weapons,lookup(options.fixedWeapons,c),c))return null
  const fixed=lookup(options.fixedArtifacts,c)
  for(const slot of SLOTS)if(!reserve(artifacts,lookup(fixed,slot),c))return null
 }
 return {artifacts,weapons}
}
const pinnedForOther=(pins,id,c)=>pins?.has(id)&&pins.get(id)!==c
function eligible(x,c,o){
 if(o.allowBorrow===false&&x.location&&!samePhysicalOwner(x.location,c))return false
 if(o.respectLocks&&x.lock&&!samePhysicalOwner(x.location,c))return false
 if(x.location&&!samePhysicalOwner(x.location,c)&&hasPhysicalOwner(o.protectedCharacters,x.location))return false
 return true
}
// Repeated authored rosters often have identical per-member gear profiles.
 // Cache only in the existing per-request immutable inventory preparation;
 // never a global inventory cache, and never a constrained recovery scan.
 const ARMOR_MEMO_LIMIT=160
 const stringList=a=>Array.isArray(a)&&a.every(x=>typeof x==='string')
 function armorMemoKey(c,r,o,ban,fullRanking){
  if(ban||fullRanking||lookup(o.rvWeights,c)||Object.keys(lookup(o.fixedArtifacts,c)??{}).length||
     !r.weights||Object.values(r.weights).some(x=>!Number.isFinite(x))||!stringList(r.sets)||
     !r.mainStats||Object.values(r.mainStats).some(x=>!stringList(x)))return null
  const forced=lookup(o.requiredSets,c),uncredited=lookup(o.uncreditedSetsByCharacter,c)??[]
  const protectedChars=o.protectedCharacters??[]
  if(forced!=null&&typeof forced!=='string'&&!stringList(forced)||!stringList(uncredited)||!stringList(protectedChars))return null
  const inputs=[c,r.weights,r.mainStats,r.sets,!!r.softMains,forced,uncredited,!!o.deepwoodUseful,
   o.slotWidth,o.partialWidth,o.artLimit,o.allowBorrow===false,!!o.respectLocks,protectedChars,[...(o._emptySlots??[])]]
  if(o._artifactPins?.size)inputs.push(o._artifactPinsKey)
  return JSON.stringify(inputs)
 }
 // Armor choice objects keep maps of physical item records from the immutable
 // prepared inventory. Copy mutable containers so a result card or test can
 // never corrupt a future roster's cached shortlist.
 const copyArmorChoices=rows=>rows.map(a=>({...a,artifactIds:[...a.artifactIds],artifacts:{...a.artifacts},sets:{...a.sets},stats:{...a.stats}}))
 function armorOptions(c,r,prepared,o,ban,fullRanking=false){
  const cache=prepared.armorMemo,key=cache&&armorMemoKey(c,r,o,ban,fullRanking)
  if(!key)return computeArmorOptions(c,r,prepared,o,ban,fullRanking)
  const prior=cache.get(key)
  if(prior){
   cache.delete(key);cache.set(key,prior)
   return copyArmorChoices(prior)
  }
  const result=computeArmorOptions(c,r,prepared,o,ban,fullRanking)
  if(cache.size>=ARMOR_MEMO_LIMIT)cache.delete(cache.keys().next().value)
  cache.set(key,copyArmorChoices(result))
  return result
 }
 // Banned-item recovery and fixed-gear scans still share the same
 // deterministic raw-stat priorities. Cache that pure number independently
 // of ownership/set/ban filtering. No RV or nonfinite custom score is cached.
 const ARTIFACT_SCORE_MEMO_LIMIT=96
 function artifactScoreMemo(c,r,prepared,o){
  const cache=prepared.artifactScoreMemo
  if(!cache||lookup(o.rvWeights,c)||!r.weights||Object.values(r.weights).some(x=>!Number.isFinite(x))||
     !r.mainStats||Object.values(r.mainStats).some(x=>!stringList(x)))return null
  const key=JSON.stringify([r.weights,r.mainStats,!!r.softMains])
  let scores=cache.get(key)
  if(scores){cache.delete(key);cache.set(key,scores);return scores}
  scores=new Float64Array(prepared.parsed.length);scores.fill(NaN)
  if(cache.size>=ARTIFACT_SCORE_MEMO_LIMIT)cache.delete(cache.keys().next().value)
  cache.set(key,scores)
  return scores
 }
 // Repeated independent physical-conflict recoveries need the same role's raw
 // order, but not the same exclusions. Rank immutable rows once per request;
 // every ban/pin/ownership check is still applied at selection time.
 function recoveryRank(prepared,r,scoreMemo){
  const byScoreMemo=prepared.rankByScore,parsed=prepared.parsed
  if(!scoreMemo||!byScoreMemo||parsed.length<96||parsed.length>30000)return null
  let state=byScoreMemo.get(scoreMemo)
  if(!state){
   const capacity=Math.min(12,Math.floor(30000/parsed.length))
   if(byScoreMemo.size>=capacity)byScoreMemo.delete(byScoreMemo.keys().next().value)
   byScoreMemo.set(scoreMemo,{calls:1});return null
  }
  byScoreMemo.delete(scoreMemo);byScoreMemo.set(scoreMemo,state)
  if(state.disabled)return null
  if(state.ranks)return state.ranks
  if(++state.calls<3)return null
  const free=SLOTS.map(()=>[]),sets=SLOTS.map(()=>new Map())
  for(const b of parsed){
   const {a,slot:i}=b
   if(!slotAllowed(a,SLOTS[i],r))continue
   let score=scoreMemo[b.order]
   if(!Number.isFinite(score)){
    const pref=r.mainStats[SLOTS[i]]
    const fit=r.softMains&&i>=2&&pref?.length?(pref.includes(a.mainStatKey)?7:-12):0
    score=fit+dot(b.s,r.weights)
    if(!Number.isFinite(score)){state.disabled=true;return null}
    scoreMemo[b.order]=score
   }
   free[i].push({a,s:b.s,exact:b.exact,score,rowId:b.order})
  }
  for(let i=0;i<SLOTS.length;i++){
   free[i].sort(byScore)
   for(const row of free[i]){
    let list=sets[i].get(row.a.setKey)
    if(!list)sets[i].set(row.a.setKey,list=[])
    list.push(row)
   }
  }
  return state.ranks={free,sets,id:++prepared.rankSerial}
 }
 function computeArmorOptions(c,r,prepared,o,ban,fullRanking=false){
 const {parsed}=prepared
 const {slotWidth,partialWidth,artLimit}=o;const pools=SLOTS.map(()=>[])
 const forced=lookup(o.requiredSets,c)
 const mixed=Array.isArray(forced)
 if(mixed&&(forced.length!==2||forced[0]===forced[1]||!forced.every(validKey)))return []
 // Navia cannot spend Nightsoul points herself. Remove only the automatic
 // 4pc bonus/hint, not these owned pieces or any explicit 2pc/4pc constraint.
  // An activation-aware optional challenger can remove the automatic 4pc
  // hint for a measured inactive effect. All owned pieces remain legal,
  // including their raw stats and 2pc bonus; explicit set locks still win.
  const uncredited=lookup(o.uncreditedSetsByCharacter,c)??[]
  const credit4=k=>(k!==deep||o.deepwoodUseful)&&(k!=='ObsidianCodex'||c!=='Navia')&&!uncredited.includes(k)
  const sets=mixed?forced:forced?[forced]:uniques(r.sets.filter(k=>typeof k==='string'&&k&&(c!=='Navia'||k!=='ObsidianCodex')&&!uncredited.includes(k)))
 const wanted=new Set(sets),groupsBySet=SLOTS.map(()=>new Map())
 const offer=(p,v)=>{
  if(p.length===slotWidth&&v.score<=p.at(-1).score)return
  let at=p.length
  while(at>0&&v.score>p[at-1].score)at--
  p.splice(at,0,v)
  if(p.length>slotWidth)p.pop()
 }
 const fixed=lookup(o.fixedArtifacts,c)??{}
 const scoreMemo=artifactScoreMemo(c,r,prepared,o)
 // A fully pinned loadout can only use the five physical IDs named here.
 // Retain input order (including exact-score tie breaks), normal filters,
 // and the old full-inventory scan for partial or unconstrained loadouts.
 const fixedRows=SLOTS.every(slot=>fixed[slot]!=null)?SLOTS.flatMap((slot,i)=>{
  const b=prepared.artifactById.get(String(fixed[slot]))
  return b?.slot===i?[b]:[]
 }).sort((a,b)=>a.order-b.order):parsed
 const ranks=ban&&!fullRanking&&fixedRows===parsed?recoveryRank(prepared,r,scoreMemo):null
 if(ranks){
  for(let i=0;i<SLOTS.length;i++){
   const id=fixed[SLOTS[i]]==null?null:String(fixed[SLOTS[i]])
   const take=(rows,chosen)=>{
    for(const x of rows){
     const a=x.a
     if(ban.has(a.id)||pinnedForOther(o._artifactPins,a.id,c)||!eligible(a,c,o)||id!==null&&id!==a.id)continue
     chosen.push(x)
     if(chosen.length===slotWidth)break
    }
   }
   take(ranks.free[i],pools[i])
   for(const k of wanted){
    const src=ranks.sets[i].get(k)
    if(src){const dst=[];take(src,dst);if(dst.length)groupsBySet[i].set(k,dst)}
   }
  }
 }else for(const b of fixedRows){
  const a=b.a,i=b.slot
  if(ban?.has(a.id)||pinnedForOther(o._artifactPins,a.id,c)||!eligible(a,c,o)||!slotAllowed(a,SLOTS[i],r))continue
  if(fixed[SLOTS[i]]!=null&&String(fixed[SLOTS[i]])!==a.id)continue
  let score=scoreMemo?.[b.order]
  if(!Number.isFinite(score)){
   const weighted=weightedArtifactRv(a,lookup(o.rvWeights,c),o.rvCache)
   // Only substats switch to calibrated RV. Legal main stats, sets, item
   // ownership/lock constraints and fallback gear paths remain unchanged.
   const preferred=r.mainStats[SLOTS[i]]
   const mainFit=r.softMains&&i>=2&&preferred?.length?(preferred.includes(a.mainStatKey)?7:-12):0
   score=mainFit+(weighted===null?dot(b.s,r.weights):b.main*(lookup(r.weights,a.mainStatKey)??0)+weighted/10)
   if(scoreMemo&&Number.isFinite(score))scoreMemo[b.order]=score
  }
  const v={a,s:b.s,exact:b.exact,score}
  if(fullRanking){pools[i].push(v);continue}
  // Preserve the legacy comparator for non-finite custom weights.
  if(!Number.isFinite(score))return armorOptions(c,r,prepared,o,ban,true)
  offer(pools[i],v)
  if(wanted.has(a.setKey)){
   let p=groupsBySet[i].get(a.setKey)
   if(!p){p=[];groupsBySet[i].set(a.setKey,p)}
   offer(p,v)
  }
 }
 if(fullRanking)for(const p of pools)p.sort(byScore)
 if(o._emptySlots?.size){
  for(const [i,slot] of SLOTS.entries()){
   if(o._emptySlots.has(slot)&&fixed[slot]==null)
    pools[i].push({a:null,s:{},exact:true,score:-500});
  }
 }
 if(pools.some(p=>!p.length))return []
 // Different earlier assignments can leave exactly the same ordered physical
 // alternatives in all five slots. The beam then has identical feasible input.
 // Key the actual score profile and every scoring/selection option, not merely
 // the final five IDs. Keep the cache bounded to this immutable inventory/job.
 const memo=ranks&&stringList(sets)&&stringList(uncredited)?prepared.resolvedArmor:null
 const resolvedKey=memo&&JSON.stringify([ranks.id,c,sets,mixed,!!forced,uncredited,!!o.deepwoodUseful,slotWidth,partialWidth,artLimit,
  pools.map(list=>list.map(v=>v.rowId??-1)),groupsBySet.map(bySet=>sets.map(k=>bySet.get(k)?.map(v=>v.rowId)??[]))])
 if(resolvedKey&&memo.has(resolvedKey)){
  const cached=memo.get(resolvedKey);memo.delete(resolvedKey);memo.set(resolvedKey,cached)
  return copyArmorChoices(cached)
 }


 // Only score complete, role-relevant sets; partial set stacking is not presumed to activate team buffs.
 const groups=[]
 const fromSet=target=>fullRanking?pools.map(p=>p.filter(v=>v.a?.setKey===target).slice(0,slotWidth)):groupsBySet.map(p=>p.get(target)??[])
 const bestFree=fullRanking?pools.map(p=>p.slice(0,slotWidth)):pools
 const solveSlots=(choices,collected)=>{
  if(choices.some(p=>!p.length))return
  let beam=[{parts:[],score:0}]
  for(const opt of choices){
   const next=[]
   for(const a of beam)for(const b of opt)next.push({parts:[...a.parts,b],score:a.score+b.score})
   beam=next.sort(byScore).slice(0,partialWidth)
  }
  for(const a of beam){
   const setsOn={},s={},items={},ids=[];let exact=true
   for(const [i,v] of a.parts.entries()){const x=v.a;if(!x){ids.push(null);continue}items[SLOTS[i]]=x;ids.push(x.id);setsOn[x.setKey]=(setsOn[x.setKey]??0)+1;for(const k in v.s)s[k]=(s[k]??0)+v.s[k];exact&&=v.exact}
    const active=sets.find(k=>setsOn[k]>=4&&credit4(k))
    const bonus=active?100-Math.min(sets.indexOf(active),5)*3:0
   collected.push({key:JSON.stringify(ids),active:active??'',artifacts:items,artifactIds:ids,sets:setsOn,...(!o.deepwoodUseful&&setsOn[deep]>=4?{uncreditedSet:deep}:{}),stats:s,mainStatsExact:exact,score:a.score+bonus})
  }
 }
 if(mixed){
  // Exactly two physical slots from each set plus one flex. Enumerating the
  // 30 slot patterns prevents an unconstrained beam from discarding all 2+2s.
  const [first,second]=sets.map(fromSet)
  for(let off=0;off<SLOTS.length;off++){
   const on=SLOTS.map((_,i)=>i).filter(i=>i!==off), collected=[]
   for(const [i,a] of on.entries())for(const b of on.slice(i+1))
    solveSlots(SLOTS.map((_,j)=>j===off?pools[j].slice(0,slotWidth):(j===a||j===b?first[j]:second[j])),collected)
   if(collected.length)groups.push(distinctSorted(collected,x=>x.key,artLimit))
  }
 }else for(const target of [...sets,...(forced?[]:[''])]){
  const choices=target?fromSet(target):bestFree
  if(choices.filter(z=>z.length).length<(target?4:5))continue
  const collected=[]
  for(const off of target?[0,1,2,3,4]:[-1])
   solveSlots(off<0?choices:choices.map((p,i)=>i===off?pools[i].slice(0,slotWidth):p),collected)
  if(collected.length)groups.push(distinctSorted(collected,x=>x.key,artLimit))
 }
 const selected=frontier(groups,artLimit)
 if(resolvedKey){
  if(memo.size>=64)memo.delete(memo.keys().next().value)
  memo.set(resolvedKey,copyArmorChoices(selected))
 }
 return selected
}
function weaponOptions(c,r,weapons,o,ban){
 // Use preferred known weapons for the role; never infer class from a name or permit an unknown-class item.
 const fixed=lookup(o.fixedWeapons,c),keys=lookup(o._seedWeaponKeys,c)
 const list=[]
 for(const w of weapons){
  if(pinnedForOther(o._weaponPins,w.id,c)||!eligible(w,c,o)||ban?.has(w.id)||fixed!=null&&String(fixed)!==w.id||keys&&!keys.includes(w.key))continue
  const type=classOf(lookup(o.weaponTypes,w.key)??w.weaponType??(r.contextualWeapon?weaponCatalogType(w.key):undefined)??weaponKinds[w.key?.toLowerCase()]??(r.weapons.includes(w.key)?r.weaponType:''))
  if(!type||!r.weaponType||type!==r.weaponType)continue
  const ix=r.weapons.indexOf(w.key)
  const score=r.contextualWeapon
   ? n(w.level)*.09+weaponPreviewScore(w,r)+(ix>=0?Math.max(3,32-ix*4):0)+Math.min(n(w.refinement),5)*.8
   : n(w.level)*.32+(ix>=0?75-Math.min(15,ix)*8:0)+Math.min(n(w.refinement),5)*1.5
  list.push({weapon:w,weaponId:w.id,score})
 }
 return list.sort(byScore).slice(0,o.weaponLimit)
}
function personal(arts,ws,o){
 const groups=new Map()
 for(const a of arts)for(const w of ws){
  const b={...a,weapon:w.weapon,weaponId:w.weaponId,score:a.score+w.score,key:a.key+'|'+w.weaponId}
  const k=JSON.stringify([a.active,w.weapon.key]);let g=groups.get(k);if(!g)groups.set(k,g=[]);g.push(b)
 }
 return frontier([...groups.values()].map(a=>a.sort(byScore)),o.personalLimit)
}
// Expansion only needs scores, physical occupancy, and set pattern. Defer
// constructing full assignment containers until the bounded frontier selects
// them. Compute repeated per-parent and per-choice data once per beam step.
function prepareExtensionParent(a,preserveSlots){
 const ids=preserveSlots?Object.values(a.assignments).flatMap(b=>b.artifactIds):a.artifactIds
 return {a, weaponSet:new Set(a.weaponIds), artifactSet:new Set(a.artifactIds),
  weaponPrefix:JSON.stringify(a.weaponIds).slice(1,-1),artifactPrefix:JSON.stringify(ids).slice(1,-1),groups:new Map()}
}
function prepareExtensionChoice(b,preserveSlots){
 const realArtifacts=b.artifactIds.filter(id=>id!==null)
 return {b,realArtifacts,weaponJson:JSON.stringify(b.weaponId),artifactsJson:JSON.stringify(preserveSlots?b.artifactIds:realArtifacts).slice(1,-1)}
}
function extendPrepared(parent,candidate,scale){
 const {a,weaponSet,artifactSet,groups}=parent,{b,realArtifacts}=candidate
 if(weaponSet.has(b.weaponId)||realArtifacts.some(id=>artifactSet.has(id)))return null
 const active=b.active
 let add=b.score*scale
 // Avoid repeatedly valuing nonstacking sets; repeated gear remains legal.
 if(armorSets.has(active)&&a.actives.includes(active))add-=90
 let groupKey=groups.get(active)
 if(groupKey===undefined){groupKey=JSON.stringify([...a.actives,active]);groups.set(active,groupKey)}
 return {parent,candidate,score:a.score+add,groupKey}
}
function materializeExtension(x,c,profile){
 const {parent:{a},candidate:{b,realArtifacts},score}=x
 const assignment=profile?{...b,roleProfile:profile}:b
 return {assignments:{...a.assignments,[c]:assignment},weaponIds:[...a.weaponIds,b.weaponId],artifactIds:[...a.artifactIds,...realArtifacts],score,actives:[...a.actives,b.active],scoreType:'heuristic',key:x.key}
}
// IDs are all normalized strings; joining serialized array interiors with
// commas reproduces JSON.stringify([...weaponIds,...artifactIds]) exactly,
// even for escaped IDs, separators, and a partial-artifact recovery build.
function extensionPhysicalKey(x){
 if(x.key!==undefined)return x.key
 const {parent:{weaponPrefix,artifactPrefix},candidate:{weaponJson,artifactsJson}}=x
 return x.key='['+(weaponPrefix?weaponPrefix+',':'')+weaponJson+(artifactPrefix?','+artifactPrefix:'')+(artifactsJson?','+artifactsJson:'')+']'
}
// The normal frontier visits the best remaining distinct item of each group
// in stable group rounds, up to one global beam width. Generate those exact
// individual entries lazily, not up to a full beam width for every group.
// Sorting the score lists (including nonfinite comparator behavior) is
// unchanged. Per-group duplicates still consume no group slot; cross-group
// duplicates consume their original group slot but no global result slot.
function extensionFrontier(groups,limit){
 const active=Array.from(groups.values(),rows=>({rows:rows.sort(byScore),cursor:0,count:0,seen:new Set()}))
 active.sort((a,b)=>byScore(a.rows[0],b.rows[0]))
 const result=[],seen=new Set()
 while(result.length<limit){
  let any=false
  for(const g of active){
   if(g.count>=limit)continue
   while(g.cursor<g.rows.length){
    const v=g.rows[g.cursor++],key=extensionPhysicalKey(v)
    if(g.seen.has(key))continue
    g.count++;g.seen.add(key);any=true
    if(!seen.has(key)){seen.add(key);result.push(v)}
    break
   }
   if(result.length===limit)break
  }
  if(!any)break
 }
 return result.sort(byScore)
}

function prepareGearInventory(good,o){
 // Per-job cache; the inventory is immutable during the job.
 const cache=o._gearPreparation,use=cache instanceof WeakMap&&!o.mainStatTable&&!o.mainStatValue
 const min=o.minArtifactLevel??0
 let levels=use?cache.get(good):undefined
 if(use&&!levels){levels=new Map();cache.set(good,levels)}
 if(levels?.has(min))return levels.get(min)
 const raw=norm(good.artifacts,'artifact'),weapons=norm(good.weapons,'weapon').filter(w=>!weaponDataIssue(w))
 const parsed=[]
 let skippedArtifacts=good.artifacts.length-raw.length
 for(const a of raw){
  if(artifactDataIssue(a)||lookup(mainKeys[a.rarity],a.mainStatKey)===undefined){skippedArtifacts++;continue}
  if(a.level<min)continue
  parsed.push({a,slot:SLOTS.indexOf(a.slotKey),order:parsed.length,...stat(a,o)})
 }
 let artifactById
 const result={weapons,parsed,skippedArtifacts,skippedWeapons:good.weapons.length-weapons.length,...(use?{armorMemo:new Map(),artifactScoreMemo:new Map(),rankByScore:new Map(),rankSerial:0,resolvedArmor:new Map()}:{}),
  get artifactById(){return artifactById??=new Map(parsed.map(row=>[row.a.id,row]))}}
 levels?.set(min,result)
 return result
}
const prayerSets = new Set(['PrayersForIllumination','PrayersForDestiny','PrayersForWisdom','PrayersToSpringtime'])
const setTier=(key,n)=>prayerSets.has(key)?Number(n>0):n>=4?4:n>=2?2:0
const favoniusKeys = new Set(['FavoniusSword','FavoniusLance','FavoniusWarbow','FavoniusGreatsword','FavoniusCodex'])

// A one-piece candidate, not a crit requirement or a simulated advantage.
// Keep the owner's real support set/other gear and try more CR on any Favonius
// holder. Native rotation damage/energy still decides whether the trade is good.
export function proposeFavoniusCritNeighbors(good,team,loadout,options={}){
 const anchor=loadout?.assignments??loadout
 if(!Array.isArray(team)||team.length!==4||new Set(team).size!==4||
   !team.every(c=>validKey(c)&&Array.isArray(lookup(anchor,c)?.artifactIds)&&anchor[c].artifactIds.length===5)||
   !Array.isArray(good?.weapons)||!Array.isArray(good?.artifacts)||!Array.isArray(good?.characters)||
   !good.weapons.some(w=>favoniusKeys.has(w?.key)))return []
 const o={...options,team}
 const {weapons,parsed,artifactById}=prepareGearInventory(good,o)
 const ids=team.flatMap(c=>anchor[c].artifactIds).filter(id=>id!=null).map(String), occupied=new Set(ids)
 if(ids.length!==occupied.size)return []
 const results=[]
 for(const c of team){
  if(options.onlyMember&&c!==options.onlyMember)continue
  const previous=anchor[c], weapon=weapons.find(w=>w.id===String(previous.weaponId))
  if(!favoniusKeys.has(weapon?.key))continue
  const priorRows=previous.artifactIds.map(id=>id==null?null:artifactById.get(String(id)))
  if(priorRows.some((v,i)=>previous.artifactIds[i]!=null&&v?.slot!==i))continue
  // A lone off-set slot (or the fifth copy of an active 4pc set) can
  // change set name without changing any of this wearer's set bonuses.
  const counts=new Map()
  for(const p of priorRows)if(p)counts.set(p.a.setKey,(counts.get(p.a.setKey)??0)+1)
  const preservesSets=(from,to)=>from===to||(
    setTier(from,counts.get(from))===setTier(from,counts.get(from)-1)&&
    setTier(to,counts.get(to)??0)===setTier(to,(counts.get(to)??0)+1))
  const fixed=lookup(o.fixedArtifacts,c)??{}, custom=lookup(o.profiles,c)
  const alternates=[null,null], energyPreserving=[null,null]
  const better=(v,x)=>!x||v.gain>x.gain||v.gain===x.gain&&(
   v.er>x.er||v.er===x.er&&v.row.a.id.localeCompare(x.row.a.id)<0)
  for(const row of parsed){
   const a=row.a, i=row.slot, old=priorRows[i]
   if(!old||occupied.has(a.id)||!preservesSets(old.a.setKey,a.setKey)||fixed[SLOTS[i]]!=null||!eligible(a,c,o))continue
   const same=a.mainStatKey===old.a.mainStatKey
   const preferred=custom?.mainStats?.circlet
   // Explicit caller restrictions remain hard. Otherwise a CR circlet is
   // a legal challenger even for a support whose usual main is HP/EM/DEF.
   if(!same&&(SLOTS[i]!=='circlet'||a.mainStatKey!=='critRate_'||
      custom?.softMains!==true&&preferred?.length&&!preferred.includes('critRate_')))continue
   const gain=(row.s.critRate_??0)-(old.s.critRate_??0)
   if(gain<=0)continue
   const alt={row,gain,er:(row.s.enerRech_??0)-(old.s.enerRech_??0)}
   const j=Number(!same)
   if(better(alt,alternates[j]))alternates[j]=alt
   if(options.includeEnergyPreserving&&alt.er>=0&&better(alt,energyPreserving[j]))energyPreserving[j]=alt
  }
  // Keep the original CR proposals; optionally expose a same-stat A/B
  // challenger which doesn't buy more procs by sacrificing personal ER.
  const original=alternates.filter(Boolean)
  const covering=energyPreserving.filter(alt=>alt&&!original.some(x=>x.row===alt.row))
  for(const alt of [...original,...covering]){
   const {row}=alt, i=row.slot, rows=priorRows.map((p,j)=>j===i?row:p), artifactIds=rows.map(p=>p?.a.id??null)
   const artifacts={}, totals={}, sets={}
   for(const [j,p] of rows.entries()){
    if(!p)continue
    artifacts[SLOTS[j]]=p.a
    sets[p.a.setKey]=(sets[p.a.setKey]??0)+1
    for(const [k,v] of Object.entries(p.s))totals[k]=(totals[k]??0)+v
   }
   const changed={...previous,artifacts,artifactIds,sets,stats:totals,mainStatsExact:rows.every(p=>!p||p.exact),
     key:JSON.stringify(artifactIds)+'|'+weapon.id}
   results.push({assignments:{...anchor,[c]:changed},member:c,slot:SLOTS[i],fromArtifactId:priorRows[i].a.id,toArtifactId:row.a.id,critRateGain:alt.gain,energyRechargeGain:alt.er,...(covering.includes(alt)?{energyPreserving:true}:{})})
  }
 }
 return results
}

// A raw stock of four pieces may be unusable with locks or borrowing
// restrictions. Match four distinct physical items to eligible wearers before
// deciding whether this slot can be shared by the complete party.
function hasAssignableStock(rows, team, o, slot){
 if(rows.length<team.length)return false
 if(!o.respectLocks && o.allowBorrow!==false && !o.protectedCharacters?.length&&!o._artifactPins?.size)return true
 const occupied=new Map()
 function place(who,visited){
  const fixed=lookup(lookup(o.fixedArtifacts,who),slot)
  for(const item of rows){
   if(visited.has(item.id)||pinnedForOther(o._artifactPins,item.id,who)||fixed!=null&&String(fixed)!==item.id||!eligible(item,who,o))continue
   visited.add(item.id)
   if(!occupied.has(item.id)||place(occupied.get(item.id),visited)){
    occupied.set(item.id,who)
    return true
   }
  }
  return false
 }
 return team.every(who=>place(who,new Set()))
}
export function searchGear(good,team,options={}){
 const stats={characters:0,inventoryArtifacts:0,inventoryWeapons:0,expanded:0}
 const diagnostics=[]
 const fail=(m)=>({builds:[],diagnostics:[...diagnostics,m],stats})
 if(!good||!Array.isArray(good.characters)||!Array.isArray(good.artifacts)||!Array.isArray(good.weapons))return fail('Нужен инвентарь GOOD с персонажами, оружием и артефактами.')
 if(!Array.isArray(team)||team.length!==4||new Set(team).size!==4||!team.every(x=>validKey(x)&&good.characters.some(c=>c?.key===x)))return fail('Нужны четыре разных персонажа, которые есть в экспорте.')
 const o={...options,team,slotWidth:cap(options.slotWidth,4,1,10),partialWidth:cap(options.partialWidth,5,1,32),artLimit:cap(options.artLimit,36,2,128),weaponLimit:cap(options.weaponLimit,6,1,25),personalLimit:cap(options.personalLimit,80,4,240),beamWidth:cap(options.beamWidth,36,1,128),maxBuilds:cap(options.maxBuilds,6,1,32)}
 delete o._artifactPins;delete o._artifactPinsKey;delete o._weaponPins
 if(options.fixedArtifacts||options.fixedWeapons){
  const pins=physicalPins(team,options)
  if(!pins)return fail('Один физический предмет закреплён за несколькими позициями.')
  if(pins.artifacts.size){
   o._artifactPins=pins.artifacts
   // The shared per-job armor memo must not use another request's
   // reserved IDs. Sorting normalizes support order without changing scores.
   o._artifactPinsKey=JSON.stringify([...pins.artifacts].sort(([a],[b])=>a<b?-1:a>b?1:0))
  }
  if(pins.weapons.size)o._weaponPins=pins.weapons
 }
 // Any Dendro unit can enable Dendro damage, including reactions owned by a
 // non-Dendro teammate. Unknown metadata remains conservative rather than
 // removing a possible buff for a newly added character.
 o.deepwoodUseful=team.some(k=>{const {element}=gearMetadata(k);return !element||element==='dendro'})
 const prepared=prepareGearInventory(good,o)
 const {weapons,parsed,skippedArtifacts,skippedWeapons}=prepared
 // This can only activate as a second pass for a physical item shortage,
 // never to replace a real item in a normal full loadout.
 if(o.allowPartialArtifacts){
  const bySlot=SLOTS.map(()=>[])
  for(const row of parsed)bySlot[row.slot].push(row.a)
  o._emptySlots=new Set(SLOTS.filter((_,i)=>!hasAssignableStock(bySlot[i],team,o,SLOTS[i])))
 }
 stats.inventoryArtifacts=parsed.length;stats.inventoryWeapons=weapons.length;stats.characters=team.length
 if(skippedArtifacts||skippedWeapons)diagnostics.push('Некорректные записи инвентаря пропущены (артефакты: '+skippedArtifacts+', оружие: '+skippedWeapons+').')
 o.profileByCharacter=Object.create(null)
 const setup=team.map(c=>{
  const r=role(c,team,good,o,weapons);if(r.norole)diagnostics.push(c+': нет настроенного профиля роли; это пробный вариант.')
  if((!legacyCarries.has(team[0])||c==='Danica'&&o._danicaLegacyGuard!==true)&&r.family)o.profileByCharacter[c]={role:r.role,family:r.family,usefulKeys:[...(r.usefulKeys??[])],source:r.source??null,heuristic:true,unclassified:!!r.norole}
  const w=weaponOptions(c,r,weapons,o)
  const a=armorOptions(c,r,prepared,o)
  const choices=personal(a,w,o)
  return {c,r,w,a,choices}
 })
 // Without all 20 pieces, null positions distinguish the wearer; dropping them
 // can incorrectly fold the same physical artifact on different allies into one build.
 const preserveSlots=Boolean(o._emptySlots?.size)
 const empty=setup.find(x=>!x.choices.length)
 if(empty)return fail(empty.c+': не найдено: '+(!empty.w.length?'совместимое оружие в инвентаре.':'пять артефактов с подходящими сетами и главными статами.'))
 // Most constrained member first; deterministic tie break. Retain distinct set patterns.
 setup.sort((a,b)=>a.choices.length-b.choices.length)
 let beam=[{assignments:{},weaponIds:[],artifactIds:[],actives:[],score:0}]
 for(const {c,r,choices} of setup){
  const groups=new Map(),scale=o.team[0]===c?1.3:1,profile=lookup(o.profileByCharacter,c)
  const preparedChoices=choices.map(b=>prepareExtensionChoice(b,preserveSlots))
  // A beam can contain several weapon variants of exactly the same already
  // assigned artifacts (or vice versa). Their constrained fallback searches
  // must be identical: only membership in the banned physical-ID sets matters.
  // Scope these maps to this one character/beam step (at most beamWidth rows).
  const recoveryArmor=new Map(),recoveryWeapons=new Map()
  const recover=(cache,ids,find)=>{
   const key=JSON.stringify([...ids].sort())
   let rows=cache.get(key)
   if(!rows){rows=find(new Set(ids));cache.set(key,rows)}
   return rows
  }
  const push=b=>{if(!b)return;stats.expanded++;let g=groups.get(b.groupKey);if(!g)groups.set(b.groupKey,g=[]);g.push(b)}
  for(const a of beam){
   const parent=prepareExtensionParent(a,preserveSlots)
   let found=0
   for(const b of preparedChoices){const x=extendPrepared(parent,b,scale);if(x){push(x);found++}}
   // Recover if a short candidate list was monopolized by earlier party members.
   if(!found){
    const as=recover(recoveryArmor,a.artifactIds,ban=>armorOptions(c,r,prepared,o,ban))
    const ws=recover(recoveryWeapons,a.weaponIds,ban=>weaponOptions(c,r,weapons,o,ban))
    for(const b of personal(as,ws,o).slice(0,4))push(extendPrepared(parent,prepareExtensionChoice(b,preserveSlots),scale))
   }
  }
  if(!groups.size)return fail('В пределах лимита поиска не найдено распределение без общих предметов.')
  // Scores alone sort each group. Only candidates actually visited by distinctSorted need a physical key.
  beam=extensionFrontier(groups,o.beamWidth).map(x=>materializeExtension(x,c,profile))
 }
 let builds=beam.slice(0,o.maxBuilds).map(({assignments,score,scoreType})=>({assignments,score,scoreType}))
 // Independent section: reserve shortlist slots for compatible complete support set
 // packages. A quick per-character ranking cannot discover a set's remote team utility.
 // Every item is still found from this import; no saved external item IDs or scores.
 if(!options._seeding&&!options.requiredSets&&options.seedLayouts!==false){
  const hasAll=(...keys)=>keys.every(k=>team.includes(k))
  const layouts=[],targeted=[]
  const seed=(sets,weaponKeys)=>targeted.push({sets,weaponKeys})
  let neferPair=false
  if(hasAll('Nefer','Columbina','Lauma','Sucrose')){
   neferPair=true
   for(const [Lauma,Sucrose,Columbina] of [[silk,deep,ins],[deep,ins,silk],[ins,deep,silk],[silk,ins,deep],[deep,silk,ins],[ins,silk,deep]])
    layouts.push({Lauma,Sucrose,Columbina})
  }else if(hasAll('Skirk','Furina','Escoffier','Vodyanitsa')){
   seed({Furina:gt,Escoffier:nob,Vodyanitsa:ten},{Vodyanitsa:[tales]})
   seed({Furina:ten,Escoffier:nob,Vodyanitsa:scroll},{Vodyanitsa:[tales]})
   seed({Furina:gt,Escoffier:nob,Vodyanitsa:ten},{Vodyanitsa:vodyaEnergy})
   layouts.push({Furina:ten,Escoffier:scroll,Vodyanitsa:nob},{Furina:gt,Escoffier:scroll,Vodyanitsa:ten})
  }else if(hasAll('Sandrone','YaeMiko','Odette','Vodyanitsa')){
   // Matched TTDS / energy alternatives and two Yae personal sets. The carry
   // can still choose owned equipment unless the package fixes a carry set.
   const support={Sandrone:shadow,Odette:furnace,Vodyanitsa:ten}
   seed({...support,YaeMiko:gt},{Vodyanitsa:[tales]})
   seed({...support,YaeMiko:shadow},{Vodyanitsa:[tales],Odette:['Azurelight']})
   seed({...support,YaeMiko:gt},{Vodyanitsa:vodyaEnergy})
   seed({...support,YaeMiko:shadow},{Vodyanitsa:[tales],Odette:['ExaiphanesBlade']})
   seed({...support,YaeMiko:gt,Vodyanitsa:nob},{Vodyanitsa:[tales]})
   seed({...support,YaeMiko:'GildedDreams'},{Vodyanitsa:[tales]})
  }else if(hasAll('Sandrone','Odette','Vodyanitsa')){
   const support={Sandrone:shadow,Odette:furnace,Vodyanitsa:ten}
   seed(support,{Vodyanitsa:[tales]})
   seed(support,{Vodyanitsa:[tales],Odette:['Azurelight']})
   seed(support,{Vodyanitsa:vodyaEnergy})
   if(!hasAll('Alyosha'))seed({...support,Vodyanitsa:nob},{Vodyanitsa:[tales]})
  }else if(hasAll('Sandrone','YaeMiko','Odette')){
   const support={Sandrone:shadow,Odette:furnace}
   seed({...support,YaeMiko:gt})
   seed({...support,YaeMiko:shadow},{Odette:['Azurelight']})
   seed({...support,YaeMiko:shadow},{Odette:['ExaiphanesBlade']})
   seed({...support,YaeMiko:'GildedDreams'})
  }else if(hasAll('Mavuika','Citlali','Sucrose','Bennett')){
   for(const [Citlali,Sucrose,Bennett] of [[ins,vv,nob],[scroll,ins,nob],[scroll,vv,nob],[scroll,vv,ins]])
    layouts.push({Citlali,Sucrose,Bennett})
  }else if(hasAll('Mavuika','Citlali','Xilonen','Bennett')){
   for(const [Citlali,Xilonen,Bennett] of [[ins,scroll,nob],[scroll,'ArchaicPetra',nob],[nob,scroll,ins]])layouts.push({Citlali,Xilonen,Bennett})
  }
  // Reserve a single alternate energy package for source rosters whose
  // default damage-weighted shortlist misses required Q cadence. Evaluate
  // it in the native simulator like every other candidate; never fabricate
  // ER or gear, override caller restrictions, or drop the normal shortlist.
  const energySeeds=[]
  let erProfiles=null
  if(team[0]==='Varka'&&hasAll('Venti','Nicole','Bennett')){
   // KQM Varka, Venti, Nicole, Bennett: repeat Q for this explicit route.
   erProfiles={
    Venti:{weights:{enerRech_:2.25,atk_:.65,critRate_:1.5,critDMG_:.9,eleMas:.1,anemo_dmg_:1.2},mainStats:{sands:['enerRech_'],goblet:['anemo_dmg_','atk_'],circlet:['critRate_','critDMG_']},sets:['ViridescentVenerer']},
    Nicole:{weights:{enerRech_:2.2,atk_:1.25,critRate_:1.3,critDMG_:.3},mainStats:{sands:['enerRech_'],goblet:['atk_'],circlet:['atk_','critRate_']},sets:['CelestialGift']},
    Bennett:{weights:{enerRech_:2,critRate_:1.5,hp_:.3,atk_:.3},mainStats:{sands:['enerRech_'],goblet:['hp_','atk_'],circlet:['critRate_','heal_','hp_']},sets:['NoblesseOblige']}
   }
  }else if(team[0]==='Varka'&&hasAll('Prune','Nicole','Bennett')){
   // KQM Varka guide: Prune catches her particles after the 0.5s
   // delay in this exact roster; reserve a high-ER variant.
   erProfiles={
    Prune:{sets:['ViridescentVenerer'],weights:{enerRech_:3,critRate_:2,atk_:.9,critDMG_:.3},mainStats:{sands:['enerRech_'],goblet:['atk_'],circlet:['critRate_']},weapons:['FavoniusCodex','PrototypeAmber']},
    Nicole:{sets:['CelestialGift'],weights:{enerRech_:2.5,atk_:1.25,critRate_:1.7,critDMG_:.3},mainStats:{sands:['enerRech_'],goblet:['atk_'],circlet:['critRate_','atk_']},weapons:['FavoniusCodex','ReliquaryOfTruth']},
    Bennett:{sets:['NoblesseOblige'],weights:{enerRech_:2,critRate_:1.6,hp_:.3},mainStats:{sands:['enerRech_'],circlet:['critRate_','hp_','heal_']},weapons:['FavoniusSword','SkywardBlade']}
   }
  }else if(team[0]==='AratakiItto'&&hasAll('Gorou','Albedo','Zhongli')){
   // KQM exact Itto/Gorou/Albedo/Zhongli route needs repeated Itto Q.
   // The ordinary shortlist remains first; try one owned higher-ER package
   // without hard-locking mains/sets or touching the actual rotation.
   erProfiles=Object.fromEntries(team.map(k=>[k,{weights:{enerRech_:2.5}}]))
  }else if(team[0]==='Yelan'&&hasAll('Xianyun','Furina')&&(hasAll('Fischl')||hasAll('Xingqiu'))){
   // KQM Xianyun needs much more ER as the sole Anemo. Favonius and
   // ER sands are alternatives, not hard requirements for all builds.
   erProfiles={
    Xianyun:{sets:['NoblesseOblige','ViridescentVenerer','SongOfDaysPast'],weights:{atk_:1.35,enerRech_:2,critRate_:1.7,critDMG_:.2},mainStats:{sands:['enerRech_'],goblet:['atk_'],circlet:['critRate_','atk_']}},
    Yelan:{sets:['EmblemOfSeveredFate'],weights:{hp_:1.5,enerRech_:1.9,critRate_:2,critDMG_:1,hydro_dmg_:1.4},mainStats:{sands:['enerRech_'],goblet:['hp_','hydro_dmg_'],circlet:['critRate_','critDMG_']}},
    Furina:{sets:['GoldenTroupe'],weights:{enerRech_:1.8,hp_:1.15,critRate_:2,critDMG_:1,hydro_dmg_:1.2},mainStats:{sands:['enerRech_'],goblet:['hp_','hydro_dmg_'],circlet:['critRate_','critDMG_']}}
   }
  }
  if(erProfiles&&!Object.keys(erProfiles).some(c=>lookup(options.profiles,c)||lookup(options.roleModes,c))){
   const found=searchGear(good,team,{...options,_seeding:true,seedLayouts:false,maxBuilds:2,profiles:{...options.profiles,...erProfiles}})
   for(const b of found.builds)energySeeds.push({...b,seed:'source burst-cadence energy package'})
  }
  const seeds=[]
  for(const {sets,weaponKeys} of targeted){
   const found=searchGear(good,team,{...options,_seeding:true,_seedWeaponKeys:weaponKeys,maxBuilds:1,beamWidth:Math.min(o.beamWidth,10),requiredSets:sets})
   if(found.builds.length)seeds.push({...found.builds[0],seed:'support-set allocation'})
  }
  for(const rs of layouts){
   const found=searchGear(good,team,{...options,_seeding:true,maxBuilds:1,beamWidth:Math.min(o.beamWidth,10),requiredSets:rs})
   if(found.builds.length)seeds.push({...found.builds[0],seed:'support-set allocation'})
  }
  // Explore alternatives for the *same* equipment package, with physical weapon-copy checks
  // performed again. This keeps energy weapons in consideration independent of carry CV.
  const anchor=seeds[0]??builds[0]
  const alts=[]
  if(anchor){
   for(const {c,r,w} of setup.filter(x=>x.c!==team[0])){
    const hasWeapon=new Set(team.filter(k=>k!==c).map(k=>anchor.assignments[k].weaponId))
    const current=anchor.assignments[c], slots=weaponOptions(c,r,weapons,o,hasWeapon)
    const prev=w.find(v=>v.weaponId===current.weaponId)?.score??0
    for(const wp of slots.filter((v,i,arr)=>v.weapon.key!==current.weapon.key&&r.weapons.includes(v.weapon.key)&&arr.findIndex(w=>w.weapon.key===v.weapon.key)===i).slice(0,2)){
     const dscore=wp.score-prev
     alts.push({assignments:{...anchor.assignments,[c]:{...current,...wp,score:current.score+dscore,key:JSON.stringify(current.artifactIds)+'|'+wp.weaponId}},
       score:anchor.score+dscore,scoreType:'heuristic',seed:'alternative owned weapon'})
    }
   }
  }
  alts.sort(byScore)
  // On a small budget give each Nefer support allocation a turn. On the last two
  // layouts try a legal alternative weapon as well; on larger budgets retain both.
  const sampled=neferPair&&o.maxBuilds<=6?seeds.map((seed,i)=>{
   if(i<4)return seed
   for(const v of alts){
    const c=team.find(k=>v.assignments[k].weaponId!==anchor.assignments[k].weaponId)
    const wp=v.assignments[c].weapon
    if(team.some(k=>k!==c&&seed.assignments[k].weaponId===wp.id)||seed.assignments[c].weapon.key===wp.key)continue
    const cur=seed.assignments[c],target=setup.find(x=>x.c===c)
    const diff=(target.w.find(w=>w.weaponId===wp.id)?.score??0)-(target.w.find(w=>w.weaponId===cur.weaponId)?.score??0)
    return {...seed,score:seed.score+diff,seed:'support-set allocation + alternate weapon',assignments:{...seed.assignments,[c]:{...cur,score:cur.score+diff,weapon:wp,weaponId:wp.id,key:JSON.stringify(cur.artifactIds)+'|'+wp.id}}}
   }
   return seed
  }):seeds
  const unique=[],seen=new Set()
  const ordinary=neferPair?[...sampled,...alts,...builds]:targeted.length?[...seeds,...alts.slice(0,2),...builds,...alts.slice(2)]:[anchor,...seeds.slice(1,3),...alts.slice(0,2),...builds,...seeds.slice(3),...alts.slice(2)]
  const candidates=energySeeds.length&&o.maxBuilds>1?[ordinary[0],...energySeeds.slice(0,o.maxBuilds-1),...ordinary.slice(1)]:ordinary
  for(const b of candidates){
   if(!b)continue
   const id=JSON.stringify(team.map(c=>[b.assignments[c].weaponId,b.assignments[c].artifactIds]))
   if(!seen.has(id)){seen.add(id);unique.push(b)}
  }
  builds=unique.slice(0,o.maxBuilds)
 }
 if(builds.some(b=>Object.values(b.assignments).some(a=>!a.mainStatsExact)))diagnostics.push('Неизвестный главный стат артефакта пропущен в предварительной оценке.')
 diagnostics.push('Подбор ограничен по числу комбинаций; оценка экипировки не равна урону или DPS отряда.')
 return {builds,diagnostics,stats}
}
