import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
const runtime=await readFile(new URL('../../team-optimizer/i18n.js',import.meta.url),'utf8')
class Text {
 nodeType=3
 constructor(value){this.nodeValue=value;this.parentElement=null}
 get isConnected(){return !!this.parentElement?.isConnected}
 get textContent(){return this.nodeValue}
}
class Element {
 nodeType=1
 constructor(tag,attrs={},text=''){
  this.tagName=tag.toUpperCase();this.attrs=new Map(Object.entries(attrs));this.childNodes=[];this.parentElement=null;this.listeners={}
  if(text)this.append(new Text(text))
 }
 append(...nodes){for(const n of nodes){n.parentElement=this;this.childNodes.push(n)}}
 get isConnected(){return this.tagName==='HTML'||!!this.parentElement?.isConnected}
 get textContent(){return this.childNodes.map(n=>n.textContent).join('')}
 set textContent(v){for(const n of this.childNodes)n.parentElement=null;this.childNodes=[];if(v)this.append(new Text(String(v)))}
 get lang(){return this.getAttribute('lang')||''}
 set lang(v){this.setAttribute('lang',v)}
 getAttribute(k){return this.attrs.get(k)??null}
 setAttribute(k,v){this.attrs.set(k,String(v))}
 hasAttribute(k){return this.attrs.has(k)}
 removeAttribute(k){this.attrs.delete(k)}
 matches(s){return s.startsWith('[')?this.hasAttribute(s.slice(1,-1)):this.tagName===s.toUpperCase()}
 closest(s){for(let n=this;n;n=n.parentElement)if(s.split(',').some(token=>n.matches(token.trim())))return n;return null}
 addEventListener(t,fn){this.listeners[t]=fn}
 click(){this.listeners.click?.({target:this})}
}
const dictionary={
 exact:{'Оптимизировать отряд':'Optimize team','Средний DPS':'Average DPS','Выбери героя':'Choose hero','Цель':'Target',
  'Не удалось открыть:':'Could not open:','Код':'Code','Подробная статистика':'Detailed statistics'},
 fragments:{'Нефер':'Nefer','Лунное сияние':'Moonlight','Луна':'Moon','Люмин (Гео)':'Lumine (Geo)'},
 patterns:[[/^Средний (.+) DPS$/u,'Average $1 DPS'],[/^Прогонов: (\d+) из (\d+)$/u,(_,a,b)=>'Runs: '+a+' of '+b]]
}
function makeHarness({saved='ru',storage=true,dicts=[dictionary],dictionarySources=[]}={}){
 const stored=new Map([['go-team-language-v1',saved]])
 const html=new Element('html',{lang:'ru'}),head=new Element('head'),body=new Element('body');html.append(head,body)
 const title=new Element('title',{},'Оптимизировать отряд'),toggle=new Element('button',{id:'language-toggle'},'EN')
 const label=new Element('label',{},' Средний DPS '),input=new Element('input',{placeholder:'Выбери героя',value:'Нефер',id:'hero'})
 input.value='Нефер'
 const profile=new Element('option',{value:'profile-u','data-i18n-skip':''},'Нефер'),option=new Element('option',{value:'Nefer'},'Нефер')
 const impliedValue=new Element('option',{},'Нефер'),select=new Element('select',{id:'profile'});select.value='profile-u';select.append(profile,option,impliedValue)
 const rawCode=new Element('pre',{},'Код Нефер'),area=new Element('textarea',{placeholder:'Выбери героя'},'Код Нефер');area.value='Код Нефер'
 const status=new Element('div',{},'Средний 123 456 DPS'),chart=new Element('svg',{'aria-label':'Подробная статистика'})
 const svgTitle=new Element('title',{},'Средний DPS');chart.append(svgTitle)
 head.append(title);body.append(toggle,label,input,select,rawCode,area,status,chart)
 let notify
 const doc={documentElement:html,readyState:'complete',getElementById:id=>id==='language-toggle'?toggle:null}
 const win={localStorage:{getItem:k=>{if(!storage)throw Error('denied');return stored.get(k)},setItem:(k,v)=>{if(!storage)throw Error('denied');stored.set(k,v)}},GO_I18N_DICTIONARIES:dicts}
 class MockObserver{constructor(fn){notify=fn}observe(){}}
 const ctx=vm.createContext({window:win,document:doc,MutationObserver:MockObserver})
 for(const source of dictionarySources)vm.runInContext(source,ctx)
 vm.runInContext(runtime,ctx)
 const changeText=(node,v)=>{node.nodeValue=v;notify([{type:'characterData',target:node}])}
 const add=(parent,node)=>{parent.append(node);notify([{type:'childList',addedNodes:[node]}])}
 const changeAttr=(node,k,v)=>{node.setAttribute(k,v);notify([{type:'attributes',target:node,attributeName:k}])}
 return {api:win.GO_TEAM_I18N,stored,html,body,title,toggle,label,input,profile,option,impliedValue,select,rawCode,area,status,chart,svgTitle,notify,changeText,add,changeAttr}
}
test('single live RU/EN button translates UI and restores exact original without changing values',()=>{
 const h=makeHarness()
 assert.equal(h.api.language,'ru');assert.equal(h.toggle.textContent,'EN')
 h.toggle.click()
 assert.equal(h.api.language,'en');assert.equal(h.html.lang,'en');assert.equal(h.toggle.textContent,'RU')
 assert.equal(h.title.textContent,'Optimize team');assert.equal(h.label.textContent,' Average DPS ')
 assert.equal(h.input.getAttribute('placeholder'),'Choose hero');assert.equal(h.input.value,'Нефер')
 assert.equal(h.option.textContent,'Nefer');assert.equal(h.option.getAttribute('value'),'Nefer')
 assert.equal(h.impliedValue.textContent,'Нефер');assert.equal(h.profile.textContent,'Нефер');assert.equal(h.select.value,'profile-u')
 assert.equal(h.rawCode.textContent,'Код Нефер');assert.equal(h.area.value,'Код Нефер')
 assert.equal(h.chart.getAttribute('aria-label'),'Detailed statistics');assert.equal(h.svgTitle.textContent,'Average DPS')
 assert.equal(h.status.textContent,'Average 123 456 DPS')
 assert.equal(h.stored.get('go-team-language-v1'),'en')
 h.toggle.click()
 assert.equal(h.label.textContent,' Средний DPS ');assert.equal(h.status.textContent,'Средний 123 456 DPS');assert.equal(h.option.textContent,'Нефер')
 assert.equal(h.chart.getAttribute('aria-label'),'Подробная статистика');assert.equal(h.svgTitle.textContent,'Средний DPS')
 assert.equal(h.stored.get('go-team-language-v1'),'ru')
})
test('dynamic updates in English are reversibly rendered; self-write observation is a no-op',()=>{
 const h=makeHarness({saved:'en'})
 h.changeText(h.status.childNodes[0],'Прогонов: 96 из 96')
 assert.equal(h.status.textContent,'Runs: 96 of 96')
 h.notify([{type:'characterData',target:h.status.childNodes[0]}])
 assert.equal(h.status.textContent,'Runs: 96 of 96')
 h.changeAttr(h.input,'title','Выбери героя');assert.equal(h.input.getAttribute('title'),'Choose hero')
 const dynamic=new Element('p',{},'Цель · Нефер');h.add(h.body,dynamic);assert.equal(dynamic.textContent,'Target · Nefer')
 const filename=new Element('span',{'data-i18n-skip':''},'Нефер.good');h.add(h.body,filename);assert.equal(filename.textContent,'Нефер.good')
 h.api.toggle('ru')
 assert.equal(h.status.textContent,'Прогонов: 96 из 96');assert.equal(h.input.getAttribute('title'),'Выбери героя');assert.equal(dynamic.textContent,'Цель · Нефер')
 assert.equal(filename.textContent,'Нефер.good')
})
test('full phrase, regex function, longest fragments and boundaries are correct',()=>{
 const h=makeHarness({storage:false})
 assert.equal(h.api.toEnglish('Люмин (Гео) · Лунное сияние · Луна'),'Lumine (Geo) · Moonlight · Moon')
 assert.equal(h.api.toEnglish('ТестНефер'), 'ТестНефер')
 assert.equal(h.api.toEnglish('Средний 123 456 DPS'),'Average 123 456 DPS')
 assert.equal(h.api.toEnglish('Прогонов: 96 из 96'),'Runs: 96 of 96')
 h.api.toggle();assert.equal(h.api.language,'en');assert.equal(h.api.t('Цель'),'Target')
 h.api.toggle();assert.equal(h.api.language,'ru');assert.equal(h.api.t('Цель'),'Цель')
})
test('full release dictionaries translate dynamic labels, game names, chart keys and backend messages',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const samples=[
  'Оптимизировать отряд','Выбери инвентарь','Нефер','Часы','Бонус лечения',
  'Оружие: Меч Фавония R5 · ур. 90','Средний 123 456 DPS','Составов в поиске: 4 · подтверждено: 2',
  'Ротация: Моя ротация','Ротация: Ротация KQM Sim DB · сообщество KQM','Ротация KQM Sim DB · сообщество KQM','Сравнение не завершено, отряд A: Некорректный исходный сценарий.',
  'Отряд A (1 из 2): Подготовка','Лунный заряд','lunar_charged',
  'Параметры формы изменились. Выбери гайд заново.',
  'Исходная ротация не подтверждена для этих условий.','Старый движок: все круги 96 прогонов не подтверждены.',
  ': Некорректное поле: Bennett constellation (C0–C6).',
  ': Некорректный базовый талант: Bennett skill (1–10).; ',
  ': Повторная запись персонажа с разными параметрами: Bennett.',
  'В расчётах пропускаются некорректные вещи (артефакты: 2, оружие: 2). Остальной инвентарь доступен.'
 ]
 for(const value of samples){const translated=h.api.toEnglish(value);assert.doesNotMatch(translated,/[А-Яа-яЁё]/,value+' -> '+translated)}
 assert.equal(h.api.toEnglish('Нефер'),'Nefer')
 assert.equal(h.api.toEnglish('lunar_charged'),'Lunar-Charged')
})
test('Skirk cadence and operational source candidates render fully in English and restore Russian',async()=>{
 const {generatedProfiles}=await import('../../libs/gi/team-optimizer-core/rotation-generator.mjs')
 const sources=await Promise.all(['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js'].map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources:sources,saved:'en'})
 const allyKeys=['Escoffier','Shenhe','Mika','Charlotte','Rosaria','Layla','Diona','Dahlia','Vodyanitsa','Furina','Yelan','Xingqiu','Mona','SangonomiyaKokomi','Columbina']
 let checked=0
 for(let a=0;a<allyKeys.length;a++)for(let b=a+1;b<allyKeys.length;b++)for(let c=b+1;c<allyKeys.length;c++){
  const members=['Skirk',allyKeys[a],allyKeys[b],allyKeys[c]]
  const holders=members.filter(k=>['Mona','Vodyanitsa','SangonomiyaKokomi','Charlotte','Columbina'].includes(k))
  const inventory={characters:members.map(key=>({key,constellation:key==='Skirk'?2:0})),
    weapons:holders.map(key=>({key:'ThrillingTalesOfDragonSlayers',id:'book-'+key}))}
  const loadout=Object.fromEntries(holders.map(key=>[key,{weaponId:'book-'+key}]))
  const variants=generatedProfiles(members,{inventory,loadout}).filter(p=>/-(?:sustained-q|guide(?:-high|-low)?)$/.test(p.id))
  for(const p of variants){
    ++checked
    for(const value of [p.label,p.description,p.instructions,...p.steps.map(s=>s.actions)]){
      const translated=h.api.toEnglish(value)
      assert.doesNotMatch(translated,/[А-Яа-яЁё]/,p.id+': '+value+' -> '+translated)
    }
  }
 }
 assert.ok(checked>100)
 const value='Скирк: два коротких блока без N5 · Q поддержки каждый круг'
 const status=new Element('p',{},value);h.add(h.body,status)
 assert.equal(status.textContent,'Skirk: two short combos without N5 · Support Q every rotation')
 h.api.toggle('ru');assert.equal(status.textContent,value)
})

