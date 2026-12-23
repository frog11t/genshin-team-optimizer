// Native gcsim BucketStats: each row is the across-runs mean DAMAGE in a
// fixed frame bin, not instantaneous DPS and not a max from any one run.
// See pinned engine pkg/stats/damage/damage.go and pkg/agg/damage/damage.go.
const FRAMES_PER_SECOND=60
export const PEAK_START_SECONDS=10
export function meanCumulativePeak(damageBuckets, shortestRun, startSeconds=PEAK_START_SECONDS){
 const {bucket_size:frames,buckets}=damageBuckets??{}
 if(!Number.isInteger(frames)||frames<1||!Array.isArray(buckets)||
   !Number.isFinite(shortestRun)||!Number.isFinite(startSeconds)||startSeconds<=0||shortestRun<startSeconds)return null
 const until=Math.min(buckets.length,Math.floor((shortestRun*FRAMES_PER_SECOND+1e-7)/frames))
 let cumulative=0, best=null
 for(let i=0;i<until;i++){
  const row=buckets[i]
  // A missing row is not a zero-damage interval. The engine emits mean:0
  // for a real empty interval, which still counts towards elapsed time.
  if(!Number.isFinite(row?.mean)||row.mean<0)return null
  cumulative+=row.mean
  const atSeconds=(i+1)*frames/FRAMES_PER_SECOND
  if(atSeconds<startSeconds||cumulative<=0||!Number.isFinite(cumulative))continue
  const value=cumulative/atSeconds
  if(!best||value>best.dps)best={dps:value,atSeconds}
 }
 return best?{...best,method:'mean-cumulative',fromSeconds:startSeconds,stepSeconds:frames/FRAMES_PER_SECOND,untilSeconds:until*frames/FRAMES_PER_SECOND}:null
}

