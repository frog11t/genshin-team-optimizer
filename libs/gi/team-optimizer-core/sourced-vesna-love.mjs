// Release 7.3; original condensation, not a copied rotation config or an image.
// Full party/entry order: https://gamewith.net/genshin-impact/article/show/78430
// Personal on-field series: https://www.icy-veins.com/genshin-impact/vesna-guide-best-builds
// Cross-check team, alternate-Q cadence: https://mobalytics.gg/genshin-impact/teams/vesna-ssw
export const vesnaLoveId='vesna-anastasya-odette-vodyanitsa-love-7-3'
const pair='vesna attack,charge,attack,charge; '
export const vesnaLoveRow=Object.freeze({
 id:vesnaLoveId,carry:'Vesna',members:['Vesna','Anastasya','Odette','Vodyanitsa'],role:'main',active:'vodyanitsa',distance:2.1,
 author:'GameWith · Anastasya Teams; Icy Veins · Vesna; Mobalytics · Stellar Swirl',link:'https://gamewith.net/genshin-impact/article/show/78430',
 title:'Весна с Царицей вне поля: Одетта и Водяница',
 body:'vodyanitsa skill,burst; anastasya skill,burst; odette skill:2; vesna skill:3; if .vesna.burst.ready { vesna burst,skill; } else { '+pair+'vesna skill; } '+pair+'vesna skill; '+pair+'vesna skill; anastasya swap;',
 requiredBursts:{Vodyanitsa:1,Anastasya:1},gearCoverage:'all-drafts',settleFrames:32,
 moves:[['Vodyanitsa','E и Q'],['Anastasya','Короткая E и Q: Любовь вне поля'],['Odette','Обычная E и усиленная E'],['Vesna','E и два взмаха E. Если Q готова, Q → E; иначе две N1C → E. Затем ещё два раза по две N1C → E.'],['Anastasya','Вернуться после снятия печати: Триумф срабатывает сам.']],
 description:'Порядок команды и возврат Царицы взяты из GameWith, действия Весны в её окне из Icy Veins. Обязательные ульты Водяницы и Царицы оплачиваются каждый круг; у Весны Q только по готовности. Последний удар Триумфа и его время включены. Оценочные кадры модели, не замер в игре.'
})

export function needsVesnaModesEngine(profile) {
 const id='source-'+vesnaLoveId
 return [profile?.id,profile?.baseId].some(key=>key===id||key===id+'-support-q-ready'||key===id+'-oz-q-ready')
}
// Two v9 binaries share a version string but differ in Vesna's mechanics.
// New sourced Love rotations need a version known to include those corrections.
export function supportsVesnaModesEngine(revision,base) {
 return ['buffaudit10','buffaudit11','buffaudit12','buffaudit13','buffaudit14','buffaudit15','buffaudit16','buffaudit17'].some(tag=>revision===base+'-paired-seed1-roundproof1-'+tag+'-qa20261228')||revision===base+'-paired-seed1-roundproof1-buffaudit18-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit19-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit20-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit21-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit22-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit23-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit24-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit25-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit26-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit27-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit28-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit29-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit30-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit31-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit32-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit33-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit34-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit35-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit36-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit37-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit38-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit39-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit40-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit41-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit42-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit43-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit44-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit45-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit46-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit49-qa20261231'
}
