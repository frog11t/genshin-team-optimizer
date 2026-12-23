// Author-sourced alternatives for accounts without Emilie. Rotation selection
// shares the same ownership, exact gear, 2-round simulation and role filters.
const guide='https://keqingmains.com/q/kinich-quickguide/#Example_Teams'
const act=(name,sequence)=>name+' '+sequence+'; '
const ready=(name,action,sequence=action)=>'if .'+name+'.'+action+'.ready { '+act(name,sequence)+'} '
const e=(name,sequence)=>ready(name,'skill',sequence)
const q=(name,sequence)=>ready(name,'burst',sequence)
const night='.kinich.nightsoul.state', points='.kinich.nightsoul.points'
const benFill='bennett attack:2; '
const bennett=q('bennett')+e('bennett')+benFill
const dehya=e('dehya','skill:2')
const mavuika='if .mavuika.fightingspirit>=100 { mavuika burst; } '+e('mavuika','skill,dash')
const furina=e('furina','skill,dash')+q('furina')
const emilie='if .emilie.burst.ready { emilie burst; } else { '+e('emilie')+'} '
const xiangling=q('xiangling')+e('xiangling')
const thoma=e('thoma')+q('thoma')
const endB=e('bennett')+benFill+'delay(115); '
const endXL=e('bennett')+'xiangling attack:2; delay(115); '

// N2E with a real N3 if points lag. No preset points, invented particles, or
// unbounded while-loop. The simulator supplies Blind Spot and A1 generation.
const shoot=(clockwise,n=1)=>act('kinich','attack'+(clockwise?'[direction=1]':'')+(n>1?':'+n:''))
const cannon=(i,guardExpiry)=>'if '+night+' { '+shoot(i%2,2)+
 'if '+night+' && '+points+'<20 { wait(18); } '+
 'if '+night+' && '+points+'<20 { '+shoot(!(i%2))+' wait(18); } '+
 // The selected Dehya/Furina script can queue a fifth cannon at stance
 // expiry. Both Loop Shot cancels into skill are 33 frames; never queue an
 // E there if it would wait out of stance and become a fresh skill.
 'if '+night+' && '+points+'>=20'+(guardExpiry?' && .kinich.nightsoul.duration>33':'')+' { kinich skill[hold=1]; } '+
 (i===0?'if '+night+' && .kinich.burst.ready { kinich burst; } ':'')+'} '
const carryWindow=guardExpiry=>(guardExpiry
 // Dehya/Furina: let the engine wait for real E readiness. Bounded probes
 // can skip the entire Kinich window; no prefilled particles/energy/damage.
 ? 'if !'+night
 : 'if !.kinich.skill.ready { delay(90); } if !.kinich.skill.ready { delay(90); } if .kinich.skill.ready && !'+night
 )+' { kinich skill[hold=1]; wait(18); '+
 Array.from({length:5},(_,i)=>cannon(i,guardExpiry)).join('')+'} '

const profiles=[
 // Sacrificial's real skill reset can give Xingqiu a second skill.
 ['thoma-xingqiu',['Thoma','Xingqiu','Bennett'],'Тома и Син Цю',guide,
  q('kinich')+e('xingqiu','skill,dash')+q('xingqiu')+e('xingqiu','skill,dash,attack:2')+act('xingqiu','attack')+thoma+act('thoma','attack')+bennett,
  e('bennett')+act('thoma','attack:2')+'delay(115); ',{Thoma:.5,Xingqiu:.5}],
 // Catch Bennett's particles on Xiangling before checking her burst.
 ['xiangling-zhongli',['Xiangling','Zhongli','Bennett'],'Горение с Сян Лин и Чжун Ли',guide,
  e('zhongli','skill[hold=1],dash')+q('bennett')+e('bennett')+'if !.xiangling.burst.ready { xiangling attack:3; } '+xiangling,
  endXL,{Xiangling:.5}],
 ['dehya-furina',['Dehya','Furina','Bennett'],'Дэхья и Фурина',guide,furina+dehya+bennett,endB,{}],
 ['xiangling-furina',['Xiangling','Furina','Bennett'],'Сян Лин и Фурина',guide,furina+bennett+xiangling,endXL,{Xiangling:.5}],
 ['durin-nicole',['Durin','Nicole','Bennett'],'Дурин и Николь','https://db.kqm.gg/db/MfdfGmN8pwKG',
  e('nicole')+q('nicole')+e('durin','skill:2')+q('durin')+bennett,endB,{Durin:.5}],
 ['emilie-durin',['Emilie','Durin','Bennett'],'Эмилия и Дурин','https://keqingmains.com/q/durin-quickguide/',
  emilie+e('durin','skill:2')+q('durin')+e('bennett')+q('bennett')+benFill,endB,{Durin:1}],
 ['emilie-dehya',['Emilie','Dehya','Bennett'],'Эмилия и Дэхья',guide,emilie+dehya+bennett,endB,{}],
 ['emilie-mavuika',['Emilie','Mavuika','Bennett'],'Эмилия и Мавуика',guide,emilie+mavuika+bennett,endB,{}],
 // KQM's non-Bennett support order. If Q is not ready after E N1, keep Iansan
 // active to catch her actual particles (confirmed with the paired engine trace).
 // Tap E before Q gives off-field Pyro even without enough Fighting Spirit.
 ['emilie-iansan-mavuika',['Emilie','Iansan','Mavuika'],'Эмилия, Иансан и Мавуика без Беннета',guide,
  emilie+e('iansan','skill,attack')+'if !.iansan.burst.ready { wait(65); } '+q('iansan')+e('mavuika')+'if .mavuika.fightingspirit>=100 { mavuika burst; } ',
  'delay(115); ',{Iansan:1}],
 ['thoma-xiangling',['Thoma','Xiangling','Bennett'],'Горение с Томой и Сян Лин','https://db.kqm.gg/db/m9cfHhJBdGwC',
  thoma+bennett+xiangling,endXL,{Thoma:.5,Xiangling:.5}],
]
const characterKey=row=>typeof row==='string'?row:row?.key
export function kinichAuthoredRosters(carry,characters){
 if(carry!=='Kinich')return []
 const owned=Array.isArray(characters)?new Set(characters.map(characterKey)):null
 return profiles.filter(([,allies])=>!owned||['Kinich',...allies].every(k=>owned.has(k)))
   .map(([,allies,,source])=>({members:['Kinich',...allies],role:'main',source,sourceProfiles:1}))
}
export function kinichAuthoredRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||members[0]!=='Kinich')return []
 const p=profiles.find(([,allies])=>allies.every(k=>members.includes(k)))
 if(!p||Array.isArray(inventory?.characters)&&!members.every(k=>inventory.characters.some(row=>characterKey(row)===k)))return []
 const [id,allies,label,source,prep,finish,requiredBursts]=p
 return [{id:'generated-kinich-cannon-'+id,kind:'generated',carryRole:'main',
   members:['Kinich',...allies],active:'kinich',label:'Кинич: '+label,source,distance:2.4,
   body:prep+carryWindow(id==='dehya-furina')+finish,requiredBursts:{...requiredBursts},
   description:'E, 2–3 выстрела по кругу и залп при 20 очках Ночного духа. Q Кинича по готовности.',
   steps:[...allies.map(character=>({character,actions:'Подготовка и баффы'})),
    {character:'Kinich',actions:'E → N2–N3 → залп при 20 очках; Q при готовности'}],
 }]
}
