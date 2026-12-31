// Support orders are independent guides for these exact 7.3 rosters.
// The personal sequence is the longer verified flipdsm combo instead of a
// short N5/EEE sequence, which failed repeated energy/CD in the owner audit.
// https://www.reddit.com/r/TsaritsaMains/comments/1yr59uk/c2r1_366k_dps_399k_max_ana_yae_odette_alyosha/
// https://keqingmains.com/q/fischl-quickguide/ confirms alternating Oz E/Q.
export const honorFischlId='anastasya-honor-f2p-fischl-diona-7-3',honorSucroseId='anastasya-honor-f2p-sucrose-diona-7-3'
export const honorFischlSource='https://www.reddit.com/r/AnastasyaMains/comments/1yq5ya7/team_build_help_plzz/',honorSucroseSource='https://detourgaming.com/genshin-impact/builds/'
const a='Anastasya',al='Alyosha',d='Diona',base={carry:a,role:'main',active:'alyosha',distance:2.1,chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',settleFrames:0}
const combo='anastasya skill[hold=1],attack:3,burst; anastasya attack:3,dash,attack:3,dash,attack:3,skill,attack:3,skill,attack:3;'
const moves=[[al,'E → Q'],[a,'Удержать E, N3, Q. Две N3 с рывком, две N3 с особой E, затем N3.']]
const caveat='Порядок саппортов и длинная связка Царицы адаптированы из отдельных опубликованных ротаций. Четыре круга проверены на C0 Царицы и C6 саппортов; при меньших созвездиях саппортов может потребоваться больше ВЭ. В проверенном инвентаре короткая серия требовала ожидания ульт. Расчёт не копирует чужой DPS.'
export const honorF2pRows=Object.freeze([{
 ...base,id:honorFischlId,members:[a,al,'Fischl',d],author:'Long_Syrup2866 · r/AnastasyaMains; flipdsm · r/TsaritsaMains; KQM Fischl',link:honorFischlSource,
 title:'Царица: бюджетный отряд с Фишль, Алёшей и Дионой',
 body:'alyosha skill,burst; if .fischl.skill.ready { fischl skill; } else { fischl burst; } diona skill[hold=1],burst; '+combo,
 requiredBursts:{Alyosha:1,Fischl:0.5,Diona:1,Anastasya:1},moves:[moves[0],['Fischl','Поставить Оза через E, если E не готова — Q'],[d,'Удержать E, затем Q'],moves[1]],description:caveat
},{
 ...base,id:honorSucroseId,members:[a,al,d,'Sucrose'],author:'Detour Gaming · Anastasya builds; flipdsm · r/TsaritsaMains',link:honorSucroseSource,
 title:'Царица: бюджетный отряд с Сахарозой, Алёшей и Дионой',
 body:'alyosha skill,burst; diona skill[hold=1]; sucrose skill; '+combo,
 requiredBursts:{Alyosha:1,Anastasya:1},moves:[moves[0],[d,'Удержать E для щита'],['Sucrose','E перед выходом Царицы'],moves[1]],description:caveat+' В варианте с Сахарозой Диона даёт щит без обязательной Q; рассчитан только фактический бафф, а не выдуманный бонус C6.'
}])

// Fischl starts with Oz via E; her fallback Q is due after each complete pair
// of cycles. A 3-round E/Q/E run legitimately has one Q, not two. Apply only
// to this exact authored sequence, leaving generic fractional and edited
// custom cadence requirements untouched.
export function honorF2pWindowBursts(profile,rounds) {
 const original=honorF2pRows[0],id='source-'+original.id,bursts=profile?.requiredBursts
 if(Number.isInteger(rounds)&&rounds>=2&&rounds%2===1&&bursts?.Fischl===0.5&&
   [profile?.id,profile?.baseId].includes(id)&&profile.body===original.body&&
   profile.members?.length===4&&original.members.every(k=>profile.members.includes(k)))
   return {...bursts,Fischl:Math.floor(rounds/2)/rounds}
 return bursts
}
