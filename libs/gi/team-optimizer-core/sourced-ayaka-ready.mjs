// Curated exact KQM Ayaka lineups outside the premium Escoffier-only shortlist.
// Action schedules are independent native translations, not imported build
// assumptions. The engine uses actual inventory and two or more complete circles.
const ayaka='KamisatoAyaka', a='kamisatoayaka'
const quick='https://keqingmains.com/q/ayaka-quickguide/#Example_Teams'
const long='https://keqingmains.com/ayaka/#Freeze_Recommended_Team_5'
const cast=(actor)=>'if .'+actor+'.burst.ready { '+actor+' burst; } '
const fur='furina skill,dash; '+cast('furina')
const ros=cast('rosaria')+'rosaria skill; '
const ayakaOpen=a+' skill,dash,attack; '
const ayakaQ=cast(a)
const ayakaFill=a+' dash,attack:2,charge,attack:2,charge; '
const ayakaLast=a+' skill,dash,attack,charge; '
const qSetup='wait(35); '+ayakaQ
const make=(id,allies,active,body,bursts,source,title)=>({
 id,carry:ayaka,role:'main',members:[ayaka,...allies],active,body,
 author:'KQM · гайд Аяки',link:source,distance:2.4,title,
 // Ayaka's main damage cannot silently be accepted without one Q per circle.
 requiredBursts:{[ayaka]:1,...bursts},
 moves:[[ayaka,'Взрыв стихии каждый круг; E и заряженные атаки между ультами']],
})
export const ayakaReadySourceRows=[
 make('ayaka-guide-charlotte-furina-kazuha',['Charlotte','Furina','KaedeharaKazuha'],'furina',
   fur+cast('kaedeharakazuha')+a+' skill,dash,attack,charge; kaedeharakazuha skill,high_plunge; '+
    cast('charlotte')+'charlotte skill; '+a+' dash,attack,charge; '+qSetup+ayakaLast+
    'kaedeharakazuha skill,high_plunge; '+ayakaFill+'delay(25);',
   {Charlotte:1,Furina:1},quick,'Аяка: Заморозка с Шарлоттой, Фуриной и Кадзухой'),

 // This is additive and limited to the exact Charlotte/Furina/Kazuha guide
 // roster. Keep the source unchanged for accounts with immediate Q uptime.
 // If Furina cannot Q on entry, catch particles after Kazuha's tap E before
 // Charlotte's heal. Charlotte can use E/N1 to catch her own if short, then Q.
 // The bounded Ayaka Q retry covers the actual cooldown after skipped support
 // animations. All actors keep the pre-existing mandatory one Q each circle.
 {...make('ayaka-guide-charlotte-furina-kazuha-furina-catch-charlotte-catch',['Charlotte','Furina','KaedeharaKazuha'],'furina',
   "furina skill,dash; phase=0; if .furina.burst.ready { furina burst; } else { phase=1; } if .kaedeharakazuha.burst.ready { kaedeharakazuha burst; } kamisatoayaka skill,dash,attack,charge; kaedeharakazuha skill,high_plunge; if phase==1 { furina attack; if !.furina.burst.ready { wait(55); } if !.furina.burst.ready { wait(55); } if .furina.burst.ready { furina burst; } } if !.charlotte.burst.ready { charlotte skill; charlotte attack; if !.charlotte.burst.ready { wait(65); } if !.charlotte.burst.ready { wait(65); } } if .charlotte.burst.ready { charlotte burst; } if .charlotte.skill.ready { charlotte skill; } kamisatoayaka dash,attack,charge; wait(35); if !.kamisatoayaka.burst.ready { wait(55); } if !.kamisatoayaka.burst.ready { wait(55); } if .kamisatoayaka.burst.ready { kamisatoayaka burst; } kamisatoayaka skill,dash,attack,charge; kaedeharakazuha skill,high_plunge; kamisatoayaka dash,attack:2,charge,attack:2,charge; delay(25);",
   {Charlotte:1,Furina:1},quick,'Аяка: сбор частиц Фуриной и Шарлоттой'),author:'Адаптация ротации из гайда KQM',
   moves:[['Furina','Если Q в начале не готова: после E Кадзухи поймать частицы, нажать Q перед лечением Шарлотты.'],
          ['Charlotte','Если Q не готова: E, N1, при необходимости поймать частицы, затем Q.'],
          [ayaka,'Если Q ещё недоступна: дождаться готовности до 110 кадров; обе E и атаки сохраняются.']]},
 make('ayaka-guide-charlotte-furina-lynette',['Charlotte','Furina','Lynette'],'furina',
   fur+a+' dash,attack:2,charge,skill,attack,charge; if .lynette.skill.ready { lynette skill; } else { lynette attack; } '+
    cast('lynette')+cast('charlotte')+'charlotte skill; '+a+' dash,attack,charge; '+qSetup+ayakaLast+
    'lynette skill,attack; '+ayakaFill+'delay(25);',
   {Charlotte:1,Furina:1},quick,'Аяка: Заморозка с Шарлоттой, Фуриной и Линетт'),
 make('ayaka-guide-furina-escoffier-rosaria',['Furina','Escoffier','Rosaria'],'furina',
   fur+'escoffier skill; '+cast('escoffier')+ros+ayakaOpen+qSetup+
    a+' attack,charge,dash,attack:2,charge,attack:2,charge; rosaria skill; '+ayakaLast+'delay(24);',
   {Furina:1},quick,'Аяка: Фурина и Эскофье с Розарией'),
 // Exact Rosaria lineup only. Keep the guide rotation alongside this
 // measured adaptation; the original is unchanged when Furina opens with Q.
 // In a skipped round, catch the real incoming particles before Ayaka.
 {...make('ayaka-guide-furina-escoffier-rosaria-furina-catch',['Furina','Escoffier','Rosaria'],'furina',
   'furina skill,dash; phase=0; if .furina.burst.ready { furina burst; } else { phase=1; } '+
    'escoffier skill; '+cast('escoffier')+ros+
    'if phase==1 { furina attack; if !.furina.burst.ready { wait(55); } '+
    'if !.furina.burst.ready { wait(55); } '+cast('furina')+'} '+
    ayakaOpen+qSetup+a+' attack,charge,dash,attack:2,charge,attack:2,charge; rosaria skill; '+ayakaLast+'delay(24);',
   {Furina:1},quick,'Аяка: Фурина ловит частицы после навыка Розарии'),
   author:'Адаптация ротации из гайда KQM',
   moves:[['Furina','Если Q не готова: вернуться на поле после E Розарии, поймать частицы и нажать Q до выхода Аяки. Если Q готова сразу, порядок не меняется.'],
          [ayaka,'Взрыв стихии каждый круг; E и заряженные атаки между ультами']]},
 make('ayaka-guide-rosaria-kokomi-kazuha',['Rosaria','SangonomiyaKokomi','KaedeharaKazuha'],'kamisatoayaka',
   'if i==0 { kamisatoayaka dash; } kaedeharakazuha skill,high_plunge; '+cast('kaedeharakazuha')+
    'rosaria skill; '+cast('rosaria')+'sangonomiyakokomi skill; '+a+' dash,attack,skill; '+qSetup+
    'rosaria skill; kaedeharakazuha skill,high_plunge; '+ayakaFill+'rosaria skill; '+ayakaLast+'delay(26);',
   {},long,'Аяка: Заморозка с Розарией, Кокоми и Кадзухой'),
 make('ayaka-guide-diona-mona-kazuha',['Diona','Mona','KaedeharaKazuha'],'diona',
   'diona skill; '+cast('diona')+'kaedeharakazuha skill,high_plunge; '+cast('kaedeharakazuha')+
    'if !.mona.burst.ready { mona attack:3; wait(90); } '+cast('mona')+'mona skill; '+a+' dash,attack,skill; '+qSetup+
    'kaedeharakazuha skill; diona skill[hold=1]; '+ayakaFill+ayakaLast+'mona attack:3; delay(26);',
   {Mona:1},long,'Аяка: Заморозка с Дионой, Моной и Кадзухой'),
 make('ayaka-guide-diona-mona-venti',['Diona','Mona','Venti'],'diona',
   'diona skill; '+cast('diona')+'venti skill; '+cast('venti')+
    cast('mona')+'mona skill; '+a+' dash,attack,skill; '+qSetup+
    'venti skill; mona attack:3; diona skill[hold=1]; '+ayakaFill+ayakaLast+'delay(26);',
   {Mona:1},long,'Аяка: Заморозка с Дионой, Моной и Венти'),
 // KQM Sucrose's exact Freeze example: the second Rosaria E feeds Ayaka.
 make('ayaka-guide-rosaria-mona-sucrose',['Rosaria','Mona','Sucrose'],'rosaria',
   'rosaria skill; '+cast('rosaria')+'sucrose skill,dash; '+cast('sucrose')+
    'if !.mona.burst.ready { mona attack:3; wait(90); } '+cast('mona')+'mona skill; '+
    a+' dash,skill,attack; '+qSetup+ayakaFill+'rosaria skill; '+a+' dash,attack,charge; wait(42); '+
    ayakaLast+'mona attack:3; delay(34);',
   {Mona:1},'https://keqingmains.com/sucrose/#Example_Team_Rotation','Аяка: Заморозка с Розарией, Моной и Сахарозой'),
 // Explicit F2P teammate slots from KQM Kaeya's Ayaka Freeze section,
 // with ordinary Barbara Hydro reapplication, since her E cannot cover
 // each rotation. Real Kaeya Freeze-generated particles go to Ayaka.
 make('ayaka-guide-kaeya-barbara-sucrose',['Kaeya','Barbara','Sucrose'],'barbara',
   'if .barbara.skill.ready { barbara skill; } barbara attack:2; kaeya skill; '+
    a+' dash,attack,charge; wait(40); sucrose skill,dash; '+cast('sucrose')+cast('kaeya')+
    ayakaOpen+qSetup+ayakaFill+'barbara attack:2; kaeya skill; '+a+' dash,attack,charge; wait(35); '+
    ayakaLast+'barbara attack:2; kaeya skill; '+a+' dash,attack,charge; wait(35); delay(37);',
   {},'https://keqingmains.com/kaeya/#Ayaka_Freeze','Аяка: Кэйа и Барбара с Сахарозой'),
];
