/* Local-only UI. Standalone snapshots use browser-local IndexedDB; the GO bridge is read-only. */
import {createInventoryStore,uniqueInventoryName,MAX_INVENTORIES} from './inventory-profiles.js?v=1'
import {makeComparisonSnapshot,comparisonPair} from './profile-comparison.js?v=1'
import {createComparisonQueue,runComparisonJob} from './comparison-queue.js?v=1'
import {createProjectHistoryClient} from './project-history.js?v=1'
import {createArtifactRerollUI,rerollAssignment} from './artifact-reroll-ui.mjs?v=1'
let artifactRerollUi=null
const $ = (id) => document.getElementById(id)
const el = (tag, text, cls) => {
  const e = document.createElement(tag)
  if (text !== undefined && text !== null) e.textContent = String(text)
  if (cls) e.className = cls
  return e
}
const fmt = (n, digits = 0) => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: digits })
const statNames = { hp:'HP', hp_:'HP%', atk:'АТК', atk_:'АТК%', def:'ЗАЩ', def_:'ЗАЩ%', eleMas:'МС', enerRech_:'ВЭ', critRate_:'КШ', critDMG_:'КУ', heal_:'Бонус лечения', physical_dmg_:'Физ. урон', pyro_dmg_:'Пиро', hydro_dmg_:'Гидро', electro_dmg_:'Электро', cryo_dmg_:'Крио', geo_dmg_:'Гео', dendro_dmg_:'Дендро', anemo_dmg_:'Анемо' }
const slots = { flower:'Цветок', plume:'Перо', sands:'Часы', goblet:'Кубок', circlet:'Корона' }
const names = {"char":{"KamisatoAyaka":"Аяка","Jean":"Джинн","TravelerM":"Итэр","Lisa":"Лиза","TravelerF":"Люмин","Barbara":"Барбара","Kaeya":"Кэйа","Diluc":"Дилюк","Razor":"Рэйзор","Amber":"Эмбер","Venti":"Венти","Xiangling":"Сян Лин","Beidou":"Бэй Доу","Xingqiu":"Син Цю","Xiao":"Сяо","Ningguang":"Нин Гуан","Klee":"Кли","Zhongli":"Чжун Ли","Fischl":"Фишль","Bennett":"Беннет","Tartaglia":"Тарталья","Noelle":"Ноэлль","Qiqi":"Ци Ци","Chongyun":"Чун Юнь","Ganyu":"Гань Юй","Albedo":"Альбедо","Diona":"Диона","Mona":"Мона","Keqing":"Кэ Цин","Sucrose":"Сахароза","Xinyan":"Синь Янь","Rosaria":"Розария","HuTao":"Ху Тао","KaedeharaKazuha":"Кадзуха","Yanfei":"Янь Фэй","Yoimiya":"Ёимия","Thoma":"Тома","Eula":"Эола","RaidenShogun":"Райдэн","Sayu":"Саю","SangonomiyaKokomi":"Кокоми","Gorou":"Горо","KujouSara":"Сара","AratakiItto":"Итто","YaeMiko":"Яэ Мико","ShikanoinHeizou":"Хэйдзо","Yelan":"Е Лань","Kirara":"Кирара","Aloy":"Элой","Shenhe":"Шэнь Хэ","YunJin":"Юнь Цзинь","KukiShinobu":"Синобу","KamisatoAyato":"Аято","Collei":"Коллеи","Dori":"Дори","Tighnari":"Тигнари","Nilou":"Нилу","Cyno":"Сайно","Candace":"Кандакия","Nahida":"Нахида","Layla":"Лайла","Wanderer":"Странник","Faruzan":"Фарузан","Yaoyao":"Яо Яо","Alhaitham":"Аль-Хайтам","Dehya":"Дэхья","Mika":"Мика","Kaveh":"Кавех","Baizhu":"Бай Чжу","Lynette":"Линетт","Lyney":"Лини","Freminet":"Фремине","Wriothesley":"Ризли","Neuvillette":"Нёвиллет","Charlotte":"Шарлотта","Furina":"Фурина","Chevreuse":"Шеврёз","Navia":"Навия","Gaming":"Ка Мин","Xianyun":"Сянь Юнь","Chiori":"Тиори","Sigewinne":"Сиджвин","Arlecchino":"Арлекино","Sethos":"Сетос","Clorinde":"Клоринда","Emilie":"Эмилия","Kachina":"Качина","Kinich":"Кинич","Mualani":"Муалани","Xilonen":"Шилонен","Chasca":"Часка","Ororon":"Оророн","Mavuika":"Мавуика","Citlali":"Ситлали","LanYan":"Лань Янь","YumemizukiMizuki":"Мидзуки","Iansan":"Иансан","Varesa":"Вареса","Escoffier":"Эскофье","Ifa":"Ифа","Skirk":"Скирк","Dahlia":"Далия","Ineffa":"Инеффа","Lauma":"Лаума","Flins":"Флинс","Aino":"Айно","Nefer":"Нефер","Durin":"Дурин","Jahoda":"Ягода","Columbina":"Коломбина","Zibai":"Цзы Бай","Illuga":"Иллуги","Varka":"Варка","Lohen":"Лоэн","Linnea":"Линнея","Nicole":"Николь","Prune":"Прюн","Sandrone":"Сандроне","Mitya":"Митя","Valeriy":"Валерий","Vodyanitsa":"Водяница","Vesna":"Весна","Alyosha":"Алёша","Odette":"Одетта","TravelerAnemoF":"Люмин (Анемо)","TravelerGeoF":"Люмин (Гео)","TravelerElectroF":"Люмин (Электро)","TravelerDendroF":"Люмин (Дендро)","TravelerHydroF":"Люмин (Гидро)","TravelerPyroF":"Люмин (Пиро)","TravelerCryoF":"Люмин (Крио)","TravelerAnemoM":"Итэр (Анемо)","TravelerGeoM":"Итэр (Гео)","TravelerElectroM":"Итэр (Электро)","TravelerDendroM":"Итэр (Дендро)","TravelerHydroM":"Итэр (Гидро)","TravelerPyroM":"Итэр (Пиро)","TravelerCryoM":"Итэр (Крио)","Somnia":"Somnia"},"weapon":{"DullBlade":"Тупой меч","SilverSword":"Серебряный меч","CoolSteel":"Холодное лезвие","HarbingerOfDawn":"Предвестник зари","TravelersHandySword":"Меч путешественника","DarkIronSword":"Тёмный железный меч","FilletBlade":"Филейный нож","SkyriderSword":"Меч небесного всадника","FavoniusSword":"Меч Фавония","TheFlute":"Меч-флейта","SacrificialSword":"Церемониальный меч","RoyalLongsword":"Меч аристократов","LionsRoar":"Драконий рык","PrototypeRancour":"Прототип: Злоба","IronSting":"Стальное жало","BlackcliffLongsword":"Черногорский длинный меч","TheBlackSword":"Чёрный меч","TheAlleyFlash":"Вспышка во тьме","SwordOfDescension":"Меч нисхождения","FesteringDesire":"Осквернённое желание","AmenomaKageuchi":"Амэнома Кагэути","CinnabarSpindle":"Киноварное веретено","KagotsurubeIsshin":"Кагоцурубэ Иссин","SapwoodBlade":"Деревянный клинок","XiphosMoonlight":"Лунное сияние ксифоса","ToukabouShigure":"Токабо сигурэ","WolfFang":"Волчий клык","FinaleOfTheDeep":"Грандиозный финал глубин","FleuveCendreFerryman":"Перевозчик Флёв Сандр","TheDockhandsAssistant":"Верфь","SwordOfNarzissenkreuz":"Меч Нарциссенкрейца","SturdyBone":"Крепкая кость","FluteOfEzpitzal":"Флейта Эспицаль","CalamityOfEshu":"Бедствие Эшу","SerenitysCall":"Зов безмятежности","MoonweaversDawn":"Рассвет прядильщицы луны","HereticsMoltenBlade":"Расплавленный клинок еретика","Emberwell":"Источник пламени","NewBough":"Новая ветвь","SilverLight":"Серебряный свет","AquilaFavonia":"Меч Сокола","SkywardBlade":"Небесный меч","FreedomSworn":"Клятва свободы","SummitShaper":"Кромсатель пиков","PrimordialJadeCutter":"Драгоценный омут","MistsplitterReforged":"Рассекающий туман","HaranGeppakuFutsu":"Харан гэппаку фуцу","KeyOfKhajNisut":"Ключ Хадж-нисут","LightOfFoliarIncision":"Свет лиственного разреза","SplendorOfTranquilWaters":"Блеск тихих вод","UrakuMisugiri":"Ураку мисугири","Absolution":"Отпущение грехов","PeakPatrolSong":"Песнь патруля пиков","Azurelight":"Лазурное сияние","AthameArtis":"Атаме артис","LightbearingMoonshard":"Светоносный осколок луны","WhitelakeFrostfeather":"Морозное перо белого озера","ExaiphanesBlade":"Клинок озарения","BeyondTheChrysalis":"За пределами кокона","WasterGreatsword":"Двуручный меч богатыря","OldMercsPal":"Лучший друг наёмника","FerrousShadow":"Металлическая тень","BloodtaintedGreatsword":"Меч драконьей крови","WhiteIronGreatsword":"Меч из белого железа","DebateClub":"Дубина переговоров","SkyriderGreatsword":"Большой меч небесного всадника","FavoniusGreatsword":"Двуручный меч Фавония","TheBell":"Меч-колокол","SacrificialGreatsword":"Церемониальный двуручный меч","RoyalGreatsword":"Королевский двуручный меч","Rainslasher":"Дождерез","PrototypeArchaic":"Прототип: Архаичный","Whiteblind":"Белая тень","BlackcliffSlasher":"Черногорская бритва","SerpentSpine":"Меч драконьей кости","LithicBlade":"Каменный меч","SnowTombedStarsilver":"Заснеженное звёздное серебро","LuxuriousSeaLord":"Благодатный владыка вод","KatsuragikiriNagamasa":"Кацурагикири Нагамаса","MakhairaAquamarine":"Аквамарин Махайры","Akuoumaru":"Акуомару","ForestRegalia":"Регалия леса","MailedFlower":"Цветок в латах","TalkingStick":"Говорящая палица","TidalShadow":"Тень волны","UltimateOverlordsMegaMagicSword":"«Магический супермеч высшего владыки»","PortablePowerSaw":"Переносная мотопила","FruitfulHook":"Плодотворный крюк","EarthShaker":"Сотрясающий землю","FlameForgedInsight":"Выкованное пламенем озарение","MasterKey":"Мастер-ключ","ForgedByTheGoldenMelody":"Творение золотой мелодии","BladeOfAtonement":"Клинок искупления","SkywardPride":"Небесное величие","WolfsGravestone":"Волчья погибель","SongOfBrokenPines":"Песнь разбитых сосен","TheUnforged":"Некованый","RedhornStonethresher":"Краснорогий камнеруб","BeaconOfTheReedSea":"Маяк тростникового моря","Verdict":"Вердикт","FangOfTheMountainKing":"Клык Горного короля","AThousandBlazingSuns":"Тысяча ослепительных солнц","GestOfTheMightyWolf":"Подвиг могучего волка","ATeaspoonOfTranscendence":"Чайная ложка трансцендентности","BeginnersProtector":"Копьё новичка","IronPoint":"Железный наконечник","WhiteTassel":"Белая кисть","Halberd":"Алебарда Миллелита","BlackTassel":"Чёрная кисть","DragonsBane":"Гроза драконов","PrototypeStarglitter":"Прототип: Звёздный блеск","CrescentPike":"Пика полумесяца","BlackcliffPole":"Черногорская пика","Deathmatch":"Смертельный бой","LithicSpear":"Каменное копьё","FavoniusLance":"Копьё Фавония","RoyalSpear":"Королевское копьё","DragonspineSpear":"Копьё Драконьего хребта","KitainCrossSpear":"Крест-копьё Китаин","TheCatch":"«Улов»","WavebreakersFin":"Режущий волны плавник","Moonpiercer":"Пронзающий луну","MissiveWindspear":"Копьё послания ветров","BalladOfTheFjords":"Баллада фьордов","RightfulReward":"Справедливая награда","DialoguesOfTheDesertSages":"Диалог пустынных мудрецов","ProspectorsDrill":"Бур рудоискателя","MountainBracingBolt":"Крепящий горы шип","FootprintOfTheRainbow":"След радуги","TamayurateiNoOhanashi":"Тамаюратэй но оханаси","ProspectorsShovel":"Лопата старателя","SacrificersStaff":"Посох жертвующей","Frostbreath":"Морозное дыхание","SongOfTheVigil":"Песнь бдения","StaffOfHoma":"Посох Хомы","SkywardSpine":"Небесная ось","VortexVanquisher":"Покоритель вихря","PrimordialJadeWingedSpear":"Нефритовый коршун","CalamityQueller":"Усмиритель бед","EngulfingLightning":"Сияющая жатва","StaffOfTheScarletSands":"Посох алых песков","CrimsonMoonsSemblance":"Очертания алой луны","LumidouceElegy":"Элегия Люмидус","SymphonistOfScents":"Симфонист ароматов","FracturedHalo":"Расколотый ореол","BloodsoakedRuins":"Окровавленные руины","DisasterAndRemorse":"Бедствие и раскаяние","ApprenticesNotes":"Записи ученика","PocketGrimoire":"Карманный гримуар","MagicGuide":"Руководство по магии","ThrillingTalesOfDragonSlayers":"Эпос о драконоборцах","OtherworldlyStory":"Потусторонняя история","EmeraldOrb":"Изумрудный шар","TwinNephrite":"Парный нефрит","FavoniusCodex":"Кодекс Фавония","TheWidsith":"Песнь странника","SacrificialFragments":"Церемониальные мемуары","RoyalGrimoire":"Королевский гримуар","SolarPearl":"Солнечная жемчужина","PrototypeAmber":"Прототип: Янтарь","MappaMare":"Морской атлас","BlackcliffAgate":"Черногорский агат","EyeOfPerception":"Око сознания","WineAndSong":"Вино и песни","Frostbearer":"Плод вечной мерзлоты","DodocoTales":"Истории Додоко","HakushinRing":"Кольцо Хакусин","OathswornEye":"Око клятвы","WanderingEvenstar":"Скитающаяся звезда","FruitOfFulfillment":"Плод восполнения","SacrificialJade":"Жертвенный нефрит","FlowingPurity":"Сверкание чистых вод","BalladOfTheBoundlessBlue":"Песнь необъятной лазури","AshGravenDrinkingHorn":"Пепельный рог","WaveridingWhirl":"Вихрь на волнах","RingOfYaxche":"Кольцо Яшче","EtherlightSpindlelute":"Лютня ткача света","BlackmarrowLantern":"Фонарь чёрной сердцевины","DawningFrost":"Рассветный иней","ClashOfKings":"Игры королей","EchoesOfTheHeart":"Отголоски сердца","WintersHeavyHeart":"Застывшее сердце зимы","SkywardAtlas":"Небесный атлас","LostPrayerToTheSacredWinds":"Молитва святым ветрам","MemoryOfDust":"Память о пыли","JadefallsSplendor":"Великолепие лазурного свода","EverlastingMoonglow":"Вечное лунное сияние","KagurasVerity":"Истина кагура","AThousandFloatingDreams":"Сновидения тысячи ночей","TulaytullahsRemembrance":"Воспоминания Тулайтуллы","CashflowSupervision":"Казначейский надзор","TomeOfTheEternalFlow":"Обряд вечного течения","CranesEchoingCall":"Звонкий клич журавля","SurfsUp":"Лови волну","StarcallersWatch":"Бдение взывающего к звёздам","SunnyMorningSleepIn":"Сон солнечным утром","VividNotions":"Переливающиеся чаяния","NightweaversLookingGlass":"Зеркало прядильщицы ночи","ReliquaryOfTruth":"Шкатулка истин","NocturnesCurtainCall":"Вызов ноктюрна","AngelosHeptades":"Гептада ангела","HymnOfTheMaelstrom":"Ода водоворота","StarsealedEdict":"Звёздный указ","HuntersBow":"Лук охотника","SeasonedHuntersBow":"Лук опытного охотника","RavenBow":"Лук ворона","SharpshootersOath":"Клятва стрелка","RecurveBow":"Изогнутый лук","Slingshot":"Рогатка","Messenger":"Посыльный","FavoniusWarbow":"Боевой лук Фавония","TheStringless":"Бесструнный","SacrificialBow":"Церемониальный лук","RoyalBow":"Королевский лук","Rust":"Ржавый лук","PrototypeCrescent":"Прототип: Полумесяц","CompoundBow":"Составной лук","BlackcliffWarbow":"Черногорский боевой лук","TheViridescentHunt":"Зелёный лук","AlleyHunter":"Охотник во тьме","FadingTwilight":"Гаснущие сумерки","MitternachtsWaltz":"Вальс Нирваны Ночи","WindblumeOde":"Ода анемонии","Hamayumi":"Хамаюми","Predator":"Хищник","MouunsMoon":"Луна Моун","KingsSquire":"Приближённый короля","EndOfTheLine":"Иссушитель","IbisPiercer":"Клюв ибиса","ScionOfTheBlazingSun":"Наследник слепящего солнца","SongOfStillness":"Мелодия покоя","Cloudforged":"Выкованный из облаков","RangeGauge":"Дальномер","FlowerWreathedFeathers":"Украшенные цветами перья","ChainBreaker":"Разбивающий цепи","SequenceOfSolitude":"Каденция одиночества","SnareHook":"Крюк силка","RainbowSerpentsRainBow":"Струны дождя радужного змея","JadeVista":"Поникшая артемизия","CovenantOfFrostAndSnow":"Завет льда и снега","BreezeborneRefrain":"Напевы нежного ветра","SkywardHarp":"Небесное крыло","AmosBow":"Лук Амос","ElegyForTheEnd":"Элегия погибели","PolarStar":"Полярная звезда","AquaSimulacra":"Аква симулякрум","ThunderingPulse":"Громовой пульс","HuntersPath":"Охотничья тропа","TheFirstGreatMagic":"Первый великий фокус","SilvershowerHeartstrings":"Сердечные струны дождя","AstralVulturesCrimsonPlumage":"Алое перо звёздного грифа","TheDaybreakChronicles":"Хроники рассвета","GoldenFrostboundOath":"Золотая клятва льда","QuantumCatalyst":"Quantum Cat-alyst"},"set":{"ResolutionOfSojourner":"Решимость временщика","BraveHeart":"Душа храбреца","DefendersWill":"Воля защитника","TinyMiracle":"Маленькое чудо","Berserker":"Берсерк","MartialArtist":"Воин","Instructor":"Инструктор","Gambler":"Азартный игрок","TheExile":"Изгнанник","Adventurer":"Искатель приключений","LuckyDog":"Везунчик","Scholar":"Учёный","TravelingDoctor":"Целитель","BlizzardStrayer":"Заблудший в метели","Thundersoother":"Усмиряющий гром","Lavawalker":"Ступающий по лаве","MaidenBeloved":"Возлюбленная юная дева","GladiatorsFinale":"Конец гладиатора","ViridescentVenerer":"Изумрудная тень","WanderersTroupe":"Странствующий ансамбль","ThunderingFury":"Громогласный рёв ярости","CrimsonWitchOfFlames":"Горящая алая ведьма","NoblesseOblige":"Церемония древней знати","BloodstainedChivalry":"Рыцарь крови","PrayersForIllumination":"Шаман огня","PrayersForDestiny":"Шаман воды","PrayersForWisdom":"Шаман молнии","PrayersToSpringtime":"Шаман льда","ArchaicPetra":"Архаичный камень","RetracingBolide":"Встречная комета","HeartOfDepth":"Сердце глубин","TenacityOfTheMillelith":"Стойкость Миллелита","PaleFlame":"Бледный огонь","ShimenawasReminiscence":"Воспоминания Симэнавы","EmblemOfSeveredFate":"Эмблема рассечённой судьбы","HuskOfOpulentDreams":"Кокон сладких грёз","OceanHuedClam":"Моллюск морских красок","VermillionHereafter":"Киноварное загробье","EchoesOfAnOffering":"Отголоски подношения","DeepwoodMemories":"Воспоминания дремучего леса","GildedDreams":"Позолоченные сны","DesertPavilionChronicle":"Хроники Чертогов в пустыне","FlowerOfParadiseLost":"Цветок потерянного рая","NymphsDream":"Сон нимфы","VourukashasGlow":"Сияние Вурукаши","MarechausseeHunter":"Охотник Сумеречного двора","GoldenTroupe":"Золотая труппа","SongOfDaysPast":"Песнь былых времён","NighttimeWhispersInTheEchoingWoods":"Ночной шёпот в Лесу откликающегося эха","FragmentOfHarmonicWhimsy":"Фрагмент гармонической фантазии","UnfinishedReverie":"Незаконченные грёзы","ScrollOfTheHeroOfCinderCity":"Свиток героя сожжённого города","ObsidianCodex":"Обсидиановый фолиант","LongNightsOath":"Клятва долгой ночи","FinaleOfTheDeepGalleries":"Финал галерей глубин","NightOfTheSkysUnveiling":"Ночь открытия неба","SilkenMoonsSerenade":"Серенада шёлковой луны","AubadeOfMorningstarAndMoon":"Рассветная песнь звезды и луны","ADayCarvedFromRisingWinds":"День восходящих ветров","CelestialGift":"Дар небес","DisenchantmentInDeepShadow":"Застывшее в тени разочарование","ScarletProof":"Багряное доказательство","HeartOfTheFurnace":"Сердце горна"}}
const label = (dict,k) => dict[k] || k || '—'
names.char.Anastasya='Анастасия (Царица)'
// Official v7.3 RU names, independent of whether a local portrait/icon is available.
// https://genshin.hoyoverse.com/ru/news/detail/168359
names.char.Danica='Даника'
Object.assign(names.weapon,{BlazingLionfang:'Пламенный клык льва',Silverdawn:'Серебряный рассвет',TorrentsOfSpring:'Вешнее половодье'})
Object.assign(names.set,{EpochalAdvent:'Эпохальное пришествие',EmpyreanSojourn:'Эмпирейское бытие'})
const travelerLabels={TravelerAnemo:'Анемо',TravelerGeo:'Гео',TravelerElectro:'Электро',TravelerDendro:'Дендро',TravelerHydro:'Гидро',TravelerPyro:'Пиро',TravelerCryo:'Крио'}
const travelerAlias=/^Traveler(?:(?:Anemo|Geo|Electro|Dendro|Hydro|Pyro|Cryo))?[FM]?$/
// GOOD stores a single physical Traveler's gear under generic, gendered or elemental keys.
const sameUiGearOwner=(a,b)=>typeof a==='string'&&a.length>0&&typeof b==='string'&&b.length>0&&
 (a===b||travelerAlias.test(a)&&travelerAlias.test(b))
for(const [key,element] of Object.entries(travelerLabels)) names.char[key]='Путешественник · '+element
// Only a validated native receipt, not the imported character or selected role,
// proves that a team was actually calculated under the Traveler training policy.
const travelerTrainingNotice='Симуляция: C6, базовые таланты 9/9/9, открыто 7 элементов, включены сюжетные бонусы. Инвентарь не изменён.'
function uiTravelerTraining(t){
 if(!t||typeof t.character!=='string'||!Object.hasOwn(travelerLabels,t.character)||t.constellation!==6||t.unlockedElements!==7||
    !Array.isArray(t.baseTalents)||t.baseTalents.length!==3||![0,1,2].every(i=>t.baseTalents[i]===9)||
    !Array.isArray(t.storyRewards)||t.storyRewards.length!==3||!['sumeru','skirk','true-moon'].every(id=>t.storyRewards.includes(id)))return null
 const w=t.weapon,weapon=w&&typeof w.key==='string'&&/^[A-Za-z][A-Za-z0-9]{0,79}$/.test(w.key)&&Number.isInteger(w.level)&&w.level>=1&&w.level<=90&&Number.isInteger(w.refinement)&&w.refinement>=1&&w.refinement<=5?{key:w.key,level:w.level,refinement:w.refinement}:null
 return {character:t.character,constellation:6,baseTalents:[9,9,9],unlockedElements:7,storyRewards:['sumeru','skirk','true-moon'],...(weapon?{weapon}:{})}
}
function showsTravelerTraining(sim,k){
 return sim?.supported===true&&sim.method==='gcsim'&&sim.travelerTraining?.character===k&&!!uiTravelerTraining(sim.travelerTraining)
}
function travelerSummaryBadge(sim,k){
 if(!showsTravelerTraining(sim,k))return null
 const badge=el('span','Модель C6','conditional-badge traveler-training-badge')
 badge.title=travelerTrainingNotice;badge.setAttribute('aria-label',travelerTrainingNotice)
 return badge
}
const nameOf = (k) => label(names.char,k)
// Search the names players actually use as well as the exact GOOD key.
 // Current official names: https://genshin.hoyoverse.com/en/news/detail/168359
