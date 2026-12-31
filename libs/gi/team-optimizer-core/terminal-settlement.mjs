// Evidence-backed terminal settlement for the exact existing sourced profiles.
// Native round markers prove actions were executed, NOT that their pending
// impacts landed. These are *final-only* waits: preserve every cycle's timing,
// then include the extra elapsed time in the native duration/DPS denominator.
// Delayed autonomous attacks beyond the evidenced terminal hit are not
// universally settled. Explicitly authored ordinary metadata remains capped.
const audited = Object.freeze({
  // 26 Dec paired Ganyu: Frostflake arrow/bloom pair (13 -> 14 each).
  'source-BMQBK8wRhDWL': ['Ganyu', /ganyu skill,aim,burst,aim,skill,aim:5;\s*$/, 27],
  // Same terminal Frostflake shot, identical distance and 10f travel default.
  'source-CphfRKpQLkJw': ['Ganyu', /ganyu aim:7;\s*$/, 27],
  // Wriothesley terminal Q has five strikes and Ousia; 75f recovers both.
  // This is only the four sourced profiles with this identical final branch.
  'source-ptHLktWdLz69': ['Wriothesley', /if \.wriothesley\.burst\.ready\s*\{\s*wriothesley burst;\s*\}\s*else\s*\{\s*wriothesley charge;\s*\}\s*$/, 75],
  'source-HRJtRgjJJb7L': ['Wriothesley', /if \.wriothesley\.burst\.ready\s*\{\s*wriothesley burst;\s*\}\s*else\s*\{\s*wriothesley charge;\s*\}\s*$/, 75],
  'source-zjgdgFWdwgk7': ['Wriothesley', /if \.wriothesley\.burst\.ready\s*\{\s*wriothesley burst;\s*\}\s*else\s*\{\s*wriothesley charge;\s*\}\s*$/, 75],
  'source-Dc8WNDfFzphF': ['Wriothesley', /if \.wriothesley\.burst\.ready\s*\{\s*wriothesley burst;\s*\}\s*else\s*\{\s*wriothesley charge;\s*\}\s*$/, 75],
  // Lyney arrows do arrive after a short tail, but the final outstanding
  // Grin-Malkin hat(s) detonate later. Raw paired 300f regressions restored
  // all intended delayed hat hits; the 5s increase is counted in DPS.
  // The 180f metadata cap is NOT raised for arbitrary profiles/custom input.
  'source-bw8MqrfHjWqH': ['Lyney', /lyney skill,aim:2;\s*$/, 300],
  'source-pQfTHHM8mTcr': ['Lyney', /if i < 5\s*\{\s*lyney skill,aim;\s*\}\s*else\s*\{\s*lyney aim,skill;\s*\}\s*$/, 300],
  // Chasca Odette/Qiqi: four missing shells on the last partial aimed shot;
  // same rotation with final 100f passes two/four-round paired control.
  'source-kqm-cb9466b0-5d3e-4ed0-87b7-2360bbc64514': ['Chasca', /if \.chasca\.burst\.ready\s*\{\s*chasca burst;\s*\}\s*else\s*\{\s*chasca aim\[bullets=4\];\s*\}\s*$/, 100],
  // Tartaglia source ends in ranged Q after leaving melee stance. Terminal
  // ranged Q had no damage despite success marker; 100f restores the impact.
  'source-878qCjdgdGGz': ['Tartaglia', /tartaglia burst;\s*$/, 100],
  // Native paired exact-source diagnostics 26 Dec: final 8-hit Equitable
  // Judgment begins after the marker, last impact +173f.
  'source-guide-cross-neuv-durin-xilonen-furina': ['Neuvillette', /neuvillette charge:2;\s*$/, 180],
  'source-guide-cross-neuv-durin-albedo-furina': ['Neuvillette', /neuvillette charge:2;\s*$/, 180],
  // Final CA triggers both projection hits at +26/+35f.
  'source-7GcTCcMQKhqN': ['Alhaitham', /alhaitham skill,attack:3,charge,attack:3,charge,attack:3,charge;\s*$/, 40],
  'source-rgkntWQdGHzw': ['Alhaitham', /alhaitham attack:3,dash,attack:3,skill,attack:3,dash,attack:3,charge,dash,attack:3,dash,attack:3,charge;\s*$/, 40],
  // Exact aliases with Tighnari finishing the same source: one Wreath and
  // eight Clusterbloom projectiles land after the marker, last at +45f.
  'source-WrBDMrqRLHtD': [['Tighnari','Dori'], /tighnari skill,aim:3;\s*$/, 50],
  // In the two E-CA-Q-2CA sources, C6's faster aimed shots leave the final
  // secondary Q shaft in flight until +53f. Keep C0–C5 and Dori unchanged.
  'source-bT8Wd6rGg7mN': [['Tighnari','RaidenShogun'], /tighnari skill,aim,burst,aim:2;\s*$/, 50,54],
  'source-zh6pJTNH7Jmb': [['Tighnari','RaidenShogun'], /tighnari skill,aim,burst,aim:2;\s*$/, 50,54],
  // Keqing and Tighnari lead aliases: both terminal Q-ready branches end in
  // two Wreath shots. The final Wreath and eight Clusterblooms resolve after
  // the last marker; C6 can also leave its last burst shaft pending at +53f.
  'source-tNCrtmpDPknf': [['Keqing','Tighnari'], /if \.tighnari\.burst\.ready\s*\{\s*tighnari burst,aim:2;\s*\}\s*else\s*\{\s*tighnari aim:2;\s*\}\s*$/, 54],
  // The final Hurricane arrow hits at +10f; its own Pressurized Collapse
  // follows at +43f. No wait is added between rounds. Both profiles
  // end on one remaining Hurricane shot at C0, C1 and C6.
  'source-jhwp9ptPhRcq': ['Faruzan', /faruzan aim:2,skill,aim:1;\s*$/, 44],
  'source-WnQDrQjwfqb9': [['Faruzan','KaedeharaKazuha'], /lanyan skill:2;faruzan aim:1;\s*$/, 44],
  // The two Bennett/Xiangling/Klee endings release N1C; the last CA lands +56f
  // (including the enhanced case). The Fischl/Durin source instead ends
  // on N3, whose last normal and optional same-frame hits land +10f.
  'source-guide-klee-bennett-xiangling-kaedeharakazuha': ['Klee', /(?:klee attack,charge;\s*){4}$/, 57],
  'source-guide-klee-bennett-xiangling-furina': ['Klee', /(?:klee attack,charge;\s*){4}$/, 57],
  'source-guide-cross-klee-durin-chev-fischl': ['Klee', /klee attack,skill\[release=0\],burst,attack:3,skill,(?:attack:3,){4}attack:3;\s*$/, 11],
  'source-kwkK9dtnBrMn': ['Yelan', /yelan skill,attack,aim;\s*$/, 12],
  'source-M7FR6fGJzzt7': ['Tartaglia', /tartaglia aim;\s*$/, 12],
  'source-GbBbjQPzhPgf': ['Tartaglia', /tartaglia aim;\s*$/, 12],
})
export function verifiedTerminalFrames(profile){
  // customProfile keeps the original server-owned profile ID only when the
  // user's body exactly matches the trusted base. Edited scripts use
  // custom-local and cannot inherit the special >180f audited exception.
  const exactCustomBase=profile?.kind==='custom'&&typeof profile.id==='string'&&profile.baseId===profile.id
  if(profile?.kind!=='curated'&&!exactCustomBase||typeof profile.id!=='string'||typeof profile.body!=='string')return null
  const id=profile.id.replace(/-(?:support-q-ready|oz-q-ready)$/,'')
  // KQM Sigewinne/Furina/Xiangling/Bennett ends on a FULL Q. Markers
  // fire on its first wave: C0–3 retain 5 pending waves, C4–6 retain
  // 13. Paired controls restore exactly 6/14 hits without changing prior rounds.
  if(id==='source-cycle2-sige-furina-xl-bennett'&&profile.members?.[0]==='Sigewinne'&&/sigewinne burst;\s*$/.test(profile.body))
    return Number.isInteger(profile.terminalConstellation)&&profile.terminalConstellation>=4?330:130
  const row=Object.hasOwn(audited,id)?audited[id]:null
  if(!row||!(Array.isArray(row[0])?row[0].includes(profile.members?.[0]):profile.members?.[0]===row[0])||!row[1].test(profile.body))return null
  return profile.terminalConstellation===6&&row[3]?row[3]:row[2]
}
export function terminalSettlementFrames(profile){
  const declared=Number.isInteger(profile?.settleFrames)&&profile.settleFrames>0&&profile.settleFrames<=180?profile.settleFrames:0
  return Math.max(declared,verifiedTerminalFrames(profile)??0)||null
}
export function withVerifiedTerminalSettlement(profile){
  const frames=verifiedTerminalFrames(profile)
  // Expose the actual behavior to profile dedup/history rather than only
  // applying it inside the subprocess configuration.
  return frames?{...profile,settleFrames:terminalSettlementFrames(profile)}:profile
}
