import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile,stat} from 'node:fs/promises'

const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const css=await readFile(new URL('../../team-optimizer/style.css',import.meta.url),'utf8')
const icons=await readFile(new URL('../../team-optimizer/icons.js',import.meta.url),'utf8')
const iconContext=vm.createContext({})
vm.runInContext(icons,iconContext)
const map=iconContext.GO_TEAM_ICONS

class Node {
 constructor(tag,text,cls){this.tag=tag;this.textContent=text;this.className=cls;this.children=[];this.attrs={};this.dataset={};this.connected=true;this.srcWrites=[];const cl=new Set((cls||'').split(' '));this.classList={add:k=>cl.add(k),remove:k=>cl.delete(k),contains:k=>cl.has(k)};this.listeners={}}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn,opts){this.listeners[k]={fn,opts}}
 remove(){this.connected=false;if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected)}
 set src(value){this.srcWrites.push(value)}
 get src(){return this.srcWrites.at(-1)}
 fire(k){const event=this.listeners[k];if(event){if(event.opts?.once)delete this.listeners[k];event.fn()}}
}
function setup(){
 const timers=new Map();let next=0
 const c=vm.createContext({el:(...a)=>new Node(...a),setTimeout:(fn,delay)=>{timers.set(++next,{fn,delay});return next},clearTimeout:id=>timers.delete(id)})
 const start=source.indexOf('function assetBadge('),end=source.indexOf('const portrait=k=>',start)
 vm.runInContext(source.slice(start,end)+';this.assetBadge=assetBadge',c)
 const tick=()=>{const next=timers.entries().next().value;assert.ok(next);timers.delete(next[0]);next[1].fn();return next[1].delay}
 return {assetBadge:c.assetBadge,timers,tick}
}
test('icons recover after temporary failures, never hide fallback until loaded',async()=>{
 const {assetBadge,timers,tick}=setup()
 for(const set of ['HeartOfTheFurnace','FinaleOfTheDeepGalleries','NoblesseOblige','GoldenTroupe']){
  for(const [slot,name] of Object.entries(map.set[set])){
   assert.ok((await stat(new URL('../../team-optimizer/media/'+name,import.meta.url))).size>100)
   const n=assetBadge(name,'relic',set+' '+slot,slot[0],5),img=n.children[1]
   assert.equal(n.classList.contains('with-image'),false)
   assert.equal(n.children.length,2)
   img.fire('error');assert.equal(n.classList.contains('with-image'),false);assert.equal(timers.size,1)
   assert.equal(tick(),300);assert.equal(img.src,'./media/'+name+'?icon-retry=1')
   img.fire('error');assert.equal(tick(),1000);assert.equal(img.src,'./media/'+name+'?icon-retry=2')
   img.fire('load');assert.equal(n.classList.contains('with-image'),true);assert.equal(n.children.length,2);assert.equal(timers.size,0)
  }
 }
 assert.match(css,/\.asset-icon img\{[^}]*opacity:0/)
 assert.match(css,/\.asset-icon\.with-image img\{opacity:1/)
})
test('a permanent failure exhausts exactly four retry delays and falls back; invalid assets never request',()=>{
 const {assetBadge,timers,tick}=setup()
 const n=assetBadge('Test.png','portrait','Test','T'),img=n.children[1]
 for(const delay of [300,1000,3000,7000]){
  img.fire('error');assert.equal(timers.size,1);img.fire('error');assert.equal(timers.size,1);assert.equal(tick(),delay)
 }
 img.fire('error');assert.equal(n.children.length,1);assert.equal(n.classList.contains('with-image'),false);assert.equal(timers.size,0);assert.equal(img.srcWrites.length,5)
 for(const bad of [null,'../../Test.png','https://bad.test/a.png','wrong.svg']){
  assert.equal(assetBadge(bad,'portrait','Test','T').children.length,1)
 }
})
test('a rerendered/detached card does not retry; a late load cancels its scheduled retry',()=>{
 const {assetBadge,timers,tick}=setup()
 const n=assetBadge('Test.png','weapon','Test','T'),img=n.children[1]
 img.fire('error');n.connected=false;tick();assert.equal(img.srcWrites.length,1)
 const m=assetBadge('Test.png','weapon','Test','T'),fresh=m.children[1]
 fresh.fire('error');fresh.fire('load');assert.equal(timers.size,0);assert.ok(m.classList.contains('with-image'))
})
