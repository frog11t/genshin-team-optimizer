// Interoperability with the pinned paired-seed1 engine's non-cryptographic
// Monte Carlo generator (pkg/simulator/simulator.go, Go 1.27 math/rand/v2 PCG).
// First trial only. Match native min_seed==max_seed in a one-trial CALIBRATION
// test; production still calculates the full requested ensemble.
const mask64=(1n<<64n)-1n
const int63=mask64>>1n
const pairKey=0x87ca5f4138712c35n
const multiplier=(2549297995355413924n<<64n)+4865540595714422341n
const increment=(6364136223846793005n<<64n)+1442695040888963407n
export function firstPairedTrialSeed(input){
 if(!Number.isSafeInteger(input)||input<=0||input>2147483647)throw Error('Недопустимый seed контрольного прогона.')
 const next=BigInt.asUintN(128,((BigInt(input)<<64n)|pairKey)*multiplier+increment)
 const hi=next>>64n,lo=next&mask64
 const mixed=BigInt.asUintN(64,(hi^(hi>>32n))*0xda942042e4dd58b5n)
 const first=((mixed^(mixed>>48n))*(lo|1n))&int63
 // -nr -seed 0 means random. Do not substitute an unrelated sample.
 if(first===0n)throw Error('Движок не может воспроизвести нулевой seed контролного прогона.')
 return first.toString()
}
