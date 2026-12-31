import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import axe from 'axe-core'
import {contrast} from './contrast.mjs'
import {digest,inventory} from './contracts.mjs'
import {controlSnapshot,reviewTransition,watchControls} from './controls.mjs'
import {observeDesign} from './signals.mjs'
import {lookBack} from './history.mjs'
import {inspect, session, settle, withBrowser} from './browser.mjs'

const [input, out, plan] = process.argv.slice(2)
if (!input || !out) throw Error('node scripts/verify.mjs INPUT OUT_DIR [plan.json]')
const defaults=[[320,568],[375,812],[414,896],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]]
const {sizes = defaults, steps = [], moments = [], reduced = false, project, ready, pixels=true} = plan ? JSON.parse(await readFile(plan,'utf8')) : {}
if (!Array.isArray(sizes)||!sizes.length||!sizes.every(s=>Array.isArray(s)&&s.length===2&&s.every(n=>Number.isInteger(n)&&n>0))||
   new Set(sizes.map(s=>s.join('x'))).size!==sizes.length)throw Error('Provide unique [width,height] pairs')
if (!Array.isArray(steps)||steps.some(s=>!Array.isArray(s)))throw Error('Steps must be arrays')
if(!Array.isArray(moments) || new Set(moments.map(m=>m?.step)).size!==moments.length ||
   moments.some(m=>!Number.isInteger(m?.step)||m.step<1||m.step>steps.length||
     !Array.isArray(m.at)||!m.at.length||m.at.length>16||
     m.at.some((t,i)=>!Number.isInteger(t)||t<0||t>10000||(i>0&&t<=m.at[i-1]))||
     ('stable' in m&&(!Array.isArray(m.stable)||!m.stable.length||m.stable.length>16||
       new Set(m.stable).size!==m.stable.length||m.stable.some(s=>typeof s!=='string'||!s.trim())))||
     (('moving' in m||'protect' in m)&&[m.moving,m.protect].some(x=>typeof x!=='string'||!x.trim()))))
  throw Error('Each moment needs a unique step, 1 to 16 increasing times in ms (0–10000) and optionally both moving and protect selectors or 1 to 16 distinct stable selectors')

