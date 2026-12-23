// Only compare authored mechanical families. Different lengths, Q counts,
// sets and support orders alone cannot prove that one rotation is easier.
const mavEase='Заряженные атаки без кикфлипов и точных отмен.'
const skirkEase='Серии из пяти обычных атак, без отмены шагом.'
// Audited local IDs in rotation-profiles.mjs; not dynamically inferred from labels.
const mavPlain=new Set(['mav-3','mav-more-01','mav-more-02','mav-more-03','mav-more-06','mav-more-08',
 'mav-more-09','mav-more-11','mav-more-12','mav-more-14','mav-more-16','mav-more-17','mav-more-19','mav-more-25','mav-more-26'])
const mavFlip=new Set(['mav-1','mav-2','mav-4','mav-5','mav-more-04','mav-more-05','mav-more-07','mav-more-07-guarded-citlali-eq','mav-more-07-guarded-citlali-particle-catch',
 'mav-more-10','mav-more-18','mav-more-20','mav-more-21','mav-more-22','mav-more-24'])
const skirkPlain=new Set(['skirk-old-1','skirk-old-2','skirk-old-3','skirk-old-4','skirk-old-6'])
const technical=Object.freeze({level:'technical'})
const mavEasy=Object.freeze({level:'easy',reason:mavEase})
const skirkEasy=Object.freeze({level:'easy',reason:skirkEase})
// https://keqingmains.com/q/mavuika-quickguide/#Combos
// https://mobalytics.gg/genshin-impact/characters/mavuika-build-guide (Buffer Cancels)
// https://keqingmains.com/q/skirk-quickguide/#Combos
export function rotationEase(carry,p){
 if(!p||!['curated','generated','composed'].includes(p.kind)||typeof p.id!=='string')return null
 const id=p.id.replace(/-ttds-[a-z]+$/,'')
 if(carry==='Mavuika'){
  if(mavPlain.has(id)||['generated-mavuika-hold','generated-mavuika-setup-order'].includes(id)||
    ['jump-start','continuous','long-control'].includes(p.carryComboId))return mavEasy
  if(mavFlip.has(id)||id==='generated-mavuika-flip'||
    ['split-final','short-dashes'].includes(p.carryComboId))return technical
 }
 if(carry==='Skirk'){
  if(skirkPlain.has(id)||id==='generated-skirk-n5-control'||['baseline','c2-basic'].includes(p.carryComboId))return skirkEasy
  if(['skirk-dual-window-no-n3','generated-skirk-no-n5','generated-skirk-late-hydro'].includes(id)||
    p.carryComboId==='walk-cancel')return technical
 }
 return null
}
