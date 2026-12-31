import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const revision='a'.repeat(64),next='b'.repeat(64),reload='Версия оптимизатора изменилась. Обнови страницу.'
function harness({stale=false,request=null,replyRevision=next}={}){
 const calls=[],statuses=[],progress=[],nodes={
  carry:{value:'Sandrone'},mode:{value:'gear'},'dps-goal':{value:'average'},rounds:{value:'4'},'target-level':{value:'100'},'target-resistance':{value:'10'},freezable:{value:'true'},'artifact-level-filter':{checked:true},'manual-rotation':{value:''},
  start:{disabled:false},cancel:{hidden:true},'job-progress':{hidden:true},'server-upgrade':{hidden:true,textContent:'old note'},
  'fixed-guide-picker':{hidden:false,dataset:{},guidePanel:{cancelGuide(){calls.push('guide-cancel')}},replaceChildren(){this.children=[]},append(x){this.children=[x]}},
  query:{checkValidity:()=>!!request,addEventListener(_e,fn){ctx.submit=fn}}
 }
 const ctx=vm.createContext({
  caps:{mainDpsRequired:true,jobProgress:true,nativeRoundProof:true,guideGearOptions:[],historyRevision:revision},inventory:{},scoreServiceChanged:stale,sharedInventoryFresh:true,isLocal:true,embedded:false,teamCapabilitiesSettled:true,localInventoryBusy:false,comparisonRunning:false,teamHistoryLoading:false,running:null,teamPendingKey:null,generation:0,liveReplays:new Set(),AbortController,
  $:id=>nodes[id],locks:[{value:'YaeMiko'},{value:'Qiqi'},{value:'Diona'}],carryMode:()=> 'automatic',manualActive:()=>false,fixedActive:()=>true,sourceSearchState:()=>true,supportsManual:()=>true,customMatches:()=>false,excludedKeys:()=>[],
  refreshTeamRecent(){},renderComparisonQueueControls(){},renderCrossProfileComparison(){calls.push('compare-refresh')},clearResult(){calls.push('clear');nodes['job-progress'].hidden=true},status:(t,b)=>statuses.push([t,b]),
  sourceGearPicker:()=>({cancelGuide(){}}),refreshLocks(){ctx.refreshSearchState()},teamSearchRequest:()=>request,
  renderJob:j=>{nodes['job-progress'].hidden=false;progress.push(j)},teamResultCache:{key:()=> 'request-key'},teamRecentBuild:()=> 'build',
  searchWithJob:async()=>{calls.push('native-search');throw Error('test stop')},finishTeamRunStatus:()=>{},
  fetch:async()=>({ok:true,status:200,headers:{get:()=>replyRevision}}),
  createProjectHistoryClient:options=>options,capabilitiesReady:Promise.resolve(),showProjectHistoryNote:()=>{},
 })
 vm.runInContext([slice('const historyRevision=','async function searchWithJob('),slice('function refreshSearchState(){',"$('manual-rotation').addEventListener"),slice('function refreshGuideForm(){','function sourceGearPicker('),slice('async function comparisonFetch(','function confirmQueuedComparison('),slice('const projectHistory=createProjectHistoryClient(','const teamResultCache='),slice("$('query').addEventListener('submit',async e=>{","$('save').onclick="),'this.refresh=refreshSearchState;this.history=projectHistory'].join('\n'),ctx)
 return {ctx,nodes,calls,statuses,progress,submit:()=>ctx.submit({preventDefault(){}})}
}
test('observed server revision mismatch disables Start, clears the stale guide and gives a persistent reload notice',async()=>{
 const h=harness()
 await assert.rejects(h.ctx.scoreFetch('/api/team-optimizer/search'),/Обнови страницу/)
 assert.equal(h.ctx.scoreServiceChanged,true);assert.equal(h.nodes.start.disabled,true)
 assert.equal(h.nodes['server-upgrade'].hidden,false);assert.equal(h.nodes['server-upgrade'].textContent,reload)
 assert.equal(h.nodes['fixed-guide-picker'].hidden,true);assert.ok(h.calls.includes('guide-cancel'))
})
test('stale revision cannot enter a phantom queued calculation on Enter',async()=>{
 const h=harness({stale:true})
 await h.submit()
 assert.equal(h.ctx.generation,0);assert.equal(h.progress.length,0);assert.equal(h.nodes['job-progress'].hidden,true)
 assert.equal(h.nodes.start.disabled,true);assert.equal(h.nodes['server-upgrade'].hidden,false)
})
test('invalid form preflight with no request does not start progress or erase results',async()=>{
 const h=harness()
 await h.submit()
 assert.equal(h.ctx.generation,0);assert.equal(h.progress.length,0);assert.ok(!h.calls.includes('clear'))
})
test('a valid current revision preserves normal submit/progress without falsely disabling controls',async()=>{
 const h=harness({request:{carry:'Sandrone',inventory:true},replyRevision:revision})
 await h.ctx.scoreFetch('/api/team-optimizer/search');h.ctx.refresh();assert.equal(h.nodes.start.disabled,false);assert.equal(h.nodes['server-upgrade'].hidden,true)
 await h.submit();assert.equal(h.progress.length,1);assert.ok(h.calls.includes('native-search'))
})

test('comparison and project history revision failures invoke the same persistent stale guard',async()=>{
 const h=harness()
 await assert.rejects(h.ctx.comparisonFetch(revision,'/api/team-optimizer/jobs',{method:'POST'}),/Обнови страницу/)
 assert.equal(h.nodes.start.disabled,true);assert.equal(h.nodes['server-upgrade'].textContent,reload)
 const k=harness();k.ctx.history.onError('scope','PUT','revision')
 assert.equal(k.nodes.start.disabled,true);assert.equal(k.nodes['fixed-guide-picker'].hidden,true);assert.equal(k.nodes['server-upgrade'].hidden,false)
 assert.equal(k.calls.filter(x=>x==='clear').length,1)
 k.ctx.history.onError('scope','GET','revision')
 assert.equal(k.calls.filter(x=>x==='clear').length,1)
 k.ctx.status('',false);k.ctx.refresh()
 assert.equal(k.nodes['server-upgrade'].textContent,reload);assert.equal(k.nodes['server-upgrade'].hidden,false)
})
