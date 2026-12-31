import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,chmod,utimes,rename,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {supportsSeed,hasNativeRoundProof,NATIVE_ROUND_PROOF_ENGINE_REVISION} from '../../libs/gi/team-optimizer-core/sim-adapter.mjs'
const supported=NATIVE_ROUND_PROOF_ENGINE_REVISION
function body(ver,feature,{transient=false,empty=false}={}) {
 const guard=transient?`if [ ! -e "$0.$1.seen" ]; then : > "$0.$1.seen"; ${empty?'exit 0':'exit 1'}; fi\n`:''
 return `#!/bin/sh\n${guard}if [ "$1" = "-h" ]; then printf '%s\\n' '${feature}'; else printf '%s\\n' '${ver}'; fi\n`
}
async function make(dir,name,code,when=new Date(1700000000000)){
 const p=join(dir,name);await writeFile(p,code);await chmod(p,0o755);await utimes(p,when,when);return p
}
for(const empty of [false,true]){
 test('an initial '+(empty?'empty successful':'failed')+' version/help probe does not disable strict searches until server restart',{skip:process.platform==='win32'},async()=>{
  const dir=await mkdtemp(join(tmpdir(),'gto-native-probe-'))
  try{
   const p=await make(dir,'sim',body(supported,'  -seed value',{transient:true,empty}))
   assert.deepEqual(await Promise.all([hasNativeRoundProof(p),supportsSeed(p)]),[false,false])
   assert.deepEqual(await Promise.all([hasNativeRoundProof(p),supportsSeed(p)]),[true,true])
  }finally{await rm(dir,{recursive:true,force:true})}
 })
}
test('atomic replacement with the same timestamp and file size refreshes both revision and CLI flags',{skip:process.platform==='win32'},async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gto-native-probe-'))
 try{
  const p=await make(dir,'sim',body(supported,'  -seed value'))
  assert.deepEqual(await Promise.all([hasNativeRoundProof(p),supportsSeed(p)]),[true,true])
  const other=await make(dir,'new-sim',body('x'.repeat(supported.length),'  -nope value'));await rename(other,p)
  assert.deepEqual(await Promise.all([hasNativeRoundProof(p),supportsSeed(p)]),[false,false])
 }finally{await rm(dir,{recursive:true,force:true})}
})
