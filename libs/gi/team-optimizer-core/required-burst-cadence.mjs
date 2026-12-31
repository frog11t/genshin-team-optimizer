// The native action interpreter executes each action in an actor chain, in order,
// before moving to the next statement. Count inside its original branch, without
// splitting chains, consuming RNG, requesting actions, or adding frames to a passing trial.
// A missed mandatory Q invalidates the trial through the adapter's existing max-duration
// rejection. This runs in EVERY iteration; a single fortunate control sample is not proof.
export function withRequiredBurstCadence(body,required,actors,roundLimit){
 const hard=Object.entries(required??{}).filter(([,n])=>Number.isInteger(n)&&n>=1)
 if(!hard.length)return body
 // Native gcsim accepts both // and # comments. Preserve strings for the
 // conservative check below; comment-looking tokens inside a string are not syntax.
 if(typeof body==='string')body=body.replace(/"(?:\\.|[^"\\])*"|\/\/[^\r\n]*|#[^\r\n]*/g,m=>m[0]==='"'?m:'')
 if(hard.some(([k])=>!Object.hasOwn(actors,k))||typeof body!=='string'||/\bexecute_action\s*\(|\bgoTeamCadence\w*|["'`]|\/\/|\/\*|#/.test(body))
  throw Error('Нельзя проверить обязательную Q по кругам для этой ротации.')
 const atom='[a-z_]+(?:\\s*\\[[^;{}\\]]*\\])?(?:\\s*:\\s*\\d+)?'
 const chain=new RegExp('(?<![^;{}])(\\s*)([A-Za-z][A-Za-z0-9_]*)\\s+('+atom+'(?:\\s*,\\s*'+atom+')*)\\s*;','g')
 const anyQ=/(?:^|,)\s*burst(?:\s*\[[^\]]*\])?\s*(?::\s*(\d+))?(?=\s*(?:,|$))/g
 const init=hard.map((_,i)=>'let goTeamCadence'+i+'=0;').join(' ')
 const check=hard.map(([key,n],i)=>'if goTeamCadence'+i+'<'+n+' { print("go-team-q-short:'+key+'"); wait('+(roundLimit*60)+'); break; }').join(' ')
 return init+' '+body.replace(chain,(stmt,_,actor,actions)=>{
  // Params may contain commas; they are not additional actions.
  const n=[...actions.replace(/\[[^\]]*\]/g,'').matchAll(anyQ)].reduce((s,m)=>s+Number(m[1]??1),0)
  if(!n)return stmt
  return stmt+' '+hard.map(([k],i)=>'if .'+actor+'.id==.'+actors[k]+'.id { goTeamCadence'+i+'=goTeamCadence'+i+'+'+n+'; }').join(' ')
 })+' '+check
}

