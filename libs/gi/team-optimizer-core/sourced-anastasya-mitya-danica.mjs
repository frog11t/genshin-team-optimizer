// Mobalytics talah (22 Dec 2026) Stellar-Conduct premium roster, Mitya tap E handoff;
// Anastasya guide (27 Dec 2026): N5 Doom1 N5 Doom2 N3 dash N3.
// Independent r/AnastasyaMains tachibana21 27 Dec describes both TTDS/non-TTDS orders:
// https://www.reddit.com/r/AnastasyaMains/comments/1yupmwx/what_is_the_rotation_for_the_tsaritsa_as_a_main/
export const anaMityaDanicaSource='https://mobalytics.gg/genshin-impact/teams/anastasya-stellar-conduct-dps'
export const anaMityaDanicaComboSource='https://mobalytics.gg/genshin-impact/characters/anastasya-build-guide'
export const anaMityaDanicaIds=['anastasya-honor-mitya-danica-odette-ttds-73','anastasya-honor-mitya-danica-odette-fav-73']
const members=['Anastasya','Mitya','Odette','Danica']
const opening='if i==0 { danica skill; } odette skill:2; '
const combo='anastasya skill[hold=1],burst; if .anastasya.cons>=6 { anastasya skill; } anastasya attack:5,skill,attack:5,skill,attack:3,dash,attack:3;'
const base={carry:'Anastasya',role:'main',members,active:'danica',distance:2.1,settleFrames:0,gearCoverage:'all-drafts',chooserSourceOnly:true,requiresConstellations:{},requiredBursts:{Danica:1,Anastasya:1},link:anaMityaDanicaSource,author:'Mobalytics · 22–27.12.2026; r/AnastasyaMains · 27.12.2026'}
const desc='Царица в режиме Чести — основной ДД, Митя — саппорт с коротким E. Комбо двух Doom и отмена N3 рывком из гайда Mobalytics. В начале первого круга установи якорь Даники. Это адаптация двух опубликованных порядков под выбор оружия; фактическое оружие, созвездия и баффы учитываются без выдуманных требований. Учитываются только реально исполненные удары; DPS и кадры оценочные.'
const anaMove=['Anastasya','Удержать E → Q (на C6 дополнительное короткое E), N5 → Doom 1 → N5 → Doom 2 → N3, рывок, N3.']
export const anaMityaDanicaRows=Object.freeze([
 {...base,id:anaMityaDanicaIds[0],title:'Царица с Митей, Одеттой и Даникой: передача Эпоса Царице',
  body:opening+'danica burst; mitya skill; '+combo,
  moves:[['Danica','Первый круг E для установки якоря'],['Odette','Две E'],['Danica','Автовход → Q'],['Mitya','Короткое E, сразу передать поле Царице'],anaMove],
  description:desc+' Рекомендуется при Эпосе о драконоборцах на Мите: следующий герой — Царица, она получает его бонус.'},
 {...base,id:anaMityaDanicaIds[1],title:'Царица с Митей, Одеттой и Даникой: E Мити до Q Даники',
  body:opening+'mitya skill; danica burst; '+combo,
  moves:[['Danica','Первый круг E для установки якоря'],['Odette','Две E'],['Mitya','Короткое E'],['Danica','Автовход → Q'],anaMove],
  description:desc+' Вариант без Эпоса на Мите: E Мити перед Q Даники позволяет учесть действующие на ней баффы до ульты. При Эпосе получает бафф Даника, не Царица; итог сравнивается на реальной экипировке.'}
])
