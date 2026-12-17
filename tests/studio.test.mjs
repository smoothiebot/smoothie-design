import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile, mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {session,withBrowser,settle,inspect} from '../scripts/browser.mjs'

test('The comparison ships exact, readable originals and edits a live page without touching the saved app',async()=>{
  const pair=JSON.parse((await readFile('gallery/sources.js','utf8')).split(' = ').slice(1).join(' = '))
  assert.equal(pair.estuary,await readFile('examples/estuary.html','utf8'))
  assert.equal(pair.departures,await readFile('examples/departures.html','utf8'))
  const out=await mkdtemp(join(tmpdir(),'studio-test-'))
  try{
    await withBrowser(async browser=>{
      const {page,open,errors}=await session(browser,'gallery/studio.html',{width:1390,height:900})
      await open()
      const a=page.frameLocator('[title="Preview A"]')
      const b=page.frameLocator('[title="Preview B"]')
      await page.locator('#size').selectOption('390,844')
      await page.waitForFunction(()=>document.querySelector('iframe').getBoundingClientRect().width===390)
      await settle(page)
      await a.locator('input[type=radio]').nth(1).press('Space')
      assert.equal(await a.locator('input:checked').inputValue(),'1')
      await a.getByRole('button').press('Enter')
      await b.locator('.walk').last().press('Enter')
      const horizon=await a.locator('svg').getAttribute('viewBox')
      const change=async(label,value)=>{
        await page.getByRole('slider',{name:label}).fill(value)
        await settle(page)
      }
      await change('Text measure A','25')
      await change('Image crop A','63')
      await change('Wave height B','44')
      assert.equal(await a.locator('input:checked').inputValue(),'1')
      assert.match(await a.locator('output').innerText(),/11:20/)
      assert.notEqual(await a.locator('svg').getAttribute('viewBox'),horizon)
      assert.match(await b.locator('output').innerText(),/17:00/)
      assert.equal(await a.locator('html').evaluate(n=>n.style.getPropertyValue('--measure')),'25ch')
      await page.evaluate(()=>window.scrollTo(0,0))
      await settle(page)
      await page.getByText('B only',{exact:true}).press('Enter')
      assert(!await page.locator('[title="Preview A"]').isVisible())
      await page.getByText('A only',{exact:true}).press('Enter')
      const pending=page.waitForEvent('download')
      await page.getByRole('button',{name:'Save HTML A'}).press('Enter')
      const dest=join(out,'standalone.html')
      await (await pending).saveAs(dest)
      const source=await readFile(dest,'utf8')
      assert.doesNotMatch(source,/postMessage|receive\(|Compare two (?:readings|layouts)|slider|iframe/)
      assert.match(source,/--measure:25ch!important/)
      await page.locator('#reset').press('Enter')
      await page.locator('input[type=file]').first().setInputFiles('examples/departures.html')
      await a.locator('.walk').first().waitFor()
      await page.goto(pathToFileURL(dest).href)
      assert.equal(await page.locator('html').evaluate(n=>getComputedStyle(n).getPropertyValue('--measure').trim()),'25ch')
      await page.getByRole('button').press('Enter')
      await page.reload()
      assert.match(await page.locator('output').innerText(),/06:05/)
      assert.deepEqual(errors,[])
    })
  }finally{await rm(out,{recursive:true,force:true})}
})

test('Both departure layouts save, switch, survive reload and clear by touch',async()=>{
  await withBrowser(async browser=>{
    for(const [width,height] of [[320,568],[390,844],[1280,800]])for(const id of ['estuary','departures']){
      const {page,open,errors,context}=await session(browser,'examples/'+id+'.html',{width,height},{isMobile:width<600,hasTouch:true})
      await open()
      async function toggle(i){
        if(id==='estuary'){
          await page.locator('label').nth(i).tap()
          await page.locator('button').tap()
        }else await page.locator('.walk').nth(i).tap()
      }
      await toggle(0)
      assert.match(await page.locator('output').innerText(),/06:05/)
      await toggle(1)
      await page.reload()
      assert.match(await page.locator('output').innerText(),/11:20/)
      await toggle(1)
      await page.reload()
      assert.doesNotMatch(await page.locator('output').innerText(),/11:20/)
      assert.deepEqual((await inspect(page.mainFrame())).errors,[])
      assert.deepEqual(errors,[])
      await context.close()
    }
  })
})

test('All gallery pages have matching source, usable previews, filtered results and keyboard dismissal',async()=>{
  const sources=JSON.parse((await readFile('gallery/sources.js','utf8')).split(' = ').slice(1).join(' = '))
  await withBrowser(async browser=>{
    for(const width of [320,390,1280]){
      const {page,open,errors,context}=await session(browser,'gallery/index.html',{width,height:800})
      await open()
      const items=page.locator('main article')
      assert.equal(await items.count(),12)
      for(const link of await items.locator('a').all()){
        const file=(await link.getAttribute('href')).split('/').at(-1)
        assert.equal(sources[file.slice(0,-5)],await readFile('examples/'+file,'utf8'))
        assert(await link.locator('img').evaluate(n=>n.naturalWidth>600))
      }
      await page.locator('select').selectOption({label:'Motion'})
      assert.equal(await page.locator('article:visible').count(),3)
      await page.getByRole('searchbox').fill('water')
      assert.equal(await page.locator('article:visible').count(),1)
      const source=page.getByRole('button',{name:/read source/i}).first()
      await source.press('Enter')
      assert.equal(await page.locator('pre').textContent(),sources.beacon)
      await page.keyboard.press('Escape')
      assert(await source.evaluate(n=>n===document.activeElement))
      await page.getByRole('searchbox').fill('missing')
      assert(await page.locator('#empty').isVisible())
      assert.deepEqual((await inspect(page.mainFrame())).errors,[])
      assert.deepEqual(errors,[])
      await context.close()
    }
  })
})

test('The field guide filters local rows by subject and use. Links resolve to matching decisions',async()=>{
  await withBrowser(async browser=>{
    const {page,open,errors}=await session(browser,'gallery/techniques.html',{width:390,height:844})
    await open()
    const items=await page.evaluate(()=>Array.from(items))
    const pages=new Map()
    for(const [,section,approach,title,action,check,file,line] of items){
      assert(section)
      if(!pages.has(file))pages.set(file,(await readFile('references/scene/'+file,'utf8')).split('\n'))
      assert.deepEqual(pages.get(file)[line-1].slice(1,-1).split('|').map(s=>s.trim()),[title,action,check,approach])
    }
    assert.equal(await page.locator('article').count(),items.length)
    assert(items.length>=156)
    // A short term can be a substring of an unrelated choice, like ACES in surfaces.
    const missed=await page.evaluate(()=>{
      const field=document.querySelector('input')
      const split=title=>title.split(/, (?![^()]*\))/)
      return Array.from(new Set(items.flatMap(row=>split(row[3])))).filter(term=>{
        field.value=term
        field.dispatchEvent(new Event('input'))
        const top=document.querySelector('article h2')
        return !top||!split(top.textContent).includes(term)
      })
    })
    assert.deepEqual(missed,[])
    await page.getByRole('searchbox').fill('DDGI')
    assert.equal(await page.locator('article').count(),1)
    await page.locator('#use').selectOption({label:'Art direction'})
    assert(await page.locator('#empty').isVisible())
    await page.getByRole('button',{name:'Reset'}).press('Enter')
    await page.locator('#subject').selectOption({label:'Motion, input and sound'})
    assert(await page.locator('article').count()>10)
    assert.deepEqual((await inspect(page.mainFrame())).errors,[])
    assert.deepEqual(errors,[])
  })
})