test('Mavuika Bennett cadence and Ayaka particle-catch variant are fully localized',async()=>{
 const {generatedProfiles}=await import('../../libs/gi/team-optimizer-core/rotation-generator.mjs')
 const {availableRotations}=await import('../../libs/gi/team-optimizer-core/sim-adapter.mjs')
 const sources=await Promise.all(['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js'].map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources:sources,saved:'en'})
 const members=['Mavuika','Mona','Xilonen','Bennett']
 const inv={characters:members.map(key=>({key,constellation:0})),weapons:[{key:'ThrillingTalesOfDragonSlayers',id:'book'}]}
 const mav=generatedProfiles(members,{inventory:inv,loadout:{Mona:{weaponId:'book'}}}).find(p=>p.id.endsWith('-bennett-sustained-q'))
 assert.ok(mav)
 const am=['KamisatoAyaka','Charlotte','Furina','KaedeharaKazuha']
 const aya=availableRotations({characters:am.map(key=>({key,constellation:0})),artifacts:[],weapons:[]},null,am).find(p=>p.id.includes('furina-catch-charlotte-catch'))
 assert.ok(aya)
 for(const p of [mav,aya]){
   for(const text of [p.label,p.description,p.instructions,p.sourceAuthor,...p.steps.map(s=>s.actions)].filter(Boolean))
     assert.doesNotMatch(h.api.toEnglish(text),/[А-Яа-яЁё]/,text+' -> '+h.api.toEnglish(text))
 }
 assert.equal(h.api.toEnglish('Q при 100+ Боевого духа'),'Q at 100+ Fighting Spirit')
 assert.equal(h.api.toEnglish('Аяка: сбор частиц Фуриной и Шарлоттой'),'Ayaka: Furina and Charlotte catch particles')
})

