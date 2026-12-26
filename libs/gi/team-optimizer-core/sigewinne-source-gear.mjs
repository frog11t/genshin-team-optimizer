// These exact KQM source rotations place Yelan or Xiangling in the damage
// role, not Sigewinne. Try two bounded additive drafts ordered for that role,
// without weakening mandatory Q or changing the final roster or actions.
const sourceOrders=Object.freeze([
 ['Yelan','Sigewinne','Furina','Xingqiu'],
 ['Xiangling','Sigewinne','Furina','Bennett'],
])
export function proposeSigewinneSourceGear(inventory,members,searchGear,{options={}}={}){
 if(members?.[0]!=='Sigewinne'||members.length!==4||new Set(members).size!==4||typeof searchGear!=='function')return []
 const order=sourceOrders.find(row=>row.every(k=>members.includes(k)))
 if(!order)return []
 const energy=order[0]==='Xiangling'
 const profiles=energy?Object.fromEntries(order.map(k=>[k,{...options.profiles?.[k],
   weights:{...options.profiles?.[k]?.weights,enerRech_:Math.max(7,options.profiles?.[k]?.weights?.enerRech_??0)},
   mainStats:{...options.profiles?.[k]?.mainStats,sands:['enerRech_','atk_','hp_','def_','eleMas']},
   softMains:true}])):options.profiles
 return (searchGear(inventory,order,{...options,seedLayouts:false,maxBuilds:2,teamBuilds:2,limit:2,profiles})?.builds??[])
   .slice(0,2).map(x=>({...x,gearSource:'sigewinne-source-oriented'}))
}
