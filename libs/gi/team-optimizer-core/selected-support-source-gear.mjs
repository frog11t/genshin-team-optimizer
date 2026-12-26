// These four re-exposed sources have a selected support, not the original
// damage leader. Reuse their original roster order for bounded owned gear
// proposals so the existing original-carry and energy priors apply.
// The selected roster and simulation body are never reordered or rewritten.
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
const rows=[
 {selected:'Nicole',id:'source-nicole-selected-guide-varka-venti-nicole-bennett',order:['Varka','Venti','Nicole','Bennett']},
 {selected:'Nicole',id:'source-nicole-selected-guide-varka-prune-nicole-bennett',order:['Varka','Prune','Nicole','Bennett']},
 {selected:'Xilonen',id:'source-xilonen-selected-69MChrBgdDz8',order:['Navia','Furina','Yelan','Xilonen']},
 {selected:'Xilonen',id:'source-xilonen-selected-KLFtfPP6WLWB',order:['Navia','Furina','Xilonen','Bennett']}
]
export function proposeSelectedSupportSourceGear(inventory,members,searchGear,{options={}}={}){
 if(!['Nicole','Xilonen'].includes(members?.[0])||members.length!==4||new Set(members).size!==4||typeof searchGear!=='function')return []
 const row=rows.find(r=>r.selected===members[0]&&r.order.every(k=>members.includes(k)))
 if(!row)return []
 const drafts=searchGear(inventory,row.order,{...options,limit:4,maxBuilds:4,teamBuilds:4})?.builds??[]
 const seen=new Set(),out=[]
 for(const draft of drafts){
  if(!draft.assignments||checkAssignment(draft.assignments,members,{allowPartial:true}).length)continue
  const key=gearKey(draft.assignments,members)
  if(seen.has(key))continue
  seen.add(key);out.push({...draft,sourceId:row.id,gearSource:members[0].toLowerCase()+'-source-original-carry'})
  if(out.length===4)break
 }
 return out
}
