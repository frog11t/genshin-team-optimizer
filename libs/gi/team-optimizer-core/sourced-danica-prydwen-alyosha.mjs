// Prydwen Danica 7.3 guide, Alyosha main-DPS rotation, checked 31.12.2026.
// C2 first-entry branch follows documented automatic Guard and charged conversion.
export const danicaPrydwenAlyoshaId='danica-prydwen-alyosha-yae-odette-73'
export const danicaPrydwenAlyoshaSource='https://www.prydwen.gg/genshin-impact/characters/danica'
export const danicaPrydwenAlyoshaRows=Object.freeze([{
 id:danicaPrydwenAlyoshaId,carry:'Danica',role:'main',members:['Danica','YaeMiko','Odette','Alyosha'],active:'yaemiko',distance:2.1,settleFrames:0,chooserSourceOnly:true,requiresConstellations:{},gearCoverage:'all-drafts',requiredBursts:{Danica:1,Alyosha:1},
 title:'Даника на поле с Яэ Мико, Одеттой и Алёшей: пять особых E',
 author:'Prydwen · 28.12.2026, версия 7.3',link:danicaPrydwenAlyoshaSource,
 body:'yaemiko skill:3; odette skill:2; alyosha skill,burst; if i==0 && .danica.cons>=2 { danica charge; } else { danica skill,attack:4,skill; } danica burst,skill,attack:2,skill,attack,skill,attack,skill;',
 moves:[['YaeMiko','Три E'],['Odette','Две E'],['Alyosha','Нажатие E, Q'],['Danica','На C0–1 E, четыре обычные → E; при первом входе C2+ удержать обычную после автоматической защиты. Затем Q, E, две обычные → E, обычная → E, обычная → E.']],
 description:'Порядок и полное окно Даники подтверждены Prydwen. В исходном расчёте Яэ C1 и Алёша C6; Алёша пригоден и до C6, поэтому жёсткого требования созвездий нет. Реальные таланты, созвездия и оружие берутся из инвентаря; смена лидера по урону учитывается обычным подбором. Кадры и частицы оценочные, DPS вычисляется симулятором, не переносится из гайда.'
}])
