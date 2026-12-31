// Last edited rotation in each author's post; new 7.3 team, not benchmark stats.
// Independent role/ER check: https://mobalytics.gg/genshin-impact/teams/mitya-sc
export const mityaLoveVal='mitya-love-odette-valeriy-7-3',mityaLoveDan='mitya-love-odette-danica-7-3'
export const mityaValProof='https://www.reddit.com/r/MityaMains/comments/1ym194t/380k_dps_mitya_c2r0_anastasya_c0r0_odette_c0r0/'
export const mityaDanProof='https://www.reddit.com/r/MityaMains/comments/1yu20wh/godtya_did_it_again_718k_dps/'
const m='Mitya',o='Odette',a='Anastasya'
const base={carry:m,role:'main',active:'mitya',distance:2.1,gearCoverage:'all-drafts'}
const commonMoves=[[a,'Короткая E → Q, Царица уходит в печать'],[o,'E → усиленная E']]
export const mityaLoveRows=Object.freeze([{
 ...base,id:mityaLoveVal,members:[m,o,a,'Valeriy'],link:mityaValProof,author:'r/MityaMains · авторский обновлённый порядок; Mobalytics',title:'Митя с Царицей, Одеттой и Валерием: два окна и обновление баффа',
 body:'if i==0 { mitya skill[hold=1]; } anastasya skill,burst; odette skill:2; valeriy skill,charge; mitya charge,burst,charge,dash; valeriy burst; mitya skill[hold=1],charge;',
 requiredBursts:{Mitya:1,Valeriy:1,Anastasya:1},settleFrames:0,
 moves:[[m,'В начале боя удержать E. Дальше ядро уже поставлено в конце предыдущего круга.'],...commonMoves,['Valeriy','E, усиленная заряженная'],[m,'Держать заряженную, Q, снова держать заряженную и рывок к цели'],['Valeriy','Q до нового ядра Мити'],[m,'Удержать E и заряженную']],
 description:'Версия автора после правки: Q Валерия до нового E Мити. Бафф Инструктора действует только если комплект действительно надет и сработал. В показе у Валерия C6 и искусственные 100% крит. шанса. Оптимизатор не добавляет ни созвездия, ни этот бонус: маяки и криты зависят от текущего снаряжения и созвездий.'
},{
 ...base,id:mityaLoveDan,members:[m,o,a,'Danica'],link:mityaDanProof,author:'noxrh4 · r/MityaMains; Mobalytics',title:'Митя с Царицей, Одеттой и Даникой: якорь и возврат в защиту',
 body:'if i==0 { mitya skill[hold=1]; } danica skill; anastasya skill,burst; odette skill:2; if .mitya.cons<6 { mitya charge; } danica burst; mitya charge,burst,charge,skill[hold=1];',
 requiredBursts:{Mitya:1,Danica:1,Anastasya:1},settleFrames:9,
 moves:[[m,'Открыть бой удержанием E; дальше ядро ставится на выходе'],['Danica','E для якоря'],...commonMoves,[m,'На C0–5 дополнительная заряженная перед возвратом Даники'],['Danica','Войти при полной воле: защита автоматически, затем Q'],[m,'Заряженная → Q → заряженная → удержание E']],
 description:'У автора есть основной и более длинный варианты. На C6 Мити используется основной с двумя удержаниями: бонусные маяки удлиняют анимации, из-за чего в длинном варианте может истечь якорь. Автор отдельно сравнивал результат с постоянной Крио-аурой. Оптимизатор её не подставляет: резонанс, баффы и количество маяков зависят от симуляции, чужое значение DPS не переносится.'
}])

export function needsMityaFieldEngine(profile) {
 const stems=[mityaLoveVal,mityaLoveDan].map(s=>'source-'+s)
 return [profile?.id,profile?.baseId].some(key=>stems.some(id=>key===id||key===id+'-support-q-ready'||key===id+'-oz-q-ready'))
}
export function supportsMityaFieldEngine(revision,base) {
 return ['buffaudit10','buffaudit11','buffaudit12','buffaudit13','buffaudit14','buffaudit15','buffaudit16','buffaudit17'].some(tag=>revision===base+'-paired-seed1-roundproof1-'+tag+'-qa20261228')||revision===base+'-paired-seed1-roundproof1-buffaudit18-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit19-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit20-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit21-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit22-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit23-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit24-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit25-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit26-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit27-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit28-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit29-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit30-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit31-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit32-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit33-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit34-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit35-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit36-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit37-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit38-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit39-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit40-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit41-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit42-qa20261229'||revision===base+'-paired-seed1-roundproof1-buffaudit43-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit44-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit45-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit46-qa20261231'||revision===base+'-paired-seed1-roundproof1-buffaudit49-qa20261231'
}
