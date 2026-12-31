// Prydwen 7.3 (28.12.2026) exact Stella-Conduct quartet and 16s rotation.
// KQM personal combo uses actual Bond of Life: at >=100% E E 5[N3E] N3;
// otherwise E 6[N3E]. No simulated debt or extra characters are granted.
export const clorindeStellarNicoleId='clorinde-yae-odette-nicole-prydwen-73'
export const clorindeStellarNicoleSource='https://www.prydwen.gg/genshin-impact/characters/clorinde'
const n3e='clorinde attack:3,skill; '
export const clorindeStellarNicoleBody='let cycleStart=f(); if i==0 { nicole skill; } yaemiko skill:3; odette skill:2; if i>0 { nicole skill; } clorinde skill; if .clorinde.bolratio>=1 { clorinde skill; '+n3e.repeat(5)+'clorinde attack:3; } else { '+n3e.repeat(6)+'} if i==0 || i==2 || i==4 || i==6 || i==8 || i==10 { clorinde burst; } let elapsed=f()-cycleStart; if elapsed<960 { wait(960-elapsed); }'
export const clorindeStellarNicoleRows=Object.freeze([{
 id:clorindeStellarNicoleId,carry:'Clorinde',role:'main',members:['Clorinde','YaeMiko','Odette','Nicole'],active:'nicole',distance:2.4,settleFrames:0,gearCoverage:'all-drafts',chooserSourceOnly:true,requiresConstellations:{},requiredBursts:{Clorinde:0.5},
 title:'Клоринда: Звёздная сверхпроводимость с Яэ, Одеттой и Николь',
 author:'Prydwen · 7.3, 28.12.2026 / KQM · комбо с Долгом жизни',link:clorindeStellarNicoleSource,body:clorindeStellarNicoleBody,
 moves:[['Nicole','E в начале первого круга.'],['YaeMiko','Три E.'],['Odette','Две E.'],['Nicole','Со второго круга E после Одетты.'],['Clorinde','E и шесть N3E при Долге жизни <100%; при Долге ≥100%: E → E → пять N3E → N3. Q на первом и далее через круг, минимум 16 с на круг.']],
 description:'Порядок отряда и чередование Q из Prydwen 7.3; комбо строго по фактическому Долгу жизни из KQM. Яэ и Одетта могут давать больше личного урона, чем Клоринда: распределение по вкладкам определяется результатом симуляции, не создаются фиктивные созвездия. Значения DPS расчётные, не измерение в игре.'
}])