test('The light comparison synchronizes two views, isolates changes and exports only the chosen scene',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'lighting-test-'))
  try{
    await withBrowser(async browser=>{
      const source=pathToFileURL(join(process.cwd(),'gallery/studio.html')).href+'?study=light'
      const page=await browser.newPage({viewport:{width:1380,height:900}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.route(/^https?:/i,route=>route.abort())
      await page.goto(source)
      const a=page.frameLocator('[title="Preview A"]'),b=page.frameLocator('[title="Preview B"]')
      const canvas=frame=>frame.locator('canvas')
      const range=name=>page.getByRole('slider',{name,exact:true})
      if(!await canvas(a).isVisible()){
        await page.locator('[role="alert"]').filter({hasText:'WebGL 2'}).waitFor()
        t.diagnostic('This browser can display only the static version')
        return
      }
      const pixels=async frame=>canvas(frame).evaluate(el=>{
        const gl=el.getContext('webgl2')
        const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
        let hash=0
        for(let i=0;i<bytes.length;i+=52)hash=(Math.imul(31,hash)+bytes[i])>>>0
        return [el.width,el.height,hash]
      })
      async function update(name,value){
        await range(name).fill(value)
        await settle(page)
      }
      await update('Scene time','1.25')
      const initial=await pixels(a)
      const second=await pixels(b)
      for(const shot of [initial,second]){
        assert.deepEqual(shot.slice(0,2),[960,540])
        assert.notEqual(shot[2],0)
      }
      assert.notDeepEqual(second,initial)
      await update('Wave height B','1')
      assert.deepEqual(await pixels(b),initial)
      await update('Reflected light B','0.25')
      assert.notDeepEqual(await pixels(b),initial)
      assert.deepEqual(await pixels(a),initial)
      await update('Scene time','3.5')
      assert.notDeepEqual(await pixels(a),initial)
      const sample=await pixels(b)
      await update('Beam strength B','0')
      assert.notDeepEqual(await pixels(b),sample)
      const ready=await pixels(b)
      const pending=page.waitForEvent('download')
      await page.getByRole('button',{name:'Save HTML B'}).press('Enter')
      const path=join(dir,'evening.html')
      await (await pending).saveAs(path)
      const text=await readFile(path,'utf8')
      assert.match(text,/--reflection:0.25!important/)
      assert.doesNotMatch(text,/postMessage|study-time|window.__seekRender=true|Save HTML|iframe/)
      const check=await browser.newPage({viewport:{width:960,height:540}})
      await check.addInitScript(()=>{window.__recording=true})
      await check.goto(pathToFileURL(path).href)
      await check.evaluate(()=>window.__seek(3.5))
      assert.deepEqual(await pixels(check),ready)
      assert.equal(await check.locator('button').count(),0)
      await check.close()
      await page.locator('#size').selectOption('390,844')
      await settle(page)
      assert.equal((await pixels(b))[0],390)
      await page.locator('#reset').press('Enter')
      assert.equal(await range('Wave height B').inputValue(),'0.05')
      assert.equal(await range('Scene time').inputValue(),'2.8')
      assert.deepEqual(errors,[])
      await page.close()
    })
  }finally{await rm(dir,{recursive:true,force:true})}
})
