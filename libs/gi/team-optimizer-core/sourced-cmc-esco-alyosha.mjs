// KQM Escoffier guide 7.1, Limited Roster Alternatives: short C2+ Alyosha.
// KQM Odette guide supplies exact Traveler combo; Mobalytics Dec 22, 2026
// Stellar-Conduct guide supplies the alternative 2N2C / Q / 3N2C combo.
// The Mobalytics CA alternative is an adaptation to this KQM support order.
export const cmcEscoAlyoshaGuide='https://keqingmains.com/q/escoffier-quickguide/'
export const cmcEscoAlyoshaIds=['cmc-alyosha-esco-suc-e-kqm','cmc-alyosha-esco-suc-q-kqm','cmc-alyosha-esco-suc-e-moba','cmc-alyosha-esco-suc-q-moba']
const team=['TravelerCryo','Alyosha','Escoffier','Sucrose']
const aly='alyosha skill; if phase==0 { if .alyosha.burst.ready { alyosha burst; } phase=1; } else { phase=0; } '
const esco='escoffier skill; ',escoQ=esco+'if .escoffier.burst.ready { escoffier burst; } '
const suc='sucrose attack,skill,dash; if .sucrose.burst.ready { sucrose burst; } '
const kqmCombo='travelercryo skill,attack:2,charge,dash,attack,charge,dash,attack:2,charge,burst,attack:2,charge;'
const mobaCombo='travelercryo skill,attack:2,charge,attack:2,charge,burst,attack:2,charge,attack:2,charge,attack:2,charge;'
const desc='Короткая доступная команда по гайду Эскофье KQM. Алёша C2+ использует Q в первом и затем каждом втором круге. На C0–C1 такая короткая ротация не подтверждена: без C2 не хватает длительности Q, на тестовом C0 было недостаточно энергии. В диагностике используется фактическое созвездие. Q Путешественника обязательна каждый круг, число ледяных копий и тип реакции зависят от реально набранных стаков и сияния. Учитываются оценочные тайминги. Путешественник рассчитывается по выбранному режиму тренировки, его параметры отмечены отдельно.'
const row=(id,q,moba)=>({
 id,carry:'TravelerCryo',members:team,role:'main',active:'alyosha',body:aly+(q?escoQ:esco)+suc+(moba?mobaCombo:kqmCombo),
 link:cmcEscoAlyoshaGuide,author:'KQM · Escoffier/Odette; talah, Mobalytics 7.3',distance:2.4,settleFrames:60,
 title:'Крио Путешественник: Алёша C2+, Эскофье, Сахароза — '+(q?'Q Эскофье по готовности':'без Q Эскофье')+(moba?' · 5N2C':' · KQM'),
 description:desc+(moba?' Альтернативное комбо Путешественника по Mobalytics 7.3 с порядком саппортов из KQM: https://mobalytics.gg/genshin-impact/guides/stellar-conduct.':' Комбо Путешественника из гайда Одетты KQM: https://keqingmains.com/q/odette-quickguide/.'),
 requiredBursts:{TravelerCryo:1},requiresConstellations:{Alyosha:2},gearCoverage:'all-drafts',
 moves:[['Alyosha','E, Q в нечётных кругах.'],['Escoffier',q?'E, Q по готовности':'E'],['Sucrose','N1 ED (Q)'],['TravelerCryo',moba?'E 2[N2C] Q 3[N2C]':'E N2CD N1CD N2C Q N2C']]
})
export const cmcEscoAlyoshaRows=Object.freeze([row(cmcEscoAlyoshaIds[0],false,false),row(cmcEscoAlyoshaIds[1],true,false),row(cmcEscoAlyoshaIds[2],false,true),row(cmcEscoAlyoshaIds[3],true,true)])
export const checksCmcEscoAlyosha=(p,body)=>cmcEscoAlyoshaRows.some(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&body?.trim()===r.body.trim())
export function provesCmcEscoAlyosha(stats,members,rounds,profileId,diagnostic=false){
 const c=members.indexOf('TravelerCryo'),a=members.indexOf('Alyosha')
 const cmc=stats?.character_actions?.[c]?.sources,aly=stats?.character_actions?.[a]?.sources
 const exact=(o,n)=>o?.min===n&&o?.max===n&&o?.mean===n
 const charges=String(profileId).includes('-moba')?5:4
 if(c<0||a<0||!Number.isInteger(rounds)||rounds<2)return false
 // CMC Q and the full charged strings are never waived. On a conditional
 // result the actual Alyosha simply lacks C2; report the missing support
 // cadence and damage as diagnostic instead of inventing C2 or energy.
 if(!exact(cmc?.skill,rounds)||!exact(cmc?.burst,rounds)||!exact(cmc?.charge,charges*rounds)||!exact(aly?.skill,rounds))return false
 if(!diagnostic&&!exact(aly?.burst,Math.ceil(rounds/2)))return false
 return true
}
export function provesCmcEscoAlyoshaRounds(sample,rounds,diagnostic=false){
 const entries=sample?.rounds
 if(!Array.isArray(entries)||entries.length!==rounds)return false
 return entries.every((r,i)=>r.byCharacter?.TravelerCryo?.skill===1&&r.byCharacter.TravelerCryo.burst===1&&r.byCharacter?.Alyosha?.skill===1&&
 (diagnostic||r.byCharacter.Alyosha.burst===Number(i%2===0)))
}
