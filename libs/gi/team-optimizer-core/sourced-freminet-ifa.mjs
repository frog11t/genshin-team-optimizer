// KQM rotation adaptations only. No gear, energy, or actor damage parameters
// are copied from the fixture into the user's simulation.
const guard=(actor,key,action=key)=>'if .'+actor+'.'+key+'.ready { '+actor+' '+action+'; } '
const q=(actor)=>guard(actor,'burst'), e=(actor,action)=>guard(actor,'skill',action)
const furi=e('furina','skill,dash')+q('furina'), esc=e('escoffier')+q('escoffier')
const ros=e('rosaria')+q('rosaria'), mika=q('mika')+e('mika','skill[hold=1]')
const oz='if i==0 { '+e('fischl')+'} '
const fallbackOz='if .fischl.burst.ready { fischl burst; } else { '+e('fischl')+'} '
const benn=e('bennett')+q('bennett')
const starter='if .freminet.skill.ready { freminet skill,attack; } '
const frePhys=starter+'if .freminet.burst.ready { freminet burst,attack:2,skill; '+
 'freminet skill,attack:2,skill,attack; '.repeat(2)+'freminet skill,attack:2,skill; } else { freminet attack:4; '+e('freminet')+'} wait(60); '
const far=q('faruzan')+e('faruzan')
const ifa=[60,90,120].map(n=>'if !.ifa.skill.ready { wait('+n+'); } ').join('')+'if .ifa.skill.ready { ifa skill,charge:10,charge:3; '+q('ifa')+'} '
const ifaTeam=furi+far+benn+'faruzan aim; '+ifa+e('faruzan')+'faruzan aim; wait(60); '

const freminetSource='https://keqingmains.com/q/freminet-quickguide/#Example_Teams-2'
const ifaSource='https://keqingmains.com/q/ifa-quickguide/#On-Field_Swirl_Anemo_DPS'
const row=(id,carry,supports,active,body,title,link,moves)=>({id,carry,role:'main',members:[carry,...supports],active,body,title,link,moves,author:'KQM — адаптация',distance:2.4,settleFrames:60})
const freminetStep=['Freminet','E N1, Q по готовности, четыре окна физического давления через N2E']
const fischlStep=['Fischl','Оз на входе, далее Q или E']
export const freminetIfaSourceRows=Object.freeze([
 row('guide-freminet-fischl-bennett-rosaria-physical','Freminet',['Fischl','Bennett','Rosaria'],'fischl',oz+benn+ros+fallbackOz+frePhys,
  'Физический Фремине: Фишль, Беннет и Розария',freminetSource,[fischlStep,['Bennett','E и Q'],['Rosaria','E и Q'],freminetStep]),
 row('guide-freminet-furina-mika-fischl-physical','Freminet',['Furina','Mika','Fischl'],'fischl',oz+furi+mika+fallbackOz+frePhys,
  'Физический Фремине: Фурина, Мика и Фишль',freminetSource,[fischlStep,['Furina','E с отменой рывком, Q'],['Mika','Q, удержание E'],freminetStep]),
 row('guide-freminet-furina-escoffier-fischl-physical','Freminet',['Furina','Escoffier','Fischl'],'fischl',oz+furi+esc+fallbackOz+frePhys,
  'Физический Фремине: Фурина, Эскофье и Фишль',freminetSource,[fischlStep,['Furina','E с отменой рывком, Q'],['Escoffier','E и Q'],freminetStep]),
 row('guide-ifa-furina-faruzan-bennett','Ifa',['Furina','Faruzan','Bennett'],'furina',ifaTeam,
  'Анемо Ифа: Фурина, Фарузан и Беннет',ifaSource,[['Furina','E с отменой рывком, Q'],['Faruzan','Q, E и прицельный выстрел после Беннета'],['Bennett','E и Q'],['Ifa','E, 13 выстрелов с удержанием, Q по готовности'],['Faruzan','E и прицельный выстрел для частиц']]),
])
