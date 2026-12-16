import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {withBrowser,session,settle} from '../scripts/browser.mjs'

const file='examples/skip.html'
const source=readFileSync(file,'utf8').match(/<script id="course">([\s\S]*?)<\/script>/)[1]
function start(){
  const g=runInNewContext(source+';course()')
  g.steps=n=>{for(let i=0;i<n;i++)g.step()}
  g.press()
  return g
}
test('A jump crosses the correct roof. Late input expires and early input is spent once',()=>{
  for(const late of [0,10,11]){
    const g=start()
    g.steps(129+late)
    assert.equal(g.state.x,258+2*late)
    g.press()
    g.steps(72)
    assert.equal(g.state.phase,late<=10?'running':'missed')
    assert.equal(g.state.roof,late<=10?2:1)
  }
  for(const early of [12,13]){
    const g=start()
    g.steps(72-early)
    g.press()
    g.press()
    g.steps(early)
    assert.equal(g.state.jumps,early===12?2:1)
    g.reset()
    assert.equal(g.state.queuedUntil,-1)
    assert.equal(g.state.jumps,0)
  }
})
test('The whole timed route can be completed. A deliberately missed edge stops progress',()=>{
  const g=start()
  g.steps(72)
  for(const edge of g.edges.slice(1)){
    g.steps((edge-20-g.state.x)/2)
    g.press()
    g.steps(72)
  }
  assert.equal(g.state.phase,'done')
  assert.equal(g.state.roof,6)
  assert.equal(g.state.jumps,6)
  g.press()
  assert.equal(g.state.phase,'ready')
  g.press()
  g.steps(200)
  assert.equal(g.state.phase,'missed')
  assert.equal(g.state.roof,1)
})
test('Reduced motion, untimed completion, restart, touch target and repeat keys',async()=>{
  await withBrowser(async browser=>{
    for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){
      const {page,errors,open,context}=await session(browser,file,{width,height},
        {reducedMotion:'reduce',hasTouch:true,isMobile:width<900})
      await open()
      const play=page.locator('#jump')
      const pos=await play.boundingBox()
      assert(pos.y+pos.height<=height)
      assert(await page.locator('#calm').isChecked())
      await page.keyboard.down('Space')
      await page.keyboard.down('Space')
      await page.keyboard.up('Space')
      assert.equal(await page.locator('#score').innerText(),'1 / 6 gaps')
      for(let i=0;i<5;i++)await play.tap()
      assert.equal(await page.locator('#status').innerText(),'Mail delivered!')
      await play.press('Enter')
      assert.equal(await page.locator('#score').innerText(),'0 / 6 gaps')
      await page.locator('#calm').uncheck()
      await play.tap()
      await settle(page)
      const target=await play.boundingBox()
      assert(Math.abs(pos.x-target.x)<1&&Math.abs(pos.width-target.width)<1&&Math.abs(pos.y-target.y)<1)
      await page.waitForFunction(()=>document.querySelector('#status').innerText==='Missed the roof.')
      await play.tap()
      assert.equal(await page.locator('#jump').innerText(),'Hop')
      assert.deepEqual(errors,[])
      await context.close()
    }
  })
})
