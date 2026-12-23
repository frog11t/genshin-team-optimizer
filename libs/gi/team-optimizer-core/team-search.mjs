/**
 * Composition candidate generation, not a damage calculator.
 * GOOD character keys are identities. Only owned, unique characters are
 * selected; a compatibility priority orders search when a budget is imposed.
 * A zero/low priority is never presented as measured rotation DPS.
 */
import {rotationProfiles} from './rotation-profiles.mjs';
import {monaCarryRosters} from './mona-carry-profiles.mjs';
import {mualaniCarryRosters} from './mualani-carry-profiles.mjs';
import {additionalMainDpsRosters} from './additional-main-dps.mjs';
import {extraPersonalRosters} from './extra-personal-profiles.mjs';
import {columbinaCarryRosters} from './columbina-carry-profiles.mjs';
import {expandedPersonalRosters} from './expanded-personal-packs.mjs';
import {budgetCoreDpsRosters} from './budget-core-dps.mjs';
import { automaticCarries, sourcedRosters } from './dps-registry.mjs';
import {ENGINE_TRAVELERS} from './engine-catalog.mjs';
import {compositionRosters} from './composition-registry.mjs';

const oneTraveler=t=>t.filter(k=>ENGINE_TRAVELERS.includes(k)).length<=1;
const nk = new Set(['Nefer','Lauma','Aino','Columbina','Jahoda']);
const hydro = new Set(['Columbina','Aino','Furina','Nilou','SangonomiyaKokomi','Xingqiu','Mona','Vodyanitsa','Yelan','Barbara','Candace']);
const dendro = new Set(['Nefer','Lauma','Nahida','Baizhu','Yaoyao','Collei','Kirara','TravelerDendro']);
const has = (team, keys) => keys.some(k => team.includes(k));
const byKey = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const kqm = k => 'https://keqingmains.com/q/'+k+'-quickguide/';
const slot = (role, keys) => ({role,keys:keys.split(' ')});
const rule = (id,slots,check,why,url) => ({id,slots,check,why,url});
const always = () => true;

