// KQM Alyosha quickguide, General Support / Arlecchino:
// https://keqingmains.com/q/alyosha-quickguide/
// The displayed combo hyperlink leads to KQM Arlecchino quickguide.
// Mobalytics current 7.3 independently confirms CA+6N3D (18 normal attacks).
// https://mobalytics.gg/genshin-impact/characters/arlecchino-build-guide
export const arleAlyoshaId='arlecchino-alyosha-c2-chevreuse-bennett-overload'
export const arleAlyoshaBody='arlecchino skill; alyosha skill; if i==0 || i==2 || i==4 || i==6 || i==8 || i==10 { alyosha burst; } chevreuse skill[hold=1],burst; bennett skill,burst; arlecchino charge,'+Array(6).fill('attack:3,dash').join(',')+';'
export const arleAlyoshaRow=Object.freeze({
 id:arleAlyoshaId,carry:'Arlecchino',role:'main',members:['Arlecchino','Alyosha','Chevreuse','Bennett'],active:'arlecchino',distance:2.4,
 body:arleAlyoshaBody,link:'https://keqingmains.com/q/alyosha-quickguide/',author:'KQM · Alyosha, 7.0; KQM Arlecchino · Combos; Mobalytics · 7.3',
 title:'Арлекино: Перегрузка с Алёшей C2+, Шеврёз и Беннетом',
 requiresConstellations:{Alyosha:2},requiredBursts:{Alyosha:0.5,Chevreuse:1,Bennett:1},maxRounds:12,gearCoverage:'all-drafts',settleFrames:0,
 moves:[['Arlecchino','E.'],['Alyosha','E каждый круг; Q в 1-м, 3-м и последующих нечётных кругах (C2+).'],['Chevreuse','Удерживать E (после Перегрузки), затем Q.'],['Bennett','E и Q.'],['Arlecchino','Заряженная для поглощения меток, затем шесть раз по три обычные атаки с рывком.']],
 description:'Порядок из KQM Alyosha: только Пиро и Электро. Личное комбо Арлекино уточнено по KQM и Mobalytics. Используется рекомендация KQM Alyosha из раздела Combos: при C2+ Q через круг. Обязательная Q Алёши в каждом круге не прошла строгую проверку энергии на этом инвентаре. Альтернатива сохраняет его E каждый круг. Подходит для стационарного противника: в настоящем бою Перегрузка отбрасывает небольших врагов за круг Беннета, а Арлекино не получает обычное лечение союзников. Q Арлекино не требуется для нанесения урона; это не маршрут лечения. Учитывается текущая экипировка и созвездия.'
})
export const checksArleAlyosha=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+arleAlyoshaId)&&b?.trim()===arleAlyoshaBody&&m?.length===4&&m[0]==='Arlecchino'&&arleAlyoshaRow.members.every(k=>m.includes(k))
// Odd windows start with a paid Q. Preserve exact ceil(n/2) minimum for
// the verified authored sequence; do not change unrelated custom cadence.
export function arleAlyoshaBursts(profile,n,bursts){
 if(!Number.isInteger(n)||n<2||n>12||!checksArleAlyosha(profile,profile?.body)||bursts?.Alyosha!==0.5)return bursts
 return {...bursts,Alyosha:Math.ceil(n/2)/n}
}
export function provesArleAlyosha(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const i=members.indexOf('Arlecchino'),a=stats?.character_actions?.[i]?.sources,h=stats?.source_damage_instances?.[members.indexOf('Chevreuse')]?.sources,al=stats?.character_actions?.[members.indexOf('Alyosha')]?.sources
 const exact=(s,x)=>s?.min===x&&s?.max===x
// An ordinary held shot without Overcharge does not activate the stated
// A4 buff. Paid 18 NA / one CA and each of the declared support Qs are required.
 return exact(a?.attack,18*n)&&exact(a?.charge,n)&&exact(a?.skill,n)&&exact(h?.['Short-Range Rapid Interdiction Fire [Overcharged]'],n)&&exact(al?.burst,Math.ceil(n/2))&&exact(al?.skill,n)
}
