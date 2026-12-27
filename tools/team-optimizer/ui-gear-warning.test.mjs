import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {artifactDataIssue,weaponDataIssue} from '../../libs/gi/team-optimizer-core/gear-inventory-validation.mjs'
const source=await readFile(new URL('../../team-optimizer/app.js',import.meta.url),'utf8')
const from=source.indexOf('function countUiInvalidGear('),to=source.indexOf('// Enforce the same strict-round',from)
const c=vm.createContext({})
vm.runInContext(source.slice(from,to)+';this.count=countUiInvalidGear;',c)
const weapon=over=>({key:'FavoniusSword',level:90,ascension:6,refinement:1,...over})
const art=over=>({setKey:'HeartOfTheFurnace',slotKey:'flower',mainStatKey:'hp',rarity:5,level:20,substats:[{key:'critRate_',value:3.9},{key:''}],...over})
test('UI gear warning mirrors backend exclusion, preserves valid placeholder/low-level/new-key rows',()=>{
 const weapons=[weapon(),weapon({key:'NewWeapon2027',level:20,ascension:0}),weapon({key:'Predator',refinement:1}),weapon({key:'Predator',refinement:2}),weapon({key:'KagotsurubeIsshin',refinement:3}),weapon({key:'SwordOfDescension',refinement:5}),weapon({level:91}),weapon({level:1,ascension:6}),weapon({level:90,ascension:5}),weapon({refinement:0}),weapon({ascension:2.5}),weapon({key:'Q'.repeat(101)}),weapon({refinement:'5'}),weapon({level:20,ascension:1})]
 const artifacts=[art(),art({setKey:'NewSet2027',level:0,rarity:1,substats:[]}),art({level:21}),art({rarity:4,level:20}),art({slotKey:'plume',mainStatKey:'hp'}),art({slotKey:'sands',mainStatKey:'enerRech_'}),art({slotKey:'goblet',mainStatKey:'geo_dmg_'}),art({slotKey:'circlet',mainStatKey:'heal_'}),art({slotKey:'goblet',mainStatKey:'critRate_'}),art({slotKey:'circlet',mainStatKey:'enerRech_'}),art({substats:[{key:'hp',value:3}]}),art({substats:[{key:'critRate_',value:-1}]}),art({substats:[{key:'critRate_',value:3},{key:'critRate_',value:3}]}),art({substats:[{key:'unknown',value:3}]}),art({substats:[{key:'critRate_',value:'3'}]}),art({substats:Array(5).fill({key:''})}),art({substats:undefined}),art({rarity:'5'}),art({setKey:'a'.repeat(101)}),art({slotKey:'constructor'})]
 const inv={weapons,artifacts},before=JSON.stringify(inv)
 for(const w of weapons)assert.equal(c.count({weapons:[w],artifacts:[]}).weapons,Number(!!weaponDataIssue(w)),JSON.stringify(w))
 for(const a of artifacts)assert.equal(c.count({weapons:[],artifacts:[a]}).artifacts,Number(!!artifactDataIssue(a)),JSON.stringify(a))
 const expected={weapons:weapons.filter(weaponDataIssue).length,artifacts:artifacts.filter(artifactDataIssue).length}
 assert.equal(c.count(inv).weapons,expected.weapons);assert.equal(c.count(inv).artifacts,expected.artifacts);assert.equal(JSON.stringify(inv),before)
})
