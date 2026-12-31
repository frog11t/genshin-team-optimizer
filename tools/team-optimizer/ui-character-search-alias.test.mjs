import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8'),dict=await readFile(new URL('../../team-optimizer/i18n-game.js',import.meta.url),'utf8')
const fragment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
class E{constructor(tag,text){this.tag=tag;this.text=text;this.children=[];this.dataset={};this.attrs={};this.scrollTop=0}
 append(...nodes){this.children.push(...nodes)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}get childElementCount(){return this.children.length}}
const h=vm.createContext({window:{},el:(...args)=>new E(...args),portrait:k=>new E('span',k)})
vm.runInContext(dict,h)
const exact=h.window.GO_I18N_DICTIONARIES[0].exact
h.GO_TEAM_I18N={toEnglish:k=>exact[k]??k}
vm.runInContext([fragment('const statNames =','const iconMap='),fragment('const folded=','function setExcluded('),fragment('function paintPortraitChoices(','function pickCarry('),'this.paint=paintPortraitChoices;this.name=nameOf;'].join('\n'),h)
const all=['Anastasya','YumemizukiMizuki','TravelerCryo','TravelerAnemo','Danica','Mitya','Vesna','Furina']
function search(query,disabled=[]){
 const grid=new E('div'),menu={options:all.map(k=>({value:k,disabled:disabled.includes(k)}))}
 h.paint(grid,menu,query,()=>{})
 return grid.children.filter(x=>x.tag==='button').map(x=>x.dataset.character)
}
test('newest character common and official full names are searchable in both portrait languages instead of disappearing',()=>{
 for(const q of ['Tsaritsa','Anastasia','Anastasya','Царица','Крио Архонт'])assert.deepEqual(search(q),['Anastasya'],q)
 for(const q of ['Юмэмидзуки','Мидзуки','Yumemizuki Mizuki'])assert.deepEqual(search(q),['YumemizukiMizuki'],q)
 for(const q of ['Cryo Traveler','Крио Путешественник','TravelerCryo'])assert.deepEqual(search(q),['TravelerCryo'],q)
 for(const q of ['Anemo Traveler','Анемо Путешественник'])assert.deepEqual(search(q),['TravelerAnemo'],q)
 for(const [q,k] of [['Даника','Danica'],['Danica','Danica'],['Митя','Mitya'],['Vesna','Vesna']])assert.deepEqual(search(q),[k],q)
 assert.equal(exact[h.name('Anastasya')],'Anastasya (Tsaritsa)')
})
test('search aliases remain cosmetic for filtering only: excluded character stays excluded and GOOD key unchanged',()=>{
 assert.deepEqual(search('Tsaritsa',['Anastasya']),[])
 assert.deepEqual(search('Cryo Traveler',['TravelerCryo']),[])
 assert.deepEqual(search('anastasya'),['Anastasya'])
 assert.equal(h.name('Anastasya'),'Анастасия (Царица)')
})
