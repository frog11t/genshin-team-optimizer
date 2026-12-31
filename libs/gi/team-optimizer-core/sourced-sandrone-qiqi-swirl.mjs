// talah, Mobalytics release 7.3, Qiqi guide: two CA windows, Q between,
// Sucrose refreshes Radiance; first-battle Sandrone E/Sucrose N1.
// KQM's Sandrone guide independently confirms split Swirl windows with Sucrose.
// The exact Qiqi team/order is Mobalytics's, not the KQM Cryo Traveler script.
export const sandQiqiSwirlGuide='https://mobalytics.gg/genshin-impact/characters/qiqi-build-guide'
export const sandQiqiSwirlIds=['sandrone-odette-qi-ssw-ee-7-3','sandrone-odette-qi-ssw-qe-7-3']
const team=['Sandrone','Odette','Sucrose','Qiqi']
const opener='if i==0 { sandrone skill; sucrose attack; } '
const main='sucrose attack; if .sucrose.cons==0 || .sucrose.burst.ready { sucrose burst; } else { sucrose skill; } qiqi skill; sandrone charge[beams=3],skill,burst; sucrose attack,skill; sandrone charge[beams=3],skill;'
const desc='Две полные серии по три луча Сандроне, Q между ними и повторная Сахароза для Звёздного рассеивания. Ци Ци использует только E. Эта версия подтверждена с Сахарозой C1+; на C0 протестированному инвентарю не хватало энергии для её Q. Расчёт предполагает завершённое задание Witch’s Revelation у Ци Ци; GOOD не содержит состояние этого задания.'
const row=(id,odette,title,move)=>({
 id,carry:'Sandrone',members:team,role:'main',active:'sandrone',distance:2.4,
 body:opener+odette+main,link:sandQiqiSwirlGuide,author:'talah · Mobalytics, Qiqi Guide, 7.3',
 title,description:desc,requiredBursts:{Sandrone:1},gearCoverage:'all-drafts',settleFrames:49,
 moves:[['Sandrone','Только в начале боя: E Сандроне, затем обычная Сахарозы.'],['Odette',move],
 ['Sucrose','Обычная, затем Q по готовности, иначе E.'],['Qiqi','E непосредственно перед Сандроне.'],
 ['Sandrone','Заряженная до третьего луча, E, Q.'],['Sucrose','Обычная и E.'],['Sandrone','Три луча заряженной и E.']]
})
export const sandQiqiSwirlRows=Object.freeze([
 row(sandQiqiSwirlIds[0],'odette skill:2; ','Сандроне: две серии с Одеттой, Ци Ци и Сахарозой','Обычная E, затем усиленная E.'),
 row(sandQiqiSwirlIds[1],'if .odette.burst.ready { odette burst,skill; } else { odette skill:2; } ','Сандроне: две серии с Ци Ци — QE Одетты по готовности','Если Q готова, Q и усиленная E; иначе EE.')
])
export const checksSandQiqiSwirl=(p,body)=>sandQiqiSwirlRows.some(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&body?.trim()===r.body.trim())
export function provesSandQiqiSwirl(stats,members,rounds){
 const h=stats?.source_damage_instances?.[members.indexOf('Sandrone')]?.sources
 const exact=(key,n)=>h?.[key]?.min===n&&h[key].max===n
 return Number.isInteger(rounds)&&rounds>=2&&exact('Condensed Beam (Stellar-Swirl)',6*rounds)&&exact('Convective Inhibition Ray (Stellar-Swirl)',rounds)
}
