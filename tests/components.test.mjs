import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp, writeFile, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {withBrowser,session,settle} from '../scripts/browser.mjs'

const scratch = await mkdtemp(join(tmpdir(),'component-proof-'))
after(()=>rm(scratch,{recursive:true,force:true}))
const html = join(scratch,'frames.html')
const app = `
import * as React from 'react'
import {createRoot} from 'react-dom/client'
import {IosFrame} from './assets/ios_frame.jsx'
import {AndroidFrame} from './assets/android_frame.jsx'
import {BrowserWindow} from './assets/browser_window.jsx'
import {MacosWindow} from './assets/macos_window.jsx'
import {Stage, Sprite, Easing, interpolate, useSprite, useTime} from './assets/animations.jsx'
const root = createRoot(document.querySelector('main'))
function Stamp(){
  const {t,elapsed,duration} = useSprite()
  return <output>{JSON.stringify([useTime(), t, elapsed, duration])}</output>
}
const components = {IosFrame,AndroidFrame,BrowserWindow,MacosWindow}
window.example = (key, props) => {
  const Frame=components[key]
  root.render(Frame ? <Frame {...props}><button id="run">One</button><div style={{height:1200}}/><button id="finish">Two</button></Frame>
    : <Stage {...props}><Stamp/><Sprite start={0.5} end={1.5}><Stamp/></Sprite></Stage>)
}
window.curves = Easing
window.sample = interpolate
window.clearStage = () => root.render(null)
`
await build({stdin:{contents:app,resolveDir:process.cwd(),loader:'jsx'},outfile:join(scratch,'render.js'),bundle:true,minify:true})
await writeFile(html,'<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Frame check</title><style>body{margin:0}</style><main></main><script src="render.js"></script></html>')
async function example(page,key,props) {
  await page.evaluate(([key,props])=>window.example(key,props),[key,props])
  await settle(page)
}

test('Device indicators stay clear of scrollable content. Only app controls take focus',async()=>{
  await withBrowser(async browser=>{
    const {page,open,errors}=await session(browser,html,{width:800,height:800})
    await open()
    for (const key of ['AndroidFrame','IosFrame']) {
      for(const width of [280,320,414]) {
        await example(page,key,{width,height:510,darkMode:width===320,time:'11:28',battery:142,navStyle:'buttons'})
        await page.locator('#run').waitFor()
        const text=await page.locator('main').innerText()
        assert.match(text,/11:28/)
        assert.doesNotMatch(text,/142%/)
        const first=await page.locator('#run').boundingBox()
        assert(first.y>=25 && first.y<100)
        await page.locator('#run').focus()
        await page.keyboard.press('Tab')
        assert(await page.locator('#finish').evaluate(el=>el===document.activeElement))
        const bottom=await page.locator('#finish').boundingBox()
        assert(bottom.y+bottom.height<=510 && bottom.y>300)
        assert.equal(await page.evaluate(()=>window.scrollY),0)
        await page.evaluate(()=>window.clearStage())
        await settle(page)
      }
      await example(page,key,{width:355,height:520,showStatusBar:false,showHomeIndicator:false,showDynamicIsland:false,navStyle:'none'})
      if(key==='IosFrame')assert.doesNotMatch(await page.locator('main').innerText(),/9:41/)
    }
    assert.deepEqual(errors,[])
  })
})

test('Desktop frames contain long captions without changing content width',async()=>{
  await withBrowser(async browser=>{
    const {page,open,errors}=await session(browser,html,{width:800,height:600})
    await open()
    const long='A really long exhibition title '.repeat(12)
    for (const key of ['BrowserWindow','MacosWindow']) {
      await example(page,key,{width:320,height:330,title:long,url:'https://example.org/'+('x'.repeat(320)),darkMode:true})
      await page.locator('#run').waitFor()
      const size=await page.locator('#run').evaluate(b=>{
        let el=b.parentElement
        while(el && el.scrollHeight<=el.clientHeight)el=el.parentElement
        return [el?.clientWidth,el?.clientHeight, document.querySelector('main').firstElementChild.clientWidth]
      })
      assert.equal(size[0],320)
      assert.equal(size[1],330)
      assert(size[2]<=324,'Frame follows content width')
      assert.equal(await page.getByRole('button').count(),2)
    }
    assert.deepEqual(errors,[])
  })
})

test('A requested recording frame is repeatable across cuts. Curves have stable endpoints',async()=>{
  await withBrowser(async browser=>{
    const {page,open,errors}=await session(browser,html,{width:720,height:405})
    await page.addInitScript(()=>{window.__recording=true;window.__seekRender=true})
    await open()
    await example(page,'Stage',{width:720,height:405,duration:2})
    await page.waitForFunction(()=>window.__ready)
    const at=async t=>{
      await page.evaluate(t=>window.__seek(t),t)
      await settle(page)
      return (await page.locator('output').allTextContents()).map(s=>JSON.parse(s))
    }
    assert.equal((await at(-1))[0][0],0)
    const mid=await at(1)
    assert.deepEqual(mid[1],[1,.5,.5,1])
    assert.equal((await at(1.5)).length,1)
    assert.equal((await at(.499)).length,1)
    assert.equal((await at(.5))[1][1],0)
    assert.deepEqual(await at(1),mid)
    const last=(await at(3))[0][0]
    assert(last<2 && last>1.98)
    assert.equal(await page.locator('button,input').count(),0)
    for(const name of ['linear','easeIn','easeOut','easeInOut','expoOut','overshoot','spring','anticipation']){
      const points=await page.evaluate(n=>[0,.25,.5,.75,1].map(window.curves[n]),name)
      assert(Math.abs(points[0])<1e-8 && Math.abs(points.at(-1)-1)<1e-8)
      assert(points.every(Number.isFinite))
    }
    assert.deepEqual(await page.evaluate(()=>[-3,0,1,2,3].map(t=>window.sample(t,[0,2],[3,7],window.curves.easeIn))),[3,3,4,7,7])
    await page.evaluate(()=>window.clearStage())
    await settle(page)
    assert(!await page.evaluate(()=>window.__ready||window.__seek))
    assert.deepEqual(errors,[])
  })
})