const characterSearchAliases=Object.freeze({
 Anastasya:'Tsaritsa Anastasia Anastasiya Cryo Archon Крио Архонт',
 YumemizukiMizuki:'Юмэмидзуки Мидзуки',
 ...Object.fromEntries(Object.entries(travelerLabels).map(([k,ru])=>[k,k.slice(8)+' Traveler '+ru+' Путешественник']))
})
const searchNameOf=k=>nameOf(k)+' '+(globalThis.GO_TEAM_I18N?.toEnglish?.(nameOf(k))??nameOf(k))+' '+k+' '+(characterSearchAliases[k]??'')
const iconMap=globalThis.GO_TEAM_ICONS||{}
function portraitAsset(k){
 if(!travelerAlias.test(k??''))return iconMap.char?.[k]||null
 const explicit=typeof k==='string'&&/[FM]$/.test(k)?k.slice(-1):null
 const fromRow=inventory?.characters?.find(x=>travelerAlias.test(x.key)&&/[FM]$/.test(x.key))?.key.slice(-1)
 const fallback=explicit??(inventory?.dbMeta?.gender==='M'||!inventory?.dbMeta?.gender&&fromRow==='M'?'M':'F')
 return iconMap.char?.[k]||iconMap.char?.[k+fallback]||iconMap.char?.['Traveler'+fallback]||null
}
function assetBadge(asset,kind,title,fallback='·',rank){
 const box=el('span',null,'asset-icon asset-'+kind), text=el('span',fallback,'asset-placeholder')
 box.title=title;box.setAttribute('aria-hidden','true');box.append(text)
 if(Number.isInteger(rank)&&rank>=1&&rank<=5)box.dataset.rarity=rank
 if(typeof asset!=='string'||!/^[A-Za-z0-9_][A-Za-z0-9_.-]+\.(png|webp|jpg)$/.test(asset)||asset.includes('..'))return box
 const img=el('img');img.alt='';img.decoding='async';img.loading='lazy';img.dataset.kind=kind
 // Keep the placeholder visible until the image really loads. A temporary
 // loopback outage (e.g. during a restart) must not permanently remove icons.
 const url='./media/'+asset,retryDelays=[300,1000,3000,7000]
 let retry=0,timer=null
 img.addEventListener('load',()=>{
  if(timer!==null){clearTimeout(timer);timer=null}
  box.classList.add('with-image')
 })
 img.addEventListener('error',()=>{
  box.classList.remove('with-image')
  if(timer!==null)return
  if(retry>=retryDelays.length){img.remove();return}
  const delay=retryDelays[retry++]
  timer=setTimeout(()=>{
   timer=null
   if(img.isConnected)img.src=url+'?icon-retry='+retry
  },delay)
 })
 box.append(img);img.src=url
 return box
}
const portrait=k=>assetBadge(portraitAsset(k),'portrait',nameOf(k),k?nameOf(k).slice(0,1):'·')
const person=(k,tag='strong',cls='')=>{
 const row=el('span',null,'visual-person '+cls)
 row.append(portrait(k),el(tag,nameOf(k)))
 return row
}
function weaponIcon(w){
 const key=w?.key||w?.name
 return assetBadge((Number(w?.ascension)>=2?iconMap.awaken?.[key]:undefined)||iconMap.weapon?.[key],'weapon',label(names.weapon,key),'ОР',Number(w?.rarity))
}
function relicIcon(set,slot,rank){
 return assetBadge(iconMap.set?.[set]?.[slot],'relic',label(slots,slot)+(set?' · '+label(names.set,set):''),label(slots,slot).slice(0,1),Number(rank))
}
function portraitSelect(select){
 const node=el('span',null,'visual-select')
 select.before(node);node.append(el('span',null,'selected-portrait'),select);return node.firstChild
}
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const embedded = window.parent !== window
let caps=null, inventory=null, running=null, generation=0, lastResults=null, customNext=null
let activeResultRole='main',activeResultMetric='average'
let localInventoryBusy=!embedded&&isLocal, comparisonRunning=false, activeComparisonQueue=null
const comparisonSlots={A:null,B:null},comparisonPlans={A:null,B:null},comparisonQueuedResults=new Map()
let comparisonProgress=''
const liveReplays=new Set(), guideReplays=new Set(), resultReplays=new Set(), enemyChoices=new Map(), manualDrafts=new Map(), manualChoices=new Set()
let automaticMode='search'
let activeJobId=null
function applyEnemyDefault(){
 const k=$('carry').value
 $('freezable').value=String(enemyChoices.get(k)??true)
}
function revokeJob(jobId){
 if(!jobId)return
 fetch('/api/team-optimizer/jobs/'+encodeURIComponent(jobId),{method:'DELETE',keepalive:true}).catch(()=>{})
}
function stopSearch(){
 const id=activeJobId
 activeJobId=null;running?.abort();revokeJob(id)
}
// Role/metric rerenders remove result cards, not the separate form guide.
function abortResultReplays(){for(const c of resultReplays)c.abort()}
function prettySeconds(seconds){
 if(!Number.isFinite(seconds))return '—'
 return seconds<60?Math.ceil(seconds)+' с':Math.floor(seconds/60)+' мин '+Math.ceil(seconds%60)+' с'
}
function renderJob(j){
 const panel=$('job-progress'), bar=$('job-bar')
 panel.hidden=false
 $('job-stage').textContent=j.label||(j.state==='done'?'Готово':'Подготовка')
 $('job-count').textContent=j.total>0?fmt(j.done)+' / '+fmt(j.total):''
 if(j.total>0){bar.max=j.total;bar.value=j.done}
 else bar.removeAttribute('value')
 const estimate=j.state==='done'?'Завершено':Number.isFinite(j.searchRemaining)?'Примерно '+prettySeconds(j.searchRemaining)+' до конца':
    Number.isFinite(j.stageRemaining)?'Примерно '+prettySeconds(j.stageRemaining)+' до конца этапа':'Время уточняется…'
 $('job-eta').textContent=estimate
 $('job-elapsed').textContent=Number.isFinite(j.elapsed)?'Прошло '+prettySeconds(j.elapsed):''
}
// Legacy/unreadable code identities may work in this tab, never restore their scores after reload.
const unversionedTab='unversioned-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
let scoreServiceChanged=false
const historyRevision=()=>/^[a-f0-9]{64}$/.test(caps?.historyRevision)?caps.historyRevision:null
// A running tab cannot adopt a new scorer under its old history revision.
// Keep the existing upgrade notice visible even when other form status text
// changes, and disable all score-entry controls until the page is refreshed.
function markScoreServiceChanged(){
 if(!scoreServiceChanged){scoreServiceChanged=true;clearResult()}
 const notice=$('server-upgrade')
 if(notice){notice.hidden=false;notice.textContent='Версия оптимизатора изменилась. Обнови страницу.'}
 $('job-progress').hidden=true
 refreshSearchState();renderCrossProfileComparison()
 status('Версия оптимизатора изменилась. Обнови страницу.',true)
}
async function scoreFetch(url,opts={}){
 const revision=historyRevision()
 const res=await fetch(url,revision?{...opts,headers:{...opts.headers,'X-Optimizer-History-Revision':revision}}:opts)
 const served=res.headers.get('X-Optimizer-History-Revision')
 if((revision||served)&&(res.ok||res.status===409)&&served!==revision){
  markScoreServiceChanged()
  throw Error('Версия оптимизатора изменилась. Обнови страницу.')
 }
 return res
}
async function searchWithJob(body,signal,g){
 const cancelled=()=>signal.aborted||g!==generation
 const checkCancelled=()=>{if(cancelled())throw new DOMException('Поиск отменён.','AbortError')}
 const states=new Set(['queued','running','done','error','cancelled']),terminal=new Set(['done','error','cancelled'])
 const read=async(response,message)=>{
  if(!response.headers.get('content-type')?.includes('json'))throw Error(message)
  try{return await response.json()}catch{throw Error(message)}
 }
 const failMessage=(row,fallback)=>typeof row?.error==='string'&&row.error.trim()?row.error:fallback
 checkCancelled()
 let id=null,lastState=null,registered=false
 try{
  // Keep the initial POST alive so even a superseded request can revoke the
  // precise job ID it created before the client received its response.
  const start=await scoreFetch('/api/team-optimizer/jobs',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body)})
  let s=await read(start,'Локальный сервер прогресса не ответил.')
  if(typeof s?.id==='string'&&s.id.trim()&&s.id.length<=128)id=s.id
  checkCancelled()
  if(!start.ok)throw Error(failMessage(s,'Не удалось начать поиск.'))
  if(!id)throw Error('Поиск не вернул идентификатор.')
  activeJobId=id;registered=true
  for(;;){
   checkCancelled()
   // A foreign terminal response must not render or suppress cleanup of our
   // original running job. Only the last validated state can end that job.
   if(!s||typeof s!=='object'||Array.isArray(s)||s.id!==id||!states.has(s.state))
    throw Error('Сервер вернул некорректный идентификатор или статус расчёта.')
   lastState=s.state
   if(lastState==='done'&&(!s.result||typeof s.result!=='object'||Array.isArray(s.result)))throw Error('Расчёт завершён без результата.')
   renderJob(s)
   if(lastState==='done')return s.result
   if(lastState==='error')throw Error(failMessage(s,'Поиск завершился ошибкой.'))
   if(lastState==='cancelled')throw new DOMException('Поиск отменён.','AbortError')
   await new Promise(resolve=>setTimeout(resolve,450))
   checkCancelled()
   const req=await scoreFetch('/api/team-optimizer/jobs/'+encodeURIComponent(id),{cache:'no-store',signal})
   s=await read(req,'Не удалось получить прогресс локального поиска.')
   checkCancelled()
   if(!req.ok)throw Error(failMessage(s,'Поиск больше недоступен.'))
  }
 }finally{
  if(id){
   // stopSearch already revokes a registered job and clears its ID. An
   // unregistered late POST must revoke its own ID but never clear a newer job.
   if(!registered){if(!terminal.has(lastState))revokeJob(id)}
   else if(activeJobId===id){activeJobId=null;if(!terminal.has(lastState))revokeJob(id)}
  }
 }
}
const locks=[], carryPortrait=$('carry-portrait'), lockPortraits=[]
for (let i=0;i<3;i++) {
  const l=el('label','Слот '+(i+2)),s=el('select');s.id='lock-'+i;s.disabled=true
  l.append(s);$('locks').append(l);locks.push(s);lockPortraits.push(portraitSelect(s))
}
const excludedKeys=()=>Array.from($('excluded').selectedOptions,o=>o.value)
const pinnedKeys=()=>new Set([$('carry').value,...locks.map(s=>s.value)].filter(Boolean))
const folded=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е')
function setExcluded(key,checked){
 const select=$('excluded'), option=Array.from(select.options).find(o=>o.value===key)
 if(!option||option.disabled||checked&&pinnedKeys().has(key)||option.selected===checked)return false
 option.selected=checked;select.dispatchEvent(new Event('change',{bubbles:true}));return true
}
function renderExclusions(){
 const box=$('team-exclusions'), chips=$('excluded-pictures'), count=$('excluded-count'), clear=$('excluded-clear')
 box.hidden=!inventory
 const selected=excludedKeys(), picked=new Set(selected)
 count.hidden=!selected.length;count.textContent=selected.length;clear.hidden=!selected.length
 if(!box.open)return
 chips.replaceChildren(...selected.map(key=>{
  const chip=el('button',null,'excluded-chip excluded-remove');chip.type='button';chip.setAttribute('aria-label','Вернуть в подбор: '+nameOf(key))
  chip.append(person(key,'span'),el('span','×','exclude-x'));chip.lastChild.setAttribute('aria-hidden','true')
  chip.onclick=()=>{if(setExcluded(key,false))$('excluded-search').focus({preventScroll:true})}
  return chip
 }))
 chips.hidden=!selected.length
 const search=folded($('excluded-search').value.trim()), list=$('excluded-list'), top=list.scrollTop
 list.replaceChildren()
 const fixed=pinnedKeys()
 for(const key of charKeys()){
  if(search&&!folded(searchNameOf(key)).includes(search))continue
  const labelBox=el('label',null,'exclusion-option'), input=el('input')
  input.type='checkbox';input.value=key;input.checked=picked.has(key);input.disabled=fixed.has(key)
  if(input.disabled){labelBox.classList.add('pinned');labelBox.title='Уже выбран в составе'}
  input.addEventListener('change',()=>{
   if(setExcluded(key,input.checked))Array.from(list.querySelectorAll('input')).find(x=>x.value===key)?.focus({preventScroll:true})
  })
  labelBox.append(input,person(key,'span'));list.append(labelBox)
 }
 if(!list.childElementCount)list.append(el('span','Ничего не найдено','muted'))
 list.scrollTop=top
}
$('team-exclusions').addEventListener('toggle',renderExclusions)
$('excluded-search').addEventListener('input',renderExclusions)
$('excluded-search').addEventListener('keydown',event=>{if(event.key==='Enter')event.preventDefault()})
$('excluded-clear').onclick=()=>{
 const select=$('excluded');for(const o of select.selectedOptions ? Array.from(select.selectedOptions) : [])o.selected=false
 select.dispatchEvent(new Event('change',{bubbles:true}));$('excluded-search').focus({preventScroll:true})
}
const carryTrigger=$('carry-trigger'),carryPicker=$('carry-picker'),carryFilter=$('carry-filter'),carryChoiceGrid=$('carry-choice-grid')
function paintPortraitChoices(grid,menu,query,pick,kindFor){
 const q=folded(query.trim())
 const top=grid.scrollTop
 grid.replaceChildren()
 for(const o of menu.options){
  const key=o.value
  if(!key||o.disabled||q&&!folded(searchNameOf(key)).includes(q))continue
  const b=el('button',null,'portrait-choice');b.type='button'
  b.setAttribute('aria-pressed',String(o.selected));b.append(portrait(key),el('span',nameOf(key)))
  const kind=kindFor?.(key)
  if(kind)b.append(el('small',kind,'carry-choice-kind'))
  b.onclick=()=>pick(key);b.dataset.character=key;grid.append(b)
 }
 if(!grid.childElementCount)grid.append(el('span',q?'Нет совпадений. Попробуй другое имя.':'Нет подходящих персонажей.','note'))
 grid.scrollTop=top
}
function pickCarry(key){
 const menu=$('carry')
 if(menu.disabled||!Array.from(menu.options).some(o=>o.value===key&&!o.disabled))return
 carryPicker.close()
 if(menu.value!==key){
  menu.value=key
  menu.dispatchEvent(new Event('change',{bubbles:true}))
 }
}
function renderCarryChoices(){
 paintPortraitChoices(carryChoiceGrid,$('carry'),carryFilter.value,pickCarry,key=>{
  const mode=carryMode(key)
  return mode==='manual'?'Своя ротация':mode==='conditional'?'Условные ротации':mode==='unavailable'&&caps?'Нет модели':''
 })
}
carryTrigger.onclick=()=>{
 if(carryTrigger.disabled||carryPicker.open)return
 carryFilter.value='';renderCarryChoices()
 carryPicker.showModal()
 carryTrigger.setAttribute('aria-expanded','true')
 const selected=carryChoiceGrid.querySelector('[aria-pressed="true"]')
 if(selected)selected.scrollIntoView({block:'nearest'})
 carryFilter.focus({preventScroll:true})
}
$('carry-close').onclick=()=>carryPicker.close()
carryPicker.addEventListener('close',()=>{
 if(carryPicker.open)return
 carryTrigger.setAttribute('aria-expanded','false')
 carryFilter.value='';carryChoiceGrid.replaceChildren()
 if(!carryTrigger.disabled)carryTrigger.focus({preventScroll:true})
})
carryPicker.addEventListener('keydown',event=>{
 if(!event.isComposing&&event.key==='Escape'&&carryPicker.open){event.preventDefault();carryPicker.close()}
})
carryPicker.addEventListener('click',event=>{
 if(event.target!==carryPicker)return
 const {left,right,top,bottom}=carryPicker.getBoundingClientRect()
 if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)carryPicker.close()
})
carryFilter.addEventListener('input',()=>{carryChoiceGrid.scrollTop=0;renderCarryChoices()})
carryFilter.addEventListener('keydown',event=>{
 if(event.isComposing||!['Enter','ArrowDown'].includes(event.key))return
 event.preventDefault()
 const matches=carryChoiceGrid.querySelectorAll('button[data-character]')
 if(event.key==='Enter'&&matches.length===1)matches[0].click()
 else matches[0]?.focus()
})
function refreshVisualSelectors(){
 const carry=$('carry'),key=carry.value
 carryPortrait.replaceChildren(portrait(key))
 $('carry-current').textContent=key?nameOf(key):inventory?'Нет доступных героев':'Сначала загрузи инвентарь'
 carryTrigger.disabled=carry.disabled||!Array.from(carry.options).some(o=>o.value&&!o.disabled)
 if(carryPicker.open&&carryTrigger.disabled)carryPicker.close()
 else if(carryPicker.open)renderCarryChoices()
 lockPortraits.forEach((node,i)=>node.replaceChildren(portrait(locks[i].value)))
 $('portrait-picker').hidden=!inventory
 renderExclusions()
 if($('portrait-picker').open)refreshRoster()
}
function refreshRoster(){
 const key=$('portrait-target').value, menu=key==='carry'?$('carry'):locks[Number(key)]
 paintPortraitChoices($('portrait-grid'),menu,$('portrait-search').value,value=>{
  menu.value=value
  menu.dispatchEvent(new Event('change',{bubbles:true}))
  $('portrait-picker').open=false;$('portrait-picker').querySelector('summary')?.focus()
 })
}
$('portrait-target').addEventListener('change',refreshRoster)
$('portrait-search').addEventListener('input',refreshRoster)
$('portrait-picker').addEventListener('toggle',()=>{if($('portrait-picker').open)refreshRoster()})
function status(s,bad=false,protectedText=[]){
 const node=$('status'),text=String(s??''),names=[...new Set(protectedText.filter(x=>typeof x==='string'&&x))].sort((a,b)=>b.length-a.length)
 if(!names.length)node.textContent=text
 else{
  const parts=[];let offset=0
  while(offset<text.length){
   let next=-1,chosen=null
   for(const name of names){const i=text.indexOf(name,offset);if(i>=0&&(next<0||i<next)){next=i;chosen=name}}
   if(!chosen){parts.push(document.createTextNode(text.slice(offset)));break}
   if(next>offset)parts.push(document.createTextNode(text.slice(offset,next)))
   const raw=el('span',chosen);raw.setAttribute('data-i18n-skip','');parts.push(raw);offset=next+chosen.length
  }
  node.replaceChildren(...parts)
 }
 node.classList.toggle('error',bad)
}
// Exact result cache: fast tab-local fallback plus verified project-folder history; never persist the GOOD inventory as history.
function createTeamTabResultCache({
 maxEntries=24,maxBytes=16*1024*1024,maxEntryBytes=8*1024*1024,projectHistory=null
}={}){
 const items=new Map()
 let rev=0,bytes=0,recentSerial=0,scope=null,replaying=false
 // Browser tab lifetime only. Keep at most five exact inventory scopes (four
 // GO slots plus standalone), under the original aggregate storage budget.
 const slot='go-team-result-history-v2', maxStoredChars=1_400_000,maxStoredScopes=5,strictSuffix='|native-round-proof-v1'
 let volatileSnapshot=null // Preserves bounded session history if browser storage is disabled or full.
 function readStoredScopes(){
  try{
   const raw=volatileSnapshot??sessionStorage.getItem(slot)
   if(!raw||raw.length>maxStoredChars+256)return []
   const snapshot=JSON.parse(raw)
   const scopes=[snapshot,...(Array.isArray(snapshot?.scopes)?snapshot.scopes.slice(0,maxStoredScopes-1):[])],seen=new Set()
   return scopes.flatMap(value=>{
    if(typeof value?.scope!=='string'||!(/^[a-f0-9]{64}$/).test(value.scope)||
       !Array.isArray(value.rows)||!value.rows.length||seen.has(value.scope))return []
    seen.add(value.scope)
    return [{scope:value.scope,rows:value.rows.slice(0,5)}]
   })
  }catch{return []}
 }
 function restoredProofBuild(build,out,good){
  const strict=out.meta?.nativeRoundProof
  // Strict live measurements must refer to the submitted physical inventory.
  // Re-check archived gear against the same bound GOOD before rendering; old
  // score-only rows and legacy engines retain their existing shape contract.
  if(!historyPhysicalRowsValid(out,strict===true?good:undefined))return null
  if(strict===false)return build.endsWith(strictSuffix)?null:build
  // Old compact snapshots can lack the contract entirely. Keep them on disk
  // but do not claim they belong to either proof mode.
  if(strict!==true)return null
  if(!completeTeamResultProof(out)||!completeTeamResultProof(out,true)&&!historyConditionalRows(out).length)return null
  return build.endsWith(strictSuffix)?build:build+strictSuffix
 }
 function persist(diskKeys=[],migrationKeys=[]){
  if(!scope||replaying)return
  try{
   const rows=[],durable=[],migration=[],requested=new Set(diskKeys),migrateRequested=new Set(migrationKeys)
   let chars=0
   for(const [id,item] of [...items].sort((a,b)=>(b[1].recent?.serial||0)-(a[1].recent?.serial||0))){
    if(!item.recent)continue
    const parsed=decodeRecentKey(id)
    if(!parsed)continue
    const data=[parsed.build,parsed.settings,item.value,item.recent.pins]
    // Never re-upload hydrated/stale rows from other tabs. Only a newly measured
    // row or a checked session-only migration goes to the atomic server merge.
    if(requested.has(id)&&durable.length<5)durable.push(data)
    else if(migrateRequested.has(id)&&migration.length<5)migration.push(data)
    if(rows.length>=5)continue
    const row=JSON.stringify(data)
    if(row.length+chars>maxStoredChars)continue
    rows.push(row);chars+=row.length+1
   }
   if(projectHistory?.available()){
    if(durable.length)void projectHistory.write(scope,durable)
    if(migration.length&&typeof projectHistory.migrate==='function')void projectHistory.migrate(scope,migration)
   }
   // A passive insert-only migration must not overwrite the browser's fallback
   // snapshot: the disk may already be full of older archived entries.
   if(!requested.size&&migrateRequested.size)return
   // Preserve previous scopes without ever loading their rows into this
   // inventory. The root stays readable by the earlier single-scope writer.
   if(!rows.length)return
   const active='{"scope":'+JSON.stringify(scope)+',"rows":['+rows.join(',')+']'
   const other=[]
   let total=active.length+',"scopes":[]}'.length
   for(const previous of readStoredScopes()){
    if(previous.scope===scope||other.length>=maxStoredScopes-1)continue
    const encoded=[]
    const prefix='{"scope":'+JSON.stringify(previous.scope)+',"rows":['
    let size=prefix.length+2+Number(other.length>0)
    for(const old of previous.rows){
     const row=JSON.stringify(old),weight=row.length+Number(encoded.length>0)
     if(total+size+weight>maxStoredChars)continue
     encoded.push(row);size+=weight
    }
    if(encoded.length){other.push(prefix+encoded.join(',')+']}');total+=size}
   }
   volatileSnapshot=active+(other.length?',"scopes":['+other.join(',')+']':'')+'}'
   sessionStorage.setItem(slot,volatileSnapshot)
  }catch{/* Storage disabled or full: in-memory history still works. */}
 }
 async function bindInventory(good,profile='standalone'){
  // Never restore a saved GO calculation from a bridge that cannot identify
  // its active database. Local-file mode has its own independent namespace.
  if(!profile)return false
  // Preserve array order exactly as submitted: tie-breaking in the bounded
  // gear search can depend on it even for unique physical IDs. Old unordered
  // scopes stay in storage and must never be adopted as current computations.
  const revision=rev
  try{
   // A cold profile import may finish before server capabilities. Don't read
   // or bind a project history until its verified engine revision is known.
   if(projectHistory)await projectHistory.ready()
   if(rev!==revision)return false
   // Hash the full exact ordered snapshot; only its hash goes to the history API.
   const canonical=JSON.stringify(['solver-input-order-v1',profile,good])
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical))
   if(rev!==revision)return false
   const boundScope=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
   scope=boundScope
   const disk=projectHistory?.available()?await projectHistory.read(boundScope):null
   if(rev!==revision||scope!==boundScope)return false
   const pendingKeys=new Set(items.keys())
   const snap=readStoredScopes().find(entry=>entry.scope===boundScope)
   // Project rows win exact duplicate keys; session-only rows are valid fallback.
   // Preserve older build identities without adopting them as current scores.
   const chosen=[],seen=new Set(pendingKeys)
   let restoreCount=0;const migrationKeys=[]
   for(const [rows,fromSession] of [[disk??[],false],[snap?.rows??[],true]]){
    for(const row of rows){
     try{
      if(!Array.isArray(row)||row.length!==4)continue
      const [build,settings,out,pins]=row
      if(typeof build!=='string'||!settings||typeof settings!=='object'||typeof settings.carry!=='string'||Object.hasOwn(settings,'inventory')||!validTeamSearchResponse(out))continue
      const adoptedBuild=restoredProofBuild(build,out,good)
      if(!adoptedBuild)continue
      // Older compact rows dropped the filter from meta while retaining it in
      // their exact request key. Restore that known setting for guide replays;
      // an explicitly contradictory value cannot describe this calculation.
      const filter=settings.artifactLevelFilter
      if(filter!==undefined&&typeof filter!=='boolean'||
         out.meta.artifactLevelFilter!==undefined&&out.meta.artifactLevelFilter!==(filter!==false))continue
      const restored=out.meta.artifactLevelFilter===undefined&&typeof filter==='boolean'?
       {...out,meta:{...out.meta,artifactLevelFilter:filter}}:out
      const id=key({...settings,inventory:true},adoptedBuild)
      if(!id||seen.has(id))continue
      seen.add(id);chosen.push({id,settings,out:restored,pins,fromSession})
     }catch{/* Malformed archived entry never blocks other verified results. */}
    }
   }
   replaying=true
   try{
    for(const entry of chosen.slice(0,10).reverse()){
     try{if(remember(entry.id,entry.out,entry.settings.objective,entry.pins)){restoreCount++;if(entry.fromSession)migrationKeys.push(entry.id)}}catch{}
    }
    // Any results already produced in this binding stay newer than hydration.
    for(const id of pendingKeys){const item=items.get(id);if(item?.recent)item.recent.serial=++recentSerial}
   }finally{replaying=false}
   // Migrate only checked session rows if the durable file was successfully read.
   // A failed read does not silently overwrite an unknown file.
   const writeKeys=[...pendingKeys],insertKeys=Array.isArray(disk)?migrationKeys:[]
   if(writeKeys.length||insertKeys.length)persist(writeKeys,insertKeys)
   return restoreCount>0
  }catch{return false}
 }
 const drop=key=>{
  const item=items.get(key)
  if(!item)return
  bytes-=item.bytes;items.delete(key)
 }
 function beginInventory(){rev++;scope=null;items.clear();bytes=0}
 function canonical(value){
  if(Array.isArray(value))return value.map(canonical)
  if(value&&typeof value==='object'){
   return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]))
  }
  return value
 }
 function key(body,build=''){
  if(!body?.carry||!body.inventory)return null
  const {inventory,...opts}=body
  if(Array.isArray(opts.excluded))opts.excluded=[...new Set(opts.excluded)].sort()
  return JSON.stringify([rev,build,canonical(opts)])
 }
 // Bound cost without stringify/clone/UTF-8 allocation. Includes conservative
 // per-object and property overhead; 6 bytes/code unit covers JSON escaping.
 function estimate(value,limit){
  let count=0
  const visit=(x,depth)=>{
   if(depth>40||count>limit)return false
   if(typeof x==='string')count+=24+6*x.length
   else if(x===null||x===undefined||typeof x==='boolean'||typeof x==='number')count+=20
   else if(Array.isArray(x)){
    count+=48+8*x.length
    if(count>limit)return false
    for(const child of x)if(!visit(child,depth+1))return false
   }else if(typeof x==='object'){
    count+=72
    for(const k in x)if(Object.hasOwn(x,k)){
     count+=16+6*k.length
     if(!visit(x[k],depth+1))return false
    }
   }else return false
   return count<=limit
  }
  return visit(value,0)?count:Infinity
 }
 function read(id){
  const item=items.get(id)
  if(!item)return null
  items.delete(id);items.set(id,item)
  return item.value
 }
 // Large API responses retain native traces for live inspection. History only
 // needs the actor IDs, real rotations, equipped pieces, validated numbers
 // and target settings needed to interpret them. Never derive new DPS here.
 // A live result/export keeps the full per-loadout rotation coverage ledger.
 // Stored history needs the coverage counts, not thousands of physical item
 // IDs/profile hashes. Summarize only at the history projection boundary.
 function historySweepSummary(sweep){
  if(!sweep||typeof sweep!=='object'||Array.isArray(sweep))return undefined
  const fields=['rosters','loadouts','profiles','reused96','reused24','reusedFailed24','enumerationErrors',
   'screened','screenFailed','confirmAttempts','confirmed','confirmFailed','resourceBlocked','lateLoadouts']
  const summary={}
  if(['unavailable','no-verified-loadouts','partial','complete'].includes(sweep.status))summary.status=sweep.status
  for(const key of fields)if(Number.isSafeInteger(sweep[key])&&sweep[key]>=0)summary[key]=sweep[key]
  return Object.keys(summary).length?summary:undefined
 }
 function compactHistory(out,withDetail=false,withAlternatives=true){
  const pick=(o,keys)=>Object.fromEntries(keys.flatMap(k=>o?.[k]===undefined?[]:[[k,o[k]]]))
  const rotation=r=>r&&pick(r,['id','baseId','label','description','body','source','sourceUrl','sourceAuthor','author','distance','mode','kind','generated','members','steps','instructions','active','carryRole','sourceProfile','requiresConstellations','requiredConstellations','conditional','unmetConstellations','intendedSourceValid'])
  const compactSim=s=>s&&({...pick(s,['supported','reasonCode','reason','method','dps','damage','rounds','iterations','duration','seed','profileId','targetLevel','targetResistance','memberDps','burstCasts','sampleBurstVariants','roundProof','tailWaitPolicy']),
   ...(s.travelerTraining&&showsTravelerTraining(s,s.travelerTraining.character)?{travelerTraining:uiTravelerTraining(s.travelerTraining)}:{}),
   cumulativePeak:pick(s.cumulativePeak,['dps','atSeconds','fromSeconds','stepSeconds']),rotation:rotation(s.rotation),
   ...(withDetail&&s.detail?.version===1&&s.detail.ensemble?.scope==='ensemble'?
     {detail:{version:1,ensemble:s.detail.ensemble,sample:null}}:{})})
  const weapon=w=>w&&typeof w==='object'?pick(w,['id','key','name','ascension','refinement','level','rarity','location']):w
  const artifact=a=>a&&typeof a==='object'?pick(a,['id','setKey','slotKey','mainStatKey','rarity','level','substats','totalRolls','unactivatedSubstats','location']):a
  const projectGear=g=>({...pick(g,['weaponId','artifactIds','uncreditedSet']),weapon:weapon(g.weapon),
   artifacts:Array.isArray(g.artifacts)?g.artifacts.map(artifact):Object.fromEntries(Object.entries(g.artifacts||{}).map(([k,a])=>[k,artifact(a)]))})
  // Alternatives already came from paired, strict same-build server measurements.
  // Their compact transport is independent of heavyweight native trace/detail.
  function packAlternatives(r){
   const all=list(r.alternatives),alternates=withAlternatives?all.slice(0,4).map(a=>({
    ...pick(a,['id','baseId','label','kind','generated','body','source','sourceAuthor','author','description','steps','instructions','members','dps','duration','difference','peakDifference',
     'sampleBurstVariants','rankedCarryRole','highestDpsCharacter','selectedCharacterDps','highestCharacterDps','memberDps']),
    ...(a.cumulativePeak===null?{cumulativePeak:null}:a.cumulativePeak?{cumulativePeak:pick(a.cumulativePeak,['dps','atSeconds','fromSeconds','stepSeconds'])}:{})
   })):[]
   const omitted=(Number.isSafeInteger(r.historyAlternativesOmitted)&&r.historyAlternativesOmitted>0?r.historyAlternativesOmitted:0)+all.length-alternates.length
   return {...(alternates.length?{alternatives:alternates}:{}),...(Number.isSafeInteger(omitted)&&omitted>0?{historyAlternativesOmitted:omitted}:{})}
  }
  const row=r=>({...packAlternatives(r),...pick(r,['members','historyRosterOrder','displayObjective','specialLabel','gearSource','offSetUpgrade','carryRole','rankedCarryRole','highestDpsCharacter','selectedCharacterDps','highestCharacterDps']),
   rotation:rotation(r.rotation),simulation:compactSim(r.simulation),assignments:Object.fromEntries(Object.entries(r.assignments||{}).filter(([,g])=>g).map(([k,g])=>[k,projectGear(g)])),
   ...(r.simplerRotation?{simplerRotation:{...pick(r.simplerRotation,['easeReason']),rotation:rotation(r.simplerRotation.rotation),simulation:compactSim(r.simplerRotation.simulation)}}:{})})
  const pack=r=>({...row(r),...(r.metricLeaders?{metricLeaders:Object.fromEntries(Object.entries(r.metricLeaders).map(([k,a])=>[k,row(a)]))}:{})})
  const conditional=r=>({...row(r),conditional:true,intendedSourceValid:false,
   requiredConstellations:r.requiredConstellations,unmetConstellations:r.unmetConstellations,simulation:{supported:false,conditional:true,intendedSourceValid:false,reasonCode:r.simulation.reasonCode,requiredConstellations:r.requiredConstellations,unmetConstellations:r.unmetConstellations,
    diagnostic:compactSim(r.simulation?.diagnostic)}})
  const finalRotationSweep=historySweepSummary(out.meta?.finalRotationSweep),conditionalHistory=Array.isArray(out.conditionalResults)?historyConditionalRows(out):[]
  return {results:out.results.map(pack),additionalResults:list(out.additionalResults).map(pack),...(Array.isArray(out.otherCarryResults)?{otherCarryResults:out.otherCarryResults.map(pack)}:{}),...(conditionalHistory.length?{conditionalResults:conditionalHistory.map(conditional)}:{}),
   meta:{...pick(out.meta,['objective','rounds','targetLevel','targetResistance','freezable','artifactLevelFilter','teamCandidates','rostersConfirmed','searchContext','rvCalibration','rvCalibrations','nativeRoundProof','historyTopFive','roleTabsVersion','conditionalProfiles','conditionalComputed','conditionalScreened','conditionalConfirmAttempts','conditionalTruncated','conditionalUncomputed','historyConditionalOmitted']),
    ...(finalRotationSweep?{finalRotationSweep}:{}),historyCompact:true}}
 }
 function remember(id,out,objective,rawPins,{writeProject=true}={}){
  if(typeof id!=='string'||!Array.isArray(out?.results))return false
  const cleanRow=({metricLeaders,...row})=>row
  // Reuse the live ranking across both transport formats: normal rows and
  // additionalResults. Persist the other verified leader of retained rosters.
  const groups=rankedResultGroups(out),offGroups=rankedResultGroups(out,'other'), other=objective==='peak'?'average':'peak'
  const seen=new Set(),offSeen=new Set()
  function topFive(metric,groupsForRole=groups,roleSeen=seen){
   const rows=[],ranked=rankResultGroups(groupsForRole,metric).filter(g=>resultMetric(g.leaders[metric],metric)>0).slice(0,5)
   for(const g of ranked){
    if(roleSeen.has(g))continue
    roleSeen.add(g)
    const main=g.leaders[metric],altMetric=metric==='peak'?'average':'peak',alt=g.leaders[altMetric]
    const row={...cleanRow(main),historyRosterOrder:g.order}
    if(alt&&alt!==main&&resultMetric(alt,altMetric)>0&&variantKey(alt)!==variantKey(main))row.metricLeaders={[altMetric]:cleanRow(alt)}
    rows.push(row)
   }
   return rows
  }
  // The five highest peaks can belong to entirely different teams than the five
  // best averages. Retain the union once; each history view still displays five.
  const results=topFive(objective),otherCarryResults=[...topFive(objective,offGroups,offSeen),...topFive(other,offGroups,offSeen)],conditionalResults=Array.isArray(out.conditionalResults)?historyConditionalRows(out):[],first=results[0]??otherCarryResults[0]??conditionalResults[0]
  if(!first)return false
  const {finalRotationSweep:liveSweep,historyConditionalOmitted:previousOmitted,...otherMeta}=out.meta??{}
  const finalRotationSweep=historySweepSummary(liveSweep)
  // Keep strict measured diagnostics only; tell restored views exactly how many
  // visible conditional rows were not retained. Do not infer absent legacy counts.
  const oldOmitted=out.meta?.historyTopFive===true&&Number.isSafeInteger(previousOmitted)&&previousOmitted>0?previousOmitted:0
  const omitted=oldOmitted+(Array.isArray(out.conditionalResults)?Math.max(0,conditionalRows(out).length-conditionalResults.length):0)
  let cached={results,additionalResults:topFive(other),...(Array.isArray(out.otherCarryResults)?{otherCarryResults}:{}),...(conditionalResults.length?{conditionalResults}:{}),meta:{...otherMeta,...(finalRotationSweep?{finalRotationSweep}:{}),...(Number.isSafeInteger(omitted)&&omitted>0?{historyConditionalOmitted:omitted}:{}),historyTopFive:true},warnings:out.warnings}
  const team=Array.isArray(first.members)?first.members.slice(0,4).map(k=>typeof k==='string'?k:k?.key).filter(k=>typeof k==='string'&&k.length<=120):[]
  const scope=decodeRecentKey(id)
  const pins=Array.isArray(rawPins)&&rawPins.length===3&&rawPins.every(x=>typeof x==='string'&&x.length<=120)?rawPins.slice():null
  const recentBytes=id.length*6+240+(pins?.reduce((n,x)=>n+x.length*6+24,0)??0)+team.reduce((n,x)=>n+x.length*6+24,0)
  const limit=Math.min(maxEntryBytes,maxBytes)-recentBytes
  let size=estimate(cached,limit)+recentBytes
  if(!Number.isFinite(size)||size>500_000){
   // Keep useful ensemble charts with compact history only where they fit
   // the previous entry budget. The older score-only projection is always
   // the fallback, so analytics cannot displace a verified measurement.
   const compactWithDetail=compactHistory(cached,true)
   const detailedSize=estimate(compactWithDetail,limit)+recentBytes
   if(Number.isFinite(detailedSize)&&detailedSize<=500_000){cached=compactWithDetail;size=detailedSize}
   else{
    const compact=compactHistory(cached)
    const compactSize=estimate(compact,limit)+recentBytes
    if(Number.isFinite(compactSize)){cached=compact;size=compactSize}
    else{cached=compactHistory(cached,false,false);size=estimate(cached,limit)+recentBytes}
   }
  }
  if(!Number.isFinite(size)||maxEntries<1)return false
  drop(id)
  while(items.size&&(items.size>=maxEntries||bytes+size>maxBytes))drop(items.keys().next().value)
  const recentMeta=scope?{revision:scope.revision,build:scope.build,serial:++recentSerial,pins,team}:null
  items.set(id,{value:cached,bytes:size,recent:recentMeta});bytes+=size;persist(writeProject?[id]:[])
  return true
 }
