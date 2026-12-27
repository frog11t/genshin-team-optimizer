// Bounded source-specific set coverage backed by paired native measurements.
// These are proposals, not assumed DPS bonuses or new source rotations.
import {checkAssignment,EQUIPPED_SLOTS,gearKey} from './equipped-baseline.mjs'
const cases=Object.freeze({
  YaeMiko:{members:['YaeMiko','Bennett','Fischl','Chevreuse'],id:['source-m87dCtnrwCcd','source-JcTbbjqp6k6z'],profileMode:'yae-support-pair'},
  Lyney:{members:['Lyney','Durin','Fischl','Bennett'],id:'source-wPkrNGTz7BnF',set:'MarechausseeHunter',
    mains:{sands:['atk_','enerRech_'],goblet:['pyro_dmg_','atk_'],circlet:['critRate_','critDMG_']}},
  Tartaglia:{members:['Tartaglia','Bennett','Xiangling','KaedeharaKazuha'],id:'source-tartaglia-international-two-phase',set:['HeartOfDepth','GladiatorsFinale'],
    mains:{sands:['atk_','enerRech_','eleMas'],goblet:['hydro_dmg_','atk_'],circlet:['critRate_','critDMG_']}},
  Cyno:{members:['Cyno','Furina','Dori','Nahida'],id:['source-W9cb7tnMQB66','source-W9cb7tnMQB66-support-q-ready'],set:'ThunderingFury',profileMode:'default-carry',maxBuilds:3},
  Mualani:{members:['Mualani','Yelan','Emilie','Xiangling'],id:'source-DWBHgJtWkfgp',set:'ObsidianCodex',profileMode:'mualani-codex-hp',maxBuilds:4,allowExistingSet:true,forceSet:false},
  Wriothesley:{members:['Wriothesley','Sucrose','YaeMiko','Odette'],id:'source-qa26-wrio-stellar-sucrose',set:'DisenchantmentInDeepShadow',profileMode:'wrio-stellar',maxBuilds:3,beamWidth:52},
  Furina:{members:['Furina','Candace','Xianyun','Xilonen'],id:['source-guide-furina-candace-plunge-high','source-guide-furina-candace-plunge-low'],profileMode:'strip-specialist',maxBuilds:3,beamWidth:32},
  Yoimiya:{members:['Yoimiya','Furina','Yelan','Escoffier'],id:'source-zbnDQBWJWRKq',set:'ShimenawasReminiscence',
    mains:{sands:['atk_','eleMas'],goblet:['pyro_dmg_','atk_'],circlet:['critRate_','critDMG_']}}
})
// Final sweep may expose an exact stronger source only after support-weapon
// checks. These independently measured cases get one additional late draft.
// Keep the earlier source cases unchanged (including Yoimiya's Furina team).
const lateCases=Object.freeze({
  Yoimiya:{members:['Yoimiya','Escoffier','Citlali','Bennett'],id:'source-TqkzrB8BrCQK',set:'ShimenawasReminiscence',profileMode:'late-flex-set',maxBuilds:4,beamWidth:60},
  KamisatoAyaka:{members:['KamisatoAyaka','Diona','Mona','KaedeharaKazuha'],id:'source-ayaka-guide-diona-mona-kazuha',set:'BlizzardStrayer',profileMode:'late-flex-set',maxBuilds:4,beamWidth:60},
})
const sameRoster=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===b.length&&b.every(k=>a.includes(k))
export function strictMeasuredSetResult(row){
  const s=row?.simulation
  return s?.supported===true&&s.iterations===96&&s.roundProof?.complete===true&&s.roundProof?.qualifiedTrials===96
}
export function proposeSourceMeasuredSetChallenger({carry,confirmed,perTeam,inventory,searchGear,score,usesTravelerSignature=()=>true,late=false}={}){
  const catalog=late?lateCases:cases
  const exact=Object.hasOwn(catalog,carry)?catalog[carry]:null
  if(!exact||!Array.isArray(confirmed)||!Array.isArray(perTeam)||typeof searchGear!=='function'||typeof score!=='function')return null
  const prior=perTeam.find(x=>sameRoster(x.team.members,exact.members))
  const anchor=confirmed.filter(r=>sameRoster(r.members,exact.members)&&(Array.isArray(exact.id)?exact.id.includes(r.rotation?.id):r.rotation?.id===exact.id)&&
    strictMeasuredSetResult(r)&&score(r)>=0).sort((a,z)=>score(z)-score(a))[0]
  const hasSet=a=>exact.set==null|| (Array.isArray(exact.set)?exact.set.every(k=>(a?.sets?.[k]??0)>=2):(a?.sets?.[exact.set]??0)>=4)
  if(!prior||!anchor||(exact.set!=null&&!exact.allowExistingSet&&hasSet(anchor.assignments[carry]))||prior.options.requiredSets?.[carry]!=null||checkAssignment(anchor.assignments,anchor.members).length)return null
  if(exact.profileMode==='mualani-codex-hp'&&(!hasSet(anchor.assignments[carry])||!Number.isFinite(anchor.assignments[carry]?.stats?.critRate_)||anchor.assignments[carry].stats.critRate_<60))return null
  if(exact.profileMode==='yae-support-pair'){
    const fixed=['YaeMiko','Fischl'], changed=['Bennett','Chevreuse']
    const wanted={Bennett:'Instructor',Chevreuse:'NoblesseOblige'}
    if(changed.some(k=>prior.options.requiredSets?.[k]!=null||Object.keys(prior.options.fixedArtifacts?.[k]??{}).length)||
       changed.every(k=>(anchor.assignments[k]?.sets?.[wanted[k]]??0)>=4))return null
    const fixedWeapons={...prior.options.fixedWeapons,...Object.fromEntries(anchor.members.map(k=>[k,anchor.assignments[k].weaponId]))}
    const fixedArtifacts={...prior.options.fixedArtifacts,...Object.fromEntries(fixed.map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.map((sl,j)=>[sl,anchor.assignments[k].artifactIds[j]]))]))}
    const profiles={...prior.options.profiles,...Object.fromEntries(fixed.map(k=>[k,{mainStats:{sands:[],goblet:[],circlet:[]}}])),
      Bennett:{sets:['Instructor'],weights:{enerRech_:2.6,critRate_:1.2,hp_:1.1},mainStats:{sands:['enerRech_'],goblet:['hp_'],circlet:['hp_','critRate_','heal_']},softMains:true},
      Chevreuse:{sets:['NoblesseOblige'],weights:{hp_:2.2,hp:.014,enerRech_:2,critRate_:.6},mainStats:{sands:['enerRech_','hp_'],goblet:['hp_'],circlet:['hp_']},softMains:true}}
    const draft=searchGear(inventory,anchor.members,{...prior.options,fixedWeapons,fixedArtifacts,profiles,requiredSets:{...prior.options.requiredSets,...wanted},seedLayouts:false,maxBuilds:4,teamBuilds:4,limit:4}).builds.find(x=>
      changed.every(k=>(x.assignments[k]?.sets?.[wanted[k]]??0)>=4)&&gearKey(x.assignments,fixed)===gearKey(anchor.assignments,fixed)&&
      anchor.members.every(k=>String(x.assignments[k].weaponId)===String(anchor.assignments[k].weaponId))&&
      !confirmed.some(r=>sameRoster(r.members,exact.members)&&r.rotation?.id===anchor.rotation.id&&gearKey(r.assignments,anchor.members)===gearKey(x.assignments,anchor.members))&&
      !checkAssignment(x.assignments,anchor.members).length&&usesTravelerSignature(x.assignments))
    return draft?{...anchor,simulation:undefined,assignments:draft.assignments,heuristicScore:draft.score,gearSource:'source-measured-set-challenger'}:null
  }
  const supports=anchor.members.filter(k=>k!==carry)
  const fixedWeapons={...prior.options.fixedWeapons,...Object.fromEntries(anchor.members.map(k=>[k,anchor.assignments[k].weaponId]))}
  const fixedArtifacts={...prior.options.fixedArtifacts,...Object.fromEntries(supports.map(k=>[k,Object.fromEntries(EQUIPPED_SLOTS.map((sl,j)=>[sl,anchor.assignments[k].artifactIds[j]]))]))}
  let profiles
  if(exact.profileMode==='strip-specialist'){
    profiles={...prior.options.profiles}
    delete profiles[carry]
  }else if(exact.profileMode==='mualani-codex-hp'){
    profiles={...prior.options.profiles}
    for(const k of supports)profiles[k]={...profiles[k],mainStats:{...profiles[k]?.mainStats,sands:[],goblet:[],circlet:[]}}
    profiles[carry]={...profiles[carry],weights:{...profiles[carry]?.weights,hp_:1.65,hp:.012,eleMas:.21,critRate_:2.25,critDMG_:1.15,enerRech_:.45},
      sets:['ObsidianCodex','HeartOfDepth'],mainStats:{...profiles[carry]?.mainStats,sands:['hp_','eleMas','enerRech_'],goblet:['hp_'],circlet:['hp_']},softMains:false}
  }else if(exact.profileMode==='wrio-stellar'){
    profiles={...prior.options.profiles}
    for(const k of supports)profiles[k]={...profiles[k],mainStats:{...profiles[k]?.mainStats,sands:[],goblet:[],circlet:[]}}
    profiles[carry]={weights:{atk_:1.4,atk:.065,critRate_:2.5,critDMG_:1.25,enerRech_:.2},softMains:true}
  }else if(exact.profileMode==='late-flex-set'){
    const mains=Object.fromEntries(EQUIPPED_SLOTS.map(k=>[k,[]]))
    profiles=Object.fromEntries(supports.map(k=>[k,{...prior.options.profiles?.[k],mainStats:mains}]))
    // Retain legal broad mains; the fixed set and native rotation are the
    // only new hypothesis. Do not add synthetic stats or modify the source.
    profiles[carry]={mainStats:mains,softMains:true,sets:[exact.set]}
  }else if(exact.profileMode==='default-carry'){
    profiles={...prior.options.profiles,...Object.fromEntries(supports.map(k=>[k,{mainStats:{sands:[],goblet:[],circlet:[]}}]))}
    delete profiles[carry]
  }else profiles={...prior.options.profiles,...Object.fromEntries(anchor.members.map(k=>[k,{mainStats:k===carry?exact.mains:{sands:[],goblet:[],circlet:[]},softMains:true}]))}
  const maxBuilds=exact.maxBuilds??1
  const draft=searchGear(inventory,anchor.members,{...prior.options,fixedWeapons,fixedArtifacts,profiles,
    ...(exact.set!=null&&exact.forceSet!==false?{requiredSets:{...prior.options.requiredSets,[carry]:exact.set}}:{}),
    ...(exact.beamWidth?{beamWidth:exact.beamWidth}:{}),...(exact.profileMode==='wrio-stellar'?{slotWidth:6,partialWidth:10,artLimit:64,personalLimit:128}:{}),...(exact.profileMode==='late-flex-set'?{slotWidth:7,partialWidth:12,personalLimit:160}:{}),...(exact.profileMode==='strip-specialist'&&anchor.roles?{roles:anchor.roles}:{}),seedLayouts:false,maxBuilds,teamBuilds:maxBuilds,limit:maxBuilds}).builds.find(x=>
      hasSet(x.assignments[carry])&&(exact.profileMode!=='mualani-codex-hp'||(x.assignments[carry]?.artifacts?.goblet?.mainStatKey==='hp_'&&x.assignments[carry]?.artifacts?.circlet?.mainStatKey==='hp_'))&&gearKey(x.assignments,[carry])!==gearKey(anchor.assignments,[carry])&&
      !confirmed.some(r=>sameRoster(r.members,exact.members)&&r.rotation?.id===anchor.rotation.id&&gearKey(r.assignments,anchor.members)===gearKey(x.assignments,anchor.members))&&
      gearKey(x.assignments,supports)===gearKey(anchor.assignments,supports)&&
      anchor.members.every(k=>String(x.assignments[k].weaponId)===String(anchor.assignments[k].weaponId))&&
      !checkAssignment(x.assignments,anchor.members).length&&usesTravelerSignature(x.assignments))
  return draft?{...anchor,simulation:undefined,assignments:draft.assignments,heuristicScore:draft.score,gearSource:'source-measured-set-challenger'}:null
}
