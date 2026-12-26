import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const html=await readFile(new URL('../../team-optimizer/index.html',import.meta.url),'utf8')
const english=await readFile(new URL('../../team-optimizer/i18n-game.js',import.meta.url),'utf8')
const staticEN=await readFile(new URL('../../team-optimizer/i18n-static.js',import.meta.url),'utf8')
test('official 7.3 labels appear in both RU and EN, independent of missing art',()=>{
 const ctx=vm.createContext({window:{}})
 const a=source.indexOf('const names ='),b=source.indexOf('const travelerLabels=',a)
 vm.runInContext(source.slice(a,b)+';this.names=names;',ctx)
 vm.runInContext(english,ctx)
 const exact=ctx.window.GO_I18N_DICTIONARIES[0].exact
 assert.equal(ctx.names.char.Danica,'Даника');assert.equal(exact[ctx.names.char.Danica],'Danica')
 for(const [key,ru,en]of [['BlazingLionfang','Пламенный клык льва','Blazing Lionfang'],['Silverdawn','Серебряный рассвет','Silverdawn'],['TorrentsOfSpring','Вешнее половодье','Torrents of Spring']]){
   assert.equal(ctx.names.weapon[key],ru);assert.equal(exact[ru],en)
 }
 for(const [key,ru,en]of [['EpochalAdvent','Эпохальное пришествие','Epochal Advent'],['EmpyreanSojourn','Эмпирейское бытие','Empyrean Sojourn']]){
   assert.equal(ctx.names.set[key],ru);assert.equal(exact[ru],en)
 }
})
test('main search round dropdown supports all backend and replay rounds (2 through 6)',()=>{
 const options=html.match(/<select id="rounds">([\s\S]*?)<\/select>/)[1]
 assert.deepEqual([...options.matchAll(/<option value="(\d)">/g)].map(m=>Number(m[1])),[2,3,4,5,6])
 assert.match(staticEN,/'4 круга': '4 cycles'/);assert.match(staticEN,/'5 кругов': '5 cycles'/)
})
