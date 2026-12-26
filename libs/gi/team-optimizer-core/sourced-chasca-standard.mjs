// KQM C0 shell combo plus the five team orders credited below.
// All weapon copies, personal stats and Energy are supplied by the real account.
const guard=(actor,key,action=key)=>'if .'+actor+'.'+key+'.ready { '+actor+' '+action+'; } '
const q=(actor)=>guard(actor,'burst'), e=(actor,action)=>guard(actor,'skill',action)
const cooldown=[60,90,120].map(n=>'if !.chasca.skill.ready { wait('+n+'); } ').join('')
const c=cooldown+'if .chasca.skill.ready { chasca skill,aim:4,aim[bullets=4]; '+q('chasca')+'} '
const furi=e('furina','skill,dash')+q('furina')
const benn=e('bennett')+q('bennett'), cit=e('citlali')+q('citlali')
const oz='if .fischl.skill.ready { fischl attack:2,skill; } else { '+guard('fischl','burst','attack:2,burst')+'} '
const mavu=q('mavuika')
// KQM C0 distinguishes the four full shots + available Q from the
// four full shots + short final shot; never perform both as one combo.
const strictMeltCombo=cooldown+'if .chasca.skill.ready { chasca skill,aim:4; if .chasca.burst.ready { chasca burst; } else { chasca aim[bullets=4]; } } '
const end='wait(60); '

const source='https://keqingmains.com/q/chasca-quickguide/#Teams'
const shot=['Chasca','E, четыре полных залпа и последний короткий; Q при готовности']
const furina=['Furina','E с рывком и Q']
const bennett=['Bennett','E и Q']
const citlali=['Citlali','E и Q']
const row=(id,members,active,body,title,moves)=>({id,carry:'Chasca',role:'main',members:['Chasca',...members],active,body,title,link:source,moves,author:'KQM — адаптация',distance:2.4,settleFrames:60})
export const chascaStandardSourceRows=Object.freeze([
 row('guide-chasca-furina-bennett-citlali-vapemelt',['Furina','Bennett','Citlali'],'furina',
   furi+benn+cit+c+e('bennett')+end,'Часка: Пар и Таяние с Фуриной и Ситлали',[furina,bennett,citlali,shot,['Bennett','E для частиц']]),
 row('guide-chasca-furina-mavuika-bennett-vape',['Furina','Mavuika','Bennett'],'furina',
   furi+e('mavuika')+benn+mavu+c+end,'Часка: Пар с Мавуикой',[furina,['Mavuika','Быстрая E'],bennett,['Mavuika','Q при боевом духе'],shot]),
 {...row('guide-chasca-mavuika-bennett-citlali-melt',['Mavuika','Bennett','Citlali'],'mavuika',
   e('mavuika')+benn+cit+mavu+strictMeltCombo+end,'Часка: Таяние с Мавуикой и Ситлали',[['Mavuika','Быстрая E'],bennett,citlali,['Mavuika','Q каждый круг'],['Chasca','E, четыре полных залпа, затем Q при готовности или короткий залп']]),
   requiredBursts:{Bennett:1,Citlali:1,Mavuika:1},description:'Порядок действий и комбинация C0 из KQM. Ульты Беннета, Ситлали и Мавуики нужны в каждом круге; ульта Часки остаётся по готовности.'},
 row('guide-chasca-furina-bennett-fischl-overvape',['Furina','Bennett','Fischl'],'furina',
   furi+benn+oz+c+e('bennett')+end,'Часка: три стихии с Фишль',[furina,bennett,['Fischl','N2 и Оз через E или Q'],shot,['Bennett','E для частиц']]),
 row('guide-chasca-layla-bennett-barbara-vapemelt',['Layla','Bennett','Barbara'],'layla',
   e('layla')+q('layla')+q('bennett')+e('bennett')+e('barbara')+c+e('bennett')+end,'Часка: три стихии с Лайлой и Барбарой',[['Layla','E и Q'],['Bennett','Q и E'],['Barbara','E'],shot,['Bennett','E для частиц']]),
])
