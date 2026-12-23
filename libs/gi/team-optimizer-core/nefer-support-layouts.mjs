import {checkAssignment,EQUIPPED_SLOTS} from './equipped-baseline.mjs'
import {artifactDataIssue} from './gear-inventory-validation.mjs'
import {indexOwnedPhysicalItems} from './physical-inventory-index.mjs'

const exactRoster=['Nefer','Lauma','Columbina','Sucrose']
const deep='DeepwoodMemories', silk='SilkenMoonsSerenade'
const aubade='AubadeOfMorningstarAndMoon'
const em=['WanderersTroupe','GildedDreams','FlowerOfParadiseLost','NightOfTheSkysUnveiling',aubade,'Instructor']
const er=['EmblemOfSeveredFate',silk,'TheExile','Scholar']
const matches=(set,records)=>Array.isArray(set)
  ?set.every(k=>(records?.[k]??0)>=2)
  :(records?.[set]??0)>=4

export const neferSupportLayoutSource='https://keqingmains.com/q/sucrose-quickguide/#General_Support'

function candidatePairs(items,options,fixedArtifacts){
 const blocked=new Set(Object.values(fixedArtifacts??{}).flatMap(x=>Object.values(x)))
 const pool=new Map()
 let indexed,silkenOwned=0
 try{indexed=indexOwnedPhysicalItems(items,'artifact')}catch{return [[],[]]}
 for(const [id,piece] of indexed){
  if(artifactDataIssue(piece))continue
  if(piece.setKey===silk)silkenOwned++
  if(!EQUIPPED_SLOTS.includes(piece.slotKey)||blocked.has(id)||
     piece.location&&piece.location!=='Lauma'&&(options.respectLocks&&piece.lock||options.allowBorrow===false||options.protectedCharacters?.includes(piece.location)))continue
  const set=piece.setKey
  if(!em.includes(set)&&!er.includes(set))continue
  const slot=EQUIPPED_SLOTS.indexOf(piece.slotKey)
  // This is an inventory feasibility/quality prefilter, not a damage score.
  const mains=slot===2?['eleMas','enerRech_']:slot>2?['eleMas']:null
  if(mains&&!mains.includes(piece.mainStatKey))continue
  const score=(piece.level??0)+(piece.rarity??0)*2+(piece.mainStatKey==='eleMas'?3:0)
    +(Array.isArray(piece.substats)?piece.substats:[]).reduce((sum,a)=>sum+(a?.key==='eleMas'?(a.value??0)*.15:a?.key==='enerRech_'?(a.value??0)*.4:0),0)
  if(!pool.has(set))pool.set(set,Array(5).fill(-Infinity))
  const slots=pool.get(set)
  slots[slot]=Math.max(slots[slot],score)
 }
 const pairScore=(a,b)=>{
  const aa=pool.get(a),bb=pool.get(b)
  if(!aa||!bb)return -Infinity
  let best=-Infinity
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)
   for(let x=0;x<5;x++)if(x!==i&&x!==j)
    for(let y=x+1;y<5;y++)if(y!==i&&y!==j)
     best=Math.max(best,aa[i]+aa[j]+bb[x]+bb[y])
  return best
 }
 const rank=raw=>raw.map(sets=>({sets,score:pairScore(...sets)}))
   .filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score).map(x=>x.sets)
 // Every mixed layout keeps four Silken pieces on Columbina. Lauma can
 // only wear two more if at least six distinct valid pieces exist.
 const erSets=silkenOwned<6?er.filter(k=>k!==silk):er
 return [rank(em.flatMap((a,i)=>em.slice(i+1).map(b=>[a,b]))),rank(em.flatMap(a=>erSets.map(b=>[a,b])))]
}

export function proposeNeferSupportLayouts(inventory,members,searchGear,{options={},anchor}={}){
 if(members?.length!==4||members[0]!=='Nefer'||!exactRoster.every(k=>members.includes(k))||
    typeof searchGear!=='function'||!Array.isArray(inventory?.artifacts))return []
 const validAnchor=anchor&&!checkAssignment(anchor,members).length
 // Reuse the carry, all weapons, and (when already on Deepwood) Sucrose.
 // This makes the support-set move comparable instead of rerolling the carry.
 const preserve=validAnchor?['Nefer',...(matches(deep,anchor.Sucrose.sets)?['Sucrose']:[])]:[]
 const fixedArtifacts=Object.fromEntries(preserve.map(c=>[c,Object.fromEntries(EQUIPPED_SLOTS.map((slot,i)=>[slot,anchor[c].artifactIds[i]]))]))
 const fixedWeapons=validAnchor?Object.fromEntries(members.map(c=>[c,anchor[c].weaponId])):{}
 const base={...options,seedLayouts:false,maxBuilds:2,beamWidth:18,
   fixedArtifacts:{...fixedArtifacts,...options.fixedArtifacts},
   fixedWeapons:{...fixedWeapons,...options.fixedWeapons},
   profiles:{...options.profiles,
     Columbina:{...options.profiles?.Columbina,weights:{...options.profiles?.Columbina?.weights,enerRech_:1.6}},
     Lauma:{...options.profiles?.Lauma,weights:{...options.profiles?.Lauma?.weights,enerRech_:1.05}},
   }}
 const solve=(sets,gearSource)=>{
  const builds=searchGear(inventory,members,{...base,requiredSets:{...options.requiredSets,...sets}}).builds
  const next=builds.find(b=>!checkAssignment(b.assignments,members).length&&
    Object.entries(sets).every(([c,set])=>matches(set,b.assignments[c]?.sets)))
  return next?{...next,gearSource}:null
 }
 const [emPairs,erPairs]=candidatePairs(inventory.artifacts,options,base.fixedArtifacts)
 const out=[]
 for(const [pairs,gearSource] of [[emPairs,'nefer-lauma-mixed-em'],[erPairs,'nefer-lauma-mixed-er']]){
  // Four feasible pair attempts per lane in this one roster, no global expansion.
  for(const pair of pairs.slice(0,4)){
   const next=solve({Sucrose:deep,Lauma:pair,Columbina:silk},gearSource)
   if(next){out.push(next);break}
  }
 }
 const control=solve({Sucrose:deep,Lauma:silk,Columbina:aubade},'nefer-columbina-aubade')
 if(control)out.push(control)
 return out
}

