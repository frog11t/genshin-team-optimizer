// Prydwen 10 Dec 2026, Mitya guide's three Wriothesley C1 source teams.
// https://www.prydwen.gg/genshin-impact/characters/mitya
// KQM confirms the extended 4[N5CD] sequence uses C1+ additional field time:
// https://keqingmains.com/q/wriothesley-quickguide/#Combos
// C0 uses a different 3-chain pattern. Do not silently use the extension as
// a valid intended source when the selected Wriothesley lacks C1.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
export const wrioMityaSource='https://www.prydwen.gg/genshin-impact/characters/mitya'
const combo=' if i==0 { wriothesley skill,attack:5,dash,attack:5,charge,dash,attack:5,charge,dash,attack:5,charge,dash,attack; } else { wriothesley skill,attack:5,charge,dash,attack:5,charge,dash,attack:5,charge,dash,attack:5,charge,dash; if i==3 { wriothesley attack:2; } else { wriothesley attack:3; } }'
const data=[
 ['yae-odette',['Wriothesley','YaeMiko','Odette','Mitya'],'yaemiko','yaemiko skill:3; odette skill:2; mitya skill;',[['YaeMiko','EEE'],['Odette','EE'],['Mitya','tE']]],
 ['yae-esco',['Wriothesley','YaeMiko','Escoffier','Mitya'],'yaemiko','yaemiko skill:3; escoffier skill; mitya skill;',[['YaeMiko','EEE'],['Escoffier','E'],['Mitya','tE']]],
 ['nicole-odette',['Wriothesley','Mitya','Odette','Nicole'],'mitya','mitya skill; odette skill:2; nicole skill;',[['Mitya','tE'],['Odette','EE'],['Nicole','E']]],
]
export const wrioMityaRows=data.map(([name,members,active,prefix,moves])=>({
 id:'prydwen-wrio-mitya-'+name,carry:'Wriothesley',role:'main',members,active,body:prefix+combo,link:wrioMityaSource,
 author:'Prydwen · 10.12.2026',title:'Ризли C1+ / Митя — удлинённая звёздная ротация',requiresConstellations:{Wriothesley:1},distance:2.4,
 moves:[...moves,['Wriothesley','Первый круг E N5D 3[N5CD] N1, далее E 4[N5CD] N3/N2']],
 description:'Источник использует Ризли C1 и Яэ C1 там, где она есть; только C1 Ризли требуется для удлинённого окна E. Действия поддержки и созвездия берутся из текущего инвентаря. Q Ризли не используется.'
}))
// Mitya also enables the reaction without Odette. Reserve one source-specific
// SSC artifact candidate for the exact Escoffier roster, keeping ordinary gear.
export function proposeWrioMityaGear(inventory,roster,searchGear,{options={}}={}){
 const exact=wrioMityaRows[1].members
 if(roster?.length!==4||roster[0]!=='Wriothesley'||new Set(roster).size!==4||!exact.every(k=>roster.includes(k))||
  !inventory.characters.some(c=>c.key==='Wriothesley'&&c.constellation>=1)||typeof searchGear!=='function')return []
 const profiles={...options.profiles,Wriothesley:{...options.profiles?.Wriothesley,
  mainStats:{...options.profiles?.Wriothesley?.mainStats,sands:['atk_','eleMas'],goblet:['atk_','eleMas'],circlet:['critRate_','critDMG_']},
  weights:{...options.profiles?.Wriothesley?.weights,enerRech_:0,eleMas:.4,atk_:.9,critRate_:2,critDMG_:1},
  sets:['DisenchantmentInDeepShadow','MarechausseeHunter'],softMains:true}}
 const drafts=searchGear(inventory,roster,{...options,seedLayouts:false,maxBuilds:2,teamBuilds:2,beamWidth:40,profiles}).builds??[]
 const seen=new Set()
 return drafts.filter(x=>x?.assignments&&!checkAssignment(x.assignments,roster).length&&
  Object.entries(options.fixedWeapons??{}).every(([k,id])=>String(x.assignments[k]?.weaponId)===String(id))&&
  !seen.has(gearKey(x.assignments,roster))&&seen.add(gearKey(x.assignments,roster))).map(x=>({...x,gearSource:'wrio-mitya-stellar'}))
}
