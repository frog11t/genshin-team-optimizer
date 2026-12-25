#!/usr/bin/env node
// A loopback-only launcher. Nothing is installed globally, no account required.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readFile, readdir, realpath, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const allowed = ['--standalone', '--classic', '--no-browser', '--check', '--help']
if (args.some(a => !allowed.includes(a))) throw new Error('Unknown option; run with --help.')
if (args.includes('--help')) {
  console.log('node tools/team-optimizer/launch.mjs [--standalone] [--no-browser] [--check]. Requires Node.js 24.x. Optional classic GO wrapper: --classic with GO_TEAM_FRONTEND pointing to your own patched dist/apps/frontend. Optional: GCSIM_PATH=absolute path to the paired engine; GO_TEAM_PORT=8791.')
  process.exit(0)
}
if (Number(process.versions.node.split('.')[0]) !== 24) {
  console.error('Требуется Node.js 24.x: https://nodejs.org/en/download . Установи его и открой окно запуска заново.')
  process.exit(1)
}
const port = Number(process.env.GO_TEAM_PORT || 8791)
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('GO_TEAM_PORT must be 1024–65535.')
const server = path.join(root, 'libs/gi/team-optimizer-core/server.mjs')
// Optional: use only an explicitly supplied production build of the matching
// top-tab patch. Never expose the checkout, a home directory, or a broad share.
let frontend = null, classicChunk
if (args.includes('--classic')) {
  if (args.includes('--standalone')) throw new Error('Choose --classic OR --standalone.')
  const input = process.env.GO_TEAM_FRONTEND
  if (!input || !path.isAbsolute(input)) throw new Error('GO_TEAM_FRONTEND must be an absolute path to the optional patched GO dist/apps/frontend.')
  frontend = await realpath(input)
  const buildTail = path.join('dist', 'apps', 'frontend')
  if (!frontend.endsWith(path.sep + buildTail) || !existsSync(path.join(frontend, 'index.html'))) throw new Error('Expected the built dist/apps/frontend directory, not a repository or a home folder.')
  const chunks = (await readdir(path.join(frontend, 'assets'))).filter(n=>/^PageTeamOptimizer-[a-zA-Z0-9_-]+\.js$/.test(n))
  if (chunks.length !== 1) throw new Error('Expected one local optimizer-tab chunk. Apply the optional source patch to the pinned GO checkout and rebuild.')
  classicChunk = chunks[0]
  const bridge = await readFile(path.join(frontend, 'assets', classicChunk), 'utf8')
  if (!['GO_TEAM_OPEN_IMPORT','GO_TEAM_READ_INVENTORY','GO_TEAM_DATABASE_CHANGED'].every(k=>bridge.includes(k))) throw new Error('This is not the matching GO tab build; use --standalone or rebuild from the optional patch.')
}
const required = [server, path.join(root, 'team-optimizer/index.html')]
for (const f of required) {
  if (!existsSync(f)) { console.error('Нет файла:', path.relative(root, f), '\nРаспакуй архив полностью.'); process.exit(1) }
}
const runtimeNames=process.platform==='win32'?['gcsim-paired.exe','gcsim.exe']:['gcsim-paired','gcsim']
const localSim=runtimeNames.map(name=>path.join(root,'runtime',name)).find(existsSync)
const simulator=process.env.GCSIM_PATH || localSim
if (process.env.GCSIM_PATH && (!path.isAbsolute(process.env.GCSIM_PATH) || !existsSync(process.env.GCSIM_PATH))) {
  console.error('GCSIM_PATH должен указывать на существующий файл по полному пути.')
  process.exit(1)
}
if (args.includes('--check')) {
  console.log('Node.js 24.x and local optimizer source: OK. Native engine:', simulator ? 'configured (not tested)' : 'not configured.')
  process.exit(0)
}
if (!simulator) {
  console.warn('Движок DPS не настроен. Импорт GOOD и просмотр доступны, но для расчёта нужен совместимый движок в runtime или GCSIM_PATH.')
}
const { makeServer, TEAM_OPTIMIZER_BUILD, scoreHistoryRevision } = await import(pathToFileURL(server))
const app = makeServer({frontend, executable:simulator})
const origin = 'http://127.0.0.1:'+port
const url = origin+(frontend ? '/#/team-optimizer' : '/team-optimizer/')

function openBrowser() {
  if (process.platform !== 'win32' || args.includes('--no-browser') || process.env.GO_TEAM_NO_BROWSER==='1') return
  const open = spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{stdio:'ignore',windowsHide:true,detached:true})
  open.on('error',()=>console.log('Открой выведенную ссылку в браузере.'))
  open.unref()
}

