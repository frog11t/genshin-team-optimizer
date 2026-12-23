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
