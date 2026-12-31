import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const dict=await readFile(new URL('../../team-optimizer/i18n-app-results.js',import.meta.url),'utf8')
const fragment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const members=['SangonomiyaKokomi','Furina','Fischl','Durin'],inv={weapons:[],artifacts:[]}
function row(other=true){
 const memberDps=other?{SangonomiyaKokomi:7915,Furina:8000,Fischl:9315,Durin:12942}:{SangonomiyaKokomi:13000,Furina:8000,Fischl:9000,Durin:8000}
 return {members,...(other?{rankedCarryRole:'other',highestDpsCharacter:'Durin',highestCharacterDps:12942,selectedCharacterDps:7915}:{}),
  assignments:{},simulation:{supported:true,method:'gcsim',iterations:96,dps:Object.values(memberDps).reduce((s,n)=>s+n,0),rounds:2,memberDps,cumulativePeak:{dps:42000,atSeconds:15}}}
}
const h=vm.createContext({fmt:(n,d=0)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d,useGrouping:false}),list:x=>Array.isArray(x)?x:[],window:{}})
vm.runInContext([fragment('const statNames =','const searchNameOf='),fragment('const teamInventoryBounds=','function finishTeamRunStatus('),fragment('const teamCopyIdLike','function teamCopyControl'),'this.copy=teamCopyLoadout;'].join('\n'),h);vm.runInContext(dict,h)
test('copied loadout from alternative-carry tab includes actual damage leader, selected hero, both total DPS metrics, and personal dps',()=>{
 const r=row(),before=JSON.stringify(r),text=h.copy(r,members,inv)
 assert.match(text,/Другой герой наносит больше урона/)
 assert.match(text,/Лидер урона: Дурин · 12942 DPS/)
 assert.match(text,/Выбранный герой: Кокоми · 7915 DPS/)
 assert.match(text,/Симуляция: средний 38172 DPS · пик 42000 DPS/)
 assert.match(text,/Кокоми\nЛичный DPS: 7915/)
 assert.match(text,/Дурин\nЛичный DPS: 12942/)
 assert.equal(JSON.stringify(r),before)
 const patterns=h.window.GO_I18N_DICTIONARIES[0].patterns
 for(const [line,expected] of [['Лидер урона: Дурин · 12942 DPS','Damage leader: Дурин · 12942 DPS'],['Выбранный герой: Кокоми · 7915 DPS','Selected character: Кокоми · 7915 DPS']]){
  const rule=patterns.find(([p])=>p.test(line));assert.ok(rule);assert.equal(line.replace(...rule),expected)
 }
})
test('main role or invalid off-role marker never invents damage leader; personal native DPS is still shown',()=>{
 for(const r of [row(false),{...row(),highestDpsCharacter:'Fischl'}]){
  const text=h.copy(r,members,inv);assert.doesNotMatch(text,/Другой герой наносит больше урона|Лидер урона:/)
  assert.match(text,/Личный DPS: /)
 }
})