async function inspectLocalListener() {
  try {
    const response=await fetch(origin+'/api/team-optimizer/capabilities',{
      redirect:'error', cache:'no-store', signal:AbortSignal.timeout(3000)
    })
    if(!response.ok||!response.headers.get('content-type')?.startsWith('application/json')||!response.body) return null
    const reader=response.body.getReader(), decoder=new TextDecoder()
    let bytes=0, text=''
    for(;;){
      const {value,done}=await reader.read()
      if(done)break
      bytes+=value.length
      if(bytes>16384){await reader.cancel();return null}
      text+=decoder.decode(value,{stream:true})
    }
    return JSON.parse(text+decoder.decode())
  }catch{return null}
}

// The scorer revision deliberately does not include frontend code. On an occupied
// loopback port compare the bytes the browser will actually receive, not a build label.
async function servesRequestedUi() {
  try {
    const direct = ['index.html', 'app.js', 'inventory-profiles.js', 'project-history.js', 'profile-comparison.js', 'comparison-queue.js', 'style.css', 'icons.js', 'artifact-rv.js', 'detail-dashboard.js', 'detail-dashboard.css', 'i18n-static.js', 'i18n-app-controls.js', 'i18n-app-results.js', 'i18n-game.js', 'i18n-dashboard.js', 'i18n-backend.js', 'i18n.js']
    const assets = direct.map(name=>[path.join(root,'team-optimizer',name),'/team-optimizer/'+name])
    if (frontend) assets.push([path.join(frontend, 'index.html'), '/index.html'],
      [path.join(frontend, 'assets', classicChunk), '/assets/'+classicChunk])
    const signal = AbortSignal.timeout(3000)
    for (const [filename,route] of assets) {
      if ((await stat(filename)).size > 4*1024*1024) return false
      const expected = await readFile(filename)
      const response = await fetch(origin+route, {redirect:'error',cache:'no-store',signal})
      if (!response.ok || !response.body) {await response.body?.cancel();return false}
      const reader=response.body.getReader()
      let offset=0
      for (;;) {
        const {done,value}=await reader.read()
        if(done) break
        const end=offset+value.length
        if(end>expected.length || !expected.subarray(offset,end).equals(value)) {await reader.cancel();return false}
        offset=end
      }
      if(offset!==expected.length) return false
    }
    return true
  } catch {return false}
}

async function canReuse(caps) {
  // A display/build label can cover several incompatible executable or source revisions.
  if(typeof caps?.historyRevision!=='string'||!/^[a-f0-9]{64}$/.test(caps.historyRevision))return false
  if(caps.historyRevision!==await scoreHistoryRevision(simulator).catch(()=>null))return false
  return typeof TEAM_OPTIMIZER_BUILD==='string'&&caps?.available===true&&caps.build===TEAM_OPTIMIZER_BUILD&&
    caps.peakObjective===true&&caps.customRotation===true&&caps.jobProgress===true&&caps.allEligibleTeams===true&&caps.projectHistory===true&&
    caps.fullFrontend===!!frontend&&(!simulator||caps.simulationAvailable===true)&&await servesRequestedUi()
}

app.once('error',async e=>{
  if(e.code!=='EADDRINUSE'){
    console.error(e.message);process.exitCode=1;return
  }
  const caps=await inspectLocalListener()
  if(await canReuse(caps)){
    console.log('Оптимизатор уже запущен в нужной версии. Использую тот же адрес:\n'+url)
    openBrowser();return
  }
  if(caps?.available===true){
    console.error('На этом адресе работает старый или несовместимый экземпляр оптимизатора.\n'+
      'Если поиск ещё идёт, дождись его завершения или отмени его. В прежнем окне запуска нажми Ctrl+C.\n'+
      'Заново открой Start-Team-Optimizer.bat и обнови прежнюю вкладку Ctrl+F5.\n'+
      'Оставь тот же адрес: '+url+'\nПрежний процесс не остановлен автоматически.')
  }else{
    console.error('Адрес занят, но не удалось проверить, что там работает оптимизатор: '+origin+'\n'+
      'Если открыто прежнее окно Start-Team-Optimizer.bat, проверь его и повтори запуск.\n'+
      'Ничего не остановлено. Не меняй адрес, если нужна база текущей вкладки.')
  }
  process.exitCode=1
})
app.listen(port,'127.0.0.1',()=>{
  console.log('\n'+url+'\nОстановить: Ctrl+C. База оригинального сайта не затрагивается.')
  openBrowser()
})