test('Neuvillette Prune particle recovery source adaptation is fully localized',async()=>{
 const {availableRotations}=await import('../../libs/gi/team-optimizer-core/sim-adapter.mjs')
 const sources=await Promise.all(['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js'].map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources:sources,saved:'en'})
 const m=['Neuvillette','Furina','Xilonen','Prune']
 const p=availableRotations({characters:m.map(key=>({key,constellation:0})),artifacts:[],weapons:[]},null,m).find(x=>x.id==='source-neuv-prune-er-catch-kt6N6pCT8ndw')
 assert.ok(p)
 for(const text of [p.label,p.description,p.instructions,p.sourceAuthor,...p.steps.map(s=>s.actions)])
   assert.doesNotMatch(h.api.toEnglish(text),/[А-Яа-яЁё]/,text+' -> '+h.api.toEnglish(text))
 assert.equal(h.api.toEnglish('Нёвиллет: Пруна собирает частицы перед Q'),'Neuvillette: Prune catches particles before Q')
 assert.equal(h.api.toEnglish('E, Q если готова, N2'),'E, Q when ready, N2')
})

test('all current Stellar source views render the source-only assumptions and action sequence in English',async()=>{
 const {mityaLoveRows}=await import('../../libs/gi/team-optimizer-core/sourced-mitya-love.mjs')
 const {vesnaLoveRow}=await import('../../libs/gi/team-optimizer-core/sourced-vesna-love.mjs')
 const {stellarSupportViews}=await import('../../libs/gi/team-optimizer-core/sourced-stellar-support-views.mjs')
 const sources=await Promise.all(['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js'].map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources:sources,saved:'en'})
 for(const r of [...mityaLoveRows,vesnaLoveRow,...stellarSupportViews])for(const x of [r.title,r.author,r.description,...r.moves.map(x=>x[1])])assert.doesNotMatch(h.api.toEnglish(x),/[А-Яа-яЁё]/u,r.id+': '+x)
 assert.match(h.api.toEnglish(mityaLoveRows[0].description),/artificial 100% CRIT Rate buff/)
 assert.match(h.api.toEnglish(mityaLoveRows[1].description),/permanent Cryo aura/)
})

