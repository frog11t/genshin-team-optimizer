
import {randomUUID} from 'node:crypto'
const labels=Object.freeze({
 queued:'Подготовка', roster:'Поиск составов', gear:'Подбор экипировки', screen:'Первые симуляции', rv:'Калибровка весов роллов',
 rvGear:'Дополнительные сборки по RV', rvCheck:'Симуляции вариантов RV', carryGear:'Дополнительные билды основного ДД', carryCheck:'Симуляции билдов основного ДД', supportGear:'Варианты сетов поддержки', supportCheck:'Симуляции сетов поддержки', inactiveGear:'Подбор альтернатив неактивных бонусов', inactiveCheck:'Проверка альтернатив неактивных бонусов', supportWeaponCheck:'Проверка оружия поддержки', supportGiftCheck:'Проверка сетов и оружия поддержки', confirm:'Подтверждение финалистов',
 confirmRetry:'Повторная проверка', finalRotationScreen:'Проверка всех ротаций с выбранной экипировкой', finalRotationConfirm:'Подтверждение лучших ротаций с выбранной экипировкой', comparison:'Сравнение со сборкой', conditional:'Условная проверка созвездий союзников', finish:'Завершено',
})
const secondsPerUnit=(ms,n)=>n>=1&&ms>=150?ms/(1000*n):null
export function createSearchJobs({activeLimit,canStart,onStart,onFinish,run,clock=()=>Date.now(),id=randomUUID,maxJobs=10,ttl=180000,timeout=2400000}){
 const jobs=new Map()
 const sweep=()=>{
   for(const [key,j] of jobs)if(j.finished!=null&&clock()-j.finished>ttl)jobs.delete(key)
 }
 const read=(key)=>{sweep();const j=jobs.get(key);return j?view(j):null}
 function sendStage(j,e){
   const now=clock(), total=Number.isFinite(e.total)?Math.max(0,e.total):0
   const done=Number.isFinite(e.done)?Math.min(total,Math.max(0,e.done)):0
   if(j.stage!==e.stage){
     if(j.stage&&j.count>0){
       const rate=secondsPerUnit(now-j.startedStage,j.count)
       if(rate)j.rates[j.stage]=rate
     }
     j.stage=e.stage;j.startedStage=now
   }
   j.count=done;j.total=total
   if(e.plan)j.plan={...j.plan,...e.plan}
 }
 function estimate(j){
   const elapsed=clock()-j.startedStage, rate=secondsPerUnit(elapsed,j.count)||j.rates[j.stage]
   let stageRemaining=null, searchRemaining=null
   if(rate&&j.total>0)stageRemaining=Math.max(0,Math.ceil((j.total-j.count)*rate))
   const firstRate=j.rates.screen||(j.stage==='screen'?rate:null)
   const finalRate=j.rates.confirm||(j.stage==='confirm'?rate:null)||(firstRate?firstRate*3.5:null)
   if(stageRemaining!==null&&finalRate){
     const stages=['queued','roster','gear','screen','rv','rvGear','rvCheck','supportGear','supportCheck','inactiveGear','inactiveCheck','supportWeaponCheck','supportGiftCheck','carryGear','carryCheck','confirm','confirmRetry','finalRotationScreen','finalRotationConfirm','comparison','conditional','finish'], i=stages.indexOf(j.stage)
     const add=(key,mult)=>i<stages.indexOf(key)&&Number.isFinite(j.plan[key])?j.plan[key]*mult:0
     const gearRate=j.rates.gear
     searchRemaining=Math.ceil(stageRemaining+add('rv',firstRate||finalRate)+add('rvGear',j.rates.rvGear||gearRate||0)+
       add('rvCheck',firstRate||finalRate)+add('carryGear',j.rates.carryGear||gearRate||0)+add('carryCheck',firstRate||finalRate)+add('supportGear',j.rates.supportGear||gearRate||0)+
       add('supportCheck',firstRate||finalRate)+add('inactiveGear',j.rates.inactiveGear||gearRate||0)+add('inactiveCheck',firstRate||finalRate)+add('supportWeaponCheck',firstRate||finalRate)+add('supportGiftCheck',firstRate||finalRate)+add('confirm',finalRate)+add('confirmRetry',2*finalRate)+add('finalRotationScreen',firstRate||finalRate)+add('finalRotationConfirm',finalRate*2)+add('comparison',finalRate*1.6))
   }
   return {stageRemaining,searchRemaining}
 }
 function view(j){
   const state=j.state, terminal=!['running','queued'].includes(state)
   return {id:j.id,state,stage:j.stage,label:labels[j.stage]??j.stage,done:j.count,total:j.total,
     elapsed:Math.max(0,Math.floor(((j.finished??clock())-j.start)/1000)),...(!terminal?estimate(j):{}),
     ...(state==='done'?{result:j.result}:{}),...(j.error?{error:j.error}:{}),activeLimit}
 }
 function start(payload){
   sweep()
   if(!canStart())return {error:'Подожди завершения запущенного поиска.',status:429}
   while(jobs.size>=maxJobs){
     const old=[...jobs.values()].find(x=>x.finished!=null)
     if(!old)return {error:'Слишком много запущенных поисков.',status:429}
     jobs.delete(old.id)
   }
   const now=clock()
   const job={id:id(),state:'queued',stage:'queued',count:0,total:0,start:now,startedStage:now,
     rates:{},plan:{},finished:null,controller:new AbortController()}
   jobs.set(job.id,job);onStart()
   // This timer is a hard lifetime bound, not a fabricated progress clock.
   const timer=setTimeout(()=>{
     job.error='Поиск прерван по времени. Можно запустить снова или закрепить одного-двух союзников.'
     job.controller.abort()
   },timeout)
   timer.unref?.()
   setImmediate(async ()=>{
     try {
       job.controller.signal.throwIfAborted()
       job.state='running'
       job.result=await run(payload,{signal:job.controller.signal,onProgress:e=>sendStage(job,e)})
       job.controller.signal.throwIfAborted()
       job.state='done';sendStage(job,{stage:'finish',done:1,total:1})
     }catch(e){
       job.state=job.controller.signal.aborted?(job.error?'error':'cancelled'):'error'
       if(job.state==='error'&&!job.error)job.error=e?.status?e.message:'Поиск не завершился. Проверь локальный симулятор и входные данные.'
       delete job.result
     }finally{
       clearTimeout(timer);job.finished=clock();onFinish()
     }
   })
   return view(job)
 }
 function cancel(key){
   const job=jobs.get(key)
   if(!job)return null
   if(job.finished==null)job.controller.abort()
   return view(job)
 }
 return {start,read,cancel}
}

