// Current source action orders, not imported benchmark gear or damage.
// Prydwen 10 Dec 2026: https://www.prydwen.gg/genshin-impact/characters/mitya
// Mobalytics 22 Dec 2026: https://mobalytics.gg/genshin-impact/characters/mitya-build-guide
// Independent source same roster: https://www.reddit.com/r/MityaMains/comments/1xrx1zr/c0_mitya_rotation_with_c0_odette_c0_valeriy_and/
// Source CA targets vary with natural beacon generation; do not synthesize
// extra hits or promise exact 5/5/2. Native trace reports actual counts.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
export const mityaSucrosePrydwen='https://www.prydwen.gg/genshin-impact/characters/mitya'
export const mityaSucroseMobalytics='https://mobalytics.gg/genshin-impact/characters/mitya-build-guide'
const members=['Mitya','Odette','Valeriy','Sucrose']
const common={carry:'Mitya',role:'main',members,active:'odette',distance:2.4,requiredBursts:{Mitya:1,Valeriy:1},gearCoverage:'all-drafts'}
export const mityaSucroseRows=[{
 ...common,id:'prydwen-mitya-odette-valeriy-sucrose',link:mityaSucrosePrydwen,author:'Prydwen · 10.12.2026',
 title:'Митя / Одетта / Валерий / Сахароза — три заряженных',
 body:'odette skill:2; valeriy skill,burst,charge; sucrose attack,skill,dash; mitya skill[hold=1],charge,burst,charge,attack:2,charge;',
 moves:[['Odette','EE'],['Valeriy','EQC'],['Sucrose','N1 E D'],['Mitya','hE C Q C N2 C']],
 description:'Порядок из гайда Prydwen. Автор использует 19,57 с при задержке смены 0,5 с. Фактическое число маяков и длительность в симуляторе зависят от снаряжения, текущих созвездий и реакции.'
},{
 ...common,id:'mobalytics-mitya-odette-valeriy-sucrose',link:mityaSucroseMobalytics,author:'Mobalytics · 22.12.2026',
 title:'Митя / Одетта / Валерий / Сахароза — обновление баффа',
 body:'odette skill:2; valeriy skill,charge,burst; if .sucrose.skill.ready { sucrose skill; } else { if .sucrose.burst.ready { sucrose attack,burst; } else { sucrose skill; } } mitya skill[hold=1],charge,burst,charge; if .sucrose.skill.ready { sucrose skill; } else { if .sucrose.burst.ready { sucrose attack,burst; } else { sucrose skill; } } mitya charge;',
 moves:[['Odette','EE'],['Valeriy','ECQ'],['Sucrose','E или N1 Q'],['Mitya','hE C Q C'],['Sucrose','E или N1 Q'],['Mitya','C']],
 description:'Источник обновляет бафф Сахарозы посередине ротации. Если ни E, ни Q не готовы, симулятор учитывает ожидание E. Число маяков не гарантируется. Проверена на реальных текущих созвездиях, без фиктивной энергии.'
}]
export function proposeMityaSucroseGear(inventory,roster,searchGear,{options={}}={}){
 if(roster?.length!==4||roster[0]!=='Mitya'||new Set(roster).size!==4||!members.every(k=>roster.includes(k))||typeof searchGear!=='function')return []
 const profiles={...options.profiles}
 for(const k of ['Mitya','Valeriy'])profiles[k]={...profiles[k],weights:{...profiles[k]?.weights,enerRech_:Math.max(2,profiles[k]?.weights?.enerRech_??0)},softMains:true}
 const drafts=searchGear(inventory,roster,{...options,seedLayouts:false,maxBuilds:2,teamBuilds:2,beamWidth:40,profiles}).builds??[]
 const seen=new Set()
 return drafts.filter(x=>x?.assignments&&!checkAssignment(x.assignments,roster).length&&
  Object.entries(options.fixedWeapons??{}).every(([k,id])=>String(x.assignments[k]?.weaponId)===String(id))&&
  !seen.has(gearKey(x.assignments,roster))&&seen.add(gearKey(x.assignments,roster))).map(x=>({...x,gearSource:'mitya-sucrose-energy'}))
}
