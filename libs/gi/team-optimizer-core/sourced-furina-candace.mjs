// Detached follow-up only. KQM Candace guide exact mono-Hydro example, where
// Furina takes the plunge field time and Candace supplies the native infusion.
const members=['Furina','Candace','Xianyun','Xilonen']
const link='https://keqingmains.com/q/candace-quickguide/#Example_Teams'
const prefix='furina skill,dash,burst; xianyun skill,low_plunge,burst; xilonen skill,attack:2; candace skill,burst; '
const end='xilonen skill,attack:2; candace skill,attack; '
const row=(action,flavor,title)=>({
 id:'guide-furina-candace-plunge-'+flavor,carry:'Furina',role:'main',members,active:'furina',link,
 title,author:'KQM · juko, quinslay, lesterberne',chooserSourceOnly:true,requiresConstellations:{},
 requiredBursts:{Furina:1,Candace:1,Xianyun:1},distance:2.4,
 body:prefix+('furina jump,'+action+'; ').repeat(8)+end,
 description:'Вариант для Фурины без C6. Кандакия даёт Гидро-инфузию, Сянь Юнь открывает атаки в падении. Это не Пневма и не Пар.',
 moves:[['Furina','E → рывок → Q'],['Xianyun','E → атака в падении → Q'],['Xilonen','E → две обычные атаки'],['Candace','E → Q'],
 ['Furina',(flavor==='low'?'Адаптация: восемь низких атак в падении':'Восемь прыжков с высокой атакой в падении')],['Xilonen','E → две атаки'],['Candace','E → одна атака']],
})
export const furinaCandaceStudyRows=Object.freeze([
 row('high_plunge','high','Фурина: атаки в падении с Кандакией'),
 row('low_plunge','low','Фурина: низкие атаки в падении с Кандакией'),
])
export function furinaCandaceStudyGear(inventory,roster){
 if(roster?.length!==4||roster[0]!=='Furina'||members.some(k=>!roster.includes(k)||!inventory?.characters?.some(c=>c.key===k)))return null
 return {weaponType:'sword',softMains:true,
   sets:['LongNightsOath','MarechausseeHunter','HeartOfDepth','GoldenTroupe','NymphsDream'],
   weapons:['PrimordialJadeCutter','SplendorOfTranquilWaters','WolfFang','HarbingerOfDawn','FleuveCendreFerryman','FavoniusSword'],
   weights:{critRate_:2,critDMG_:1,hp_:.8,hp:.009,enerRech_:1,hydro_dmg_:1.48,atk_:.72,atk:.021},
   mainStats:{sands:['atk_','hp_','enerRech_'],goblet:['hydro_dmg_','atk_','hp_'],circlet:['critRate_','critDMG_','atk_','hp_']}}
}
