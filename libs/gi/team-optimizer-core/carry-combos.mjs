// Discrete carry action blocks re-expressed as local GCSL. Each was checked
// in a two-cycle native run by the project; results on other supports can differ.
// Source guides explain the moves, not this account's result.
const s='https://keqingmains.com/q/skirk-quickguide/#Full_Combos'
const m='https://keqingmains.com/q/mavuika-quickguide/#On-Field'
const make=(id,label,actions,source,opts={})=>Object.freeze({id,label,actions,source,...opts})
const combos=Object.freeze({
 Skirk:Object.freeze([
  make('baseline','четыре серии N5, Q после первой', 'skill,attack:5,burst,attack:5,dash,attack:5,charge,attack:5',s,{settleFrames:40}),
  make('walk-cancel','короткие серии N2/N3 с шагом','skill,attack:2,dash,attack:2,dash,attack:2,burst,attack:2,dash,attack:2,dash,attack:3,walk,attack:2,dash,attack:2,dash,attack:3,walk,attack:2,charge,attack:2,dash',s,{settleFrames:40}),
  make('c2-no-walk','ранняя Q, N2 и N5 без шага','skill,attack:2,burst,attack:2,dash,attack:2,dash,attack:5,dash,attack:2,dash,attack:2,charge,attack:2,dash,attack:2,dash,attack:5,dash,attack:2,charge,attack:2',s,{minCons:2,settleFrames:40}),
  make('c2-basic','ранняя Q и четыре N5','skill,attack:2,burst,attack:5,dash,attack:5,charge,attack:5,dash,attack:5',s,{minCons:2,settleFrames:40}),
 ]),
 Mavuika:Object.freeze([
  make('jump-start','прыжок после Q, 8 зарядов и финальный удар','jump,charge:8,charge[final=1]',m),
  make('jump-mid','прыжок между двумя сериями по 4 зарядки','charge:4,jump,charge:4,charge[final=1]',m,{window:'cryo'}),
  make('continuous','8 зарядок и один финальный удар','charge:8,charge[final=1]',m),
  make('split-final','две серии по 3 зарядки с финалом и рывком','charge:3,charge[final=1],dash[charge_cancel=1],charge:3,charge[final=1]',m,{window:'cryo'}),
  make('short-dashes','короткие зарядки с отменой рывком','charge[buffered=0],charge,dash,charge[buffered=0],charge,dash,charge[buffered=0],charge,dash,charge[buffered=0],charge,dash,charge[buffered=0],charge[final=1]',m,{window:'vape',nativeSource:'https://raw.githubusercontent.com/kij00ng/gcsim/00844bb85850969ed23eaeefb8043b8692602368/internal/characters/mavuika/charge.go'}),
  make('long-control','9 зарядок, контроль для Фурины или без Таяния','charge:9,charge[final=1]',m,{window:'no-cryo'}),
 ])
})
const hasCryo=s=>s.some(x=>['Citlali','Rosaria','Kaeya','Escoffier','Diona','Layla','Odette','Anastasya','TravelerCryo','Charlotte'].includes(x))
const hasWet=s=>s.some(x=>['Furina','Mona','Columbina','Vodyanitsa','SangonomiyaKokomi','Yelan','Xingqiu'].includes(x))
export function carryCombosFor(carry,members,{inventory}={}){
 const c=inventory?.characters?.find?.(x=>x?.key===carry)?.constellation??0
 const s=members.filter(x=>x!==carry)
 return (combos[carry]??[]).filter(v=>(v.minCons??0)<=c &&
   (v.window!=='cryo'||hasCryo(s)) &&
   (v.window!=='vape'||hasWet(s)&&!hasCryo(s)) &&
   (v.window!=='no-cryo'||!hasCryo(s)))
}
