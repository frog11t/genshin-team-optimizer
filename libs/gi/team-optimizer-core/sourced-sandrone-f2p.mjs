// GameWith 7.3 F2P Stellar-Conduct section (2026-12-16):
// https://gamewith.net/genshin-impact/article/show/76359
// KQM confirms C6 Beidou/Diona synergy and charged skill with no incoming hits:
// https://library.keqingmains.com/characters/electro/beidou
// https://keqingmains.com/q/sandrone-quickguide/
export const sandF2pGuide='https://gamewith.net/genshin-impact/article/show/76359'
export const sandF2pId='sandrone-diona-alyosha-beidou-f2p-7-3'
export const sandF2pBody='diona skill[hold=1],burst; alyosha skill,burst; beidou skill[hold=2],burst; sandrone charge[beams=3],skill,burst,charge[beams=3],skill,charge[beams=3],skill;'
export const sandF2pRow=Object.freeze({
 id:sandF2pId,carry:'Sandrone',role:'main',members:['Sandrone','Diona','Alyosha','Beidou'],active:'diona',distance:2.1,
 requiredBursts:{Sandrone:1,Diona:1,Alyosha:1,Beidou:1},requiresConstellations:{Diona:6,Beidou:6},gearCoverage:'all-drafts',settleFrames:49,
 body:sandF2pBody,link:sandF2pGuide,author:'GameWith · 7.3 (16.12.2026), KQM Sandrone / Beidou',
 title:'Сандроне: Диона, Алёша и Бэй Доу (Звёздный сверхпроводник)',
 moves:[['Diona','Удержать E и нажать Q.'],['Alyosha','E и Q.'],['Beidou','Удерживать E до двух уровней заряда (около 1,6 с) с Откровением ведьм, затем Q.'],['Sandrone','Три луча, E и Q. Ещё дважды по три луча и E.']],
 description:'Доступный состав по GameWith: все три серии по три луча. У Бэй Доу моделируется реальное удержание E до двух стаков Откровения ведьм, а не гарантированное идеальное парирование без входящего урона. Диона и Бэй Доу C6 дают заявленные баффы. На C0–5 расчёт помечается как условный. Кадры оценочные.'
})

export const matchesSandF2p=m=>m?.length===4&&m[0]==='Sandrone'&&sandF2pRow.members.every(k=>m.includes(k))
export const checksSandF2p=(p,b)=>[p?.id,p?.baseId].includes('source-'+sandF2pId)&&b?.trim()===sandF2pBody
export function provesSandF2p(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const hit=(who,k)=>stats?.source_damage_instances?.[members.indexOf(who)]?.sources?.[k]
 const exact=(who,k,count)=>hit(who,k)?.min===count&&hit(who,k)?.max===count
 // The source uses three full CA windows and a burst, not an energy-skipped
 // generated script. Pressing E is not equivalent to the two-stack release.
 return exact('Sandrone','Condensed Beam (Stellar-Conduct)',9*n)&&exact('Sandrone','Convective Inhibition Ray (Stellar-Conduct)',n)&&
  exact('Beidou','Tidecaller (Level 2)',n)&&exact('Beidou','Stormbreaker (Initial)',n)&&
  hit('Beidou','Stormbreaker (Bounce)')?.min>=n
}
