// KQM Escoffier guide, Version 7.1 ("Nicole" sample team); Sandrone guide's
// default C0 and C1+ combo, including optional Q between or after CA windows.
// The actual equipment, RNG, energy and animation timings are simulated.
export const sandEscoNicoleGuide='https://keqingmains.com/q/escoffier-quickguide/'
export const sandEscoNicoleIds=['sandrone-esco-nicole-e-mid','sandrone-esco-nicole-e-end','sandrone-esco-nicole-q-mid','sandrone-esco-nicole-q-end']
const team=['Sandrone','YaeMiko','Escoffier','Nicole']
const b='if .sandrone.burst.ready { sandrone burst; } '
const short='sandrone charge[beams=3],skill',long='sandrone charge[beams=6],skill'
const opener='nicole skill; yaemiko skill:3; '
const esco='escoffier skill; ',escoQ='if .escoffier.burst.ready { escoffier burst; } '+esco
const body=(q,mid)=>{
 const shortBody=mid?short+'; '+b+short+',charge[beams=3],skill;':short+',charge[beams=3],skill,charge[beams=3],skill; '+b
 const longBody=mid?long+'; '+b+long+';':long+',charge[beams=6],skill; '+b
 return opener+(q?escoQ:esco)+'if .sandrone.cons==0 { '+shortBody+' } else { '+longBody+' }'
}
const desc='Порядок по гайду KQM: Николь E, Яэ EEE, Эскофье E (или Q перед E для лечения или оружия «Симфонист ароматов»). Сандроне на C0 выполняет три короткие серии по три луча, на C1+ две длинные по шесть. Q Сандроне по готовности. Кадры оценочные; без Q Эскофье первый луч в тесте наносил обычный Крио урон, остальные — урон Звёздной сверхпроводимости. Расчёт предполагает завершённое задание Witch’s Revelation у Яэ Мико; GOOD не содержит состояние этого задания.'
const row=(id,q,mid)=>({
 id,carry:'Sandrone',members:team,role:'main',active:'nicole',body:body(q,mid),distance:2.4,settleFrames:78,requiredBursts:{},gearCoverage:'all-drafts',
 link:sandEscoNicoleGuide,author:'KQM · Escoffier / Sandrone',
 title:'Сандроне: Николь, Яэ и Эскофье — '+(q?'Q Эскофье по готовности, ':'без Q Эскофье, ')+(mid?'Q Сандроне между сериями':'Q Сандроне в конце'),
 moves:[['Nicole','E'],['YaeMiko','EEE'],['Escoffier',q?'Q по готовности, затем E':'E'],['Sandrone','C0: 3 короткие серии; C1+: 2 длинные серии; Q по готовности '+(mid?'между сериями.':'в конце.')]],
 description:desc
})
export const sandEscoNicoleRows=Object.freeze([row(sandEscoNicoleIds[0],false,true),row(sandEscoNicoleIds[1],false,false),row(sandEscoNicoleIds[2],true,true),row(sandEscoNicoleIds[3],true,false)])
export const checksSandEscoNicole=(p,script)=>sandEscoNicoleRows.some(r=>[p?.id,p?.baseId].includes('source-'+r.id)&&script?.trim()===r.body.trim())
export function provesSandEscoNicole(stats,members,rounds){
 const i=members.indexOf('Sandrone'),hits=stats?.source_damage_instances?.[i]?.sources,actions=stats?.character_actions?.[i]?.sources
 if(i<0||!Number.isInteger(rounds)||rounds<2||!actions||!hits)return false
 const charge=actions.charge,exact=(o,n)=>o?.min===n&&o.max===n&&o.mean===n
 const short=exact(charge,3*rounds),long=exact(charge,2*rounds)
 if(!short&&!long)return false
 const zero={min:0,max:0,mean:0},count=short?9*rounds:12*rounds,converted=hits['Condensed Beam (Stellar-Conduct)'],ordinary=hits['Condensed Beam']??zero
 // Exact full CA sequences, with at most one ordinary Cryo beam when the
 // first enemy aura is established. Do not relabel that hit as Stellar.
 if(!(exact(converted,count)&&exact(ordinary,0)||exact(converted,count-1)&&exact(ordinary,1)))return false
 const q=actions.burst??zero,ray=hits['Convective Inhibition Ray (Stellar-Conduct)']??zero
 return [q.min,q.max,q.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&q.min>=0&&q.max<=rounds&&q.min===ray.min&&q.max===ray.max&&Math.abs(q.mean-ray.mean)<1e-8
}

export function provesSandEscoNicoleOpening(logs,members,rounds){
 const i=members.indexOf('Sandrone')
 const beams=Array.isArray(logs)?logs.filter(e=>e?.event==='damage'&&e.char_index===i&&(e.msg==='Condensed Beam'||e.msg==='Condensed Beam (Stellar-Conduct)')):[]
 if(i<0||!Number.isInteger(rounds)||rounds<2||![9*rounds,12*rounds].includes(beams.length))return false
 return beams.every((e,j)=>e.msg==='Condensed Beam (Stellar-Conduct)'||j===0)
}
