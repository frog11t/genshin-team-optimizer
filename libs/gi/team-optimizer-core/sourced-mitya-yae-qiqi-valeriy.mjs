// Prydwen Mitya updated 28.12.2026, Premium Odette -> Qiqi Variant.
// Independent Insider Gaming Mitya guide corroborates Qiqi substitution
// and Mitya main combo. No source damage or gear template is copied.
export const mityaQiqiValeriyId='mitya-yae-qiqi-valeriy-prydwen-73'
export const mityaQiqiValeriySource='https://www.prydwen.gg/genshin-impact/characters/mitya'
export const mityaQiqiValeriyRows=Object.freeze([{
 id:mityaQiqiValeriyId,carry:'Mitya',role:'main',members:['Mitya','YaeMiko','Qiqi','Valeriy'],active:'yaemiko',distance:2.1,settleFrames:0,gearCoverage:'all-drafts',chooserSourceOnly:true,requiresConstellations:{},requiredBursts:{Mitya:1,Valeriy:1},
 title:'Митя без Одетты: Яэ Мико, Ци Ци и Валерий',
 author:'Prydwen · версия 7.3, 28.12.2026',link:mityaQiqiValeriySource,
 body:'if .mitya.cons>=6 { mitya skill[hold=1]; } yaemiko skill:3; qiqi skill,attack; valeriy skill,burst,charge; if .mitya.cons>=6 { mitya charge,burst,charge; } else { mitya skill[hold=1],charge,burst,charge,attack:2,charge; }',
 moves:[['Mitya','Только C6: удержать E до действий саппортов.'],['YaeMiko','Три E'],['Qiqi','E, одна обычная атака'],['Valeriy','E → Q → заряженная атака'],['Mitya','До C6: удержать E → C → Q → C → N2 → C; на C6: C → Q → C.']],
 description:'Точная последовательность альтернативы без Одетты из Prydwen; отдельная последовательность C6 Мити из того же гайда. Ци Ци обеспечивает Крио, Яэ и Валерий — Электро и усиления. В источнике Яэ C1, Ци Ци C2 и Валерий C6, но последовательность проверена также при всех C0; не требуется искусственно повышать созвездия. Урон ниже вариантов с Одеттой и зависит от фактической экипировки. Кадры, частицы и часть множителей оценочные, DPS вычисляет симулятор.'
}])
