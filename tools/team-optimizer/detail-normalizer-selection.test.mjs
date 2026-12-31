import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeSimulationDetail} from '../../libs/gi/team-optimizer-core/detail-normalizer.mjs'

const names=['a','b','c','d'],members=['A','B','C','D'],details=names.map(name=>({name}))
const data={character_details:details,config_file:'fixture',statistics:{iterations:96,dps:{mean:1},duration:{mean:2}}}
const opts={members,controlSeed:'123',relation:'ensemble-first-trial'}
const caps={action:22,damage:23,energy:20,weapon:7,artifact:5,element:6,reaction:9,round:4}
const count={action:37,damage:41,energy:31,weapon:11,artifact:8,element:9,reaction:12,round:8}
function event(kind,i,frame){
 const char_index=i%4,actor=members[char_index]
 let raw={event:kind,frame,char_index,logs:{}},display={frame,timeSeconds:frame/60,actor,kind}
 switch(kind){
 case 'action':
  raw.msg='executed skill[hold=1]';raw.logs.action='skill';display.label='skill';break
 case 'damage':
  raw.msg='ignored';raw.logs={abil:'hit\u0001'+i,damage:i+1,ele:'pyro',crit:i%2===0,amp:'melt',target:i%3};Object.assign(display,{label:'hit '+i,amount:i+1,element:'pyro',crit:i%2===0,reaction:'melt',target:i%3});break
 case 'energy':
  raw.msg=i%2?'draining energy':'particle';raw.logs=i%2?{pre_drain:30,post_drain:10,source:'burst'}:{pre_recovery:10,post_recovery:20,ele:'cryo',source:'E'}
  Object.assign(display,i%2?{label:'draining energy',energyBefore:30,energyAfter:10,amount:-20,source:'burst'}:{label:'particle',energyBefore:10,energyAfter:20,amount:10,element:'cryo',source:'E'});break
 case 'weapon':case 'artifact':case 'reaction':
  raw.msg=kind+i;display.label=raw.msg;break
 case 'element':
  raw.msg='application';raw.logs={applied_ele:'hydro',abil:'Q'};Object.assign(display,{label:'application',element:'hydro',source:'Q'});break
 case 'round':
  raw.event='user';raw.msg='go-team-round-end:'+i;Object.assign(display,{label:'round-end',round:i+1});break
 }
 return {raw,display}
}

test('detail selection retains identical evenly spaced events, counts and order across categories',()=>{
 const trace={seed:'123',config:'fixture',character_details:details,logs:[]},expected=[]
 const indices=Object.fromEntries(Object.entries(count).map(([kind,n])=>{
  const keep=Math.min(n,caps[kind])
  return [kind,new Set(Array.from({length:keep},(_,i)=>keep===1?0:Math.round(i*(n-1)/(keep-1))))]
 }))
 // Mix all kinds in native order; deliberately reuse frames to prove stable ties.
 for(let i=0;i<Math.max(...Object.values(count));i++){
  for(const [kind,n] of Object.entries(count)){
   if(i>=n)continue
   const {raw,display}=event(kind,i,Math.floor(i/2))
   trace.logs.push(raw);if(indices[kind].has(i))expected.push(display)
  }
 }
 trace.logs.push(null,{}, {event:'action',frame:-1,char_index:0,msg:'executed skill',logs:{action:'skill'}},
   {event:'action',frame:0,char_index:0,msg:'executed skill_extra',logs:{action:'skill'}},
   {event:'action',frame:0,char_index:4,msg:'executed skill',logs:{action:'skill'}},
   {event:'damage',frame:0,char_index:0,msg:'bad',logs:{damage:-1}},
   {event:'energy',frame:0,char_index:0,msg:'particle',logs:{pre_recovery:0,post_recovery:-1}},
   {event:'user',frame:0,msg:'go-team-round-end:100'}, {event:'unknown',frame:0,msg:'x'})
 const result=normalizeSimulationDetail(data,trace,opts)
 assert.deepEqual(result.sample,{scope:'sample',seed:'123',relation:'ensemble-first-trial',events:expected,totalEvents:Object.values(count).reduce((a,b)=>a+b,0),rawLogRows:trace.logs.length,truncated:true,counts:count})
})
test('unselected malformed rows cannot affect seed/config identity or empty category counts',()=>{
 const trace={seed:'123',config:'fixture',character_details:details,logs:[null,{}, {event:'reaction',frame:1,char_index:-1,msg:'bad'}]}
 const result=normalizeSimulationDetail(data,trace,opts)
 assert.deepEqual(result.sample,{scope:'sample',seed:'123',relation:'ensemble-first-trial',events:[],totalEvents:0,rawLogRows:3,truncated:false,counts:{action:0,damage:0,energy:0,weapon:0,artifact:0,element:0,reaction:0,round:0}})
 assert.equal(normalizeSimulationDetail(data,{...trace,seed:'456'},opts).sample,null)
 assert.equal(normalizeSimulationDetail(data,{...trace,config:'other'},opts).sample,null)
})
