import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const src=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const from=src.indexOf('function countUiInvalidGear('),to=src.indexOf('// Enforce the same strict-round',from)
const h=vm.createContext({});vm.runInContext(src.slice(from,to)+';this.count=countUiInvalidGear;',h)
test('fan-only QuantumCat-alyst is warned and stays in the source inventory; legitimate and future weapons unaffected',()=>{
 for(const key of ['QuantumCatalyst','quantumcatalyst','QUANTUMCATALYST','Quantumcatalyst']){
  const inv={weapons:[{key,level:90,ascension:6,refinement:1},{key:'FavoniusCodex',level:90,ascension:6,refinement:1},{key:'FutureValidWeapon',level:90,ascension:6,refinement:1}],artifacts:[]},before=JSON.stringify(inv)
  assert.equal(h.count(inv).weapons,1);assert.equal(JSON.stringify(inv),before)
 }
})
