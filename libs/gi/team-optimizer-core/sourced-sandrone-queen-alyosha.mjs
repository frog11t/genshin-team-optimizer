// GameWith 7.3 Sandrone premium Stellar-Conduct sample lists Anastasya
// as an explicit replacement for Odette in Love. Yae guide specifies a
// return after the Seal breaks; KQM explains C0/C1+ beam count and Q-ready.
export const sandQueenAlyoshaIds=['sandrone-queen-alyosha-required','sandrone-queen-alyosha-ready']
const members=['Sandrone','YaeMiko','Anastasya','Alyosha']
const opener='yaemiko skill:3; anastasya skill,burst; alyosha skill,burst; '
const short='sandrone charge[beams=3],skill',long='sandrone charge[beams=6],skill'
const body=required=>{
 const q=required?'sandrone burst; ':'if .sandrone.burst.ready { sandrone burst; } '
 return opener+'if .sandrone.cons==0 { '+short+'; '+q+short+',charge[beams=3],skill; } else { '+long+'; '+q+long+'; } anastasya swap;'
}
const description='GameWith 7.3 прямо допускает Царицу в Любви вместо Одетты в премиальном отряде Сандроне. Яэ EEE, Царица E Q, Алёша E Q, Сандроне три короткие серии на C0 или две длинные на C1+ по KQM; между первой и следующей серией Q Сандроне обязательна или используется по готовности. Возврат Царицы после снятия печати даёт автоматический Триумф. Q Царицы и Алёши обязательны. Расчёт предполагает завершённое задание Witch’s Revelation у Яэ Мико; GOOD не содержит состояние этого задания. Тайминги оценочные, а DPS — результат симуляции.'
const row=(required,i)=>({
 id:sandQueenAlyoshaIds[i],carry:'Sandrone',members,role:'main',active:'yaemiko',body:body(required),distance:2.1,settleFrames:78,
 requiredBursts:{Anastasya:1,Alyosha:1,...(required?{Sandrone:1}:{})},gearCoverage:'all-drafts',
 link:'https://gamewith.net/genshin-impact/article/show/76359',author:'GameWith 7.3 · Sandrone / Yae Miko; KQM · Sandrone',
 title:'Сандроне: Яэ, Царица (Любовь) и Алёша — '+(required?'Q в каждом круге':'Q по готовности'),
 description,
 moves:[['YaeMiko','EEE'],['Anastasya','Короткая E и Q: Любовь вне поля'],['Alyosha','E и Q'],['Sandrone','C0: 3 короткие серии; C1+: 2 длинные серии; Q '+(required?'между сериями.':'между сериями по готовности.')],['Anastasya','Вернуться после снятия печати: Триумф срабатывает автоматически.']]
})
export const sandQueenAlyoshaRows=Object.freeze([row(true,0),row(false,1)])
export function sandQueenAlyoshaGate(profile,script,team,constellation){
 const r=sandQueenAlyoshaRows.find(row=>[profile?.id,profile?.baseId].includes('source-'+row.id)&&script?.trim()===row.body.trim())
 if(!r||team?.length!==4||!members.every(k=>team.includes(k))||!Number.isInteger(constellation)||constellation<0||constellation>6)return undefined
 return {long:constellation>0,required:!!r.requiredBursts.Sandrone}
}
export function provesSandQueenAlyosha(stats,team,rounds,gate){
 if(!gate||!Number.isInteger(rounds)||rounds<2||team?.length!==4||!members.every(k=>team.includes(k)))return false
 const acts=k=>stats?.character_actions?.[team.indexOf(k)]?.sources,hits=k=>stats?.source_damage_instances?.[team.indexOf(k)]?.sources
 const exact=(x,n)=>x?.min===n&&x.max===n&&x.mean===n,zero={min:0,max:0,mean:0}
 const s=acts('Sandrone'),y=acts('YaeMiko'),q=acts('Anastasya'),a=acts('Alyosha'),beam=hits('Sandrone'),queen=hits('Anastasya')
 const ca=(gate.long?2:3)*rounds,sc=(gate.long?12:9)*rounds
 if(!exact(s?.charge,ca)||!exact(s?.skill,ca)||!exact(beam?.['Condensed Beam (Stellar-Conduct)'],sc)||!exact(beam?.['Condensed Beam']??zero,0)||!exact(y?.skill,3*rounds)||!exact(q?.skill,rounds)||!exact(q?.burst,rounds)||!exact(a?.skill,rounds)||!exact(a?.burst,rounds)||!exact(queen?.['Palestar Edict: Triumph (Stellar-Conduct)'],rounds))return false
 const paid=s?.burst??zero,ray=beam?.['Convective Inhibition Ray (Stellar-Conduct)']??zero
 if(gate.required)return exact(paid,rounds)&&exact(ray,rounds)
 return [paid.min,paid.max,paid.mean,ray.min,ray.max,ray.mean].every(Number.isFinite)&&paid.min>=0&&paid.max<=rounds&&paid.min===ray.min&&paid.max===ray.max&&Math.abs(paid.mean-ray.mean)<1e-8
}
