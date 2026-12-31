// Full release party, order, and C0 on-field sequence: Mobalytics Vesna/Odette
// Dec 18, 2026; KQM TCL Anastasya distinguishes auto Triumph on returning
// from an ordinary second E. The specialized C6 sequence with/without Q is
// independently demonstrated/described by players, not extrapolated from C0:
// https://www.reddit.com/r/VesnaMainsGI/comments/1wyeb6e/how_does_c6_change_her_combos/
export const vesnaN3cId='vesna-queen-odette-vodyanitsa-n3c-7-3'
export const vesnaN3cGuide='https://mobalytics.gg/genshin-impact/characters/vesna-build-guide'
const n3='vesna attack:3,charge,skill; '
const ordinary='vesna skill:3; if .vesna.cons>=1 { vesna skill; } if .vesna.burst.ready { vesna burst,skill; } else { '+n3+'} '+n3+n3
const c6='vesna skill; if .vesna.burst.ready { vesna attack,charge,skill; vesna attack,charge,burst,skill,skill; vesna attack,skill,attack,skill,attack,skill,attack; } else { vesna skill:3; vesna attack,attack,charge,skill,attack,attack,charge,skill,attack,attack,charge,skill,attack; }'
export const vesnaN3cBody='vodyanitsa skill; odette skill:2; anastasya skill,burst; if .vesna.cons>=6 { '+c6+' } else { '+ordinary+'}'
export const vesnaN3cRow=Object.freeze({
 id:vesnaN3cId,carry:'Vesna',members:['Vesna','Anastasya','Odette','Vodyanitsa'],active:'vodyanitsa',role:'main',distance:2.1,gearCoverage:'all-drafts',settleFrames:180,
 link:vesnaN3cGuide,author:'Mobalytics · Vesna/Odette; KQM TCL; VesnaMains (комбо C6)',title:'Весна без Q Водяницы: N3C и отдельная серия на C6',
 body:vesnaN3cBody,requiredBursts:{Anastasya:1},
 moves:[['Vodyanitsa','Только E.'],['Odette','E и усиленная E.'],['Anastasya','Короткая E и Q (Любовь). При повторном выходе Триумф срабатывает автоматически.'],['Vesna','До C6: войти в стойку, выполнить два первых усиленных E. Для третьего уровня меча использовать готовую Q или три обычных и заряженную; на C1 доступен ещё один бесплатный E. На C6: отдельные серии с готовой Q и без неё, четыре особых удара Преображения за окно.']],
 description:'Отличается от варианта GameWith: Одетта выходит до Царицы, Водянице не требуется Q. У Царицы точно одна Q каждый круг. Весна использует Q по готовности; рейтинг требует все финальные удары третьего уровня, а на C6 и все четыре Преображения. Последние три секунды нужны для уже созданного вихря и входят во время расчёта. Результат симуляции, не замер в игре.'
})
const id='source-'+vesnaN3cId
export const hasVesnaN3c=p=>p?.id===id||p?.baseId===id
export const checksVesnaN3c=(p,body)=>hasVesnaN3c(p)&&body?.trim()===vesnaN3cBody
export function provesVesnaN3c(stats,members,rounds,c){
 if(!Number.isInteger(rounds)||rounds<2||!Number.isInteger(c)||c<0||c>6)return false
 const caster=(k,ability,n)=>{const v=stats?.source_damage_instances?.[members.indexOf(k)]?.sources?.[ability];return v?.min===n&&v?.max===n}
 const v=(ability,n)=>caster('Vesna',ability,n)
 return v('The Art of Victory',rounds)&&v('Windborne Sword Lv1',rounds)&&v('Windborne Sword Lv2',rounds)&&v('Windborne Sword Lv3 Final Hit (Stellar Swirl)',rounds*(c===0?3:4))&&(c!==6||v('Transpose Spirit Blade (C6) (Stellar Swirl)',rounds*4))&&caster('Anastasya','Palestar Edict: Triumph (Stellar Swirl)',rounds-1)
}
