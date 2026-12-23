const profiles={
 Amber:{url:'https://keqingmains.com/q/amber-quickguide/#Melt_Teams',list:[
  ['Amber','Citlali','Xilonen','Bennett'],
  ['Amber','Rosaria','Zhongli','Bennett'],
  ['Amber','Citlali','Sucrose','Bennett'],
 ]},
 Aloy:{url:'https://keqingmains.com/q/aloy-quickguide/#Reverse_Melt_Teambuilding',list:[
  ['Aloy','Bennett','KaedeharaKazuha','Xiangling'],
  ['Aloy','Bennett','Sucrose','Xiangling'],
  ['Aloy','Bennett','Jean','Rosaria'],
  ['Aloy','Bennett','KaedeharaKazuha','Thoma'],
 ]},
}
const ready=(n,a,act=a)=>'if .'+n+'.'+a+'.ready { '+n+' '+act+'; } ';
const E=(n,act='skill')=>ready(n,'skill',act);
const Q=n=>ready(n,'burst');
const EQ=n=>E(n)+Q(n);
export const bowPersonalCarries=Object.freeze(Object.keys(profiles))
export function bowPersonalRosters(carry) {
 const p=profiles[carry]
 return p?p.list.map(members=>({members:[...members],source:p.url,role:'main'})):[]
}
export function bowPersonalRotations(inventory,members) {
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4)return [];
 const c=members[0],p=profiles[c];
 const team=p?.list.find(r=>r.every(k=>members.includes(k)));
 if(!team||Array.isArray(inventory?.characters)&&team.some(k=>!inventory.characters.some(x=>x?.key===k)))return [];
 const profile=(id,label,active,body)=>({id:'generated-'+c.toLowerCase()+'-personal-'+id,label,active,body,
  members:[...team],kind:'generated',carryRole:'main',source:p.url,distance:2.4});
 if(c==='Amber'){
  const key=team.slice(1,3).join('-').toLowerCase();
  const prefix=members.includes('Xilonen')?E('bennett')+E('xilonen','skill,attack:2')+Q('bennett')+EQ('citlali'):
   members.includes('Zhongli')?E('zhongli','skill[hold=1]')+EQ('bennett')+EQ('rosaria'):
   EQ('bennett')+Q('amber')+E('sucrose')+EQ('citlali');
  const a=members.includes('Zhongli')?'zhongli':'bennett';
  const shots=[
   profile(key+'-six','Эмбер: 6 заряженных выстрелов',a,prefix+'amber aim:6; delay(80); '),
   profile(key+'-five','Эмбер: 5 заряженных выстрелов',a,prefix+'amber aim:5; delay(130); '),
  ];
  return shots;
 }
 const key=team.slice(2).join('-').toLowerCase();
 const a=members.includes('KaedeharaKazuha')?'kazuha':members.includes('Jean')?'jean':'sucrose';
 const pyro=members.includes('Xiangling')?EQ('xiangling'):members.includes('Thoma')?EQ('thoma'):EQ('rosaria');
 // Skill first, then a genuine grouper and on-field Aloy window. We use
 // simulator defaults for bomblets, not chosen Coil stacks or headshots.
 const group=E(a,a==='kazuha'?'skill[hold=1],high_plunge':a==='jean'?'skill[hold=1]':'skill');
 const setup=EQ('bennett')+pyro+E('aloy')+group+Q(a);
 return [
  profile(key+'-burst-first','Элой: навык, взрыв стихии и прицельные выстрелы','bennett',
    setup+Q('aloy')+'aloy aim:3; '+E('bennett')+'aloy aim; '+Q('aloy')+'delay(80); '),
  profile(key+'-normals','Элой: навык, N4 и взрыв стихии','bennett',
    setup+'aloy attack:4; '+Q('aloy')+'aloy aim:3; '+E('bennett')+'aloy aim; '+Q('aloy')+'delay(40); '),
 ];
}
