// Exact KQM Diona Quick Guide, 7.1, Sample Rotation (Odette):
// https://keqingmains.com/q/diona-quickguide/
// Personal combo C0 3[C E] (Q), Q can cast between charged attacks:
// https://keqingmains.com/q/sandrone-quickguide/#Combos
// Prydwen Dec28 confirms quartet but uses tap E and terminal Q, a separate rotation.
export const sandDionaGuide='https://keqingmains.com/q/diona-quickguide/'
export const sandDionaId='sandrone-yae-odette-diona-hold-kqm-7-3'
export const sandDionaBody='yaemiko skill:3; odette skill:2; diona skill[hold=1],burst; sandrone charge[beams=3],skill; if .sandrone.burst.ready { sandrone burst; } sandrone charge[beams=3],skill,charge[beams=3],skill;'
export const sandDionaRow=Object.freeze({
 id:sandDionaId,carry:'Sandrone',role:'main',members:['Sandrone','YaeMiko','Odette','Diona'],active:'yaemiko',distance:2.4,
 body:sandDionaBody,link:sandDionaGuide,author:'KQM · Diona/Sandrone, 7.1; Prydwen · 28.12.2026 (состав)',
 title:'Сандроне: Яэ Мико, Одетта, Диона C6 — удержание E',
 requiredBursts:{Diona:1},requiresConstellations:{Diona:6},gearCoverage:'all-drafts',settleFrames:49,
 moves:[['YaeMiko','Три E'],['Odette','Обычная и усиленная E'],['Diona','Удержание E, затем Q'],['Sandrone','Полная заряженная до третьего луча и E. Q по готовности. Затем дважды: три луча и E.']],
 description:'Порядок из KQM Diona, личное комбо из KQM Sandrone. Удержание E Дионы, Q Дионы каждый круг. Q Сандроне используется в первом окне только при готовности, не гарантируется каждый круг. Prydwen подтверждает состав в 7.3, но предлагает короткую E и Q в конце; этот вариант не смешивается с ней. Для баффов Дионы требуется C6 и Откровение ведьм; уровень и экипировка рассчитываются по импорту.'
})
export const checksSandDiona=(p,b,m=p?.members)=>[p?.id,p?.baseId].includes('source-'+sandDionaId)&&b?.trim()===sandDionaBody&&m?.length===4&&m[0]==='Sandrone'&&sandDionaRow.members.every(k=>m.includes(k))
export function provesSandDiona(stats,members,n){
 if(!Number.isInteger(n)||n<2)return false
 const i=members.indexOf('Sandrone'),a=stats?.character_actions?.[i]?.sources,h=stats?.source_damage_instances?.[i]?.sources,d=stats?.source_damage_instances?.[members.indexOf('Diona')]?.sources
 if(a?.charge?.min!==3*n||a?.charge?.max!==3*n||h?.['Condensed Beam (Stellar-Conduct)']?.min!==9*n||h?.['Condensed Beam (Stellar-Conduct)']?.max!==9*n||d?.['Icy Paw']?.min!==5*n||d?.['Icy Paw']?.max!==5*n||d?.['Signature Mix (Initial)']?.min!==n||d?.['Signature Mix (Initial)']?.max!==n)return false
 const zero={min:0,max:0,mean:0},q=a.burst??zero,ray=h?.['Convective Inhibition Ray (Stellar-Conduct)']??zero
 return [q.min,q.max,q.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&q.min>=0&&q.max<=n&&q.min===ray.min&&q.max===ray.max&&Math.abs(q.mean-ray.mean)<1e-8
}
