// Prydwen Mitya guide 10 Dec 2026, two Cyno Stellar-Conduct source teams.
// https://www.prydwen.gg/genshin-impact/characters/mitya
// KQM states the intended three Endseer windows and C1 attack-speed change:
// https://keqingmains.com/q/cyno-quickguide/#Combos
// The Alyosha/EQ source actually hits all 3 Endseer windows at C0; no gate.
// The QE/Qiqi source loses 2 windows at C0 in paired native tests, matches
// intended three at C1, and source explicitly uses Cyno C1.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
const link='https://www.prydwen.gg/genshin-impact/characters/mitya'
const combo=' cyno attack:4,dash,attack:4,dash,attack:2,skill,attack:4,dash,attack:4,skill,attack:4,dash,attack:4,skill;'
export const cynoMityaRows=[
 {id:'prydwen-cyno-mitya-alyosha-odette',carry:'Cyno',role:'main',members:['Cyno','Mitya','Odette','Alyosha'],active:'mitya',link,author:'Prydwen · 10.12.2026',
 title:'Сайно / Митя / Одетта / Алёша — три окна Ока',
 body:'mitya skill; odette skill:2; alyosha skill,burst; cyno skill,burst;'+combo,requiredBursts:{Cyno:1,Alyosha:1},gearCoverage:'all-drafts',distance:2.4,
 moves:[['Mitya','tE'],['Odette','EE'],['Alyosha','EQ'],['Cyno','EQ 2[N4D] N2E 2[N4D N4E]']],
 description:'Порядок из Prydwen, автор использует Сайно C1. Проверено на C0 и C1: три усиленных E в каждом круге. Созвездия и энергия реальные.'},
 {id:'prydwen-cyno-mitya-yae-qiqi',carry:'Cyno',role:'main',members:['Cyno','Mitya','YaeMiko','Qiqi'],active:'mitya',link,author:'Prydwen · 10.12.2026',
 title:'Сайно C1+ / Митя / Яэ Мико / Ци Ци',
 body:'mitya skill; yaemiko skill:3; qiqi skill,attack; cyno burst,skill;'+combo,requiredBursts:{Cyno:1},gearCoverage:'all-drafts',requiresConstellations:{Cyno:1},distance:2.4,
 moves:[['Mitya','tE'],['YaeMiko','EEE'],['Qiqi','EN1'],['Cyno','QE 2[N4D] N2E 2[N4D N4E]']],
 description:'Порядок из Prydwen; C1 Сайно нужен для трёх окон усиленного E в данном порядке. Возможный больший личный урон Яэ определяется расчётом и показывается отдельно.'}
]
export function proposeCynoMityaGear(inventory,roster,searchGear,{options={}}={}){
 const exact=cynoMityaRows.find(r=>roster?.length===4&&roster[0]==='Cyno'&&new Set(roster).size===4&&r.members.every(k=>roster.includes(k)))
 if(!exact||typeof searchGear!=='function'||(exact.requiresConstellations?.Cyno??0)>(inventory.characters.find(c=>c.key==='Cyno')?.constellation??0))return []
 const profiles={...options.profiles,Cyno:{...options.profiles?.Cyno, mainStats:{...options.profiles?.Cyno?.mainStats,sands:['atk_','eleMas','enerRech_'],goblet:['atk_','eleMas'],circlet:['critRate_','critDMG_']},
  weights:{...options.profiles?.Cyno?.weights,enerRech_:Math.max(2.5,options.profiles?.Cyno?.weights?.enerRech_??0),eleMas:.7,atk_:.9,critRate_:2,critDMG_:1},sets:['DisenchantmentInDeepShadow'],softMains:true}}
 if(roster.includes('Alyosha'))profiles.Alyosha={...profiles.Alyosha,weights:{...profiles.Alyosha?.weights,enerRech_:Math.max(2.5,profiles.Alyosha?.weights?.enerRech_??0)},softMains:true}
 const drafts=searchGear(inventory,roster,{...options,seedLayouts:false,maxBuilds:2,teamBuilds:2,beamWidth:40,profiles}).builds??[]
 const seen=new Set()
 return drafts.filter(x=>x?.assignments&&!checkAssignment(x.assignments,roster).length&&
  Object.entries(options.fixedWeapons??{}).every(([k,id])=>String(x.assignments[k]?.weaponId)===String(id))&&
  !seen.has(gearKey(x.assignments,roster))&&seen.add(gearKey(x.assignments,roster))).map(x=>({...x,gearSource:'cyno-mitya-stellar-er'}))
}
