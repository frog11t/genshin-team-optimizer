import {honorDionaRows} from './sourced-anastasya-diona-honor.mjs'
import {mzQueenQiCmcRows} from './sourced-mizuki-queen-qiqi-cmc.mjs'
import {arleAlyoshaRow} from './sourced-arle-alyosha-overload.mjs'
import {cmcEscoAlyoshaRows} from './sourced-cmc-esco-alyosha.mjs'
import {mizukiCmcRow} from './sourced-mizuki-cmc-sucrose.mjs'
import {sandEscoNicoleRows} from './sourced-sandrone-esco-nicole.mjs'
import {sandEscoRow} from './sourced-sandrone-prydwen.mjs'
import {arleNicoleReadyRow} from './sourced-arle-nicole-melt.mjs'
import {sandNicoleRows} from './sourced-sandrone-nicole-qq.mjs'
import {crossCharacterRows} from './sourced-cross-character-20261226.mjs'
import {honorF2pRows} from './sourced-anastasya-f2p.mjs'
import {sandQueenRow} from './sourced-sandrone-queen-swirl.mjs'
import {sandVodyRow} from './sourced-sandrone-vodyanitsa.mjs'
import {mizukiVodyanitsaRows} from './sourced-mizuki-vodyanitsa-20261226.mjs'
import {mizukiPremiumRow} from './sourced-mizuki-premium.mjs'
import {cynoMityaRows} from './sourced-cyno-mitya.mjs'
import {sandroneDanicaRows} from './sourced-sandrone-danica.mjs'
import {honorNoDanicaRow} from './sourced-anastasya-yae-alyosha.mjs'
import {mizukiLoveRow} from './sourced-mizuki-love.mjs'
import {mityaLoveRows} from './sourced-mitya-love.mjs'
import {vesnaLoveRow} from './sourced-vesna-love.mjs'

// A physical roster can have several verified source sequences. These views
// let each be found with a different character selected in the UI.
const rowById=new Map(),byTeam=new Map(),aliasRows=[]
const rosterKey=members=>members.length===4&&new Set(members).size===4?[members[0],...members.slice(1).sort()].join('|'):null
// Independently measured in owner GOOD on 96/96, four rounds: the two
// Diona and two Cryo Traveler variants. Publish exact existing aliases only.
// Multiple source orders may share a physical roster; keep every descriptor.
const mizukiAlternates=mizukiVodyanitsaRows.filter(r=>[
 'guide-mizuki-vodya-odette-traveler','guide-mizuki-vodya-odette-traveler-prydwen',
 'guide-mizuki-vodya-odette-diona','guide-mizuki-vodya-odette-diona-enhanced'].includes(r.id))
// The latest 7.3 Mizuki/Yae/Odette/Qiqi roster has three separately
// measured source orders (including required-Q and ready-Q at Qiqi C6).
// Only alias these exact rows, never broad-copy unrelated source rosters.
const qiqiVariants=crossCharacterRows.filter(r=>[
 'guide-cross-mizuki-odette-yae-qiqi','guide-cross-mizuki-odette-yae-qiqi-c6-ready',
 'guide-cross-mizuki-odette-yae-qiqi-c6-burst'].includes(r.id))
const fullViews=[vesnaLoveRow,...mityaLoveRows,mizukiLoveRow,honorNoDanicaRow,mizukiPremiumRow,...mizukiAlternates,...honorF2pRows,sandQueenRow,sandVodyRow,...qiqiVariants]
// Expose these existing sourced team rotations under Alyosha only.
// Preserve the original native slot order, source flags and action body.
const alyoshaOnly=[...cynoMityaRows,...sandroneDanicaRows,sandEscoRow,arleAlyoshaRow,...cmcEscoAlyoshaRows].filter(r=>r.members.includes('Alyosha'))
// Nicole is owned but her previously available source views require Varka.
// Add only the independently native-verified Nicole source orders, selected
// Nicole only (not a broad cross-product of every teammate).
const odetteOnly=[mizukiCmcRow]
const nicoleOnly=[...sandNicoleRows,arleNicoleReadyRow,...sandEscoNicoleRows]
// Two independently confirmed owner-account winners only. Diona's held-E
// variant does not assert her C6 Burst buff; Mizuki's Love source returns
// Tsaritsa at the end of each cycle for real automatic Triumph.
const dionaOnly=honorDionaRows.filter(r=>r.id==='anastasya-honor-yae-odette-diona-hybrid-e')
const anastasyaOnly=mzQueenQiCmcRows.filter(r=>r.id==='mizuki-queen-qi-cmc-mzq')
for(const origin of [...fullViews,...alyoshaOnly,...nicoleOnly,...odetteOnly,...dionaOnly,...anastasyaOnly])for(const selected of (alyoshaOnly.includes(origin)?['Alyosha']:nicoleOnly.includes(origin)?['Nicole']:odetteOnly.includes(origin)?['Odette']:dionaOnly.includes(origin)?['Diona']:anastasyaOnly.includes(origin)?['Anastasya']:origin.members.slice(1))){
 const members=[selected,...origin.members.filter(k=>k!==selected)]
 const id='stellar-as-'+selected.toLowerCase()+'-'+origin.id
 const descriptor={id:'source-'+id,selected,order:origin.members,sourceId:'source-'+origin.id}
 for(const suffix of (origin.sourcedReadyFallback?['']:['','-support-q-ready','-oz-q-ready']))rowById.set(descriptor.id+suffix,descriptor)
 const key=rosterKey(members),prior=byTeam.get(key)??[]
 byTeam.set(key,[...prior,descriptor])
 aliasRows.push({...origin,sourceOriginId:origin.id,carry:selected,members,id,role:'driver',chooserSourceOnly:true,requiresConstellations:{...(origin.requiresConstellations??{})}})
}
export const stellarSupportViews=Object.freeze(aliasRows)
export const stellarSupportGearSources=members=>Array.isArray(members)?byTeam.get(rosterKey(members))??[]:[]
export const stellarSupportGearSource=members=>stellarSupportGearSources(members)[0]
export function stellarSupportOrigin(profile){
 const d=rowById.get(profile?.id)??rowById.get(profile?.baseId)
 return d&&Array.isArray(profile.members)&&stellarSupportGearSources(profile.members).includes(d)?d:undefined
}
