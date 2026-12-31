import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {readFile} from 'node:fs/promises'
import {makeServer} from '../../libs/gi/team-optimizer-core/server.mjs'
const staticRoot=fileURLToPath(new URL('../../',import.meta.url))
for(const optionalClassic of [false,true])test('slashless Team Optimizer link resolves the actual relative JS, CSS and icon source, classic='+optionalClassic,async()=>{
 const server=makeServer({staticRoot,frontend:optionalClassic?staticRoot+'/team-optimizer':null})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port
 try{
  for(const method of ['GET','HEAD']){
   const r=await fetch(origin+'/team-optimizer?language=en&pick=Odette',{redirect:'manual',method})
   assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/team-optimizer/?language=en&pick=Odette')
   assert.equal(await r.text(),'')
  }
  const r=await fetch(origin+'/team-optimizer?language=en')
  assert.equal(r.status,200);assert.equal(r.url,origin+'/team-optimizer/?language=en')
  const page=await r.text()
  for(const name of ['icons.js','style.css','app.js']){
   const relative=page.match(new RegExp('(?:src|href)="(\\./'+name.replace('.','\\.')+'[^"]*)"'))?.[1]
   assert.ok(relative,name)
   const u=new URL(relative,r.url),asset=await fetch(u);assert.ok(u.pathname.startsWith('/team-optimizer/'),name)
   assert.equal(asset.status,200,name);assert.deepEqual(Buffer.from(await asset.arrayBuffer()),await readFile(staticRoot+'/team-optimizer/'+name))
  }
  const icon='UI_RelicIcon_15048_2-CUD1_-jw.png'
  const iconUrl=new URL('./media/'+icon+'?icon-retry=1',r.url),im=await fetch(iconUrl,{method:'HEAD'})
  // Artwork-free published packs intentionally keep placeholders. Where
  // local art exists, it must use the same canonical relative URL.
  const bytes=await readFile(staticRoot+'/team-optimizer/media/'+icon).catch(e=>e.code==='ENOENT'?null:Promise.reject(e))
  if(bytes){assert.equal(im.status,200);assert.equal(im.headers.get('content-type'),'image/png')}
  else assert.equal(im.status,404)
  assert.ok(iconUrl.pathname.startsWith('/team-optimizer/media/'))
  const post=await fetch(origin+'/team-optimizer',{method:'POST',redirect:'manual'});assert.equal(post.status,405)
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
})
