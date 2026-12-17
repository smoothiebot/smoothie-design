import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { session, withBrowser, inspect } from '../scripts/browser.mjs'

async function exercise(name,run){
  await withBrowser(async browser=>{
    for(const [width,height] of [[390,844],[1280,800]]){
      const {page,context,errors,open}=await session(browser,'examples/'+name+'.html',{width,height},{hasTouch:true,reducedMotion:'reduce'})
      try {
        await open()
        assert.deepEqual((await inspect(page.mainFrame())).errors,[])
        await run(page,width)
        assert.deepEqual(errors,[])
        assert.deepEqual((await inspect(page.mainFrame())).errors,[])
      } finally { await context.close() }
    }
  })
}

test('Rattle edits the playing loop, undoes a clear and exports the same bar',()=>exercise('rattle',async(p,width)=>{
  await p.locator('#play').tap()
  await p.waitForFunction(()=>document.querySelector('.strip .now')&&engine.state==='running')
  await p.waitForFunction(()=>marker>0)
  if(width<801)await p.getByText('Steps 9–16').tap()
  const snare=p.getByRole('button',{name:'Snare step 13',exact:true})
  await snare.press('Space')
  assert.equal(await snare.getAttribute('aria-pressed'),'false')
  await p.getByLabel('Increase tempo').tap()
  assert.equal(await p.locator('#rate').innerText(),'107')
  await p.locator('#play').tap()
  await p.locator('#clear').tap()
  assert(await p.locator('#bounce').isDisabled())
  await p.locator('#clear').tap()
  assert.equal(await snare.getAttribute('aria-pressed'),'false')
  assert.equal(await p.locator('.pad[aria-pressed=true]').count(),20)
  const pending=p.waitForEvent('download')
  await p.locator('#bounce').tap()
  const wav=await readFile(await (await pending).path())
  assert.equal(wav.toString('ascii',0,4),'RIFF')
  assert.equal(wav.toString('ascii',8,12),'WAVE')
  assert.equal(wav.readUInt32LE(24),44100)
  assert.equal(wav.length,44+2*Math.round(44100*240/107))
  assert.equal(wav.readUInt32LE(40),wav.length-44)
  assert(wav.slice(44).some(x=>x!==0))
  const sample=await p.evaluate(()=>Array.from(mix().slice(0,512),v=>Math.round(v*32767)))
  sample.forEach((v,i)=>assert.equal(wav.readInt16LE(44+2*i),v||0))
}))

test('Caterwaul resolves two overlaps, remembers the switch and restores a cleared plan',()=>exercise('caterwaul',async p=>{
  const pick=name=>p.getByRole('button',{name:new RegExp('^'+name)})
  await pick('Patio Static').tap()
  await pick('Polaroid Kid').tap()
  const other=pick('Hot Wire Club')
  assert.match(await other.innerText(),/40 min clash/)
  await other.tap()
  const detail=await p.locator('#detail').innerText()
  assert.match(detail,/Patio Static by 30 minutes/)
  assert.match(detail,/Polaroid Kid by 10 minutes/)
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#count').innerText(),'2')
  await other.tap()
  await p.locator('#replace').tap()
  await p.reload()
  await p.locator('#mine').tap()
  assert.equal(await p.locator('.set').count(),1)
  assert.equal(await other.getAttribute('aria-pressed'),'true')
  await p.locator('#reset').tap()
  assert(await p.locator('#empty').isVisible())
  await p.locator('#reset').tap()
  assert(await other.isVisible())
  await p.locator('#all').tap()
  await pick('The Gaps').tap()
  assert.equal(await p.locator('#count').innerText(),'2')
}))

test('Impressions keeps both prints aligned during zoom and the divider works by keyboard',()=>exercise('impressions',async p=>{
  const slider=p.getByRole('slider')
  assert.deepEqual(await p.locator('img').evaluateAll(img=>img.map(i=>i.naturalWidth)),[1686,1686])
  await slider.press('Home')
  assert.equal(await slider.inputValue(),'0')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const box=await p.locator('#window').boundingBox()
  await p.touchscreen.tap(box.x+box.width*.7,box.y+box.height/2)
  assert(Math.abs(Number(await slider.inputValue())-70)<2)
  for(const label of ['Foam','Mount Fuji','Crew','Full print']){
    const b=p.getByRole('button',{name:label,exact:true})
    await b.press('Enter')
    assert.equal(await b.getAttribute('aria-pressed'),'true')
    const widths=await p.locator('.print img').evaluateAll(img=>img.map(i=>i.getBoundingClientRect().width))
    assert(widths.every(w=>label==='Full print'?w<box.width*1.1:w>box.width*2))
  }
  await slider.press('End')
  assert.equal(await slider.inputValue(),'100')
  await p.locator('#records').press('Enter')
  assert(await p.locator('dialog').isVisible())
  await p.keyboard.press('Escape')
  assert(await p.locator('#records').evaluate(b=>b===document.activeElement))
}))
