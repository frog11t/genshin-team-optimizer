// One optional support-energy fallback for vetted community source scripts.
// This is deliberately not a generic gcsim rewriter. Keep authored scripts
// in the candidate pool, leave all E casts/carry actions intact, and do not
// invent energy. Transform only ordinary single support Q at top level.
import {ENGINE_ACTORS} from './engine-catalog.mjs';
import {validateRotationBody} from './custom-rotation.mjs';

const supportQ=new Set([
 'Bennett','Chevreuse','Mona','Xingqiu','Yelan','Furina','Sucrose',
 'KaedeharaKazuha','Jean','Xilonen','Nicole','Diona','Layla','Rosaria',
 'Aino','Collei','Baizhu','Nahida','Shenhe','Faruzan','YunJin','Mika',
 'KujouSara','Thoma','Candace','Ororon','Citlali','KukiShinobu',
]);
const coreWindows={
 Arlecchino:'skill',HuTao:'skill',Noelle:'burst',Sethos:'burst',Xiao:'burst',
 Cyno:'burst',AratakiItto:'burst',KamisatoAyato:'skill',Yoimiya:'skill',
 RaidenShogun:'burst',Wriothesley:'skill',Neuvillette:'burst',
};
const actions=/^(?:attack|charge|skill|burst|dash|jump|walk|aim|plunge|high_plunge|low_plunge|swap)(?:\:\d+)?(?:\[[^\[\];{}]+\])?(?:\:\d+)?$/;
const actionBase=x=>x.match(/^[a-z_]+/)?.[0];
const actorKeys=key=>[key.toLowerCase(),ENGINE_ACTORS[key]].filter(Boolean);
function splitActions(input){
 let offset=0,brackets=0;
 const result=[];
 for(let pos=0;pos<input.length;pos++){
  const ch=input[pos];
  if(ch==='[')brackets++;
  if(ch===']')brackets--;
  if(brackets>1||brackets<0)return null;
  if(ch===','&&brackets===0){result.push(input.slice(offset,pos).trim());offset=pos+1}
 }
 if(brackets)return null;
 result.push(input.slice(offset).trim());
 return result.every(x=>actions.test(x))?result:null;
}
const parse=s=>{
 const m=s.trim().match(/^([a-z][a-z0-9_]*)\s+([\s\S]+)$/);
 if(!m)return null;
 const parsed=splitActions(m[2]);
 return parsed?{actor:m[1],moves:parsed}:null;
};
function repeatsCore(body,carry){
 const core=coreWindows[carry];
 if(!core)return false;
 const keys=new Set(actorKeys(carry));
 let n=0;
 for(const token of body.split(/[;{}]/)){
  const x=parse(token);
  if(!x||!keys.has(x.actor))continue;
  n+=x.moves.filter(y=>actionBase(y)===core).reduce((sum,y)=>sum+(Number(y.match(/:(\d+)$/)?.[1])||1),0);
 }
 return n>1;
}
export function withSourcedReadyFallback(profile,carry=profile?.members?.[0]){
 if(!profile||profile.kind!=='curated'||typeof profile.id!=='string'||!profile.id.startsWith('source-')||
  !Array.isArray(profile.members)||profile.members.length!==4||new Set(profile.members).size!==4||profile.members[0]!==carry||
  typeof profile.body!=='string'||profile.sourcedReadyFallback||profile.body.length>5000)return null;
 const input=profile.body;
 if(/(?:\/\/|#|["'])|\b(?:for|while|switch|def|return|wait_until)\b/.test(input)||repeatsCore(input,carry))return null;
 // Only this exact authored roster/script opens with Fischl E, then tries
 // a second Oz via Q. Keep E, make the extra refresh opportunistic on low ER.
 // KQM: https://keqingmains.com/q/fischl-quickguide/#ER_Requirements
 // https://keqingmains.com/q/alhaitham-quickguide/#Notable_Teammates
 const optionalOzRefresh=carry==='Alhaitham'&&profile.id==='source-HhmB8bBH97GH'&&
  ['Fischl','Furina','Nahida'].every(k=>profile.members.includes(k));
 const support=new Set(profile.members.slice(1).filter(k=>(supportQ.has(k)||(optionalOzRefresh&&k==='Fischl'))&&
  !profile.requiredBursts?.[k]).flatMap(actorKeys));
 let lastBoundary=0,level=0,count=0;
 const edits=[];
 for(let pos=0;pos<input.length;pos++){
  switch(input[pos]){
   case '{':level++;break;
   case '}':if(--level<0)return null;if(!level)lastBoundary=pos+1;break;
   case ';':{
    if(level)break;
    const statement=input.slice(lastBoundary,pos);
    const p=parse(statement);
    const from=lastBoundary;lastBoundary=pos+1;
    if(!p||!support.has(p.actor)||p.moves.filter(m=>actionBase(m)==='burst').length!==1)break;
    const at=p.moves.indexOf('burst');if(at<0)break;
    const before=p.moves.slice(0,at),after=p.moves.slice(at+1);
    const segment=m=>m.length?p.actor+' '+m.join(',')+'; ':'';
    const replacement=(statement.match(/^\s*/)?.[0]??'')+segment(before)+
       'if .'+p.actor+'.burst.ready { '+p.actor+' burst; } '+segment(after);
    edits.push([from,pos+1,replacement]);count++;
    break;
   }
  }
 }
 if(level||!edits.length)return null;
 let body=input;
 for(const [from,to,replacement] of edits.reverse())body=body.slice(0,from)+replacement+body.slice(to);
 try{validateRotationBody(body,profile.members)}catch{return null}
 return {...profile,id:profile.id+(optionalOzRefresh?'-oz-q-ready':'-support-q-ready'),baseId:profile.id,sourcedReadyFallback:true,
  ...(optionalOzRefresh?{requiredBursts:{...profile.requiredBursts,Alhaitham:1}}:{}),
  readySupportBursts:count,body,label:(profile.label??'Ротация')+' (Q союзников по готовности)',
  instructions:'Ротация по источнику с одним изменением: отдельные ульты союзников используются по готовности. Действия выбранного ДД сохранены.'};
}
