import {EQUIPPED_SLOTS,checkAssignment} from './equipped-baseline.mjs'
const carry='KamisatoAyaka',pid='source-ayaka-guide-diona-mona-kazuha',team=[carry,'Diona','Mona','KaedeharaKazuha']
const end='mona attack:3; delay(26);',tail='if i==0 && .mona.energy<.mona.energymax && .mona.skill.ready { mona skill; mona attack:3; if .mona.energy<.mona.energymax { wait(340); } } else { mona attack:3; } delay(26);'
const matches=r=>r?.members?.length===4&&r.members[0]===carry&&new Set(r.members).size===4&&team.every(k=>r.members.includes(k))
// Append a single strict fallback only if original confirmations have no genuinely rankable result.
// Reuse one different already-nominated OWNED Ayaka sands, do not move any support piece.
export function ayakaMonaTailRescue(b,prelim,confirmed,score){
 if(b.carry!==carry||b.mode!=='gear'||b.rounds!==2||!b.freezable||b.customRotation||
    b.inventory.characters.find(x=>x.key===carry)?.constellation!==6||confirmed.some(r=>matches(r)&&score(r)>=0))return null
 const candidates=prelim.filter(r=>matches(r)&&r.rotation?.id===pid&&r.rotation.requiredBursts?.Mona===1&&r.rotation.requiredBursts?.[carry]===1)
 const root=candidates[0],p=root?.rotation,old=root?.assignments?.[carry];if(!p||!p.body.endsWith(end)||p.body.split(end).length!==2||old?.artifacts?.sands?.mainStatKey!=='atk_'||checkAssignment(root.assignments,root.members).length)return null
 const i=EQUIPPED_SLOTS.indexOf('sands')
 for(const y of candidates.slice(1)){
  const alt=y.assignments?.[carry]
  if(p.body!==y.rotation.body||!alt||alt.weaponId!==old.weaponId||alt.artifactIds[i]===old.artifactIds[i]||
     alt.artifactIds.some((id,j)=>i!==j&&id!==old.artifactIds[j])||alt.artifacts?.sands?.mainStatKey!=='enerRech_'||
     alt.artifacts.sands.setKey!==old.artifacts.sands.setKey||!(alt.stats?.enerRech_>old.stats?.enerRech_))continue
  const assignments={...root.assignments,[carry]:alt};if(checkAssignment(assignments,root.members).length)continue
  const rotation={...p,id:pid+'-mona-tail-hydro',label:'Аяка: Мона собирает частицы в конце круга',sourceAuthor:'Адаптация ротации KQM',
    body:p.body.slice(0,-end.length)+tail,steps:[...p.steps,{character:'Mona',actions:'В конце первого круга, если не хватает энергии и E готова: E, три обычных атаки; при необходимости остаться и поймать частицы.'}],
    instructions:'Основной порядок Мона Q → E → Аяка сохраняется. Дополнительный навык и время на сбор частиц учтены в обоих показателях DPS.'}
  return {...root,rotation,assignments,simulation:undefined,gearSource:'ayaka-mona-energy-catch'}
 }
 return null
}
