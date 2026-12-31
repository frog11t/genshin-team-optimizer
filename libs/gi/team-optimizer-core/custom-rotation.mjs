// Restricted entry point for a user's local gcsim rotation. It is data, never
// evaluated as JavaScript or passed to the command shell. The engine's outer
// round loop, roster, input flags, target and work directory are server-owned.
const ALIASES=Object.freeze({KaedeharaKazuha:'kazuha',SangonomiyaKokomi:'kokomi',KamisatoAyaka:'ayaka',KamisatoAyato:'ayato',
 RaidenShogun:'raiden',AratakiItto:'itto',YumemizukiMizuki:'mizuki',KujouSara:'sara',KukiShinobu:'kuki',ShikanoinHeizou:'heizou'})
const actions=new Set(['attack','charge','skill','burst','dash','jump','walk','aim','plunge','high_plunge','low_plunge','swap'])
const params=Object.freeze({hold:180,charge_cancel:1,final:1,recast:1})
// Community sources use these exact model switches. Accept only numeric bounds
// understood by the relevant action, not arbitrary flags or extra DSL syntax.
const extraParam=(name,action,actor)=>{
 // Character charge input is not interchangeable. Native validates decode,
 // constellation and next-action cancel timing while replaying each round.
 if(action==='charge'&&actor==='sandrone'){
   if(name==='beams')return 6 // C0 up to 3; C1+ up to 6
   if(name==='frames')return 240
 }
 if(action==='charge'&&actor==='neuvillette'){
   if(name==='ticks')return 240 // C6 can extend past the ordinary beam
   if(name==='short')return 1
 }
 if(name==='f'&&action==='walk')return 120
 if(name==='collision'&&['plunge','high_plunge','low_plunge'].includes(action))return 1
 if(name==='weakspot'&&action==='aim')return 1
 if(name==='short_hold'&&action==='skill')return 1
 if((actor==='aratakiitto'||actor==='itto')&&name==='prestack'&&action==='burst')return 1
 if((actor==='aratakiitto'||actor==='itto')&&name==='travel'&&action==='skill')return 120
 if(actor==='arlecchino'&&action==='charge'&&name==='early_cancel')return 1
 if(actor==='klee'&&name==='release'&&action==='skill')return 1
 if(actor==='chasca'&&name==='bullets'&&action==='aim')return 6
 if(actor==='kinich'&&name==='direction'&&action==='attack')return 1
 if(actor==='travelerhydro'&&name==='pickup_droplets'&&action==='dash')return 4
 if(actor==='mavuika'&&name==='buffered'&&action==='charge')return 15
}
const limits=Object.freeze({bytes:5000,tokens:1000,actions:110,waitFrames:600,depth:7})
export function validateRotationBody(input,members){
 if(typeof input!=='string'||!input.trim()||input.length>limits.bytes)throw Error('Вставь команды ротации: максимум 5000 знаков.')
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)throw Error('В ротации нужны четыре разных персонажа.')
 const actors=new Set(members.flatMap(k=>[String(k).toLowerCase(),ALIASES[k]].filter(Boolean)))
 // Line comments can be copied. Strip them before the trusted round wrapper
 // appends a marker; a final // or # can never comment out that marker.
 const body=input.replace(/(?:\/\/|#)[^\r\n]*/g,'').trim()
 if(!body)throw Error('Ротация не содержит команд.')
 const tokens=[]
 const lex=/\s+|==|!=|<=|>=|&&|\|\||\d+(?:\.\d+)?|[A-Za-z_][A-Za-z_0-9]*|[.,;:=<>{}\[\]()+!\-]/gy
 for(let pos=0;pos<body.length;){
   lex.lastIndex=pos;const m=lex.exec(body)
   if(!m)throw Error('Недопустимый символ в ротации у позиции '+(pos+1)+'.')
   if(!/^\s/.test(m[0]))tokens.push({v:m[0],pos})
   pos=lex.lastIndex
   if(tokens.length>limits.tokens)throw Error('Слишком много команд в одной ротации.')
 }
 let at=0,actionCount=0,waitFrames=0
 const current=()=>tokens[at]?.v
 const error=msg=>{throw Error(msg+' Позиция '+((tokens[at]?.pos??body.length)+1)+'.')}
 const take=(value)=>current()===value?(at++,true):false
 const need=(value)=>{if(!take(value))error('Ожидалось «'+value+'».')}
 const token=()=>{const t=current();if(!t)error('Неожиданный конец ротации.');at++;return t}
 const value=(max,min=0,integer=true)=>{
   const t=token()
   if(!/^\d+(?:\.\d+)?$/.test(t)||integer&&t.includes('.')||Number(t)<min||Number(t)>max)error('Число должно быть от '+min+' до '+max+'.')
   return Number(t)
 }
 function expression(){
   const deps=()=>{if(at>limits.tokens)error('Слишком длинное условие.')}
   function atom(depth){
     if(depth>limits.depth)error('Слишком много вложенных выражений.')
     deps()
     if(take('(')){or(depth+1);need(')');return}
     if(take('!')||take('-')){atom(depth+1);return}
     if(take('.')){
       const actor=token()
       if(actor==='dew')return
       if(!actors.has(actor))error('В условии должен быть герой из этого отряда.')
       need('.')
       const stat=token()
       // Read-only boolean/duration for the exact implemented Skirk stance.
       if(actor==='skirk'&&stat==='status'){
         need('.');need('seven');need('-');need('phase');need('-');need('flash');return
       }
       if(stat==='energy'||stat==='fightingspirit'||stat==='cons')return
       if(stat==='nightsoul'&&actor==='kachina'){
         need('.');need('state');return
       }
       if(stat==='nightsoul'&&actor==='kinich'){
         need('.');const field=token()
         if(!['state','points','duration'].includes(field))error('Для Кинича доступны nightsoul.state, nightsoul.points и nightsoul.duration.')
         return
       }
       if(!['skill','burst'].includes(stat))error('В условии доступны энергия, Боевой дух и готовность E/Q.')
       need('.');need('ready');return
     }
     if(take('i')||take('phase')||take('true')||take('false'))return
     if(/^\d/.test(current()??'')){value(1000,0,false);return}
     error('Разрешены только числа, i/phase и известные состояния героев.')
   }
   function compare(depth){
     atom(depth)
     while(['+','-','==','!=','<=','>=','<','>'].includes(current())){token();atom(depth)}
   }
   function and(depth){compare(depth);while(take('&&'))compare(depth)}
   function or(depth){and(depth);while(take('||'))and(depth)}
   or(0)
 }
 function block(depth){
   if(depth>limits.depth)error('Слишком много вложенных блоков.')
   need('{')
   while(current()!=='}'&&current())statement(depth)
   need('}')
 }
 function statement(depth=0){
   if(take(';'))return
   if(take('if')){
     expression();block(depth+1)
     if(take('else')){
       if(current()==='if'){if(depth>=limits.depth)error('Слишком много ветвлений.');statement(depth+1)}
       else block(depth+1)
     }
     return
   }
   if(take('phase')){
     need('=');const v=value(1)
     if(take('-')){if(v!==1)error('Для переключения фазы используй phase=1-phase.');need('phase')}
     need(';');return
   }
   const head=token()
   if(head==='wait'||head==='delay'){
     need('(');waitFrames+=value(180);need(')');need(';')
     if(waitFrames>limits.waitFrames)error('Общая заданная пауза слишком длинная.')
     return
   }
   if(!actors.has(head))error('Разрешены команды героя из этого отряда, if/else, wait/delay и phase. Круги добавляет программа.')
   do{
     const act=token()
     if(!actions.has(act))error('Неизвестное действие «'+act+'».')
     let count=1, tookCount=false, moveWait=0, earlyCancel=false
     if(take(':')){count=value(10,1);tookCount=true}
     if(take('[')){
       const found=new Map()
       do{
         const p=token()
         const bound=Object.hasOwn(params,p)?params[p]:extraParam(p,act,head)
         if(bound===undefined||found.has(p))error('Недопустимый параметр действия «'+p+'».')
         need('=');const applied=value(bound,p==='beams'||p==='ticks'?1:0);found.set(p,applied)
         if(p==='f')moveWait=applied
         if(p==='early_cancel'&&applied===1)earlyCancel=true
       }while(take(','))
       need(']')
       if(found.has('beams')&&found.has('frames'))error('Для Сандроне укажи число лучей или время удержания, не оба параметра.')
       if(found.get('short')===1&&found.has('ticks'))error('У короткой заряженной атаки Нёвиллета нет тиков луча.')
     }
     if(!tookCount&&take(':'))count=value(10,1)
     // The engine suppresses the CA hit for this option before it knows the next action.
     // A grouped follow-up is deliberately required; do not accept a no-cost fake cancel.
     if(earlyCancel&&(count!==1||current()!==','||!['dash','jump'].includes(tokens[at+1]?.v)))
       error('После ранней отмены одной заряженной атаки Арлекино сразу добавь dash или jump через запятую.')
     actionCount+=count;waitFrames+=moveWait*count
     if(waitFrames>limits.waitFrames)error('Общая заданная пауза слишком длинная.')
     if(actionCount>limits.actions)error('Слишком много действий в одном круге.')
   }while(take(','))
   need(';')
 }
 while(current())statement()
 if(!actionCount)throw Error('Добавь хотя бы одно действие персонажа, например E, записанное как skill.')
 // The GUI accepts both common repeat/parameter orders, but the native
 // parser accepts only action[parameters]:count. Canonicalize the already
 // validated data (there are no strings or nested parameter blocks).
 return body.replace(/(:\s*\d+)(\s*)(\[[^\[\]]*\])/g,(_,repeat,gap,params)=>params+gap+repeat)
}

