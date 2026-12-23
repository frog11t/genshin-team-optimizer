// KQM Tartaglia Quick Guide, Albedo reverse Vaporize, single-target demonstration
// by MCT (sjojoHCaLcM). KQM Albedo Guide #Flex links the identical demonstration.
// The author's six N2Cs name jump cancellation without hardcoding a split.
// Use KQM's published N2C jump cancel throughout; don't invent an exact dash count.
const optAlbedoQ='if .albedo.burst.ready { albedo burst; } '
const opener='if i==0 { albedo skill,attack; '+optAlbedoQ+'} '
const vape='bennett burst,skill; xiangling burst,skill; tartaglia burst,skill; '
const melee='tartaglia '+Array(6).fill('attack:2,charge,jump').join(',')+'; '
const funnel='bennett skill; xiangling attack,skill; tartaglia aim; bennett skill; xiangling attack; '
const refresh='albedo attack,skill,attack; '+optAlbedoQ+'bennett skill; xiangling attack; tartaglia aim; '
export const tartagliaAlbedoRows=Object.freeze([{
 id:'guide-tartaglia-albedo-xl-single-target',carry:'Tartaglia',role:'main',members:['Tartaglia','Albedo','Bennett','Xiangling'],
 active:'albedo',body:opener+vape+melee+funnel+refresh+'wait(12); ',requiredBursts:{Bennett:1,Xiangling:1,Tartaglia:1},
 link:'https://keqingmains.com/q/tartaglia-quickguide/#Reverse_Vaporize',author:'MCT · KQM / Childe Mains',
 title:'Тарталья: Пар с Альбедо, одна цель',distance:2.4,
 description:'Одна цель. Тарталья использует дальнюю Q перед стойкой. Шесть N2C с отменой прыжком; Беннет собирает энергию для Сян Лин. Альбедо использует Q при готовности.',
 moves:[['Albedo','Первый круг: E → N1 → Q при готовности'],['Bennett','Q → E'],['Xiangling','Q → E'],['Tartaglia','Дальняя Q → E → 6×N2C с прыжком'],
 ['Bennett','E'],['Xiangling','N1 → E'],['Tartaglia','Заряженный выстрел'],['Bennett','E'],['Xiangling','N1'],['Albedo','N1 → E → N1 → Q при готовности'],
 ['Bennett','E'],['Xiangling','N1'],['Tartaglia','Заряженный выстрел']],
}])
