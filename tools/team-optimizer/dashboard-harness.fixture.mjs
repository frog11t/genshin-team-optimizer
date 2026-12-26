// Minimal DOM event harness for actual dashboard rendering. It intentionally
// exercises load/error/toggle through the production renderer rather than
// emulating image recovery logic in the test.
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const source=await readFile(new URL('../../team-optimizer/detail-dashboard.js',import.meta.url),'utf8')
class Node {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.dataset={};this.connected=true;this.srcWrites=[];this.className='';this.listeners={};this._text=''
  this.classList={add:k=>{if(!this.classList.contains(k))this.className+=(this.className?' ':'')+k},
   remove:k=>{this.className=this.className.split(' ').filter(x=>x!==k).join(' ')},contains:k=>this.className.split(' ').includes(k)}
 }
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 replaceChildren(...nodes){for(const n of this.children)n.parent=null;this.children=[];this._text='';this.append(...nodes)}
 get childElementCount(){return this.children.length}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join('')}
 set textContent(v){this.replaceChildren();this._text=String(v)}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn,opts){this.listeners[k]={fn,opts}}
 remove(){this.connected=false;if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected)}
 set src(value){this.srcWrites.push(value)}
 get src(){return this.srcWrites.at(-1)}
 fire(k){const event=this.listeners[k];if(event){if(event.opts?.once)delete this.listeners[k];event.fn()}}
 findByClass(cls){return [this,...this.children.flatMap(n=>n.findByClass(cls))].filter(n=>n.classList.contains(cls))}
}
export function dashboardHarness(detail){
 const timers=new Map();let next=0
 const document={createElement:tag=>new Node(tag),createElementNS:(ns,tag)=>new Node(tag)}
 const c=vm.createContext({document,setTimeout:(fn,delay)=>{timers.set(++next,{fn,delay});return next},clearTimeout:id=>timers.delete(id)})
 vm.runInContext(source,c)
 const rendered=c.GO_TEAM_DETAIL_DASHBOARD.renderDetailDashboard(detail,{document,portrait:k=>'Avatar-'+k+'.png',nameOf:k=>k})
 const tick=()=>{const entry=timers.entries().next().value;assert.ok(entry);timers.delete(entry[0]);entry[1].fn();return entry[1].delay}
 const open=()=>{rendered.open=true;rendered.fire('toggle')}
 return {rendered,timers,tick,open}
}