// The original community Itto/Furina/Yelan/Xilonen script unconditionally
// calls all four Q each round. Previous releases treated this as unconstrained
// (and even offered a Q-skipping fallback), despite a measured native Yelan
// energy wait of >7s. Preserve the exact sequence, require its stated cadence.
// This is an audited named-source correction, not inference from arbitrary
// source/custom scripts. Source: https://db.kqm.gg/db/RbwfzgQmJp6q
const ittoBody='if i { xilonen skill,attack:2;} xilonen burst;furina skill,dash,burst;yelan burst,attack,skill,attack;xilonen skill,attack:2;aratakiitto attack,burst[prestack=1],attack,skill,attack:2,charge:5,dash,attack:3,charge:4,skill[travel=0],charge;delay(21);'
const kokomiBody='furina attack,skill,dash;fischl attack,skill;sangonomiyakokomi attack,skill,dash;furina attack,burst;durin skill,skill,burst;fischl attack:2,burst;sangonomiyakokomi attack,burst,attack:3,dash,attack:3,dash,attack:3,walk,attack:3,dash,attack:3,dash,attack:3,dash;'
const lisaBody='nahida skill;if i > 0 && .nahida.burst.ready { nahida burst;} else { nahida attack,charge;} furina skill,dash,burst;baizhu skill,attack,burst;lisa attack,burst,attack,charge,attack:1,charge,attack:1,charge;baizhu skill,attack;lisa attack,skill[hold=1],charge;'
const charlotteBody='furina skill,dash,burst;shenhe skill,burst;rosaria skill,burst;charlotte burst,skill[hold=1],attack:2;rosaria skill;shenhe skill,attack;charlotte attack:3,dash,attack:3,dash,attack:3;rosaria skill;charlotte attack:3;'
// Paired 26 Dec: exact sourced mandatory Q cannot be silently omitted or delayed.
// These profiles retain all original actions, including explicit optional branches.
const nativeAudit2612=[{"id":"source-MhJdmBjBdHGc","body":"fischl attack,skill;chevreuse burst,skill[hold=1]:3;dehya skill:2;durin burst;fischl attack:2,burst;durin skill:2;dehya burst,attack:10;durin attack,charge,dash;durin attack,charge,dash;durin attack,charge,dash;durin attack,charge,dash;","members":["Durin","Dehya","Fischl","Chevreuse"],"requiredBursts":{"Durin":1,"Dehya":1,"Fischl":1,"Chevreuse":1}},{"id":"source-DQhWHWcdbndL","body":"arlecchino skill;nicole skill,burst;xingqiu skill,dash,burst,attack;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} arlecchino attack:2,charge,attack:2,charge,attack:2,charge,attack:2,charge,attack:2,charge,attack:2;nicole attack:2;wait(24);arlecchino attack:2,charge,attack:2,charge,attack:2,charge,attack:3;","members":["Arlecchino","Xingqiu","Fischl","Nicole"],"requiredBursts":{"Nicole":1,"Xingqiu":1}},{"id":"source-7jbngGwKWzTT","body":"arlecchino skill;bennett burst;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} bennett skill,attack;sucrose attack,skill,dash;if .sucrose.burst.ready { sucrose burst;} else { sucrose attack;} arlecchino attack,charge,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3;","members":["Arlecchino","Sucrose","Bennett","Fischl"],"requiredBursts":{"Bennett":1}},{"id":"source-LHBQcwRFfTLG","body":"if i==0 { zhongli skill[hold=1],dash;} chiori skill:2;rosaria skill,burst;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} zhongli attack:5,dash,attack:5,dash,attack:5;rosaria skill;zhongli attack:5,skill[hold=1],dash;if .chiori.burst.ready { chiori burst;} else { zhongli attack:4;}","members":["Zhongli","Chiori","Rosaria","Fischl"],"requiredBursts":{"Rosaria":1}}]
export function withAuditedBurstCadence(profile){
 const exactNative=nativeAudit2612.find(r=>profile?.kind==='curated'&&profile.id===r.id&&typeof profile.body==='string'&&profile.body.trim()===r.body&&(profile.members?.join('/')===r.members.join('/')||r.id==='source-MhJdmBjBdHGc'&&profile.members?.join('/')==='Dehya/Durin/Fischl/Chevreuse'))
 if(exactNative)return {...profile,requiredBursts:{...profile.requiredBursts,...exactNative.requiredBursts}}

 // Exact hard-cast Charlotte source: all four actors always Q per loop.
 // Native cap was triggered by Charlotte short energy at the unguarded Q.
 if(profile?.kind==='curated'&&profile.id==='source-CHCPDFttfNQM'&&typeof profile.body==='string'&&profile.body.trim()===charlotteBody&&
    profile.members?.join('/')==='Charlotte/Furina/Shenhe/Rosaria')
  return {...profile,requiredBursts:{Charlotte:1,Furina:1,Shenhe:1,Rosaria:1}}

 // The exact Lisa source has hard Q for Furina, Baizhu and Lisa, but
 // explicitly guards Nahida's Q. Keep her optional cadence unchanged.
 if(profile?.kind==='curated'&&profile.id==='source-qFjwtWFtWhhK'&&typeof profile.body==='string'&&profile.body.trim()===lisaBody&&
    profile.members?.join('/')==='Lisa/Furina/Nahida/Baizhu')
  return {...profile,requiredBursts:{Lisa:1,Furina:1,Baizhu:1}}

 // Exact community source hard-casts all four Bursts. Preserve its body;
 // native Fischl energy cap now triggers the existing bounded gear retry.
 if(profile?.kind==='curated'&&profile.id==='source-KgBBtLDhWt9m'&&typeof profile.body==='string'&&profile.body.trim()===kokomiBody&&
    profile.members?.join('/')==='SangonomiyaKokomi/Furina/Fischl/Durin')
  return {...profile,requiredBursts:{SangonomiyaKokomi:1,Furina:1,Fischl:1,Durin:1}}

 if(profile?.kind!=='curated'||profile.id!=='source-RbwfzgQmJp6q'||typeof profile.body!=='string'||profile.body.trim()!==ittoBody||
  profile.members?.join('/')!=='AratakiItto/Xilonen/Furina/Yelan')return profile
 return {...profile,requiredBursts:{AratakiItto:1,Xilonen:1,Furina:1,Yelan:1}}
}

