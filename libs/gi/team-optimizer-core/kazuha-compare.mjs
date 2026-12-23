import {gearKey,checkAssignment} from './equipped-baseline.mjs'
import {proposeKazuhaMeltEnergy} from './kazuha-gear-isolate.mjs'
export const exactSource='mav-more-07'
export const KAZUHA_SUFFIX='-guarded-citlali-'
export const kzEligible=(inv,team)=>Array.isArray(team)&&team[0]==='Mavuika'&&team.length===4&&['Bennett','Citlali','KaedeharaKazuha'].every(k=>team.includes(k))&&
  Number.isInteger(inv.characters?.find(c=>c.key==='Citlali')?.constellation)&&inv.characters.find(c=>c.key==='Citlali').constellation<6
// Bounded optional frame wait mirrors the verified Sucrose schedule, not a guaranteed Kazuha success.
export function kzOptionalComparisons({gearInventory,root,searchGear,options}){
 const {members,assignments:anchor,rotation:p}=root
 if(!kzEligible(gearInventory,members)||p.id!==exactSource||p.requiredBursts?.Citlali||checkAssignment(anchor,members).length)return []
 const gate='if .citlali.burst.ready { citlali burst; }'
 if(!p.body.includes('kazuha skill,high_plunge;')||p.body.split(gate).length!==2||!p.body.includes('citlali skill;'))return []
 const strict={...p,id:p.id+KAZUHA_SUFFIX+'eq',label:'Кадзуха: ульта Ситлали каждый круг',requiredBursts:{...p.requiredBursts,Citlali:1}}
 const c={...strict,id:p.id+KAZUHA_SUFFIX+'particle-catch',label:'Кадзуха: Ситлали ловит частицы',body:p.body.replace(gate,'if i>0 && !.citlali.burst.ready { wait(85); } if i>0 && !.citlali.burst.ready { wait(55); } '+gate),
  source:'https://keqingmains.com/q/citlali-quickguide/#Example_Teams',description:'Та же ротация. После первого круга Ситлали при необходимости ждёт частицы после Е, затем Q.'}
 const alts=proposeKazuhaMeltEnergy(gearInventory,members,searchGear,{anchor,options}),helperKeys=members.filter(k=>k!=='Citlali')
 const out=[]
 for(const [label,assignments] of [['anchor',anchor],...alts.map(v=>[v.gearSource,v.assignments])]){
  if(checkAssignment(assignments,members).length||gearKey(anchor,helperKeys)!==gearKey(assignments,helperKeys)||members.some(k=>anchor[k].weaponId!==assignments[k].weaponId))continue
  for(const rotation of [strict,c])out.push({label,root:{...root,assignments,rotation,simulation:undefined,gearSource:'kazuha-citlali-'+label}})
 }
 return out
}
