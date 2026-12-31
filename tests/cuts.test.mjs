import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {PNG} from 'pngjs'
import {timing} from '../scripts/cuts.mjs'

test('Count a shared transition once and keep the overlay on its own clock',()=>{
  const overlap=timing({shots:[60,60],overlaps:[12]})
  assert.deepEqual(overlap.ranges,[{start:0,end:60},{start:48,end:108}])
  assert.deepEqual(overlap.samples,[0,47,48,49,59,60,61,106,107])
  const overlay=timing({shots:[60,60],overlays:[{start:54,frames:12}]})
  assert.equal(overlay.frames,120)
  assert.deepEqual(overlay.samples,[0,53,54,55,59,60,61,65,66,67,118,119])
  assert.throws(()=>timing({shots:[10,10,10],overlaps:[5,5]}))
  assert.throws(()=>timing({shots:[10],overlays:[{start:8,frames:3}]}))
  assert.throws(()=>timing({shots:[0]}))
})

test('Decode the one-frame flash exactly at a cut and reject the wrong length',()=>{
  const dir=mkdtempSync(join(tmpdir(),'cut-check-'))
  try{
    const video=join(dir,'test.mp4'),plan=join(dir,'plan.json'),out=join(dir,'review')
    execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=black:s=96x64:r=12:d=1',
      '-vf',"drawbox=color=white:t=fill:enable='eq(n,6)'",'-c:v','libx264',video])
    const run=shots=>{
      writeFileSync(plan,JSON.stringify({shots}))
      execFileSync(process.execPath,['scripts/cuts.mjs',video,plan,out],{stdio:'pipe'})
    }
    assert.throws(()=>run([6,5]),/Expected 11 frames, decoded 12/)
    run([6,6])
    const result=JSON.parse(readFileSync(join(out,'frames.json')))
    const brightness=f=>PNG.sync.read(readFileSync(join(out,result.images.find(i=>i.frame===f).file))).data[0]
    assert(brightness(5)<10&&brightness(6)>245&&brightness(7)<10)
    assert.throws(()=>run([6,6]),/EEXIST/)
  }finally{rmSync(dir,{recursive:true,force:true})}
})
