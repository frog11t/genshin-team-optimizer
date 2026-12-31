import {honorFischlId,honorSucroseId} from './sourced-anastasya-f2p.mjs'
import {honorNoDanicaId} from './sourced-anastasya-yae-alyosha.mjs'
import {mityaLoveVal,mityaLoveDan} from './sourced-mitya-love.mjs'
import {vesnaLoveId} from './sourced-vesna-love.mjs'
import {mizukiLoveId} from './sourced-mizuki-love.mjs'
// Author demonstration, version 7.3: the Damage Showcase section documents the whole quartet.
// GameWith independently confirms the party/roles. Only mechanics and source links are used.
// Owned C6 extra tap timing: https://www.reddit.com/r/AnastasyaMains/comments/1yo04tq/i_love_her_c6_extra_nuke/
// Independently: https://celestia.cv/leaderboards/anastasya-c6-danica-mitya (opener, not a claim about this team).
// Native 3-stage skill and dynamic seal are required; old Q-count proof alone is insufficient.
export const honorSource='https://www.hoyolab.com/article/47872043'
export const honorSourceId='anastasya-honor-three-dooms-danica-yae-odette'
export const honorAlyoshaId='anastasya-honor-two-n5-danica-alyosha-odette'
export const honorAlyoshaSource='https://www.reddit.com/r/TsaritsaMains/comments/1yslgwi/how_do_i_play_this_team/'
// Mobalytics (talah) independently verifies Odette/Danica/Alyosha and EQ support window:
// https://mobalytics.gg/genshin-impact/teams/anastasya-stellar-conduct-dps
export const honorRows=Object.freeze([{
 id:honorSourceId,carry:'Anastasya',members:['Anastasya','Danica','YaeMiko','Odette'],role:'main',active:'danica',distance:2.1,
 chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',requiredBursts:{Danica:1,Anastasya:1},settleFrames:0,
 author:'[Version 7.3] Anastasya Team Compositions · HoYoLAB, Damage Showcase',link:honorSource,
 title:'Царица: Печать, пять обычных атак и три особые E с Даникой, Яэ и Одеттой',
 body:'danica skill; yaemiko skill:3; odette skill:2; danica burst; anastasya skill[hold=1],burst; if .anastasya.cons>=6 { anastasya skill; } anastasya attack:5,skill:3;',
 moves:[['Danica','E: выставить якорь'],['YaeMiko','Поставить все три тотема'],['Odette','Дважды E'],['Danica','Войти с полной волей для автоматической защиты и нажать Q'],['Anastasya','Удержать E, нажать Q (только на C6: сразу короткая E для дополнительного удара), провести полную серию из пяти обычных атак. После снятия печати трижды нажать E.']],
 description:'Ротация 7.3 из игрового показа. У Царицы все три E после снятия печати являются отдельными нажатиями; у Даники защита срабатывает при смене героя, это не ещё одно нажатие E. Кадры, некоторые множители и энергия модели оценочные; результат не является замером в игре.'
},{
 id:honorAlyoshaId,carry:'Anastasya',members:['Anastasya','Danica','Alyosha','Odette'],role:'main',active:'danica',distance:2.1,
 chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',requiredBursts:{Danica:1,Alyosha:1,Anastasya:1},settleFrames:0,
 author:'Roldolor · r/TsaritsaMains, версия 7.3; Mobalytics · Anastasya Stellar-Conduct',link:honorAlyoshaSource,
 title:'Царица с Алёшей: две серии обычных атак и три особые E',
 body:'if i==0 { danica skill; odette skill:2; danica burst; alyosha skill,burst; } else { odette skill:2; alyosha skill,burst; danica burst; } anastasya skill[hold=1],burst; if .anastasya.cons>=6 { anastasya skill; } anastasya attack:5,attack:5,skill:3;',
 moves:[['Danica','В первом круге поставить якорь'],['Odette','Дважды E'],['Danica','В первом круге вернуться после Одетты, в следующих после Алёши: автоматическая защита и Q'],['Alyosha','E и Q: в первом круге после Даники, затем перед ней'],['Anastasya','Удержать E, Q (на C6 сразу ещё короткая E), две полные серии обычных, затем нажать E трижды.']],
 description:'Источник показывает отряд с Алёшей C6. Его созвездие усиливает урон, но не нужно для самой последовательности: версия проверена и на C0 с доступной ВЭ. Частицы, кадры и часть урона в модели оценочные.'
}])
export function needsAnastasyaSealEngine(profile) {
 return [honorSourceId,honorAlyoshaId,honorNoDanicaId,honorFischlId,honorSucroseId,mizukiLoveId,vesnaLoveId,mityaLoveVal,mityaLoveDan].some(raw=>{const id='source-'+raw;return [profile?.id,profile?.baseId].some(key=>key===id||key===id+'-support-q-ready'||key===id+'-oz-q-ready')})
}
// Explicit compatibility set: never infer a native mechanic from the engine's date or lexical order.
export function supportsAnastasyaSealEngine(revision,base) {
 return [base+'-paired-seed1-roundproof1-buffaudit9-qa20261228',base+'-paired-seed1-roundproof1-buffaudit10-qa20261228',base+'-paired-seed1-roundproof1-buffaudit11-qa20261228',base+'-paired-seed1-roundproof1-buffaudit12-qa20261228',base+'-paired-seed1-roundproof1-buffaudit13-qa20261228',base+'-paired-seed1-roundproof1-buffaudit14-qa20261228',base+'-paired-seed1-roundproof1-buffaudit15-qa20261228',base+'-paired-seed1-roundproof1-buffaudit16-qa20261228',base+'-paired-seed1-roundproof1-buffaudit17-qa20261228',base+'-paired-seed1-roundproof1-buffaudit18-qa20261229',base+'-paired-seed1-roundproof1-buffaudit19-qa20261229',base+'-paired-seed1-roundproof1-buffaudit20-qa20261229',base+'-paired-seed1-roundproof1-buffaudit21-qa20261229',base+'-paired-seed1-roundproof1-buffaudit22-qa20261229',base+'-paired-seed1-roundproof1-buffaudit23-qa20261229',base+'-paired-seed1-roundproof1-buffaudit24-qa20261229',base+'-paired-seed1-roundproof1-buffaudit25-qa20261229',base+'-paired-seed1-roundproof1-buffaudit26-qa20261229',base+'-paired-seed1-roundproof1-buffaudit27-qa20261229',base+'-paired-seed1-roundproof1-buffaudit28-qa20261229',base+'-paired-seed1-roundproof1-buffaudit29-qa20261229',base+'-paired-seed1-roundproof1-buffaudit30-qa20261229',base+'-paired-seed1-roundproof1-buffaudit31-qa20261229',base+'-paired-seed1-roundproof1-buffaudit32-qa20261229',base+'-paired-seed1-roundproof1-buffaudit33-qa20261229',base+'-paired-seed1-roundproof1-buffaudit34-qa20261229',base+'-paired-seed1-roundproof1-buffaudit35-qa20261229',base+'-paired-seed1-roundproof1-buffaudit36-qa20261229',base+'-paired-seed1-roundproof1-buffaudit37-qa20261229',base+'-paired-seed1-roundproof1-buffaudit38-qa20261229',base+'-paired-seed1-roundproof1-buffaudit39-qa20261229',base+'-paired-seed1-roundproof1-buffaudit40-qa20261229',base+'-paired-seed1-roundproof1-buffaudit41-qa20261229',base+'-paired-seed1-roundproof1-buffaudit42-qa20261229',base+'-paired-seed1-roundproof1-buffaudit43-qa20261231',base+'-paired-seed1-roundproof1-buffaudit44-qa20261231',base+'-paired-seed1-roundproof1-buffaudit45-qa20261231',base+'-paired-seed1-roundproof1-buffaudit46-qa20261231',base+'-paired-seed1-roundproof1-buffaudit49-qa20261231'].includes(revision)
}
