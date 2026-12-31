// KQM Escoffier 7.1: in Cryo-led Stellar-Conduct, Tenacity's sustained
// ATK buff and Escoffier's Cryo RES shred help the ATK-scaling team.
// https://keqingmains.com/q/escoffier-quickguide/#Stellar-Conduct
// This is a narrow measured support-set proposal, never an assumed buff,
// altered rotation or synthetic item. Preserve the actual Q cadence.
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'
import {artifactDataIssue} from './gear-inventory-validation.mjs'
import {mayAssignPhysicalItem} from './physical-item-owner.mjs'
import {sandEscoNicoleRows} from './sourced-sandrone-esco-nicole.mjs'
import {honorFlexRows} from './sourced-anastasya-honor-flex.mjs'
const set='TenacityOfTheMillelith',rows=[...sandEscoNicoleRows,...honorFlexRows.filter(r=>r.members.includes('Escoffier'))]
const source=new Map(rows.map(r=>['source-'+r.id,r]))
const matches=(m,r)=>Array.isArray(m)&&m.length===4&&m[0]===r.members[0]&&r.members.every(c=>m.includes(c))
export const escoStellarSupportRoster=m=>rows.some(r=>matches(m,r))
export const escoStellarSupportProfile=(p,m=p?.members)=>{const r=source.get(p?.id);return !!r&&typeof p?.body==='string'&&p.body.trim()===r.body.trim()&&matches(m,r)}
export const escoStellarGearSource='escoffier-owned-stellar-tenacity'
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined
// A source may use optional Q for healing. A measured equipment candidate
// must not silently shorten that paid cadence to show a higher DPS estimate.
export function preservesEscoStellarCadence(row,prior){
 const a=row?.simulation,b=prior?.simulation
 const keys=prior?.members?.[0]==='Anastasya'?['Anastasya','Escoffier','Odette','YaeMiko']:['Escoffier','Sandrone','Nicole']
 return keys.every(c=>Number.isFinite(a?.burstCasts?.[c])&&Number.isFinite(b?.burstCasts?.[c])&&a.burstCasts[c]+1e-8>=b.burstCasts[c])
}
export function proposeEscoStellarSupportGear(inventory,row,searchGear,{options={},limit=2}={}){
 const m=row?.members,a=row?.assignments
 if(!escoStellarSupportRoster(m)||!escoStellarSupportProfile(row?.rotation,m)||!Array.isArray(inventory?.artifacts)||
    own(options.requiredSets,'Escoffier')!=null||typeof searchGear!=='function'||!Number.isInteger(limit)||limit<1||!a||checkAssignment(a,m).length)return []
 const others=m.filter(c=>c!=='Escoffier'),fixedWeapons={...options.fixedWeapons},fixedArtifacts={...options.fixedArtifacts}
 for(const c of m){
  const g=a[c]
  if(g.weaponId==null||g.artifactIds.some(id=>id==null)||own(fixedWeapons,c)!=null&&String(fixedWeapons[c])!==String(g.weaponId))return []
  fixedWeapons[c]=g.weaponId
  if(c==='Escoffier')continue
  if(Object.entries(own(fixedArtifacts,c)??{}).some(([s,id])=>id!=null&&String(id)!==String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])))return []
  fixedArtifacts[c]=Object.fromEntries(EQUIPPED_SLOTS.map((s,i)=>[s,g.artifactIds[i]]))
 }
 const art=indexOwnedPhysicalItems(inventory.artifacts,'artifact'),blocked=new Set(others.flatMap(c=>a[c].artifactIds.map(String))),slots=new Set()
 for(const [id,item] of art){
  if(item.setKey!==set||blocked.has(id)||artifactDataIssue(item)||item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,'Escoffier',options))continue
  if(own(own(fixedArtifacts,'Escoffier'),item.slotKey)!=null&&String(fixedArtifacts.Escoffier[item.slotKey])!==id)continue
  slots.add(item.slotKey)
 }
 if(slots.size<4)return []
 const prev=own(options.profiles,'Escoffier')??{},seen=new Set([gearKey(a,m)]),result=[]
 for(const er of [1.2,2.5]){
  const profiles={...options.profiles,Escoffier:{...prev,sets:[set],
   weights:{atk_:1.2,atk:.045,critRate_:2.2,critDMG_:1.1,cryo_dmg_:1.4,enerRech_:er,...prev.weights},
   mainStats:{sands:['atk_','enerRech_'],goblet:['cryo_dmg_','atk_'],circlet:['critRate_','critDMG_'],...prev.mainStats},softMains:prev.softMains??false}}
  for(const c of others)profiles[c]={...own(profiles,c),mainStats:{sands:[],goblet:[],circlet:[]}}
  const found=searchGear(inventory,m,{...options,fixedWeapons,fixedArtifacts,profiles,seedLayouts:false,beamWidth:18,maxBuilds:1,teamBuilds:1,requiredSets:{...options.requiredSets,Escoffier:set}}).builds??[]
  for(const d of found){
   const b=d.assignments,g=b?.Escoffier
   if(!b||checkAssignment(b,m).length||(g?.sets?.[set]??0)<4||
     g.artifactIds.some((id,j)=>{
      const item=art.get(String(id));return !item||item.slotKey!==EQUIPPED_SLOTS[j]||blocked.has(String(id))||artifactDataIssue(item)||
      item.level<(options.minArtifactLevel??0)||!mayAssignPhysicalItem(item,'Escoffier',options)
     })||
     m.some(c=>String(b[c]?.weaponId)!==String(a[c].weaponId))||
     others.some(c=>gearKey(b,[c])!==gearKey(a,[c]))||
     Object.entries(own(options.fixedArtifacts,'Escoffier')??{}).some(([s,id])=>id!=null&&String(g.artifactIds[EQUIPPED_SLOTS.indexOf(s)])!==String(id)))continue
   const k=gearKey(b,m);if(seen.has(k))continue
   seen.add(k)
   const labeled={...g,roleProfile:{role:'auxiliary',family:'atk',usefulKeys:['enerRech_','atk_','critRate_','critDMG_','cryo_dmg_'],source:'https://keqingmains.com/q/escoffier-quickguide/',heuristic:true,unclassified:false}}
   result.push({...d,assignments:{...b,Escoffier:labeled},gearSource:escoStellarGearSource})
   if(result.length>=Math.min(2,limit))return result
  }
 }
 return result
}