// Keep the published source and its two existing editor-ready alternatives
// distinct. Source has four unguarded bursts; each generated fallback makes
// exactly two of those optional. This pass must run AFTER producing the
// established fallbacks, otherwise their executable bodies would change.
const faruzanKazuhaId='source-rbmnGkBbmwDq'
const faruzanKazuhaBody='furina skill,dash,burst;faruzan skill,burst;escoffier skill,burst;kaedeharakazuha skill,high_plunge[collision=1];faruzan aim:2,skill,aim:1;kaedeharakazuha skill,high_plunge[collision=1],burst;faruzan aim:1,skill,aim:1;kaedeharakazuha skill,high_plunge[collision=1];'
const readyFurina=faruzanKazuhaBody.replace('furina skill,dash,burst;','furina skill,dash; if .furina.burst.ready { furina burst; } ')
const aliasInfo={
 Faruzan:['Faruzan/KaedeharaKazuha/Furina/Escoffier',readyFurina.replace('kaedeharakazuha skill,high_plunge[collision=1],burst;','kaedeharakazuha skill,high_plunge[collision=1]; if .kaedeharakazuha.burst.ready { kaedeharakazuha burst; } '),{Faruzan:1,Escoffier:1}],
 KaedeharaKazuha:['KaedeharaKazuha/Faruzan/Furina/Escoffier',readyFurina.replace('faruzan skill,burst;','faruzan skill; if .faruzan.burst.ready { faruzan burst; } '),{KaedeharaKazuha:1,Escoffier:1}],
}
export function withFaruzanKazuhaCadence(p){
 if(p?.kind!=='curated'||(p.id!==faruzanKazuhaId&&p.id!==faruzanKazuhaId+'-support-q-ready'))return p
 const alias=aliasInfo[p.members?.[0]]
 if(!Array.isArray(alias)||p.members.join('/')!==alias[0])return p
 const expected=p.id===faruzanKazuhaId?faruzanKazuhaBody:alias[1]
 if(p.body!==expected)return p
 const hard=p.id===faruzanKazuhaId?{Faruzan:1,KaedeharaKazuha:1,Furina:1,Escoffier:1}:alias[2]
 return {...p,requiredBursts:{...p.requiredBursts,...hard}}
}


// Exact authored Hu Tao / Mona / Nicole / Yelan source. The separate
// existing Q-ready adaptation is generated first and stays optional.
// Full native ensembles showed all four Q casts despite hidden waits in
// legally equipped Yelan and Mona; only the exact hard source gets this gate.
const huTaoNicoleHardId='source-NpWw8TkzPPDz'
const huTaoNicoleHardBody="nicole attack:2,skill;yelan skill,burst,attack;mona skill,burst,attack;wait(17);mona attack;hutao skill,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:2,charge,dash,attack:1,charge,dash,attack:1,charge,jump;"
// Exact archived Arlecchino / Nicole / Chevreuse / Fischl community sources.
// The first two use conditional Fischl E/Q; only the third unconditionally Qs Fischl.
// All three explicitly hard-cast Nicole and Chevreuse Q. Keep authored bodies and
// existing support-Q-ready adaptations separate. Legal gear probes found hidden
// Q-energy stalls even when all requested bursts were ultimately cast.
// Sources: https://db.kqm.gg/db/hLLjpCLTWJLd , https://db.kqm.gg/db/JwdwLwrDcfBp ,
// https://db.kqm.gg/db/TQpNpQ6Rh6LF (archived source registry; not newly authored).
const arleNicoleHardRows=[{"id":"source-hLLjpCLTWJLd","body":"arlecchino skill;nicole skill,burst;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} chevreuse skill[hold=1],burst;arlecchino attack:2,charge,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3;","requiredBursts":{"Nicole":1,"Chevreuse":1}},{"id":"source-JwdwLwrDcfBp","body":"arlecchino skill;if .fischl.skill.ready { fischl attack,skill;} else { fischl attack:2,burst;} nicole skill,burst;chevreuse skill[hold=1],burst;arlecchino attack:2,charge,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3;","requiredBursts":{"Nicole":1,"Chevreuse":1}},{"id":"source-TQpNpQ6Rh6LF","body":"arlecchino skill;fischl attack,skill;nicole skill,burst;chevreuse skill[hold=1],burst;fischl attack:2,burst;arlecchino attack:2,charge,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3,dash,attack:3;","requiredBursts":{"Nicole":1,"Chevreuse":1,"Fischl":1}}]
export function withPostFallbackBurstCadence(p){
 if(p?.kind!=='curated'||typeof p.body!=='string')return p
 if(p.id===huTaoNicoleHardId&&p.body.trim()===huTaoNicoleHardBody&&p.members?.join('/')==='HuTao/Mona/Nicole/Yelan')
   return {...p,requiredBursts:{...p.requiredBursts,Mona:1,Yelan:1}}
 if(p.members?.join('/')!=='Arlecchino/Chevreuse/Nicole/Fischl')return p
 const exact=arleNicoleHardRows.find(r=>p.id===r.id&&p.body.trim()===r.body)
 if(exact)return {...p,requiredBursts:{...p.requiredBursts,...exact.requiredBursts}}
 // The third existing Q-ready adaptation only guards Nicole and Chevreuse;
 // Fischl's second action chain still always contains a burst. Require it
 // without changing either optional Q branch or any executable action.
 const hardFischl=arleNicoleHardRows[2]
 const expectedReady=hardFischl.body.replace('nicole skill,burst;','nicole skill; if .nicole.burst.ready { nicole burst; } ').replace('chevreuse skill[hold=1],burst;','chevreuse skill[hold=1]; if .chevreuse.burst.ready { chevreuse burst; } ')
 if(p.id===hardFischl.id+'-support-q-ready'&&p.body.trim()===expectedReady)return {...p,requiredBursts:{...p.requiredBursts,Fischl:1}}
 return p
}
