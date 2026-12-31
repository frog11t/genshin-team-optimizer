import {checkAssignment,gearKey} from './equipped-baseline.mjs'
// Actual 7.3 C2R1 showcase by flipdsm: exact no-Danica order. C0 and C0 support
// were independently tested with real owned gear, not the poster's build.
// Party corroborated by Mobalytics, Dec 22, under "Anastasya Variations".
// https://mobalytics.gg/genshin-impact/teams/anastasya-stellar-conduct-dps
export const honorNoDanicaId='anastasya-honor-yae-odette-alyosha-7-3'
export const honorNoDanicaSource='https://www.reddit.com/r/TsaritsaMains/comments/1yr59uk/c2r1_366k_dps_399k_max_ana_yae_odette_alyosha/'
export const honorNoDanicaRow=Object.freeze({
 id:honorNoDanicaId,carry:'Anastasya',members:['Anastasya','YaeMiko','Odette','Alyosha'],role:'main',active:'yaemiko',distance:2.1,
 chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',requiredBursts:{Alyosha:1,Anastasya:1},settleFrames:0,
 author:'flipdsm · r/TsaritsaMains; Mobalytics',link:honorNoDanicaSource,
 title:'Царица без Даники: Яэ, Одетта и Алёша',
 body:'yaemiko skill:3; odette skill:2; alyosha burst,skill; anastasya skill[hold=1],attack:3,burst; anastasya attack:3,dash,attack:3,dash,attack:3,skill,attack:3,skill,attack:3;',
 moves:[['YaeMiko','Три E'],['Odette','Два E'],['Alyosha','Q → E'],['Anastasya','Удержать E, N3, Q. Две N3 с рывком, две N3 с особой E, затем N3.']],
 description:'Ротация из показа с Царицей C2R1 и Алёшей C6; на C0 Царицы и C0 Алёши последовательность также проходит четыре круга без пропуска обязательных Q. Последняя третья особая E намеренно не используется. Собственные созвездия и вещи учитываются напрямую; цифры автора не перенесены.'
})
const roster=honorNoDanicaRow.members
export const honorNoDanicaRoster=members=>Array.isArray(members)&&members.length===4&&new Set(members).size===4&&roster.every(k=>members.includes(k))
// Confirmed no-Danica variant needs more Alyosha ER than a generic support draft.
// Add up to four exact, independently screened owned candidates; do not evict
// ordinary build candidates or require the showcase's signature/constellation.
export function proposeHonorNoDanicaEnergy(inventory,members,searchGear,{options={}}={}){
 if(!honorNoDanicaRoster(members)||typeof searchGear!=='function')return []
 const profiles={...options.profiles,Alyosha:{...options.profiles?.Alyosha,weights:{...options.profiles?.Alyosha?.weights,enerRech_:5},softMains:true}}
 const drafts=searchGear(inventory,roster,{...options,profiles,seedLayouts:false,limit:4,maxBuilds:4,teamBuilds:4})?.builds??[]
 const seen=new Set(),out=[]
 for(const d of drafts){if(!d?.assignments||checkAssignment(d.assignments,members).length)continue
  const k=gearKey(d.assignments,members);if(seen.has(k))continue
  seen.add(k);out.push({...d,gearSource:'anastasya-no-danica-alyosha-er'});if(out.length===4)break
 }
 return out
}
