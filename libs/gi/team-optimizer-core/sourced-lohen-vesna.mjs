// Source-guided team order; all resource and reaction decisions stay native.
const action=(name,combo)=>name+' '+combo+'; '
const ready=(name,kind,combo=kind)=>'if .'+name+'.'+kind+'.ready { '+action(name,combo)+'} '
const e=(name,combo)=>ready(name,'skill',combo)
const q=name=>ready(name,'burst')
const waitReady=(name,frames)=>frames.map(f=>'if !.'+name+'.skill.ready { wait('+f+'); } ').join('')
const lohenGuide='https://keqingmains.com/q/lohen-quickguide/#Freeze__Mono_Cryo'
const vesnaTeam='https://keqingmains.com/q/vodyanitsa-quickguide/#Stellar_Swirl_Teams'
const row=(id,members,active,link,author,title,body,moves)=>({
 id,carry:members[0],role:'main',members,active,link,author,title,body,moves,distance:2.4,
})

// KQM: Mona triggers Hexerei, so use the source's standard Masterstroke sequence,
// with actual .skill.ready on the enhanced E and optional Q in its place.
const n1c=action('lohen','attack,charge')
const lohenCombo='if .lohen.skill.ready { lohen skill; '+n1c.repeat(2)
 +'if .lohen.burst.ready { lohen burst; } else { '+e('lohen')+'} '
 +n1c.repeat(4)+e('lohen')+n1c.repeat(5)+e('lohen')+'} delay(75); '
const lohenFreeze=waitReady('furina',[70,90,120,120])
 +e('furina','skill,dash')+action('furina','attack')+q('furina')
 +e('escoffier')+q('escoffier')+e('mona')+q('mona')+action('mona','attack')+lohenCombo

// KQM team order (including alternating Odette Q and Cryo Traveler's non-opener
// N1C), plus the author-tested personal Vesna series:
// https://www.icy-veins.com/genshin-impact/vesna-guide-best-builds
const vPair=action('vesna','attack,charge,attack,charge')
const vesnaStance='if .vesna.skill.ready { vesna skill:3; '
 +'if .vesna.burst.ready { vesna burst,skill; } else { '+vPair+e('vesna')+'} '
 +vPair+e('vesna')+vPair+e('vesna')+'} delay(90); '
const stellarSwirl=waitReady('odette',[70,90,120])
 +'if (i==1 || i==3 || i==5) && .odette.burst.ready { odette burst; '+e('odette')+'} else { '+e('odette','skill:2')+'} '
 +e('travelercryo')+'if i>0 { travelercryo attack,charge; } '+q('travelercryo')
 +e('vodyanitsa')+vesnaStance

export const lohenVesnaSourceRows=Object.freeze([
 row('guide-lohen-furina-escoffier-mona','Lohen Furina Escoffier Mona'.split(' '),'furina',lohenGuide,'KQM — адаптация','Заморозка Лоэна: Фурина, Эскофье и Мона',lohenFreeze,[
  ['Furina','E → рывок → N1 → Q по готовности'],['Escoffier','E → Q по готовности'],
  ['Mona','E → Q по готовности → N1'],['Lohen','E → две N1C → Q или усиленное E → 4 N1C → E → 5 N1C → E'],
 ]),
 row('guide-vesna-odette-travelercryo-vodyanitsa','Vesna Odette TravelerCryo Vodyanitsa'.split(' '),'odette',vesnaTeam,'KQM и Icy Veins — адаптация','Звёздное рассеивание Весны: Одетта, Крио Путешественник и Водяница',stellarSwirl,[
  ['Odette','Два E; каждый чётный круг Q вместо первого E, если готов'],
  ['TravelerCryo','E → N1C (кроме первого круга) → Q по готовности'],
  ['Vodyanitsa','E непосредственно перед Весной'],
  ['Vesna','E → два усиленных E → Q и E по готовности → серии N1C для накопления ресурса и усиленных E'],
 ]),
])
