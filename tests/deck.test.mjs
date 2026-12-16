import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PDFDocument} from 'pdf-lib'
import {execFileSync} from 'node:child_process'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {session,settle,withBrowser,inspect} from '../scripts/browser.mjs'

const input='examples/folding.html'
test('Deck fits, presents, moves focus, protects inputs, prints all pages and restores a deep link',async()=>{
  await withBrowser(async browser=>{
    for(const [width,height] of [[320,568],[1280,800],[844,390]]){
      const {page,open,errors}=await session(browser,input,{width,height},{hasTouch:true,isMobile:width===320})
      await open()
      const selected=page.locator('[data-slide]:visible')
      const current=async index=>{
        await settle(page)
        assert.equal(await selected.count(),1)
        assert.equal(await selected.getAttribute('aria-label'),['Workshop cover','Making the first fold'][index])
        const r=await selected.boundingBox()
        const bar=await page.locator('nav').boundingBox()
        assert(r.x>=-.5&&r.y>=-.5&&r.x+r.width<width+.5&&r.y+r.height<=bar.y+.5)
        assert(Math.abs(r.width/r.height-16/9)<.001)
      }
      await current(0)
      const reader=page.locator('.paper-reader')
      assert.equal(await reader.isVisible(),width===320)
      if(width===320)assert.match(await reader.innerText(),/one sheet/)
      await page.keyboard.press('End')
      if(width===320)assert.match(await reader.innerText(),/left third/)
      await current(1)
      await page.reload()
      await current(1)
      await page.keyboard.press('ArrowLeft')
      await current(0)
      const show=page.getByRole('button',{name:'Overview',exact:true})
      await show.tap()
      const first=page.locator('dialog button[aria-current]')
      assert(await first.evaluate(n=>n===document.activeElement))
      assert.equal(await page.locator('dialog img').count(),2)
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Enter')
      await current(1)
      await page.waitForFunction(()=>document.activeElement?.textContent==='Overview')
      await page.keyboard.press('Space')
      assert(await page.locator('dialog').isVisible())
      await page.keyboard.press('Escape')
      await page.waitForFunction(()=>document.activeElement?.textContent==='Overview')
      await page.keyboard.press('Home')
      await current(0)
      await page.evaluate(()=>{
        const input=document.createElement('input')
        document.querySelector('[data-current]').append(input)
        input.focus()
      })
      await page.keyboard.press('ArrowRight')
      await current(0)
      await page.locator('input').evaluate(n=>n.remove())
      await page.locator('[data-next]').tap()
      await current(1)
      await page.keyboard.press('o')
      await page.emulateMedia({media:'print'})
      assert.equal(await selected.count(),2)
      assert.equal(await page.locator('nav:visible, dialog:visible, .paper-reader:visible').count(),0)
      const pdf=await PDFDocument.load(await page.pdf({preferCSSPageSize:true,printBackground:true}))
      assert.equal(pdf.getPageCount(),2)
      assert.deepEqual(errors,[])
    }
  })
})
test('Thumbnails are deterministic, complete and free of controls',async()=>{
  const out=await mkdtemp(join(tmpdir(),'print-check-'))
  try{
    execFileSync(process.execPath,['scripts/thumbs.mjs',input,out,'320'])
    for(const [name,paper] of [['01',[255,249,233]],['02',[23,47,41]]]){
      const png=PNG.sync.read(await readFile(join(out,name+'.png')))
      assert.deepEqual([png.width,png.height],[320,180])
      assert.deepEqual([...png.data.subarray(0,3)],paper)
      assert.deepEqual([...png.data.subarray(-4,-1)],paper)
    }
  }finally{await rm(out,{recursive:true,force:true})}
})
