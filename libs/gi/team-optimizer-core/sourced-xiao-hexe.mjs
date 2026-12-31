// Xiao Mains: Teams > Hexe / FXX, plus EEQ12HP from their Weapons benchmark.
// Independently encoded input sequence; no external simulation, gear, or user inventory bundled.
export const xiaoMainsSource='https://www.xiaomains.com/main-guide/teams'
const plunge=Array(12).fill('jump,high_plunge').join(',')
const waitQ=(actor)=>[30,30,25].map(n=>'if i>0 && .'+actor+'.energy<70 { wait('+n+'); }').join(' ')+' '
const durin='durin skill:2; '+waitQ('durin')+'durin burst; '
const xian='xianyun skill,low_plunge; '+waitQ('xianyun')+'xianyun burst; '
const xiao='xiao skill:2; '+waitQ('xiao')+'xiao burst,'+plunge+';'
const df=['Durin','Две E, поймать частицы при необходимости, Q'],xf=['Xianyun','E, низкая атака в падении, поймать частицы при необходимости, Q'],nf=['Nicole','E, без Q']
const row=(id,teammates,title,setup,steps,bursts)=>({
 id,carry:'Xiao',role:'main',members:['Xiao','Faruzan',...teammates],title,active:'faruzan',
 author:'Xiao Mains · Hexe / FXX',link:xiaoMainsSource,distance:2.4,settleFrames:0,requiresConstellations:{Faruzan:6},
 body:'faruzan burst; '+setup+xiao,requiredBursts:{Faruzan:1,Xiao:1,...bursts},
 moves:[['Faruzan','Q (вариант на C6)'],...steps,['Xiao','Две E, поймать частицы при необходимости, Q и 12 высоких атак в падении']],
 description:'Порядок поддержки взят из Xiao Mains. Расчёт для одной цели: 12 высоких атак в падении без дополнительного урона от столкновений. При нехватке энергии предусмотрено до 1,42 с на частицы перед Q после E. Фарузан ниже C6 показывается только как условная проверка, без выдачи созвездий.'
})
export const xiaoHexeRows=Object.freeze([
 row('xiao-hexe-faruzan-durin-nicole',['Durin','Nicole'],'Сяо: Дурин, Николь и Фарузан C6',durin+'nicole skill; ',[df,nf],{Durin:1}),
 row('xiao-fdxx-faruzan-durin-xianyun',['Xianyun','Durin'],'Сяо: Дурин, Сянь Юнь и Фарузан C6',durin+xian,[df,xf],{Durin:1,Xianyun:1}),
 row('xiao-fxx-faruzan-xianyun-nicole',['Xianyun','Nicole'],'Сяо: Сянь Юнь, Николь и Фарузан C6',xian+'nicole skill; ',[xf,nf],{Xianyun:1})
])