const rules = {
  Xiao: [
    rule('xiao-faruzan',[
      slot('Анемо-бафф и частицы','Faruzan'),
      slot('Лечение и усиление','Xianyun Jean Bennett'),
      slot('Бафф, щит, частицы или урон вне поля','Furina Zhongli Sucrose Fischl Layla Iansan Xianyun Jean Bennett')
    ],always,'Фарузан усиливает урон Сяо; остальные слоты поддерживают атаки в падении и взрыв стихии.',kqm('xiao')),
    rule('xiao-anemo-battery',[
      slot('Анемо-частицы','Sucrose Xianyun Jean'),
      slot('Лечение и усиление','Xianyun Jean Bennett'),
      slot('Бафф, щит или урон вне поля','Furina Zhongli Fischl Layla Iansan')
    ],always,'Без Фарузан: Анемо-частицы, лечение и усиление атак Сяо.',kqm('xiao')),
  ],
  Nefer: [
    rule('lunar-bloom',[
      slot('Дендро, бафф или поддержка','Lauma Nahida Baizhu Yaoyao Collei Kirara TravelerDendro'),
      slot('Гидро для Цветения','Columbina Aino Furina SangonomiyaKokomi Xingqiu Yelan Nilou'),
      slot('Бафф, урон вне поля или защита','Sucrose Fischl YaeMiko KukiShinobu Nahida Baizhu KaedeharaKazuha Jahoda Aino Nilou SangonomiyaKokomi Furina Kirara Yaoyao Diona')
    ], t=>t.filter(c=>nk.has(c)).length>=2 && (!t.includes('Nilou') || t.every(c=>hydro.has(c)||dendro.has(c))) &&
         (!t.includes('Diona') || t.includes('Lauma')), 
      'Дендро + Гидро, второй персонаж Нод-Края и полезный четвёртый слот. Для Нилу сохраняются только Гидро/Дендро.',kqm('nefer')),
  ],
  Skirk: [
    rule('cryo-hydro',[
      slot('Гидро вне поля','Furina Vodyanitsa Yelan Xingqiu Mona SangonomiyaKokomi'),
      slot('Бафф Крио, снижение сопротивления или лечение','Escoffier Vodyanitsa Shenhe Charlotte Mika'),
      slot('Урон или поддержка','Vodyanitsa Furina Escoffier Shenhe Yelan Mona Xingqiu Rosaria SangonomiyaKokomi Dahlia Layla Diona Charlotte Mika')
    ],always,'Только Гидро и Крио: у Скирк есть Гидро-союзник и три совместимых напарника.',kqm('skirk')),
  ],
  Mavuika: [
    rule('forward-melt',[
      slot('Крио для Таяния','Citlali Escoffier Rosaria Kaeya'),
      slot('Усиление атак или Боевой дух','Bennett Xilonen Iansan'),
      slot('Бафф, снижение сопротивления или дополнительное Крио','Xilonen Sucrose Bennett Citlali KaedeharaKazuha Iansan Rosaria Escoffier Kachina Diona Layla')
    ],t=>has(t,['Xilonen','Citlali','Iansan','Kachina']),'Источник Крио, усиление и дополнительный расход очков Ночного духа. Количество Таяний проверяется в ротации.',kqm('mavuika')),
    rule('forward-melt-nicole',[
      slot('Крио для Таяния','Citlali'),
      slot('Поддержка','Nicole'),
      slot('МС, баффы или сопротивления','Sucrose Xilonen Bennett KaedeharaKazuha')
    ],always,'Отдельный вариант Таяния с Николь и Ситлали; доступность действий проверяет симулятор.',kqm('mavuika')),
    rule('vaporize',[
      slot('Гидро для Пара','Furina Yelan Xingqiu Mona'),
      slot('Боевой дух, баффы','Xilonen Iansan Kachina'),
      slot('Баффы, снижение сопротивления или лечение','Bennett Xilonen Sucrose KaedeharaKazuha Iansan')
    ],always,'Гидро для Пара и источник Боевого духа. С Е Лань/Син Цю в ротации нужны обычные атаки.',kqm('mavuika')),
    rule('overload',[
      slot('Бафф Перегрузки','Chevreuse'),
      slot('Электро','Iansan Ororon Fischl YaeMiko'),
      slot('Бафф или урон вне поля','Bennett Iansan Ororon Fischl YaeMiko')
    ],t=>has(t,['Iansan','Ororon']),'Только Пиро и Электро; Шеврёз, источник Электро и персонаж для накопления Боевого духа.',kqm('mavuika'))
  ],
  Sandrone: [
    rule('stellar-conduct',[
      slot('Электро вне поля','YaeMiko Alyosha Danica Beidou Fischl'),
      slot('Поддержка Звёздной реакции или Крио','Odette Anastasya Escoffier TravelerCryo'),
      slot('Бафф, лечение или урон вне поля','Anastasya Alyosha YaeMiko Odette Danica Escoffier Qiqi Sucrose Vodyanitsa Fischl Beidou Diona')
    ],always,'Есть Электро вне поля и совместимая поддержка. Новые персонажи участвуют только при наличии в экспорте.',kqm('sandrone')),
  ],
};
export {conditionalCarryOptions} from './dps-registry.mjs';
export const supportedCarries = automaticCarries;
const keyOf = x => typeof x === 'string'? x.trim() : (typeof x?.key === 'string' ? x.key.trim() : '');
const list = x => x == null ? [] : typeof x === 'string' ? [x] : Array.isArray(x) || x instanceof Set ? Array.from(x) : [];
const keysOf = x => [...new Set(list(x).map(keyOf).filter(Boolean))];
const priority = (carry,team,cc) => {
  // Enumeration priority only, intentionally independent of DPS.
  if(carry==='Xiao') return (team.includes('Faruzan')?42:0)+(team.includes('Xianyun')?28:0)+(team.includes('Furina')?22:0)
    +(team.includes('Bennett')?14:0)+(team.includes('Jean')?8:0)+(team.includes('Zhongli')?7:0);
  if(carry==='Nefer') return (team.includes('Lauma')?60:0)+(team.includes('Columbina')?36:0)+(team.includes('Sucrose')?10:0);
  if(carry==='Skirk') return (team.includes('Escoffier')?34:0)+(team.includes('Vodyanitsa')?28:0)+(team.includes('Furina')?22:0);
  if(carry==='Mavuika') return (team.includes('Citlali')?30:0)+(team.includes('Xilonen')?14:0)+(team.includes('Bennett')?12:0);
  if(carry!=='Sandrone')return 0;
  return (team.includes('Odette')?28:0)+(team.includes('YaeMiko')?22:0)+(team.includes('Alyosha')&&cc.get('Alyosha')>=6?12:0)+(team.includes('Vodyanitsa')?10:0);
};
export function findTeams(opts={}) {
  const carry = keyOf(opts.carry);
  const input = opts.characters ?? opts.ownedCharacters ?? opts.inventory?.characters ?? [];
  const rows = list(input);
  const owned = new Set(keysOf(rows));
  const excluded = new Set(keysOf(opts.excluded ?? opts.excludedCharacters));
  const locked = keysOf(opts.locked ?? opts.fixedMembers).filter(k=>k!==carry);
  const ok = k=>owned.has(k)&&!excluded.has(k);
  const none = message=>({teams:[],total:0,truncated:false,warnings:[message]});
  if (!automaticCarries.includes(carry)) return none('Нет проверенного профиля подбора для '+(carry || 'этого персонажа')+'.');
  if (!ok(carry)) return none('Главный персонаж отсутствует в инвентаре или исключён: '+carry+'.');
  if (locked.length>3) return none('Кроме главного персонажа можно закрепить не больше трёх союзников.');
  if (!oneTraveler([carry,...locked])) return none('В отряде может быть только одна стихия Путешественника.');
  const bad = locked.find(k=>!ok(k));
  if (bad) return none('Закреплённый персонаж отсутствует в инвентаре или исключён: '+bad+'.');
  const cc = new Map(rows.map(row=>[keyOf(row), Number(row?.constellation ?? 0)]));
  const choices = new Map();
  for (const r of (rules[carry]??[])) {
    function add(picked,rankCost) {
      if (picked.length<3) {
        const s=r.slots[picked.length];
        for (const [i,k] of s.keys.entries()) {
          if(!ok(k)||k===carry||picked.includes(k)) continue;
          const next=[...picked,k];
          if (locked.filter(x=>!next.includes(x)).length>3-next.length) continue;
          add(next,rankCost+i);
        }
        return;
      }
      const t=[carry,...picked];
      if(!oneTraveler(t)||!r.check(t) || !locked.every(k=>picked.includes(k))) return;
      // One unique unordered composition, not six permutations of the same roster.
      // Simulators must enumerate team *actions* independently of this ordering.
      const id=[...picked].sort(byKey).join('+');
      const score=priority(carry,t,cc)-rankCost;
      if(choices.has(id)&&choices.get(id).priority>=score)return;
      const roles=Object.fromEntries([[carry,['Основной урон']],...picked.map((k,i)=>[k,[r.slots[i].role]])]);
      choices.set(id,{members:t,roles,archetype:r.id,reason:r.why,source:r.url,priority:score});
    }
    add([],0);
  }
  // Curated profiles are explicit role-compatible teams, not arbitrary off-role picks.
  // Respect locks/exclusions and include each roster at most once.
  for (const p of [...rotationProfiles,...sourcedRosters(carry,rows),...(carry==='Mona'?monaCarryRosters():[]),...(carry==='Mualani'?mualaniCarryRosters():[]),...additionalMainDpsRosters(carry,rows),...extraPersonalRosters(carry),...(carry==='Columbina'?columbinaCarryRosters():[]),...expandedPersonalRosters(carry,rows),...budgetCoreDpsRosters(carry,rows),...compositionRosters(carry,rows)]) {
    const t=p.members;
    if(!Array.isArray(t)||t[0]!==carry||t.length!==4||new Set(t).size!==4||!oneTraveler(t)||!t.every(ok)||!locked.every(k=>t.includes(k)))continue;
    const id=t.slice(1).sort(byKey).join('+');
    const carryRole=p.role==='driver'?'driver':'main';
    if(!choices.has(id))choices.set(id,{
      members:[...t], carryRole,
      roles:Object.fromEntries(t.map((k,i)=>[k,[i?'Поддержка в проверенной ротации':carryRole==='driver'?'Драйвер реакций':'Основной урон']])),
      archetype:p.archetype??'curated',reason:p.reason??'Совместимый состав с готовой ротацией.',source:p.source,priority:priority(carry,t,cc)
    });
  }
  const all=[...choices.values()].sort((a,b)=>b.priority-a.priority||byKey(a.members.join('+'),b.members.join('+')));
  const raw=opts.limit??Infinity;
  const n=Number.isFinite(raw)?Math.max(0,Math.floor(raw)):all.length;
  const teams=all.slice(0,n); const warnings=[];
  if(!all.length)warnings.push('В заданных ограничениях нет полного совместимого отряда. Снимите закрепление или исключение.');
  if(teams.length<all.length)warnings.push('Лимит поиска: отобрано '+teams.length+' из '+all.length+' подходящих составов. Порядок не является прогнозом DPS.');
  return {teams,total:all.length,truncated:teams.length<all.length,warnings};
}
export const generateTeams = opts => findTeams(opts).teams;
