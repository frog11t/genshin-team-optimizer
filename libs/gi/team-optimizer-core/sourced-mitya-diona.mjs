// Mobalytics 7.3, "Additional Beacon CAs", Diona variant, accessed Dec 28 2026.
// https://gamewith.net/genshin-impact/article/show/78076 independently covers the roster;
// https://keqingmains.com/sucrose/ confirms the second skill charge at C1.
// C1 is our tested admission floor for this exact two-Sucrose-E cadence, not an
// asserted universal requirement for every possible Mitya + Diona team.
export const advancedMityaId='mitya-advanced-diona-valeriy-sucrose-7-3'
const optional='sucrose skill; if .sucrose.burst.ready { sucrose burst; } '
export const advancedMityaBody='mitya skill[hold=1]; diona skill[hold=1]; valeriy burst,skill,charge; '+optional+'diona burst; mitya charge,burst,charge,attack; valeriy skill; '+optional+'diona skill; mitya charge;'
export const advancedMityaRow=Object.freeze({
 id:advancedMityaId,members:['Mitya','Diona','Valeriy','Sucrose'],carry:'Mitya',role:'main',active:'mitya',distance:2.4,gearCoverage:'all-drafts',chooserSourceOnly:true,
 link:'https://mobalytics.gg/genshin-impact/characters/mitya-build-guide',author:'Mobalytics · Additional Beacon CAs (Диона), 7.3',
 title:'Митя с Дионой: три удержания заряженной за круг',requiredBursts:{Mitya:1,Diona:1,Valeriy:1},requiresConstellations:{Sucrose:1},body:advancedMityaBody,
 moves:[['Mitya','Начать с долгой E'],['Diona','Долгая E'],['Valeriy','Q, E, усиленная заряженная'],['Sucrose','E; Q, если готова'],['Diona','Q'],['Mitya','Две удерживаемые заряженные с Q между ними, затем обычная атака'],['Valeriy','E'],['Sucrose','Снова E; Q, если готова'],['Diona','Короткая E'],['Mitya','Третья удерживаемая заряженная']],
 description:'Проверенная версия с C1 Сахарозы: второй заряд E помогает успеть к последней заряженной Мити. На C0 саппорта доступна отдельная оценка, не подтверждение исходной последовательности. Реальные переключения чувствительны к пингу. Каждый числовой результат исходной ротации требует три усиленные удерживаемые заряженные за круг во всех прогонах.'
})
const source='source-'+advancedMityaId
export const isAdvancedMityaSource=p=>[p?.id,p?.baseId].some(id=>id===source||id===source+'-support-q-ready')
// Edits keep the required engine. A genuinely different action list must not be
// held to this source's 3x count, and missing-constellation diagnostic is not a ranked result.
export const expectedAdvancedMitya=(origin,body,rounds,conditional)=>isAdvancedMityaSource(origin)&&body===advancedMityaBody&&conditional!==true?rounds*3:undefined
// Use the per-trial extrema, not one sample, a mean rounded to 3, or the round markers.
// Only real damage instances count; any ordinary charged attack means a beacon window expired.
export function allAdvancedChargesEnhanced(statistics,members,required){
 if(!Number.isSafeInteger(required)||required<=0||!Array.isArray(members))return false
 const sources=statistics?.source_damage_instances?.[members.indexOf('Mitya')]?.sources
 if(!sources||sources['Gradient Detonation']?.min!==required||sources['Gradient Detonation']?.max!==required)return false
 return !Object.hasOwn(sources,'Charge Attack')||sources['Charge Attack']?.max===0
}

export const supportsAdvancedMitya=(revision,base)=>['buffaudit11','buffaudit12','buffaudit13','buffaudit14','buffaudit15','buffaudit16','buffaudit17'].some(tag=>revision===base+'-paired-seed1-roundproof1-'+tag+'-qa20261228')||revision===base+'-paired-seed1-roundproof1-buffaudit18-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit19-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit20-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit21-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit22-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit23-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit24-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit25-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit26-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit27-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit28-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit29-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit30-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit31-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit32-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit33-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit34-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit35-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit36-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit37-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit38-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit39-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit40-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit41-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit42-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit43-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit44-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit45-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit46-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit49-qa20261231'
