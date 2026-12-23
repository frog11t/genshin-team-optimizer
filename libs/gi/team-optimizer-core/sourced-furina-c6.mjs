// Only the four-character team demonstrated by this author is registered.
// A documented flexible slot is not permission to copy the Xilonen actions or infer a new rotation.
export const furinaPlungeGuide='https://www.reddit.com/r/furinamains/comments/1wqeuxm/guide_to_furina_main_dps_teams_builds_and_rotation/'
export const furinaC6Minimum=6
const members=['Furina','Xilonen','Xianyun','Xiangling']
const plunge='furina jump,low_plunge; '
const id='guide-furina-c6-pneuma-plunge-xilonen'
const prep='if i==0 { furina skill; wait(600); wait(60); } '
const body=prep
 +'furina burst; xilonen skill,attack:2; xianyun burst; xiangling skill,dash,burst; '
 +'furina charge,skill; '+(plunge+'furina dash; ').repeat(5)+plunge+'furina charge; '
 +'xilonen attack:2; xiangling attack:3; xianyun skill,low_plunge; '

export const furinaC6SourceRows=Object.freeze([{
 id,carry:'Furina',role:'main',members,active:'furina',
 body, chooserSourceOnly:true, link:furinaPlungeGuide,author:'United-Fuel-7033 · FurinaMains',
 title:'Фурина C6: Пневма и шесть атак в падении',
 requiresConstellations:{Furina:furinaC6Minimum},requiredBursts:{Furina:1,Xianyun:1,Xiangling:1},
 description:'Адаптация авторской ротации. Урон с учётом выбранной экипировки подтверждается только симуляцией.',
 moves:[
  ['Furina','В первом круге: E в Усии и пауза около 11 секунд; затем Q'],
  ['Xilonen','E → две обычные атаки'],
  ['Xianyun','Q'],
  ['Xiangling','E → рывок → Q'],
  ['Furina','Заряженная атака для Пневмы → E → шесть низких атак в падении, первые пять через рывок → заряженная атака для возврата в Усию'],
  ['Xilonen','Две обычные атаки'],
  ['Xiangling','Три обычные атаки'],
  ['Xianyun','E → атака в падении'],
 ],distance:2.4,
}])

const available=(inventory,roster)=>roster?.length===4&&roster[0]==='Furina'&&members.every(k=>roster.includes(k))&&
    members.every(k=>inventory?.characters?.some(row=>row.key===k&&(k!=='Furina'||row.constellation===furinaC6Minimum)))

// Only an exact copy of the internally owned body is eligible here. Choosing
// the same roster or supplying its base id never authorizes arbitrary waits.
export function exactFurinaC6AuthoredBody(inventory,roster,baseId,candidate){
 return baseId==='source-'+id&&available(inventory,roster)&&candidate===body?body.trim():null
}
export function furinaC6PlungeGear(inventory,roster){
 if(!available(inventory,roster))return null
 // Prefer pieces suited to on-field Vaporize; these are heuristics, not
 // simulated bonuses or "required gear". Only owned pieces are searched.
 return {weaponType:'sword',softMains:true,
  sets:['LongNightsOath','MarechausseeHunter','HeartOfDepth','NymphsDream','GoldenTroupe'],
  weapons:['PrimordialJadeCutter','KeyOfKhajNisut','SplendorOfTranquilWaters','HarbingerOfDawn','FleuveCendreFerryman','FavoniusSword'],
  weights:{critRate_:2,critDMG_:1,eleMas:.29,hp_:1.1,hp:.009,enerRech_:.62,hydro_dmg_:1.35,atk_:.31,atk:.018},
  mainStats:{sands:['eleMas','hp_','enerRech_'],goblet:['eleMas','hydro_dmg_','hp_'],circlet:['critRate_','critDMG_','hp_','eleMas']}}
}