test('source rotation quest assumptions translate current descriptions and preserve historical text',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const samples=["KQM: Звёздное рассеивание и сверхпроводимость, Яэ даёт внеполевой урон. Ульта Ци Ци рекомендована при C6; бонусы и DPS рассчитываются по фактической экипировке. Длительность парения и отложенного вихря учтена в расчёте, кадры не измерялись в игре.", "KQM: Звёздное рассеивание и сверхпроводимость, Яэ даёт внеполевой урон. Ульта Ци Ци рекомендована при C6; бонусы и DPS рассчитываются по фактической экипировке. Длительность парения и отложенного вихря учтена в расчёте, кадры не измерялись в игре. Расчёт предполагает завершённые задания Witch’s Revelation у Мидзуки, Ци Ци и Яэ Мико; GOOD не содержит состояние этих заданий.", "KQM: Звёздное рассеивание и сверхпроводимость, Яэ даёт внеполевой урон. Ульта Ци Ци рекомендована при C6; бонусы и DPS рассчитываются по фактической экипировке. Длительность парения и отложенного вихря учтена в расчёте, кадры не измерялись в игре. Расчёт предполагает завершённые задания Witch’s Revelation у Мидзуки, Ци Ци и Яэ Мико; GOOD не содержит состояние этих заданий. Для непрерывного урона на коротком цикле Q Ци Ци используется только если готова.", "Три короткие заряженные Сандроне, каждая завершена после третьего луча и E. Порядок поддержки по KQM; Q Николь не требуется. Короткие серии выполняются и на более высоких созвездиях, но могут быть не оптимальны. Полные серии и оплаченные Q подтверждаются нативно; кадры оценочные.", "Три короткие заряженные Сандроне, каждая завершена после третьего луча и E. Порядок поддержки по KQM; Q Николь не требуется. Короткие серии выполняются и на более высоких созвездиях, но могут быть не оптимальны. Полные серии и оплаченные Q подтверждаются нативно; кадры оценочные. Расчёт предполагает завершённые задания Witch’s Revelation у Ци Ци и Яэ Мико; GOOD не содержит состояние этих заданий.", "Три короткие заряженные Сандроне, каждая завершена после третьего луча и E. Порядок поддержки по KQM; Q Николь не требуется. Короткие серии выполняются и на более высоких созвездиях, но могут быть не оптимальны. Полные серии и оплаченные Q подтверждаются нативно; кадры оценочные. Расчёт предполагает завершённые задания Witch’s Revelation у Ци Ци и Яэ Мико; GOOD не содержит состояние этих заданий. Обе Q обязательны каждый круг; учитываются энергия и ожидание.", "Две полные серии по три луча Сандроне, Q между ними и повторная Сахароза для Звёздного рассеивания. Ци Ци использует только E. Эта версия подтверждена с Сахарозой C1+; на C0 протестированному инвентарю не хватало энергии для её Q. Расчёт предполагает завершённое задание Witch’s Revelation у Ци Ци; GOOD не содержит состояние этого задания."]
 for(const value of samples){
  const translated=h.api.toEnglish(value)
  assert.doesNotMatch(translated,/[А-Яа-яЁё]/,value+' -> '+translated)
  if(value.includes('Witch’s Revelation'))assert.match(translated,/assumes.*Witch’s Revelation.*GOOD.*completion state/)
 }
 h.api.toggle('ru')
 for(const value of samples)assert.equal(h.api.t(value),value)
})

