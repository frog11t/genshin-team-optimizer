// Keep distinct simulator invocations even when their action text matches.
const pairs=o=>Object.entries(o??{}).sort(([a],[b])=>a<b?-1:a>b?1:0)
export const rotationBehaviorKey=p=>JSON.stringify([p?.active,p?.body??p?.id,p?.members,p?.distance,pairs(p?.requiredBursts),p?.settleFrames,p?.id==='nefer-two-swaps'?'nefer-two-swaps':p?.customTail,...(p?.maxRounds===undefined?[]:[p.maxRounds]),...(p?.swapDelayFrames===30?['swap-delay',30]:[])])
