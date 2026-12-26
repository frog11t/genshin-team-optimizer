import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {dashboardHarness} from './dashboard-harness.fixture.mjs'
function fixture(){return {version:1,ensemble:{scope:'ensemble',iterations:96,characters:['Odette','Qiqi','Bennett','Jean'].map((key,i)=>({key,dps:100+i})),overview:{}}}}
test('actual dashboard avatar survives a transient load failure and shows letters only until recovered',async()=>{
 const h=dashboardHarness(fixture());h.open()
 const avatars=h.rendered.findByClass('dd-avatar')
 assert.equal(avatars.length,4)
 for(const icon of avatars){
  const [fallback,img]=icon.children
  assert.ok(fallback.textContent)
  assert.equal(icon.classList.contains('with-image'),false)
  img.fire('error');assert.equal(h.timers.size,1)
  assert.equal(h.tick(),300);assert.match(img.src,/\?icon-retry=1$/)
  img.fire('error');assert.equal(h.tick(),1000);assert.match(img.src,/\?icon-retry=2$/)
  img.fire('load');assert.equal(icon.classList.contains('with-image'),true);assert.equal(icon.children.length,2);assert.equal(h.timers.size,0)
 }
 const css=await readFile(new URL('../../team-optimizer/detail-dashboard.css',import.meta.url),'utf8')
 assert.match(css,/\.dd-avatar img\{[^}]*opacity:0/)
 assert.match(css,/\.dd-avatar\.with-image img\{opacity:1/)
})
test('dashboard retries stop on permanent failure, duplicate events and detached dashboards',()=>{
 const h=dashboardHarness(fixture());h.open()
 const [first,second,third]=h.rendered.findByClass('dd-avatar'),img=first.children[1]
 for(const delay of [300,1000,3000,7000]){
  img.fire('error');img.fire('error');assert.equal(h.timers.size,1);assert.equal(h.tick(),delay)
 }
 img.fire('error');assert.equal(first.children.length,1);assert.equal(h.timers.size,0)
 const stale=second.children[1];stale.fire('error');h.rendered.connected=false;h.tick();assert.equal(stale.srcWrites.length,1)
 h.rendered.connected=true;const late=third.children[1];late.fire('error');late.fire('load');assert.equal(h.timers.size,0);assert.ok(third.classList.contains('with-image'))
})
