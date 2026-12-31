// Both stock templates share one trace-verified final Nefer combo. Their
// openers can be edited independently; credit the ending only while retained.
const nativeIds=new Set(['nefer-two-swaps','nefer-simple'])
const compact=s=>s.replace(/\s+/g,'')
export function editedNeferTail(base,body){
 if(!nativeIds.has(base?.id)||typeof base.body!=='string'||typeof body!=='string')return undefined
 const anchor=base.body.lastIndexOf('nefer skill,charge,')
 return anchor>=0&&compact(body).endsWith(compact(base.body.slice(anchor)))?'nefer-two-swaps':undefined
}
const permitted=p=>nativeIds.has(p?.id)||p?.customTail==='nefer-two-swaps'
export const hasNeferTerminalTail=p=>permitted(p)&&typeof p.body==='string'&&/\bnefer\s+burst\s*;/.test(p.body)
export function instrumentNeferTerminalBurst(body){
 // An added opener can contain another Q. Only execution of the terminal
 // Q changes the last-hit settlement; otherwise keep the longer CA window.
 const match=[...body.matchAll(/\bnefer\s+burst\s*;/g)].at(-1)
 if(!match)return body
 const pos=match.index+match[0].length
 return 'goTeamTail=55; '+body.slice(0,pos)+' goTeamTail=30;'+body.slice(pos)
}
