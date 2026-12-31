// Released 7.3 community source (ImaSpankU) explains skipping Traveler N1C in
// the simple no-Sac-Fragments rotation because Radiance expires first.
// https://www.reddit.com/r/MizukiMainsGI/comments/1ym6fue/well_tsaritsa_is_actually_a_good_increase/
// Mobalytics Dec18 independently recommends this exact premium quartet:
// https://mobalytics.gg/genshin-impact/teams/mizuki-ssw
// Full 10s Dreamdrifter (KQM), NOT two skill or guaranteed Sac proc.
export const mzTripleId='mizuki-anastasya-odette-cmc-triple-cryo-simple-7-3'
export const mzTripleGuide='https://www.reddit.com/r/MizukiMainsGI/comments/1ym6fue/well_tsaritsa_is_actually_a_good_increase/'
export const mzTripleBody='anastasya skill,burst; travelercryo skill,burst; odette skill:2; yumemizukimizuki skill; wait(180); wait(180); wait(180); wait(60);'
export const mzTripleRow=Object.freeze({
 id:mzTripleId,carry:'YumemizukiMizuki',members:['YumemizukiMizuki','Anastasya','Odette','TravelerCryo'],role:'main',active:'anastasya',distance:2.4,
 body:mzTripleBody,link:mzTripleGuide,author:'ImaSpankU · r/MizukiMainsGI, 7.3; talah · Mobalytics 18.12.26; KQM Mizuki',
 title:'Мидзуки: три Крио с Царицей, Одеттой и Путешественником (без двойной E)',
 requiredBursts:{Anastasya:1,TravelerCryo:1},gearCoverage:'all-drafts',settleFrames:180,
 moves:[['Anastasya','Короткая E, затем Q (Любовь). Со второго круга при входе автоматический Триумф после снятия печати.'],['TravelerCryo','E, Q. Не делать заряженную: источник для этой короткой версии оговаривает истечение усиленного окна.'],['Odette','Обычная и особая E.'],['YumemizukiMizuki','E, полное окно парения. Неподвижная модель подтверждает три усиленных удара Звёздного рассеивания, не обещая четвёртый. Одна E, без принудительного сброса и без Q.']],
 description:'Консервативная модель опубликованной альтернативы двойной E Мидзуки; состав также рекомендован Mobalytics 7.3. Источник целится в четыре усиленных удара; Mobalytics указывает 3–4, в неподвижном тесте подтверждены три за E. Четвёртый зависит от реальных попаданий/позиционирования или иной ротации, не добавляется искусственно. Первая Q Путешественника может быть обычной Крио, пока не вызвано Рассеивание; не создаём стартовую ауру. Царица и Путешественник обязаны использовать Q на каждом круге, Триумф Царицы после первого круга проверяется. Путешественник в тренировочном режиме проекта. Кадры полёта модельные; реальные позиционирование и прерывания не эмулируются. Никакого гарантированного срабатывания Церемониальных мемуаров.'
})
export const checksMzTriple=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+mzTripleId)&&b?.trim()===mzTripleBody&&m?.length===4&&m[0]==='YumemizukiMizuki'&&mzTripleRow.members.every(k=>m.includes(k))
export function provesMzTriple(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const h=(k,hit)=>stats?.source_damage_instances?.[members.indexOf(k)]?.sources?.[hit]
 const a=(k,move)=>stats?.character_actions?.[members.indexOf(k)]?.sources?.[move]
 const exact=(s,x)=>s?.min===x&&s?.max===x
 const j=h('TravelerCryo','Frostbound Javelin (Stellar Swirl)'),normal=h('TravelerCryo','Frostbound Javelin')
 return exact(a('YumemizukiMizuki','skill'),n)&&exact(h('YumemizukiMizuki','Dreamdrifter (Stellar Swirl)'),3*n)&&
   exact(a('Anastasya','skill'),n)&&exact(a('Anastasya','burst'),n)&&exact(h('Anastasya','Palestar Edict: Triumph (Stellar Swirl)'),n-1)&&exact(a('TravelerCryo','burst'),n)&&
   j?.min>=3*(n-1)&&j.max<=5*n&&(!normal||normal.max<=5)
}
