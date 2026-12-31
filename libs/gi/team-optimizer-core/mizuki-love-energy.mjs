import {sandEscoNicoleIds,sandEscoNicoleRows} from './sourced-sandrone-esco-nicole.mjs'
import {sandQiqiSwirlIds,sandQiqiSwirlRows} from './sourced-sandrone-qiqi-swirl.mjs'
import {sandF2pRow} from './sourced-sandrone-f2p.mjs'
import {honorSwirlRow} from './sourced-honor-swirl.mjs'
import {sandQueenId,sandQueenRow} from './sourced-sandrone-queen-swirl.mjs'
import {sandVodyId,sandVodyRow} from './sourced-sandrone-vodyanitsa.mjs'
import {honorF2pRows} from './sourced-anastasya-f2p.mjs'
import {mizukiPremiumId,mizukiPremiumRow} from './sourced-mizuki-premium.mjs'
import {sandLoveId,sandLoveRow} from './sourced-sandrone-love.mjs'
import {mizukiLoveId,mizukiLoveRow} from './sourced-mizuki-love.mjs'
import {mayAssignPhysicalItem,samePhysicalOwner} from './physical-item-owner.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {weaponDataIssue} from './gear-inventory-validation.mjs'
import {checkAssignment,gearKey} from './equipped-baseline.mjs'
const targetTypes={YumemizukiMizuki:'FavoniusCodex',Anastasya:'FavoniusWarbow',TravelerCryo:'FavoniusSword',Diona:'FavoniusWarbow'}
export const vesnaFaruzanId='source-guide-low-vesna-odette-diona-faruzan'
const love={id:'source-'+mizukiLoveId,roster:mizukiLoveRow.members,types:targetTypes,source:'mizuki-love-owned-fav-er'}
const wind={id:vesnaFaruzanId,roster:['Vesna','Odette','Diona','Faruzan'],types:{Faruzan:'FavoniusWarbow',Diona:'FavoniusWarbow'},source:'vesna-two-supports-owned-fav-er'}
const sand={id:'source-'+sandLoveId,roster:sandLoveRow.members,types:{Danica:'FavoniusGreatsword',Anastasya:'FavoniusWarbow',Odette:'FavoniusSword'},source:'sandrone-love-three-owned-fav',all:true}
const premium={id:'source-'+mizukiPremiumId,roster:mizukiPremiumRow.members,types:{Anastasya:'FavoniusWarbow',Vodyanitsa:'FavoniusCodex',Odette:'FavoniusSword'},source:'mizuki-premium-owned-support-fav'}
const f2p=honorF2pRows.map(row=>({id:'source-'+row.id,roster:row.members,types:{Anastasya:'FavoniusWarbow',Alyosha:'FavoniusLance',Diona:'FavoniusWarbow',...(row.members.includes('Sucrose')?{Sucrose:'FavoniusCodex'}:{})},source:'anastasya-f2p-owned-fav-er',looseMains:true}))
const sandSwirl={id:'source-'+sandVodyId,roster:sandVodyRow.members,types:{},source:'sandrone-swirl-owned-er',all:true}
const sandEscoNicole={id:'source-'+sandEscoNicoleIds[0],roster:sandEscoNicoleRows[0].members,types:{Escoffier:'FavoniusLance'},source:'sandrone-esco-nicole-owned-er'}
const sandQiqi={id:'source-'+sandQiqiSwirlIds[1],roster:sandQiqiSwirlRows[0].members,types:{Qiqi:'FavoniusSword'},source:'sandrone-qiqi-swirl-owned-er',all:true}
const sandQueen={id:'source-'+sandQueenId,roster:sandQueenRow.members,types:{Anastasya:'FavoniusWarbow'},source:'sandrone-queen-owned-er',all:true}
const honorSwirl={id:'source-'+honorSwirlRow.id,roster:honorSwirlRow.members,types:{Anastasya:'FavoniusWarbow',Faruzan:'FavoniusWarbow',Sucrose:'FavoniusCodex',Vodyanitsa:'PrototypeAmber'},source:'anastasya-honor-swirl-owned-energy',all:true}
const sandF2p={id:'source-'+sandF2pRow.id,roster:sandF2pRow.members,types:{Diona:'FavoniusWarbow',Alyosha:'FavoniusLance',Beidou:'FavoniusGreatsword'},source:'sandrone-f2p-owned-energy',all:true}
const specs=[sandF2p,honorSwirl,love,wind,sand,premium,sandSwirl,sandQueen,sandQiqi,sandEscoNicole,...f2p]
const matches=(roster,spec)=>roster?.length===4&&roster[0]===spec.roster[0]&&spec.roster.every(k=>roster.includes(k))
export const energyDraftSource=(roster)=>specs.find(s=>matches(roster,s))?.id
export const mizukiLoveFavWeapons=(inventory,roster,options={})=>matchWeapons(inventory,roster,love,options)
export const vesnaFaruzanFavWeapons=(inventory,roster,options={})=>matchWeapons(inventory,roster,wind,options)
function matchWeapons(inventory,roster,spec,options={}) {
 if(!matches(roster,spec))return null
 const owned=indexOwnedPhysicalItems(inventory.weapons,'weapon'),fixed={...options.fixedWeapons},choices=[]
 for(const k of Object.keys(spec.types)){
  const candidates=[...owned].filter(([id,w])=>w.key===spec.types[k]&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,k,options)&&
       (fixed[k]==null||String(fixed[k])===id))
   .sort(([ia,a],[ib,b])=>Number(samePhysicalOwner(b.location,k))-Number(samePhysicalOwner(a.location,k))||b.level-a.level||b.refinement-a.refinement||ia.localeCompare(ib))
  if(!candidates.length)return null
  choices.push([k,candidates])
 }
 choices.sort((a,b)=>a[1].length-b[1].length)
 const used=new Set(Object.entries(fixed).filter(([k,id])=>!spec.types[k]&&id!=null).map(([,id])=>String(id))),selected={...fixed}
 function match(i){
  if(i===choices.length)return true
  const [k,items]=choices[i]
  for(const [id] of items){if(used.has(id))continue;used.add(id);selected[k]=id;if(match(i+1))return true;used.delete(id)}
  return false
 }
 return match(0)?selected:null
}
export const proposeMizukiLoveEnergy=(i,r,p,g,o)=>p?.id===love.id?proposeExactOwnedEnergy(i,r,p,g,o):[]
export function proposeExactOwnedEnergy(inventory,roster,profile,searchGear,{options={}}={}) {
 let spec=specs.find(s=>s.id===profile?.id&&matches(roster,s))
 const qiqiSwirl=spec===sandQiqi
 const sucroseC0=(inventory?.characters?.find(c=>c.key==='Sucrose')?.constellation??0)===0
 if(qiqiSwirl&&sucroseC0)spec={...spec,types:{...spec.types,Sucrose:'FavoniusCodex'},source:'sandrone-qiqi-swirl-owned-dual-q'}
 if((spec===sandSwirl||spec===sandQueen) && !inventory?.characters?.find(c=>c.key==='Sucrose')?.constellation)
  spec={...spec,types:{...spec.types,Sandrone:'FavoniusGreatsword',Sucrose:'FavoniusCodex',Odette:'FavoniusSword'},source:spec===sandQueen?'sandrone-queen-owned-three-q':'sandrone-swirl-owned-dual-q'}
 if(!spec||typeof searchGear!=='function')return []
 // Danica's C1 refunds energy; reserve this targeted shortlist only for the
 // verified C0 failure, so it cannot displace a strong already-working C1+ draft.
 if(spec===sand&&inventory?.characters?.find(c=>c.key==='Danica')?.constellation!==0)return []
 const fixedWeapons=matchWeapons(inventory,roster,spec,options);if(!fixedWeapons)return []
 const actors=spec.all?spec.roster:Object.keys(spec.types)
 const profiles={...options.profiles,...Object.fromEntries(actors.map(k=>[k,spec.looseMains?{...options.profiles?.[k],weights:{...options.profiles?.[k]?.weights,enerRech_:6,critRate_:4},softMains:true}:{...options.profiles?.[k],sets:options.profiles?.[k]?.sets??[],
  ...(spec.all?{softMains:true}:{}),weights:{...options.profiles?.[k]?.weights,enerRech_:spec.all?5:6,critRate_:spec.all?4:5},
  mainStats:{...options.profiles?.[k]?.mainStats,sands:['enerRech_'],circlet:['critRate_']}}]))}
 // Specific challenger: prioritise recharge instead of the default carry's
 // damage weights. Retain real physical IDs, user locks and inventory limits.
 const weight=options.freezable===false?12:6
 // Qiqi's E-only source needs battery support and enough ER for Sandrone Q,
 // not universally ER/CR mains. Preserve Sucrose's EM and Odette's damage.
 const qiqiFocus=qiqiSwirl?{limit:3,maxBuilds:3,teamBuilds:3,beamWidth:24,roles:undefined,profiles:{
   ...options.profiles,
   Sandrone:{...options.profiles?.Sandrone,weights:{...options.profiles?.Sandrone?.weights,enerRech_:sucroseC0?5:2.5},mainStats:{...options.profiles?.Sandrone?.mainStats,sands:sucroseC0?['enerRech_']:['atk_','enerRech_']},softMains:true},
   Qiqi:{...options.profiles?.Qiqi,weights:{...options.profiles?.Qiqi?.weights,enerRech_:1,critRate_:1.2,atk_:1.2},mainStats:{...options.profiles?.Qiqi?.mainStats,sands:['atk_','enerRech_'],goblet:['atk_'],circlet:['critRate_','atk_']},softMains:true},
   ...(sucroseC0?{Sucrose:{...options.profiles?.Sucrose,weights:{...options.profiles?.Sucrose?.weights,enerRech_:6,critRate_:1},mainStats:{...options.profiles?.Sucrose?.mainStats,sands:['enerRech_']},softMains:true}}:{})
 }}:{}
 const sourceFocus=spec===honorSwirl?{limit:4,roles:undefined,profiles:Object.fromEntries(actors.map(k=>[k,{weights:{enerRech_:weight,critRate_:weight/2},mainStats:{sands:['enerRech_'],circlet:['critRate_']},softMains:true}]))}:{}
 const sandFocus=spec===sandF2p?{limit:4,roles:undefined,profiles:Object.fromEntries(actors.map(k=>[k,{weights:{enerRech_:k==='Sandrone'?8:6,critRate_:3},mainStats:{sands:['enerRech_'],circlet:['critRate_']},softMains:true}]))}:{}
 // Keep the standard roster search; this optional-Q source also gets
 // three legal drafts with ER for Sandrone and one real Fav Lance battery.
 const escoNicoleFocus=spec===sandEscoNicole?{limit:3,maxBuilds:3,teamBuilds:3,beamWidth:24,roles:undefined,profiles:{
  ...options.profiles,
  Sandrone:{...options.profiles?.Sandrone,weights:{...options.profiles?.Sandrone?.weights,enerRech_:2.5},mainStats:{...options.profiles?.Sandrone?.mainStats,sands:['atk_','enerRech_'],goblet:['atk_']},softMains:true},
  Escoffier:{...options.profiles?.Escoffier,weights:{...options.profiles?.Escoffier?.weights,enerRech_:1.2,critRate_:1.3},mainStats:{...options.profiles?.Escoffier?.mainStats,sands:['atk_','enerRech_'],goblet:['cryo_dmg_','atk_'],circlet:['critRate_','critDMG_']},softMains:true}
 }}:{}
 const candidates=searchGear(inventory,roster,{...options,seedLayouts:false,maxBuilds:4,teamBuilds:4,fixedWeapons,profiles,...sourceFocus,...sandFocus,...qiqiFocus,...escoNicoleFocus}).builds??[]
 const out=[],seen=new Set()
 for(const draft of candidates){
  if(!draft?.assignments||checkAssignment(draft.assignments,roster).length||Object.entries(fixedWeapons).some(([k,id])=>id!=null&&String(draft.assignments[k]?.weaponId)!==String(id)))continue
  const key=gearKey(draft.assignments,roster);if(!seen.has(key)){seen.add(key);out.push({...draft,gearSource:spec.source})}
  if(out.length===4)break
 }
 return out
}
