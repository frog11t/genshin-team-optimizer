// KQM Yae Miko, Stellar-Conduct DPS: ATK/EM goblet rather than a
// damage-bonus goblet; no mandatory Q in Skill-only teams; Disenchantment
// and owned high-CRIT catalysts are compared, not credited automatically.
// https://keqingmains.com/q/yae-quickguide/#Stellar-Conduct_DPS
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue,weaponDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
import {honorNoDanicaRow} from './sourced-anastasya-yae-alyosha.mjs'
import {sandNicoleRows} from './sourced-sandrone-nicole-qq.mjs'
import {sandEscoNicoleRows} from './sourced-sandrone-esco-nicole.mjs'
import {honorQiqiRows} from './sourced-anastasya-qiqi-honor.mjs'
import {honorFlexRows} from './sourced-anastasya-honor-flex.mjs'
import {cmcQueenYaeRows} from './sourced-cmc-queen-odette-yae.mjs'
const rows=[...cmcQueenYaeRows,honorNoDanicaRow,...honorQiqiRows,...honorFlexRows.filter(r=>r.members.includes('Escoffier')||r.id==='anastasya-honor-yae-odette-nicole-hybrid-e'),...sandNicoleRows,...sandEscoNicoleRows],source=new Map(rows.map(r=>['source-'+r.id,r])),shadow='DisenchantmentInDeepShadow',gilded='GildedDreams'
const matches=(m,r)=>Array.isArray(m)&&m.length===4&&m[0]===r.members[0]&&r.members.every(c=>m.includes(c))
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
export const yaeStellarSourceRoster=m=>rows.some(r=>matches(m,r))
export const yaeStellarSourceProfile=(p,m=p?.members)=>{const r=source.get(p?.id);return !!r&&matches(m,r)&&typeof p.body==='string'&&p.body.trim()===r.body.trim()}
export const yaeStellarOwnedGearSource='yae-owned-stellar-atk-em'
export function preservesYaeStellarCadence(row,prior){
 return prior?.members?.every(c=>Number.isFinite(row?.simulation?.burstCasts?.[c])&&Number.isFinite(prior?.simulation?.burstCasts?.[c])&&row.simulation.burstCasts[c]+1e-8>=prior.simulation.burstCasts[c])===true
}
export function proposeYaeStellarOwnedGear(inventory,row,searchGear,{options={},limit=4}={}){
 const m=row?.members,a=row?.assignments
 if(!yaeStellarSourceProfile(row?.rotation,m)||!Array.isArray(inventory?.artifacts)||!Array.isArray(inventory?.weapons)||
    own(options.requiredSets,'YaeMiko')!=null||typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1||
    !a||checkAssignment(a,m).length)return []
 const others=m.filter(c=>c!=='YaeMiko'),fixedArtifacts={...options.fixedArtifacts},fixedWeapons={...options.fixedWeapons}
 for(const c of m){
  const g=a[c]
  if(g.weaponId==null||g.artifactIds.some(id=>id==null)||own(fixedWeapons,c)!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  if(c==='YaeMiko')continue
  if(Object.entries(own(fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])))return []
  fixedWeapons[c]=g.weaponId;fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,g.artifactIds[i]]))
 }
 const art=indexOwnedPhysicalItems(inventory.artifacts,'artifact'),blocked=new Set(others.flatMap(c=>a[c].artifactIds.map(String))),weapons=indexOwnedPhysicalItems(inventory.weapons,'weapon')
 const legal=(id,w)=>w&&!weaponDataIssue(w)&&mayAssignPhysicalItem(w,'YaeMiko',options)&&!others.some(c=>String(a[c].weaponId)===id)&&
   (own(fixedWeapons,'YaeMiko')==null||String(fixedWeapons.YaeMiko)===id)
 const current=String(a.YaeMiko.weaponId)
 if(!legal(current,weapons.get(current)))return []
 const preferred=[...weapons].filter(([id,w])=>w.key==='ReliquaryOfTruth'&&legal(id,w)).sort(([i,x],[j,y])=>y.level-x.level||y.refinement-x.refinement||i.localeCompare(j))[0]?.[0]
 const weaponChoices=[...new Set([preferred,current].filter(Boolean))],active=Object.entries(a.YaeMiko.sets??{}).find(([,n])=>n>=4)?.[0]
 const hasSet=k=>{
  const slots=new Set()
  for(const [id,v] of art){
   if(v.setKey!==k||blocked.has(id)||artifactDataIssue(v)||v.level<(options.minArtifactLevel??0)||
      !mayAssignPhysicalItem(v,'YaeMiko',options)||own(own(fixedArtifacts,'YaeMiko'),v.slotKey)!=null&&String(fixedArtifacts.YaeMiko[v.slotKey])!==id)continue
   slots.add(v.slotKey)
  }
  return slots.size>=4
 }
 const ideal=hasSet(shadow)?shadow:hasSet(gilded)?gilded:null
 const sets=[...new Set([ideal,active].filter(k=>k&&hasSet(k)))]
 const previous=own(options.profiles,'YaeMiko')??{},seen=new Set([gearKey(a,m)]),groups=[]
 for(const k of sets)for(const w of weaponChoices){
  const candidates=[]
  for(const [sands,goblet] of [['atk_','atk_'],['eleMas','atk_'],['atk_','eleMas']]){
   const profiles={...options.profiles,YaeMiko:{...previous,sets:[k],
    weights:{atk_:1.2,atk:.055,critRate_:2.3,critDMG_:1.15,eleMas:.22,enerRech_:0,electro_dmg_:0,...previous.weights},
    mainStats:{sands:[sands],goblet:[goblet],circlet:['critRate_','critDMG_'],...previous.mainStats},softMains:previous.softMains??false}}
   for(const c of others)profiles[c]={...own(profiles,c),mainStats:{sands:[],goblet:[],circlet:[]}}
   const found=searchGear(inventory,m,{...options,fixedWeapons:{...fixedWeapons,YaeMiko:w},fixedArtifacts,profiles,seedLayouts:false,beamWidth:24,maxBuilds:1,teamBuilds:1,requiredSets:{...options.requiredSets,YaeMiko:k}}).builds??[]
   for(const d of found){
    const b=d.assignments,g=b?.YaeMiko
    if(!b||checkAssignment(b,m).length||(g?.sets?.[k]??0)<4||String(g.weaponId)!==w||g.artifactIds.some((id,j)=>{
       const item=art.get(String(id));return !item||item.slotKey!==EQUIPPED_SLOTS[j]||blocked.has(String(id))||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,'YaeMiko',options)
     })||others.some(c=>gearKey(b,[c])!==gearKey(a,[c]))||
      Object.entries(own(options.fixedArtifacts,'YaeMiko')??{}).some(([s,id])=>id!=null&&String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])!==String(id)))continue
    const gg=gearKey(b,m);if(seen.has(gg))continue
    // Do not silently relabel two EM mains or an explicitly pinned
    // damage-bonus goblet as this source's ATK/EM candidate.
    const s=art.get(String(g.artifactIds[2]))?.mainStatKey,h=art.get(String(g.artifactIds[3]))?.mainStatKey
    if(!['atk_','eleMas'].includes(s)||!['atk_','eleMas'].includes(h)||s==='eleMas'&&h==='eleMas')continue
    seen.add(gg)
    const labeled={...g,roleProfile:{role:'auxiliary',family:'atk-em',usefulKeys:['atk_','eleMas','critRate_','critDMG_'],source:'https://keqingmains.com/q/yae-quickguide/',heuristic:true,unclassified:false}}
    candidates.push({...d,assignments:{...b,YaeMiko:labeled},gearSource:yaeStellarOwnedGearSource})
   }
  }
  if(candidates.length)groups.push(candidates.sort((x,y)=>y.score-x.score))
 }
 // Always give each physical weapon/set pair a turn. A heuristic score
 // cannot rank the Reliquary's actual conditional passives or team ATK
 // utility. Add a second distinct lens only if the bounded pool has room.
 // The single proven CMC source only needs the two physical weapon/set
 // group leaders, not a second lens from every group.
 const cap=m[0]==='TravelerCryo'?2:4
 return [...groups.map(g=>g[0]),...groups.flatMap(g=>g.slice(1,2))].slice(0,Math.min(cap,limit))
}
