// Native gcsim v1 -> compact display data. No imports, I/O, simulation or fallback estimates.
export const DETAIL_LIMITS=Object.freeze({series:144,perCategory:16,targets:8,shields:8,histogram:128,label:80,sampleEvents:96});
const L=DETAIL_LIMITS;
const record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const numeric=n=>Number.isFinite(n)&&n>=0;
const mean=s=>record(s)&&numeric(s.mean)?s.mean:null;
const text=s=>typeof s==='string'&&s.length>0?s.replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,L.label):null;
const id=s=>typeof s==='string'&&s.length>0&&s.length<=L.label&&!/[\u0000-\u001f\u007f]/.test(s);
function distribution(s,n) {
  if(!record(s)||mean(s)===null)return null;
  const out={mean:s.mean}; for(const k of ['min','max','sd','q1','q2','q3'])if(numeric(s[k]))out[k]=s[k];
  const h=s.histogram;
  if(Array.isArray(h)&&h.length>0&&h.length<=L.histogram&&h.every(v=>Number.isSafeInteger(v)&&v>=0)&&
    h.reduce((a,b)=>a+b,0)===n&&numeric(out.min)&&numeric(out.max)&&out.max>=out.min)out.histogram=h.slice();
  return out;
}
function rows(obj,cap,metadata,key){
  if(!record(obj))return null;
  const all=[];for(const [label,stat] of Object.entries(obj)){
    if(!id(label)||mean(stat)===null)continue;
    all.push({key:label,value:stat.mean});
  }
  all.sort((a,b)=>b.value-a.value||(a.key<b.key?-1:a.key>b.key?1:0));
  if(all.length>cap)metadata[key]=all.length-cap;
  return all.slice(0,cap);
}
function characterRows(arr,i,field,cap,metadata,key){
  if(!Array.isArray(arr)||!record(arr[i]))return null;
  // Native protojson elides an empty map, but not its surrounding per-character message.
  return rows(Object.hasOwn(arr[i],field)?arr[i][field]:{},cap,metadata,key);
}
function compactTimeline(d){
  if(!record(d)||!Number.isSafeInteger(d.bucket_size)||d.bucket_size<1||d.bucket_size>3600||
      !Array.isArray(d.buckets)||!d.buckets.length)return null;
  const nativeSeconds=d.bucket_size/60, n=d.buckets.length,group=Math.ceil(n/L.series), points=[];
  for(let i=0;i<n;i+=group){
    let sum=0;const stop=Math.min(n,i+group);
    for(let j=i;j<stop;j++){let m=mean(d.buckets[j]);if(m===null){sum=null;break;}sum+=m;}
    const start=i*nativeSeconds,end=stop*nativeSeconds;
    // A damaged/missing source bucket is an unknown gap, never an invented zero.
    points.push({startSeconds:start,endSeconds:end,damage:numeric(sum)?sum:null,dps:numeric(sum)&&Number.isFinite(sum/(end-start))?sum/(end-start):null});
  }
  return {bucketSeconds:nativeSeconds*group,nativeBucketSeconds:nativeSeconds,points};
}
const warnKeys=['target_overlap','insufficient_energy','insufficient_stamina','swap_cd','skill_cd','dash_cd','burst_cd'];
const sourceCaps=Object.freeze({action:22,damage:23,energy:20,weapon:7,artifact:5,element:6,reaction:9,round:4});
function eventOf(row,keys){
  if(!record(row)||!Number.isSafeInteger(row.frame)||row.frame<0)return null;
  const e=record(row.logs)?row.logs:{},msg=typeof row.msg==='string'?row.msg:'';
  const actor=Number.isInteger(row.char_index)&&row.char_index>=0&&row.char_index<keys.length?keys[row.char_index]:null;
  let kind=row.event,label=null,extra={}; const add=(k,v)=>{if(v!==null&&v!==undefined)extra[k]=v};
  switch(kind){
    case 'user':{
      const m=msg.match(/^go-team-round-end:([0-9]{1,2})$/);if(!m)return null;
      kind='round';label='round-end';extra.round=Number(m[1])+1;break;
    }
    case 'action':
      if(!actor||typeof e.action!=='string'||!new Set(['attack','charge','skill','burst','swap','special_skill','low_plunge','high_plunge','plunge','aim','dash','jump','walk']).has(e.action)||
        !/^executed [a-z_]+(?:\[|$)/.test(msg)||msg.match(/^executed ([a-z_]+)/)?.[1]!==e.action)return null;
      label=e.action;break;
    case 'damage':
      if(!actor||!numeric(e.damage)||!text(e.abil??msg))return null;
      label=text(e.abil??msg);extra.amount=e.damage;add('element',text(e.ele));if(typeof e.crit==='boolean')extra.crit=e.crit;
      if(text(e.amp))add('reaction',text(e.amp));else if(text(e.cata))add('reaction',text(e.cata));break;
    case 'energy':{
      if(!actor||!['particle','adding energy','draining energy'].includes(msg))return null;
      const before=msg==='draining energy'?e.pre_drain:e.pre_recovery, after=msg==='draining energy'?e.post_drain:e.post_recovery;
      if(!numeric(before)||!numeric(after))return null;
      label=msg;extra.energyBefore=before;extra.energyAfter=after;extra.amount=after-before;
      add('element',text(e.ele));add('source',text(e.source));break;
    }
    case 'weapon':case 'artifact':case 'reaction':
      if(!actor||!text(msg))return null;label=text(msg);break;
    case 'element':
      if(!actor||msg!=='application'||!text(e.applied_ele))return null;
      label='application';extra.element=text(e.applied_ele);add('source',text(e.abil));break;
    default:return null;
  }
  if(typeof e.target==='number'&&Number.isSafeInteger(e.target)&&e.target>=0)extra.target=e.target;
  return {frame:row.frame,timeSeconds:row.frame/60,actor,kind,label,...extra};
}
const seedString=s=>typeof s==='string'&&/^(0|[1-9][0-9]{0,19})$/.test(s)&&
  (s.length<20||s<='18446744073709551615');
function sampleOf(t,data,keys,{controlSeed,relation}){
  if(!record(t)||!Array.isArray(t.logs)||!seedString(t.seed)||!Array.isArray(t.character_details)||
    t.character_details.length!==keys.length||t.character_details.some((v,i)=>v?.name!==data.character_details[i].name)||
    typeof data.config_file!=='string'||!data.config_file||data.config_file!==t.config||
    (t.sim_version!=null&&data.sim_version!=null&&t.sim_version!==data.sim_version))return null;
  // Combined -out/-sample uses sample_seed. Separate paired proof -nr is verified
  // against controlSeed, *not* a possibly unrelated perf or p50 seed.
  const paired=relation==='ensemble-first-trial';
  if(paired&&!seedString(controlSeed))return null;
  const expected=controlSeed??data.sample_seed;
  if(!seedString(expected)||expected!==t.seed)return null;
  const counts=Object.fromEntries(Object.keys(sourceCaps).map(k=>[k,0]));
  for(const r of t.logs){const e=eventOf(r,keys);if(e)counts[e.kind]++;}
  const wanted={},seen={};for(const [k,count] of Object.entries(counts)){
    const keep=Math.min(sourceCaps[k],count);wanted[k]=new Set();seen[k]=0;
    for(let i=0;i<keep;i++)wanted[k].add(keep===1?0:Math.round(i*(count-1)/(keep-1)));
  }
  const events=[];for(const r of t.logs){const e=eventOf(r,keys);if(e&&wanted[e.kind].has(seen[e.kind]++))events.push(e);}
  events.sort((a,b)=>a.frame-b.frame); // stable at coincident frames, native order preserved
  const totalEvents=Object.values(counts).reduce((a,b)=>a+b,0);
  return {scope:'sample',seed:t.seed,relation:paired?'ensemble-first-trial':'control-sample',events,totalEvents,rawLogRows:t.logs.length,truncated:events.length<totalEvents,counts};
}
// Call only after the adapter validates this exact final native result/round proof.
export function normalizeSimulationDetail(data,trace=null,options={}){
  const s=data?.statistics,ch=data?.character_details,members=options?.members;
  if(!record(s)||!Number.isSafeInteger(s.iterations)||s.iterations<1||!Array.isArray(ch)||ch.length<1||ch.length>4||
    ch.some(c=>!id(c?.name))||new Set(ch.map(c=>c.name)).size!==ch.length||mean(s.dps)===null||mean(s.duration)===null||s.duration.mean<=0)return null;
  if(members!=null&&(!Array.isArray(members)||members.length!==ch.length||!members.every(id)||new Set(members).size!==ch.length))return null;
  const keys=members||ch.map(c=>c.name),omitted={},n=s.iterations;
  const by=(src,i,field,key)=>characterRows(s[src],i,field,L.perCategory,omitted,key);
  const characters=ch.map((c,i)=>{
    const k=keys[i],fx=(src,field='sources')=>by(src,i,field,k+':'+src);
    return {key:k,name:c.name,dps:mean(s.character_dps?.[i]),fieldSeconds:mean(s.field_time?.[i]),
      endingEnergy:mean(s.end_stats?.[i]?.ending_energy),damageSources:fx('source_dps'),damageInstances:fx('source_damage_instances'),
      elements:fx('dps_by_element','elements'),reactions:fx('source_reactions'),energySources:fx('total_source_energy'),
      actions:fx('character_actions'),failedActions:rows(s.failed_actions?.[i],L.perCategory,omitted,k+':failed_actions')};
  });
  const overview=Object.fromEntries([['dps','dps'],['duration','duration'],['totalDamage','total_damage'],['rps','rps'],['eps','eps'],['hps','hps'],['shp','shp']].map(([k,src])=>[k,distribution(s[src],n)]));
  const targets=Array.isArray(data.target_details)?data.target_details.slice(0,L.targets).map((t,i)=>({
    key:String(i+1),name:text(t?.name),dps:mean(s.target_dps?.[String(i+1)]),aura:characterRows(s.target_aura_uptime,i,'sources',L.perCategory,omitted,'aura:'+i)})):null;
  if(Array.isArray(data.target_details)&&data.target_details.length>L.targets)omitted.targets=data.target_details.length-L.targets;
  return {version:1,ensemble:{scope:'ensemble',iterations:n,overview,characters,elements:rows(s.element_dps,L.perCategory,omitted,'elements'),
    targets,timeline:compactTimeline(s.damage_buckets),warnings:record(s.warnings)?warnKeys.filter(k=>s.warnings[k]===true):null,omitted},sample:sampleOf(trace,data,keys,options??{})};
}
