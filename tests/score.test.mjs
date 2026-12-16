import {test, after} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {withBrowser,session,settle} from '../scripts/browser.mjs'
import {cueList,soundtrack} from '../scripts/audio.mjs'

const dir=mkdtempSync(join(tmpdir(),'score-test-'))
after(()=>rmSync(dir,{recursive:true,force:true}))
const audio=join(dir,'chime.wav'), html=join(dir,'check.html'), mp4=join(dir,'proof.mp4')
const cues=join(dir,'timing.json'), scene='examples/register.html'
const at=[0,.25,.625,1.125]
const ids=['proof','guide','align','inspect']
const data=ids.map((id,i)=>({id,at:at[i],caption:'Cue '+id}))
writeFileSync(cues,JSON.stringify(data))
// Known attacks allow testing decoded sound without any example recordings.
const rate=48000
const samples=Buffer.alloc(3*rate)
for(const start of at)for(let i=0;i<3000;i++)
  samples.writeInt16LE(Math.round(Math.sin(i*Math.PI/48)*11000),(start*rate+i)*2)
execFileSync('ffmpeg',['-v','error','-f','s16le','-ar',String(rate),'-ac','1','-i','pipe:0',audio],{input:samples})
const run=(id,...args)=>execFileSync(process.execPath,['scripts/'+id+'.mjs',...args],{timeout:120000,stdio:'pipe'})
test('Cue times, track type, capture mode and accidental truncation are checked',async()=>{
  assert.equal((await soundtrack(audio)).seconds,1.5)
  assert.deepEqual(await cueList(cues,1.5),data)
  for(const bad of [[data[0],data[0]],[data[2],data[1]],[data[0],{id:'proof',at:.1}],[{id:'end',at:1.5}]]){
    const file=join(dir,'bad.json')
    writeFileSync(file,JSON.stringify(bad))
    await assert.rejects(cueList(file,1.5))
  }
  assert.throws(()=>run('motion',scene,mp4,'1','320','180','8','--audio',audio),/longer/)
  assert.throws(()=>run('motion',scene,mp4+'.gif','2','320','180','8','--audio',audio),/cannot carry audio/)
  assert.throws(()=>run('motion','examples/orbit.html',mp4,'2','320','180','8','--cues',cues),/must use/)
})
test('Local audio preview follows actual playback, pauses, seeks backwards and changes caption',async()=>{
  run('track',scene,audio,cues,html)
  await withBrowser(async browser=>{
    const {page,errors,open}=await session(browser,html,{width:800,height:600})
    await open()
    await page.waitForFunction(()=>document.querySelector('audio').readyState>0&&document.querySelector('output').dataset.loaded)
    const frame=page.frames()[1]
    const seek=async(s,id)=>{
      await page.locator('audio').evaluate((a,t)=>{a.pause();a.currentTime=t},s)
      await frame.waitForFunction(id=>document.documentElement.dataset.cue===id,id)
      await settle(page)
      assert.equal(await page.locator('output').innerText(),'Cue '+id)
    }
    await seek(1.32,'inspect')
    await seek(.4,'guide')
    await page.locator('audio').evaluate(a=>{a.muted=true;return a.play()})
    await page.waitForFunction(()=>document.querySelector('audio').ended)
    await frame.waitForFunction(()=>document.documentElement.dataset.cue==='inspect')
    assert.deepEqual(errors,[])
  })
})
test('Inspect actual AAC attacks and plate registration before, during and after alignment',()=>{
  run('motion',scene,mp4,'1.5','480','270','16','--audio',audio,'--cues',cues)
  const decode=(...args)=>execFileSync('ffmpeg',['-v','error','-i',mp4,...args,'pipe:1'],{maxBuffer:15000000})
  const decoded=decode('-vn','-ar',String(rate),'-ac','1','-f','s16le')
  for(const start of at){
    const offset=Math.round(start*rate)
    let first=-1
    for(let j=Math.max(0,offset-1200);j<offset+1200;j++){
      if(Math.abs(decoded.readInt16LE(j*2))>2300){first=j;break}
    }
    assert(first>=0 && Math.abs(first-offset)<480,'Audio attack shifted by more than 10 ms')
  }
  const frames=decode('-an','-pix_fmt','rgb24','-f','rawvideo')
  const stride=480*270*3
  assert.equal(frames.length,24*stride)
  const countRed=n=>{
    let red=0
    for(let i=n*stride;i<(n+1)*stride;i+=3)if(frames[i]>160&&frames[i+1]<95)red++
    return red
  }
  assert(countRed(9)>1800)
  assert(countRed(14)<countRed(9)&&countRed(14)>140)
  assert(countRed(18)<100)
  for(const tick of [4,10,18]){
    const before=frames.subarray((tick-1)*stride+stride*.85,tick*stride)
    const after=frames.subarray(tick*stride+stride*.85,(tick+1)*stride)
    assert(!before.equals(after),'Timing caption must follow the cue')
  }
})
test('Reduced motion, explicit playback, static fallback and WebGL capture states',async()=>{
  await withBrowser(async browser=>{
    for(const name of ['register','beacon']){
      const {page,open,errors}=await session(browser,'examples/'+name+'.html',{width:640,height:360},{reducedMotion:'reduce'})
      await open()
      if(name==='register')assert.equal(await page.locator('html').getAttribute('data-cue'),'inspect')
      const fallback=name==='beacon'&&!await page.locator('canvas').isVisible()
      if(!fallback){
        await page.getByRole('button',{name:/play/i}).click()
        await page.getByRole('button',{name:'Pause'}).click()
        await page.addInitScript(()=>{window.__recording=true;window.__seekRender=true})
        await page.reload()
        assert.equal(await page.locator('button').count(),0)
        const pixels=async s=>{
          await page.evaluate(t=>window.__seek(t),s)
          await settle(page)
          return page.screenshot()
        }
        const first=await pixels(0)
        assert(!first.equals(await pixels(1.95)))
        assert(first.equals(await pixels(0)))
      }
      assert.deepEqual(errors,[])
    }
    const {page,open}=await session(browser,'examples/beacon.html',{width:390,height:844})
    await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
    await open()
    assert(await page.locator('svg').isVisible())
    assert(!await page.locator('canvas').isVisible())
    assert.equal(await page.getByRole('button').count(),0)
  })
})

test('A decoder error offers an explicit silent timeline without pretending to play audio',async()=>{
  const input=join(dir,'silent.html')
  run('track',scene,audio,cues,input)
  await withBrowser(async browser=>{
    const {page,errors,open}=await session(browser,input,{width:390,height:844})
    await open()
    await page.locator('audio').dispatchEvent('error')
    const slider=page.getByRole('slider',{name:/Silent timeline/})
    await slider.fill('1.3')
    const frame=page.frames()[1]
    await frame.waitForFunction(()=>document.documentElement.dataset.cue==='inspect')
    assert.equal(await page.locator('output').innerText(),'Cue inspect')
    await slider.fill('0.3')
    await frame.waitForFunction(()=>document.documentElement.dataset.cue==='guide')
    assert.equal(await page.locator('output').innerText(),'Cue guide')
    assert(await page.locator('audio').isHidden())
    assert.deepEqual(errors,[])
  })
})