// Observe the real transition. Freezing the timeline or replaying the action could change the app.
async function sampleTransition(page,plan,base,start,watch){
  const frames=[]
  for(const target of plan.at){
    const delay=target-(performance.now()-start)
    if(delay>0)await page.waitForTimeout(delay)
    const shot=base+'-at-'+target+'.png'
    const from=Math.round(performance.now()-start)
    if(watch)await watch.sample(target,start)
    const geometry=plan.moving?await page.evaluate(({moving,protect})=>{
      function boxes(selector){
        return Array.from(document.querySelectorAll(selector)).flatMap(el=>{
          const style=getComputedStyle(el),r=el.getBoundingClientRect()
          if(style.visibility!=='visible'||+style.opacity===0||!r.width||!r.height||
            r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return []
          return [r]
        })
      }
      const decorations=boxes(moving),important=boxes(protect)
      const crossings=decorations.filter(a=>important.some(b=>
        a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top)).length
      return {moving:decorations.length,protected:important.length,crossings}
    },plan):{}
    await page.screenshot({path:join(out,shot)})
    frames.push({shot,target,from,to:Math.round(performance.now()-start),...geometry})
  }
  return frames
}
const auditLog={schema:2,plan:digest(JSON.stringify({steps,reduced,ready,pixels,...(moments.length?{moments}:{})})),steps:steps.length,views:[],ideas:[]}
const seen=new Set()
function note(item,width){
  const key=item.code+' '+item.location
  if(seen.has(key))return
  auditLog.ideas.push({...item,width})
  seen.add(key)
}
await mkdir(out, {recursive:true,mode:0o700})
const report = []
async function act(page, step) {
  const [op, target, value] = step
  if(op==='reload'){await page.reload({waitUntil:'load'});return}
  if(typeof target!=='string'||!target)throw Error('Selector or key required for '+op)
  const el = page.locator(target)
  switch (op) {
    case 'text':
    case 'exact':
    case 'attribute':
    case 'value': {
      if(op==='attribute'&&(!Array.isArray(value)||value.length!==2))throw Error('Expected [attribute, value]')
      const rendered=op==='text'||op==='exact'
      if(op==='text'&&(typeof value!=='string'||!value))throw Error('Expected text is required')
      await el.waitFor({state:rendered?'visible':'attached'})
      const until=Date.now()+4000
      for(;;){
        const found=rendered?(await el.innerText()).trim():op==='value'?await el.inputValue():await el.getAttribute(value[0])
        const match=op==='text'?found.replace(/\s+/g,' ').toLowerCase().includes(value.replace(/\s+/g,' ').toLowerCase()):
          found===(op==='attribute'?value[1]:value)
        if(match&&(!rendered||await el.isVisible()))break
        if(Date.now()>=until)throw Error(op+' assertion failed on '+target)
        await page.waitForTimeout(60)
      }
      break
    }
    case 'reach': {
      await el.waitFor({state:'visible'})
      const issue=await el.evaluate(node=>{
        const r=node.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2
        if(r.left<-.5 || r.top<-.5 || r.right>innerWidth+.5 || r.bottom>innerHeight+.5)
          return 'outside viewport'
        const hit=node.getRootNode().elementFromPoint(x,y)
        return node.contains(hit)?null:'center covered or pointer events disabled'
      })
      if(issue) throw Error(target+' '+issue)
      break
    }
    case 'enabled':
    case 'disabled':
      if(await el.isDisabled() !== (op==='disabled')) throw Error(target+' expected '+op)
      break
    case 'activate':
      if(await el.isDisabled()) throw Error(target+' is disabled')
      if(await page.evaluate(()=>navigator.maxTouchPoints>0)) await el.tap()
      else {
        await el.focus()
        if(!await el.evaluate(node=>node===node.getRootNode().activeElement)) throw Error('Cannot focus '+target)
        await page.keyboard.press('Enter')
      }
      break
    case 'hover': await el.hover(); break
    case 'click': await el.click(); break
    case 'fill': await el.fill(value); break
    case 'key': await page.keyboard.press(target); break
    case 'visible': await el.waitFor({state:'visible'}); break
    case 'hidden': await el.waitFor({state:'hidden'}); break
    case 'focus':
      if (!await el.evaluate(node => node === document.activeElement)) throw Error('Unexpected focus')
      break
    default: throw Error('Unknown operation ' + op)
  }
}
async function audit(page) {
  const result = await page.evaluate(async source => {
    if (!globalThis.axe) (0,eval)(source)
    const {violations, incomplete} = await globalThis.axe.run(document, {
      // An extra XHR for a file URL fails even when Chrome loaded the stylesheet.
      ...(location.protocol==='file:'?{preload:false}:{}),
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
    })
    const label = v => v.id + ' ' + v.nodes.map(n=>n.target.join(' ')).slice(0,6).join(', ')
    return {errors:violations.map(label),review:[],targets:incomplete.filter(v=>v.id==='color-contrast').flatMap(v=>v.nodes.map(n=>n.target))}
  },axe.source)
  return result
}

await withBrowser(async browser => {
  for (const [width,height] of sizes) {
    const {context, page, errors, open} = await session(browser,input,{width,height},{
      isMobile:width < 600,hasTouch:width < 600,reducedMotion:reduced?'reduce':'no-preference'
    })
    const entry = {width,height,errors,states:[]}
    report.push(entry)
    let stage = 0, previousControls, previousShot
    try {
      await open()
      if(ready)await page.locator(ready).waitFor({state:'visible'})
      for (stage = 0; stage <= steps.length; stage++) {
        const moment=moments.find(m=>m.step===stage)
        const watch=moment?.stable?await watchControls(page,moment.stable):null
        if(stage)await act(page,steps[stage-1])
        const start=performance.now()
        const frames=moment?await sampleTransition(page,moment,[width,height,stage].join('-'),start,watch):[]
        await settle(page)
        const stability=watch?await watch.finish(start):null
        const shot = [width,height,stage].join('-')+'.png'
        const rendered=await page.screenshot({path:join(out,shot),fullPage:true})
        const [wcag,contract,...checks]=await Promise.all([audit(page),inventory(page),...page.frames().map(inspect)])
        const results=[wcag,...checks]
        const review=results.flatMap(r=>r.review)
        const view={width,height,stage,shot,contract}
        const controls=await page.evaluate(controlSnapshot)
        const findings=stage?reviewTransition(previousControls,controls,steps[stage-1],previousShot,pixels?rendered:null):[]
        if(stability)findings.push(...stability.issues)
        for(const item of findings){
          review.push(item.code+' '+item.location+' '+item.evidence)
          note({...item,stage},width)
        }
        controls.issues.forEach(item=>note({...item,stage},width))
        previousControls=controls
        previousShot=pixels?rendered:null
        if(frames.length)view.moments=frames.map(f=>f.target)
        if(!stage){
          const {profile,tokens,ideas}=await page.evaluate(observeDesign)
          view.profile=profile
          view.tokens=tokens
          ideas.forEach(i=>note(i,width))
        }
        auditLog.views.push(view)
        const samples=pixels?await contrast(page,rendered,wcag.targets):
          wcag.targets.map(target=>({selector:target.join(' '),status:'review'}))
        for(const sample of samples){
          if(sample.status==='low')errors.push(shot+' sampled color-contrast below '+sample.threshold+' at '+sample.selector)
          else if(sample.status==='review')review.push('Check color-contrast '+sample.selector)
        }
        if (width < 600 && await page.evaluate(()=>document.documentElement.clientWidth > innerWidth+1 ||
            !document.querySelector('meta[name="viewport"]'))) review.push('Check mobile viewport and scaling')
        errors.push(...results.flatMap(r=>r.errors).map(s=>shot+' '+s))
        for(const frame of frames){
          if(frame.crossings)review.push(frame.shot+' check '+frame.crossings+' moving boxes over '+moment.protect)
          if(frame.protected===0)review.push(frame.shot+' no visible protected region for '+moment.protect)
        }
        entry.states.push({shot,review,contrast:samples,...(stability?{stability}:{}),...(frames.length?{frames}:{})})
      }
    } catch (e) {
      errors.push('Step '+stage+' '+e.message.slice(0,480))
      await page.screenshot({path:join(out,width+'-failed.png')}).catch(()=>{})
    } finally { await context.close() }
  }
})
const initial=auditLog.views.filter(v=>!v.stage)
const lead=initial.sort((a,b)=>Math.abs(a.width-1280)-Math.abs(b.width-1280))[0]
auditLog.complete=auditLog.views.length===sizes.length*(steps.length+1)
auditLog.failures=report.reduce((n,r)=>n+r.errors.length,0)
auditLog.profile=lead?.profile
if(lead&&project)(await lookBack(lead.profile,project)).forEach(i=>note(i,lead.width))
const firstAction=steps.findIndex(s=>['click','fill','key','activate','reload'].includes(s[0]))
const verified=firstAction>=0&&steps.slice(firstAction+1).some(s=>
  ['text','exact','value','attribute','visible','hidden','focus','disabled','enabled'].includes(s[0]))
if(!verified&&
    initial.some(i=>i.contract.some(e=>['button','textbox','switch'].includes(e.role)))) {
  note({level:'review',code:'unverified-actions',location:'interaction plan',
    evidence:'No expected interaction outcome specified',tryNext:'Assert a visible change, persistence or a recovery state using test data.'},lead.width)
}
await writeFile(join(out,'audit.json'),JSON.stringify(auditLog,null,2)+'\n',{mode:0o600})
for(const i of auditLog.ideas) console.log(i.level,i.code,i.location)
await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n')
for (const {width,height,errors,states} of report) {
  console.log(width+'×'+height,states.length+' states',errors.length+' failures',states.reduce((n,s)=>n+s.review.length,0)+' review items')
  if (errors.length) { process.exitCode=1; console.error(errors.join('\n')) }
}
