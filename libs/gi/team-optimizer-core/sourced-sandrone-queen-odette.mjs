// Mobalytics Dec 22, 7.3 premium family explicitly allows Sandrone/Odette
// plus Yae and Anastasya. This is the published Danica order adapted to the
// alternative Yae slot using KQM Yae three Skills; not a literal named script.
export const sandQueenOdetteGuide='https://mobalytics.gg/genshin-impact/teams/sandrone-sc'
export const sandQueenOdetteIds=['sandrone-queen-odette-required','sandrone-queen-odette-ready']
const members=['Sandrone','YaeMiko','Anastasya','Odette']
const opener='yaemiko skill:3; anastasya skill,burst; odette skill:2; '
const short='sandrone charge[beams=3],skill,charge[beams=3],skill,charge[beams=3],skill; ',long='sandrone charge[beams=6],skill,charge[beams=6],skill; '
const body=required=>{
 const q=required?'sandrone burst; ':'if .sandrone.burst.ready { sandrone burst; } '
 return opener+'if .sandrone.cons==0 { '+short+q+' } else { '+long+q+' } anastasya swap;'
}
const description='Mobalytics 7.3 прямо допускает в премиальном отряде Сандроне и Одетты одновременно Яэ и Царицу. Это адаптация порядка гайда с Даникой: вместо неё Яэ EEE по KQM, затем Царица E Q в Любви, Одетта два E и Сандроне три короткие серии на C0 или две длинные на C1+. Q Сандроне в конце, обязательна или по готовности; возврат Царицы после снятия печати даёт автоматический Триумф. В отряде нет лечения или щита: прерывания и входящий урон могут снижать реальный DPS. Расчёт предполагает завершённое задание Witch’s Revelation у Яэ Мико; GOOD не содержит состояние этого задания. Тайминги оценочные, DPS — результат симуляции.'
const row=(required,i)=>({
 id:sandQueenOdetteIds[i],carry:'Sandrone',members,role:'main',active:'yaemiko',body:body(required),distance:2.1,settleFrames:78,
 requiredBursts:{Anastasya:1,...(required?{Sandrone:1}:{})},gearCoverage:'all-drafts',
 link:sandQueenOdetteGuide,author:'Mobalytics · talah (Dec 22, 7.3), KQM Sandrone/Yae; GameWith · Love return',
 title:'Сандроне: Яэ, Царица (Любовь) и Одетта — '+(required?'Q в конце каждого круга':'Q в конце по готовности'),description,
 moves:[['YaeMiko','EEE'],['Anastasya','Короткая E и Q: Любовь вне поля'],['Odette','E и усиленная E'],['Sandrone','C0: 3 короткие серии; C1+: 2 длинные серии; Q '+(required?'в конце.':'в конце по готовности.')],['Anastasya','Вернуться после снятия печати: Триумф срабатывает автоматически.']]
})
export const sandQueenOdetteRows=Object.freeze([row(true,0),row(false,1)])
export function sandQueenOdetteGate(profile,script,team,constellation){
 const r=sandQueenOdetteRows.find(row=>[profile?.id,profile?.baseId].includes('source-'+row.id)&&script?.trim()===row.body.trim())
 if(!r||team?.length!==4||!members.every(k=>team.includes(k))||!Number.isInteger(constellation)||constellation<0||constellation>6)return undefined
 return {long:constellation>0,required:!!r.requiredBursts.Sandrone}
}
export function provesSandQueenOdette(stats,team,rounds,gate){
 if(!gate||!Number.isInteger(rounds)||rounds<2||team?.length!==4||!members.every(k=>team.includes(k)))return false
 const acts=k=>stats?.character_actions?.[team.indexOf(k)]?.sources,hits=k=>stats?.source_damage_instances?.[team.indexOf(k)]?.sources
 const exact=(x,n)=>x?.min===n&&x.max===n&&x.mean===n,zero={min:0,max:0,mean:0}
 const s=acts('Sandrone'),y=acts('YaeMiko'),q=acts('Anastasya'),od=acts('Odette'),beam=hits('Sandrone'),queen=hits('Anastasya'),coda=hits('Odette')
 const ca=(gate.long?2:3)*rounds,sc=(gate.long?12:9)*rounds
 if(!exact(s?.charge,ca)||!exact(s?.skill,ca)||!exact(beam?.['Condensed Beam (Stellar-Conduct)'],sc)||!exact(beam?.['Condensed Beam']??zero,0)||!exact(y?.skill,3*rounds)||!exact(q?.skill,rounds)||!exact(q?.burst,rounds)||!exact(od?.skill,2*rounds)||!exact(coda?.['Adagio: Phantom Night Dancers'],rounds)||!exact(coda?.["Coda at Dawn's Tolling"],3*rounds)||!exact(coda?.["Coda at Dawn's Tolling (Stellar-Conduct)"],rounds)||!exact(queen?.['Palestar Edict: Triumph (Stellar-Conduct)'],rounds))return false
 const paid=s?.burst??zero,ray=beam?.['Convective Inhibition Ray (Stellar-Conduct)']??zero
 if(gate.required)return exact(paid,rounds)&&exact(ray,rounds)
 return [paid.min,paid.max,paid.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&paid.min>=0&&paid.max<=rounds&&paid.min===ray.min&&paid.max===ray.max&&Math.abs(paid.mean-ray.mean)<1e-8
}
