// HoYoLAB 7.3, accessible Stellar Swirl team graphic: no source image or artwork included.
// https://www.hoyolab.com/article/47872043 (image after text about Mizuki/Traveler/Diona).
// https://keqingmains.com/q/mizuki-quickguide/ confirms Dreamdrifter 5s, plus up to 5s from A1.
// KQM native Traveler requires an ordinary sword attack before a charged attack (N1C).
export const mizukiLoveId='mizuki-anastasya-traveler-diona-stellar-7-3'
export const mizukiLoveRow=Object.freeze({
 id:mizukiLoveId,carry:'YumemizukiMizuki',members:['YumemizukiMizuki','Anastasya','TravelerCryo','Diona'],role:'main',active:'anastasya',distance:2.1,
 author:'[Version 7.3] Anastasya Team Compositions · HoYoLAB; KQM · Mizuki Quickguide',link:'https://www.hoyolab.com/article/47872043',
 title:'Мидзуки: Царица вне поля, Крио-Путешественник и Диона',
 body:'anastasya skill,burst; travelercryo skill,attack,charge,burst; diona skill[hold=1],burst; yumemizukimizuki burst,skill; wait(180); wait(180); wait(180); wait(60);',
 requiredBursts:{Anastasya:1,TravelerCryo:1,Diona:1,YumemizukiMizuki:1},gearCoverage:'all-drafts',settleFrames:110,
 moves:[['Anastasya','Короткая E и Q. При возвращении после снятия печати особая атака запускается автоматически.'],['TravelerCryo','E, заряженная через обычный удар мечом, Q'],['Diona','Удержать E, затем Q'],['YumemizukiMizuki','Сначала Q, затем E. Остаться на поле на полную длительность усиленного парения: до десяти секунд.']],
 description:'Порядок действий взят из схемы команды версии 7.3. Последние две волны Q Мидзуки приходят после выхода из режима парения; их время учитывается в DPS. Проверены обязательные Q каждого участника на каждом круге. Кадры и часть эффектов Царицы остаются модельными.'
})