test('exact guide picker progress, proof counts, timing and peak stay fully English',async()=>{
 const h=makeHarness({dicts:[],dictionarySources:await Promise.all(['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js'].map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8'))),saved:'en'})
 for(const t of ['Остановить проверку','Проверка остановлена.','Подтверждено комплектов: 8 / 12. Это отдельная проверка, не замена лидера.','Средний DPS: 100 200 · 76,8 с · 4 кр. · пик: 110 000','Средний DPS: 100 200 · 76,8 с · 4 кр.'])assert.doesNotMatch(h.api.toEnglish(t),/[А-Яа-яЁё]/u,t)
})

test('KQM Sandrone/Escoffier/Nicole dynamic source descriptions and labels localize without altering the original',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const {sandEscoNicoleRows}=await import('../../libs/gi/team-optimizer-core/sourced-sandrone-esco-nicole.mjs')
 for(const row of sandEscoNicoleRows){
  for(const value of [row.title,row.description,...row.moves.map(x=>x[1])])assert.doesNotMatch(h.api.toEnglish(value),/[А-Яа-яЁё]/,value+' -> '+h.api.toEnglish(value))
  assert.match(h.api.toEnglish(row.description),/Witch’s Revelation.*GOOD/)
 }
 h.api.toggle('ru')
 for(const row of sandEscoNicoleRows)assert.equal(h.api.t(row.description),row.description)
})

test('CMC Escoffier source caveats, actual C2 requirement and Traveler training localize',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const {cmcEscoAlyoshaRows}=await import('../../libs/gi/team-optimizer-core/sourced-cmc-esco-alyosha.mjs')
 for(const row of cmcEscoAlyoshaRows){
  for(const value of [row.title,row.description,...row.moves.map(x=>x[1])])assert.doesNotMatch(h.api.toEnglish(value),/[А-Яа-яЁё]/,value+' -> '+h.api.toEnglish(value))
  assert.match(h.api.toEnglish(row.description),/C2\+.*Diagnostics use the actual constellation.*training mode/)
 }
 h.api.toggle('ru');for(const row of cmcEscoAlyoshaRows)assert.equal(h.api.t(row.description),row.description)
})

test('the exact held-Diona guide labels, optional-Q steps and quest assumptions fully localize',async()=>{
 const {getConductProfile,dionaExactGuideId}=await import('../../libs/gi/team-optimizer-core/sandrone-conduct-picker.mjs'),m=['Sandrone','YaeMiko','Odette','Diona'],p=getConductProfile(dionaExactGuideId,m,{characters:[{key:'Diona',constellation:6}]});assert.ok(p)
 const dictionarySources=await Promise.all(['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js'].map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8'))),h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 for(const t of ['KQM: удержание E Дионы','Для этого гайда требуется Диона C6.',p.label,p.sourceAuthor,p.description,...p.steps.map(s=>s.actions)])assert.doesNotMatch(h.api.toEnglish(t),/[А-Яа-яЁё]/u,t)
 assert.match(h.api.toEnglish(p.description),/assumes.*Witch’s Revelation.*GOOD.*completion state/)
})

test('Mizuki/Tsaritsa/Qiqi/Traveler source quest and training caveats are localized',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const {mzQueenQiCmcRows}=await import('../../libs/gi/team-optimizer-core/sourced-mizuki-queen-qiqi-cmc.mjs')
 for(const row of mzQueenQiCmcRows){
  for(const value of [row.title,row.description,...row.moves.map(x=>x[1])])assert.doesNotMatch(h.api.toEnglish(value),/[А-Яа-яЁё]/,value+' -> '+h.api.toEnglish(value))
  assert.match(h.api.toEnglish(row.description),/Witch’s Revelation.*GOOD.*training assumptions/)
 }
 h.api.toggle('ru');for(const row of mzQueenQiCmcRows)assert.equal(h.api.t(row.description),row.description)
})

test('Tsaritsa/Yae/Odette/Qiqi source, actions and quest caveat localize',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const {honorQiqiRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-qiqi-honor.mjs')
 for(const r of honorQiqiRows){
  for(const value of [r.title,r.description,...r.moves.map(x=>x[1])])assert.doesNotMatch(h.api.toEnglish(value),/[А-Яа-яЁё]/,value+' -> '+h.api.toEnglish(value))
  assert.match(h.api.toEnglish(r.description),/Witch’s Revelation.*GOOD/)
 }
 h.api.toggle('ru');for(const r of honorQiqiRows)assert.equal(h.api.t(r.description),r.description)
})

test('Tsaritsa/Yae/Odette/Diona source, actions and quest caveat localize',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const {honorDionaRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-diona-honor.mjs')
 for(const r of honorDionaRows){
  for(const value of [r.title,r.description,...r.moves.map(x=>x[1])])assert.doesNotMatch(h.api.toEnglish(value),/[А-Яа-яЁё]/,value+' -> '+h.api.toEnglish(value))
  assert.match(h.api.toEnglish(r.description),/Witch’s Revelation.*GOOD/)
 }
 h.api.toggle('ru');for(const r of honorDionaRows)assert.equal(h.api.t(r.description),r.description)
})

test('Tsaritsa/Yae/Odette/Nicole and Escoffier source options localize',async()=>{
 const filenames=['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js']
 const dictionarySources=await Promise.all(filenames.map(file=>readFile(new URL('../../team-optimizer/'+file,import.meta.url),'utf8')))
 const h=makeHarness({dicts:[],dictionarySources,saved:'en'})
 const {honorFlexRows}=await import('../../libs/gi/team-optimizer-core/sourced-anastasya-honor-flex.mjs')
 for(const r of honorFlexRows){
  for(const value of [r.title,r.description,...r.moves.map(x=>x[1])])assert.doesNotMatch(h.api.toEnglish(value),/[А-Яа-яЁё]/,value+' -> '+h.api.toEnglish(value))
  assert.match(h.api.toEnglish(r.description),/Witch’s Revelation.*GOOD/)
 }
 h.api.toggle('ru');for(const r of honorFlexRows)assert.equal(h.api.t(r.description),r.description)
})

test('new exact Qiqi/Diona guide discloses E-only Qiqi and actual C6/quest prerequisite in English',async()=>{
 const {getConductProfile,qiqiDionaExactGuideId,conductChoices}=await import('../../libs/gi/team-optimizer-core/sandrone-conduct-picker.mjs')
 const choice=conductChoices.find(c=>c.id===qiqiDionaExactGuideId),p=getConductProfile(choice.id,choice.members,{characters:[{key:'Diona',constellation:6}]});assert.ok(p)
 const dictionaries=await Promise.all(['i18n-static.js','i18n-app-controls.js','i18n-app-results.js','i18n-game.js','i18n-dashboard.js','i18n-backend.js'].map(f=>readFile(new URL('../../team-optimizer/'+f,import.meta.url),'utf8'))),h=makeHarness({dicts:[],dictionarySources:dictionaries,saved:'en'})
 for(const value of [choice.label,p.label,p.sourceAuthor,p.description,...p.steps.map(s=>s.actions)])assert.doesNotMatch(h.api.toEnglish(value),/[А-Яа-яЁё]/u,value)
 assert.match(h.api.toEnglish(p.description),/Qiqi uses E only.*unused Q.*no extra buffs.*C6 Diona.*Witch’s Revelation/)
})
