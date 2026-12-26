import test from 'node:test'
import assert from 'node:assert/strict'
import {gearRoleProfile} from '../../libs/gi/team-optimizer-core/gear-profile-registry.mjs'
test('Wriothesley Stellar-Conduct priors target ATK/EM and DiDS, not Cryo/ER; ordinary builds unchanged',()=>{
 const stellar=gearRoleProfile('Wriothesley',{team:['Wriothesley','Sucrose','YaeMiko','Odette']})
 assert.equal(stellar.family,'stellar-conduct-atk')
 assert.equal(stellar.sets[0],'DisenchantmentInDeepShadow')
 assert.deepEqual(stellar.mainStats.goblet,['atk_','eleMas'])
 assert.equal(stellar.weights.enerRech_,0)
 assert.equal(stellar.weights.cryo_dmg_,undefined)
 const normal=gearRoleProfile('Wriothesley',{team:['Wriothesley','Furina','Escoffier','Citlali']})
 assert.equal(normal.family,'atk');assert.ok(normal.mainStats.goblet.includes('cryo_dmg_'))
})
test('Varka carries get mixed ATK and PHEC/Anemo stats, not unsupported elements',()=>{
 const p=gearRoleProfile('Varka',{team:['Varka','Venti','Nicole','Bennett']})
 assert.equal(p.family,'varka-mixed');assert.equal(p.sets[0],'ADayCarvedFromRisingWinds')
 assert.ok(p.mainStats.goblet.includes('atk_'));assert.ok(p.mainStats.goblet.includes('pyro_dmg_'))
 assert.ok(!p.mainStats.goblet.includes('geo_dmg_'));assert.ok(!p.mainStats.goblet.includes('dendro_dmg_'))
 assert.ok(p.weapons.includes('GestOfTheMightyWolf'))
 assert.ok(p.softMains)
})
test('Normal-Attack Zhongli exact roster gets ATK/Physical priors; support retains HP',()=>{
 const p=gearRoleProfile('Zhongli',{team:['Zhongli','Chiori','Rosaria','Fischl']})
 assert.equal(p.family,'physical');assert.ok(p.weapons.includes('CrescentPike'))
 assert.ok(p.mainStats.goblet.includes('physical_dmg_'));assert.equal(p.weights.enerRech_,0)
 const support=gearRoleProfile('Zhongli',{team:['Neuvillette','Zhongli','Furina','Kazuha']})
 assert.equal(support.family,'hp');assert.ok(support.mainStats.goblet.includes('hp_'))
})