// Recent metadata stays inside the existing bounded cache; never retain a
 // second response or a second copy of a custom script.
 function decodeRecentKey(id){
  try{
   const t=JSON.parse(id)
   return Array.isArray(t)&&t.length===3&&Number.isInteger(t[0])&&typeof t[1]==='string'&&t[2]&&typeof t[2]==='object'
    ?{revision:t[0],build:t[1],settings:t[2]}:null
  }catch{return null}
 }
 function recentScope(entry,build){
  return entry?.recent?.revision===rev&&entry.recent.build===build
 }
 function hasRecent(build=''){
  for(const entry of items.values())if(recentScope(entry,build))return true
  return false
 }
 function recent(build=''){
  return [...items].filter(([,item])=>recentScope(item,build))
   .sort((a,b)=>b[1].recent.serial-a[1].recent.serial).slice(0,5)
   .map(([id,item])=>{
    const {settings}=decodeRecentKey(id)
    return {id,settings,team:item.recent.team.slice()}
   })
 }
 function recentRequest(id,build=''){
  const entry=items.get(id)
  if(!recentScope(entry,build))return null
  return {settings:decodeRecentKey(id).settings,pins:entry.recent.pins?.slice()??null}
 }
 return {beginInventory,bindInventory,key,read,remember,hasRecent,recent,recentRequest,scopeId:()=>scope,flush:()=>projectHistory?.flush(scope)??Promise.resolve(null),stats:()=>({entries:items.size,bytes,revision:rev})}
}
// Team optimizer capability / no-op setting guards v1.
let teamCapabilitiesSettled=false,capabilitiesReady=Promise.resolve(),teamHistoryLoading=false,historyBindToken=0
function showProjectHistoryNote(scope,text){
 if(scope!==teamResultCache.scopeId())return
 let note=$('project-history-note')
 if(!note&&!text)return
 if(!note){note=el('p',null,'note warn');note.id='project-history-note';note.setAttribute('role','status');$('status').after(note)}
 note.textContent=text;note.hidden=!text
}
const projectHistory=createProjectHistoryClient({
 ready:()=>capabilitiesReady,revision:historyRevision,enabled:()=>!embedded&&isLocal&&caps?.projectHistory===true&&!scoreServiceChanged,
 onError:(scope,method,reason)=>{
  if(reason==='revision'){markScoreServiceChanged();return}
  showProjectHistoryNote(scope,method==='PUT'?'Не удалось сохранить историю в папке проекта. Результат доступен в этой вкладке.':'Не удалось прочитать историю из папки проекта. Используется история этой вкладки.')
 },onSuccess:(scope,method)=>{if(method==='PUT')showProjectHistoryNote(scope,'')}
})
const teamResultCache=createTeamTabResultCache({projectHistory})
let teamRenderedKey=null,teamPendingKey=null,teamActiveCarry=''
const teamCarryDrafts=new Map()
function saveTeamCarryDraft(carry){
 if(!inventory||!carry)return
 teamCarryDrafts.set(carry,{
  pins:locks.map(s=>s.value),excluded:excludedKeys(),automaticMode,custom:customNext?.carry===carry?customNext:null,
  fields:teamRecentFields.flatMap(([,id,type])=>{const node=$(id);return node?[[id,type==='boolean'?node.checked:node.value,type]]:[]}),
 })
}
function switchTeamCarryDraft(carry){
 if(!carry||carry===teamActiveCarry)return
 saveTeamCarryDraft(teamActiveCarry)
 const draft=teamCarryDrafts.get(carry)
 const excluded=draft?.excluded??excludedKeys()
 applyTeamRecentCarry(carry,excluded)
 automaticMode=draft?.automaticMode??'search'
 customNext=draft?.custom??null;showCustomNext()
 if(draft){
  for(const [id,value,type] of draft.fields){
   const node=$(id)
   if(type==='boolean'){if(!node.disabled)node.checked=value}
   else node.value=value
  }
 }else applyEnemyDefault()
 teamActiveCarry=carry
 applyTeamRecentPins(draft?.pins??[])
}
function teamCurrentKey(){
 const request=teamSearchRequest()
 return request?teamResultCache.key(request,teamRecentBuild()):null
}
function recoverPreviousTeamResult(){
 const key=teamCurrentKey()
 if(!key||key===teamRenderedKey||teamPendingKey||teamHistoryLoading)return false
 const saved=teamResultCache.read(key)
 if(!saved)return false
 teamRenderedKey=key
 render(saved)
 $('start').textContent='Пересчитать отряд'
 status(saved.meta?.historyCompact?'Восстановлены лучшие сборки и DPS. Подробности полного прогона доступны после пересчёта.':'Прошлый результат восстановлен.')
 return true
}
function changeTeamResultDraft(){
 if(typeof refreshGuideForm==='function')refreshGuideForm()
 if(!inventory)return
 const key=teamCurrentKey()
 if(key&&(key===teamRenderedKey||key===teamPendingKey))return
 if(teamRenderedKey||teamPendingKey){
  generation++
  if(typeof stopSearch==='function')stopSearch()
  else running?.abort()
  running=null;teamPendingKey=null;$('cancel').hidden=true;clearResult();refreshLocks()
 }
 recoverPreviousTeamResult()
}
function clearResult(){if(typeof artifactRerollUi!=='undefined')artifactRerollUi?.clear();for(const c of liveReplays)c.abort();if(teamRenderedKey)saveVisibleGoView(null);teamRenderedKey=null;$('start').textContent='Оптимизировать отряд';lastResults=null;$('results').replaceChildren();$('conditional-results').replaceChildren();$('conditional-section').hidden=true;$('result-ranking')?.remove();$('result-role-tabs')?.remove();$('results').removeAttribute('role');$('results').removeAttribute('aria-labelledby');$('result-area').hidden=true;$('save').hidden=true;$('show-more').hidden=true;$('show-more').onclick=null;$('job-progress').hidden=true}
function charKeys(){
 const keys=[...new Set((inventory?.characters||[]).map(c=>c.key).filter(k=>typeof k==='string'&&k))]
 const ownedTraveler=keys.some(k=>travelerAlias.test(k))
 return (ownedTraveler?[...keys.filter(k=>!travelerAlias.test(k)),...Object.keys(travelerLabels)]:keys)
  .sort((a,b)=>nameOf(a).localeCompare(nameOf(b),'ru'))
}
function options(s,values,blank,old){
  s.replaceChildren()
  if(blank !== null) s.append(new Option(blank,''))
  for(const key of values)s.append(new Option(nameOf(key),key))
  if(values.includes(old))s.value=old
}
const supportsManual=k=>!!(caps?.customRotation&&caps?.engineCarries?.includes(k))
function accountSourceConstellations(){
 const owned=new Map(inventory.characters.map(c=>[c?.key,Number.isInteger(c?.constellation)?c.constellation:0]))
 // Exactly the existing engine's Traveler training policy and the same
 // aliases as charKeys(): one owned physical Traveler exposes all seven
 // forms at modeled C6. Never change the imported GOOD or other heroes.
 if([...owned.keys()].some(k=>typeof k==='string'&&travelerAlias.test(k)))
  for(const key of Object.keys(travelerLabels))owned.set(key,6)
 return owned
}
const accountSourceRosterOwned=(members,owned)=>members.every(k=>owned.has(k))&&members.filter(k=>travelerAlias.test(k)).length<=1
function accountAutomatic(k){
 if(!caps?.supportedCarries?.includes(k))return false
 const rows=caps.conditionalCarryOptions?.[k]
 if(!Array.isArray(rows)||!rows.length||!Array.isArray(inventory?.characters))return true
 // A malformed/future descriptor is not an eligibility decision. Prefer the
 // legacy capability; the server remains final authority and does not upgrade other heroes.
 const valid=rows.every(row=>Array.isArray(row?.members)&&row.members.length===4&&row.members[0]===k&&
  new Set(row.members).size===4&&row.members.every(x=>typeof x==='string')&&
  row.requiresConstellations&&typeof row.requiresConstellations==='object'&&!Array.isArray(row.requiresConstellations)&&
  Object.entries(row.requiresConstellations).every(([key,v])=>row.members.includes(key)&&Number.isInteger(v)&&v>=0&&v<=6))
 if(!valid)return true
 const owned=accountSourceConstellations()
 return rows.some(row=>accountSourceRosterOwned(row.members,owned)&&Object.entries(row.requiresConstellations).every(([key,min])=>owned.get(key)>=min))
}
function accountConditional(k){
 if(!caps?.supportedCarries?.includes(k)||!Array.isArray(inventory?.characters))return false
 const rows=caps.conditionalCarryOptions?.[k]
 if(!Array.isArray(rows)||!rows.length)return false
 const owned=accountSourceConstellations()
 return rows.some(row=>{
  const min=row?.requiresConstellations, members=row?.members
  if(!Array.isArray(members)||members.length!==4||members[0]!==k||new Set(members).size!==4||
     !members.every(x=>typeof x==='string')||!accountSourceRosterOwned(members,owned)||!min||typeof min!=='object'||Array.isArray(min)||
     !Object.entries(min).every(([key,v])=>members.includes(key)&&Number.isInteger(v)&&v>=0&&v<=6))return false
  if(owned.get(k)<(min[k]??0))return false
  return Object.entries(min).some(([key,v])=>key!==k&&owned.get(key)<v)
 })
}
const carryMode=k=>!k?'empty':accountAutomatic(k)?'automatic':accountConditional(k)?'conditional':supportsManual(k)?'manual':'unavailable'
const sourceSearchState=state=>state==='automatic'||state==='conditional'
const manualActive=()=>$('mode').value==='manual'
const fixedActive=()=>manualActive()||$('mode').value==='gear'
function fillCarryOptions(current){
 const s=$('carry'),all=charKeys(),banned=new Set(excludedKeys())
 const eligible=all.filter(k=>!banned.has(k))
 options(s,all,all.length?null:'Нет персонажей',eligible.includes(current)?current:eligible[0])
 for(const o of s.options)if(o.value){
  if(banned.has(o.value)){o.disabled=true;o.text+=' · исключён';continue}
  const mode=carryMode(o.value)
  if(mode==='manual')o.text+=' · своя ротация'
  else if(mode==='conditional')o.text+=' · условные ротации'
  else if(mode==='unavailable'&&caps)o.text+=' · нет модели'
 }
 s.disabled=!eligible.length
}
function refreshCarryMode(){
 const key=$('carry').value,state=carryMode(key),badge=$('carry-status'),mode=$('mode'),canManual=supportsManual(key)
 const manual=state==='manual'||canManual&&manualChoices.has(key)
 for(const option of mode.options){
  if(option.value==='manual'){option.disabled=!canManual;option.hidden=!canManual}
  else option.disabled=state==='manual'
 }
 mode.disabled=!sourceSearchState(state)
 mode.value=manual?'manual':automaticMode
 badge.hidden=!key||!caps
 badge.dataset.kind=manual?'manual':state
 badge.textContent=manual?(state==='manual'?'Нужна своя ротация':'Своя ротация'):({automatic:'Готовые ротации',conditional:'Условные ротации',unavailable:'Нет модели симулятора'}[state]||'')
 const text=$('manual-rotation')
 $('manual-setup').hidden=!manual;text.disabled=!manual;text.required=manual
 const draft=manual?manualDrafts.get(key)||'':''
 if(text.value!==draft)text.value=draft
}
function refreshManualActors(){
 const bar=$('manual-actors');bar.replaceChildren()
 if(!manualActive())return
 const text=$('manual-rotation')
 for(const key of [$('carry').value,...locks.map(s=>s.value)].filter(Boolean)){
  const token=caps?.engineActors?.[key]
  if(typeof token!=='string'||!/^[a-z0-9]+$/i.test(token))continue
  const button=el('button',token,'actor-token');button.type='button';button.title='Вставить имя: '+nameOf(key)
  button.onclick=()=>{text.setRangeText(token+' ',text.selectionStart,text.selectionEnd,'end');text.dispatchEvent(new Event('input'));text.focus()}
  bar.append(button)
 }
}
function refreshSearchState(){
 const carry=$('carry').value, state=carryMode(carry)
 const ready=!scoreServiceChanged&&!!caps?.mainDpsRequired&&!!inventory&&sharedInventoryFresh&&!!carry&&(manualActive()?supportsManual(carry)&&!!$('manual-rotation').value.trim():sourceSearchState(state))
  && (!fixedActive()||locks.every(s=>s.value))
 $('start').disabled=!teamCapabilitiesSettled||!ready||!!running||!isLocal||localInventoryBusy||comparisonRunning||liveReplays.size>0||teamHistoryLoading
 refreshTeamRecent();renderComparisonQueueControls();if(typeof refreshGuideForm==='function')refreshGuideForm()
}
$('manual-rotation').addEventListener('input',()=>{
 manualDrafts.set($('carry').value,$('manual-rotation').value);refreshSearchState();changeTeamResultDraft()
})
function goodForRequest(){
 const gender=inventory.dbMeta?.gender
 return {format:inventory.format,version:inventory.version,source:inventory.source,characters:inventory.characters,weapons:inventory.weapons,artifacts:inventory.artifacts,
  ...(['M','F'].includes(gender)?{dbMeta:{gender}}:{})}
}
function customMatches(){
 if(!customNext||$('mode').value!=='gear')return false
 const currently=[$('carry').value,...locks.map(s=>s.value)]
 return currently.length===4&&currently[0]===customNext.carry&&new Set(currently).size===4&&customNext.spec.members.every(k=>currently.includes(k))
}
function showCustomNext(){
 $('custom-next').hidden=!customNext
 $('custom-next-name').textContent=customNext?'Твоя ротация в следующем поиске: '+customNext.spec.members.map(nameOf).join(' · '):''
}
$('custom-next-clear').onclick=()=>{customNext=null;showCustomNext();status('Своя ротация не участвует в следующем поиске.');changeTeamResultDraft()}
function refreshLocks(){
 refreshCarryMode()
 const chosen=locks.map(s=>s.value),carry=$('carry').value,ban=excludedKeys()
 const keys=charKeys().filter(k=>!manualActive()||caps.engineCarries.includes(k))
 for (let i=0;i<locks.length;i++){
  const valid=keys.filter(k=>k!==carry && !ban.includes(k) && !chosen.some((v,j)=>j!==i&&v===k)
    && (!travelerAlias.test(k)||(!travelerAlias.test(carry)&&!chosen.some((v,j)=>j<i&&travelerAlias.test(v)))))
  options(locks[i],valid,fixedActive()?'Выбери союзника':'Автоподбор',chosen[i])
  locks[i].disabled=!inventory;locks[i].required=fixedActive()
 }
 const selected=new Set([carry,...locks.map(s=>s.value)])
 for(const o of $('excluded').options)o.disabled=selected.has(o.value)
 refreshSearchState();refreshManualActors();refreshVisualSelectors()
}
// Team optimizer import / rerun resilience v1.
let teamImportSequence=0,teamGoImport=null
let sharedInventoryFresh=!embedded, sharedInventoryKey=null, goEchoSupported=false
const teamInventoryBounds={characters:400,weapons:2500,artifacts:12000}
// Mirror the core physical-inventory-index.mjs ID contract so import, UI
// lookup, clipboard and native simulation identify the same owned pieces.
function indexUiPhysicalItems(items,kind){
 const explicit=new Set(),result=new Map(),ids=items.map(row=>{
  const id=row.id
  if(id==null||id==='')return null
  if(typeof id==='string'?(id.length>=200||/[\u0000-\u001F]/.test(id)):!(typeof id==='number'&&Number.isSafeInteger(id)))
   throw Error('Некорректный ID предмета в экспорте: '+kind+'.')
  const text=String(id)
  if(explicit.has(text))throw Error('Неоднозначный ID в инвентаре: '+text+'. Переэкспортируй GOOD без повторных записей.')
  explicit.add(text);return text
 })
 items.forEach((row,i)=>{
  let id=ids[i]
  if(id===null){id=kind+'@'+i;while(explicit.has(id)||result.has(id))id+='@'}
  result.set(id,row)
 })
 return result
}
const uiPhysicalIndexes=new WeakMap()
function uiInventoryIndexes(good){
 if(!good)return {weapons:new Map(),artifacts:new Map()}
 let indexes=uiPhysicalIndexes.get(good)
 if(!indexes){
  indexes={weapons:indexUiPhysicalItems(good.weapons,'weapon'),artifacts:indexUiPhysicalItems(good.artifacts,'artifact')}
  uiPhysicalIndexes.set(good,indexes)
 }
 return indexes
}
function validateTeamInventory(good){
 if(!good||!Array.isArray(good.characters)||!Array.isArray(good.artifacts)||!Array.isArray(good.weapons))
  throw Error('Нужен полный экспорт GOOD: персонажи, оружие и артефакты.')
 for(const [k,max] of Object.entries(teamInventoryBounds)){
  if(k!=='artifacts'&&!good[k].length)throw Error('В экспорте нет персонажей или оружия.')
  if(good[k].length>max)throw Error('В экспорте слишком много записей. Загрузи одну базу.')
 }
 const key=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9]{0,119}$/.test(x)&&!['constructor','prototype'].includes(x)
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const slot=new Set(['flower','plume','sands','goblet','circlet'])
 const caps=[20,40,50,60,70,80,90]
 // Mirror backend GOOD character identity and base-input validation.
 const talentCaps=[1,1,2,4,6,8,10]
 const canonicalCharacters=new Map(),rosterFields=['level','ascension','constellation','weaponType'],talentFields=['auto','skill','burst']
 for(const c of good.characters){
  if(!plain(c)||typeof c.key!=='string'||!/^[a-zA-Z][\w]{1,78}$/.test(c.key)||['constructor','prototype','__proto__'].includes(c.key))throw Error('Некорректная запись персонажа. Предыдущая база не изменена.')
  if(!Number.isInteger(c.level)||c.level<1||c.level>100)throw Error('Некорректное поле: '+c.key+' level')
  if(!Number.isInteger(c.ascension)||c.ascension<0||c.ascension>6)throw Error('Некорректное поле: '+c.key+' ascension')
  if(c.ascension>0&&c.level<caps[c.ascension-1])throw Error('Уровень ниже заявленной фазы возвышения: '+c.key)
  if(c.ascension<6&&c.level>caps[c.ascension])throw Error('Уровень выше заявленной фазы возвышения: '+c.key)
  if(c.level>90&&c.level!==95&&c.level!==100)throw Error('После 90-го уровня персонажу доступны только 95-й и 100-й: '+c.key+' ('+c.level+').')
  if(!Number.isInteger(c.constellation)||c.constellation<0||c.constellation>6)
   throw Error('Некорректное поле: '+c.key+' constellation (C0–C6).')
  for(const k of talentFields){
   const v=c.talent?.[k]
   if(!Number.isInteger(v)||v<1||v>10)throw Error('Некорректный базовый талант: '+c.key+' '+k+' (1–10).')
  }
  const prior=canonicalCharacters.get(c.key)
  if(prior){
   if(!rosterFields.every(k=>Object.is(prior[k],c[k]))||!talentFields.every(k=>Object.is(prior.talent?.[k],c.talent?.[k])))
    throw Error('Повторная запись персонажа с разными параметрами: '+c.key+'.')
  }else canonicalCharacters.set(c.key,c)
  const max=talentCaps[c.ascension]
  for(const k of talentFields)if(c.talent[k]>max)
   throw Error('Базовый талант выше доступного: '+c.key+' '+k+' ('+c.talent[k]+'); максимум '+max+' при фазе возвышения '+c.ascension+'.')
 }
 for(const w of good.weapons)if(!plain(w)||!key(w.key))throw Error('Некорректная запись оружия. Предыдущая база не изменена.')
 for(const a of good.artifacts){
  if(!plain(a)||!key(a.setKey)||!slot.has(a.slotKey)||a.substats!==undefined&&
    (!Array.isArray(a.substats)||a.substats.length>8||a.substats.some(s=>!plain(s))))
   throw Error('Некорректная запись артефакта. Предыдущая база не изменена.')
 }
 // Reject ambiguous physical identities before storing a selectable profile.
 uiInventoryIndexes(good)
}
// Mirror gear-inventory-validation.mjs for the non-blocking import warning.
// Unlike malformed character data, individual impossible gear rows are skipped
// by the backend. Preserve the complete GOOD and all other usable items.
function countUiInvalidGear(good){
 const key=k=>typeof k==='string'&&/^[A-Za-z][A-Za-z0-9]{0,99}$/.test(k)&&!['constructor','prototype'].includes(k)
 const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
 const weaponCaps=[20,40,50,60,70,80,90],artifactCaps=[-1,4,4,12,16,20]
 const basic=['hp_','atk_','def_','eleMas'],bonus=['physical','pyro','hydro','electro','cryo','dendro','anemo','geo'].map(x=>x+'_dmg_')
 const mains={flower:new Set(['hp']),plume:new Set(['atk']),sands:new Set([...basic,'enerRech_']),goblet:new Set([...basic,...bonus]),circlet:new Set([...basic,'critRate_','critDMG_','heal_'])}
 const sub=new Set(['atk','def','hp','atk_','hp_','def_','eleMas','critRate_','critDMG_','enerRech_'])
 const validArtifact=a=>{
  if(!key(a?.setKey)||uiPrayerCirclets.has(a.setKey)&&a.slotKey!=='circlet'||!Object.hasOwn(mains,a.slotKey)||!mains[a.slotKey].has(a.mainStatKey)||
     !int(a.rarity,1,5)||!int(a.level,0,artifactCaps[a.rarity])||!Array.isArray(a.substats)||a.substats.length>4)return false
  const seen=new Set()
  for(const z of a.substats){
   if(!z?.key)continue
   const {key:k,value:v}=z
   if(!sub.has(k)||k===a.mainStatKey||seen.has(k)||!Number.isFinite(v)||v<0||v>10000)return false
   if(v>(globalThis.GO_ARTIFACT_RV?.artifactSubstatCap?.(a.rarity,a.level,k)??Infinity))return false
   seen.add(k)
  }
  return !globalThis.GO_ARTIFACT_RV?.artifactRollBudgetExceeded?.(a.rarity,a.level,a.substats)
 }
 const starterWeapons=new Set(['DullBlade','SilverSword','WasterGreatsword','OldMercsPal','BeginnersProtector','IronPoint','ApprenticesNotes','PocketGrimoire','HuntersBow','SeasonedHuntersBow'])
 const validWeapon=w=>key(w?.key)&&w.key.toLowerCase()!=='quantumcatalyst'&&int(w.level,1,90)&&int(w.ascension,0,6)&&int(w.refinement,1,5)&&
  (!starterWeapons.has(w.key)||w.level<=70&&w.ascension<=4&&w.refinement===1)&&
  (!['Predator','SwordOfDescension','KagotsurubeIsshin'].includes(w.key)||w.refinement===1)&&
  w.level<=weaponCaps[w.ascension]&&(w.ascension===0||w.level>=weaponCaps[w.ascension-1])
 return {artifacts:good.artifacts.filter(a=>!validArtifact(a)).length,weapons:good.weapons.filter(w=>!validWeapon(w)).length}
}
// KQM artifact guide: these four named one-piece sets consist solely of a circlet.
const uiPrayerCirclets=new Set(['PrayersForDestiny','PrayersForIllumination','PrayersForWisdom','PrayersToSpringtime'])
// Enforce the same strict-round receipt on first display and on hydration.
function completeTeamResultProof(out,requireRanked=false){
 let scores=0
 for(const row of [...out.results,...list(out.additionalResults),...list(out.otherCarryResults)]){
  for(const variant of [row,...Object.values(row.metricLeaders||{})]){
   for(const item of [variant,variant?.simplerRotation]){
    const s=item?.simulation
    if(s?.supported!==true||!Number.isFinite(s.dps)||s.dps<=0)continue
    const p=s.roundProof
    if(s.iterations!==96||!Number.isInteger(s.rounds)||s.rounds<2||
       p?.schema!=='optimizer-round-proof/v1'||p.complete!==true||p.trials!==96||p.qualifiedTrials!==96||
       !Number.isSafeInteger(s.seed)||s.seed<=0||p.seed!==String(s.seed)||
       typeof p.configSha256!=='string'||!/^[a-f0-9]{64}$/.test(p.configSha256)||!p.failures||
       ['invalid_marker_trials','missing_evidence_trials','incomplete_marker_trials','no_successful_combat_trials'].some(k=>p.failures[k]!==0)||
       (item!==variant&&(s.profileId!==item.rotation?.id||s.seed!==variant.simulation?.seed||
         s.rounds!==variant.simulation?.rounds||s.targetLevel!==variant.simulation?.targetLevel||s.targetResistance!==variant.simulation?.targetResistance))||
       !Array.isArray(p.rounds)||p.rounds.length!==s.rounds||
       p.rounds.some((r,i)=>r?.index!==i||r.markerTrials!==96||r.combatTrials!==96))return false
    if(item===variant)scores++
   }
  }
 }
 return !requireRanked||scores>0
}
// Apply the server history gear contract to sessionStorage fallback too.
// A strict receipt attests execution, not the integrity of a later snapshot.
function historyPhysicalRowsValid(out,boundInventory){
 const bound=Array.isArray(boundInventory?.weapons)&&Array.isArray(boundInventory?.artifacts)
 let owned
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const id=x=>typeof x==='string'&&x.length>0&&x.length<=200&&!/[\u0000-\u001F]/.test(x)||Number.isSafeInteger(x)
 const slots=['flower','plume','sands','goblet','circlet']
 function gear(row){
  const members=row.members.map(k=>typeof k==='string'?k:k?.key),assignments=row.assignments
  // Old score-only rows never claim a physical build.
  if(assignments===undefined)return true
  if(!plain(assignments))return false
  const keys=Object.keys(assignments)
  if(!keys.length)return true
  if(keys.length!==members.length||keys.some(k=>!members.includes(k)))return false
  // Resolve physical handles lazily, only for rows claiming actual items.
  // Training/synthetic character forms do not manufacture inventory IDs.
  if(bound&&!owned){try{owned=uiInventoryIndexes(boundInventory)}catch{return false}}
  const weapons=new Set(),artifacts=new Set()
  for(const k of members){
   const g=assignments[k]
   if(!plain(g)||!id(g.weaponId)||weapons.has(String(g.weaponId))||!Array.isArray(g.artifactIds)||g.artifactIds.length!==5)return false
   if(owned&&!owned.weapons.has(String(g.weaponId)))return false
   weapons.add(String(g.weaponId))
   if(plain(g.weapon)&&g.weapon.id!=null&&String(g.weapon.id)!==String(g.weaponId))return false
   if(g.artifacts!==undefined&&!plain(g.artifacts)&&!Array.isArray(g.artifacts))return false
   for(const [i,art] of g.artifactIds.entries()){
    const slot=slots[i],part=Array.isArray(g.artifacts)?g.artifacts.find(a=>a?.slotKey===slot):g.artifacts?.[slot]
    if(art===null){if(part!=null)return false;continue}
    if(!id(art)||artifacts.has(String(art))||owned&&owned.artifacts.get(String(art))?.slotKey!==slot)return false
    artifacts.add(String(art))
    if(typeof part==='string'&&part!==String(art)||plain(part)&&(part.id!=null&&String(part.id)!==String(art)||part.slotKey!=null&&part.slotKey!==slot))return false
   }
  }
  return true
 }
 const rows=[...out.results,...list(out.additionalResults),...list(out.otherCarryResults),...conditionalRows(out)]
 return rows.every(r=>gear(r)&&Object.values(r.metricLeaders||{}).every(gear))
}
// Personal DPS is the native full-run mean, independent of team ranking metric.
function measuredPersonalRole(row,sim=row?.simulation){
 if(!Array.isArray(row?.members)||row.members.length!==4)return 'missing'
 const members=row.members.map(x=>typeof x==='string'?x:x?.key),dps=sim?.memberDps
 if(new Set(members).size!==4||members.some(k=>!dps||!Object.hasOwn(dps,k)||!Number.isFinite(dps[k])||dps[k]<0))return 'missing'
 const highest=Math.max(...members.map(k=>dps[k])),personal=dps[members[0]]
 if(highest<=0)return 'missing'
 return personal>0&&personal>=highest-Math.max(1e-6,highest*1e-10)?'main':'other'
}
function verifiedOtherCarryRow(row){
 const s=row?.simulation
 if(row?.rankedCarryRole!=='other'||s?.method!=='gcsim'||s.iterations!==96||s.supported!==true||!Number.isInteger(s.rounds)||s.rounds<2||!Number.isFinite(s.dps)||s.dps<=0||measuredPersonalRole(row)!=='other')return false
 const members=row.members.map(x=>typeof x==='string'?x:x?.key),dps=s.memberDps,leader=row.highestDpsCharacter,selected=members[0]
 return leader!==selected&&members.includes(leader)&&row.selectedCharacterDps===dps[selected]&&row.highestCharacterDps===dps[leader]&&members.every(k=>dps[k]<=dps[leader])
}
// Conditional source diagnostics are not verified roster measurements.
// A missing constellation must belong to a supporting member, never the carry.
function validConditionalRow(row){
 if(row?.conditional!==true||row.intendedSourceValid!==false||row.simulation?.supported!==false||
    !Array.isArray(row.members)||row.members.length!==4||!Array.isArray(row.unmetConstellations)||!row.unmetConstellations.length)return false
 const members=row.members.map(x=>typeof x==='string'?x:x?.key)
 if(members.some(k=>typeof k!=='string'||!k)||new Set(members).size!==4)return false
 const unmet=row.unmetConstellations
 return new Set(unmet.map(x=>x?.character)).size===unmet.length&&unmet.every(x=>members.slice(1).includes(x?.character)&&
    Number.isInteger(x.current)&&Number.isInteger(x.required)&&x.current>=0&&x.required<=6&&x.current<x.required)
}
function conditionalRows(out){return list(out?.conditionalResults).filter(validConditionalRow)}
// Diagnostic-only history may be retained independently, but only if the
// nested run has the same complete strict evidence as a measured result.
function historyConditionalRows(out){
 return conditionalRows(out).filter(row=>{
  const sim=row.simulation,rotation=row.rotation,members=memberKeys(row)
  const req=row.requiredConstellations,unmet=row.unmetConstellations
  if(!req||typeof req!=='object'||Array.isArray(req)||!Object.entries(req).every(([k,v])=>members.includes(k)&&Number.isInteger(v)&&v>=1&&v<=6)||
     !unmet.every(x=>req[x.character]===x.required))return false
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  if(sim.reasonCode!=='conditional-source-unmet'||sim.conditional!==true||sim.intendedSourceValid!==false||
     !same(sim.unmetConstellations,unmet)||!same(sim.requiredConstellations,req)||
     rotation?.kind!=='curated'||rotation.conditional!==true||rotation.intendedSourceValid!==false||
     !same(rotation.unmetConstellations,unmet)||!same(rotation.requiredConstellations,req)||!completeTeamResultProof({results:[{...row,simulation:sim.diagnostic}]},true))return false
  const weapons=new Set(),artifacts=new Set()
  for(const k of members){
   const g=row.assignments?.[k]
   if(typeof g?.weaponId!=='string'||!g.weaponId||weapons.has(g.weaponId)||!Array.isArray(g.artifactIds)||g.artifactIds.length!==5)return false
   weapons.add(g.weaponId)
   for(const id of g.artifactIds){if(id===null)continue;if(typeof id!=='string'||!id||artifacts.has(id))return false;artifacts.add(id)}
  }
  return true
 }).slice(0,10)
}
function validTeamSearchResponse(out){
 if(!Array.isArray(out?.results)||out.additionalResults!==undefined&&!Array.isArray(out.additionalResults)||out.otherCarryResults!==undefined&&!Array.isArray(out.otherCarryResults)||out.conditionalResults!==undefined&&!Array.isArray(out.conditionalResults))return false
 const valid=row=>row&&typeof row==='object'&&row.conditional!==true&&Array.isArray(row.members)&&row.members.length===4&&
   new Set(row.members.map(x=>typeof x==='string'?x:x?.key)).size===4&&
   row.members.every(x=>typeof (typeof x==='string'?x:x?.key)==='string'&&!!(typeof x==='string'?x:x?.key))
 const current=Array.isArray(out.otherCarryResults)||out.meta?.roleTabsVersion===1
 const mainRow=row=>valid(row)&&row.rankedCarryRole!=='other'&&(measuredPersonalRole(row)==='main'||measuredPersonalRole(row)==='missing'&&(!current||row.simulation?.supported!==true||!Number.isFinite(row.simulation.dps)||row.simulation.dps<=0))
 const main=row=>mainRow(row)&&Object.values(row.metricLeaders||{}).every(mainRow)
 const off=row=>valid(row)&&verifiedOtherCarryRow(row)&&completeTeamResultProof({results:[row]},true)&&Object.values(row.metricLeaders||{}).every(v=>valid(v)&&verifiedOtherCarryRow(v))
 return out.results.every(main)&&(!out.additionalResults||out.additionalResults.every(main))&&(!list(out.otherCarryResults).length||out.meta?.nativeRoundProof===true&&out.otherCarryResults.every(off))&&historyPhysicalRowsValid(out)
}
// A fresh strict receipt must describe this request, not just some valid
// native run. The proof itself doesn't attest the later presentation layer's
// roster or assignments. Old history keeps its separate score-only contract.
function validLiveTeamSearchResponse(out,request){
 if(!validTeamSearchResponse(out))return false
 if(out.meta?.nativeRoundProof!==true)return true
 const m=out.meta,c=m.searchContext
 const sameKeys=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(k=>b.includes(k))
 if(!request||m.objective!==request.objective||m.rounds!==request.rounds||m.freezable!==request.freezable||
    m.targetLevel!==request.targetLevel||m.targetResistance!==request.targetResistancePct/100||m.artifactLevelFilter!==(request.artifactLevelFilter!==false)||
    c?.mode!==request.mode||!sameKeys(c.locked,request.locked)||!sameKeys(c.excluded,request.excluded))return false
 let idx
 try{idx=uiInventoryIndexes(request.inventory)}catch{return false}
 const slots=['flower','plume','sands','goblet','circlet']
 const rows=[...out.results,...list(out.additionalResults),...list(out.otherCarryResults),...conditionalRows(out)]
 const verify=row=>{
  const members=row.members.map(k=>typeof k==='string'?k:k?.key),sim=row.conditional?row.simulation?.diagnostic:row.simulation
  const measured=sim?.supported===true&&Number.isFinite(sim.dps)&&sim.dps>0
  if(members[0]!==request.carry||!request.locked.every(k=>members.includes(k))||request.excluded.some(k=>members.includes(k)))return false
  if(measured&&(sim.rounds!==request.rounds||sim.targetLevel!==request.targetLevel||sim.targetResistance!==request.targetResistancePct/100))return false
  const assignments=row.assignments
  if(!assignments||!Object.keys(assignments).length)return !measured
  // Check physical IDs against the submitted inventory, not the active view
  // or embedded item labels. Partial artifact slots and per-variant reuse
  // remain legal; source actor order may differ from the selected roster.
  return members.every(k=>{
   const g=assignments[k]
   return idx.weapons.has(String(g.weaponId))&&g.artifactIds.every((id,i)=>id===null||idx.artifacts.get(String(id))?.slotKey===slots[i])
  })
 }
 return rows.every(row=>verify(row)&&Object.values(row.metricLeaders||{}).every(verify))
}
function finishTeamRunStatus(message,bad=false){
 const restored=typeof recoverPreviousTeamResult==='function'&&recoverPreviousTeamResult()
 status(restored?'Показан прошлый результат. '+message:message,bad)
}
function resetInventoryState(){
 historyBindToken++;teamHistoryLoading=false;$('project-history-note')?.remove();$('inventory-gear-note')?.remove()
 stopSearch();for(const c of liveReplays)c.abort();running=null;customNext=null;showCustomNext();generation++;teamResultCache.beginInventory();teamPendingKey=null;clearResult()
 manualDrafts.clear();manualChoices.clear();enemyChoices.clear();teamCarryDrafts.clear();teamActiveCarry='';automaticMode='search';if(carryPicker.open)carryPicker.close();carryFilter.value=''
}
// Only a pointer to an existing verified row, in the parent tab. No GOOD or
// DPS is copied here; up to four public GO slot identifiers may have a pointer.
let goViewSlot=null,pendingGoView=null
function saveVisibleGoView(metric){
 if(!embedded||!goViewSlot)return
 const scope=teamResultCache.scopeId();if(!scope)return
 const k='go-team-visible-view-v1:'+goViewSlot
 try{
  const record=metric&&teamResultCache.recentRequest(teamRenderedKey,teamRecentBuild())
  if(!record){const old=JSON.parse(sessionStorage.getItem(k)||'null');if(old?.scope===scope)sessionStorage.removeItem(k);return}
  const data=JSON.stringify({scope,build:teamRecentBuild(),settings:record.settings,metric,role:activeResultRole})
  if(data.length<=16000)sessionStorage.setItem(k,data);else sessionStorage.removeItem(k)
 }catch{/* Missing storage never changes an actual result. */}
}
function resumeVisibleGoView(){
 const p=pendingGoView
 if(!p||!embedded||!goViewSlot||!sharedInventoryFresh||!teamCapabilitiesSettled||!teamResultCache.scopeId())return false
 pendingGoView=null
 if(p.inventory!==inventory||p.generation!==generation||running||teamPendingKey||lastResults||!historyRevision())return false
 try{
  const v=JSON.parse(sessionStorage.getItem('go-team-visible-view-v1:'+goViewSlot)||'null')
  if(!v||v.scope!==teamResultCache.scopeId()||v.build!==teamRecentBuild()||!v.settings||!['average','peak'].includes(v.metric))return false
  const id=teamResultCache.key({...v.settings,inventory:true},v.build)
  if(!teamResultCache.recentRequest(id,v.build)||!restoreTeamRecent(id))return false
  if(v.role==='other')$('result-role-other')?.click()
  const buttons=$('result-ranking')?.querySelectorAll('button')
  buttons?.[v.metric==='peak'?1:0]?.click()
  return true
 }catch{return false}
}
function acceptInventory(good,key=JSON.stringify(['standalone',good]),profile=embedded?null:'standalone'){
 validateTeamInventory(good)
 if(inventory&&key===sharedInventoryKey)return
 resetInventoryState();inventory=good;sharedInventoryKey=key
 goViewSlot=embedded&&/^go-database-[1-4]$/.test(profile??'')?profile:null
 pendingGoView=goViewSlot?{inventory:good,generation}:null
 pendingLocalView=!embedded&&localActive?{inventory:good,generation,id:localActive}:null
 const historyToken=++historyBindToken;teamHistoryLoading=true
 teamResultCache.bindInventory(good,profile).then(loaded=>{
  if(historyToken!==historyBindToken||inventory!==good)return
  teamHistoryLoading=false
  if(!teamResultCache.scopeId()||scoreServiceChanged){refreshSearchState();return}
  if(!embedded)mergeComparisonResultForProfile({hydrated:true})
  refreshSearchState()
  if(!loaded&&!teamResultCache.hasRecent(teamRecentBuild()))return
  refreshTeamRecent();if(!running&&sharedInventoryFresh&&!resumeVisibleGoView()&&!resumeStandaloneProfileView())recoverPreviousTeamResult()
 }).catch(()=>{if(historyToken===historyBindToken){teamHistoryLoading=false;refreshSearchState()}})
 const keys=charKeys()
 const pick=keys.includes('Nefer')?'Nefer':keys.find(k=>carryMode(k)==='automatic')||keys.find(k=>carryMode(k)==='conditional')||keys.find(k=>carryMode(k)==='manual')||keys[0]
 options($('excluded'),keys,null,null);$('excluded-search').value='';for(const s of locks)s.replaceChildren()
 fillCarryOptions(pick);teamActiveCarry=$('carry').value;applyEnemyDefault()
 const ownedCount=keys.filter(k=>!travelerAlias.test(k)).length+Number(keys.some(k=>travelerAlias.test(k)))
 $('counts').textContent=ownedCount+' персонажей · '+good.weapons.length+' оружий · '+good.artifacts.length+' артефактов'
 const invalidGear=countUiInvalidGear(good)
 if(invalidGear.artifacts||invalidGear.weapons){
  const warning=el('p','В расчётах пропускаются некорректные вещи (артефакты: '+invalidGear.artifacts+', оружие: '+invalidGear.weapons+'). Остальной инвентарь доступен.','warn')
  warning.id='inventory-gear-note';warning.setAttribute('role','status');$('counts').parentElement?.after(warning)
 }
 $('cancel').hidden=true; refreshLocks()
 status(!isLocal?'Поиск доступен только на localhost.':'',!isLocal)
}
// Standalone profiles: each import has a stable ID even for identical filenames
// or byte-identical inputs. All profile operations are serialized by the busy
// guard. A failed read/write leaves the previous inventory and its job intact.
let inventoryStore=null,localProfiles=[],localActive=null,pendingLocalView=null
const localVisibleHistory=new Map()
function rememberStandaloneProfileView(){
 if(!localActive||!lastResults||!teamRenderedKey)return
 const build=teamRecentBuild(), record=teamResultCache.recentRequest(teamRenderedKey,build)
 if(record)localVisibleHistory.set(localActive,{build,settings:record.settings,role:activeResultRole,metric:activeResultMetric})
}
function resumeStandaloneProfileView(){
 const p=pendingLocalView
 if(embedded||!p||!teamCapabilitiesSettled||teamHistoryLoading||!historyRevision()||!teamResultCache.scopeId())return false
 pendingLocalView=null
 if(p.id!==localActive||p.inventory!==inventory||p.generation!==generation||running||teamPendingKey||lastResults)return false
 const build=teamRecentBuild(),saved=localVisibleHistory.get(p.id)
 const key=saved?.build===build?teamResultCache.key({...saved.settings,inventory:true},build):null
 if(key&&teamResultCache.recentRequest(key,build)&&restoreTeamRecent(key)){
  if(saved.role==='other')$('result-role-other')?.click()
  $('result-ranking')?.querySelectorAll('button')?.[saved.metric==='peak'?1:0]?.click()
  return true
 }
 const recent=teamResultCache.recent(build)[0]
 return !!recent&&restoreTeamRecent(recent.id)
}
function renderLocalProfiles(){
 if(embedded)return
 const controls=$('local-inventory-controls'),select=$('inventory-profile'),note=$('inventory-profile-note')
 controls.hidden=!isLocal
 select.replaceChildren(new Option(localProfiles.length?'Выбери инвентарь':'Нет сохранённых инвентарей',''),
  ...localProfiles.map(p=>{const o=new Option(p.name,p.id);o.setAttribute?.('data-i18n-skip','');return o}))
 select.options[0].disabled=localProfiles.length>0
 select.value=localActive??''
 const usable=!!inventoryStore&&!localInventoryBusy&&!comparisonRunning
 select.disabled=!usable||!localProfiles.length
 $('inventory-rename').disabled=!usable||!localActive
 $('inventory-remove').disabled=!usable||!localActive
 $('upload').disabled=!usable||localProfiles.length>=MAX_INVENTORIES
 $('upload-label').classList.toggle('disabled',$('upload').disabled)
 $('upload-label').setAttribute('aria-disabled',String($('upload').disabled))
 note.textContent=localInventoryBusy?'Загрузка…':inventoryStore&&!inventoryStore.persistent?
  'Хранилище браузера недоступно: инвентари сохраняются только в этой вкладке.':
  localProfiles.length>=MAX_INVENTORIES?'Достигнут лимит '+MAX_INVENTORIES+' инвентарей. Удали ненужный.':
  ''
 note.hidden=!note.textContent
 refreshSearchState()
}
function useStandaloneInventory(id,good){
 validateTeamInventory(good)
 rememberStandaloneProfileView()
 localActive=id
 acceptInventory(good,JSON.stringify(['standalone-inventory',id,good]),'standalone-inventory:'+id)
}
function clearStandaloneInventory(){
 resetInventoryState();inventory=null;sharedInventoryKey=null;localActive=null;pendingLocalView=null
 options($('excluded'),[],null,null)
 for(const s of locks)s.replaceChildren()
 $('cancel').hidden=true
 fillCarryOptions('');refreshLocks()
 $('counts').textContent='База не выбрана'
 status('')
}
async function withLocalInventoryOperation(operation,failure){
 if(embedded||!isLocal||localInventoryBusy||comparisonRunning||!inventoryStore)return
 localInventoryBusy=true;++teamImportSequence;renderLocalProfiles()
 try{await operation()}
 catch(err){status(failure+': '+(err?.message||'Ошибка хранилища.'),true)}
 finally{localInventoryBusy=false;renderLocalProfiles()}
}
async function initLocalProfiles(){
 if(embedded)return
 if(!isLocal){renderLocalProfiles();return}
 localInventoryBusy=true;renderLocalProfiles()
 try{
  inventoryStore=await createInventoryStore()
  const saved=await inventoryStore.list()
  localProfiles=saved.profiles
  const chosen=localProfiles.find(p=>p.id===saved.active)
  if(chosen){
   const good=await inventoryStore.read(chosen.id);validateTeamInventory(good)
   useStandaloneInventory(chosen.id,good)
  }
 }catch(err){status('Не удалось восстановить инвентарь: '+(err?.message||'Ошибка хранилища.'),true)}
 finally{localInventoryBusy=false;renderLocalProfiles()}
}
$('upload').addEventListener('change',e=>{
 const input=e.currentTarget,files=Array.from(input.files??[])
 input.value=''
 if(!files.length)return
 void withLocalInventoryOperation(async()=>{
  const failures=[],failedNames=[];let added=0
  for(const file of files){
   try{
    if(localProfiles.length>=MAX_INVENTORIES)throw Error('Лимит '+MAX_INVENTORIES+' инвентарей.')
    if(file.size>20*1024*1024)throw Error('Файл больше 20 МБ.')
    const text=await file.text(), parsed=JSON.parse(text.replace(/^\uFEFF/,''))
    validateTeamInventory(parsed)
    const profile={id:crypto.randomUUID(),name:uniqueInventoryName(file.name,localProfiles),created:Date.now()}
    await inventoryStore.add(profile,parsed)
    localProfiles.push(profile)
    useStandaloneInventory(profile.id,parsed);added++
   }catch(err){failedNames.push(file.name);failures.push(file.name+': '+(err?.message||'Ошибка импорта.'))}
  }
  if(failures.length)status((added?'Добавлено: '+added+'. ':'')+'Не удалось открыть: '+failures.join('; '),true,failedNames)
 },'Не удалось открыть файлы')
})
$('inventory-profile').addEventListener('change',()=>{
 const id=$('inventory-profile').value
 if(!id||id===localActive)return
 void withLocalInventoryOperation(async()=>{
  const good=await inventoryStore.read(id);validateTeamInventory(good)
  await inventoryStore.select(id)
  useStandaloneInventory(id,good)
 },'Не удалось переключить инвентарь')
})
$('inventory-rename').onclick=()=>{
 const p=localProfiles.find(p=>p.id===localActive)
 if(!p||localInventoryBusy)return
 const name=window.prompt(globalThis.GO_TEAM_I18N?.t?.('Имя инвентаря')??'Имя инвентаря',p.name)
 if(name===null||!name.trim())return
 void withLocalInventoryOperation(async()=>{
  const unique=uniqueInventoryName(name,localProfiles,p.id)
  await inventoryStore.rename(p.id,unique);p.name=unique;renderCrossProfileComparison()
 },'Не удалось изменить имя')
}
$('inventory-remove').onclick=()=>{
 const p=localProfiles.find(p=>p.id===localActive)
 if(!p||localInventoryBusy||!window.confirm((globalThis.GO_TEAM_I18N?.t?.('Удалить сохранённую копию')??'Удалить сохранённую копию')+' «'+p.name+'»? '+(globalThis.GO_TEAM_I18N?.t?.('Исходный JSON-файл останется на компьютере.')??'Исходный JSON-файл останется на компьютере.')))return
 void withLocalInventoryOperation(async()=>{
  const next=localProfiles.find(x=>x.id!==p.id)
  const good=next?await inventoryStore.read(next.id):null
  if(next)validateTeamInventory(good)
  await inventoryStore.remove(p.id,next?.id)
  localProfiles=localProfiles.filter(x=>x.id!==p.id)
  if(next)useStandaloneInventory(next.id,good);else clearStandaloneInventory()
  localVisibleHistory.delete(p.id);clearComparisonProfile(p.id)
 },'Не удалось удалить инвентарь')
}
if(embedded){
 const active=$('active'), openImport=$('open-go-import'), counts=$('counts')
 $('upload').disabled=true
 $('upload').hidden=true
 $('upload-label').hidden=true
 const retryDelays=[120,360,900,1800]
 const post=payload=>window.parent.postMessage(payload,location.origin)
 function clearSharedInventory(){
  if(!inventory)return
  resetInventoryState();inventory=null;sharedInventoryKey=null
  options($('excluded'),[],null,null)
  for(const s of locks)s.replaceChildren()
  $('cancel').hidden=true
  fillCarryOptions('');refreshLocks()
 }
 function offerGoImport(message,retry=false){
  sharedInventoryFresh=false
  clearSharedInventory()
  counts.textContent=message
  active.hidden=!retry
  openImport.hidden=false
  refreshSearchState()
 }
 function readGoInventory(p){
  post({type:'GO_TEAM_READ_INVENTORY',requestId:p.requestId})
  const wait=retryDelays[p.attempt++]
  p.timer=setTimeout(()=>{
   if(teamGoImport!==p)return
   if(p.attempt<retryDelays.length)readGoInventory(p)
   else{
    p.expired=true
    offerGoImport('Не удалось прочитать текущую базу GO.',true)
   }
  },wait)
 }
 function loadGoInventory(changed=false){
  if(!isLocal)return
  if(teamGoImport&&!changed){
   if(!teamGoImport.expired)return
   teamGoImport.attempt=0
   teamGoImport.expired=false
  }else{
   if(teamGoImport)clearTimeout(teamGoImport.timer)
   // One logical nonce across bootstrap retries, so an old parent that does not
   // echo an ID can still supply the initial snapshot. A database-change event
   // can only come from a new parent and invalidates the previous logical read.
   teamGoImport={requestId:'team-'+String(++teamImportSequence)+'-'+Math.random().toString(36).slice(2),
     attempt:0,expired:false,timer:null,allowLegacy:!changed&&!goEchoSupported}
  }
  sharedInventoryFresh=false
  active.hidden=true
  openImport.hidden=true
  if(!inventory)counts.textContent='Загружаю текущую базу GO…'
  refreshSearchState()
  readGoInventory(teamGoImport)
 }
 active.onclick=()=>loadGoInventory()
 openImport.onclick=()=>post({type:'GO_TEAM_OPEN_IMPORT'})
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==window.parent)return
  if(e.data?.type==='GO_TEAM_DATABASE_CHANGED'){
   goEchoSupported=true
   if(lastResults)$('result-area').hidden=true
   loadGoInventory(true)
   return
  }
  if(e.data?.type!=='GO_TEAM_INVENTORY')return
  const p=teamGoImport
  if(!p||p.expired||(e.data.requestId!==p.requestId&&!(p.allowLegacy&&e.data.requestId===undefined)))return
  if(e.data.requestId===p.requestId)goEchoSupported=true
  clearTimeout(p.timer);teamGoImport=null
  if(e.data.error===true){
   offerGoImport('Не удалось прочитать текущую базу GO.',true)
   return
  }
  try{
   const good=e.data.inventory
   validateTeamInventory(good)
   const slot=e.data.databaseSlot
   const profile=Number.isInteger(slot)&&slot>=1&&slot<=4?'go-database-'+slot:null
   const key=JSON.stringify([profile,good])
   if(key!==sharedInventoryKey||!inventory)acceptInventory(good,key,profile)
   sharedInventoryFresh=true
   refreshSearchState()
   if(lastResults&&teamCurrentKey()===teamRenderedKey)$('result-area').hidden=false
   else recoverPreviousTeamResult()
  }catch(err){
   offerGoImport('В текущей базе GO нет подходящих данных. Импортируй GOOD в настройках.')
  }
 })
 queueMicrotask(()=>loadGoInventory())
}
for(const s of [$('mode'),$('dps-goal'),$('carry'),$('excluded'),$('rounds'),$('freezable'),$('rv-prior-search'),$('artifact-level-filter'),$('target-level'),$('target-resistance'),...locks])s.addEventListener('change',()=>{
 if(s===$('mode')){
  const carry=$('carry').value
  if(manualActive())manualChoices.add(carry)
  else{manualChoices.delete(carry);automaticMode=s.value==='gear'?'gear':'search'}
 }
 if(s===$('carry'))switchTeamCarryDraft(s.value)
 if(s===$('excluded'))fillCarryOptions($('carry').value)
 if(s===$('freezable'))enemyChoices.set($('carry').value,s.value==='true')
 const newRequestKey=teamCurrentKey()
 if(newRequestKey&&(newRequestKey===teamPendingKey||newRequestKey===teamRenderedKey))return
 generation++;stopSearch();teamPendingKey=null;running=null;$('cancel').hidden=true;clearResult();refreshLocks()
 if(customNext&&!customMatches()){customNext=null;showCustomNext();status('Своя ротация отключена: состав изменился.')}
 else if(inventory)status('')
 recoverPreviousTeamResult()
})
// Abort form-bound guides as soon as an encounter number is edited, even
// before the browser's normal change event on blur.
for(const s of [$('target-level'),$('target-resistance')])s.addEventListener('input',refreshGuideForm)
$('cancel').onclick=()=>{generation++;stopSearch();teamPendingKey=null;running=null;$('job-progress').hidden=true;$('cancel').hidden=true;refreshLocks();finishTeamRunStatus(caps?.jobProgress?'Поиск остановлен.':'Ожидание прекращено. Старый сервер может закончить расчёт в фоне.')}
function list(v){return Array.isArray(v)?v: v == null?[]:[v]}
function showObject(v){
 if (v == null) return ''
 if (typeof v==='string'||typeof v==='number')return String(v)
 if (Array.isArray(v))return v.map(showObject).filter(Boolean).join(' → ')
 if (typeof v==='object')return Object.entries(v).filter(([k])=>!['raw','log','config','script','id'].includes(k)).map(([k,x])=>k+': '+showObject(x)).join(' · ')
 return ''
}
const rvKeys=['eleMas','critRate_','critDMG_','enerRech_','atk_','atk','hp_','hp','def_','def']
function rvDefault(k,w,members){
 const fav=String(w?.key||'').startsWith('Favonius')
 const emSupport=['eleMas','enerRech_',...(fav?['critRate_']:[])]
 const crit=['critRate_','critDMG_']
 const mwEle=(members||[]).some(x=>['Citlali','Rosaria','Kaeya','Furina','Yelan','Xingqiu','Mona','KamisatoAyato'].includes(x))
 const known={
  Nefer:['eleMas',...crit], Lauma:emSupport,Sucrose:emSupport,
  Columbina:['hp_',...crit,'enerRech_'],Skirk:['atk_',...crit],
  Mavuika:['atk_',...crit,...(mwEle?['eleMas']:[])],Furina:['hp_',...crit,'enerRech_'],
  Escoffier:['atk_',...crit,'enerRech_'],Bennett:['enerRech_',...(fav?['critRate_']:[])],
  Citlali:emSupport,KaedeharaKazuha:emSupport,
  YaeMiko:['atk_',...crit,'enerRech_'],
 }
 return Object.hasOwn(known,k)?known[k]:[]
}
function formatRv(x,uncertain=false){
 if(!x||!Number.isFinite(x.min)||!Number.isFinite(x.max))return '—'
 const lo=Math.round(x.min),hi=Math.round(x.max)
 return (uncertain?'≈ ':'')+(lo===hi?fmt(lo):fmt(lo)+'–'+fmt(hi))+'%'
}
function sumRv(values){
 const good=values.filter(x=>x&&Number.isFinite(x.min)&&Number.isFinite(x.max))
 return good.length?{min:good.reduce((s,x)=>s+x.min,0),max:good.reduce((s,x)=>s+x.max,0),count:good.length,
   exact:good.every(x=>x.exact)}:null
}
function calibratedStatPanel(calibration){
 if(!calibration)return null
 const d=el('details',null,'rv-calibration')
 d.append(el('summary','Веса допстатов в алгоритме'))
 if(calibration.status!=='ready'){
  const reasons={'metric-not-stored':'В истории нет весов для выбранного DPS. Пересчитай отряд.',disabled:'Веса отключены в параметрах.', 'reference-unavailable':'Для калибровки нет проверенного прогона.', 'seed-unavailable':'Движок не подтвердил общий seed.', 'metric-unavailable':'Не удалось измерить выбранный DPS.', 'no-positive-gains':'Этот сценарий не показал положительного прироста от одного ролла.', 'unsupported-carry':'Для такого ДД нет сценария расчёта.'}
  d.append(el('p',reasons[calibration.reason]||'Веса недоступны.','note'));return d
 }
 if(calibration.objective==='average'||calibration.objective==='peak')
  d.append(el('p',calibration.objective==='peak'?'Калибровка по пиковому DPS':'Калибровка по среднему DPS','note'))
 if(Array.isArray(calibration.members)&&calibration.members.length===4&&calibration.members.every(k=>typeof k==='string'))
  d.append(el('p','Контрольный состав: '+calibration.members.map(nameOf).join(' · '),'note'))
 if(typeof calibration.profileLabel==='string'&&calibration.profileLabel)d.append(el('p','Контрольная ротация: '+calibration.profileLabel,'note'))
 d.append(el('p','Это веса контрольной сборки, а не индивидуальные веса всех показанных отрядов.','note'))
 const choices=el('ul',null,'rv-algorithm-stats')
 for(const p of [...calibration.probes].sort((a,b)=>(b.weight??-1)-(a.weight??-1))){
  const badge=el('li',null,'rv-algorithm-stat')
  badge.append(el('span',label(statNames,p.stat)),el('strong',Number.isFinite(p.weight)?fmt(p.weight,1)+'%':'—'))
  if(Number.isFinite(p.gain))badge.title='Изменение выбранного DPS при +1 максимальном ролле: '+(p.gain>0?'+':'')+fmt(p.gain,3)+'%'
  else badge.title='Изменение не удалось измерить; вес не выдумывается.'
  choices.append(badge)
 }
 d.append(choices)
 return d
}
function rvCalibrationForMetric(meta,objective){
 const c=meta?.rvCalibrations?.[objective]
 if(c?.status==='ready'&&c.objective===objective||c?.status==='unavailable')return c
 const old=meta?.rvCalibration
 if(!old)return null
 if(old.status==='ready'&&old.objective===objective||old.status==='unavailable'&&(old.objective??meta.objective)===objective)return old
 return {status:'unavailable',reason:'metric-not-stored',objective}
}
function artifactRvPanel(k,rows,w,members,calibration){
 const calc=globalThis.GO_ARTIFACT_RV?.artifactRollValue
 if(typeof calc!=='function'||!rows.length)return null
 const panel=el('details',null,'artifact-rv')
 const title=el('summary','Роллы артефактов (RV)'), controls=el('details',null,'rv-controls')
 const stats=el('p',null,'rv-totals'), table=el('ul',null,'rv-pieces')
 const chosen=new Set(rvDefault(k,w,members))
 controls.append(el('summary','Выбрать нужные статы для просмотра'))
 const switches=el('div',null,'rv-switches')
 for(const key of rvKeys){
  const labelBox=el('label',null,'rv-switch'),input=el('input');input.type='checkbox';input.checked=chosen.has(key)
  input.addEventListener('change',()=>{if(input.checked)chosen.add(key);else chosen.delete(key);refresh()})
  labelBox.append(input,el('span',label(statNames,key)));switches.append(labelBox)
 }
 controls.append(switches)
 function refresh(){
  const keys=[...chosen]
  const scored=rows.map(({slot,art})=>({slot,art,rv:calc(art,{usefulKeys:keys})}))
  const total=sumRv(scored.map(x=>x.rv.total)),used=keys.length?sumRv(scored.map(x=>x.rv.useful)):null
  const estimated=scored.some(x=>x.rv.status==='estimated')
  stats.replaceChildren(el('strong','RV общая: '+formatRv(total,total?.exact===false||estimated)))
  if(keys.length)stats.append(el('span','RV нужных статов: '+formatRv(used,used?.exact===false||estimated),'rv-important'))
  if(total&&total.count<5)stats.append(el('span','Посчитано '+total.count+'/5 предметов','muted'))
  const items=[]
  for(const {slot,art,rv} of scored){
   const row=el('li',null,'rv-piece')
   const detail=el('div',null,'rv-piece-detail'), head=el('div',null,'rv-piece-head'), summary=el('div',null,'rv-piece-numbers')
   head.append(el('strong',label(slots,slot)),el('span',label(names.set,art.setKey),'muted'))
   const approx=rv.status==='range'||rv.status==='estimated'
   summary.append(el('span','Общая: '+formatRv(rv.total,approx)))
   if(keys.length)summary.append(el('strong','Нужные: '+formatRv(rv.useful,approx),'rv-important'))
   detail.append(head,summary)
   if(rv.substats?.length){
    const sub=el('div',null,'rv-substats')
    for(const v of rv.substats){
     const match=art.substats?.find(z=>z.key===v.key)
     const val=Number.isFinite(match?.value)?' '+fmt(match.value,2)+(v.key.endsWith('_')?'%':''):''
     const labelText=label(statNames,v.key)+val+' · '+formatRv(v.rv,v.rv?.exact===false)+' RV'
     sub.append(el('span',labelText,v.isUseful?'rv-substat useful':'rv-substat'))
    }
    detail.append(sub)
   }else detail.append(el('span','Недостаточно данных для оценки допстатов.','muted'))
   row.append(relicIcon(art.setKey,slot,art.rarity),detail);items.push(row)
  }
  table.replaceChildren(...items)
 }
 // Don't reconstruct the entire result screen's values before the panel is opened.
 let loaded=false
 panel.addEventListener('toggle',()=>{if(panel.open&&!loaded){loaded=true;refresh()}})
 panel.append(title,stats,controls,table)
 const learned=calibratedStatPanel(calibration);if(learned)panel.append(learned)
 return panel
}
// Team optimizer copy controls v1 (explicit access; no persistence or requests).
const teamCopyIdLike = /^(?:(?:artifact|weapon)[ _-]*\d+|(?:syn-)?[aw]-\d+|\d+)$/i
function teamCopyLabel(dict,key,id){
 if(typeof key!=='string'||!key||(key===id||teamCopyIdLike.test(key))&&!Object.hasOwn(dict,key))return ''
 const label=Object.hasOwn(dict,key)?dict[key]:key
 return typeof label==='string'?label.replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,100):''
}
function teamCopyLoadout(row,members,inv){
 const {weapons:weaponIndex,artifacts:artifactIndex}=uiInventoryIndexes(inv)
 const charName=key=>teamCopyLabel(names.char,key)
 const signedStat=(key,value)=>[teamCopyLabel(statNames,key),Number.isFinite(value)?fmt(value,2)+(key?.endsWith('_')?'%':''):''].filter(Boolean).join(' ')
 const from=(owner,hero)=>owner&&!sameUiGearOwner(owner,hero)&&charName(owner)?'снять с героя: '+charName(owner):''
 const source=row?.simulation
 const lines=[members.slice(0,4).map(charName).filter(Boolean).join(' · ')]
 if(Number.isFinite(source?.dps)&&source.dps>0){
  const values=['Симуляция: средний '+fmt(source.dps)+' DPS']
  if(Number.isFinite(source.cumulativePeak?.dps)&&source.cumulativePeak.dps>0){
   const p=source.cumulativePeak
   values.push('пик '+fmt(p.dps)+' DPS'+(Number.isFinite(p.atSeconds)?' ('+fmt(p.atSeconds,2)+' с)':''))
  }
  if(Number.isInteger(source.rounds)&&source.rounds>0)values.push('кругов: '+source.rounds)
  lines.push(values.join(' · '))
 }
 // Copying a result out of its role tab must not lose who actually led damage.
 if(row?.rankedCarryRole==='other'&&verifiedOtherCarryRow(row)){
  lines.push('Другой герой наносит больше урона',
   'Лидер урона: '+charName(row.highestDpsCharacter)+' · '+fmt(row.highestCharacterDps)+' DPS',
   'Выбранный герой: '+charName(members[0])+' · '+fmt(row.selectedCharacterDps)+' DPS')
 }
 const rotation=row?.rotation||row?.simulation?.rotation
 const rotationName=teamCopyLabel({},rotation?.label||rotation?.description)
 if(rotationName)lines.push('Ротация: '+rotationName)
 for(const hero of members.slice(0,4)){
  const g=row.assignments?.[hero]
  lines.push('',charName(hero)||'Персонаж')
  if(showsTravelerTraining(source,hero))lines.push(travelerTrainingNotice)
  if(source?.supported===true&&source.method==='gcsim'&&source.memberDps&&Object.hasOwn(source.memberDps,hero)&&Number.isFinite(source.memberDps[hero])&&source.memberDps[hero]>=0)
   lines.push('Личный DPS: '+fmt(source.memberDps[hero]))
  if(!g){lines.push('Экипировка не назначена');continue}
  const owned=g.weaponId!=null?weaponIndex.get(String(g.weaponId)):undefined
  const weapon=g.weapon&&typeof g.weapon==='object'?{...owned,...g.weapon}:owned||{key:g.weapon}
  const weaponName=teamCopyLabel(names.weapon,weapon?.key||weapon?.name,g.weaponId)
  lines.push('Оружие: '+(weaponName||'не назначено')+(Number.isInteger(weapon?.refinement)?' R'+weapon.refinement:'')+(Number.isInteger(weapon?.level)?' · ур. '+weapon.level:'')+(from(weapon?.location,hero)?' · '+from(weapon.location,hero):''))
  for(const [i,[slot,slotName]] of Object.entries(slots).entries()){
   const entries=g.artifacts??{}
   const part=Array.isArray(entries)?entries.find(a=>a?.slotKey===slot):entries[slot]
   const id=typeof part==='string'?part:g.artifactIds?.[i]
   const stored=id!=null?artifactIndex.get(String(id)):undefined
   const art=part&&typeof part==='object'?{...stored,...part}:stored
   if(!art){lines.push(slotName+': не назначен');continue}
   const set=teamCopyLabel(names.set,art.setKey,art.id||id)
   const details=[set+(Number.isInteger(art.level)?' +'+art.level:''),signedStat(art.mainStatKey),from(art.location,hero)].filter(Boolean)
   const stats=(Array.isArray(art.substats)?art.substats:[]).slice(0,4).map(s=>signedStat(s?.key,s?.value)).filter(Boolean)
   lines.push(slotName+': '+(details.length?details.join(' · '):'—')+(stats.length?' | '+stats.join(', '):''))
  }
 }
 return lines.filter((x,i)=>i!==0||x).join('\n')
}
function teamCopyControl(caption,getText){
 const box=el('div',null,'team-copy-action'), button=el('button',caption,'secondary team-copy-button'), status=el('span',null,'team-copy-status')
 button.type='button';status.setAttribute('role','status');box.append(button,status)
 let fallback=null
 function removeFallback(){if(fallback){fallback.remove();fallback=null}}
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true;status.textContent='';removeFallback()
  try{
   const raw=getText()
   if(typeof raw!=='string'||!raw.trim()){status.textContent='Нет текста';return}
   try{
    if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable')
    await navigator.clipboard.writeText(raw);status.textContent='Скопировано'
   }catch{
    fallback=el('textarea',null,'team-copy-fallback')
    fallback.readOnly=true;fallback.rows=4;fallback.value=raw;fallback.setAttribute('aria-label',caption+' вручную')
    box.append(fallback);fallback.focus();fallback.select();status.textContent='Выделено. Ctrl+C / ⌘C'
   }
  }catch{status.textContent='Не удалось скопировать'}
  finally{button.disabled=false}
 }
 return box
}
// Display only the concrete owned piece the optimizer found for this slot.
function offSetUpgradeView(proposal,worn,wearer,slot){
 const a=proposal?.candidate, b=proposal?.borrowed, target=proposal?.targetLevel
 const max=[0,4,4,12,16,20]
 const rank=Number.isInteger(a?.rarity)?max[a.rarity]:undefined
 const sameItem=(x,y)=>x?.id!=null&&y?.id!=null&&String(x.id)===String(y.id)
 if(!a||!b||!worn||b.slotKey!==slot||a.slotKey!==slot||
    !b.location||sameUiGearOwner(b.location,wearer)||sameItem(a,b)||
    !Number.isInteger(a.level)||a.level<0||!rank||target!==rank||a.level>=target||
    !Object.hasOwn(names.set,a.setKey)||!Object.hasOwn(statNames,a.mainStatKey)||
    !Array.isArray(a.substats))return null
 // Do not display a stale item suggestion on another result/metric's build.
 if(worn.id!=null&&b.id!=null&&!sameItem(worn,b))return null
 if(worn.setKey!==b.setKey||worn.mainStatKey!==b.mainStatKey||worn.level!==b.level||
    worn.rarity!==b.rarity||worn.location!==b.location)return null
 const substats=a.substats.filter(x=>x&&Object.hasOwn(statNames,x.key)&&
    Number.isFinite(x.value)&&x.value>0)
   .slice(0,4).map(x=>statNames[x.key].replace(/%$/,'')+' '+fmt(x.value,2)+(x.key.endsWith('_')?'%':''))
 return {candidate:a,target,set:names.set[a.setKey],main:statNames[a.mainStatKey],substats}
}
function renderOffSetUpgrade(offer){
 const a=offer.candidate, block=el('div',null,'off-set-upgrade'), info=el('div',null,'off-set-upgrade-info'), name=el('span',null,'off-set-upgrade-title')
 name.append(el('strong','Замена · '+offer.set),el('span','+'+a.level+' → +'+offer.target,'off-set-upgrade-level'))
 info.append(name,el('span','Главный стат: '+offer.main,'off-set-upgrade-main'))
 if(offer.substats.length)info.append(el('span',offer.substats.join(' · '),'stats'))
 info.append(el('span','Будущие роллы случайны.','off-set-upgrade-note'))
 block.append(relicIcon(a.setKey,a.slotKey,a.rarity),info)
 return block
}
// Old compact history omitted RV roll counts; restore metadata only from
// the exact physical artifact in the current, hash-scoped inventory.
function displayedArtifact(part,id,ownedArtifacts){
 const object=part&&typeof part==='object'&&!Array.isArray(part)
 const key=object?(part.id==null||part.id===''?id:part.id):typeof part==='string'?part:id
 const stored=key!=null?ownedArtifacts.get(String(key)):undefined
 return object?{...stored,...part}:stored
}
function gearCard(k,g,sim,members,calibration,offSetUpgrade){
 const box=el('details',null,'char'), heading=el('summary'),line=el('span',null,'char-heading'), strip=el('span',null,'relic-strip')
 line.append(person(k))
 const indexes=uiInventoryIndexes(inventory),owned=g?.weaponId!=null?indexes.weapons.get(String(g.weaponId)):undefined
 const w=typeof g?.weapon==='object'&&g.weapon!==null?{...owned,...g.weapon,ascension:g.weapon.ascension??owned?.ascension}:owned||{key:g?.weapon}
 const rawName=w.key||w.name
 const weaponName=typeof rawName==='string'&&(Object.hasOwn(names.weapon,rawName)||rawName!==g?.weaponId&&!/^weapon[_ -]?\d+$/i.test(rawName))?label(names.weapon,rawName):null
 const shownWeapon=weaponName?w:{}
 if(weaponName){
  const row=el('span',null,'char-weapon visual-gear')
  row.append(weaponIcon(shownWeapon),el('span',weaponName+(w.refinement?' R'+w.refinement:'')))
  line.append(row)
 }
 heading.append(line);box.append(heading)
 if(showsTravelerTraining(sim,k))box.append(el('p',travelerTrainingNotice,'note'))
 if(Number.isFinite(sim?.memberDps?.[k]))box.append(el('p','Личный DPS: '+fmt(sim.memberDps[k])+(Number.isFinite(sim.burstCasts?.[k])?' · ульт за '+sim.rounds+' круг(а): '+fmt(sim.burstCasts[k],2):''),'line'))
 const variants=sim?.sampleBurstVariants?.[k]
 if(k==='Flins'&&Number.isInteger(variants?.full)&&Number.isInteger(variants?.mini))box.append(el('p','Контрольный прогон: '+variants.full+' больших Q · '+variants.mini+' малых Q','line'))
 if(!g){box.append(el('p','Для персонажа нет назначенной экипировки.','note'));return box}
 const weaponLine=el('p',null,'line gear-weapon-detail')
 weaponLine.append(weaponIcon(shownWeapon),el('span','Оружие: '+(weaponName||'сведения недоступны')+(w.refinement?' R'+w.refinement:'')+(w.level?' · ур. '+w.level:'')+(w.location&&!sameUiGearOwner(w.location,k)?' · снять с '+nameOf(w.location):'')))
 box.append(weaponLine)
 const ul=el('ul',null,'gear'), sets=new Map(), rvRows=[]
 let hasOffSetUpgrade=false
 for(const [s,sn] of Object.entries(slots)){
  const arts=g.artifacts||{}, ai=Object.keys(slots).indexOf(s), v=Array.isArray(arts)?arts.find(x=>x?.slotKey===s):arts[s],id=g.artifactIds?.[ai]
  const art=displayedArtifact(v,id,indexes.artifacts)
  const li=el('li'), item=el('span',null,'relic-info')
  li.append(relicIcon(art?.setKey,s,art?.rarity),item)
  strip.append(relicIcon(art?.setKey,s,art?.rarity))
  item.append(el('span',sn+' · ','slot'))
  if(!art)item.append(el('span',id?'сведения недоступны':'не назначен'))
  else{
   rvRows.push({slot:s,art})
   if(art.setKey&&(!uiPrayerCirclets.has(art.setKey)||s==='circlet'))sets.set(art.setKey,(sets.get(art.setKey)||0)+1)
   item.append(el('span',label(names.set,art.setKey)+' +'+(art.level??'?')+' · '+label(statNames,art.mainStatKey)))
   const ss=(Array.isArray(art.substats)?art.substats:[]).filter(x=>x.key).map(x=>label(statNames,x.key)+' '+fmt(x.value,1)+(x.key.endsWith('_')?'%':'')).join(' · ')
   item.append(el('span',[ss,art.location&&!sameUiGearOwner(art.location,k)?'снять с '+nameOf(art.location):''].filter(Boolean).join(' | '),'stats'))
   const offer=offSetUpgradeView(offSetUpgrade,art,k,s)
   if(offer){item.append(renderOffSetUpgrade(offer));hasOffSetUpgrade=true}
  }
  ul.append(li)
 }
 const setSummary=[...sets].filter(([key,n])=>n>=2||uiPrayerCirclets.has(key)).sort((a,b)=>b[1]-a[1])
 if(setSummary.length){
  const badges=el('span',null,'char-set')
  for(const [key,n] of setSummary){
   const b=el('span',null,'set-badge')
   const effectIgnored=n>=4&&g.uncreditedSet===key
   const single=uiPrayerCirclets.has(key)
   b.append(relicIcon(key,single?'circlet':'flower'),el('span',(effectIgnored?'4 предмета · ':(single?'1':n>=4?'4':'2')+'× ')+label(names.set,key)))
   if(effectIgnored)b.title='Выбраны за характеристики. Снижение Дендро сопротивления не помогает этому отряду.'
   badges.append(b)
  }
  line.append(badges)
 }
 if(hasOffSetUpgrade)strip.append(el('span','Есть замена','off-set-upgrade-indicator'))
 line.append(strip);box.append(ul);const rv=artifactRvPanel(k,rvRows,w,members,calibration);if(rv)box.append(rv);return box
}
// Keep the human source notes next to the numbers: a verified simulator run
// does not turn estimated implementation details into measured game facts.
function appendRotationContext(container,rot,includeTitle=false){
 if(!rot)return
 if(includeTitle&&typeof rot.label==='string'&&rot.label)container.append(el('h4',rot.label,'rotation-title'))
 if(typeof rot.description==='string'&&rot.description.trim())container.append(el('p',rot.description,'note'))
 if(typeof rot.instructions==='string'&&rot.instructions.trim()&&rot.instructions!==rot.description)container.append(el('p',rot.instructions,'note'))
 const author=rot.sourceAuthor??rot.author
 if(typeof author==='string'&&author.trim())container.append(el('p','Автор источника: '+author,'note'))
 const steps=Array.isArray(rot.steps)?rot.steps.filter(s=>typeof s?.character==='string'&&typeof s.actions==='string'&&s.actions.trim()):[]
 if(steps.length){
  const group=el('details',null,'rotation-human-steps'),ordered=el('ol')
  group.append(el('summary','Порядок действий'))
  for(const step of steps)ordered.append(el('li',nameOf(step.character)+' · '+step.actions))
  group.append(ordered);container.append(group)
 }
}
function appendRotationCode(container,rot,includeTitle=false){
 appendRotationContext(container,rot,includeTitle)
 const code=typeof rot?.body==='string'&&rot.body.trim()?rot.body:null
 if(code){
  const pre=el('pre',null,'rotation-code')
  pre.append(el('code',code));container.append(teamCopyControl('Копировать ротацию',()=>code),pre)
 }else container.append(el('p','Код ротации недоступен.','note'))
 if(typeof rot?.source==='string'&&/^https:\/\//.test(rot.source)){
  const derived=rot.kind==='generated'||rot.generated===true
  const link=el('a',derived?'Основа ротации':'Источник ротации','source')
  link.href=rot.source;link.target='_blank';link.rel='noopener noreferrer'
  if(derived)link.title='Гайд или комбо, на которых основан вариант. Последовательность собрана оптимизатором.'
  container.append(link)
 }
}
// A replay is independent of ranking/history, but the numbers still need
// the same measured contract and exact context as the submitted scenario.
function verifiedReplayReceipt(result,request,strict){
 const m=result?.meta,r=result?.rotation,spec=request.customRotation,base=spec.baseId||null
 const members=request.members,sameRoster=x=>Array.isArray(x)&&x.length===members.length&&new Set(x).size===members.length&&members.every(k=>x.includes(k))
 if(m?.nativeRoundProof!==strict||m.rounds!==request.rounds||m.objective!==request.objective||m.freezable!==request.freezable||
    m.targetLevel!==request.targetLevel||m.targetResistance!==request.targetResistancePct/100||
    ![254123,...(strict?[]:[null])].includes(m.seed)||!Array.isArray(m.members)||m.members.length!==members.length||m.members.some((k,i)=>k!==members[i])||
    !r||r.kind!=='custom'||r.baseId!==base||!(r.id==='custom-local'||base&&r.id===base)||!sameRoster(r.members)||typeof r.body!=='string')return null
 // The server either retains the exact trusted source, or removes comments
 // and canonicalizes repeat/parameter order in already validated input.
 // This is response correlation, not a substitute for the server parser.
 const raw=spec.body.trim(),normalized=raw.replace(/(?:\/\/|#)[^\r\n]*/g,'').trim().replace(/(:\s*\d+)(\s*)(\[[^\[\]]*\])/g,(_,repeat,gap,params)=>params+gap+repeat)
 if(r.body.trim()!==raw&&r.body!==normalized)return null
 const verified=(sim,id)=>typeof id==='string'&&sim?.supported===true&&sim.method==='gcsim'&&sim.profileId===id&&
  sim.rounds===m.rounds&&sim.iterations===96&&sim.seed===m.seed&&sim.targetLevel===m.targetLevel&&sim.targetResistance===m.targetResistance&&
  Number.isFinite(sim.dps)&&sim.dps>=0&&Number.isFinite(sim.duration)&&sim.duration>0&&
  members.every(k=>Object.hasOwn(sim.memberDps||{},k)&&Number.isFinite(sim.memberDps[k])&&sim.memberDps[k]>=0)&&
  (!strict||completeTeamResultProof({results:[{simulation:sim}]},true))
 if(!verified(result.custom,r.id))return null
 return {strict,reference:verified(result.reference,base)?result.reference:null}
}
function rotationEditor(rot,row,meta){
 if(!inventory||!Array.isArray(row?.members)||row.members.length!==4)return null
 const gear=Object.fromEntries(row.members.map(k=>[k,{weaponId:row.assignments?.[k]?.weaponId,artifactIds:row.assignments?.[k]?.artifactIds}]))
 if(row.members.some(k=>!gear[k].weaponId||gear[k].artifactIds?.length!==5))return null
 const wrapper=el('details',null,'rotation-editor')
 const opener=el('summary','✎ Изменить ротацию','editor-open')
 wrapper.append(opener)
 const labelBox=el('label','Команды одного круга'),area=el('textarea',null,'rotation-input')
 area.value=typeof rot?.body==='string'?rot.body:'';area.rows=8;area.maxLength=5000;area.spellcheck=false;area.placeholder='mona skill,burst; skirk skill,attack:5,dash;'
 labelBox.append(area);wrapper.append(labelBox)
 if(rot?.id==='source-guide-furina-c6-pneuma-plunge-xilonen')wrapper.append(el('p','В исходнике есть пауза 11 с. Для своей ротации убери первый блок и проверь вариант заново.','note'))
 const tools=el('div',null,'rotation-edit-actions'), runButton=el('button','Проверить на этой сборке','primary'), addButton=el('button','Добавить к подбору этого отряда','secondary'), reset=el('button','Очистить код','secondary')
 const roundsLabel=el('label','Круги'),rounds=el('select')
 for(let n=2;n<=6;n++)rounds.append(new Option(String(n),String(n)))
 const measuredRounds=row.simulation?.supported===true&&row.simulation?.iterations===96?row.simulation.rounds:meta?.rounds
 rounds.value=String(Number.isInteger(measuredRounds)&&measuredRounds>=2&&measuredRounds<=6?measuredRounds:2);roundsLabel.append(rounds)
 for(const b of [runButton,addButton,reset])b.type='button'
 tools.append(roundsLabel,runButton,addButton,reset);wrapper.append(tools)
 if(!caps?.customRotation){
   runButton.disabled=true;addButton.disabled=true
   opener.title='Для проверки нужен актуальный локальный сервер.'
 }
 const out=el('div',null,'rotation-replay')
 out.setAttribute('role','status');wrapper.append(out)
 const members=row.members
 const make=()=>({members:rot?.members??members,baseId:rot?.baseId??rot?.id??'',body:area.value})
 let activeReplay=null
 // A measured result is meaningful only for the submitted commands and
 // number of rounds. Editing either invalidates even a completed replay.
 function invalidateReplay(){
  if(activeReplay){activeReplay.abort();out.textContent='Проверка остановлена.'}
  else out.replaceChildren()
 }
 area.addEventListener('input',invalidateReplay);rounds.addEventListener('change',invalidateReplay)
 reset.onclick=()=>{area.value='';invalidateReplay();area.focus()}
 addButton.onclick=()=>{
  if(!area.value.trim()){out.textContent='Вставь команды ротации.';return}
  const carry=$('carry').value
  if(carry!==members[0]){out.textContent='Сначала выбери этого главного героя.';return}
  const skipped=excludedKeys().filter(k=>members.includes(k))
  if(skipped.length){out.textContent='Сначала верни в подбор: '+skipped.map(nameOf).join(', ')+'.';return}
  const locked=members.slice(1)
  const useManual=manualActive()||carryMode(carry)==='manual'
  if(useManual)manualChoices.add(carry)
  else {automaticMode='gear';manualChoices.delete(carry)}
  for(const s of locks)s.value=''
  refreshLocks();for(const [i,k] of locked.entries())locks[i].value=k;refreshLocks()
  if(locks.some((x,i)=>x.value!==locked[i])){out.textContent='Не удалось закрепить этот состав в форме.';return}
  if(useManual){
   manualDrafts.set(carry,area.value);$('manual-rotation').value=area.value;refreshSearchState()
  }else {customNext={carry,spec:make()};showCustomNext()}
  out.textContent='';status('Своя ротация добавлена. Нажми «Оптимизировать отряд».');changeTeamResultDraft()
 }
 runButton.onclick=async()=>{
  if(comparisonRunning){out.textContent='Дождись сравнения двух отрядов.';return}
  if(running||teamPendingKey||liveReplays.size||localInventoryBusy||teamHistoryLoading||scoreServiceChanged||!sharedInventoryFresh||!wrapper.isConnected){out.textContent='Дождись завершения текущего расчёта.';return}
  if(!area.value.trim()){out.textContent='Вставь команды ротации.';return}
  const c=new AbortController(),original=inventory,rotation=make(),count=Number(rounds.value)
  activeReplay=c;liveReplays.add(c);resultReplays.add(c);refreshSearchState();runButton.disabled=true;out.textContent='Проверяю сценарий с теми же вещами…'
  const isCurrent=()=>activeReplay===c&&!c.signal.aborted&&wrapper.isConnected&&inventory===original&&sharedInventoryFresh&&!scoreServiceChanged&&area.value===rotation.body&&Number(rounds.value)===count
  try{
    const objective=meta?.objective||$('dps-goal').value
    const body={inventory:goodForRequest(),carry:members[0],members,loadout:gear,customRotation:rotation,rounds:count,objective,
       targetLevel:meta?.targetLevel??100,targetResistancePct:Number.isFinite(meta?.targetResistance)?meta.targetResistance*100:10,freezable:meta?.freezable??false}
    const http=await scoreFetch('/api/team-optimizer/replay',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal})
    if(!http.headers.get('content-type')?.includes('json'))throw Error('Перезапусти локальный оптимизатор для проверки своей ротации.')
    const r=await http.json();if(!isCurrent()){if(!c.signal.aborted&&wrapper.isConnected)out.replaceChildren();return}
    if(!http.ok)throw Error(r.error||'Локальный расчёт не завершился.')
    if(!r.custom?.supported)throw Error(r.custom?.reason||'Симулятор не смог выполнить эту цепочку.')
    const receipt=verifiedReplayReceipt(r,body,caps?.nativeRoundProof===true)
    if(!receipt)throw Error('Локальный сервис вернул неполный результат.')
    const compare=el('div',null,'compare-grid replay-grid'),original=receipt.reference
    if(original)compare.append(replayCard('Исходная ротация',original,objective))
    compare.append(replayCard('Моя ротация',r.custom,objective,original))
    out.replaceChildren(compare)
    if(r.reference!=null&&!original)out.append(el('p','Исходная ротация не подтверждена для этих условий.','note warn'))
    if(!receipt.strict)out.append(el('p','Старый движок: все круги 96 прогонов не подтверждены.','note warn'))
  }catch(e){if(isCurrent()&&e?.name!=='AbortError')out.textContent='Проверка не завершилась: '+e.message;else if(!c.signal.aborted&&wrapper.isConnected)out.replaceChildren()}
  finally{activeReplay=null;resultReplays.delete(c);liveReplays.delete(c);runButton.disabled=false;refreshSearchState()}
 }
 return wrapper
}
function renderRotation(rot,row,meta){
 const box=el('section',null,'rotation')
 box.setAttribute('aria-label','Ротация отряда')
 const head=el('div',null,'block-head')
 head.append(el('h3','Ротация'));box.append(head)
 appendRotationCode(box,rot,true)
 const editor=rotationEditor(rot,row,meta);if(editor)box.append(editor)
 return box
}
function validPeak(x){return Number.isFinite(x?.cumulativePeak?.dps)&&Number.isFinite(x.cumulativePeak.atSeconds)}
function peakLabel(sim,cls=''){
 if(!validPeak(sim))return null
 const p=sim.cumulativePeak
 const node=el('span','Пик '+fmt(p.dps)+' DPS · '+fmt(p.atSeconds,2)+' с','dps-peak '+cls)
 node.title='Максимум среднего накопленного урона отряда / прошедшего времени. С шагом '+fmt(p.stepSeconds,2)+' с, начиная с '+fmt(p.fromSeconds,1)+' с и до конца самого короткого прогона. Методика в игре может отличаться.'
 return node
}
function dpsLabels(sim,objective,ranked=true,meanClass='dps-value'){
 const block=el('span',null,'dps-pair')
 const final=el('strong','Средний '+fmt(sim.dps)+' DPS',meanClass+(objective==='average'&&ranked?' ranked-dps':''))
 final.title='Средний DPS за полный забег симулятора.'
 block.append(final)
 const peak=peakLabel(sim,objective==='peak'&&ranked?'ranked-dps':'')
 if(peak)block.append(peak)
 else if(objective==='peak')block.append(el('span','Пик: нет данных','dps-unavailable'))
 return block
}
// Verified easier rotation: figures come from the same owned build and paired run.
function simplerRotationView(row,objective){
 const a=row?.simplerRotation, sim=a?.simulation, base=row?.simulation, rotation=a?.rotation
 const original=row?.rotation?.body??base?.rotation?.body
 const originalRole=measuredPersonalRole(row,base),simplerRole=measuredPersonalRole(row,sim)
 if(originalRole==='other'&&simplerRole!=='other'||originalRole==='main'&&simplerRole==='other')return null
 const positive=n=>Number.isFinite(n)&&n>0
 if(base?.supported!==true||!positive(base.dps)||sim?.supported!==true||!positive(sim?.dps)||
    typeof rotation?.body!=='string'||!rotation.body.trim()||(typeof original==='string'&&rotation.body.trim()===original.trim()))return null
 const values=s=>objective==='peak'?s?.cumulativePeak?.dps:s?.dps
 if([base,sim].some(s=>s.iterations!=null&&s.iterations!==96)||
    ['rounds','iterations','seed'].some(k=>base[k]!=null&&sim[k]!=null&&base[k]!==sim[k]))return null
 const delta=positive(values(base))&&positive(values(sim))
    ?Math.round((values(sim)/values(base)-1)*1000)/10:null
 return {rotation,dps:sim.dps,peak:positive(sim.cumulativePeak?.dps)?sim.cumulativePeak.dps:null,
    delta:Number.isFinite(delta)?delta:null,
    reason:typeof a.easeReason==='string'?a.easeReason.trim().slice(0,180):''}
}
function renderSimplerRotation(row,objective){
 const a=simplerRotationView(row,objective)
 if(!a)return null
 const box=el('details',null,'simpler-rotation'), title=el('summary'), band=el('span',null,'simpler-rotation-band')
 band.append(el('strong','Проще исполнить','simpler-rotation-tag'),
    el('span','Средний '+fmt(a.dps)+' DPS','simpler-rotation-number'))
 if(a.peak!==null)band.append(el('span','Пик '+fmt(a.peak)+' DPS','simpler-rotation-number'))
 if(a.delta!==null){
  const sign=a.delta>0?'+':a.delta<0?'−':''
  const tag=objective==='peak'?' к пику':' к среднему'
  band.append(el('span',sign+fmt(Math.abs(a.delta),1)+'%'+tag,'simpler-rotation-delta'))
 }
 const toggle=el('span','Показать ротацию','simpler-rotation-toggle')
 band.append(toggle);title.append(band);box.append(title)
 box.addEventListener('toggle',()=>{
  toggle.textContent=box.open?'Свернуть':'Показать ротацию'
  if(!box.open||box.children.length>1)return
  const detail=el('div',null,'simpler-rotation-detail')
  if(a.reason)detail.append(el('p',a.reason,'note'))
  appendRotationCode(detail,a.rotation,true)
  box.append(detail)
 })
 return box
}
function verifiedOtherAlternative(row,a){
 if(a?.rankedCarryRole!=='other'||measuredPersonalRole(row,a)!=='other')return false
 const members=memberKeys(row),dps=a.memberDps,leader=a.highestDpsCharacter
 return leader!==members[0]&&members.includes(leader)&&a.selectedCharacterDps===dps[members[0]]&&a.highestCharacterDps===dps[leader]&&members.every(k=>dps[k]<=dps[leader])
}
function renderAlternatives(alternatives,objective,row,meta){
 const easier=simplerRotationView(row,objective)?.rotation
 const opts=list(alternatives).filter(x=>Number.isFinite(x?.dps)&&
    (row.rankedCarryRole!=='other'||verifiedOtherAlternative(row,x))&&
    (!easier||!((typeof x.id==='string'&&x.id===easier.id)||x.body===easier.body)))
 if(!opts.length)return null
 const section=el('details',null,'alternatives')
 section.append(el('summary','Другие ротации того же состава · '+opts.length))
 for(const a of opts){
  const d=el('details',null,'alternative')
  const head=el('summary'), content=el('span',null,'alternative-head')
  content.append(el('strong',a.label||'Вариант'),dpsLabels(a,objective,true,'alternative-dps'))
  if(row.rankedCarryRole==='other'){const label=damageLeaderLabel(memberKeys(row)[0],a.highestDpsCharacter,a.selectedCharacterDps,a.highestCharacterDps);if(label)content.append(label)}
  const change=objective==='peak'?a.peakDifference:a.difference
  if(Number.isFinite(change))content.append(el('span','К выбранной ротации: '+(change>0?'+':change<0?'−':'')+fmt(Math.abs(change))+' DPS','muted'))
  head.append(content);d.append(head)
  const flins=a.sampleBurstVariants?.Flins
  if(Number.isInteger(flins?.full)&&Number.isInteger(flins?.mini))d.append(el('p','Контрольный прогон: '+flins.full+' больших Q · '+flins.mini+' малых Q','line'))
  appendRotationCode(d,a)
  const editor=rotationEditor(a,row,meta);if(editor)d.append(editor)
  section.append(d)
 }
 return section
}
function replayCard(title,sim,objective,reference){
 const card=el('div',null,'compare-option')
 card.append(el('h4',title),dpsLabels(sim,objective,true,'compare-dps'))
 const metric=s=>objective==='peak'?s?.cumulativePeak?.dps:s?.dps
 const base=metric(reference), edited=metric(sim)
 if(Number.isFinite(base)&&base>0&&Number.isFinite(edited)){
  const delta=(edited/base-1)*100
  card.append(el('span',(delta>0?'+':'')+fmt(delta,1)+'% к исходной','compare-delta'))
 }
 return card
}
const memberKeys=row=>(row.members||[]).map(x=>typeof x==='string'?x:x.key)
// Team optimizer measured-roster draft v1.
function makeMeasuredRosterDraft(members,sim,ctx){
 if(!ctx||ctx.busy||ctx.custom||!ctx.carry||members?.[0]!==ctx.carry||
    !Array.isArray(members)||members.length!==4||new Set(members).size!==4||
    members.filter(k=>/^Traveler(?:Anemo|Geo|Electro|Dendro|Hydro|Pyro|Cryo)?[FM]?$/.test(k)).length>1||
    sim?.supported!==true||sim.method!=='gcsim'||!Number.isFinite(sim.dps)||sim.dps<=0||
    !Number.isInteger(sim.rounds)||sim.rounds<2||!Number.isInteger(sim.iterations)||sim.iterations<96)return null
 const own=new Set(ctx.owned),excluded=new Set(ctx.excluded),pinned=ctx.pins
 if(members.some(k=>typeof k!=='string'||!own.has(k)||excluded.has(k))||!Array.isArray(pinned)||pinned.length!==3)return null
 const allies=members.slice(1),fixed=pinned.filter(Boolean)
 if(new Set(fixed).size!==fixed.length||fixed.some(k=>!allies.includes(k))||fixed.length===3)return null
 const fill=allies.filter(k=>!fixed.includes(k))
 return pinned.map(k=>k||fill.shift())
}
function draftFromMeasuredRoster(out,members,sim,button){
 const active=typeof teamSearchRequest==='function'?teamSearchRequest():null
 const manual=typeof manualActive==='function'&&manualActive()
 const hasQueued=typeof customNext!=='undefined'&&!!customNext
 const ctx={carry:$('carry').value,owned:charKeys(),
  excluded:Array.from($('excluded').selectedOptions,o=>o.value),
  pins:locks.map(s=>s.value),
  // Successful results render just before finally releases the job.
  // Gate only the actual click by live job state.
  busy:false,
  custom:!!active?.customRotation||manual||hasQueued||$('mode').value==='manual'}
 const wanted=makeMeasuredRosterDraft(members,sim,ctx)
 if(!wanted)return null
 const origin=inventory
 const pick=button??el('button','Закрепить состав','secondary team-use-roster')
 pick.type='button'
 pick.onclick=()=>{
  if(inventory!==origin||!pick.isConnected||lastResults!==out)return
  const current=typeof teamSearchRequest==='function'?teamSearchRequest():null
  const banned=Array.from($('excluded').selectedOptions,o=>o.value),before=locks.map(s=>s.value)
  const proposed=makeMeasuredRosterDraft(members,sim,{
   carry:$('carry').value,owned:charKeys(),excluded:banned,pins:before,
   busy:!!running||typeof teamPendingKey!=='undefined'&&!!teamPendingKey,
   custom:!!current?.customRotation||(typeof manualActive==='function'&&manualActive())||
      (typeof customNext!=='undefined'&&!!customNext)||$('mode').value==='manual',
  })
  if(!proposed)return
  // Do not dispatch synthetic change/submit events. The previous measured
  // result remains visible, and only explicit next submit will run a search.
  for(let i=0;i<locks.length;i++){
   if(!before[i]){locks[i].value=proposed[i];refreshLocks()}
  }
  if(locks.some((n,i)=>n.value!==proposed[i])){
   for(let i=0;i<locks.length;i++)if(!before[i])locks[i].value=''
   refreshLocks()
   return
  }
  // The locks apply to the next calculation, not to the result on screen.
  // Keep its request key and its copy/compare controls unchanged.
  for(const pinned of $('results').querySelectorAll('.team-use-roster'))pinned.remove()
  $('start').textContent='Оптимизировать отряд'
  $('start').focus({preventScroll:true})
  status('Состав закреплён для следующего расчёта. Пока показан предыдущий результат.')
 }
 return pick
}
function damageLeaderLabel(selected,leader,selectedDps,leaderDps){
 if(typeof leader!=='string'||typeof selected!=='string'||selected===leader||!Number.isFinite(selectedDps)||!Number.isFinite(leaderDps)||leaderDps<=selectedDps)return null
 const node=el('span',null,'other-damage-leader')
 for(const [label,k,value] of [['Лидер урона:',leader,leaderDps],['Выбранный герой:',selected,selectedDps]]){
  const line=el('span',null,'other-damage-leader-line')
  line.append(el('span',label),el('strong',nameOf(k)),el('span',fmt(value)+' DPS'));node.append(line)
 }
 return node
}
function otherDamageLeaderLabel(row){
 return verifiedOtherCarryRow(row)?damageLeaderLabel(memberKeys(row)[0],row.highestDpsCharacter,row.selectedCharacterDps,row.highestCharacterDps):null
}
// Explicit guide opt-in: separate local result, fresh owned gear, no mutation
// of the displayed winning build, comparison slots, or saved project history.
// A guide is offered only for the exact four matching owned heroes. Capability
// negotiation keeps older servers that lack support views main-only.
function guideChoicesForRoster(opts,m){
 if(!Array.isArray(opts)||!Array.isArray(m)||m.length!==4||new Set(m).size!==4)return []
 return opts.filter(x=>Array.isArray(x?.members)&&x.members.length===4&&new Set(x.members).size===4&&
  x.members.every(k=>m.includes(k))&&(x.members[0]===m[0]||x.anySelected===true))
}
function guideChoiceEligible(choice,owned){
 const min=choice?.requiresConstellations
 if(min===undefined)return true
 if(!min||typeof min!=='object'||Array.isArray(min)||!Array.isArray(owned?.characters))return false
 return Object.entries(min).every(([k,v])=>choice.members?.includes(k)&&Number.isInteger(v)&&v>=1&&v<=6&&owned.characters.some(c=>c.key===k&&Number.isInteger(c.constellation)&&c.constellation>=v))
}
// This separate result never enters ordinary ranking or project history. Use
// the same strict receipt and physical item checks as ordinary ranked cards.
function validGuideResult(result,choice,payload,owned){
 if(!guideChoiceEligible(choice,owned)||!result||result.guideId!==choice.id||result.objective!==payload.objective||
   !Number.isInteger(result.tried)||result.tried<0||result.tried>12||!Number.isInteger(result.verified)||result.verified<0||result.verified>result.tried)return false
 const v=result.selected,s=v?.simulation,r=v?.rotation,m=[payload.carry,...payload.locked]
 if(v===null)return result.verified===0
 if(!v||result.verified===0||!Array.isArray(v.members)||v.members.length!==4||new Set(v.members).size!==4||v.members[0]!==m[0]||!m.every(k=>v.members.includes(k))||
  r?.id!==choice.id||r.source!==choice.source||r.kind!=='curated'||typeof r.body!=='string'||!r.body||!Array.isArray(r.members)||r.members.length!==4||r.members.some((k,i)=>k!==choice.members[i])||
  s?.method!=='gcsim'||s.profileId!==choice.id||s.rounds!==payload.rounds||s.targetLevel!==payload.targetLevel||s.targetResistance!==payload.targetResistancePct/100||s.seed!==254123||
  !Number.isFinite(s.duration)||s.duration<=0||!Number.isFinite(s.dps)||s.dps<=0||s.supported!==true||
  !['main','other'].includes(v.role)||measuredPersonalRole(v)!==v.role||
  !Number.isFinite(v.score)||v.score!==(payload.objective==='peak'?s.cumulativePeak?.dps:s.dps)||
  !completeTeamResultProof({results:[v]},true)||!historyPhysicalRowsValid({results:[v]}))return false
 const idx=uiInventoryIndexes(owned),slots=['flower','plume','sands','goblet','circlet']
 return !!v.assignments&&m.every(k=>{const g=v.assignments[k];return g&&idx.weapons.has(String(g.weaponId))&&Array.isArray(g.artifactIds)&&g.artifactIds.length===5&&
  g.artifactIds.every((id,i)=>id!=null&&idx.artifacts.get(String(id))?.slotKey===slots[i])})
}
function refreshGuideForm(){
 const host=$('fixed-guide-picker');if(!host)return
 const clear=()=>{host.guidePanel?.cancelGuide?.();host.guidePanel=null;host.replaceChildren()}
 // A blank required resistance field is not 0% resistance. Fixed guides
 // obey the same form constraints as ordinary optimization.
 const context=()=>{
  if(scoreServiceChanged||!caps?.guideGearOptions||caps.nativeRoundProof!==true||!isLocal||!inventory||!sharedInventoryFresh||$('mode').value!=='gear'||!$('query').checkValidity())return null
  const m=[$('carry').value,...locks.map(s=>s.value)]
  const objective=$('dps-goal').value,meta={rounds:Number($('rounds').value),targetLevel:Number($('target-level').value),targetResistance:Number($('target-resistance').value)/100,
   freezable:$('freezable').value==='true',artifactLevelFilter:$('artifact-level-filter').checked}
  return {m,meta,objective,key:JSON.stringify([m,objective,meta,excludedKeys()])}
 }
 const form=context()
 if(!form){clear();host.hidden=true;delete host.dataset.key;delete host.guideInventory;return}
 const {m,meta,objective,key}=form,original=inventory
 if(host.dataset.key===key&&host.guideInventory===inventory)return
 host.dataset.key=key;host.guideInventory=inventory
 // Check the exact captured form on click and response, including number
 // edits that have not emitted a change/blur event yet. Result-card guides
 // deliberately use their own already measured conditions instead.
 const panel=sourceGearPicker({members:m},meta,objective,false,()=>inventory===original&&context()?.key===key)
 clear();host.hidden=!panel;host.guidePanel=panel
 if(panel)host.append(panel)
}
function sourceGearPicker(row,meta,objective,resultBound=false,formMatches=null){
 const m=(row.members??[]).map(x=>typeof x==='string'?x:x?.key),opts=caps?.guideGearOptions
 if(!Array.isArray(opts)||caps.nativeRoundProof!==true||!isLocal||!sharedInventoryFresh||!inventory||m.some(k=>excludedKeys().includes(k)))return null
 const matching=guideChoicesForRoster(opts,m),choices=matching.filter(c=>guideChoiceEligible(c,inventory))
 if(!choices.length)return matching.some(c=>c.requiresConstellations?.Diona===6)?el('p','Для этого гайда требуется Диона C6.','note'):null
 const panel=el('details',null,'guide-gear-picker'),sel=el('select'),button=el('button','Подобрать вещи по гайду','secondary'),out=el('div')
 const labelBox=el('label','Ротация из гайда');labelBox.append(sel)
 for(const c of choices)sel.append(new Option(c.label,c.id))
 button.type='button';out.setAttribute('role','status')
 panel.append(el('summary','Гайды: подобрать вещи под точную ротацию'),labelBox,button,out)
 let active=null
 panel.cancelGuide=()=>active?.abort()
 sel.onchange=()=>out.replaceChildren()
 button.onclick=async()=>{
  if(active){active.abort();out.textContent='Проверка остановлена.';return}
  if(formMatches&&!formMatches()){out.textContent='Параметры формы изменились. Выбери гайд заново.';return}
  if(running||comparisonRunning||localInventoryBusy||teamHistoryLoading||scoreServiceChanged||liveReplays.size||!sharedInventoryFresh){out.textContent='Дождись завершения текущего расчёта.';return}
  const original=inventory,id=sel.value,choice=choices.find(c=>c.id===id),controller=new AbortController()
  if(!choice)return
  active=controller;liveReplays.add(controller);guideReplays.add(controller);if(resultBound)resultReplays.add(controller);sel.disabled=true;button.textContent='Остановить проверку';refreshSearchState()
  out.textContent='Проверяю гайд с вещами из этого инвентаря…'
  try{
   const payload={inventory:goodForRequest(),carry:m[0],locked:m.slice(1),excluded:excludedKeys(),mode:'gear',guideId:id,objective,rounds:meta?.rounds??2,
    artifactLevelFilter:meta?.artifactLevelFilter!==false,freezable:meta?.freezable??true,targetLevel:meta?.targetLevel??100,targetResistancePct:Math.round((meta?.targetResistance??.1)*1000000)/10000}
   const http=await scoreFetch('/api/team-optimizer/guide-gear',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal})
   const result=await http.json()
   if(controller.signal.aborted||original!==inventory||!panel.isConnected)return
   if(formMatches&&!formMatches()){out.replaceChildren();return}
   if(!http.ok||!validGuideResult(result,choice,payload,original))throw Error(result.error||'Не удалось проверить этот гайд.')
   const v=result.selected
   if(!v){out.textContent=!result.tried?'В инвентаре не нашлось полного подходящего комплекта.':result.reasons?.length===1&&result.reasons[0]==='required-burst-missing'?'На проверенных комплектах не хватило энергии для обязательной Q.':'На проверенных комплектах ротация не подтверждена.';return}
   const sim=v.simulation
   out.replaceChildren(el('p','Средний DPS: '+fmt(sim.dps)+' · '+fmt(sim.duration,1)+' с · '+sim.rounds+' кр.'+(Number.isFinite(sim.cumulativePeak?.dps)?' · пик: '+fmt(sim.cumulativePeak.dps):'')))
   if(v.role==='other'){
    const leader=m.reduce((a,k)=>sim.memberDps[k]>sim.memberDps[a]?k:a,m[0]),tag=damageLeaderLabel(m[0],leader,sim.memberDps[m[0]],sim.memberDps[leader]);if(tag)out.append(tag)
   }
   out.append(el('p','Подтверждено комплектов: '+result.verified+' / '+result.tried+'. Это отдельная проверка, не замена лидера.','note'))
   appendRotationCode(out,v.rotation,true)
   // Native IDs, not any stale embedded item labels, determine the displayed gear.
   for(const k of v.members){const g=v.assignments[k];out.append(gearCard(k,{...g,weapon:undefined,artifacts:undefined},sim,v.members,null,null))}
  }catch(e){if(original===inventory&&panel.isConnected){
   if(formMatches&&!formMatches())out.replaceChildren()
   else out.textContent=controller.signal.aborted?'Проверка остановлена.':'Проверка не завершилась: '+e.message
  }}
  finally{active=null;guideReplays.delete(controller);if(resultBound)resultReplays.delete(controller);liveReplays.delete(controller);button.textContent='Подобрать вещи по гайду';sel.disabled=false;refreshSearchState()}
 }
 return panel
}
function rerollUi(){
 if(!artifactRerollUi)artifactRerollUi=createArtifactRerollUI({section:$('artifact-reroll-section'),document,
  getInventory:()=>inventory,getRequestInventory:goodForRequest,getIndexes:uiInventoryIndexes,
  nameOf,statName:key=>label(statNames,key),setName:key=>label(names.set,key),slotName:key=>slots[key]||key,relicIcon,
  scoreFetch:(...args)=>scoreFetch(...args),available:()=>isLocal&&caps?.artifactReroll===true&&caps?.nativeRoundProof===true,
  canRun:()=>isLocal&&!running&&!teamPendingKey&&!liveReplays.size&&!localInventoryBusy&&!teamHistoryLoading&&!comparisonRunning&&!scoreServiceChanged&&sharedInventoryFresh,
  isFresh:()=>sharedInventoryFresh&&!scoreServiceChanged,
  begin:c=>{liveReplays.add(c);resultReplays.add(c);refreshSearchState()},
  end:c=>{liveReplays.delete(c);resultReplays.delete(c);refreshSearchState()}})
 return artifactRerollUi
}
function resultBody(r,meta,objective,out){
 const members=memberKeys(r),sim=r.simulation,inner=el('div',null,'candidate-body')
 if(Number.isFinite(sim?.dps)){
  const summary=[sim.rounds?'Кругов: '+sim.rounds:'',Number.isFinite(sim.duration)?fmt(sim.duration,1)+' с':'',Number.isFinite(sim.damage)?fmt(sim.damage)+' урона':''].filter(Boolean)
  if(summary.length)inner.append(el('p',summary.join(' · '),'note'))
 }
 const split=el('div',null,'candidate-split'), gear=el('div',null,'candidate-gear')
 const rotation=renderRotation(r.rotation||sim?.rotation,r,{...meta,objective}), alternatives=renderAlternatives(r.alternatives,objective,r,{...meta,objective})
 if(alternatives)rotation.append(alternatives)
 const guide=typeof sourceGearPicker==='function'?sourceGearPicker(r,meta,objective,true):null;if(guide)rotation.append(guide)
 if(Number.isSafeInteger(r.historyAlternativesOmitted)&&r.historyAlternativesOmitted>0)
  rotation.append(el('p','В истории не сохранено других ротаций: '+r.historyAlternativesOmitted+'. Пересчитай для полного списка.','note warn'))
  const comparisonActions=crossComparisonActions(r,meta,out)
 if(comparisonActions)inner.append(comparisonActions)
 if(typeof isLocal!=='undefined'&&isLocal&&typeof rerollAssignment==='function'&&rerollAssignment(r)){
  const rerollButton=el('button','Реролл артефактов для этого отряда','secondary reroll-select-button')
  rerollButton.type='button';rerollButton.onclick=()=>rerollUi().setRow(r,{...meta,objective},true)
  inner.append(rerollButton)
 }
 const rosterDraft=draftFromMeasuredRoster(out,members,sim)
 if(rosterDraft)rotation.append(rosterDraft)
 gear.append(el('h3','Оружие и артефакты'),teamCopyControl('Копировать сборку',()=>teamCopyLoadout(r,members,inventory).split('\n').map(line=>globalThis.GO_TEAM_I18N?.t?.(line)??line).join('\n')))
 for(const k of members)gear.append(gearCard(k,r.assignments?.[k],sim,members,
   k===$('carry').value?rvCalibrationForMetric(meta,objective):null,k===members[0]?r.offSetUpgrade:null))
 split.append(rotation,gear);inner.append(split)
 if(sim?.supported===true&&sim.iterations>=96&&Number.isFinite(sim.dps)){
  const dashboard=globalThis.GO_TEAM_DETAIL_DASHBOARD?.renderDetailDashboard(sim.detail,{document,nameOf,portrait:portraitAsset,peak:sim.cumulativePeak,targetLevel:sim.targetLevel??meta?.targetLevel,targetResistance:sim.targetResistance??meta?.targetResistance})
  if(dashboard)inner.append(dashboard)
 }
 return inner
}
// Cross-profile comparison: immutable verified summaries, no cross-account gear mixing.
const comparisonLabels={targetLevel:'уровень цели',targetResistance:'сопротивление цели',rounds:'круги',iterations:'прогоны',freezable:'заморозка',build:'версия движка',objective:'цель подбора',tailWaitPolicy:'режим завершения',seed:'seed',peakFrom:'начало окна пика',peakStep:'шаг окна пика'}
function comparisonProfile(slot){return comparisonPlans[slot]?.profileId??comparisonSlots[slot]?.profileId??null}
const otherComparisonSlot=s=>s==='A'?'B':'A'
const currentProfile=()=>localProfiles.find(p=>p.id===localActive)
function comparisonProfileName(id,fallback){return localProfiles.find(p=>p.id===id)?.name??fallback??'Инвентарь'}
function comparisonNameElement(id,fallback){const n=el('strong',comparisonProfileName(id,fallback),'cross-compare-name');n.setAttribute('data-i18n-skip','');return n}
function canUseComparisonSlot(slot,id){
 if(!['A','B'].includes(slot)||!id)return false
 if(comparisonProfile(otherComparisonSlot(slot))===id){status('Второй отряд должен быть из другого инвентаря. Очисти его место или переключись на другой.',true);return false}
 return true
}
// Completed or manually pinned snapshots satisfy a slot. A second pass must
// calculate only unresolved plans, and never compare one profile with itself.
function comparisonPendingPlans(){
 const profiles=['A','B'].map(comparisonProfile)
 if(profiles.some(p=>!p)||profiles[0]===profiles[1])return []
 return ['A','B'].flatMap(slot=>comparisonPlans[slot]&&!comparisonSlots[slot]?[comparisonPlans[slot]]:[])
}
function renderComparisonQueueControls(){
 const group=$('cross-compare-queue-controls');if(!group)return
 group.hidden=embedded||!isLocal||!inventory||!localActive
 const enabled=!group.hidden&&!$('start').disabled&&(manualActive()||carryMode($('carry').value)!=='conditional')&&!comparisonRunning&&!!historyRevision()&&caps?.nativeRoundProof===true&&caps?.jobProgress===true
 for(const id of ['queue-compare-a','queue-compare-b'])$(id).disabled=!enabled
 const run=$('cross-compare-run')
 if(run){
  const pending=comparisonPendingPlans()
  run.disabled=comparisonRunning||!pending.length||!!running||!!liveReplays.size||localInventoryBusy||scoreServiceChanged
  run.textContent=pending.length===1?'Рассчитать оставшийся отряд':'Рассчитать оба по очереди'
 }
}
function clearComparisonSlot(slot){
 if(comparisonRunning)return
 comparisonSlots[slot]=null;comparisonPlans[slot]=null;comparisonProgress='';renderCrossProfileComparison()
}
function clearComparisonProfile(id){
 comparisonQueuedResults.delete(id)
 for(const slot of ['A','B'])if(comparisonProfile(slot)===id){comparisonSlots[slot]=null;comparisonPlans[slot]=null}
 renderCrossProfileComparison()
}
function comparisonEncounterLine(c){
 const parts=[]
 if(c.targetLevel!==null)parts.push('Цель '+fmt(c.targetLevel))
 if(c.targetResistance!==null)parts.push(fmt(c.targetResistance*100,1)+'% сопр.')
 if(c.rounds!==null)parts.push(c.rounds+' кр.')
 if(c.freezable!==null)parts.push(c.freezable?'Заморозка':'Без заморозки')
 if(c.iterations!==null)parts.push(c.iterations+' прог.')
 return parts.join(' · ')
}
function comparisonDeltaLine(label,d){
 if(!d)return null
 const signed=(v,digits=0)=>(v>0?'+':v<0?'−':'')+fmt(Math.abs(v),digits)
 return el('p',label+' B − A: '+signed(d.absolute)+' DPS ('+signed(d.percent,1)+'%)','cross-compare-delta')
}
function renderCrossProfileComparison(){
 const area=$('cross-team-compare');if(!area)return
 if(scoreServiceChanged){comparisonSlots.A=comparisonSlots.B=null;comparisonPlans.A=comparisonPlans.B=null;comparisonQueuedResults.clear()}
 area.hidden=embedded||(!comparisonRunning&&!comparisonSlots.A&&!comparisonSlots.B&&!comparisonPlans.A&&!comparisonPlans.B)
 if(area.hidden)return
 const cards=$('cross-compare-slots');cards.replaceChildren()
 for(const slot of ['A','B']){
  const snap=comparisonSlots[slot],plan=comparisonPlans[slot],card=el('div',null,'cross-compare-card'),head=el('div',null,'cross-compare-head')
  head.append(el('strong','Отряд '+slot))
  if(snap||plan){const clear=el('button','Очистить','secondary cross-compare-clear');clear.type='button';clear.disabled=comparisonRunning;clear.onclick=()=>clearComparisonSlot(slot);head.append(clear)}
  card.append(head)
  if(snap){
   card.append(comparisonNameElement(snap.profileId,snap.name))
   const roster=el('div',null,'cross-compare-roster');for(const k of snap.members)roster.append(person(k,'span','party-member'))
   card.append(roster,el('strong','Средний '+fmt(snap.average)+' DPS','cross-compare-value'),
    el('span',snap.peak===null?'Пик: нет данных':'Пик '+fmt(snap.peak)+' DPS · '+fmt(snap.peakAt,2)+' с','cross-compare-peak'),el('p',comparisonEncounterLine(snap.conditions),'note'))
   if(snap.rankedCarryRole==='other'){const label=damageLeaderLabel(snap.members[0],snap.highestDpsCharacter,snap.selectedCharacterDps,snap.highestCharacterDps);if(label)card.append(label)}
   if(snap.rotation)card.append(el('p','Ротация: '+snap.rotation,'note cross-compare-name'))
  }else if(plan){
   const r=plan.request
   card.append(comparisonNameElement(plan.profileId,plan.profileName),el('div',[r.carry,...r.locked].map(nameOf).join(' · '),'cross-compare-name'),
    el('p',(r.mode==='gear'?'Фиксированный отряд':'Автоподбор лучших союзников')+' · '+r.rounds+' кр. · цель '+r.targetLevel+' · '+fmt(r.targetResistancePct,1)+'% сопр.','note'),el('p','Готов к расчёту','note'))
  }else card.append(el('p','Добавь измеренный отряд или настрой расчёт из другого инвентаря.','note'))
  cards.append(card)
 }
 const delta=$('cross-compare-deltas');delta.replaceChildren()
 const pair=comparisonPair(comparisonSlots.A,comparisonSlots.B)
 if(pair){
  if(pair.mismatches.length||pair.missing.length){
   const problems=[...pair.mismatches.map(k=>comparisonLabels[k]??k),...pair.missing.map(k=>(comparisonLabels[k]??k)+' (нет данных)')]
   delta.append(el('p','Условия отличаются или неизвестны: '+problems.join(', ')+'. Показаны исходные DPS без сравнения в процентах.','warn'))
  }else{
   const average=comparisonDeltaLine('Средний DPS',pair.average),peak=comparisonDeltaLine('Пиковый DPS',pair.peak)
   if(average)delta.append(average);if(peak)delta.append(peak)
   else delta.append(el('p','Пик недоступен или параметры окна измерения отличаются.','note'))
  }
 }
 $('cross-compare-run').hidden=!['A','B'].some(slot=>comparisonPlans[slot]&&!comparisonSlots[slot])
 $('cross-compare-cancel').hidden=!comparisonRunning
 $('cross-compare-progress').textContent=comparisonProgress
 renderComparisonQueueControls()
}
function pinComparisonResult(slot,row,meta,out,origin){
 if(embedded||comparisonRunning||localInventoryBusy||running||teamPendingKey||scoreServiceChanged||inventory!==origin.inventory||
  localActive!==origin.profileId||lastResults!==out||teamRenderedKey!==origin.key||teamRecentBuild()!==origin.build||!origin.key||!historyRevision())return false
 const profile=currentProfile()
 if(!profile||!canUseComparisonSlot(slot,profile.id))return false
 const snap=makeComparisonSnapshot(row,meta,{profile,build:origin.build,proofValid:completeTeamResultProof({results:[row]},true)})
 if(!snap){status('Этот отряд не подтверждён полным прогоном симулятора.',true);return false}
 comparisonPlans[slot]=null;comparisonSlots[slot]=snap;comparisonProgress='';renderCrossProfileComparison()
 status('Отряд сохранён в сравнение '+slot+'.')
 if(comparisonSlots.A&&comparisonSlots.B)$('cross-team-compare').scrollIntoView({block:'nearest',behavior:'smooth'})
 return true
}
function crossComparisonActions(row,meta,out){
 if(embedded||!localActive||meta?.nativeRoundProof!==true||resultMetric(row,'average')<=0||
  !makeComparisonSnapshot(row,meta,{profile:currentProfile(),build:teamRecentBuild(),proofValid:completeTeamResultProof({results:[row]},true)}))return null
 const origin={inventory,profileId:localActive,key:teamRenderedKey,build:teamRecentBuild()},box=el('div',null,'cross-compare-pin-actions')
 for(const slot of ['A','B']){const pick=el('button','В сравнение '+slot,'secondary cross-pin-'+slot.toLowerCase());pick.type='button';pick.onclick=()=>{if(pick.isConnected)pinComparisonResult(slot,row,meta,out,origin)};box.append(pick)}
 return box
}
function queueComparisonPlan(slot){
 if(embedded||comparisonRunning||localInventoryBusy||running||teamPendingKey||scoreServiceChanged||$('start').disabled||
  caps?.nativeRoundProof!==true||caps?.jobProgress!==true||!historyRevision()||typeof manualActive==='function'&&!manualActive()&&typeof carryMode==='function'&&carryMode($('carry').value)==='conditional')return
 const p=currentProfile(),body=teamSearchRequest()
 if(!p||!body||!canUseComparisonSlot(slot,p.id))return
 comparisonSlots[slot]=null
 comparisonPlans[slot]={slot,profileId:p.id,profileName:p.name,scope:teamResultCache.scopeId(),request:structuredClone(body),build:teamRecentBuild(),revision:historyRevision(),pins:locks.map(s=>s.value)}
 comparisonProgress='';renderCrossProfileComparison()
 const pending=comparisonPendingPlans()
 status('Расчёт '+slot+' добавлен. '+(pending.length===1?'Можно рассчитать оставшийся отряд.':pending.length===2?'Можно рассчитать оба отряда по очереди.':'Переключись на другой инвентарь.'))
}
async function comparisonFetch(revision,url,opts={}){
 if(opts.method!=='DELETE'&&(!revision||historyRevision()!==revision||scoreServiceChanged))throw Error('Версия оптимизатора изменилась. Обнови страницу.')
 const res=await fetch(url,{...opts,headers:{...opts.headers,'X-Optimizer-History-Revision':revision}})
 if(res.headers.get('X-Optimizer-History-Revision')!==revision&&(res.ok||res.status===409)){markScoreServiceChanged();throw Error('Версия оптимизатора изменилась. Обнови страницу.')}
 return res
}
function confirmQueuedComparison(plan,out){
 const b=plan.request,m=out?.meta
 // Queue responses belong to the captured inventory, never the currently
 // open profile. Use the same strict live receipt contract as ordinary search
 // before snapshotting or saving any row, including alternatives.
 if(m?.nativeRoundProof!==true||!validLiveTeamSearchResponse(out,b)||!completeTeamResultProof(out,true))
  throw Error('Не подтверждены полный прогон или параметры расчёта.')
 const pick=role=>rankResultGroups(rankedResultGroups(out,role),b.objective).find(g=>resultMetric(g.leaders[b.objective],b.objective)>0)?.leaders[b.objective]
 const best=pick('main')??pick('other')
 if(!best||memberKeys(best)[0]!==b.carry||b.locked.some(k=>!memberKeys(best).includes(k))||b.excluded.some(k=>memberKeys(best).includes(k))||
  best.simulation?.rounds!==b.rounds||best.simulation?.targetLevel!==b.targetLevel||best.simulation?.targetResistance!==b.targetResistancePct/100)
  throw Error('Не найден подтверждённый отряд для выбранных условий.')
 const snapshot=makeComparisonSnapshot(best,m,{profile:{id:plan.profileId,name:plan.profileName},build:plan.build,proofValid:completeTeamResultProof({results:[best]},true)})
 if(!snapshot)throw Error('Не удалось подтвердить результат отряда.')
 const scratch=createTeamTabResultCache(),key=scratch.key(b,plan.build)
 scratch.remember(key,out,b.objective,plan.pins)
 const compact=scratch.read(key),{inventory:unused,...settings}=b
 return {snapshot,compact,settings,pins:plan.pins}
}
function mergeComparisonResultForProfile({hydrated=false}={}){
 const p=comparisonQueuedResults.get(localActive)
 if(!p||!p.compact||p.snapshot.build!==teamRecentBuild()||!teamResultCache.scopeId())return null
 const key=teamResultCache.key({...p.settings,inventory:true},p.snapshot.build)
 if(hydrated&&p.projectSaved&&teamResultCache.recentRequest(key,p.snapshot.build)){
  // The recently loaded durable snapshot wins over any older in-memory queue result.
  comparisonQueuedResults.delete(localActive);return key
 }
 // Queue results were already written to their exact profile scope (or failed
 // with an explicit warning). Merging into the view must never re-upload stale rows.
 if(!teamResultCache.remember(key,p.compact,p.settings.objective,p.pins,{writeProject:false}))return null
 comparisonQueuedResults.delete(localActive)
 return teamResultCache.recentRequest(key,p.snapshot.build)?key:null
}
async function startCrossComparison(){
 if(comparisonRunning||running||liveReplays.size||localInventoryBusy||scoreServiceChanged||!historyRevision())return
 const plans=comparisonPendingPlans()
 if(!plans.length)return
 if(plans.some(p=>p.build!==teamRecentBuild()||p.revision!==historyRevision()||!localProfiles.some(x=>x.id===p.profileId))||
  ['A','B'].some(slot=>comparisonSlots[slot]&&(comparisonSlots[slot].build!==teamRecentBuild()||!localProfiles.some(x=>x.id===comparisonSlots[slot].profileId)))){
  comparisonProgress='Сохранённые параметры устарели. Добавь оба расчёта заново.';renderCrossProfileComparison();return
 }
 for(const p of plans){comparisonSlots[p.slot]=null;comparisonQueuedResults.delete(p.profileId)}
 let comparisonHistorySaveFailed=false
 comparisonRunning=true;comparisonProgress=plans.length===1?'Готовлю оставшийся расчёт… Первый результат сохранён.':'Готовлю расчёт A… Настройки обоих отрядов зафиксированы.';renderLocalProfiles();renderCrossProfileComparison()
 try{
  const queue=createComparisonQueue(plans,{allowSingle:plans.length===1,run:async(plan,{signal,index})=>{
   const out=await runComparisonJob(plan,{signal,index,scoreFetch:(url,opts)=>comparisonFetch(plan.revision,url,opts),onProgress:job=>{
    if(!comparisonRunning)return
    const count=Number.isFinite(job.done)&&Number.isFinite(job.total)&&job.total>0?' · '+fmt(job.done)+' / '+fmt(job.total):''
    comparisonProgress='Отряд '+plan.slot+' ('+(index+1)+' из '+plans.length+'): '+(job.label||'Расчёт')+count
    $('cross-compare-progress').textContent=comparisonProgress
   }})
   const confirmed=confirmQueuedComparison(plan,out)
   // Persist either profile's verified result without switching the active inventory.
   // Capture the exact scope from plan creation, not from the current active view.
   if(!signal.aborted&&confirmed.compact&&plan.scope&&projectHistory.available()){
    const written=await projectHistory.write(plan.scope,[[plan.build,confirmed.settings,confirmed.compact,confirmed.pins]])
    confirmed.projectSaved=written
    if(!written)comparisonHistorySaveFailed=true
   }
   return confirmed
  },onProgress:state=>{
   for(const {plan,result} of state.results??[]){comparisonSlots[plan.slot]=result.snapshot;comparisonPlans[plan.slot]=null;if(result.compact){comparisonQueuedResults.delete(plan.profileId);comparisonQueuedResults.set(plan.profileId,result);while(comparisonQueuedResults.size>2)comparisonQueuedResults.delete(comparisonQueuedResults.keys().next().value)}}
   if(state.status==='running')comparisonProgress='Расчёт '+state.plan.slot+' ('+(state.index+1)+' из '+plans.length+')…'
   if(state.status==='cancelling')comparisonProgress='Останавливаю сравнение…'
   if(state.status==='failed')comparisonProgress='Сравнение не завершено, отряд '+(state.plan?.slot??'?')+': '+(state.error?.message||'Ошибка симулятора.')
   renderCrossProfileComparison()
  }})
  activeComparisonQueue=queue
  const done=await queue.start()
  comparisonProgress=done.status==='completed'?'Оба отряда рассчитаны.':done.status==='cancelled'?
   'Сравнение остановлено. Показаны только завершённые расчёты.':comparisonProgress.startsWith('Сравнение не завершено')?comparisonProgress:'Сравнение не завершено: '+(done.error?.message||'Ошибка симулятора.')
 }catch(err){comparisonProgress='Сравнение не завершено: '+(err?.message||'Ошибка симулятора.')}
 finally{
  activeComparisonQueue=null;comparisonRunning=false
  if(!scoreServiceChanged)mergeComparisonResultForProfile()
  else status(comparisonProgress,true)
  renderLocalProfiles();renderCrossProfileComparison()
  if(comparisonHistorySaveFailed)showProjectHistoryNote(teamResultCache.scopeId(),'Не удалось сохранить историю в папке проекта. Результат доступен в этой вкладке.')
 }
}
// Rank only complete confirmed runs; a preview or an abbreviated comparison
// must never outrank a measured lineup.
function resultMetric(row,metric){
 const s=row?.simulation
 if(s?.supported!==true||!Number.isInteger(s.rounds)||s.rounds<2||
    !Number.isInteger(s.iterations)||s.iterations<96||!Number.isFinite(s.dps)||s.dps<=0)return -1
 if(metric==='average')return s.dps
 return validPeak(s)&&s.cumulativePeak.dps>0?s.cumulativePeak.dps:-1
}
function rankedResultGroups(out,role='main'){
 const groups=new Map()
 const add=(key,row)=>{
  if(!groups.has(key))groups.set(key,[])
  const rows=groups.get(key)
  if(!rows.includes(row))rows.push(row)
 }
 const keyOf=row=>Array.isArray(row?.members)?memberKeys(row).sort().join('|'):''
 const roleRows=role==='other'?list(out.otherCarryResults):[...list(out.results),...list(out.additionalResults)]
 const current=Array.isArray(out.otherCarryResults)||out.meta?.roleTabsVersion===1
 const eligible=row=>row?.conditional!==true&&(role==='other'?verifiedOtherCarryRow(row)&&completeTeamResultProof({results:[row]},true):row?.rankedCarryRole!=='other'&&(measuredPersonalRole(row)==='main'||measuredPersonalRole(row)==='missing'&&(!current||resultMetric(row,'average')<=0)))
 for(const row of roleRows){
  const key=keyOf(row);if(!key||!eligible(row))continue
  add(key,row)
  for(const alternate of Object.values(row.metricLeaders||{})){
   if(keyOf(alternate)===key&&eligible(alternate))add(key,alternate)
  }
 }
 return [...groups.values()].map((rows,order)=>{
  const leaders={}
  for(const metric of ['average','peak'])for(const row of rows)
   if(resultMetric(row,metric)>resultMetric(leaders[metric],metric))leaders[metric]=row
  // Cache projection groups are stored in metric order, not discovery order.
  // Reuse the original tie order across hero switching and repeated hydration.
  return {rows,order:out.meta?.historyTopFive===true&&Number.isSafeInteger(rows[0].historyRosterOrder)?rows[0].historyRosterOrder:order,leaders}
 })
}
function rankResultGroups(groups,metric){
 return [...groups].sort((a,b)=>{
  const left=resultMetric(a.leaders[metric],metric),right=resultMetric(b.leaders[metric],metric)
  return right-left || (left<0?Number(!!b.leaders.average)-Number(!!a.leaders.average):0) || a.order-b.order
 })
}
function variantKey(r){
 const loadout=memberKeys(r).map(k=>{const item=r.assignments?.[k];return [k,item?.weaponId,item?.artifactIds]}).sort()
 return JSON.stringify([loadout,r.rotation?.body||r.rotation?.id||'',r.simulation?.dps,r.simulation?.cumulativePeak?.dps])
}
function emptySearchStatus(meta,unavailable,{engine,carry,automatic,manual}){
 const codes=Array.isArray(unavailable)?unavailable:[]
 if(meta.offRoleRosters>0)return 'В проверенных отрядах больше урона наносит другой герой. Для '+carry+' как главного ДД результата нет.'
 if(meta.unknownRoleRosters>0)return 'Симулятор не подтвердил личный DPS всех героев. Результат скрыт.'
 if(!(meta.teamCandidates>0)){
  if(!automatic&&!manual)return 'Для этого героя пока нет автоподбора. Можно выбрать союзников и задать свою ротацию.'
  if(meta.searchContext?.locked?.length||meta.searchContext?.excluded?.length)return 'Под эти закрепления и исключения не нашлось готового состава.'
  return 'Для героев из твоей базы пока нет готового шаблона отряда.'
 }
 if(meta.teamsWithoutLegalGear>=meta.teamCandidates)return 'Составы найдены, но не удалось распределить оружие и артефакты из базы.'
 if(meta.teamsWithoutRunnableRotation>0&&meta.teamsWithoutRunnableRotation+(meta.teamsWithoutLegalGear||0)>=meta.teamCandidates)return 'Состав найден, но готовой ротации для него пока нет.'
 if(!engine)return 'Состав найден, но локальный симулятор недоступен.'
 if(codes.length&&codes.every(r=>r.reason==='source-round-limit'&&Number.isInteger(r.maxSupportedRounds))){
  const max=Math.max(...codes.map(r=>r.maxSupportedRounds))
  return 'Исходная ротация рассчитана на меньшее число кругов. Выбери максимум '+max+'.'
 }
 const finalBurst=codes.filter(r=>r.requiredBurstMissing===true&&r.requiredBurstStage==='confirmation')
 if(finalBurst.length){
  const actors=[...new Set(finalBurst.flatMap(r=>list(r.requiredBurstActors).filter(k=>typeof k==='string'&&list(r.members).includes(k))))].map(nameOf)
  return 'В финальных прогонах'+(finalBurst.length<codes.length?' части отрядов':'')+
   ' пропущена обязательная ульта'+(actors.length?': '+actors.join(', '):'')+'.'
 }
 if(codes.some(r=>r.requiredBurstMissing||r.energyLimited))return 'Состав найден, но в ротации пропущена обязательная ульта.'
 if(codes.some(r=>r.reason==='no-peak'))return 'Состав рассчитан, но пиковый DPS не подтверждён. Попробуй расчёт по среднему DPS.'
 return 'Состав найден, но симуляция не подтвердила ротацию.'
}
function renderConditionalResults(out){
 const section=$('conditional-section'),listNode=$('conditional-results'),rows=conditionalRows(out)
 const uncomputed=Number.isSafeInteger(out?.meta?.conditionalUncomputed)&&out.meta.conditionalUncomputed>0?out.meta.conditionalUncomputed:0
 const omitted=out?.meta?.historyTopFive===true&&Number.isSafeInteger(out.meta.historyConditionalOmitted)&&out.meta.historyConditionalOmitted>0?out.meta.historyConditionalOmitted:0
 section.hidden=rows.length===0&&!uncomputed&&!omitted;listNode.replaceChildren()
 for(const r of rows){
  const details=el('details',null,'conditional-card'),summary=el('summary'),party=el('span',null,'candidate-names')
  const unmet=new Map(r.unmetConstellations.map(x=>[x.character,x])),members=memberKeys(r)
  const diagnosis=r.simulation?.diagnostic,hasDiagnostic=diagnosis?.supported===true&&Number.isFinite(diagnosis.dps)&&diagnosis.dps>0&&completeTeamResultProof({results:[{...r,simulation:diagnosis}]},true)
  const modeledTraveler=hasDiagnostic&&members.find(k=>diagnosis.travelerTraining?.character===k&&showsTravelerTraining(diagnosis,k))
  for(const k of members){
   const member=person(k,'span','party-member'),need=unmet.get(k)
   if(need){
    const badge=el('span','C'+need.current+' → C'+need.required,'conditional-badge')
    badge.title='Требуется C'+need.required+' для ротации';member.append(badge)
   }
   if(k===modeledTraveler)member.append(travelerSummaryBadge(diagnosis,k))
   party.append(member)
  }
  const head=el('span',null,'conditional-head');head.append(party)
  const value=el('span',null,'conditional-dps')
  value.append(el('span',hasDiagnostic?(modeledTraveler?'Условный DPS с моделью Путешественника C6:':'Условный DPS на текущих созвездиях:'):'Без DPS'))
  if(hasDiagnostic){value.append(el('strong',fmt(diagnosis.dps)+' DPS'));if(Number.isFinite(diagnosis.duration)&&Number.isInteger(diagnosis.rounds))value.append(el('span','Кругов: '+diagnosis.rounds+' · '+fmt(diagnosis.duration)+' с'))}
  head.append(value);summary.append(head);details.append(summary)
  const requirements=el('div',null,'conditional-requirements')
  for(const x of r.unmetConstellations){
   const line=el('p',null,'conditional-requirement')
   line.append(el('strong',nameOf(x.character)),el('span','Требуется C'+x.required+' для ротации'));requirements.append(line)
  }
  // Keep the warning visible even when the card is collapsed.
  summary.append(requirements)
  const body=el('div',null,'conditional-body')
  if(!hasDiagnostic){
   body.append(el('p',typeof diagnosis?.reason==='string'&&diagnosis.reason?diagnosis.reason:
    typeof diagnosis?.reasonCode==='string'&&diagnosis.reasonCode?diagnosis.reasonCode:'Расчёт ротации не выполнен.','note warn'))
  }
  if(r.rotation?.label)body.append(el('h3',r.rotation.label))
  appendRotationContext(body,r.rotation)
  if(typeof r.rotation?.body==='string'&&r.rotation.body.trim()){
   const pre=el('pre',null,'rotation-code');pre.append(el('code',r.rotation.body));body.append(pre)
  }
  if(typeof r.rotation?.source==='string'&&/^https:\/\//.test(r.rotation.source)){
   const source=el('a','Источник ротации','source');source.href=r.rotation.source;source.target='_blank';source.rel='noopener noreferrer';body.append(source)
  }
  // Show the exact owned build that produced the diagnostic, not a projected
  // future constellation build. Reuse row-level history admission to reject
  // missing strict receipts and shared/incomplete physical assignments.
  if(hasDiagnostic&&historyConditionalRows({conditionalResults:[r]}).length){
   const gear=el('details',null,'conditional-loadout')
   gear.append(el('summary','Экипировка условного расчёта'),el('p',modeledTraveler?
    'Показаны вещи и личный DPS. Остальные герои на текущих созвездиях, Путешественник в модели C6. Отряд не входит в рейтинг.':
    'Показаны вещи и личный DPS на текущих созвездиях; отряд не входит в рейтинг.','note warn'))
   for(const k of members)gear.append(gearCard(k,r.assignments[k],diagnosis,members,null,null))
   body.append(gear)
  }
  details.append(body);details.open=!hasDiagnostic;listNode.append(details)
 }
 if(uncomputed)listNode.append(el('p','Не рассчитано из-за лимита проверки: '+uncomputed,'note warn'))
 if(omitted)listNode.append(el('p','В истории не сохранено условных расчётов: '+omitted+'. Пересчитай для всех проверок.','note warn'))
 return rows.length>0
}
// Keep only view preferences, never result objects, scoped by the exact
// inventory/revision/request cache key. Repeated searches preserve the chosen
// tab and sorting; unrelated requests use their own defaults.
const exactResultViews=new Map()
function render(out){
 abortResultReplays();if(typeof artifactRerollUi!=='undefined')artifactRerollUi?.clear()
 $('result-area').hidden=false;$('results').replaceChildren();$('job-progress').hidden=true
 $('result-ranking')?.remove();$('result-role-tabs')?.remove();$('results').removeAttribute('role');$('results').removeAttribute('aria-labelledby')
 const hasConditional=renderConditionalResults(out)
 const meta=out.meta||{},viewKey=typeof teamRenderedKey==='string'?teamRenderedKey:null
 const prior=viewKey?exactResultViews.get(viewKey):null
 const buckets={main:rankedResultGroups(out),other:rankedResultGroups(out,'other')},more=$('show-more')
 const measured=key=>buckets[key].some(({leaders})=>leaders.peak||leaders.average)
 const hasDps=measured('main')||measured('other')
 // Never show an empty default tab when the other role has proved scores.
 // Both tabs remain available, including an explicit click on the empty role.
 let role=['main','other'].includes(prior?.role)&&measured(prior.role)?prior.role:measured('main')?'main':measured('other')?'other':'main'
 let metric=['average','peak'].includes(prior?.metric)?prior.metric:meta.objective==='peak'?'peak':'average'
 activeResultRole=role;activeResultMetric=metric
 function rememberView(){
  if(!hasDps||!viewKey||typeof teamRenderedKey==='undefined'||teamRenderedKey!==viewKey)return
  exactResultViews.delete(viewKey);exactResultViews.set(viewKey,{role,metric})
  while(exactResultViews.size>24)exactResultViews.delete(exactResultViews.keys().next().value)
 }
 const coverage=$('result-coverage')
 coverage.hidden=!Number.isInteger(meta.teamCandidates)||!Number.isInteger(meta.rostersConfirmed)
 coverage.textContent=coverage.hidden?'':'Составов в поиске: '+meta.teamCandidates+' · подтверждено: '+meta.rostersConfirmed
 const forView=()=>{const rows=rankResultGroups(buckets[role],metric);return meta.historyTopFive===true?rows.slice(0,5):rows}
 let ordered=forView(),shown=0
 function selectDefaultReroll(){
  if(typeof isLocal==='undefined'||!isLocal||typeof rerollAssignment!=='function'||typeof rerollUi!=='function')return
  const candidate=ordered.map(({rows,leaders})=>leaders[metric]||leaders.average||rows[0]).find(rerollAssignment)
  rerollUi().setRow(candidate||null,{...meta,objective:metric})
 }
 function renderEmptyRole(){
  if(!ordered.length)$('results').append(el('p',role==='main'?'Нет подтверждённых отрядов, где выбранный герой лидирует по урону.':'Нет подтверждённых отрядов, где другой герой наносит больше урона.','note role-empty'))
 }
 function hydrateWhenOpen(details,fill){
  let populated=false
  function maybe(){if(details.open&&!populated){populated=true;fill()}}
  details.addEventListener('toggle',maybe);maybe()
 }
 function page(focus=false,batch=20){
  let firstNew
  for(const [i,{rows,leaders}] of ordered.slice(shown,shown+batch).entries()){
   const r=leaders[metric]||leaders.average||rows[0]
   const members=memberKeys(r),det=el('details',null,'candidate'),summary=el('summary')
   const head=el('span',null,'candidate-head'),party=el('span',null,'candidate-names'),sums=el('span',null,'candidate-dps')
   const score=resultMetric(r,metric)
   party.append(el('span',(shown+i+1)+'.','party-index'))
   const sim=r.simulation,measured=resultMetric(r,'average')>0
   for(const k of members){
    const member=person(k,'span','party-member')
    if(measured&&sim?.travelerTraining?.character===k){
     const badge=travelerSummaryBadge(sim,k);if(badge)member.append(badge)
    }
    party.append(member)
   }
   sums.append(measured?dpsLabels(sim,metric,score>0):el('span','Без DPS','no-dps'))
   head.append(party,sums);const roleLabel=otherDamageLeaderLabel(r);if(roleLabel)head.append(roleLabel);summary.append(head);det.open=shown+i===0;det.append(summary);firstNew??=summary
   hydrateWhenOpen(det,()=>{
    const measured=resultMetric(r,'average')>0
    const easier=measured?renderSimplerRotation(r,metric):null
    if(easier)det.append(easier)
    det.append(resultBody(measured?r:{...r,simulation:undefined},meta,metric,out))
    const known=new Set([variantKey(r)])
    for(const v of rows){
     if(v===r||resultMetric(v,'average')<0)continue
     const key=variantKey(v);if(known.has(key))continue;known.add(key)
     const variant=el('details',null,'roster-variant'),name=el('summary'),labels=el('span',null,'variant-head')
     const vMetric=v.displayObjective||metric
     labels.append(el('strong',v.specialLabel||(v===leaders.peak?'Лучший по пиковому DPS':v===leaders.average?'Лучший по среднему DPS':'Другая сборка')))
     labels.append(dpsLabels(v.simulation,vMetric,vMetric!=='peak'||validPeak(v.simulation)))
     const roleLabel=otherDamageLeaderLabel(v);if(roleLabel)labels.append(roleLabel)
     name.append(labels);variant.append(name);det.append(variant)
     hydrateWhenOpen(variant,()=>{
      const easier=renderSimplerRotation(v,vMetric)
      if(easier)variant.append(easier)
      variant.append(resultBody(v,meta,vMetric,out))
     })
    }
   })
   $('results').append(det)
  }
  if(shown===0&&!ordered.length)renderEmptyRole()
  shown=Math.min(shown+batch,ordered.length);more.hidden=shown===ordered.length
  if(focus&&firstNew)firstNew.focus({preventScroll:true})
 }
 if(hasDps){
  const tabs=el('div',null,'result-role-tabs');tabs.id='result-role-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Категории результатов')
  const tabButtons=new Map()
  const selectRole=next=>{
   if(next===role)return
   role=next;activeResultRole=role;rememberView()
   for(const [id,b] of tabButtons){b.setAttribute('aria-selected',String(role===id));b.tabIndex=role===id?0:-1}
   $('results').setAttribute('aria-labelledby','result-role-'+role);ordered=forView();shown=0;abortResultReplays();$('results').replaceChildren();page();saveVisibleGoView(metric);selectDefaultReroll()
  }
  for(const [key,label] of [['main','Выбранный герой лидирует'],['other','Другой герой наносит больше урона']]){
   const button=el('button',null,'result-role-button');button.type='button';button.id='result-role-'+key;button.setAttribute('role','tab');button.setAttribute('aria-selected',String(role===key));button.setAttribute('aria-controls','results');button.tabIndex=role===key?0:-1
   button.append(el('span',label),el('span',String(meta.historyTopFive===true?Math.min(5,buckets[key].length):buckets[key].length),'result-role-count'))
   button.onclick=()=>selectRole(key);tabButtons.set(key,button);tabs.append(button)
   button.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?'main':e.key==='End'?'other':key==='main'?'other':'main';selectRole(next);tabButtons.get(next)?.focus()})
  }
  $('results').setAttribute('role','tabpanel');$('results').setAttribute('aria-labelledby','result-role-'+role);$('results').before(tabs)
  const bar=el('div',null,'result-ranking');bar.id='result-ranking'
  const label=el('span','Сортировка','result-ranking-label')
  const control=el('div',null,'result-ranking-control')
  control.setAttribute('role','group');control.setAttribute('aria-label','Сортировка результатов')
  const buttons=new Map()
  for(const [key,text] of [['average','Средний DPS'],['peak','Пиковый DPS']]){
   const button=el('button',text,'result-ranking-button');button.type='button'
   button.setAttribute('aria-pressed',String(metric===key))
   button.setAttribute('aria-controls','results')
   buttons.set(key,button);control.append(button)
   button.onclick=()=>{
    if(metric===key)return
    metric=key;activeResultMetric=metric;rememberView();saveVisibleGoView(metric)
    for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(metric===id))
    ordered=forView()
    const batch=Math.max(shown,20);shown=0
    abortResultReplays();$('results').replaceChildren();page(false,batch);selectDefaultReroll()
   }
  }
  bar.append(label,control);$('results').before(bar)
 }
 more.onclick=()=>page(true);page();selectDefaultReroll()
 lastResults=out;$('save').hidden=!hasDps&&!hasConditional;rememberView();saveVisibleGoView(hasDps?metric:null)
 if(!hasDps&&hasConditional){status('Есть условные ротации без подтверждённого DPS.')
 }else if(!hasDps){
  const key=$('carry').value
  status(emptySearchStatus(meta,out?.unavailableRosters,{
   engine:!!caps?.simulationAvailable,carry:nameOf(key),automatic:sourceSearchState(carryMode(key)),manual:manualActive(),
  }),true)
 }else status('')
}
// Team optimizer recent calculations v1.
let teamRecentApplying=false
const teamRecentFields=[
 ['rounds','rounds','number'],['objective','dps-goal','string'],['rvPrior','rv-prior-search','boolean'],
 ['artifactLevelFilter','artifact-level-filter','boolean'],
 ['targetLevel','target-level','number'],['targetResistancePct','target-resistance','number'],
 ['maxTeams','depth','number'],['limit','limit','number'],['respectLocks','respect-locks','boolean'],['freezable','freezable','freeze'],
]
const teamRecentOwn=(o,k)=>Object.hasOwn(o,k)
// The same app build can use either the old local engine or strict ensemble
// proof. Never auto-restore a score verified under the other engine contract.
const teamRecentBuild=()=>{
 if(scoreServiceChanged||!caps?.build)return ''
 const revision=historyRevision()??unversionedTab,build=caps.build+'|code:'+revision
 return caps.nativeRoundProof===true?build+'|native-round-proof-v1':build
}
function recentName(k){return typeof k==='string'?String(nameOf(k)).slice(0,80):''}
function recentCue(s){
 const info=[]
 if(Number.isInteger(s.rounds))info.push(s.rounds+' кр.')
 if(s.objective==='peak'||s.objective==='average')info.push(s.objective==='peak'?'пик':'средний')
 if(s.customRotation)info.push('своя ротация')
 else if(s.mode==='gear')info.push('фикс. отряд')
 if(typeof s.freezable==='boolean')info.push(s.freezable?'Заморозка':'Без заморозки')
 if(Number.isFinite(s.targetLevel)&&Number.isFinite(s.targetResistancePct))info.push('цель '+s.targetLevel+' · '+s.targetResistancePct+'%')
 if(s.artifactLevelFilter===false)info.push('без минимума артефактов')
 if(s.excluded?.length)info.push('искл. '+s.excluded.length)
 if(s.maxTeams||s.limit)info.push([s.maxTeams,s.limit].filter(Number.isFinite).join('/')+' вариантов')
 return info.join(' · ')
}
function refreshTeamRecent(){
 if(teamRecentApplying)return
 const menu=$('team-recent'),list=$('team-recent-list')
 if(!menu||!list)return
 menu.hidden=!inventory||!teamResultCache.hasRecent(teamRecentBuild())
 if(menu.hidden){if(menu.open)menu.open=false;if(list.childElementCount)list.replaceChildren();return}
 if(!menu.open){if(list.childElementCount)list.replaceChildren();return}
 const blocked=!!running||!!teamPendingKey
 const active=list.ownerDocument.activeElement
 const focusIndex=Array.from(list.children).indexOf(active)
 list.replaceChildren(...teamResultCache.recent(teamRecentBuild()).map(entry=>{
  const {settings,team}=entry
  const button=el('button',null,'team-recent-choice');button.type='button';button.disabled=blocked
  const namesLine=(team.length?team:[settings.carry,...(settings.locked??[])]).map(recentName).filter(Boolean).join(' · ')
  button.append(el('strong',namesLine),el('span',recentCue(settings),'team-recent-cue'))
  if(entry.id===teamRenderedKey)button.setAttribute('aria-current','true')
  button.onclick=()=>{if(restoreTeamRecent(entry.id)){menu.open=false;menu.querySelector('summary')?.focus({preventScroll:true})}}
  return button
 }))
 if(focusIndex>=0&&!blocked)list.children[Math.min(focusIndex,list.childElementCount-1)]?.focus({preventScroll:true})
}
function teamRecentCheck(entry){
 const s=entry?.settings
 if(!s||typeof s!=='object'||!['search','gear'].includes(s.mode))return null
 const known=new Set(['carry','locked','excluded','mode','customRotation',...teamRecentFields.map(x=>x[0])])
 if(Object.keys(s).some(k=>!known.has(k))||!Array.isArray(s.locked)||!Array.isArray(s.excluded)||
   s.locked.length>3||s.excluded.length>400||s.mode==='gear'&&s.locked.length!==3)return null
 const owned=new Set(charKeys())
 const selected=[s.carry,...s.locked]
 if(new Set(selected).size!==selected.length||!selected.every(k=>owned.has(k))||
    !s.excluded.every(k=>owned.has(k)&&!selected.includes(k)))return null
 const fieldValues=[]
 for(const [key,id,type] of teamRecentFields){
  if(!teamRecentOwn(s,key))continue
  const node=$(id), value=s[key]
  if(!node||type==='boolean'&&typeof value!=='boolean'||type==='freeze'&&typeof value!=='boolean'||
      type==='number'&&!Number.isFinite(value)||type==='string'&&typeof value!=='string')return null
  if(node.tagName==='SELECT'&&!Array.from(node.options).some(o=>o.value===String(value)&&!o.disabled))return null
  if(node.type==='number'&&(node.min&&value<Number(node.min)||node.max&&value>Number(node.max)))return null
  fieldValues.push([node,value,type])
 }
 const custom=s.customRotation, modern=typeof manualChoices!=='undefined'
 if(teamRecentOwn(s,'customRotation')){
  if(!custom||!modern||s.mode!=='gear'||typeof custom.body!=='string'||!custom.body.trim()||custom.body.length>5000||
     !Array.isArray(custom.members)||custom.members.length!==4||new Set(custom.members).size!==4||
     !custom.members.every(k=>selected.includes(k))||
     teamRecentOwn(custom,'baseId')&&(typeof custom.baseId!=='string'||!/^[A-Za-z0-9-]{0,90}$/.test(custom.baseId)))return null
 }
 const draft=!!custom&&!teamRecentOwn(custom,'baseId')
 if(draft&&(typeof supportsManual!=='function'||!supportsManual(s.carry)||custom.members.some((k,i)=>k!==selected[i])))return null
 const pins=Array.isArray(entry.pins)&&entry.pins.length===3&&entry.pins.filter(Boolean).join('|')===s.locked.join('|')
  ?entry.pins:s.locked.concat(Array(3-s.locked.length).fill(''))
 return {s,fieldValues,modern,custom,draft,pins}
}
function applyTeamRecentPins(pins){
 for(const n of locks)n.value=''
 refreshLocks()
 for(let i=0;i<pins.length;i++){
  if(!pins[i])continue
  locks[i].value=pins[i]
  refreshLocks()
 }
}
function applyTeamRecentCarry(carry,excluded,filter=''){
 for(const n of locks)n.value=''
 const banned=new Set(excluded)
 for(const o of $('excluded').options)o.selected=banned.has(o.value)
 if(typeof fillCarryOptions==='function'){
  const search=$('carry-filter');if(search)search.value=filter
  fillCarryOptions(carry)
 }else $('carry').value=carry
}
function restoreTeamRecent(id){
 if(!inventory||!sharedInventoryFresh||running||teamPendingKey||teamRecentApplying)return false
 const record=teamResultCache.recentRequest(id,teamRecentBuild()), plan=teamRecentCheck(record)
 if(!plan){status('Этот расчёт недоступен для текущего инвентаря.',true);return false}
 const {s,fieldValues,modern,custom,draft,pins}=plan
 const alreadyShown=id===teamRenderedKey&&!!lastResults
 if(alreadyShown&&teamCurrentKey()===id&&pins.every((key,i)=>key===locks[i].value))return true
 const old={
  carry:$('carry').value,mode:$('mode').value,pins:locks.map(n=>n.value),
  excluded:Array.from($('excluded').selectedOptions,o=>o.value),
  fields:fieldValues.map(([node])=>[node,node.value,node.checked]),
  result:lastResults,key:teamRenderedKey,
  filter:$('carry-filter')?.value||'',
  pref:modern?{auto:automaticMode,next:customNext,manual:manualChoices.has(s.carry),draft:manualDrafts.get(s.carry)}:null,
 }
 teamRecentApplying=true
 try{
  saveTeamCarryDraft(old.carry)
  applyTeamRecentCarry(s.carry,s.excluded)
  if(modern){
   automaticMode=s.mode
   if(draft){manualChoices.add(s.carry);manualDrafts.set(s.carry,custom.body)}
   else manualChoices.delete(s.carry)
   customNext=custom&&!draft?{carry:s.carry,spec:custom}:null
   showCustomNext()
  }
  $('mode').value=draft?'manual':s.mode
  for(const [node,value,type] of fieldValues){
   if(type==='boolean')node.checked=value
   else node.value=String(value)
  }
  applyTeamRecentPins(pins)
  if(teamCurrentKey()!==id)throw Error('different effective request')
  generation++
  if(!alreadyShown&&!recoverPreviousTeamResult())throw Error('unavailable cached result')
  if(modern&&typeof s.freezable==='boolean'&&typeof enemyChoices!=='undefined')enemyChoices.set(s.carry,s.freezable)
  teamActiveCarry=s.carry
  return true
 }catch{
  applyTeamRecentCarry(old.carry,old.excluded,old.filter)
  if(modern){
   automaticMode=old.pref.auto;customNext=old.pref.next
   if(old.pref.manual)manualChoices.add(s.carry);else manualChoices.delete(s.carry)
   if(old.pref.draft!==undefined)manualDrafts.set(s.carry,old.pref.draft);else manualDrafts.delete(s.carry)
   showCustomNext()
  }
  $('mode').value=old.mode
  for(const [n,value,checked] of old.fields){n.value=value;if(typeof checked==='boolean')n.checked=checked}
  applyTeamRecentPins(old.pins)
  if(old.result&&lastResults!==old.result){teamRenderedKey=old.key;render(old.result)}
  status('Сохранённые настройки не совпадают с текущим инвентарём.',true)
  return false
 }finally{teamRecentApplying=false;refreshTeamRecent()}
}
$('team-recent').addEventListener('toggle',refreshTeamRecent)
function teamSearchRequest(){
 if(scoreServiceChanged||!inventory||!sharedInventoryFresh||!isLocal||!$('carry').value||!$('query').checkValidity())return null
 const carry=$('carry').value,fixed=locks.map(s=>s.value).filter(Boolean)
 const useManual=typeof manualActive==='function'&&manualActive()
 if((useManual||$('mode').value==='gear')&&fixed.length!==3)return null
 const manual=useManual?$('manual-rotation').value.trim():''
 if(useManual&&!manual)return null
 const customRotation=manual?{members:[carry,...fixed],body:manual}:typeof customMatches==='function'&&customMatches()?customNext.spec:null
 return {inventory:goodForRequest(),...(customRotation?{customRotation}:{}),carry,locked:fixed,excluded:excludedKeys(),rounds:Number($('rounds').value),objective:$('dps-goal').value,rvPrior:$('rv-prior-search').checked,artifactLevelFilter:$('artifact-level-filter').checked,targetLevel:Number($('target-level').value),targetResistancePct:Number($('target-resistance').value),mode:useManual?'gear':$('mode').value,freezable:$('freezable').value==='true'}
}
$('query').addEventListener('submit',async e=>{
 e.preventDefault();if(scoreServiceChanged){markScoreServiceChanged();return}
 if(!teamCapabilitiesSettled||!caps?.mainDpsRequired||!inventory||!sharedInventoryFresh||!isLocal||running||localInventoryBusy||comparisonRunning||liveReplays.size||teamHistoryLoading)return
 const fixed=locks.map(s=>s.value).filter(Boolean)
 const carry=$('carry').value, selected=carryMode(carry), useManual=manualActive()
 if(fixedActive()&&fixed.length!==3){status('Выбери трёх союзников.',true);return}
 if(selected==='unavailable'||selected==='empty'||useManual&&!supportsManual(carry))return
 const manual=useManual?$('manual-rotation').value.trim():''
 if(useManual&&!manual){status('Вставь команды ротации.',true);return}
 // Reject an invalid or stale form before hiding the current result or
 // displaying progress. This path never created a server job.
 const body=teamSearchRequest()
 if(!body)return
 const g=++generation;running=new AbortController();clearResult();$('cancel').hidden=false;refreshLocks()
 if(caps?.jobProgress){status('');renderJob({state:'queued',label:'Подготовка'})}else status('Идёт поиск…')
 try{
  const requestKey=teamResultCache.key(body,teamRecentBuild()), rawPins=locks.map(s=>s.value)
  teamPendingKey=requestKey
  const signal=running.signal
  let out
  if(caps?.jobProgress)out=await searchWithJob(body,signal,g)
  else{
    const res=await scoreFetch('/api/team-optimizer/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal,cache:'no-store'})
    if(!res.headers.get('content-type')?.includes('json'))throw Error('Локальный сервис не ответил JSON. Перезапусти Start-Team-Optimizer.bat.')
    out=await res.json();if(!res.ok)throw Error(showObject(out.error)||'Не удалось получить результаты ('+res.status+').')
  }
  if(!validLiveTeamSearchResponse(out,body))throw Error('Локальный сервис вернул неполный результат.')
  // An already open tab may still carry the previous server's capabilities
  // after the local engine is replaced. Don't display or cache the result
  // using an obsolete proof contract, even if build and inventory match.
  if((caps?.nativeRoundProof===true)!==(out.meta?.nativeRoundProof===true))
   throw Error('Изменился режим проверки симулятора. Обнови страницу и повтори расчёт.')
  if(out.meta?.nativeRoundProof===true&&!completeTeamResultProof(out))
   throw Error('Симулятор не подтвердил все круги 96 прогонов. Результат не сохранён.')
  if(body.objective==='peak'&&out.meta?.objective!=='peak')throw Error('Запущен старый локальный движок. Перезапусти оптимизатор для рейтинга по пику.')
  const exactNow=requestKey===teamCurrentKey()
  if(g===generation&&!sharedInventoryFresh&&requestKey===teamPendingKey)
   teamResultCache.remember(requestKey,out,body.objective,rawPins)
  if(g===generation&&exactNow){
   const hasMeasured=[...out.results,...list(out.additionalResults),...list(out.otherCarryResults)].some(row=>resultMetric(row,body.objective)>0)
   if(!hasMeasured&&!conditionalRows(out).length&&teamResultCache.read(requestKey)){
    teamPendingKey=null
    finishTeamRunStatus('Новый запуск не дал результата DPS.',true)
    return
   }
   teamResultCache.remember(requestKey,out,body.objective,rawPins)
   // Do not present a completed result until its queued project-folder write
   // settles. A profile switch during I/O must not render the old result.
   await teamResultCache.flush()
   if(g!==generation||scoreServiceChanged||requestKey!==teamCurrentKey())return
   teamRenderedKey=requestKey
   render(out)
  }
 }catch(err){if(g===generation){teamPendingKey=null;if(err.name==='AbortError')finishTeamRunStatus('Поиск остановлен.');else finishTeamRunStatus('Поиск не завершён: '+err.message,true);$('job-progress').hidden=true}}
 finally{if(g===generation){teamPendingKey=null;running=null;$('cancel').hidden=true;refreshLocks()}}
})
$('save').onclick=()=>{
 if(!lastResults)return
 const a=el('a'),blob=new Blob([JSON.stringify({format:'GO-Team-Result',version:1,carry:$('carry').value,...lastResults},null,2)],{type:'application/json'})
 const url=URL.createObjectURL(blob);a.download='TeamOptimizer-'+$('carry').value+'.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
async function init(){
 if(!isLocal){status('Открой страницу через локальный сервер (localhost). Инвентарь не отправляется на внешние сайты.',true);return}
 try{const r=await fetch('/api/team-optimizer/capabilities',{cache:'no-store'});if(!r.ok||!r.headers.get('content-type')?.includes('json'))throw Error('no api');caps=await r.json();$('server-upgrade').hidden=!!(caps.mainDpsRequired&&caps.jobProgress&&caps.customRotation&&caps.allEligibleTeams&&Array.isArray(caps.engineCarries));$('cancel').textContent=caps.jobProgress?'Остановить поиск':'Не ждать результат';if(!Array.isArray(caps.rvDpsCarries)){$('rv-prior-search').checked=false;$('rv-prior-search').disabled=true;}if(!caps.peakObjective){$('dps-goal').value='average';$('dps-goal').querySelector('option[value=peak]').disabled=true;}if(caps.available===false)throw Error('unavailable');if(inventory){const old=$('carry').value;const keys=charKeys(), ready=keys.find(k=>carryMode(k)==='automatic')||keys.find(k=>carryMode(k)==='conditional')||keys.find(k=>carryMode(k)==='manual');fillCarryOptions(carryMode(old)==='unavailable'&&ready?ready:old);teamActiveCarry=$('carry').value;applyEnemyDefault();refreshLocks()}}
 catch{if(!inventory)status('Локальный сервис поиска не отвечает. Запусти launcher и обнови страницу.',true)}
 finally{teamCapabilitiesSettled=true;if(inventory){refreshLocks();if(caps?.build&&sharedInventoryFresh&&!resumeVisibleGoView()&&!resumeStandaloneProfileView())recoverPreviousTeamResult()}}
}
$('queue-compare-a').onclick=()=>queueComparisonPlan('A')
$('queue-compare-b').onclick=()=>queueComparisonPlan('B')
$('cross-compare-run').onclick=()=>void startCrossComparison()
$('cross-compare-cancel').onclick=()=>activeComparisonQueue?.cancel()
refreshVisualSelectors()
capabilitiesReady=init()
if(!embedded){queueMicrotask(initLocalProfiles);window.addEventListener('pagehide',()=>activeComparisonQueue?.cancel())}
