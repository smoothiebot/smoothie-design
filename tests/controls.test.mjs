import {test} from 'node:test'
import assert from 'node:assert/strict'
import {withBrowser,settle} from '../scripts/browser.mjs'
import {controlSnapshot,reviewTransition,watchControls} from '../scripts/controls.mjs'

test('Tab distinguishes visible, hidden, low-contrast and clipped focus. Hover detects a size change',async()=>{
  await withBrowser(async browser=>{
    const page=await browser.newPage()
    await page.setContent(`<style>button{margin:18px;padding:12px;outline:none;background:white}
      #first:focus-visible{outline:3px solid black;outline-offset:3px}
      #faint:focus-visible{outline:3px solid #eee}
      div{overflow:hidden;width:fit-content} #cut{margin:0}
      #cut:focus-visible{outline:3px solid navy} #first:hover{padding:20px}</style>
      <button id="first">First</button><button id="hidden">Hidden</button>
      <button id="faint">Faint</button><div><button id="cut">Clipped</button></div>`)
    const move=async (op='key',key='Tab')=>{
      const a=await page.evaluate(controlSnapshot),old=await page.screenshot()
      if(op==='key')await page.keyboard.press(key)
      else await page.locator(key).hover()
      await settle(page)
      return reviewTransition(a,await page.evaluate(controlSnapshot),[op,key],old,await page.screenshot()).map(n=>n.code)
    }
    assert.deepEqual(await move(),[])
    assert.deepEqual(await move(),['focus-appearance'])
    assert.deepEqual(await move(),['focus-appearance'])
    assert((await move()).includes('focus-obscured'))
    assert((await move('key','Shift+Tab')).includes('focus-appearance'))
    assert((await move('hover','#first')).includes('control-shift'))
  })
})

test('visible SVG insets, target size and vertical offset are advisory',async()=>{
  await withBrowser(async browser=>{
    const page=await browser.newPage()
    const sample=async (padding,offset)=>{
      await page.setContent(`<button style="display:flex;gap:6px;align-items:center;font:16px Arial;padding:10px 16px 10px ${padding}px">
      <svg width="24" height="24" style="transform:translateY(${offset}px)"><rect x="6" y="3" width="16" height="18"/></svg>Rent</button>
      <button aria-label="Close" style="width:18px;height:18px"></button>`)
      return (await page.evaluate(controlSnapshot)).issues.map(i=>i.code)
    }
    assert.deepEqual(await sample(10,0),['small-control'])
    const issues=await sample(16,6)
    assert(issues.includes('icon-alignment')&&issues.includes('optical-padding'))
  })
})

test('hover reports the resized button even when a focused neighbor also moves',async()=>{
  await withBrowser(async browser=>{
    const page=await browser.newPage()
    await page.setContent(`<style>button{padding:12px;margin:16px}#reserve:hover{padding:22px}</style>
      <button id="dates">Dates</button><button id="reserve">Reserve</button>`)
    await page.keyboard.press('Tab')
    const before=await page.evaluate(controlSnapshot)
    await page.locator('#reserve').hover()
    await settle(page)
    const findings=reviewTransition(before,await page.evaluate(controlSnapshot),['hover','#reserve'])
    assert.deepEqual(findings.map(n=>n.location),['#reserve','#dates'])
  })
})

test('A watched control can move briefly and settle. Scrolling makes a second comparison inconclusive.',async()=>{
  await withBrowser(async browser=>{
    const page=await browser.newPage()
    await page.setContent('<button id="b">Next</button><div style="height:2000px"></div>')
    const start=performance.now()
    const watch=await watchControls(page,['#b'])
    await page.locator('#b').evaluate(el=>el.style.translate='18px')
    await watch.sample(0,start)
    await page.locator('#b').evaluate(el=>el.style.translate='none')
    const result=await watch.finish(start)
    assert.equal(result.issues[0].code,'neighbor-shift')
    assert.deepEqual(result.before.targets,result.samples.at(-1).targets)
    const second=await watchControls(page,['#b'])
    await page.evaluate(()=>scrollTo(0,60))
    assert.equal((await second.finish(start)).issues[0].code,'neighbor-inconclusive')
  })
})
